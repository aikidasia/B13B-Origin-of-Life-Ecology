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

  // ../tmp/pf-build-phaser-shim-L91INV/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-L91INV/phaser-global-shim.cjs"(exports, module) {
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
  var SoundEngine = class {
    audio;
    loaded = false;
    bgmStarted = false;
    filterNode = null;
    staticGain = null;
    staticSource = null;
    bgmEl = null;
    bgmMediaSource = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.45,
        sfxVolume: 0.72,
        muteStorageKey: "doomscroll_firewall_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        accept: "assets/audio/sfx_accept.wav",
        block: "assets/audio/sfx_block.wav",
        trap_hit: "assets/audio/sfx_trap_hit.wav",
        wrong_block: "assets/audio/sfx_wrong_block.wav",
        shield: "assets/audio/sfx_shield.wav",
        surge: "assets/audio/sfx_surge.wav",
        upgrade: "assets/audio/sfx_upgrade.wav",
        round_clear: "assets/audio/sfx_round_clear.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmStarted) {
        if (this.bgmEl && this.bgmEl.paused && !this.audio.isMuted()) {
          this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.bgmStarted = true;
      const ctx = this.audio.context;
      const bgmGain = this.audio.bgmGain;
      if (!ctx || !bgmGain) {
        this.audio.playBgm("assets/audio/lofi_focus_bgm.mp3", { loop: true, volume: 0.55, fadeMs: 600 });
        return;
      }
      try {
        const el2 = new Audio("assets/audio/lofi_focus_bgm.mp3");
        el2.loop = true;
        el2.crossOrigin = "anonymous";
        this.bgmEl = el2;
        const src = ctx.createMediaElementSource(el2);
        this.bgmMediaSource = src;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 3200;
        filter.Q.value = 0.8;
        this.filterNode = filter;
        src.connect(filter);
        filter.connect(bgmGain);
        const bufLen = ctx.sampleRate * 2;
        const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        let b0 = 0;
        for (let i = 0; i < bufLen; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.96 * b0 + white * 0.04;
          data[i] = b0 * 0.5;
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        noiseSrc.loop = true;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.value = 950;
        noiseFilter.Q.value = 1.2;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0;
        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(bgmGain);
        noiseSrc.start();
        this.staticSource = noiseSrc;
        this.staticGain = noiseGain;
        el2.play().catch(() => {
        });
      } catch {
        this.audio.playBgm("assets/audio/lofi_focus_bgm.mp3", { loop: true, volume: 0.55, fadeMs: 600 });
      }
    }
    /**
     * Modulate ambient lofi clarity based on current focus (0..1) and active threats.
     * High focus + low threats => open, crisp, warm lofi (14kHz cutoff, zero static).
     * Low focus / surge => muffled, tense lo-fi (900Hz cutoff, subtle anxious static).
     */
    updateAmbience(focusRatio, activeTraps, surgeActive) {
      const ctx = this.audio.context;
      if (!ctx) return;
      const now = ctx.currentTime;
      const threat = Math.min(1, activeTraps * 0.16 + (surgeActive ? 0.35 : 0));
      const clarity = Math.max(0, Math.min(1, focusRatio * 0.8 + (1 - threat) * 0.25));
      if (this.filterNode) {
        const targetHz = 750 + Math.pow(clarity, 1.6) * 14500;
        this.filterNode.frequency.setTargetAtTime(targetHz, now, 0.25);
      }
      if (this.staticGain) {
        const targetStatic = Math.max(0, (1 - clarity) * 0.085);
        this.staticGain.gain.setTargetAtTime(targetStatic, now, 0.25);
      }
    }
    play(key, opts) {
      this.audio.playSfx(key, opts);
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmEl && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
      return muted;
    }
    dispose() {
      try {
        this.staticSource?.stop();
        this.bgmEl?.pause();
        this.bgmMediaSource?.disconnect();
      } catch {
      }
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/content.ts
  var ROUND_DURATION_SECONDS = 45;
  var CURIOSITY_CARDS = [
    { category: "curiosity", title: "Deep-Dive Essay", source: "LONGFORM" },
    { category: "curiosity", title: "Friend's Voice Note", source: "INNER CIRCLE" },
    { category: "curiosity", title: "Research Breakthrough", source: "SCIENCE DIGEST" },
    { category: "curiosity", title: "Creative Prompt", source: "STUDIO LOG" },
    { category: "curiosity", title: "Book Excerpt", source: "READING QUEUE" },
    { category: "curiosity", title: "Mentor Feedback", source: "CRAFT NOTES" },
    { category: "curiosity", title: "Field Notes", source: "CURIOSITY LAB" },
    { category: "curiosity", title: "Design Pattern", source: "ARCHITECTURE" },
    { category: "curiosity", title: "Acoustic Demo", source: "SOUND SKETCH" },
    { category: "curiosity", title: "Calm Walk Reminder", source: "WELLBEING" }
  ];
  var OUTRAGE_CARDS = [
    { category: "outrage", title: "BREAKING: Outrage!", source: "VIRAL FEED" },
    { category: "outrage", title: "You Won't Believe...", source: "CLICKBAIT" },
    { category: "outrage", title: "Hot Take Fight", source: "REPLY WAR" },
    { category: "outrage", title: "Doomsday Thread", source: "PANIC LOOP" },
    { category: "outrage", title: "10 Reasons to Rage", source: "ENGAGEMENT" },
    { category: "outrage", title: "Drama Alert Live", source: "TRENDING #1" },
    { category: "outrage", title: "FOMO Countdown!", source: "URGENT PING" },
    { category: "outrage", title: "Viral Panic Clip", source: "AUTOPLAY" },
    { category: "outrage", title: "Endless Reply War", source: "MENTIONS +99" },
    { category: "outrage", title: "Shocking Betrayal!", source: "ALGO BOOST" }
  ];
  var MUTATED_TRAP_CARDS = [
    {
      category: "outrage",
      disguiseTitle: "Deep-Dive Study...",
      disguiseSource: "DIGEST?",
      title: "Deep-Dive: RAGE BAIT!",
      source: "MUTATED TRAP"
    },
    {
      category: "outrage",
      disguiseTitle: "Science Update...",
      disguiseSource: "JOURNAL?",
      title: "PANIC: Everything Broken!",
      source: "MUTATED TRAP"
    },
    {
      category: "outrage",
      disguiseTitle: "Friend Shared Link",
      disguiseSource: "MESSAGE?",
      title: "Viral Outrage Thread!",
      source: "MUTATED TRAP"
    },
    {
      category: "outrage",
      disguiseTitle: "Creative Notes...",
      disguiseSource: "STUDIO?",
      title: "Hot Take: Worst Ever!",
      source: "MUTATED TRAP"
    },
    {
      category: "outrage",
      disguiseTitle: "Calm Guide...",
      disguiseSource: "WELLBEING?",
      title: "FOMO: Act In 10 Sec!",
      source: "MUTATED TRAP"
    }
  ];
  var UPGRADE_DEFS = [
    {
      id: "deep_focus_booster",
      name: "Deep Focus Booster",
      shortName: "Focus Boost",
      tag: "ENERGY",
      description: "Boosts passive Focus recovery during calm windows (+3.5/s) and adds +4 bonus Focus when accepting Curiosity."
    },
    {
      id: "curiosity_beacon",
      name: "Curiosity Beacon",
      shortName: "Beacon",
      tag: "SIGNAL",
      description: "Illuminates genuine High-Signal Curiosity with a verified crystal halo, exposing disguised Algorithm Mutations early."
    },
    {
      id: "smart_filter_autoblocker",
      name: "Smart Filter Auto-Blocker",
      shortName: "Auto-Block",
      tag: "FIREWALL",
      description: "Periodically fires an automated firewall pulse that detects and shatters incoming Outrage-Bait traps."
    }
  ];
  function getRoundConfig(round) {
    const r = Math.max(1, round);
    return {
      baseSpeed: Math.min(340, 148 + (r - 1) * 26),
      spawnInterval: Math.max(0.72, 1.85 - (r - 1) * 0.16),
      outrageRatio: Math.min(0.68, 0.5 + (r - 1) * 0.03),
      mutationStartSec: r === 1 ? 22 : Math.max(8, 16 - (r - 2) * 3),
      mutationChance: Math.min(0.62, 0.32 + (r - 1) * 0.08),
      surgeTimes: r === 1 ? [16, 33] : [13, 27, 38],
      surgeCount: Math.min(8, 4 + r)
    };
  }

  // src/hud.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing HUD element #${id}`);
    return node;
  }
  var HudController = class extends eventemitter3_default {
    hudTop = el("hud-top");
    hudBottom = el("hud-bottom");
    overlayTitle = el("overlay-title");
    overlayUpgrade = el("overlay-upgrade");
    overlayGameover = el("overlay-gameover");
    btnStart = el("btn-start");
    btnRetry = el("btn-retry");
    btnAccept = el("btn-accept");
    btnBlock = el("btn-block");
    btnShield = el("btn-shield");
    btnMute = el("btn-mute");
    focusPct = el("focus-pct");
    focusFill = el("focus-fill");
    lampStateTag = el("lamp-state-tag");
    queueCount = el("queue-count");
    roundLabel = el("round-label");
    timerLabel = el("timer-label");
    statusPill = el("status-pill");
    upgradesStrip = el("upgrades-strip");
    scoreVal = el("score-val");
    comboVal = el("combo-val");
    shieldBarFill = el("shield-bar-fill");
    hintAccept = el("hint-accept");
    hintBlock = el("hint-block");
    hintShield = el("hint-shield");
    controlTip = el("control-tip");
    titleBest = el("title-best");
    upgEyebrow = el("upg-eyebrow");
    upgradeGrid = el("upgrade-grid");
    goScore = el("go-score");
    goRound = el("go-round");
    goBlocked = el("go-blocked");
    goAccepted = el("go-accepted");
    goBest = el("go-best");
    isTouch = false;
    lastScreen = "title";
    constructor() {
      super();
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window;
      this.applyDeviceCopy();
      this.bindEvents();
    }
    applyDeviceCopy() {
      if (this.isTouch) {
        this.hintAccept.textContent = "TAP OR SWIPE UP";
        this.hintBlock.textContent = "TAP OR SWIPE DOWN";
        this.controlTip.textContent = "Tap buttons or swipe cards Up (Accept) / Down (Block)";
      } else {
        this.hintAccept.textContent = "A / \u2190 / LEFT-CLICK";
        this.hintBlock.textContent = "D / \u2192 / RIGHT-CLICK";
        this.controlTip.textContent = "Audit the highlighted card \u2022 A/\u2190 or Left-Click = Accept \u2022 D/\u2192 or Right-Click = Block \u2022 Space = Friction Shield";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.emit("start"));
      this.btnRetry.addEventListener("click", () => this.emit("retry"));
      this.btnAccept.addEventListener("click", () => this.emit("accept"));
      this.btnBlock.addEventListener("click", () => this.emit("block"));
      this.btnShield.addEventListener("click", () => this.emit("shield"));
      this.btnMute.addEventListener("click", () => this.emit("toggleMute"));
      this.overlayTitle.addEventListener("pointerdown", (e) => {
        if (e.target === this.overlayTitle && !this.btnStart.disabled) {
          this.emit("start");
        }
      });
    }
    setReady(highScore, bestRound) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Firewall";
      this.titleBest.textContent = `HIGH SCORE: ${highScore.toLocaleString()} \u2022 BEST ROUND: ${bestRound}`;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
      this.btnMute.style.borderColor = muted ? "rgba(255, 78, 110, 0.55)" : "rgba(130, 224, 255, 0.35)";
    }
    setScreen(screen, stats) {
      this.lastScreen = screen;
      this.overlayTitle.classList.toggle("hidden", screen !== "title");
      this.overlayUpgrade.classList.toggle("hidden", screen !== "upgrade");
      this.overlayGameover.classList.toggle("hidden", screen !== "gameover");
      const showHud = screen === "playing" || screen === "upgrade";
      this.hudTop.classList.toggle("hidden", !showHud);
      this.hudBottom.classList.toggle("hidden", screen !== "playing");
      if (stats) {
        if (screen === "title") {
          this.titleBest.textContent = `HIGH SCORE: ${stats.highScore.toLocaleString()} \u2022 BEST ROUND: ${stats.bestRound}`;
        } else if (screen === "upgrade") {
          this.renderUpgrades(stats);
        } else if (screen === "gameover") {
          this.goScore.textContent = stats.score.toLocaleString();
          this.goRound.textContent = String(stats.round);
          this.goBlocked.textContent = String(stats.trapsBlocked);
          this.goAccepted.textContent = String(stats.curiosityAccepted);
          this.goBest.textContent = `HIGH SCORE: ${stats.highScore.toLocaleString()} \u2022 BEST ROUND: ${stats.bestRound}`;
        }
      }
    }
    renderUpgrades(stats) {
      this.upgEyebrow.textContent = `ROUND ${stats.round} CLEARED \u2022 FOCUS RESTORED`;
      this.upgradeGrid.innerHTML = "";
      for (const def of UPGRADE_DEFS) {
        const level = stats.upgrades[def.id];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <span class="upg-badge">${def.tag} \u2022 LV ${level} \u2192 ${level + 1}</span>
          <h3 class="upg-title">${def.name}</h3>
          <p class="upg-desc">${def.description}</p>
        </div>
        <span class="upg-action">Install Module \u2192</span>
      `;
        card.addEventListener("click", () => {
          this.emit("selectUpgrade", def.id);
        });
        this.upgradeGrid.appendChild(card);
      }
    }
    updateStats(stats) {
      if (this.lastScreen === "title") return;
      const pct = Math.max(0, Math.min(100, Math.round(stats.focus / stats.maxFocus * 100)));
      this.focusPct.textContent = `${pct}%`;
      this.focusFill.style.width = `${pct}%`;
      if (pct >= 65) {
        this.focusFill.style.background = "linear-gradient(90deg, #42e8d8, #8cf7c8)";
        this.focusFill.style.boxShadow = "0 0 12px rgba(114, 242, 228, 0.55)";
        this.focusPct.style.color = "#72f2e4";
        this.lampStateTag.textContent = "LAMP: CALM BLUE";
        this.lampStateTag.style.color = "#72f2e4";
      } else if (pct >= 35) {
        this.focusFill.style.background = "linear-gradient(90deg, #ffb347, #ffe07d)";
        this.focusFill.style.boxShadow = "0 0 12px rgba(255, 179, 71, 0.55)";
        this.focusPct.style.color = "#ffd275";
        this.lampStateTag.textContent = "LAMP: TENSE AMBER";
        this.lampStateTag.style.color = "#ffb347";
      } else {
        this.focusFill.style.background = "linear-gradient(90deg, #ff2e55, #ff5e8a)";
        this.focusFill.style.boxShadow = "0 0 14px rgba(255, 46, 85, 0.75)";
        this.focusPct.style.color = "#ff6b8b";
        this.lampStateTag.textContent = "LAMP: ANXIOUS RED";
        this.lampStateTag.style.color = "#ff5477";
      }
      this.queueCount.textContent = `Queued: ${stats.curiosityAccepted}`;
      this.roundLabel.textContent = `ROUND ${stats.round}`;
      const secs = Math.max(0, Math.ceil(stats.timeRemaining));
      const mm = String(Math.floor(secs / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      this.timerLabel.textContent = `${mm}:${ss}`;
      this.statusPill.classList.remove("surge", "mutation");
      if (stats.surgeActive) {
        this.statusPill.textContent = "NOTIFICATION SURGE!";
        this.statusPill.classList.add("surge");
      } else if (stats.mutationActive) {
        this.statusPill.textContent = "ALGO MUTATION ACTIVE";
        this.statusPill.classList.add("mutation");
      } else {
        this.statusPill.textContent = "FEED CALM";
      }
      this.scoreVal.textContent = stats.score.toLocaleString();
      const mult = 1 + Math.floor(stats.combo / 4);
      this.comboVal.textContent = stats.combo > 0 ? `x${mult} (${stats.combo})` : "x1";
      const charge = Math.max(0, Math.min(100, Math.round(stats.shieldCharge)));
      this.shieldBarFill.style.width = `${charge}%`;
      const ready = charge >= 100;
      this.btnShield.classList.toggle("ready", ready);
      this.hintShield.textContent = ready ? this.isTouch ? "TAP \u2022 READY!" : "SPACE \u2022 READY!" : `CHARGING ${charge}%`;
      const chips = [];
      for (const def of UPGRADE_DEFS) {
        const lv = stats.upgrades[def.id];
        if (lv > 0) {
          chips.push(`<span class="upg-chip">${def.shortName} Lv${lv}</span>`);
        }
      }
      const html = chips.join("");
      if (this.upgradesStrip.innerHTML !== html) {
        this.upgradesStrip.innerHTML = html;
      }
    }
  };

  // src/scenes/FirewallScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var FirewallScene = class extends import_phaser.default.Scene {
    soundEngine;
    callbacks;
    // Screen & run state
    screen = "title";
    paused = false;
    stats;
    // Layout geometry (updated by layoutScene)
    viewW = 1280;
    viewH = 720;
    trackY = 380;
    trackHeight = 132;
    gateX = 790;
    coreX = 1100;
    lampX = 1135;
    lampY = 188;
    // Environment display objects
    bgImage;
    ambientTint;
    trackGfx;
    chevronOffset = 0;
    gateSprite;
    gateScanGfx;
    targetReticleGfx;
    focusCoreSprite;
    auraGfx;
    auraOrbiters = [];
    deskLampSprite;
    lampShelfGfx;
    lampConeGfx;
    lampGlowSprite;
    gateLabel;
    coreLabel;
    damageVignette;
    shieldWaveGfx;
    autoBlockBeamGfx;
    ambientMotes = [];
    // Cards & simulation timers
    cards = [];
    nextCardId = 1;
    particles = [];
    elapsedTime = 0;
    roundElapsed = 0;
    spawnTimer = 0.6;
    surgeIndex = 0;
    surgeRemainingCards = 0;
    surgeSpawnTimer = 0;
    autoBlockTimer = 5;
    calmWindowTimer = 0;
    lampAnxiousFlash = 0;
    shieldWaveProgress = -1;
    autoBlockBeamAlpha = 0;
    autoBlockBeamTarget = { x: 0, y: 0 };
    currentLampColor = new import_phaser.default.Display.Color(66, 232, 216);
    hudSyncAccumulator = 0;
    gamepadPrev = { accept: false, block: false, shield: false };
    // Bound resize handler so we can clean up on shutdown
    boundResizeHandler;
    constructor() {
      super({ key: "FirewallScene" });
    }
    configure(soundEngine, callbacks, initialRecords) {
      this.soundEngine = soundEngine;
      this.callbacks = callbacks;
      this.stats = this.createFreshStats(initialRecords.highScore, initialRecords.bestRound);
    }
    createFreshStats(highScore, bestRound) {
      const upgrades = {
        deep_focus_booster: 0,
        curiosity_beacon: 0,
        smart_filter_autoblocker: 0
      };
      return {
        score: 0,
        highScore,
        bestRound,
        round: 1,
        timeRemaining: ROUND_DURATION_SECONDS,
        focus: 85,
        maxFocus: 100,
        combo: 0,
        maxCombo: 0,
        shieldCharge: 100,
        trapsBlocked: 0,
        curiosityAccepted: 0,
        trapsMissed: 0,
        wrongBlocks: 0,
        surgeActive: false,
        mutationActive: false,
        upgrades
      };
    }
    preload() {
      this.load.image("studio_bg", "assets/backgrounds/studio_bg.png");
      this.load.image("desk_lamp", "assets/sprites/desk_lamp.png");
      this.load.image("focus_core", "assets/sprites/focus_core.png");
      this.load.image("firewall_gate", "assets/sprites/firewall_gate.png");
      this.load.image("curiosity_icon", "assets/sprites/curiosity_icon.png");
      this.load.image("outrage_icon", "assets/sprites/outrage_icon.png");
    }
    create() {
      this.ensureProceduralTextures();
      this.cards = [];
      this.particles = [];
      this.auraOrbiters = [];
      this.ambientMotes = [];
      this.paused = false;
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.ambientTint = this.add.rectangle(0, 0, 1280, 720, 726312, 0.25).setOrigin(0, 0).setDepth(1);
      for (let i = 0; i < 18; i++) {
        const img = this.add.image(Math.random() * 1280, Math.random() * 720, "spark_dot").setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(2).setScale(0.14 + Math.random() * 0.22);
        this.ambientMotes.push({
          img,
          speedY: 8 + Math.random() * 16,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.16 + Math.random() * 0.22
        });
      }
      this.lampConeGfx = this.add.graphics().setDepth(3).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.lampShelfGfx = this.add.graphics().setDepth(4);
      this.lampGlowSprite = this.add.image(0, 0, "soft_glow").setDepth(4).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.deskLampSprite = this.add.image(0, 0, "desk_lamp").setOrigin(0.5, 1).setDepth(5);
      this.trackGfx = this.add.graphics().setDepth(6);
      this.auraGfx = this.add.graphics().setDepth(7);
      for (let i = 0; i < 6; i++) {
        const orb = this.add.image(0, 0, "spark_dot").setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(9).setScale(0.32);
        this.auraOrbiters.push(orb);
      }
      this.focusCoreSprite = this.add.image(0, 0, "focus_core").setOrigin(0.5, 0.5).setDepth(8);
      this.gateSprite = this.add.image(0, 0, "firewall_gate").setOrigin(0.5, 0.5).setDepth(10);
      this.gateLabel = this.add.text(0, 0, "FIREWALL GATE", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#8cf7e8",
        stroke: "#081020",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.coreLabel = this.add.text(0, 0, "FOCUS CORE", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#c8bfff",
        stroke: "#081020",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.gateScanGfx = this.add.graphics().setDepth(22);
      this.targetReticleGfx = this.add.graphics().setDepth(23);
      this.autoBlockBeamGfx = this.add.graphics().setDepth(24);
      this.shieldWaveGfx = this.add.graphics().setDepth(25);
      this.damageVignette = this.add.rectangle(0, 0, 1280, 720, 16720972, 0).setOrigin(0, 0).setDepth(30);
      this.input.mouse?.disableContextMenu();
      this.bindKeyboardInputs();
      this.layoutScene(this.scale.width, this.scale.height);
      this.boundResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = void 0;
        }
      });
      this.callbacks.onReady();
      this.callbacks.onScreenChange("title", this.stats);
    }
    ensureProceduralTextures() {
      if (!this.textures.exists("soft_glow")) {
        const size = 128;
        const canvasTex = this.textures.createCanvas("soft_glow", size, size);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
          grad.addColorStop(0, "rgba(255,255,255,0.95)");
          grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
          grad.addColorStop(0.7, "rgba(255,255,255,0.12)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, size, size);
          canvasTex.refresh();
        }
      }
      if (!this.textures.exists("spark_dot")) {
        const size = 32;
        const canvasTex = this.textures.createCanvas("spark_dot", size, size);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.45, "rgba(255,255,255,0.75)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, size, size);
          canvasTex.refresh();
        }
      }
    }
    bindKeyboardInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-A", () => this.acceptLeadCard());
      kb.on("keydown-LEFT", () => this.acceptLeadCard());
      kb.on("keydown-W", () => this.acceptLeadCard());
      kb.on("keydown-UP", () => this.acceptLeadCard());
      kb.on("keydown-D", () => this.blockLeadCard());
      kb.on("keydown-RIGHT", () => this.blockLeadCard());
      kb.on("keydown-S", () => this.blockLeadCard());
      kb.on("keydown-DOWN", () => this.blockLeadCard());
      kb.on("keydown-SPACE", () => this.triggerFrictionShield());
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title" || this.screen === "gameover") {
          this.startNewRun();
        }
      });
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      this.ambientTint.setSize(this.viewW, this.viewH);
      this.damageVignette.setSize(this.viewW, this.viewH);
      const compact = this.viewH < 460 || this.viewW < 880;
      this.trackY = this.viewH * (compact ? 0.52 : 0.54);
      this.trackHeight = compact ? 104 : 138;
      this.gateX = this.viewW * (compact ? 0.62 : 0.64);
      this.coreX = this.viewW * (compact ? 0.87 : 0.86);
      this.lampX = this.viewW * (compact ? 0.9 : 0.89);
      this.lampY = this.trackY - (compact ? 78 : 112);
      const lampScale = compact ? 0.38 : 0.54;
      this.deskLampSprite.setPosition(this.lampX, this.lampY).setScale(lampScale);
      this.lampGlowSprite.setPosition(this.lampX + 26 * lampScale, this.lampY - 196 * lampScale).setScale(compact ? 1.7 : 2.5);
      this.lampShelfGfx.clear();
      const shelfW = compact ? 92 : 132;
      const shelfY = this.lampY - 4;
      this.lampShelfGfx.fillStyle(1450552, 0.92);
      this.lampShelfGfx.fillRoundedRect(this.lampX - shelfW * 0.5, shelfY, shelfW, 8, 4);
      this.lampShelfGfx.lineStyle(1.5, 7533284, 0.55);
      this.lampShelfGfx.strokeRoundedRect(this.lampX - shelfW * 0.5, shelfY, shelfW, 8, 4);
      const gateScale = compact ? 0.56 : 0.78;
      this.gateSprite.setPosition(this.gateX, this.trackY + 4).setScale(gateScale);
      this.gateLabel.setPosition(this.gateX, this.trackY - this.trackHeight * 0.5 - (compact ? 22 : 34));
      const coreScale = compact ? 0.44 : 0.62;
      this.focusCoreSprite.setPosition(this.coreX, this.trackY).setScale(coreScale);
      this.coreLabel.setPosition(this.coreX, this.trackY + this.trackHeight * 0.5 + (compact ? 20 : 28));
    }
    // --- Public API called by HUD / main.ts / window.game ---
    startNewRun() {
      this.soundEngine.unlockAndStartBgm();
      this.soundEngine.play("click");
      this.clearActiveCards();
      this.stats = this.createFreshStats(this.stats.highScore, this.stats.bestRound);
      this.screen = "playing";
      this.paused = false;
      this.beginRound(1);
      this.callbacks.onScreenChange("playing", this.stats);
      this.callbacks.onStatsChange(this.stats);
    }
    chooseUpgrade(id) {
      if (this.screen !== "upgrade") return;
      this.soundEngine.play("upgrade");
      this.stats.upgrades[id] += 1;
      this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + 22);
      this.stats.round += 1;
      this.screen = "playing";
      this.beginRound(this.stats.round);
      this.callbacks.onScreenChange("playing", this.stats);
      this.callbacks.onStatsChange(this.stats);
    }
    beginRound(roundNum) {
      this.clearActiveCards();
      this.roundElapsed = 0;
      this.stats.timeRemaining = ROUND_DURATION_SECONDS;
      this.stats.surgeActive = false;
      this.stats.mutationActive = false;
      this.surgeIndex = 0;
      this.surgeRemainingCards = 0;
      this.surgeSpawnTimer = 0;
      this.spawnTimer = 0.55;
      this.autoBlockTimer = this.getAutoBlockInterval();
      this.calmWindowTimer = 0;
      this.spawnCard("curiosity", false, false);
      this.spawnFloatingText(
        this.viewW * 0.42,
        this.trackY - 90,
        `ROUND ${roundNum} \u2014 FIREWALL ACTIVE`,
        "#72f2e4"
      );
    }
    getAutoBlockInterval() {
      const lv = this.stats.upgrades.smart_filter_autoblocker;
      if (lv <= 0) return 999;
      return Math.max(1.8, 6.2 - (lv - 1) * 1.35);
    }
    pauseSim() {
      this.paused = true;
    }
    resumeSim() {
      this.paused = false;
    }
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(dt);
      }
    }
    getGameStateSnapshot() {
      return {
        screen: this.screen,
        score: this.stats.score,
        lives: Math.ceil(this.stats.focus),
        focus: Math.round(this.stats.focus),
        round: this.stats.round,
        combo: this.stats.combo,
        timeRemaining: Math.round(this.stats.timeRemaining * 10) / 10,
        shieldCharge: Math.round(this.stats.shieldCharge),
        activeCards: this.cards.filter((c) => !c.resolved).length,
        surgeActive: this.stats.surgeActive,
        mutationActive: this.stats.mutationActive,
        player: { x: Math.round(this.gateX), y: Math.round(this.trackY) }
      };
    }
    // --- Core Sorting Actions ---
    getLeadCard() {
      let best = null;
      for (const c of this.cards) {
        if (c.resolved) continue;
        if (!best || c.container.x > best.container.x) {
          best = c;
        }
      }
      return best;
    }
    acceptLeadCard() {
      if (this.screen !== "playing" || this.paused) return false;
      const lead = this.getLeadCard();
      if (!lead) return false;
      this.resolveCard(lead, "accept");
      return true;
    }
    blockLeadCard() {
      if (this.screen !== "playing" || this.paused) return false;
      const lead = this.getLeadCard();
      if (!lead) return false;
      this.resolveCard(lead, "block");
      return true;
    }
    triggerFrictionShield() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.stats.shieldCharge < 100) return false;
      this.stats.shieldCharge = 0;
      this.shieldWaveProgress = 0;
      this.soundEngine.play("shield");
      if (navigator.vibrate) navigator.vibrate(25);
      let cleared = 0;
      for (const card of this.cards) {
        if (card.resolved) continue;
        if (card.category === "outrage") {
          cleared++;
          this.resolveCard(card, "block", true);
        } else {
          this.spawnBurst(card.container.x, card.container.y, 7533284, 6);
        }
      }
      this.spawnFloatingText(
        this.gateX,
        this.trackY - 88,
        cleared > 0 ? `FRICTION SHIELD! -${cleared} TRAPS` : "FRICTION SHIELD PULSE!",
        "#c3b6ff"
      );
      this.callbacks.onStatsChange(this.stats);
      return true;
    }
    resolveCard(card, action, isAutomated = false) {
      if (card.resolved) return;
      card.resolved = true;
      card.container.disableInteractive();
      const cx = card.container.x;
      const cy = card.container.y;
      if (action === "accept") {
        if (card.category === "curiosity") {
          this.stats.combo += 1;
          this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
          this.stats.curiosityAccepted += 1;
          const mult = 1 + Math.floor(this.stats.combo / 4);
          const pts = 120 * mult;
          this.stats.score += pts;
          const focusGain = 9 + this.stats.upgrades.deep_focus_booster * 4;
          this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + focusGain);
          this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + 10);
          this.soundEngine.play("accept", {
            rate: Math.min(1.25, 0.96 + this.stats.combo * 0.015)
          });
          this.spawnBurst(cx, cy, 7533284, 10);
          this.spawnFloatingText(cx, cy - 36, `+${pts} \u2022 +${focusGain} FOCUS`, "#89f7c9");
          this.tweens.add({
            targets: card.container,
            x: this.coreX,
            y: this.trackY - 40,
            scaleX: 0.35,
            scaleY: 0.35,
            alpha: 0,
            duration: 320,
            ease: "Cubic.easeInOut",
            onComplete: () => this.destroyCard(card)
          });
        } else {
          this.applyTrapDamage(cx, cy, 16, "OUTRAGE ACCEPTED!");
          this.tweens.add({
            targets: card.container,
            x: this.coreX,
            y: this.trackY,
            scaleX: 1.15,
            scaleY: 1.15,
            alpha: 0,
            duration: 240,
            ease: "Quad.easeIn",
            onComplete: () => this.destroyCard(card)
          });
        }
      } else {
        if (card.category === "outrage") {
          this.stats.combo += 1;
          this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
          this.stats.trapsBlocked += 1;
          const mult = 1 + Math.floor(this.stats.combo / 4);
          const pts = 110 * mult;
          this.stats.score += pts;
          if (!isAutomated) {
            this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + 14);
          }
          this.soundEngine.play("block", { jitter: 0.08 });
          if (navigator.vibrate) navigator.vibrate(12);
          this.spawnBurst(cx, cy, 16726184, 12);
          this.spawnFloatingText(
            cx,
            cy - 34,
            isAutomated ? `AUTO-BLOCKED +${pts}` : `BLOCKED! +${pts}`,
            "#ff8ec8"
          );
          this.tweens.add({
            targets: card.container,
            x: cx - 35,
            y: cy + 120,
            angle: 18,
            scaleX: 0.5,
            scaleY: 0.5,
            alpha: 0,
            duration: 280,
            ease: "Cubic.easeIn",
            onComplete: () => this.destroyCard(card)
          });
        } else {
          this.stats.combo = 0;
          this.stats.wrongBlocks += 1;
          this.stats.focus = Math.max(0, this.stats.focus - 6);
          this.soundEngine.play("wrong_block");
          this.spawnBurst(cx, cy, 16757575, 7);
          this.spawnFloatingText(cx, cy - 34, "MISSED SIGNAL -6", "#ffb347");
          this.tweens.add({
            targets: card.container,
            y: cy + 95,
            angle: -12,
            alpha: 0,
            duration: 260,
            ease: "Quad.easeIn",
            onComplete: () => this.destroyCard(card)
          });
          this.checkBurnout();
        }
      }
      this.callbacks.onStatsChange(this.stats);
    }
    applyTrapDamage(x, y, amount, label) {
      this.stats.combo = 0;
      this.stats.trapsMissed += 1;
      this.stats.focus = Math.max(0, this.stats.focus - amount);
      this.lampAnxiousFlash = 1;
      this.soundEngine.play("trap_hit");
      if (navigator.vibrate) navigator.vibrate([25, 30, 25]);
      this.cameras.main.shake(180, 9e-3);
      this.damageVignette.setAlpha(0.32);
      this.tweens.add({
        targets: this.damageVignette,
        alpha: 0,
        duration: 360,
        ease: "Quad.easeOut"
      });
      this.spawnBurst(x, y, 16723541, 16);
      this.spawnFloatingText(x, y - 42, `${label} -${amount}`, "#ff4d70");
      this.checkBurnout();
    }
    checkBurnout() {
      if (this.stats.focus <= 0 && this.screen === "playing") {
        this.stats.focus = 0;
        this.screen = "gameover";
        this.updateRecords();
        this.clearActiveCards();
        this.callbacks.onStatsChange(this.stats);
        this.callbacks.onScreenChange("gameover", this.stats);
      }
    }
    updateRecords() {
      const newHigh = Math.max(this.stats.highScore, this.stats.score);
      const newRound = Math.max(this.stats.bestRound, this.stats.round);
      if (newHigh !== this.stats.highScore || newRound !== this.stats.bestRound) {
        this.stats.highScore = newHigh;
        this.stats.bestRound = newRound;
        this.callbacks.onSaveRecords(newHigh, newRound);
      }
    }
    // --- Card Spawning & Rendering ---
    spawnCard(forcedCategory, allowDisguise = true, isSurgeCard = false) {
      const cfg = getRoundConfig(this.stats.round);
      const category = forcedCategory ?? (Math.random() < cfg.outrageRatio ? "outrage" : "curiosity");
      let template;
      let isDisguised = false;
      if (category === "curiosity") {
        template = CURIOSITY_CARDS[Math.floor(Math.random() * CURIOSITY_CARDS.length)];
      } else if (allowDisguise && this.stats.mutationActive && Math.random() < cfg.mutationChance) {
        template = MUTATED_TRAP_CARDS[Math.floor(Math.random() * MUTATED_TRAP_CARDS.length)];
        isDisguised = true;
      } else {
        template = OUTRAGE_CARDS[Math.floor(Math.random() * OUTRAGE_CARDS.length)];
      }
      const compact = this.viewH < 460 || this.viewW < 880;
      const cardW = compact ? 186 : 226;
      const cardH = compact ? 74 : 88;
      const laneOffsetY = (Math.random() - 0.5) * (compact ? 18 : 26);
      let spawnX = -cardW * 0.6;
      for (const existing of this.cards) {
        if (existing.resolved) continue;
        const minAllowed = existing.container.x - cardW - 22;
        if (minAllowed < spawnX) {
          spawnX = minAllowed;
        }
      }
      const container = this.add.container(spawnX, this.trackY + laneOffsetY).setDepth(14);
      const bgGfx = this.add.graphics();
      const iconKey = category === "curiosity" || isDisguised ? "curiosity_icon" : "outrage_icon";
      const icon = this.add.image(-cardW * 0.5 + (compact ? 26 : 32), 0, iconKey).setScale(compact ? 0.15 : 0.19);
      const sourceLabel = isDisguised ? template.disguiseSource ?? "FEED" : template.source;
      const titleLabel = isDisguised ? template.disguiseTitle ?? template.title : template.title;
      const textLeft = -cardW * 0.5 + (compact ? 50 : 62);
      const sourceText = this.add.text(textLeft, -cardH * 0.27, sourceLabel, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "11px",
        fontStyle: "bold",
        color: category === "curiosity" || isDisguised ? "#7ef3e4" : "#ff86a6"
      });
      const titleText = this.add.text(textLeft, -cardH * 0.04, titleLabel, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#f4f8ff",
        wordWrap: { width: cardW - (compact ? 58 : 72) }
      });
      const beaconBadge = this.add.graphics();
      container.add([bgGfx, icon, sourceText, titleText, beaconBadge]);
      container.setSize(cardW, cardH);
      container.setInteractive({ useHandCursor: true });
      const speedScale = this.viewW / 1280;
      const speed = cfg.baseSpeed * speedScale * (isSurgeCard ? 1.32 : 1);
      const entity = {
        id: this.nextCardId++,
        template,
        category,
        isDisguised,
        revealed: !isDisguised,
        glitchTimer: 0,
        container,
        bgGfx,
        icon,
        titleText,
        sourceText,
        beaconBadge,
        width: cardW,
        height: cardH,
        speed,
        laneOffsetY,
        resolved: false,
        dragStartY: null
      };
      this.drawCardPlate(entity, false);
      container.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || entity.resolved) return;
        if (pointer.rightButtonDown()) {
          this.resolveCard(entity, "block");
          return;
        }
        entity.dragStartY = pointer.y;
      });
      container.on("pointerup", (pointer) => {
        if (this.screen !== "playing" || entity.resolved || entity.dragStartY === null) return;
        const dy = pointer.y - entity.dragStartY;
        entity.dragStartY = null;
        if (dy > 24) {
          this.resolveCard(entity, "block");
        } else if (dy < -24) {
          this.resolveCard(entity, "accept");
        } else {
          this.resolveCard(entity, "accept");
        }
      });
      this.cards.push(entity);
    }
    drawCardPlate(card, glitchFlash) {
      const g = card.bgGfx;
      g.clear();
      const hw = card.width * 0.5;
      const hh = card.height * 0.5;
      const looksCalm = card.category === "curiosity" || card.isDisguised && !card.revealed;
      if (glitchFlash) {
        g.fillStyle(3805232, 0.94);
        g.lineStyle(2.5, 16726184, 1);
      } else if (looksCalm) {
        g.fillStyle(1255484, 0.92);
        g.lineStyle(2, 7533284, 0.9);
      } else {
        g.fillStyle(3150114, 0.94);
        g.lineStyle(2.2, 16723541, 0.95);
      }
      g.fillRoundedRect(-hw, -hh, card.width, card.height, 12);
      g.strokeRoundedRect(-hw, -hh, card.width, card.height, 12);
      g.fillStyle(glitchFlash ? 16726184 : looksCalm ? 9041865 : 16723541, 0.95);
      g.fillRoundedRect(-hw + 3, -hh + 8, 4, card.height - 16, 2);
      card.beaconBadge.clear();
      if (card.category === "curiosity" && this.stats.upgrades.curiosity_beacon > 0) {
        const bx = hw - 14;
        const by = -hh + 14;
        card.beaconBadge.fillStyle(7533284, 0.95);
        card.beaconBadge.fillCircle(bx, by, 6);
        card.beaconBadge.lineStyle(1.5, 16777215, 0.9);
        card.beaconBadge.strokeCircle(bx, by, 9);
      }
    }
    revealDisguisedCard(card) {
      if (card.revealed) return;
      card.revealed = true;
      card.icon.setTexture("outrage_icon");
      card.titleText.setText(card.template.title);
      card.sourceText.setText(card.template.source);
      card.sourceText.setColor("#ff7ca3");
      this.drawCardPlate(card, false);
      this.spawnBurst(card.container.x, card.container.y, 16726184, 6);
    }
    destroyCard(card) {
      const idx = this.cards.indexOf(card);
      if (idx >= 0) this.cards.splice(idx, 1);
      card.container.destroy();
    }
    clearActiveCards() {
      for (const c of this.cards) {
        c.container.destroy();
      }
      this.cards = [];
    }
    // --- Main Update Loop ---
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.pollHardwareGamepad();
      this.stepSimulation(dt);
    }
    pollHardwareGamepad() {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const acceptNow = Boolean(pad.buttons[0]?.pressed || pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.5);
      const blockNow = Boolean(pad.buttons[1]?.pressed || pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.5);
      const shieldNow = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);
      if (acceptNow && !this.gamepadPrev.accept) this.acceptLeadCard();
      if (blockNow && !this.gamepadPrev.block) this.blockLeadCard();
      if (shieldNow && !this.gamepadPrev.shield) this.triggerFrictionShield();
      this.gamepadPrev = { accept: acceptNow, block: blockNow, shield: shieldNow };
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.updateAmbientMotes(dt);
      this.updateParticles(dt);
      if (this.screen === "playing" && !this.paused) {
        this.updateGameplay(dt);
      }
      this.updateConveyorTrack(dt);
      this.updateDeskLamp(dt);
      this.updateFocusCoreAuras(dt);
      this.updateEffectsGraphics(dt);
    }
    updateGameplay(dt) {
      const cfg = getRoundConfig(this.stats.round);
      this.roundElapsed += dt;
      this.stats.timeRemaining = Math.max(0, ROUND_DURATION_SECONDS - this.roundElapsed);
      if (!this.stats.mutationActive && this.roundElapsed >= cfg.mutationStartSec) {
        this.stats.mutationActive = true;
        this.spawnFloatingText(
          this.viewW * 0.44,
          this.trackY - 102,
          "ALGORITHM MUTATION: WATCH FOR DISGUISED BAIT!",
          "#ff66c4"
        );
      }
      if (this.surgeIndex < cfg.surgeTimes.length && this.roundElapsed >= cfg.surgeTimes[this.surgeIndex]) {
        this.surgeIndex++;
        this.stats.surgeActive = true;
        this.surgeRemainingCards = cfg.surgeCount;
        this.surgeSpawnTimer = 0.2;
        this.soundEngine.play("surge");
        this.spawnFloatingText(
          this.viewW * 0.44,
          this.trackY - 110,
          "URGENT NOTIFICATION SURGE!",
          "#ff4d70"
        );
      }
      if (this.surgeRemainingCards > 0) {
        this.surgeSpawnTimer -= dt;
        if (this.surgeSpawnTimer <= 0) {
          this.surgeSpawnTimer = Math.max(0.36, 0.58 - this.stats.round * 0.04);
          this.surgeRemainingCards--;
          this.spawnCard(void 0, true, true);
          if (this.surgeRemainingCards === 0) {
            this.time.delayedCall(2200, () => {
              this.stats.surgeActive = false;
            });
          }
        }
      } else {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = cfg.spawnInterval * (0.85 + Math.random() * 0.3);
          this.spawnCard(void 0, true, false);
        }
      }
      this.stats.shieldCharge = Math.min(100, this.stats.shieldCharge + dt * 5.2);
      const activeTraps = this.cards.filter((c) => !c.resolved && c.category === "outrage");
      if (activeTraps.length === 0 && !this.stats.surgeActive) {
        this.calmWindowTimer += dt;
        const regen = 1 + this.stats.upgrades.deep_focus_booster * 3.5;
        this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + regen * dt);
      } else {
        this.calmWindowTimer = 0;
      }
      if (this.stats.upgrades.smart_filter_autoblocker > 0) {
        this.autoBlockTimer -= dt;
        if (this.autoBlockTimer <= 0 && activeTraps.length > 0) {
          const target = activeTraps.reduce(
            (a, b) => a.container.x > b.container.x ? a : b
          );
          if (target.container.x > this.viewW * 0.16) {
            this.autoBlockTimer = this.getAutoBlockInterval();
            this.autoBlockBeamAlpha = 1;
            this.autoBlockBeamTarget = { x: target.container.x, y: target.container.y };
            this.resolveCard(target, "block", true);
          }
        }
      }
      const revealThresholdX = this.stats.upgrades.curiosity_beacon > 0 ? this.viewW * 0.24 : this.viewW * 0.36;
      for (let i = this.cards.length - 1; i >= 0; i--) {
        const card = this.cards[i];
        if (card.resolved) continue;
        card.container.x += card.speed * dt;
        card.container.y = this.trackY + card.laneOffsetY + Math.sin(this.elapsedTime * 3.2 + card.id) * 3.5;
        if (card.isDisguised && !card.revealed) {
          if (card.container.x >= revealThresholdX) {
            this.revealDisguisedCard(card);
          } else if (card.container.x >= revealThresholdX * 0.55) {
            card.glitchTimer += dt;
            const glitch = Math.sin(card.glitchTimer * 36) > 0.72;
            this.drawCardPlate(card, glitch);
            card.container.x += glitch ? (Math.random() - 0.5) * 4 : 0;
          }
        } else if (card.category === "outrage") {
          const pulse = 1 + Math.sin(this.elapsedTime * 9 + card.id) * 0.025;
          card.container.setScale(pulse);
        }
        if (card.container.x >= this.coreX - 38) {
          card.resolved = true;
          if (card.category === "curiosity") {
            this.stats.curiosityAccepted += 1;
            this.stats.score += 80;
            const gain = 6 + this.stats.upgrades.deep_focus_booster * 2;
            this.stats.focus = Math.min(this.stats.maxFocus, this.stats.focus + gain);
            this.soundEngine.play("accept", { rate: 0.92, volume: 0.65 });
            this.spawnBurst(this.coreX, this.trackY, 7533284, 8);
            this.spawnFloatingText(this.coreX - 24, this.trackY - 46, `+80 QUEUED`, "#72f2e4");
            this.destroyCard(card);
          } else {
            this.applyTrapDamage(this.coreX - 16, this.trackY, 18, "TRAP BREACH!");
            this.destroyCard(card);
          }
        }
      }
      this.soundEngine.updateAmbience(
        this.stats.focus / this.stats.maxFocus,
        activeTraps.length,
        this.stats.surgeActive
      );
      if (this.stats.timeRemaining <= 0 && this.screen === "playing") {
        this.screen = "upgrade";
        this.stats.surgeActive = false;
        this.updateRecords();
        this.clearActiveCards();
        this.soundEngine.play("round_clear");
        this.callbacks.onStatsChange(this.stats);
        this.callbacks.onScreenChange("upgrade", this.stats);
        return;
      }
      this.hudSyncAccumulator += dt;
      if (this.hudSyncAccumulator >= 0.08) {
        this.hudSyncAccumulator = 0;
        this.callbacks.onStatsChange(this.stats);
      }
    }
    // --- Environment & VFX Rendering ---
    updateConveyorTrack(dt) {
      const g = this.trackGfx;
      g.clear();
      const speedMult = this.stats.surgeActive ? 2.4 : 1;
      this.chevronOffset = (this.chevronOffset + dt * 78 * speedMult) % 44;
      const topY = this.trackY - this.trackHeight * 0.5;
      const botY = this.trackY + this.trackHeight * 0.5;
      g.fillStyle(726312, 0.72);
      g.fillRect(0, topY, this.coreX, this.trackHeight);
      const railColor = this.stats.surgeActive ? 16723541 : 6022111;
      g.lineStyle(2.5, railColor, 0.78);
      g.lineBetween(0, topY, this.coreX, topY);
      g.lineBetween(0, botY, this.coreX, botY);
      g.lineStyle(2, railColor, 0.22);
      for (let x = -44 + this.chevronOffset; x < this.coreX - 40; x += 44) {
        g.beginPath();
        g.moveTo(x, this.trackY - 16);
        g.lineTo(x + 12, this.trackY);
        g.lineTo(x, this.trackY + 16);
        g.strokePath();
      }
      const zoneW = 148;
      g.fillStyle(7533284, 0.07);
      g.fillRoundedRect(
        this.gateX - zoneW * 0.5,
        topY - 8,
        zoneW,
        this.trackHeight + 16,
        12
      );
      g.lineStyle(1.5, 7533284, 0.42);
      g.strokeRoundedRect(
        this.gateX - zoneW * 0.5,
        topY - 8,
        zoneW,
        this.trackHeight + 16,
        12
      );
      const scanG = this.gateScanGfx;
      scanG.clear();
      const scanPulse = 0.45 + 0.35 * Math.sin(this.elapsedTime * 6);
      scanG.lineStyle(2, this.stats.surgeActive ? 16726184 : 7533284, scanPulse);
      scanG.lineBetween(this.gateX, topY - 4, this.gateX, botY + 4);
      const retG = this.targetReticleGfx;
      retG.clear();
      const lead = this.screen === "playing" ? this.getLeadCard() : null;
      if (lead) {
        const pad = 7 + Math.sin(this.elapsedTime * 10) * 2;
        const lx = lead.container.x - lead.width * 0.5 - pad;
        const ly = lead.container.y - lead.height * 0.5 - pad;
        const rw = lead.width + pad * 2;
        const rh = lead.height + pad * 2;
        const corner = 14;
        retG.lineStyle(2.5, 16777215, 0.9);
        retG.lineBetween(lx, ly, lx + corner, ly);
        retG.lineBetween(lx, ly, lx, ly + corner);
        retG.lineBetween(lx + rw, ly, lx + rw - corner, ly);
        retG.lineBetween(lx + rw, ly, lx + rw, ly + corner);
        retG.lineBetween(lx, ly + rh, lx + corner, ly + rh);
        retG.lineBetween(lx, ly + rh, lx, ly + rh - corner);
        retG.lineBetween(lx + rw, ly + rh, lx + rw - corner, ly + rh);
        retG.lineBetween(lx + rw, ly + rh, lx + rw, ly + rh - corner);
      }
    }
    updateDeskLamp(dt) {
      this.lampAnxiousFlash = Math.max(0, this.lampAnxiousFlash - dt * 1.9);
      const focusRatio = this.screen === "title" ? 0.5 + 0.45 * Math.sin(this.elapsedTime * 0.7) : Math.max(0, Math.min(1, this.stats.focus / this.stats.maxFocus));
      const effectiveCalm = Math.max(
        0,
        focusRatio - (this.stats.surgeActive ? 0.35 : 0) - this.lampAnxiousFlash * 0.85
      );
      const targetR = Math.round(255 + (58 - 255) * effectiveCalm);
      const targetG = Math.round(42 + (224 - 42) * effectiveCalm);
      const targetB = Math.round(84 + (255 - 84) * effectiveCalm);
      const lerp = Math.min(1, dt * 4.5);
      this.currentLampColor.setTo(
        Math.round(this.currentLampColor.red + (targetR - this.currentLampColor.red) * lerp),
        Math.round(this.currentLampColor.green + (targetG - this.currentLampColor.green) * lerp),
        Math.round(this.currentLampColor.blue + (targetB - this.currentLampColor.blue) * lerp)
      );
      const hexColor = this.currentLampColor.color;
      const pulseRate = 2.4 + (1 - effectiveCalm) * 6.5;
      const pulse = 0.72 + 0.28 * Math.sin(this.elapsedTime * pulseRate);
      this.lampGlowSprite.setTint(hexColor).setAlpha(0.55 * pulse);
      const cone = this.lampConeGfx;
      cone.clear();
      const gx = this.lampGlowSprite.x;
      const gy = this.lampGlowSprite.y + 8;
      cone.fillStyle(hexColor, 0.14 * pulse);
      cone.beginPath();
      cone.moveTo(gx - 12, gy);
      cone.lineTo(gx + 12, gy);
      cone.lineTo(gx + 145, gy + 240);
      cone.lineTo(gx - 155, gy + 240);
      cone.closePath();
      cone.fillPath();
      this.ambientTint.setFillStyle(hexColor, 0.06 + (1 - effectiveCalm) * 0.08);
    }
    updateFocusCoreAuras(_dt) {
      const focusRatio = this.screen === "title" ? 0.85 : Math.max(0.08, Math.min(1, this.stats.focus / this.stats.maxFocus));
      const bobY = Math.sin(this.elapsedTime * 2.2) * 5;
      this.focusCoreSprite.y = this.trackY + bobY;
      const auraColor = focusRatio > 0.6 ? 7533284 : focusRatio > 0.32 ? 12826367 : 16723541;
      const compact = this.viewH < 460 || this.viewW < 880;
      const baseRadius = (compact ? 42 : 58) * (0.65 + focusRatio * 0.65);
      const g = this.auraGfx;
      g.clear();
      for (let ring = 0; ring < 3; ring++) {
        const r = baseRadius + ring * (compact ? 14 : 20) + Math.sin(this.elapsedTime * (2.2 + ring) + ring) * 3.5;
        const alpha = (0.48 - ring * 0.12) * (0.55 + focusRatio * 0.45);
        const segments = 6 + ring * 2;
        const rot = this.elapsedTime * (ring % 2 === 0 ? 0.55 : -0.42);
        g.lineStyle(ring === 0 ? 2.6 : 1.6, ring === 1 ? 12826367 : auraColor, alpha);
        for (let s = 0; s < segments; s++) {
          const a0 = rot + s * Math.PI * 2 / segments;
          const a1 = a0 + Math.PI * 1.25 / segments;
          g.beginPath();
          g.arc(this.coreX, this.focusCoreSprite.y, r, a0, a1);
          g.strokePath();
        }
      }
      for (let i = 0; i < this.auraOrbiters.length; i++) {
        const orb = this.auraOrbiters[i];
        const angle = this.elapsedTime * (1.1 + i % 2 * 0.45) + i * Math.PI * 2 / this.auraOrbiters.length;
        const rx = baseRadius * (1.08 + i % 3 * 0.18);
        const ry = rx * 0.62;
        orb.setPosition(
          this.coreX + Math.cos(angle) * rx,
          this.focusCoreSprite.y + Math.sin(angle) * ry
        );
        orb.setTint(i % 2 === 0 ? auraColor : 12826367);
        orb.setScale((compact ? 0.24 : 0.34) * (0.7 + focusRatio * 0.5));
        orb.setAlpha(0.55 + 0.35 * Math.sin(this.elapsedTime * 4 + i));
      }
    }
    updateEffectsGraphics(dt) {
      const sg = this.shieldWaveGfx;
      sg.clear();
      if (this.shieldWaveProgress >= 0) {
        this.shieldWaveProgress += dt * 2.2;
        if (this.shieldWaveProgress >= 1) {
          this.shieldWaveProgress = -1;
        } else {
          const p = this.shieldWaveProgress;
          const radius = 30 + p * this.viewW * 0.72;
          sg.lineStyle(5 * (1 - p), 7533284, (1 - p) * 0.9);
          sg.strokeCircle(this.gateX, this.trackY, radius);
          sg.lineStyle(2.5 * (1 - p), 12826367, (1 - p) * 0.75);
          sg.strokeCircle(this.gateX, this.trackY, radius * 0.84);
        }
      }
      const ag = this.autoBlockBeamGfx;
      ag.clear();
      if (this.autoBlockBeamAlpha > 0) {
        this.autoBlockBeamAlpha = Math.max(0, this.autoBlockBeamAlpha - dt * 3.8);
        ag.lineStyle(4, 12826367, this.autoBlockBeamAlpha);
        ag.lineBetween(
          this.gateX,
          this.trackY - 46,
          this.autoBlockBeamTarget.x,
          this.autoBlockBeamTarget.y
        );
        ag.lineStyle(2, 16777215, this.autoBlockBeamAlpha);
        ag.lineBetween(
          this.gateX,
          this.trackY - 46,
          this.autoBlockBeamTarget.x,
          this.autoBlockBeamTarget.y
        );
      }
    }
    updateAmbientMotes(dt) {
      for (const m of this.ambientMotes) {
        m.img.y -= m.speedY * dt;
        m.img.x += Math.sin(this.elapsedTime * 0.9 + m.phase) * 8 * dt;
        if (m.img.y < -20) {
          m.img.y = this.viewH + 20;
          m.img.x = Math.random() * this.viewW;
        }
        m.img.setTint(this.currentLampColor.color);
        m.img.setAlpha(m.baseAlpha * (0.7 + 0.3 * Math.sin(this.elapsedTime * 2 + m.phase)));
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 70 + Math.random() * 170;
        const sprite = this.add.image(x, y, "spark_dot").setTint(color).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(26);
        this.particles.push({
          sprite,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.25,
          startScale: 0.42 + Math.random() * 0.22,
          endScale: 0.04
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.sprite.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.sprite.setScale(import_phaser.default.Math.Linear(p.startScale, p.endScale, t));
        p.sprite.setAlpha(1 - t);
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color,
        stroke: "#070b18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(28);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 780,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = { highScore: 0, bestRound: 0 };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const rawSaved = await loadState(
      "doomscroll_firewall_records",
      DEFAULT_RECORDS
    );
    const records = {
      highScore: Number.isFinite(rawSaved?.highScore) ? Number(rawSaved.highScore) : 0,
      bestRound: Number.isFinite(rawSaved?.bestRound) ? Number(rawSaved.bestRound) : 0
    };
    const soundEngine = new SoundEngine();
    soundEngine.preload().catch(() => {
    });
    const hud = new HudController();
    hud.setMuted(soundEngine.isMuted());
    const scene = new FirewallScene();
    scene.configure(
      soundEngine,
      {
        onReady: () => {
          hud.setReady(records.highScore, records.bestRound);
        },
        onScreenChange: (screen, stats) => {
          hud.setScreen(screen, stats);
        },
        onStatsChange: (stats) => {
          hud.updateStats(stats);
        },
        onSaveRecords: (highScore, bestRound) => {
          records.highScore = highScore;
          records.bestRound = bestRound;
          saveState("doomscroll_firewall_records", records).catch(() => {
          });
        }
      },
      records
    );
    hud.on("start", () => scene.startNewRun());
    hud.on("retry", () => scene.startNewRun());
    hud.on("accept", () => scene.acceptLeadCard());
    hud.on("block", () => scene.blockLeadCard());
    hud.on("shield", () => scene.triggerFrictionShield());
    hud.on("selectUpgrade", (id) => scene.chooseUpgrade(id));
    hud.on("toggleMute", () => {
      const muted = soundEngine.toggleMute();
      hud.setMuted(muted);
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b1020",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.pauseSim();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.resumeSim();
        });
      }
    });
    registerAutoSave(() => ({ doomscroll_firewall_records: records }), {
      intervalMs: 15e3
    });
    window.game = {
      get state() {
        return scene.getGameStateSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.pauseSim();
      },
      resume() {
        scene.resumeSim();
      },
      start() {
        scene.startNewRun();
      },
      acceptLead() {
        return scene.acceptLeadCard();
      },
      blockLead() {
        return scene.blockLeadCard();
      },
      triggerShield() {
        return scene.triggerFrictionShield();
      },
      chooseUpgrade(id) {
        scene.chooseUpgrade(id);
      }
    };
  }
  boot().catch((err) => {
    console.error("Failed to boot Doomscroll Firewall:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUw5MUlOVi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2NvbnRlbnQudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL0ZpcmV3YWxsU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IEZpcmV3YWxsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9GaXJld2FsbFNjZW5lJztcbmltcG9ydCB0eXBlIHsgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdFJvdW5kOiBudW1iZXI7XG59XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogU2F2ZWRSZWNvcmRzID0geyBoaWdoU2NvcmU6IDAsIGJlc3RSb3VuZDogMCB9O1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBAZm9udC1mYWNlIHR5cG9ncmFwaHkgaXMgbG9hZGVkIGJlZm9yZSBjYW52YXMgdGV4dCByZW5kZXJzXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBjb25zdCByYXdTYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUmVjb3Jkcz4+KFxuICAgICdkb29tc2Nyb2xsX2ZpcmV3YWxsX3JlY29yZHMnLFxuICAgIERFRkFVTFRfUkVDT1JEUyxcbiAgKTtcbiAgY29uc3QgcmVjb3JkczogU2F2ZWRSZWNvcmRzID0ge1xuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmVkPy5oaWdoU2NvcmUpID8gTnVtYmVyKHJhd1NhdmVkLmhpZ2hTY29yZSkgOiAwLFxuICAgIGJlc3RSb3VuZDogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmVkPy5iZXN0Um91bmQpID8gTnVtYmVyKHJhd1NhdmVkLmJlc3RSb3VuZCkgOiAwLFxuICB9O1xuXG4gIGNvbnN0IHNvdW5kRW5naW5lID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIHNvdW5kRW5naW5lLnByZWxvYWQoKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoKTtcbiAgaHVkLnNldE11dGVkKHNvdW5kRW5naW5lLmlzTXV0ZWQoKSk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgRmlyZXdhbGxTY2VuZSgpO1xuICBzY2VuZS5jb25maWd1cmUoXG4gICAgc291bmRFbmdpbmUsXG4gICAge1xuICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICBodWQuc2V0UmVhZHkocmVjb3Jkcy5oaWdoU2NvcmUsIHJlY29yZHMuYmVzdFJvdW5kKTtcbiAgICAgIH0sXG4gICAgICBvblNjcmVlbkNoYW5nZTogKHNjcmVlbiwgc3RhdHMpID0+IHtcbiAgICAgICAgaHVkLnNldFNjcmVlbihzY3JlZW4sIHN0YXRzKTtcbiAgICAgIH0sXG4gICAgICBvblN0YXRzQ2hhbmdlOiAoc3RhdHMpID0+IHtcbiAgICAgICAgaHVkLnVwZGF0ZVN0YXRzKHN0YXRzKTtcbiAgICAgIH0sXG4gICAgICBvblNhdmVSZWNvcmRzOiAoaGlnaFNjb3JlLCBiZXN0Um91bmQpID0+IHtcbiAgICAgICAgcmVjb3Jkcy5oaWdoU2NvcmUgPSBoaWdoU2NvcmU7XG4gICAgICAgIHJlY29yZHMuYmVzdFJvdW5kID0gYmVzdFJvdW5kO1xuICAgICAgICBzYXZlU3RhdGUoJ2Rvb21zY3JvbGxfZmlyZXdhbGxfcmVjb3JkcycsIHJlY29yZHMpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICByZWNvcmRzLFxuICApO1xuXG4gIGh1ZC5vbignc3RhcnQnLCAoKSA9PiBzY2VuZS5zdGFydE5ld1J1bigpKTtcbiAgaHVkLm9uKCdyZXRyeScsICgpID0+IHNjZW5lLnN0YXJ0TmV3UnVuKCkpO1xuICBodWQub24oJ2FjY2VwdCcsICgpID0+IHNjZW5lLmFjY2VwdExlYWRDYXJkKCkpO1xuICBodWQub24oJ2Jsb2NrJywgKCkgPT4gc2NlbmUuYmxvY2tMZWFkQ2FyZCgpKTtcbiAgaHVkLm9uKCdzaGllbGQnLCAoKSA9PiBzY2VuZS50cmlnZ2VyRnJpY3Rpb25TaGllbGQoKSk7XG4gIGh1ZC5vbignc2VsZWN0VXBncmFkZScsIChpZDogVXBncmFkZUlkKSA9PiBzY2VuZS5jaG9vc2VVcGdyYWRlKGlkKSk7XG4gIGh1ZC5vbigndG9nZ2xlTXV0ZScsICgpID0+IHtcbiAgICBjb25zdCBtdXRlZCA9IHNvdW5kRW5naW5lLnRvZ2dsZU11dGUoKTtcbiAgICBodWQuc2V0TXV0ZWQobXV0ZWQpO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTAyMCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzY2VuZS5wYXVzZVNpbSgpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNjZW5lLnJlc3VtZVNpbSgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBBdXRvLXNhdmUgcmVjb3JkcyBvbiB0YWIgY2xvc2UgLyBwZXJpb2RpYyB0aWNrXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgZG9vbXNjcm9sbF9maXJld2FsbF9yZWNvcmRzOiByZWNvcmRzIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTUwMDAsXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldEdhbWVTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnBhdXNlU2ltKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5yZXN1bWVTaW0oKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgc2NlbmUuc3RhcnROZXdSdW4oKTtcbiAgICB9LFxuICAgIGFjY2VwdExlYWQoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuYWNjZXB0TGVhZENhcmQoKTtcbiAgICB9LFxuICAgIGJsb2NrTGVhZCgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5ibG9ja0xlYWRDYXJkKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyU2hpZWxkKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLnRyaWdnZXJGcmljdGlvblNoaWVsZCgpO1xuICAgIH0sXG4gICAgY2hvb3NlVXBncmFkZShpZDogVXBncmFkZUlkKSB7XG4gICAgICBzY2VuZS5jaG9vc2VVcGdyYWRlKGlkKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdGYWlsZWQgdG8gYm9vdCBEb29tc2Nyb2xsIEZpcmV3YWxsOicsIGVycik7XG59KTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZmlsdGVyTm9kZTogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXRpY0dhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhdGljU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbU1lZGlhU291cmNlOiBNZWRpYUVsZW1lbnRBdWRpb1NvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQ1LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkb29tc2Nyb2xsX2ZpcmV3YWxsX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYWNjZXB0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hY2NlcHQud2F2JyxcbiAgICAgIGJsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9ibG9jay53YXYnLFxuICAgICAgdHJhcF9oaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYXBfaGl0LndhdicsXG4gICAgICB3cm9uZ19ibG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfd3JvbmdfYmxvY2sud2F2JyxcbiAgICAgIHNoaWVsZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicsXG4gICAgICBzdXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2Uud2F2JyxcbiAgICAgIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2JyxcbiAgICAgIHJvdW5kX2NsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9yb3VuZF9jbGVhci53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbUVsICYmIHRoaXMuYmdtRWwucGF1c2VkICYmICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYmdtR2FpbiA9IHRoaXMuYXVkaW8uYmdtR2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgLy8gRmFsbGJhY2sgdG8gYnVpbHQtaW4gcGxheUJnbSBpZiBXZWJBdWRpbyBjb250ZXh0IGlzbid0IHJlYWR5XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2Fzc2V0cy9hdWRpby9sb2ZpX2ZvY3VzX2JnbS5tcDMnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC41NSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIC8vIFJvdXRlIGxvb3BpbmcgbG9maSBCR00gdGhyb3VnaCBhIGR5bmFtaWMgbG93cGFzcyBmaWx0ZXIgc28gdGhlIHNvdW5kc2NhcGVcbiAgICAgIC8vIGxpdGVyYWxseSBjbGVhcnMgdXAgYW5kIG9wZW5zIGludG8gd2FybSBjcnlzdGFsbGluZSBmaWRlbGl0eSBhcyBmb2N1cyByaXNlcy5cbiAgICAgIGNvbnN0IGVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vbG9maV9mb2N1c19iZ20ubXAzJyk7XG4gICAgICBlbC5sb29wID0gdHJ1ZTtcbiAgICAgIGVsLmNyb3NzT3JpZ2luID0gJ2Fub255bW91cyc7XG4gICAgICB0aGlzLmJnbUVsID0gZWw7XG5cbiAgICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVNZWRpYUVsZW1lbnRTb3VyY2UoZWwpO1xuICAgICAgdGhpcy5iZ21NZWRpYVNvdXJjZSA9IHNyYztcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMzIwMDtcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMC44O1xuICAgICAgdGhpcy5maWx0ZXJOb2RlID0gZmlsdGVyO1xuXG4gICAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoYmdtR2Fpbik7XG5cbiAgICAgIC8vIFN1YnRsZSBmaWx0ZXJlZCBwaW5rLWlzaCBkaXN0cmFjdGlvbiBzdGF0aWMgdGhhdCBmYWRlcyB0byAwIHdoZW4gY2FsbVxuICAgICAgY29uc3QgYnVmTGVuID0gY3R4LnNhbXBsZVJhdGUgKiAyO1xuICAgICAgY29uc3Qgbm9pc2VCdWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZkxlbiwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IG5vaXNlQnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgICAgbGV0IGIwID0gMDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmTGVuOyBpKyspIHtcbiAgICAgICAgY29uc3Qgd2hpdGUgPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgICAgIGIwID0gMC45NiAqIGIwICsgd2hpdGUgKiAwLjA0O1xuICAgICAgICBkYXRhW2ldID0gYjAgKiAwLjU7XG4gICAgICB9XG4gICAgICBjb25zdCBub2lzZVNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlU3JjLmJ1ZmZlciA9IG5vaXNlQnVmO1xuICAgICAgbm9pc2VTcmMubG9vcCA9IHRydWU7XG5cbiAgICAgIGNvbnN0IG5vaXNlRmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgbm9pc2VGaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICBub2lzZUZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA5NTA7XG4gICAgICBub2lzZUZpbHRlci5RLnZhbHVlID0gMS4yO1xuXG4gICAgICBjb25zdCBub2lzZUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgbm9pc2VHYWluLmdhaW4udmFsdWUgPSAwLjA7XG5cbiAgICAgIG5vaXNlU3JjLmNvbm5lY3Qobm9pc2VGaWx0ZXIpO1xuICAgICAgbm9pc2VGaWx0ZXIuY29ubmVjdChub2lzZUdhaW4pO1xuICAgICAgbm9pc2VHYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBub2lzZVNyYy5zdGFydCgpO1xuXG4gICAgICB0aGlzLnN0YXRpY1NvdXJjZSA9IG5vaXNlU3JjO1xuICAgICAgdGhpcy5zdGF0aWNHYWluID0gbm9pc2VHYWluO1xuXG4gICAgICBlbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdhc3NldHMvYXVkaW8vbG9maV9mb2N1c19iZ20ubXAzJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNTUsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBNb2R1bGF0ZSBhbWJpZW50IGxvZmkgY2xhcml0eSBiYXNlZCBvbiBjdXJyZW50IGZvY3VzICgwLi4xKSBhbmQgYWN0aXZlIHRocmVhdHMuXG4gICAqIEhpZ2ggZm9jdXMgKyBsb3cgdGhyZWF0cyA9PiBvcGVuLCBjcmlzcCwgd2FybSBsb2ZpICgxNGtIeiBjdXRvZmYsIHplcm8gc3RhdGljKS5cbiAgICogTG93IGZvY3VzIC8gc3VyZ2UgPT4gbXVmZmxlZCwgdGVuc2UgbG8tZmkgKDkwMEh6IGN1dG9mZiwgc3VidGxlIGFueGlvdXMgc3RhdGljKS5cbiAgICovXG4gIHVwZGF0ZUFtYmllbmNlKGZvY3VzUmF0aW86IG51bWJlciwgYWN0aXZlVHJhcHM6IG51bWJlciwgc3VyZ2VBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgdGhyZWF0ID0gTWF0aC5taW4oMSwgYWN0aXZlVHJhcHMgKiAwLjE2ICsgKHN1cmdlQWN0aXZlID8gMC4zNSA6IDApKTtcbiAgICBjb25zdCBjbGFyaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZm9jdXNSYXRpbyAqIDAuOCArICgxIC0gdGhyZWF0KSAqIDAuMjUpKTtcblxuICAgIGlmICh0aGlzLmZpbHRlck5vZGUpIHtcbiAgICAgIGNvbnN0IHRhcmdldEh6ID0gNzUwICsgTWF0aC5wb3coY2xhcml0eSwgMS42KSAqIDE0NTAwO1xuICAgICAgdGhpcy5maWx0ZXJOb2RlLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0SHosIG5vdywgMC4yNSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRpY0dhaW4pIHtcbiAgICAgIGNvbnN0IHRhcmdldFN0YXRpYyA9IE1hdGgubWF4KDAsICgxIC0gY2xhcml0eSkgKiAwLjA4NSk7XG4gICAgICB0aGlzLnN0YXRpY0dhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0U3RhdGljLCBub3csIDAuMjUpO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoXG4gICAga2V5OlxuICAgICAgfCAnYWNjZXB0J1xuICAgICAgfCAnYmxvY2snXG4gICAgICB8ICd0cmFwX2hpdCdcbiAgICAgIHwgJ3dyb25nX2Jsb2NrJ1xuICAgICAgfCAnc2hpZWxkJ1xuICAgICAgfCAnc3VyZ2UnXG4gICAgICB8ICd1cGdyYWRlJ1xuICAgICAgfCAncm91bmRfY2xlYXInXG4gICAgICB8ICdjbGljaycsXG4gICAgb3B0cz86IHsgcmF0ZT86IG51bWJlcjsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtRWwgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zdGF0aWNTb3VyY2U/LnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtRWw/LnBhdXNlKCk7XG4gICAgICB0aGlzLmJnbU1lZGlhU291cmNlPy5kaXNjb25uZWN0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgdGVhcmRvd24gYXVkaW8gZXJyb3JzXG4gICAgfVxuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBDYXJkVGVtcGxhdGUsIFVwZ3JhZGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJPVU5EX0RVUkFUSU9OX1NFQ09ORFMgPSA0NTtcblxuZXhwb3J0IGNvbnN0IENVUklPU0lUWV9DQVJEUzogQ2FyZFRlbXBsYXRlW10gPSBbXG4gIHsgY2F0ZWdvcnk6ICdjdXJpb3NpdHknLCB0aXRsZTogJ0RlZXAtRGl2ZSBFc3NheScsIHNvdXJjZTogJ0xPTkdGT1JNJyB9LFxuICB7IGNhdGVnb3J5OiAnY3VyaW9zaXR5JywgdGl0bGU6IFwiRnJpZW5kJ3MgVm9pY2UgTm90ZVwiLCBzb3VyY2U6ICdJTk5FUiBDSVJDTEUnIH0sXG4gIHsgY2F0ZWdvcnk6ICdjdXJpb3NpdHknLCB0aXRsZTogJ1Jlc2VhcmNoIEJyZWFrdGhyb3VnaCcsIHNvdXJjZTogJ1NDSUVOQ0UgRElHRVNUJyB9LFxuICB7IGNhdGVnb3J5OiAnY3VyaW9zaXR5JywgdGl0bGU6ICdDcmVhdGl2ZSBQcm9tcHQnLCBzb3VyY2U6ICdTVFVESU8gTE9HJyB9LFxuICB7IGNhdGVnb3J5OiAnY3VyaW9zaXR5JywgdGl0bGU6ICdCb29rIEV4Y2VycHQnLCBzb3VyY2U6ICdSRUFESU5HIFFVRVVFJyB9LFxuICB7IGNhdGVnb3J5OiAnY3VyaW9zaXR5JywgdGl0bGU6ICdNZW50b3IgRmVlZGJhY2snLCBzb3VyY2U6ICdDUkFGVCBOT1RFUycgfSxcbiAgeyBjYXRlZ29yeTogJ2N1cmlvc2l0eScsIHRpdGxlOiAnRmllbGQgTm90ZXMnLCBzb3VyY2U6ICdDVVJJT1NJVFkgTEFCJyB9LFxuICB7IGNhdGVnb3J5OiAnY3VyaW9zaXR5JywgdGl0bGU6ICdEZXNpZ24gUGF0dGVybicsIHNvdXJjZTogJ0FSQ0hJVEVDVFVSRScgfSxcbiAgeyBjYXRlZ29yeTogJ2N1cmlvc2l0eScsIHRpdGxlOiAnQWNvdXN0aWMgRGVtbycsIHNvdXJjZTogJ1NPVU5EIFNLRVRDSCcgfSxcbiAgeyBjYXRlZ29yeTogJ2N1cmlvc2l0eScsIHRpdGxlOiAnQ2FsbSBXYWxrIFJlbWluZGVyJywgc291cmNlOiAnV0VMTEJFSU5HJyB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE9VVFJBR0VfQ0FSRFM6IENhcmRUZW1wbGF0ZVtdID0gW1xuICB7IGNhdGVnb3J5OiAnb3V0cmFnZScsIHRpdGxlOiAnQlJFQUtJTkc6IE91dHJhZ2UhJywgc291cmNlOiAnVklSQUwgRkVFRCcgfSxcbiAgeyBjYXRlZ29yeTogJ291dHJhZ2UnLCB0aXRsZTogXCJZb3UgV29uJ3QgQmVsaWV2ZS4uLlwiLCBzb3VyY2U6ICdDTElDS0JBSVQnIH0sXG4gIHsgY2F0ZWdvcnk6ICdvdXRyYWdlJywgdGl0bGU6ICdIb3QgVGFrZSBGaWdodCcsIHNvdXJjZTogJ1JFUExZIFdBUicgfSxcbiAgeyBjYXRlZ29yeTogJ291dHJhZ2UnLCB0aXRsZTogJ0Rvb21zZGF5IFRocmVhZCcsIHNvdXJjZTogJ1BBTklDIExPT1AnIH0sXG4gIHsgY2F0ZWdvcnk6ICdvdXRyYWdlJywgdGl0bGU6ICcxMCBSZWFzb25zIHRvIFJhZ2UnLCBzb3VyY2U6ICdFTkdBR0VNRU5UJyB9LFxuICB7IGNhdGVnb3J5OiAnb3V0cmFnZScsIHRpdGxlOiAnRHJhbWEgQWxlcnQgTGl2ZScsIHNvdXJjZTogJ1RSRU5ESU5HICMxJyB9LFxuICB7IGNhdGVnb3J5OiAnb3V0cmFnZScsIHRpdGxlOiAnRk9NTyBDb3VudGRvd24hJywgc291cmNlOiAnVVJHRU5UIFBJTkcnIH0sXG4gIHsgY2F0ZWdvcnk6ICdvdXRyYWdlJywgdGl0bGU6ICdWaXJhbCBQYW5pYyBDbGlwJywgc291cmNlOiAnQVVUT1BMQVknIH0sXG4gIHsgY2F0ZWdvcnk6ICdvdXRyYWdlJywgdGl0bGU6ICdFbmRsZXNzIFJlcGx5IFdhcicsIHNvdXJjZTogJ01FTlRJT05TICs5OScgfSxcbiAgeyBjYXRlZ29yeTogJ291dHJhZ2UnLCB0aXRsZTogJ1Nob2NraW5nIEJldHJheWFsIScsIHNvdXJjZTogJ0FMR08gQk9PU1QnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTVVUQVRFRF9UUkFQX0NBUkRTOiBDYXJkVGVtcGxhdGVbXSA9IFtcbiAge1xuICAgIGNhdGVnb3J5OiAnb3V0cmFnZScsXG4gICAgZGlzZ3Vpc2VUaXRsZTogJ0RlZXAtRGl2ZSBTdHVkeS4uLicsXG4gICAgZGlzZ3Vpc2VTb3VyY2U6ICdESUdFU1Q/JyxcbiAgICB0aXRsZTogJ0RlZXAtRGl2ZTogUkFHRSBCQUlUIScsXG4gICAgc291cmNlOiAnTVVUQVRFRCBUUkFQJyxcbiAgfSxcbiAge1xuICAgIGNhdGVnb3J5OiAnb3V0cmFnZScsXG4gICAgZGlzZ3Vpc2VUaXRsZTogJ1NjaWVuY2UgVXBkYXRlLi4uJyxcbiAgICBkaXNndWlzZVNvdXJjZTogJ0pPVVJOQUw/JyxcbiAgICB0aXRsZTogJ1BBTklDOiBFdmVyeXRoaW5nIEJyb2tlbiEnLFxuICAgIHNvdXJjZTogJ01VVEFURUQgVFJBUCcsXG4gIH0sXG4gIHtcbiAgICBjYXRlZ29yeTogJ291dHJhZ2UnLFxuICAgIGRpc2d1aXNlVGl0bGU6ICdGcmllbmQgU2hhcmVkIExpbmsnLFxuICAgIGRpc2d1aXNlU291cmNlOiAnTUVTU0FHRT8nLFxuICAgIHRpdGxlOiAnVmlyYWwgT3V0cmFnZSBUaHJlYWQhJyxcbiAgICBzb3VyY2U6ICdNVVRBVEVEIFRSQVAnLFxuICB9LFxuICB7XG4gICAgY2F0ZWdvcnk6ICdvdXRyYWdlJyxcbiAgICBkaXNndWlzZVRpdGxlOiAnQ3JlYXRpdmUgTm90ZXMuLi4nLFxuICAgIGRpc2d1aXNlU291cmNlOiAnU1RVRElPPycsXG4gICAgdGl0bGU6ICdIb3QgVGFrZTogV29yc3QgRXZlciEnLFxuICAgIHNvdXJjZTogJ01VVEFURUQgVFJBUCcsXG4gIH0sXG4gIHtcbiAgICBjYXRlZ29yeTogJ291dHJhZ2UnLFxuICAgIGRpc2d1aXNlVGl0bGU6ICdDYWxtIEd1aWRlLi4uJyxcbiAgICBkaXNndWlzZVNvdXJjZTogJ1dFTExCRUlORz8nLFxuICAgIHRpdGxlOiAnRk9NTzogQWN0IEluIDEwIFNlYyEnLFxuICAgIHNvdXJjZTogJ01VVEFURUQgVFJBUCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9ERUZTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2RlZXBfZm9jdXNfYm9vc3RlcicsXG4gICAgbmFtZTogJ0RlZXAgRm9jdXMgQm9vc3RlcicsXG4gICAgc2hvcnROYW1lOiAnRm9jdXMgQm9vc3QnLFxuICAgIHRhZzogJ0VORVJHWScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQm9vc3RzIHBhc3NpdmUgRm9jdXMgcmVjb3ZlcnkgZHVyaW5nIGNhbG0gd2luZG93cyAoKzMuNS9zKSBhbmQgYWRkcyArNCBib251cyBGb2N1cyB3aGVuIGFjY2VwdGluZyBDdXJpb3NpdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3VyaW9zaXR5X2JlYWNvbicsXG4gICAgbmFtZTogJ0N1cmlvc2l0eSBCZWFjb24nLFxuICAgIHNob3J0TmFtZTogJ0JlYWNvbicsXG4gICAgdGFnOiAnU0lHTkFMJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdJbGx1bWluYXRlcyBnZW51aW5lIEhpZ2gtU2lnbmFsIEN1cmlvc2l0eSB3aXRoIGEgdmVyaWZpZWQgY3J5c3RhbCBoYWxvLCBleHBvc2luZyBkaXNndWlzZWQgQWxnb3JpdGhtIE11dGF0aW9ucyBlYXJseS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbWFydF9maWx0ZXJfYXV0b2Jsb2NrZXInLFxuICAgIG5hbWU6ICdTbWFydCBGaWx0ZXIgQXV0by1CbG9ja2VyJyxcbiAgICBzaG9ydE5hbWU6ICdBdXRvLUJsb2NrJyxcbiAgICB0YWc6ICdGSVJFV0FMTCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnUGVyaW9kaWNhbGx5IGZpcmVzIGFuIGF1dG9tYXRlZCBmaXJld2FsbCBwdWxzZSB0aGF0IGRldGVjdHMgYW5kIHNoYXR0ZXJzIGluY29taW5nIE91dHJhZ2UtQmFpdCB0cmFwcy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBSb3VuZENvbmZpZyB7XG4gIGJhc2VTcGVlZDogbnVtYmVyOyAvLyBweC9zZWMgb24gMTI4MCByZWZlcmVuY2Ugd2lkdGhcbiAgc3Bhd25JbnRlcnZhbDogbnVtYmVyOyAvLyBzZWNvbmRzXG4gIG91dHJhZ2VSYXRpbzogbnVtYmVyOyAvLyAwLi4xXG4gIG11dGF0aW9uU3RhcnRTZWM6IG51bWJlcjsgLy8gZWxhcHNlZCBzZWNvbmRzIGluIHJvdW5kIHdoZW4gbXV0YXRpb24gYmVnaW5zXG4gIG11dGF0aW9uQ2hhbmNlOiBudW1iZXI7IC8vIGNoYW5jZSBhbiBvdXRyYWdlIGNhcmQgc3Bhd25zIGRpc2d1aXNlZFxuICBzdXJnZVRpbWVzOiBudW1iZXJbXTsgLy8gZWxhcHNlZCBzZWNvbmRzIHdoZW4gc3VyZ2VzIHRyaWdnZXJcbiAgc3VyZ2VDb3VudDogbnVtYmVyOyAvLyBjYXJkcyBwZXIgc3VyZ2Vcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFJvdW5kQ29uZmlnKHJvdW5kOiBudW1iZXIpOiBSb3VuZENvbmZpZyB7XG4gIGNvbnN0IHIgPSBNYXRoLm1heCgxLCByb3VuZCk7XG4gIHJldHVybiB7XG4gICAgYmFzZVNwZWVkOiBNYXRoLm1pbigzNDAsIDE0OCArIChyIC0gMSkgKiAyNiksXG4gICAgc3Bhd25JbnRlcnZhbDogTWF0aC5tYXgoMC43MiwgMS44NSAtIChyIC0gMSkgKiAwLjE2KSxcbiAgICBvdXRyYWdlUmF0aW86IE1hdGgubWluKDAuNjgsIDAuNSArIChyIC0gMSkgKiAwLjAzKSxcbiAgICBtdXRhdGlvblN0YXJ0U2VjOiByID09PSAxID8gMjIgOiBNYXRoLm1heCg4LCAxNiAtIChyIC0gMikgKiAzKSxcbiAgICBtdXRhdGlvbkNoYW5jZTogTWF0aC5taW4oMC42MiwgMC4zMiArIChyIC0gMSkgKiAwLjA4KSxcbiAgICBzdXJnZVRpbWVzOiByID09PSAxID8gWzE2LCAzM10gOiBbMTMsIDI3LCAzOF0sXG4gICAgc3VyZ2VDb3VudDogTWF0aC5taW4oOCwgNCArIHIpLFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBVUEdSQURFX0RFRlMgfSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBSdW5TdGF0cywgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkRXZlbnRzIHtcbiAgc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIHJldHJ5OiAoKSA9PiB2b2lkO1xuICBhY2NlcHQ6ICgpID0+IHZvaWQ7XG4gIGJsb2NrOiAoKSA9PiB2b2lkO1xuICBzaGllbGQ6ICgpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIHNlbGVjdFVwZ3JhZGU6IChpZDogVXBncmFkZUlkKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBlbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgSFVEIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBub2RlIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIGV4dGVuZHMgRXZlbnRFbWl0dGVyPEh1ZEV2ZW50cz4ge1xuICBwcml2YXRlIGh1ZFRvcCA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLXRvcCcpO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLWJvdHRvbScpO1xuICBwcml2YXRlIG92ZXJsYXlUaXRsZSA9IGVsPEhUTUxEaXZFbGVtZW50Pignb3ZlcmxheS10aXRsZScpO1xuICBwcml2YXRlIG92ZXJsYXlVcGdyYWRlID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdvdmVybGF5LXVwZ3JhZGUnKTtcbiAgcHJpdmF0ZSBvdmVybGF5R2FtZW92ZXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ292ZXJsYXktZ2FtZW92ZXInKTtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQnKTtcbiAgcHJpdmF0ZSBidG5SZXRyeSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJldHJ5Jyk7XG4gIHByaXZhdGUgYnRuQWNjZXB0ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tYWNjZXB0Jyk7XG4gIHByaXZhdGUgYnRuQmxvY2sgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1ibG9jaycpO1xuICBwcml2YXRlIGJ0blNoaWVsZCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNoaWVsZCcpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG5cbiAgcHJpdmF0ZSBmb2N1c1BjdCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2ZvY3VzLXBjdCcpO1xuICBwcml2YXRlIGZvY3VzRmlsbCA9IGVsPEhUTUxEaXZFbGVtZW50PignZm9jdXMtZmlsbCcpO1xuICBwcml2YXRlIGxhbXBTdGF0ZVRhZyA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2xhbXAtc3RhdGUtdGFnJyk7XG4gIHByaXZhdGUgcXVldWVDb3VudCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3F1ZXVlLWNvdW50Jyk7XG5cbiAgcHJpdmF0ZSByb3VuZExhYmVsID0gZWw8SFRNTFNwYW5FbGVtZW50Pigncm91bmQtbGFiZWwnKTtcbiAgcHJpdmF0ZSB0aW1lckxhYmVsID0gZWw8SFRNTFNwYW5FbGVtZW50PigndGltZXItbGFiZWwnKTtcbiAgcHJpdmF0ZSBzdGF0dXNQaWxsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdzdGF0dXMtcGlsbCcpO1xuICBwcml2YXRlIHVwZ3JhZGVzU3RyaXAgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3VwZ3JhZGVzLXN0cmlwJyk7XG5cbiAgcHJpdmF0ZSBzY29yZVZhbCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3Njb3JlLXZhbCcpO1xuICBwcml2YXRlIGNvbWJvVmFsID0gZWw8SFRNTFNwYW5FbGVtZW50PignY29tYm8tdmFsJyk7XG4gIHByaXZhdGUgc2hpZWxkQmFyRmlsbCA9IGVsPEhUTUxEaXZFbGVtZW50Pignc2hpZWxkLWJhci1maWxsJyk7XG4gIHByaXZhdGUgaGludEFjY2VwdCA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ2hpbnQtYWNjZXB0Jyk7XG4gIHByaXZhdGUgaGludEJsb2NrID0gZWw8SFRNTFNwYW5FbGVtZW50PignaGludC1ibG9jaycpO1xuICBwcml2YXRlIGhpbnRTaGllbGQgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCdoaW50LXNoaWVsZCcpO1xuICBwcml2YXRlIGNvbnRyb2xUaXAgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbnRyb2wtdGlwJyk7XG5cbiAgcHJpdmF0ZSB0aXRsZUJlc3QgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLWJlc3QnKTtcbiAgcHJpdmF0ZSB1cGdFeWVicm93ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd1cGctZXllYnJvdycpO1xuICBwcml2YXRlIHVwZ3JhZGVHcmlkID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd1cGdyYWRlLWdyaWQnKTtcblxuICBwcml2YXRlIGdvU2NvcmUgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dvLXNjb3JlJyk7XG4gIHByaXZhdGUgZ29Sb3VuZCA9IGVsPEhUTUxEaXZFbGVtZW50PignZ28tcm91bmQnKTtcbiAgcHJpdmF0ZSBnb0Jsb2NrZWQgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2dvLWJsb2NrZWQnKTtcbiAgcHJpdmF0ZSBnb0FjY2VwdGVkID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdnby1hY2NlcHRlZCcpO1xuICBwcml2YXRlIGdvQmVzdCA9IGVsPEhUTUxEaXZFbGVtZW50PignZ28tYmVzdCcpO1xuXG4gIHByaXZhdGUgaXNUb3VjaCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5pc1RvdWNoID1cbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3c7XG4gICAgdGhpcy5hcHBseURldmljZUNvcHkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlEZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVG91Y2gpIHtcbiAgICAgIHRoaXMuaGludEFjY2VwdC50ZXh0Q29udGVudCA9ICdUQVAgT1IgU1dJUEUgVVAnO1xuICAgICAgdGhpcy5oaW50QmxvY2sudGV4dENvbnRlbnQgPSAnVEFQIE9SIFNXSVBFIERPV04nO1xuICAgICAgdGhpcy5jb250cm9sVGlwLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcCBidXR0b25zIG9yIHN3aXBlIGNhcmRzIFVwIChBY2NlcHQpIC8gRG93biAoQmxvY2spJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaW50QWNjZXB0LnRleHRDb250ZW50ID0gJ0EgLyBcdTIxOTAgLyBMRUZULUNMSUNLJztcbiAgICAgIHRoaXMuaGludEJsb2NrLnRleHRDb250ZW50ID0gJ0QgLyBcdTIxOTIgLyBSSUdIVC1DTElDSyc7XG4gICAgICB0aGlzLmNvbnRyb2xUaXAudGV4dENvbnRlbnQgPVxuICAgICAgICAnQXVkaXQgdGhlIGhpZ2hsaWdodGVkIGNhcmQgXHUyMDIyIEEvXHUyMTkwIG9yIExlZnQtQ2xpY2sgPSBBY2NlcHQgXHUyMDIyIEQvXHUyMTkyIG9yIFJpZ2h0LUNsaWNrID0gQmxvY2sgXHUyMDIyIFNwYWNlID0gRnJpY3Rpb24gU2hpZWxkJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnc3RhcnQnKSk7XG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgncmV0cnknKSk7XG4gICAgdGhpcy5idG5BY2NlcHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ2FjY2VwdCcpKTtcbiAgICB0aGlzLmJ0bkJsb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdibG9jaycpKTtcbiAgICB0aGlzLmJ0blNoaWVsZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnc2hpZWxkJykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgndG9nZ2xlTXV0ZScpKTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyB0aGUgdGl0bGUgYmFja2Ryb3Agb24gdG91Y2ggZGV2aWNlcyB0byBzdGFydCBvbmNlIHJlYWR5XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm92ZXJsYXlUaXRsZSAmJiAhdGhpcy5idG5TdGFydC5kaXNhYmxlZCkge1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXJ0Jyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeShoaWdoU2NvcmU6IG51bWJlciwgYmVzdFJvdW5kOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBGaXJld2FsbCc7XG4gICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgSElHSCBTQ09SRTogJHtoaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUyMDIyIEJFU1QgUk9VTkQ6ICR7YmVzdFJvdW5kfWA7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICAgIHRoaXMuYnRuTXV0ZS5zdHlsZS5ib3JkZXJDb2xvciA9IG11dGVkXG4gICAgICA/ICdyZ2JhKDI1NSwgNzgsIDExMCwgMC41NSknXG4gICAgICA6ICdyZ2JhKDEzMCwgMjI0LCAyNTUsIDAuMzUpJztcbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4sIHN0YXRzPzogUnVuU3RhdHMpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLm92ZXJsYXlVcGdyYWRlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLm92ZXJsYXlHYW1lb3Zlci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgY29uc3Qgc2hvd0h1ZCA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHNjcmVlbiA9PT0gJ3VwZ3JhZGUnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG5cbiAgICBpZiAoc3RhdHMpIHtcbiAgICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgSElHSCBTQ09SRTogJHtzdGF0cy5oaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUyMDIyIEJFU1QgUk9VTkQ6ICR7c3RhdHMuYmVzdFJvdW5kfWA7XG4gICAgICB9IGVsc2UgaWYgKHNjcmVlbiA9PT0gJ3VwZ3JhZGUnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoc3RhdHMpO1xuICAgICAgfSBlbHNlIGlmIChzY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gc3RhdHMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICAgICAgdGhpcy5nb1JvdW5kLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRzLnJvdW5kKTtcbiAgICAgICAgdGhpcy5nb0Jsb2NrZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMudHJhcHNCbG9ja2VkKTtcbiAgICAgICAgdGhpcy5nb0FjY2VwdGVkLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRzLmN1cmlvc2l0eUFjY2VwdGVkKTtcbiAgICAgICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBgSElHSCBTQ09SRTogJHtzdGF0cy5oaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUyMDIyIEJFU1QgUk9VTkQ6ICR7c3RhdHMuYmVzdFJvdW5kfWA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlcyhzdGF0czogUnVuU3RhdHMpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ0V5ZWJyb3cudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtzdGF0cy5yb3VuZH0gQ0xFQVJFRCBcdTIwMjIgRk9DVVMgUkVTVE9SRURgO1xuICAgIHRoaXMudXBncmFkZUdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBVUEdSQURFX0RFRlMpIHtcbiAgICAgIGNvbnN0IGxldmVsID0gc3RhdHMudXBncmFkZXNbZGVmLmlkXTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBnLWJhZGdlXCI+JHtkZWYudGFnfSBcdTIwMjIgTFYgJHtsZXZlbH0gXHUyMTkyICR7bGV2ZWwgKyAxfTwvc3Bhbj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJ1cGctdGl0bGVcIj4ke2RlZi5uYW1lfTwvaDM+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGctZGVzY1wiPiR7ZGVmLmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidXBnLWFjdGlvblwiPkluc3RhbGwgTW9kdWxlIFx1MjE5Mjwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmVtaXQoJ3NlbGVjdFVwZ3JhZGUnLCBkZWYuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnVwZ3JhZGVHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVN0YXRzKHN0YXRzOiBSdW5TdGF0cyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhc3RTY3JlZW4gPT09ICd0aXRsZScpIHJldHVybjtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc3RhdHMuZm9jdXMgLyBzdGF0cy5tYXhGb2N1cykgKiAxMDApKSk7XG4gICAgdGhpcy5mb2N1c1BjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmZvY3VzRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIGlmIChwY3QgPj0gNjUpIHtcbiAgICAgIHRoaXMuZm9jdXNGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjNDJlOGQ4LCAjOGNmN2M4KSc7XG4gICAgICB0aGlzLmZvY3VzRmlsbC5zdHlsZS5ib3hTaGFkb3cgPSAnMCAwIDEycHggcmdiYSgxMTQsIDI0MiwgMjI4LCAwLjU1KSc7XG4gICAgICB0aGlzLmZvY3VzUGN0LnN0eWxlLmNvbG9yID0gJyM3MmYyZTQnO1xuICAgICAgdGhpcy5sYW1wU3RhdGVUYWcudGV4dENvbnRlbnQgPSAnTEFNUDogQ0FMTSBCTFVFJztcbiAgICAgIHRoaXMubGFtcFN0YXRlVGFnLnN0eWxlLmNvbG9yID0gJyM3MmYyZTQnO1xuICAgIH0gZWxzZSBpZiAocGN0ID49IDM1KSB7XG4gICAgICB0aGlzLmZvY3VzRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmYjM0NywgI2ZmZTA3ZCknO1xuICAgICAgdGhpcy5mb2N1c0ZpbGwuc3R5bGUuYm94U2hhZG93ID0gJzAgMCAxMnB4IHJnYmEoMjU1LCAxNzksIDcxLCAwLjU1KSc7XG4gICAgICB0aGlzLmZvY3VzUGN0LnN0eWxlLmNvbG9yID0gJyNmZmQyNzUnO1xuICAgICAgdGhpcy5sYW1wU3RhdGVUYWcudGV4dENvbnRlbnQgPSAnTEFNUDogVEVOU0UgQU1CRVInO1xuICAgICAgdGhpcy5sYW1wU3RhdGVUYWcuc3R5bGUuY29sb3IgPSAnI2ZmYjM0Nyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm9jdXNGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmYyZTU1LCAjZmY1ZThhKSc7XG4gICAgICB0aGlzLmZvY3VzRmlsbC5zdHlsZS5ib3hTaGFkb3cgPSAnMCAwIDE0cHggcmdiYSgyNTUsIDQ2LCA4NSwgMC43NSknO1xuICAgICAgdGhpcy5mb2N1c1BjdC5zdHlsZS5jb2xvciA9ICcjZmY2YjhiJztcbiAgICAgIHRoaXMubGFtcFN0YXRlVGFnLnRleHRDb250ZW50ID0gJ0xBTVA6IEFOWElPVVMgUkVEJztcbiAgICAgIHRoaXMubGFtcFN0YXRlVGFnLnN0eWxlLmNvbG9yID0gJyNmZjU0NzcnO1xuICAgIH1cblxuICAgIHRoaXMucXVldWVDb3VudC50ZXh0Q29udGVudCA9IGBRdWV1ZWQ6ICR7c3RhdHMuY3VyaW9zaXR5QWNjZXB0ZWR9YDtcbiAgICB0aGlzLnJvdW5kTGFiZWwudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtzdGF0cy5yb3VuZH1gO1xuXG4gICAgY29uc3Qgc2VjcyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbChzdGF0cy50aW1lUmVtYWluaW5nKSk7XG4gICAgY29uc3QgbW0gPSBTdHJpbmcoTWF0aC5mbG9vcihzZWNzIC8gNjApKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIGNvbnN0IHNzID0gU3RyaW5nKHNlY3MgJSA2MCkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLnRpbWVyTGFiZWwudGV4dENvbnRlbnQgPSBgJHttbX06JHtzc31gO1xuXG4gICAgdGhpcy5zdGF0dXNQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3N1cmdlJywgJ211dGF0aW9uJyk7XG4gICAgaWYgKHN0YXRzLnN1cmdlQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwudGV4dENvbnRlbnQgPSAnTk9USUZJQ0FUSU9OIFNVUkdFISc7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwuY2xhc3NMaXN0LmFkZCgnc3VyZ2UnKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRzLm11dGF0aW9uQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwudGV4dENvbnRlbnQgPSAnQUxHTyBNVVRBVElPTiBBQ1RJVkUnO1xuICAgICAgdGhpcy5zdGF0dXNQaWxsLmNsYXNzTGlzdC5hZGQoJ211dGF0aW9uJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdGRUVEIENBTE0nO1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBzdGF0cy5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIGNvbnN0IG11bHQgPSAxICsgTWF0aC5mbG9vcihzdGF0cy5jb21ibyAvIDQpO1xuICAgIHRoaXMuY29tYm9WYWwudGV4dENvbnRlbnQgPSBzdGF0cy5jb21ibyA+IDAgPyBgeCR7bXVsdH0gKCR7c3RhdHMuY29tYm99KWAgOiAneDEnO1xuXG4gICAgLy8gU2hpZWxkIGJ1dHRvblxuICAgIGNvbnN0IGNoYXJnZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzdGF0cy5zaGllbGRDaGFyZ2UpKSk7XG4gICAgdGhpcy5zaGllbGRCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7Y2hhcmdlfSVgO1xuICAgIGNvbnN0IHJlYWR5ID0gY2hhcmdlID49IDEwMDtcbiAgICB0aGlzLmJ0blNoaWVsZC5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIHJlYWR5KTtcbiAgICB0aGlzLmhpbnRTaGllbGQudGV4dENvbnRlbnQgPSByZWFkeVxuICAgICAgPyB0aGlzLmlzVG91Y2hcbiAgICAgICAgPyAnVEFQIFx1MjAyMiBSRUFEWSEnXG4gICAgICAgIDogJ1NQQUNFIFx1MjAyMiBSRUFEWSEnXG4gICAgICA6IGBDSEFSR0lORyAke2NoYXJnZX0lYDtcblxuICAgIC8vIEFjdGl2ZSB1cGdyYWRlcyBjaGlwc1xuICAgIGNvbnN0IGNoaXBzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVfREVGUykge1xuICAgICAgY29uc3QgbHYgPSBzdGF0cy51cGdyYWRlc1tkZWYuaWRdO1xuICAgICAgaWYgKGx2ID4gMCkge1xuICAgICAgICBjaGlwcy5wdXNoKGA8c3BhbiBjbGFzcz1cInVwZy1jaGlwXCI+JHtkZWYuc2hvcnROYW1lfSBMdiR7bHZ9PC9zcGFuPmApO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBodG1sID0gY2hpcHMuam9pbignJyk7XG4gICAgaWYgKHRoaXMudXBncmFkZXNTdHJpcC5pbm5lckhUTUwgIT09IGh0bWwpIHtcbiAgICAgIHRoaXMudXBncmFkZXNTdHJpcC5pbm5lckhUTUwgPSBodG1sO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDVVJJT1NJVFlfQ0FSRFMsXG4gIE1VVEFURURfVFJBUF9DQVJEUyxcbiAgT1VUUkFHRV9DQVJEUyxcbiAgUk9VTkRfRFVSQVRJT05fU0VDT05EUyxcbiAgZ2V0Um91bmRDb25maWcsXG59IGZyb20gJy4uL2NvbnRlbnQnO1xuaW1wb3J0IHR5cGUge1xuICBBbGVydENhdGVnb3J5LFxuICBDYXJkVGVtcGxhdGUsXG4gIEdhbWVTY3JlZW4sXG4gIFJ1blN0YXRzLFxuICBVcGdyYWRlSWQsXG4gIFVwZ3JhZGVMZXZlbHMsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEFsZXJ0Q2FyZEVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHRlbXBsYXRlOiBDYXJkVGVtcGxhdGU7XG4gIGNhdGVnb3J5OiBBbGVydENhdGVnb3J5O1xuICBpc0Rpc2d1aXNlZDogYm9vbGVhbjtcbiAgcmV2ZWFsZWQ6IGJvb2xlYW47XG4gIGdsaXRjaFRpbWVyOiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgaWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzb3VyY2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmVhY29uQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxhbmVPZmZzZXRZOiBudW1iZXI7XG4gIHJlc29sdmVkOiBib29sZWFuO1xuICBkcmFnU3RhcnRZOiBudW1iZXIgfCBudWxsO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc3RhcnRTY2FsZTogbnVtYmVyO1xuICBlbmRTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEZpcmV3YWxsU2NlbmVDYWxsYmFja3Mge1xuICBvblNjcmVlbkNoYW5nZTogKHNjcmVlbjogR2FtZVNjcmVlbiwgc3RhdHM6IFJ1blN0YXRzKSA9PiB2b2lkO1xuICBvblN0YXRzQ2hhbmdlOiAoc3RhdHM6IFJ1blN0YXRzKSA9PiB2b2lkO1xuICBvblNhdmVSZWNvcmRzOiAoaGlnaFNjb3JlOiBudW1iZXIsIGJlc3RSb3VuZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRmlyZXdhbGxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc291bmRFbmdpbmUhOiBTb3VuZEVuZ2luZTtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBGaXJld2FsbFNjZW5lQ2FsbGJhY2tzO1xuXG4gIC8vIFNjcmVlbiAmIHJ1biBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhdHMhOiBSdW5TdGF0cztcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKHVwZGF0ZWQgYnkgbGF5b3V0U2NlbmUpXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIHRyYWNrWSA9IDM4MDtcbiAgcHJpdmF0ZSB0cmFja0hlaWdodCA9IDEzMjtcbiAgcHJpdmF0ZSBnYXRlWCA9IDc5MDtcbiAgcHJpdmF0ZSBjb3JlWCA9IDExMDA7XG4gIHByaXZhdGUgbGFtcFggPSAxMTM1O1xuICBwcml2YXRlIGxhbXBZID0gMTg4O1xuXG4gIC8vIEVudmlyb25tZW50IGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1iaWVudFRpbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRyYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNoZXZyb25PZmZzZXQgPSAwO1xuICBwcml2YXRlIGdhdGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2F0ZVNjYW5HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGFyZ2V0UmV0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmb2N1c0NvcmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYXVyYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhdXJhT3JiaXRlcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZGVza0xhbXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFtcFNoZWxmR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhbXBDb25lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhbXBHbG93U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdhdGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvcmVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRhbWFnZVZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzaGllbGRXYXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF1dG9CbG9ja0JlYW1HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW1iaWVudE1vdGVzOiB7IGltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBzcGVlZFk6IG51bWJlcjsgcGhhc2U6IG51bWJlcjsgYmFzZUFscGhhOiBudW1iZXIgfVtdID0gW107XG5cbiAgLy8gQ2FyZHMgJiBzaW11bGF0aW9uIHRpbWVyc1xuICBwcml2YXRlIGNhcmRzOiBBbGVydENhcmRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIG5leHRDYXJkSWQgPSAxO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIHJvdW5kRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDAuNjtcbiAgcHJpdmF0ZSBzdXJnZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzdXJnZVJlbWFpbmluZ0NhcmRzID0gMDtcbiAgcHJpdmF0ZSBzdXJnZVNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGF1dG9CbG9ja1RpbWVyID0gNS4wO1xuICBwcml2YXRlIGNhbG1XaW5kb3dUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFtcEFueGlvdXNGbGFzaCA9IDA7XG4gIHByaXZhdGUgc2hpZWxkV2F2ZVByb2dyZXNzID0gLTE7XG4gIHByaXZhdGUgYXV0b0Jsb2NrQmVhbUFscGhhID0gMDtcbiAgcHJpdmF0ZSBhdXRvQmxvY2tCZWFtVGFyZ2V0ID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgY3VycmVudExhbXBDb2xvciA9IG5ldyBQaGFzZXIuRGlzcGxheS5Db2xvcig2NiwgMjMyLCAyMTYpO1xuICBwcml2YXRlIGh1ZFN5bmNBY2N1bXVsYXRvciA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZFByZXYgPSB7IGFjY2VwdDogZmFsc2UsIGJsb2NrOiBmYWxzZSwgc2hpZWxkOiBmYWxzZSB9O1xuXG4gIC8vIEJvdW5kIHJlc2l6ZSBoYW5kbGVyIHNvIHdlIGNhbiBjbGVhbiB1cCBvbiBzaHV0ZG93blxuICBwcml2YXRlIGJvdW5kUmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZpcmV3YWxsU2NlbmUnIH0pO1xuICB9XG5cbiAgY29uZmlndXJlKFxuICAgIHNvdW5kRW5naW5lOiBTb3VuZEVuZ2luZSxcbiAgICBjYWxsYmFja3M6IEZpcmV3YWxsU2NlbmVDYWxsYmFja3MsXG4gICAgaW5pdGlhbFJlY29yZHM6IHsgaGlnaFNjb3JlOiBudW1iZXI7IGJlc3RSb3VuZDogbnVtYmVyIH0sXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc291bmRFbmdpbmUgPSBzb3VuZEVuZ2luZTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnN0YXRzID0gdGhpcy5jcmVhdGVGcmVzaFN0YXRzKGluaXRpYWxSZWNvcmRzLmhpZ2hTY29yZSwgaW5pdGlhbFJlY29yZHMuYmVzdFJvdW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRnJlc2hTdGF0cyhoaWdoU2NvcmU6IG51bWJlciwgYmVzdFJvdW5kOiBudW1iZXIpOiBSdW5TdGF0cyB7XG4gICAgY29uc3QgdXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMgPSB7XG4gICAgICBkZWVwX2ZvY3VzX2Jvb3N0ZXI6IDAsXG4gICAgICBjdXJpb3NpdHlfYmVhY29uOiAwLFxuICAgICAgc21hcnRfZmlsdGVyX2F1dG9ibG9ja2VyOiAwLFxuICAgIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgaGlnaFNjb3JlLFxuICAgICAgYmVzdFJvdW5kLFxuICAgICAgcm91bmQ6IDEsXG4gICAgICB0aW1lUmVtYWluaW5nOiBST1VORF9EVVJBVElPTl9TRUNPTkRTLFxuICAgICAgZm9jdXM6IDg1LFxuICAgICAgbWF4Rm9jdXM6IDEwMCxcbiAgICAgIGNvbWJvOiAwLFxuICAgICAgbWF4Q29tYm86IDAsXG4gICAgICBzaGllbGRDaGFyZ2U6IDEwMCxcbiAgICAgIHRyYXBzQmxvY2tlZDogMCxcbiAgICAgIGN1cmlvc2l0eUFjY2VwdGVkOiAwLFxuICAgICAgdHJhcHNNaXNzZWQ6IDAsXG4gICAgICB3cm9uZ0Jsb2NrczogMCxcbiAgICAgIHN1cmdlQWN0aXZlOiBmYWxzZSxcbiAgICAgIG11dGF0aW9uQWN0aXZlOiBmYWxzZSxcbiAgICAgIHVwZ3JhZGVzLFxuICAgIH07XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3R1ZGlvX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdHVkaW9fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2xhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvZGVza19sYW1wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9jdXNfY29yZScsICdhc3NldHMvc3ByaXRlcy9mb2N1c19jb3JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmlyZXdhbGxfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9maXJld2FsbF9nYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3VyaW9zaXR5X2ljb24nLCAnYXNzZXRzL3Nwcml0ZXMvY3VyaW9zaXR5X2ljb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvdXRyYWdlX2ljb24nLCAnYXNzZXRzL3Nwcml0ZXMvb3V0cmFnZV9pY29uLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZW5zdXJlUHJvY2VkdXJhbFRleHR1cmVzKCk7XG4gICAgdGhpcy5jYXJkcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5hdXJhT3JiaXRlcnMgPSBbXTtcbiAgICB0aGlzLmFtYmllbnRNb3RlcyA9IFtdO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0dWRpb19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5hbWJpZW50VGludCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwYjE1MjgsIDAuMjUpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBTb2Z0IGZsb2F0aW5nIGJhY2tncm91bmQgZGlnaXRhbCBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKE1hdGgucmFuZG9tKCkgKiAxMjgwLCBNYXRoLnJhbmRvbSgpICogNzIwLCAnc3BhcmtfZG90JylcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAuc2V0U2NhbGUoMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIyKTtcbiAgICAgIHRoaXMuYW1iaWVudE1vdGVzLnB1c2goe1xuICAgICAgICBpbWcsXG4gICAgICAgIHNwZWVkWTogOCArIE1hdGgucmFuZG9tKCkgKiAxNixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgYmFzZUFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBQdWxzaW5nIE5lb24gRGVzayBMYW1wICh2b2x1bWV0cmljIGNvbmUgYmVoaW5kLCBzaGVsZiwgbGFtcCBzcHJpdGUsIGdsb3dpbmcgZGlmZnVzZXIgaGFsbylcbiAgICB0aGlzLmxhbXBDb25lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICB0aGlzLmxhbXBTaGVsZkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5sYW1wR2xvd1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICB0aGlzLmRlc2tMYW1wU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rlc2tfbGFtcCcpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNC4gQ29udmV5b3IgVHJhY2sgJiBBdWRpdCBab25lXG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyA1LiBGb2N1cyBDb3JlICYgRmxvYXRpbmcgRGlnaXRhbCBBdXJhc1xuICAgIHRoaXMuYXVyYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IG9yYiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc3BhcmtfZG90JylcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgICAuc2V0U2NhbGUoMC4zMik7XG4gICAgICB0aGlzLmF1cmFPcmJpdGVycy5wdXNoKG9yYik7XG4gICAgfVxuICAgIHRoaXMuZm9jdXNDb3JlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZvY3VzX2NvcmUnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gNi4gRmlyZXdhbGwgR2F0ZSAoYmVoaW5kL292ZXIgY2FyZHMpICYgZGllZ2V0aWMgbGFiZWxzXG4gICAgdGhpcy5nYXRlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZpcmV3YWxsX2dhdGUnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmdhdGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRklSRVdBTEwgR0FURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGNmN2U4JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA4MTAyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmNvcmVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRk9DVVMgQ09SRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjYzhiZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA4MTAyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmdhdGVTY2FuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG4gICAgdGhpcy50YXJnZXRSZXRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMyk7XG4gICAgdGhpcy5hdXRvQmxvY2tCZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy5zaGllbGRXYXZlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyA3LiBEYW1hZ2UgZWRnZSB2aWduZXR0ZSBmbGFzaFxuICAgIHRoaXMuZGFtYWdlVmlnbmV0dGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4ZmYyNDRjLCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDMwKTtcblxuICAgIC8vIElucHV0IHNldHVwOiBkaXNhYmxlIGNvbnRleHQgbWVudSBzbyByaWdodC1jbGljayBjbGVhbmx5IGJsb2NrcyB0cmFwc1xuICAgIHRoaXMuaW5wdXQubW91c2U/LmRpc2FibGVDb250ZXh0TWVudSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkSW5wdXRzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblJlYWR5KCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TY3JlZW5DaGFuZ2UoJ3RpdGxlJywgdGhpcy5zdGF0cyk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVByb2NlZHVyYWxUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2dsb3cnKSkge1xuICAgICAgY29uc3Qgc2l6ZSA9IDEyODtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X2dsb3cnLCBzaXplLCBzaXplKTtcbiAgICAgIGlmIChjYW52YXNUZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzaXplIC8gMiwgc2l6ZSAvIDIsIDIsIHNpemUgLyAyLCBzaXplIC8gMiwgc2l6ZSAvIDIpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwwLjk1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSgyNTUsMjU1LDI1NSwwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDI1NSwyNTUsMjU1LDAuMTIpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgc2l6ZSwgc2l6ZSk7XG4gICAgICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHtcbiAgICAgIGNvbnN0IHNpemUgPSAzMjtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzcGFya19kb3QnLCBzaXplLCBzaXplKTtcbiAgICAgIGlmIChjYW52YXNUZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxNiwgMTYsIDEsIDE2LCAxNiwgMTUpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgyNTUsMjU1LDI1NSwwLjc1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1BJywgKCkgPT4gdGhpcy5hY2NlcHRMZWFkQ2FyZCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1MRUZUJywgKCkgPT4gdGhpcy5hY2NlcHRMZWFkQ2FyZCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1XJywgKCkgPT4gdGhpcy5hY2NlcHRMZWFkQ2FyZCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1VUCcsICgpID0+IHRoaXMuYWNjZXB0TGVhZENhcmQoKSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1EJywgKCkgPT4gdGhpcy5ibG9ja0xlYWRDYXJkKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVJJR0hUJywgKCkgPT4gdGhpcy5ibG9ja0xlYWRDYXJkKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVMnLCAoKSA9PiB0aGlzLmJsb2NrTGVhZENhcmQoKSk7XG4gICAga2Iub24oJ2tleWRvd24tRE9XTicsICgpID0+IHRoaXMuYmxvY2tMZWFkQ2FyZCgpKTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy50cmlnZ2VyRnJpY3Rpb25TaGllbGQoKSk7XG4gICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLmFtYmllbnRUaW50LnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5kYW1hZ2VWaWduZXR0ZS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0NjAgfHwgdGhpcy52aWV3VyA8IDg4MDtcbiAgICB0aGlzLnRyYWNrWSA9IHRoaXMudmlld0ggKiAoY29tcGFjdCA/IDAuNTIgOiAwLjU0KTtcbiAgICB0aGlzLnRyYWNrSGVpZ2h0ID0gY29tcGFjdCA/IDEwNCA6IDEzODtcbiAgICB0aGlzLmdhdGVYID0gdGhpcy52aWV3VyAqIChjb21wYWN0ID8gMC42MiA6IDAuNjQpO1xuICAgIHRoaXMuY29yZVggPSB0aGlzLnZpZXdXICogKGNvbXBhY3QgPyAwLjg3IDogMC44Nik7XG5cbiAgICAvLyBEZXNrIGxhbXAgc2l0cyBvbiB0aGUgdXBwZXItcmlnaHQgZGVzay9zaGVsZiB6b25lLCBjbGVhcmx5IHZpc2libGUgd2l0aG91dCBjb2xsaWRpbmcgd2l0aCBIVURcbiAgICB0aGlzLmxhbXBYID0gdGhpcy52aWV3VyAqIChjb21wYWN0ID8gMC45MCA6IDAuODkpO1xuICAgIHRoaXMubGFtcFkgPSB0aGlzLnRyYWNrWSAtIChjb21wYWN0ID8gNzggOiAxMTIpO1xuXG4gICAgY29uc3QgbGFtcFNjYWxlID0gY29tcGFjdCA/IDAuMzggOiAwLjU0O1xuICAgIHRoaXMuZGVza0xhbXBTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5sYW1wWCwgdGhpcy5sYW1wWSkuc2V0U2NhbGUobGFtcFNjYWxlKTtcbiAgICB0aGlzLmxhbXBHbG93U3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5sYW1wWCArIDI2ICogbGFtcFNjYWxlLCB0aGlzLmxhbXBZIC0gMTk2ICogbGFtcFNjYWxlKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAxLjcgOiAyLjUpO1xuXG4gICAgLy8gU2xlZWsgZmxvYXRpbmcgc3R1ZGlvIHNoZWxmIGJlbmVhdGggdGhlIGRlc2sgbGFtcCBiYXNlXG4gICAgdGhpcy5sYW1wU2hlbGZHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzaGVsZlcgPSBjb21wYWN0ID8gOTIgOiAxMzI7XG4gICAgY29uc3Qgc2hlbGZZID0gdGhpcy5sYW1wWSAtIDQ7XG4gICAgdGhpcy5sYW1wU2hlbGZHZnguZmlsbFN0eWxlKDB4MTYyMjM4LCAwLjkyKTtcbiAgICB0aGlzLmxhbXBTaGVsZkdmeC5maWxsUm91bmRlZFJlY3QodGhpcy5sYW1wWCAtIHNoZWxmVyAqIDAuNSwgc2hlbGZZLCBzaGVsZlcsIDgsIDQpO1xuICAgIHRoaXMubGFtcFNoZWxmR2Z4LmxpbmVTdHlsZSgxLjUsIDB4NzJmMmU0LCAwLjU1KTtcbiAgICB0aGlzLmxhbXBTaGVsZkdmeC5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLmxhbXBYIC0gc2hlbGZXICogMC41LCBzaGVsZlksIHNoZWxmVywgOCwgNCk7XG5cbiAgICAvLyBGaXJld2FsbCBnYXRlIGFyY2ggY2VudGVyZWQgb24gdGhlIHRyYWNrXG4gICAgY29uc3QgZ2F0ZVNjYWxlID0gY29tcGFjdCA/IDAuNTYgOiAwLjc4O1xuICAgIHRoaXMuZ2F0ZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmdhdGVYLCB0aGlzLnRyYWNrWSArIDQpLnNldFNjYWxlKGdhdGVTY2FsZSk7XG4gICAgdGhpcy5nYXRlTGFiZWwuc2V0UG9zaXRpb24odGhpcy5nYXRlWCwgdGhpcy50cmFja1kgLSB0aGlzLnRyYWNrSGVpZ2h0ICogMC41IC0gKGNvbXBhY3QgPyAyMiA6IDM0KSk7XG5cbiAgICAvLyBGb2N1cyBDb3JlIG9yYiBjZW50ZXJlZCBhdCByaWdodCBlbmQgb2YgdHJhY2tcbiAgICBjb25zdCBjb3JlU2NhbGUgPSBjb21wYWN0ID8gMC40NCA6IDAuNjI7XG4gICAgdGhpcy5mb2N1c0NvcmVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jb3JlWCwgdGhpcy50cmFja1kpLnNldFNjYWxlKGNvcmVTY2FsZSk7XG4gICAgdGhpcy5jb3JlTGFiZWwuc2V0UG9zaXRpb24odGhpcy5jb3JlWCwgdGhpcy50cmFja1kgKyB0aGlzLnRyYWNrSGVpZ2h0ICogMC41ICsgKGNvbXBhY3QgPyAyMCA6IDI4KSk7XG4gIH1cblxuICAvLyAtLS0gUHVibGljIEFQSSBjYWxsZWQgYnkgSFVEIC8gbWFpbi50cyAvIHdpbmRvdy5nYW1lIC0tLVxuXG4gIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRFbmdpbmUudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5jbGVhckFjdGl2ZUNhcmRzKCk7XG4gICAgdGhpcy5zdGF0cyA9IHRoaXMuY3JlYXRlRnJlc2hTdGF0cyh0aGlzLnN0YXRzLmhpZ2hTY29yZSwgdGhpcy5zdGF0cy5iZXN0Um91bmQpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5iZWdpblJvdW5kKDEpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2NyZWVuQ2hhbmdlKCdwbGF5aW5nJywgdGhpcy5zdGF0cyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0c0NoYW5nZSh0aGlzLnN0YXRzKTtcbiAgfVxuXG4gIGNob29zZVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3VwZ3JhZGUnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5KCd1cGdyYWRlJyk7XG4gICAgdGhpcy5zdGF0cy51cGdyYWRlc1tpZF0gKz0gMTtcbiAgICAvLyBSZXN0b3JlIGEgYml0IG9mIEZvY3VzIEVuZXJneSBhcyByZXdhcmQgZm9yIHN1cnZpdmluZyB0aGUgcm91bmRcbiAgICB0aGlzLnN0YXRzLmZvY3VzID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhGb2N1cywgdGhpcy5zdGF0cy5mb2N1cyArIDIyKTtcbiAgICB0aGlzLnN0YXRzLnJvdW5kICs9IDE7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5iZWdpblJvdW5kKHRoaXMuc3RhdHMucm91bmQpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2NyZWVuQ2hhbmdlKCdwbGF5aW5nJywgdGhpcy5zdGF0cyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0c0NoYW5nZSh0aGlzLnN0YXRzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5Sb3VuZChyb3VuZE51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckFjdGl2ZUNhcmRzKCk7XG4gICAgdGhpcy5yb3VuZEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3RhdHMudGltZVJlbWFpbmluZyA9IFJPVU5EX0RVUkFUSU9OX1NFQ09ORFM7XG4gICAgdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdHMubXV0YXRpb25BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN1cmdlSW5kZXggPSAwO1xuICAgIHRoaXMuc3VyZ2VSZW1haW5pbmdDYXJkcyA9IDA7XG4gICAgdGhpcy5zdXJnZVNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuNTU7XG4gICAgdGhpcy5hdXRvQmxvY2tUaW1lciA9IHRoaXMuZ2V0QXV0b0Jsb2NrSW50ZXJ2YWwoKTtcbiAgICB0aGlzLmNhbG1XaW5kb3dUaW1lciA9IDA7XG5cbiAgICAvLyBTcGF3biBhbiBpbW1lZGlhdGUgZnJpZW5kbHkgQ3VyaW9zaXR5IGNhcmQgc28gdGhlIHRyYWNrIGZlZWxzIGFsaXZlIHJpZ2h0IGF3YXlcbiAgICB0aGlzLnNwYXduQ2FyZCgnY3VyaW9zaXR5JywgZmFsc2UsIGZhbHNlKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy52aWV3VyAqIDAuNDIsXG4gICAgICB0aGlzLnRyYWNrWSAtIDkwLFxuICAgICAgYFJPVU5EICR7cm91bmROdW19IFx1MjAxNCBGSVJFV0FMTCBBQ1RJVkVgLFxuICAgICAgJyM3MmYyZTQnLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGdldEF1dG9CbG9ja0ludGVydmFsKCk6IG51bWJlciB7XG4gICAgY29uc3QgbHYgPSB0aGlzLnN0YXRzLnVwZ3JhZGVzLnNtYXJ0X2ZpbHRlcl9hdXRvYmxvY2tlcjtcbiAgICBpZiAobHYgPD0gMCkgcmV0dXJuIDk5OTtcbiAgICByZXR1cm4gTWF0aC5tYXgoMS44LCA2LjIgLSAobHYgLSAxKSAqIDEuMzUpO1xuICB9XG5cbiAgcGF1c2VTaW0oKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcmVzdW1lU2ltKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gIH1cblxuICBnZXRHYW1lU3RhdGVTbmFwc2hvdCgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnN0YXRzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLnN0YXRzLmZvY3VzKSxcbiAgICAgIGZvY3VzOiBNYXRoLnJvdW5kKHRoaXMuc3RhdHMuZm9jdXMpLFxuICAgICAgcm91bmQ6IHRoaXMuc3RhdHMucm91bmQsXG4gICAgICBjb21ibzogdGhpcy5zdGF0cy5jb21ibyxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5zdGF0cy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBzaGllbGRDaGFyZ2U6IE1hdGgucm91bmQodGhpcy5zdGF0cy5zaGllbGRDaGFyZ2UpLFxuICAgICAgYWN0aXZlQ2FyZHM6IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiAhYy5yZXNvbHZlZCkubGVuZ3RoLFxuICAgICAgc3VyZ2VBY3RpdmU6IHRoaXMuc3RhdHMuc3VyZ2VBY3RpdmUsXG4gICAgICBtdXRhdGlvbkFjdGl2ZTogdGhpcy5zdGF0cy5tdXRhdGlvbkFjdGl2ZSxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMuZ2F0ZVgpLCB5OiBNYXRoLnJvdW5kKHRoaXMudHJhY2tZKSB9LFxuICAgIH07XG4gIH1cblxuICAvLyAtLS0gQ29yZSBTb3J0aW5nIEFjdGlvbnMgLS0tXG5cbiAgcHJpdmF0ZSBnZXRMZWFkQ2FyZCgpOiBBbGVydENhcmRFbnRpdHkgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogQWxlcnRDYXJkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGlmIChjLnJlc29sdmVkKSBjb250aW51ZTtcbiAgICAgIGlmICghYmVzdCB8fCBjLmNvbnRhaW5lci54ID4gYmVzdC5jb250YWluZXIueCkge1xuICAgICAgICBiZXN0ID0gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBhY2NlcHRMZWFkQ2FyZCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGxlYWQgPSB0aGlzLmdldExlYWRDYXJkKCk7XG4gICAgaWYgKCFsZWFkKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5yZXNvbHZlQ2FyZChsZWFkLCAnYWNjZXB0Jyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBibG9ja0xlYWRDYXJkKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbGVhZCA9IHRoaXMuZ2V0TGVhZENhcmQoKTtcbiAgICBpZiAoIWxlYWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJlc29sdmVDYXJkKGxlYWQsICdibG9jaycpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdHJpZ2dlckZyaWN0aW9uU2hpZWxkKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdHMuc2hpZWxkQ2hhcmdlIDwgMTAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXRzLnNoaWVsZENoYXJnZSA9IDA7XG4gICAgdGhpcy5zaGllbGRXYXZlUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheSgnc2hpZWxkJyk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgyNSk7XG5cbiAgICBsZXQgY2xlYXJlZCA9IDA7XG4gICAgZm9yIChjb25zdCBjYXJkIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGlmIChjYXJkLnJlc29sdmVkKSBjb250aW51ZTtcbiAgICAgIGlmIChjYXJkLmNhdGVnb3J5ID09PSAnb3V0cmFnZScpIHtcbiAgICAgICAgY2xlYXJlZCsrO1xuICAgICAgICB0aGlzLnJlc29sdmVDYXJkKGNhcmQsICdibG9jaycsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQm9vc3QgY3VyaW9zaXR5IGNhcmRzIHdpdGggYSBjYWxtIHNoaW1tZXJcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KGNhcmQuY29udGFpbmVyLngsIGNhcmQuY29udGFpbmVyLnksIDB4NzJmMmU0LCA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5nYXRlWCxcbiAgICAgIHRoaXMudHJhY2tZIC0gODgsXG4gICAgICBjbGVhcmVkID4gMCA/IGBGUklDVElPTiBTSElFTEQhIC0ke2NsZWFyZWR9IFRSQVBTYCA6ICdGUklDVElPTiBTSElFTEQgUFVMU0UhJyxcbiAgICAgICcjYzNiNmZmJyxcbiAgICApO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdHNDaGFuZ2UodGhpcy5zdGF0cyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVDYXJkKFxuICAgIGNhcmQ6IEFsZXJ0Q2FyZEVudGl0eSxcbiAgICBhY3Rpb246ICdhY2NlcHQnIHwgJ2Jsb2NrJyxcbiAgICBpc0F1dG9tYXRlZCA9IGZhbHNlLFxuICApOiB2b2lkIHtcbiAgICBpZiAoY2FyZC5yZXNvbHZlZCkgcmV0dXJuO1xuICAgIGNhcmQucmVzb2x2ZWQgPSB0cnVlO1xuICAgIGNhcmQuY29udGFpbmVyLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgY3ggPSBjYXJkLmNvbnRhaW5lci54O1xuICAgIGNvbnN0IGN5ID0gY2FyZC5jb250YWluZXIueTtcblxuICAgIGlmIChhY3Rpb24gPT09ICdhY2NlcHQnKSB7XG4gICAgICBpZiAoY2FyZC5jYXRlZ29yeSA9PT0gJ2N1cmlvc2l0eScpIHtcbiAgICAgICAgLy8gQ29ycmVjdCBhY2NlcHQhXG4gICAgICAgIHRoaXMuc3RhdHMuY29tYm8gKz0gMTtcbiAgICAgICAgdGhpcy5zdGF0cy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMuc3RhdHMubWF4Q29tYm8sIHRoaXMuc3RhdHMuY29tYm8pO1xuICAgICAgICB0aGlzLnN0YXRzLmN1cmlvc2l0eUFjY2VwdGVkICs9IDE7XG4gICAgICAgIGNvbnN0IG11bHQgPSAxICsgTWF0aC5mbG9vcih0aGlzLnN0YXRzLmNvbWJvIC8gNCk7XG4gICAgICAgIGNvbnN0IHB0cyA9IDEyMCAqIG11bHQ7XG4gICAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gcHRzO1xuICAgICAgICBjb25zdCBmb2N1c0dhaW4gPSA5ICsgdGhpcy5zdGF0cy51cGdyYWRlcy5kZWVwX2ZvY3VzX2Jvb3N0ZXIgKiA0O1xuICAgICAgICB0aGlzLnN0YXRzLmZvY3VzID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhGb2N1cywgdGhpcy5zdGF0cy5mb2N1cyArIGZvY3VzR2Fpbik7XG4gICAgICAgIHRoaXMuc3RhdHMuc2hpZWxkQ2hhcmdlID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRzLnNoaWVsZENoYXJnZSArIDEwKTtcblxuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXkoJ2FjY2VwdCcsIHtcbiAgICAgICAgICByYXRlOiBNYXRoLm1pbigxLjI1LCAwLjk2ICsgdGhpcy5zdGF0cy5jb21ibyAqIDAuMDE1KSxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjeCwgY3ksIDB4NzJmMmU0LCAxMCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY3gsIGN5IC0gMzYsIGArJHtwdHN9IFx1MjAyMiArJHtmb2N1c0dhaW59IEZPQ1VTYCwgJyM4OWY3YzknKTtcblxuICAgICAgICAvLyBTbW9vdGggYXJjIHVwd2FyZCBpbnRvIHRoZSBGb2N1cyBDb3JlXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICAgICAgeDogdGhpcy5jb3JlWCxcbiAgICAgICAgICB5OiB0aGlzLnRyYWNrWSAtIDQwLFxuICAgICAgICAgIHNjYWxlWDogMC4zNSxcbiAgICAgICAgICBzY2FsZVk6IDAuMzUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmRlc3Ryb3lDYXJkKGNhcmQpLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFjY2VwdGVkIGFuIE91dHJhZ2UtQmFpdCBUcmFwIVxuICAgICAgICB0aGlzLmFwcGx5VHJhcERhbWFnZShjeCwgY3ksIDE2LCAnT1VUUkFHRSBBQ0NFUFRFRCEnKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgICAgICB4OiB0aGlzLmNvcmVYLFxuICAgICAgICAgIHk6IHRoaXMudHJhY2tZLFxuICAgICAgICAgIHNjYWxlWDogMS4xNSxcbiAgICAgICAgICBzY2FsZVk6IDEuMTUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMuZGVzdHJveUNhcmQoY2FyZCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBY3Rpb24gPT09ICdibG9jaydcbiAgICAgIGlmIChjYXJkLmNhdGVnb3J5ID09PSAnb3V0cmFnZScpIHtcbiAgICAgICAgLy8gQ29ycmVjdCBibG9jayFcbiAgICAgICAgdGhpcy5zdGF0cy5jb21ibyArPSAxO1xuICAgICAgICB0aGlzLnN0YXRzLm1heENvbWJvID0gTWF0aC5tYXgodGhpcy5zdGF0cy5tYXhDb21ibywgdGhpcy5zdGF0cy5jb21ibyk7XG4gICAgICAgIHRoaXMuc3RhdHMudHJhcHNCbG9ja2VkICs9IDE7XG4gICAgICAgIGNvbnN0IG11bHQgPSAxICsgTWF0aC5mbG9vcih0aGlzLnN0YXRzLmNvbWJvIC8gNCk7XG4gICAgICAgIGNvbnN0IHB0cyA9IDExMCAqIG11bHQ7XG4gICAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gcHRzO1xuICAgICAgICBpZiAoIWlzQXV0b21hdGVkKSB7XG4gICAgICAgICAgdGhpcy5zdGF0cy5zaGllbGRDaGFyZ2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdHMuc2hpZWxkQ2hhcmdlICsgMTQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheSgnYmxvY2snLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjeCwgY3ksIDB4ZmYzOGE4LCAxMik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgY3gsXG4gICAgICAgICAgY3kgLSAzNCxcbiAgICAgICAgICBpc0F1dG9tYXRlZCA/IGBBVVRPLUJMT0NLRUQgKyR7cHRzfWAgOiBgQkxPQ0tFRCEgKyR7cHRzfWAsXG4gICAgICAgICAgJyNmZjhlYzgnLFxuICAgICAgICApO1xuXG4gICAgICAgIC8vIERlZmxlY3QgZG93bndhcmQgYW5kIHNoYXR0ZXJcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgICAgICB4OiBjeCAtIDM1LFxuICAgICAgICAgIHk6IGN5ICsgMTIwLFxuICAgICAgICAgIGFuZ2xlOiAxOCxcbiAgICAgICAgICBzY2FsZVg6IDAuNSxcbiAgICAgICAgICBzY2FsZVk6IDAuNSxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMuZGVzdHJveUNhcmQoY2FyZCksXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQWNjaWRlbnRhbGx5IGJsb2NrZWQgSGlnaC1TaWduYWwgQ3VyaW9zaXR5IVxuICAgICAgICB0aGlzLnN0YXRzLmNvbWJvID0gMDtcbiAgICAgICAgdGhpcy5zdGF0cy53cm9uZ0Jsb2NrcyArPSAxO1xuICAgICAgICB0aGlzLnN0YXRzLmZvY3VzID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0cy5mb2N1cyAtIDYpO1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXkoJ3dyb25nX2Jsb2NrJyk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjeCwgY3ksIDB4ZmZiMzQ3LCA3KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChjeCwgY3kgLSAzNCwgJ01JU1NFRCBTSUdOQUwgLTYnLCAnI2ZmYjM0NycpO1xuXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICAgICAgeTogY3kgKyA5NSxcbiAgICAgICAgICBhbmdsZTogLTEyLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNjAsXG4gICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZUluJyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmRlc3Ryb3lDYXJkKGNhcmQpLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jaGVja0J1cm5vdXQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRzQ2hhbmdlKHRoaXMuc3RhdHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVRyYXBEYW1hZ2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIGFtb3VudDogbnVtYmVyLCBsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0cy5jb21ibyA9IDA7XG4gICAgdGhpcy5zdGF0cy50cmFwc01pc3NlZCArPSAxO1xuICAgIHRoaXMuc3RhdHMuZm9jdXMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRzLmZvY3VzIC0gYW1vdW50KTtcbiAgICB0aGlzLmxhbXBBbnhpb3VzRmxhc2ggPSAxLjA7XG5cbiAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXkoJ3RyYXBfaGl0Jyk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMjUsIDMwLCAyNV0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDkpO1xuICAgIHRoaXMuZGFtYWdlVmlnbmV0dGUuc2V0QWxwaGEoMC4zMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZGFtYWdlVmlnbmV0dGUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzNjAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc3Bhd25CdXJzdCh4LCB5LCAweGZmMmU1NSwgMTYpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoeCwgeSAtIDQyLCBgJHtsYWJlbH0gLSR7YW1vdW50fWAsICcjZmY0ZDcwJyk7XG4gICAgdGhpcy5jaGVja0J1cm5vdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tCdXJub3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRzLmZvY3VzIDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGF0cy5mb2N1cyA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnVwZGF0ZVJlY29yZHMoKTtcbiAgICAgIHRoaXMuY2xlYXJBY3RpdmVDYXJkcygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0c0NoYW5nZSh0aGlzLnN0YXRzKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2NyZWVuQ2hhbmdlKCdnYW1lb3ZlcicsIHRoaXMuc3RhdHMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVjb3JkcygpOiB2b2lkIHtcbiAgICBjb25zdCBuZXdIaWdoID0gTWF0aC5tYXgodGhpcy5zdGF0cy5oaWdoU2NvcmUsIHRoaXMuc3RhdHMuc2NvcmUpO1xuICAgIGNvbnN0IG5ld1JvdW5kID0gTWF0aC5tYXgodGhpcy5zdGF0cy5iZXN0Um91bmQsIHRoaXMuc3RhdHMucm91bmQpO1xuICAgIGlmIChuZXdIaWdoICE9PSB0aGlzLnN0YXRzLmhpZ2hTY29yZSB8fCBuZXdSb3VuZCAhPT0gdGhpcy5zdGF0cy5iZXN0Um91bmQpIHtcbiAgICAgIHRoaXMuc3RhdHMuaGlnaFNjb3JlID0gbmV3SGlnaDtcbiAgICAgIHRoaXMuc3RhdHMuYmVzdFJvdW5kID0gbmV3Um91bmQ7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVSZWNvcmRzKG5ld0hpZ2gsIG5ld1JvdW5kKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gQ2FyZCBTcGF3bmluZyAmIFJlbmRlcmluZyAtLS1cblxuICBwcml2YXRlIHNwYXduQ2FyZChcbiAgICBmb3JjZWRDYXRlZ29yeT86IEFsZXJ0Q2F0ZWdvcnksXG4gICAgYWxsb3dEaXNndWlzZSA9IHRydWUsXG4gICAgaXNTdXJnZUNhcmQgPSBmYWxzZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gZ2V0Um91bmRDb25maWcodGhpcy5zdGF0cy5yb3VuZCk7XG4gICAgY29uc3QgY2F0ZWdvcnk6IEFsZXJ0Q2F0ZWdvcnkgPVxuICAgICAgZm9yY2VkQ2F0ZWdvcnkgPz8gKE1hdGgucmFuZG9tKCkgPCBjZmcub3V0cmFnZVJhdGlvID8gJ291dHJhZ2UnIDogJ2N1cmlvc2l0eScpO1xuXG4gICAgbGV0IHRlbXBsYXRlOiBDYXJkVGVtcGxhdGU7XG4gICAgbGV0IGlzRGlzZ3Vpc2VkID0gZmFsc2U7XG5cbiAgICBpZiAoY2F0ZWdvcnkgPT09ICdjdXJpb3NpdHknKSB7XG4gICAgICB0ZW1wbGF0ZSA9IENVUklPU0lUWV9DQVJEU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBDVVJJT1NJVFlfQ0FSRFMubGVuZ3RoKV07XG4gICAgfSBlbHNlIGlmIChcbiAgICAgIGFsbG93RGlzZ3Vpc2UgJiZcbiAgICAgIHRoaXMuc3RhdHMubXV0YXRpb25BY3RpdmUgJiZcbiAgICAgIE1hdGgucmFuZG9tKCkgPCBjZmcubXV0YXRpb25DaGFuY2VcbiAgICApIHtcbiAgICAgIHRlbXBsYXRlID0gTVVUQVRFRF9UUkFQX0NBUkRTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIE1VVEFURURfVFJBUF9DQVJEUy5sZW5ndGgpXTtcbiAgICAgIGlzRGlzZ3Vpc2VkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGVtcGxhdGUgPSBPVVRSQUdFX0NBUkRTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIE9VVFJBR0VfQ0FSRFMubGVuZ3RoKV07XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0NjAgfHwgdGhpcy52aWV3VyA8IDg4MDtcbiAgICBjb25zdCBjYXJkVyA9IGNvbXBhY3QgPyAxODYgOiAyMjY7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gNzQgOiA4ODtcbiAgICBjb25zdCBsYW5lT2Zmc2V0WSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIChjb21wYWN0ID8gMTggOiAyNik7XG5cbiAgICBsZXQgc3Bhd25YID0gLWNhcmRXICogMC42O1xuICAgIGZvciAoY29uc3QgZXhpc3Rpbmcgb2YgdGhpcy5jYXJkcykge1xuICAgICAgaWYgKGV4aXN0aW5nLnJlc29sdmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG1pbkFsbG93ZWQgPSBleGlzdGluZy5jb250YWluZXIueCAtIGNhcmRXIC0gMjI7XG4gICAgICBpZiAobWluQWxsb3dlZCA8IHNwYXduWCkge1xuICAgICAgICBzcGF3blggPSBtaW5BbGxvd2VkO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKHNwYXduWCwgdGhpcy50cmFja1kgKyBsYW5lT2Zmc2V0WSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICBjb25zdCBiZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgaWNvbktleSA9XG4gICAgICBjYXRlZ29yeSA9PT0gJ2N1cmlvc2l0eScgfHwgaXNEaXNndWlzZWQgPyAnY3VyaW9zaXR5X2ljb24nIDogJ291dHJhZ2VfaWNvbic7XG4gICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLWNhcmRXICogMC41ICsgKGNvbXBhY3QgPyAyNiA6IDMyKSwgMCwgaWNvbktleSlcbiAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4xNSA6IDAuMTkpO1xuXG4gICAgY29uc3Qgc291cmNlTGFiZWwgPSBpc0Rpc2d1aXNlZFxuICAgICAgPyB0ZW1wbGF0ZS5kaXNndWlzZVNvdXJjZSA/PyAnRkVFRCdcbiAgICAgIDogdGVtcGxhdGUuc291cmNlO1xuICAgIGNvbnN0IHRpdGxlTGFiZWwgPSBpc0Rpc2d1aXNlZFxuICAgICAgPyB0ZW1wbGF0ZS5kaXNndWlzZVRpdGxlID8/IHRlbXBsYXRlLnRpdGxlXG4gICAgICA6IHRlbXBsYXRlLnRpdGxlO1xuXG4gICAgY29uc3QgdGV4dExlZnQgPSAtY2FyZFcgKiAwLjUgKyAoY29tcGFjdCA/IDUwIDogNjIpO1xuICAgIGNvbnN0IHNvdXJjZVRleHQgPSB0aGlzLmFkZC50ZXh0KHRleHRMZWZ0LCAtY2FyZEggKiAwLjI3LCBzb3VyY2VMYWJlbCwge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBjYXRlZ29yeSA9PT0gJ2N1cmlvc2l0eScgfHwgaXNEaXNndWlzZWQgPyAnIzdlZjNlNCcgOiAnI2ZmODZhNicsXG4gICAgfSk7XG5cbiAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KHRleHRMZWZ0LCAtY2FyZEggKiAwLjA0LCB0aXRsZUxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjRmOGZmJyxcbiAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIChjb21wYWN0ID8gNTggOiA3MikgfSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGJlYWNvbkJhZGdlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnR2Z4LCBpY29uLCBzb3VyY2VUZXh0LCB0aXRsZVRleHQsIGJlYWNvbkJhZGdlXSk7XG4gICAgY29udGFpbmVyLnNldFNpemUoY2FyZFcsIGNhcmRIKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3Qgc3BlZWRTY2FsZSA9IHRoaXMudmlld1cgLyAxMjgwO1xuICAgIGNvbnN0IHNwZWVkID0gY2ZnLmJhc2VTcGVlZCAqIHNwZWVkU2NhbGUgKiAoaXNTdXJnZUNhcmQgPyAxLjMyIDogMS4wKTtcblxuICAgIGNvbnN0IGVudGl0eTogQWxlcnRDYXJkRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dENhcmRJZCsrLFxuICAgICAgdGVtcGxhdGUsXG4gICAgICBjYXRlZ29yeSxcbiAgICAgIGlzRGlzZ3Vpc2VkLFxuICAgICAgcmV2ZWFsZWQ6ICFpc0Rpc2d1aXNlZCxcbiAgICAgIGdsaXRjaFRpbWVyOiAwLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgYmdHZngsXG4gICAgICBpY29uLFxuICAgICAgdGl0bGVUZXh0LFxuICAgICAgc291cmNlVGV4dCxcbiAgICAgIGJlYWNvbkJhZGdlLFxuICAgICAgd2lkdGg6IGNhcmRXLFxuICAgICAgaGVpZ2h0OiBjYXJkSCxcbiAgICAgIHNwZWVkLFxuICAgICAgbGFuZU9mZnNldFksXG4gICAgICByZXNvbHZlZDogZmFsc2UsXG4gICAgICBkcmFnU3RhcnRZOiBudWxsLFxuICAgIH07XG5cbiAgICB0aGlzLmRyYXdDYXJkUGxhdGUoZW50aXR5LCBmYWxzZSk7XG5cbiAgICAvLyBEaXJlY3QgcG9pbnRlciBpbnRlcmFjdGlvbjogbGVmdC1jbGljayBhY2NlcHRzLCByaWdodC1jbGljayBibG9ja3MsIHZlcnRpY2FsIHN3aXBlIHVwL2Rvd25cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBlbnRpdHkucmVzb2x2ZWQpIHJldHVybjtcbiAgICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICAgIHRoaXMucmVzb2x2ZUNhcmQoZW50aXR5LCAnYmxvY2snKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgZW50aXR5LmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgZW50aXR5LnJlc29sdmVkIHx8IGVudGl0eS5kcmFnU3RhcnRZID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIGVudGl0eS5kcmFnU3RhcnRZO1xuICAgICAgZW50aXR5LmRyYWdTdGFydFkgPSBudWxsO1xuICAgICAgaWYgKGR5ID4gMjQpIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlQ2FyZChlbnRpdHksICdibG9jaycpO1xuICAgICAgfSBlbHNlIGlmIChkeSA8IC0yNCkge1xuICAgICAgICB0aGlzLnJlc29sdmVDYXJkKGVudGl0eSwgJ2FjY2VwdCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2ltcGxlIGxlZnQtY2xpY2sgLyB0YXAgb24gdGhlIGNhcmQgcm91dGVzIGl0IHRvIEFjY2VwdCAob3Igc21hcnRseSBsZXRzIEJsb2NrIGJ1dHRvbiBoYW5kbGUgdHJhcHMpXG4gICAgICAgIHRoaXMucmVzb2x2ZUNhcmQoZW50aXR5LCAnYWNjZXB0Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhcmRzLnB1c2goZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRQbGF0ZShjYXJkOiBBbGVydENhcmRFbnRpdHksIGdsaXRjaEZsYXNoOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IGNhcmQuYmdHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGh3ID0gY2FyZC53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBoaCA9IGNhcmQuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IGxvb2tzQ2FsbSA9IGNhcmQuY2F0ZWdvcnkgPT09ICdjdXJpb3NpdHknIHx8IChjYXJkLmlzRGlzZ3Vpc2VkICYmICFjYXJkLnJldmVhbGVkKTtcblxuICAgIGlmIChnbGl0Y2hGbGFzaCkge1xuICAgICAgZy5maWxsU3R5bGUoMHgzYTEwMzAsIDAuOTQpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmMzhhOCwgMSk7XG4gICAgfSBlbHNlIGlmIChsb29rc0NhbG0pIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MTMyODNjLCAwLjkyKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4NzJmMmU0LCAwLjkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDMwMTEyMiwgMC45NCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4ZmYyZTU1LCAwLjk1KTtcbiAgICB9XG5cbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCwgY2FyZC53aWR0aCwgY2FyZC5oZWlnaHQsIDEyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBjYXJkLndpZHRoLCBjYXJkLmhlaWdodCwgMTIpO1xuXG4gICAgLy8gU3VidGxlIGFjY2VudCBiYXIgb24gbGVmdCBlZGdlXG4gICAgZy5maWxsU3R5bGUoZ2xpdGNoRmxhc2ggPyAweGZmMzhhOCA6IGxvb2tzQ2FsbSA/IDB4ODlmN2M5IDogMHhmZjJlNTUsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odyArIDMsIC1oaCArIDgsIDQsIGNhcmQuaGVpZ2h0IC0gMTYsIDIpO1xuXG4gICAgLy8gQ3VyaW9zaXR5IEJlYWNvbiB2ZXJpZmllZCBiYWRnZSAob25seSBvbiBUUlVFIGN1cmlvc2l0eSB3aGVuIHVwZ3JhZGUgaXMgaW5zdGFsbGVkISlcbiAgICBjYXJkLmJlYWNvbkJhZGdlLmNsZWFyKCk7XG4gICAgaWYgKGNhcmQuY2F0ZWdvcnkgPT09ICdjdXJpb3NpdHknICYmIHRoaXMuc3RhdHMudXBncmFkZXMuY3VyaW9zaXR5X2JlYWNvbiA+IDApIHtcbiAgICAgIGNvbnN0IGJ4ID0gaHcgLSAxNDtcbiAgICAgIGNvbnN0IGJ5ID0gLWhoICsgMTQ7XG4gICAgICBjYXJkLmJlYWNvbkJhZGdlLmZpbGxTdHlsZSgweDcyZjJlNCwgMC45NSk7XG4gICAgICBjYXJkLmJlYWNvbkJhZGdlLmZpbGxDaXJjbGUoYngsIGJ5LCA2KTtcbiAgICAgIGNhcmQuYmVhY29uQmFkZ2UubGluZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICBjYXJkLmJlYWNvbkJhZGdlLnN0cm9rZUNpcmNsZShieCwgYnksIDkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmV2ZWFsRGlzZ3Vpc2VkQ2FyZChjYXJkOiBBbGVydENhcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAoY2FyZC5yZXZlYWxlZCkgcmV0dXJuO1xuICAgIGNhcmQucmV2ZWFsZWQgPSB0cnVlO1xuICAgIGNhcmQuaWNvbi5zZXRUZXh0dXJlKCdvdXRyYWdlX2ljb24nKTtcbiAgICBjYXJkLnRpdGxlVGV4dC5zZXRUZXh0KGNhcmQudGVtcGxhdGUudGl0bGUpO1xuICAgIGNhcmQuc291cmNlVGV4dC5zZXRUZXh0KGNhcmQudGVtcGxhdGUuc291cmNlKTtcbiAgICBjYXJkLnNvdXJjZVRleHQuc2V0Q29sb3IoJyNmZjdjYTMnKTtcbiAgICB0aGlzLmRyYXdDYXJkUGxhdGUoY2FyZCwgZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25CdXJzdChjYXJkLmNvbnRhaW5lci54LCBjYXJkLmNvbnRhaW5lci55LCAweGZmMzhhOCwgNik7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lDYXJkKGNhcmQ6IEFsZXJ0Q2FyZEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuY2FyZHMuaW5kZXhPZihjYXJkKTtcbiAgICBpZiAoaWR4ID49IDApIHRoaXMuY2FyZHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgY2FyZC5jb250YWluZXIuZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFjdGl2ZUNhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgfVxuXG4gIC8vIC0tLSBNYWluIFVwZGF0ZSBMb29wIC0tLVxuXG4gIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBhY2NlcHROb3cgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMF0gPz8gMCkgPCAtMC41KTtcbiAgICBjb25zdCBibG9ja05vdyA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkIHx8IChwYWQuYXhlc1swXSA/PyAwKSA+IDAuNSk7XG4gICAgY29uc3Qgc2hpZWxkTm93ID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCk7XG5cbiAgICBpZiAoYWNjZXB0Tm93ICYmICF0aGlzLmdhbWVwYWRQcmV2LmFjY2VwdCkgdGhpcy5hY2NlcHRMZWFkQ2FyZCgpO1xuICAgIGlmIChibG9ja05vdyAmJiAhdGhpcy5nYW1lcGFkUHJldi5ibG9jaykgdGhpcy5ibG9ja0xlYWRDYXJkKCk7XG4gICAgaWYgKHNoaWVsZE5vdyAmJiAhdGhpcy5nYW1lcGFkUHJldi5zaGllbGQpIHRoaXMudHJpZ2dlckZyaWN0aW9uU2hpZWxkKCk7XG5cbiAgICB0aGlzLmdhbWVwYWRQcmV2ID0geyBhY2NlcHQ6IGFjY2VwdE5vdywgYmxvY2s6IGJsb2NrTm93LCBzaGllbGQ6IHNoaWVsZE5vdyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIEFtYmllbnQgbW90ZXMgZmxvYXQgZ2VudGx5IGV2ZW4gb24gdGl0bGUgc2NyZWVuXG4gICAgdGhpcy51cGRhdGVBbWJpZW50TW90ZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy51cGRhdGVHYW1lcGxheShkdCk7XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIGVudmlyb25tZW50IHVwZGF0ZXMgKGxpdmUgb24gdGl0bGUgJiBnYW1lcGxheSlcbiAgICB0aGlzLnVwZGF0ZUNvbnZleW9yVHJhY2soZHQpO1xuICAgIHRoaXMudXBkYXRlRGVza0xhbXAoZHQpO1xuICAgIHRoaXMudXBkYXRlRm9jdXNDb3JlQXVyYXMoZHQpO1xuICAgIHRoaXMudXBkYXRlRWZmZWN0c0dyYXBoaWNzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2FtZXBsYXkoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IGdldFJvdW5kQ29uZmlnKHRoaXMuc3RhdHMucm91bmQpO1xuICAgIHRoaXMucm91bmRFbGFwc2VkICs9IGR0O1xuICAgIHRoaXMuc3RhdHMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIFJPVU5EX0RVUkFUSU9OX1NFQ09ORFMgLSB0aGlzLnJvdW5kRWxhcHNlZCk7XG5cbiAgICAvLyBUcmlnZ2VyIEFsZ29yaXRobSBNdXRhdGlvbiBtaWQtcm91bmRcbiAgICBpZiAoIXRoaXMuc3RhdHMubXV0YXRpb25BY3RpdmUgJiYgdGhpcy5yb3VuZEVsYXBzZWQgPj0gY2ZnLm11dGF0aW9uU3RhcnRTZWMpIHtcbiAgICAgIHRoaXMuc3RhdHMubXV0YXRpb25BY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy52aWV3VyAqIDAuNDQsXG4gICAgICAgIHRoaXMudHJhY2tZIC0gMTAyLFxuICAgICAgICAnQUxHT1JJVEhNIE1VVEFUSU9OOiBXQVRDSCBGT1IgRElTR1VJU0VEIEJBSVQhJyxcbiAgICAgICAgJyNmZjY2YzQnLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIFVyZ2VudCBOb3RpZmljYXRpb24gU3VyZ2VzXG4gICAgaWYgKFxuICAgICAgdGhpcy5zdXJnZUluZGV4IDwgY2ZnLnN1cmdlVGltZXMubGVuZ3RoICYmXG4gICAgICB0aGlzLnJvdW5kRWxhcHNlZCA+PSBjZmcuc3VyZ2VUaW1lc1t0aGlzLnN1cmdlSW5kZXhdXG4gICAgKSB7XG4gICAgICB0aGlzLnN1cmdlSW5kZXgrKztcbiAgICAgIHRoaXMuc3RhdHMuc3VyZ2VBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zdXJnZVJlbWFpbmluZ0NhcmRzID0gY2ZnLnN1cmdlQ291bnQ7XG4gICAgICB0aGlzLnN1cmdlU3Bhd25UaW1lciA9IDAuMjtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheSgnc3VyZ2UnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMudmlld1cgKiAwLjQ0LFxuICAgICAgICB0aGlzLnRyYWNrWSAtIDExMCxcbiAgICAgICAgJ1VSR0VOVCBOT1RJRklDQVRJT04gU1VSR0UhJyxcbiAgICAgICAgJyNmZjRkNzAnLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBsb2dpY1xuICAgIGlmICh0aGlzLnN1cmdlUmVtYWluaW5nQ2FyZHMgPiAwKSB7XG4gICAgICB0aGlzLnN1cmdlU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlU3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3VyZ2VTcGF3blRpbWVyID0gTWF0aC5tYXgoMC4zNiwgMC41OCAtIHRoaXMuc3RhdHMucm91bmQgKiAwLjA0KTtcbiAgICAgICAgdGhpcy5zdXJnZVJlbWFpbmluZ0NhcmRzLS07XG4gICAgICAgIHRoaXMuc3Bhd25DYXJkKHVuZGVmaW5lZCwgdHJ1ZSwgdHJ1ZSk7XG4gICAgICAgIGlmICh0aGlzLnN1cmdlUmVtYWluaW5nQ2FyZHMgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjIwMCwgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduVGltZXIgPSBjZmcuc3Bhd25JbnRlcnZhbCAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyk7XG4gICAgICAgIHRoaXMuc3Bhd25DYXJkKHVuZGVmaW5lZCwgdHJ1ZSwgZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBhc3NpdmUgRnJpY3Rpb24gU2hpZWxkIHJlY2hhcmdlXG4gICAgdGhpcy5zdGF0cy5zaGllbGRDaGFyZ2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdHMuc2hpZWxkQ2hhcmdlICsgZHQgKiA1LjIpO1xuXG4gICAgLy8gUGFzc2l2ZSBEZWVwIEZvY3VzIEJvb3N0ZXIgZHVyaW5nIGNhbG0gd2luZG93cyAobm8gdHJhcHMgbmVhciBnYXRlKVxuICAgIGNvbnN0IGFjdGl2ZVRyYXBzID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+ICFjLnJlc29sdmVkICYmIGMuY2F0ZWdvcnkgPT09ICdvdXRyYWdlJyk7XG4gICAgaWYgKGFjdGl2ZVRyYXBzLmxlbmd0aCA9PT0gMCAmJiAhdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSkge1xuICAgICAgdGhpcy5jYWxtV2luZG93VGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCByZWdlbiA9IDEuMCArIHRoaXMuc3RhdHMudXBncmFkZXMuZGVlcF9mb2N1c19ib29zdGVyICogMy41O1xuICAgICAgdGhpcy5zdGF0cy5mb2N1cyA9IE1hdGgubWluKHRoaXMuc3RhdHMubWF4Rm9jdXMsIHRoaXMuc3RhdHMuZm9jdXMgKyByZWdlbiAqIGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWxtV2luZG93VGltZXIgPSAwO1xuICAgIH1cblxuICAgIC8vIFNtYXJ0IEZpbHRlciBBdXRvLUJsb2NrZXIgdXBncmFkZVxuICAgIGlmICh0aGlzLnN0YXRzLnVwZ3JhZGVzLnNtYXJ0X2ZpbHRlcl9hdXRvYmxvY2tlciA+IDApIHtcbiAgICAgIHRoaXMuYXV0b0Jsb2NrVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hdXRvQmxvY2tUaW1lciA8PSAwICYmIGFjdGl2ZVRyYXBzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgLy8gVGFyZ2V0IGZyb250bW9zdCByZXZlYWxlZCAob3IgYXBwcm9hY2hpbmcpIG91dHJhZ2UgdHJhcFxuICAgICAgICBjb25zdCB0YXJnZXQgPSBhY3RpdmVUcmFwcy5yZWR1Y2UoKGEsIGIpID0+XG4gICAgICAgICAgYS5jb250YWluZXIueCA+IGIuY29udGFpbmVyLnggPyBhIDogYixcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKHRhcmdldC5jb250YWluZXIueCA+IHRoaXMudmlld1cgKiAwLjE2KSB7XG4gICAgICAgICAgdGhpcy5hdXRvQmxvY2tUaW1lciA9IHRoaXMuZ2V0QXV0b0Jsb2NrSW50ZXJ2YWwoKTtcbiAgICAgICAgICB0aGlzLmF1dG9CbG9ja0JlYW1BbHBoYSA9IDEuMDtcbiAgICAgICAgICB0aGlzLmF1dG9CbG9ja0JlYW1UYXJnZXQgPSB7IHg6IHRhcmdldC5jb250YWluZXIueCwgeTogdGFyZ2V0LmNvbnRhaW5lci55IH07XG4gICAgICAgICAgdGhpcy5yZXNvbHZlQ2FyZCh0YXJnZXQsICdibG9jaycsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBjYXJkcyBhbG9uZyB0aGUgY29udmV5b3IgdHJhY2tcbiAgICBjb25zdCByZXZlYWxUaHJlc2hvbGRYID1cbiAgICAgIHRoaXMuc3RhdHMudXBncmFkZXMuY3VyaW9zaXR5X2JlYWNvbiA+IDAgPyB0aGlzLnZpZXdXICogMC4yNCA6IHRoaXMudmlld1cgKiAwLjM2O1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzW2ldO1xuICAgICAgaWYgKGNhcmQucmVzb2x2ZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjYXJkLmNvbnRhaW5lci54ICs9IGNhcmQuc3BlZWQgKiBkdDtcbiAgICAgIC8vIFN1YnRsZSBmbG9hdGluZyB3YXZlXG4gICAgICBjYXJkLmNvbnRhaW5lci55ID1cbiAgICAgICAgdGhpcy50cmFja1kgK1xuICAgICAgICBjYXJkLmxhbmVPZmZzZXRZICtcbiAgICAgICAgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDMuMiArIGNhcmQuaWQpICogMy41O1xuXG4gICAgICAvLyBEaXNndWlzZWQgQWxnb3JpdGhtIE11dGF0aW9uIGZsaWNrZXIgJiByZXZlYWxcbiAgICAgIGlmIChjYXJkLmlzRGlzZ3Vpc2VkICYmICFjYXJkLnJldmVhbGVkKSB7XG4gICAgICAgIGlmIChjYXJkLmNvbnRhaW5lci54ID49IHJldmVhbFRocmVzaG9sZFgpIHtcbiAgICAgICAgICB0aGlzLnJldmVhbERpc2d1aXNlZENhcmQoY2FyZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2FyZC5jb250YWluZXIueCA+PSByZXZlYWxUaHJlc2hvbGRYICogMC41NSkge1xuICAgICAgICAgIGNhcmQuZ2xpdGNoVGltZXIgKz0gZHQ7XG4gICAgICAgICAgY29uc3QgZ2xpdGNoID0gTWF0aC5zaW4oY2FyZC5nbGl0Y2hUaW1lciAqIDM2KSA+IDAuNzI7XG4gICAgICAgICAgdGhpcy5kcmF3Q2FyZFBsYXRlKGNhcmQsIGdsaXRjaCk7XG4gICAgICAgICAgY2FyZC5jb250YWluZXIueCArPSBnbGl0Y2ggPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0IDogMDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjYXJkLmNhdGVnb3J5ID09PSAnb3V0cmFnZScpIHtcbiAgICAgICAgLy8gU3VidGxlIGFueGlvdXMgcHVsc2Ugb24gb3V0cmFnZSB0cmFwc1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogOSArIGNhcmQuaWQpICogMC4wMjU7XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnNldFNjYWxlKHB1bHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgYXJyaXZhbCBhdCBGb2N1cyBDb3JlXG4gICAgICBpZiAoY2FyZC5jb250YWluZXIueCA+PSB0aGlzLmNvcmVYIC0gMzgpIHtcbiAgICAgICAgY2FyZC5yZXNvbHZlZCA9IHRydWU7XG4gICAgICAgIGlmIChjYXJkLmNhdGVnb3J5ID09PSAnY3VyaW9zaXR5Jykge1xuICAgICAgICAgIC8vIE5hdHVyYWxseSBhcnJpdmVkIGhpZ2gtc2lnbmFsIGN1cmlvc2l0eSBnaXZlcyBzdGFuZGFyZCBjYWxtIGNyZWRpdFxuICAgICAgICAgIHRoaXMuc3RhdHMuY3VyaW9zaXR5QWNjZXB0ZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLnN0YXRzLnNjb3JlICs9IDgwO1xuICAgICAgICAgIGNvbnN0IGdhaW4gPSA2ICsgdGhpcy5zdGF0cy51cGdyYWRlcy5kZWVwX2ZvY3VzX2Jvb3N0ZXIgKiAyO1xuICAgICAgICAgIHRoaXMuc3RhdHMuZm9jdXMgPSBNYXRoLm1pbih0aGlzLnN0YXRzLm1heEZvY3VzLCB0aGlzLnN0YXRzLmZvY3VzICsgZ2Fpbik7XG4gICAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5KCdhY2NlcHQnLCB7IHJhdGU6IDAuOTIsIHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5jb3JlWCwgdGhpcy50cmFja1ksIDB4NzJmMmU0LCA4KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY29yZVggLSAyNCwgdGhpcy50cmFja1kgLSA0NiwgYCs4MCBRVUVVRURgLCAnIzcyZjJlNCcpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveUNhcmQoY2FyZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gT3V0cmFnZSB0cmFwIHNsaXBwZWQgcGFzdCB0aGUgRmlyZXdhbGwgR2F0ZSFcbiAgICAgICAgICB0aGlzLmFwcGx5VHJhcERhbWFnZSh0aGlzLmNvcmVYIC0gMTYsIHRoaXMudHJhY2tZLCAxOCwgJ1RSQVAgQlJFQUNIIScpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveUNhcmQoY2FyZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZHluYW1pYyBsb2ZpIGF1ZGlvIGNsYXJpdHlcbiAgICB0aGlzLnNvdW5kRW5naW5lLnVwZGF0ZUFtYmllbmNlKFxuICAgICAgdGhpcy5zdGF0cy5mb2N1cyAvIHRoaXMuc3RhdHMubWF4Rm9jdXMsXG4gICAgICBhY3RpdmVUcmFwcy5sZW5ndGgsXG4gICAgICB0aGlzLnN0YXRzLnN1cmdlQWN0aXZlLFxuICAgICk7XG5cbiAgICAvLyBDaGVjayByb3VuZCBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuc3RhdHMudGltZVJlbWFpbmluZyA8PSAwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3VwZ3JhZGUnO1xuICAgICAgdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy51cGRhdGVSZWNvcmRzKCk7XG4gICAgICB0aGlzLmNsZWFyQWN0aXZlQ2FyZHMoKTtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheSgncm91bmRfY2xlYXInKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdHNDaGFuZ2UodGhpcy5zdGF0cyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNjcmVlbkNoYW5nZSgndXBncmFkZScsIHRoaXMuc3RhdHMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIEhVRCBzeW5jIChldmVyeSB+ODBtcylcbiAgICB0aGlzLmh1ZFN5bmNBY2N1bXVsYXRvciArPSBkdDtcbiAgICBpZiAodGhpcy5odWRTeW5jQWNjdW11bGF0b3IgPj0gMC4wOCkge1xuICAgICAgdGhpcy5odWRTeW5jQWNjdW11bGF0b3IgPSAwO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0c0NoYW5nZSh0aGlzLnN0YXRzKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gRW52aXJvbm1lbnQgJiBWRlggUmVuZGVyaW5nIC0tLVxuXG4gIHByaXZhdGUgdXBkYXRlQ29udmV5b3JUcmFjayhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHJhY2tHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSA/IDIuNCA6IDEuMDtcbiAgICB0aGlzLmNoZXZyb25PZmZzZXQgPSAodGhpcy5jaGV2cm9uT2Zmc2V0ICsgZHQgKiA3OCAqIHNwZWVkTXVsdCkgJSA0NDtcblxuICAgIGNvbnN0IHRvcFkgPSB0aGlzLnRyYWNrWSAtIHRoaXMudHJhY2tIZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgYm90WSA9IHRoaXMudHJhY2tZICsgdGhpcy50cmFja0hlaWdodCAqIDAuNTtcblxuICAgIC8vIFNsZWVrIGNvbnZleW9yIGJlbHQgZ2xhc3Mgc3VyZmFjZVxuICAgIGcuZmlsbFN0eWxlKDB4MGIxNTI4LCAwLjcyKTtcbiAgICBnLmZpbGxSZWN0KDAsIHRvcFksIHRoaXMuY29yZVgsIHRoaXMudHJhY2tIZWlnaHQpO1xuXG4gICAgLy8gVG9wICYgYm90dG9tIG5lb24gcmFpbHNcbiAgICBjb25zdCByYWlsQ29sb3IgPSB0aGlzLnN0YXRzLnN1cmdlQWN0aXZlID8gMHhmZjJlNTUgOiAweDViZTNkZjtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIHJhaWxDb2xvciwgMC43OCk7XG4gICAgZy5saW5lQmV0d2VlbigwLCB0b3BZLCB0aGlzLmNvcmVYLCB0b3BZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKDAsIGJvdFksIHRoaXMuY29yZVgsIGJvdFkpO1xuXG4gICAgLy8gU2Nyb2xsaW5nIGRpcmVjdGlvbmFsIGNoZXZyb25zXG4gICAgZy5saW5lU3R5bGUoMiwgcmFpbENvbG9yLCAwLjIyKTtcbiAgICBmb3IgKGxldCB4ID0gLTQ0ICsgdGhpcy5jaGV2cm9uT2Zmc2V0OyB4IDwgdGhpcy5jb3JlWCAtIDQwOyB4ICs9IDQ0KSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeCwgdGhpcy50cmFja1kgLSAxNik7XG4gICAgICBnLmxpbmVUbyh4ICsgMTIsIHRoaXMudHJhY2tZKTtcbiAgICAgIGcubGluZVRvKHgsIHRoaXMudHJhY2tZICsgMTYpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0ZWQgQXVkaXQgWm9uZSBicmFja2V0IGFyb3VuZCB0aGUgRmlyZXdhbGwgR2F0ZVxuICAgIGNvbnN0IHpvbmVXID0gMTQ4O1xuICAgIGcuZmlsbFN0eWxlKDB4NzJmMmU0LCAwLjA3KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ2F0ZVggLSB6b25lVyAqIDAuNSxcbiAgICAgIHRvcFkgLSA4LFxuICAgICAgem9uZVcsXG4gICAgICB0aGlzLnRyYWNrSGVpZ2h0ICsgMTYsXG4gICAgICAxMixcbiAgICApO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg3MmYyZTQsIDAuNDIpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmdhdGVYIC0gem9uZVcgKiAwLjUsXG4gICAgICB0b3BZIC0gOCxcbiAgICAgIHpvbmVXLFxuICAgICAgdGhpcy50cmFja0hlaWdodCArIDE2LFxuICAgICAgMTIsXG4gICAgKTtcblxuICAgIC8vIExpdmUgdmVydGljYWwgb3B0aWNhbCBzY2FubmVyIGxpbmUgaW5zaWRlIEZpcmV3YWxsIEdhdGVcbiAgICBjb25zdCBzY2FuRyA9IHRoaXMuZ2F0ZVNjYW5HZng7XG4gICAgc2NhbkcuY2xlYXIoKTtcbiAgICBjb25zdCBzY2FuUHVsc2UgPSAwLjQ1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA2KTtcbiAgICBzY2FuRy5saW5lU3R5bGUoMiwgdGhpcy5zdGF0cy5zdXJnZUFjdGl2ZSA/IDB4ZmYzOGE4IDogMHg3MmYyZTQsIHNjYW5QdWxzZSk7XG4gICAgc2NhbkcubGluZUJldHdlZW4odGhpcy5nYXRlWCwgdG9wWSAtIDQsIHRoaXMuZ2F0ZVgsIGJvdFkgKyA0KTtcblxuICAgIC8vIFRhcmdldGluZyByZXRpY2xlIGFyb3VuZCB0aGUgZnJvbnRtb3N0IGxlYWQgY2FyZFxuICAgIGNvbnN0IHJldEcgPSB0aGlzLnRhcmdldFJldGljbGVHZng7XG4gICAgcmV0Ry5jbGVhcigpO1xuICAgIGNvbnN0IGxlYWQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5nZXRMZWFkQ2FyZCgpIDogbnVsbDtcbiAgICBpZiAobGVhZCkge1xuICAgICAgY29uc3QgcGFkID0gNyArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMCkgKiAyO1xuICAgICAgY29uc3QgbHggPSBsZWFkLmNvbnRhaW5lci54IC0gbGVhZC53aWR0aCAqIDAuNSAtIHBhZDtcbiAgICAgIGNvbnN0IGx5ID0gbGVhZC5jb250YWluZXIueSAtIGxlYWQuaGVpZ2h0ICogMC41IC0gcGFkO1xuICAgICAgY29uc3QgcncgPSBsZWFkLndpZHRoICsgcGFkICogMjtcbiAgICAgIGNvbnN0IHJoID0gbGVhZC5oZWlnaHQgKyBwYWQgKiAyO1xuICAgICAgY29uc3QgY29ybmVyID0gMTQ7XG4gICAgICByZXRHLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgLy8gVG9wLWxlZnRcbiAgICAgIHJldEcubGluZUJldHdlZW4obHgsIGx5LCBseCArIGNvcm5lciwgbHkpO1xuICAgICAgcmV0Ry5saW5lQmV0d2VlbihseCwgbHksIGx4LCBseSArIGNvcm5lcik7XG4gICAgICAvLyBUb3AtcmlnaHRcbiAgICAgIHJldEcubGluZUJldHdlZW4obHggKyBydywgbHksIGx4ICsgcncgLSBjb3JuZXIsIGx5KTtcbiAgICAgIHJldEcubGluZUJldHdlZW4obHggKyBydywgbHksIGx4ICsgcncsIGx5ICsgY29ybmVyKTtcbiAgICAgIC8vIEJvdHRvbS1sZWZ0XG4gICAgICByZXRHLmxpbmVCZXR3ZWVuKGx4LCBseSArIHJoLCBseCArIGNvcm5lciwgbHkgKyByaCk7XG4gICAgICByZXRHLmxpbmVCZXR3ZWVuKGx4LCBseSArIHJoLCBseCwgbHkgKyByaCAtIGNvcm5lcik7XG4gICAgICAvLyBCb3R0b20tcmlnaHRcbiAgICAgIHJldEcubGluZUJldHdlZW4obHggKyBydywgbHkgKyByaCwgbHggKyBydyAtIGNvcm5lciwgbHkgKyByaCk7XG4gICAgICByZXRHLmxpbmVCZXR3ZWVuKGx4ICsgcncsIGx5ICsgcmgsIGx4ICsgcncsIGx5ICsgcmggLSBjb3JuZXIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGVza0xhbXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGFtcEFueGlvdXNGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMubGFtcEFueGlvdXNGbGFzaCAtIGR0ICogMS45KTtcblxuICAgIC8vIENvbXB1dGUgZm9jdXMgZmFjdG9yICgwID0gYW54aW91cyByZWQsIDEgPSBjYWxtIGN5YW4tYmx1ZSlcbiAgICBjb25zdCBmb2N1c1JhdGlvID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgID8gMC41ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAwLjcpXG4gICAgICAgIDogTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5zdGF0cy5mb2N1cyAvIHRoaXMuc3RhdHMubWF4Rm9jdXMpKTtcblxuICAgIGNvbnN0IGVmZmVjdGl2ZUNhbG0gPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBmb2N1c1JhdGlvIC0gKHRoaXMuc3RhdHMuc3VyZ2VBY3RpdmUgPyAwLjM1IDogMCkgLSB0aGlzLmxhbXBBbnhpb3VzRmxhc2ggKiAwLjg1LFxuICAgICk7XG5cbiAgICAvLyBUYXJnZXQgUkdCOiBBbnhpb3VzIFJlZCAoMjU1LCA0MiwgODQpIC0+IENhbG0gQmx1ZS1UZWFsICg1OCwgMjI0LCAyNTUpXG4gICAgY29uc3QgdGFyZ2V0UiA9IE1hdGgucm91bmQoMjU1ICsgKDU4IC0gMjU1KSAqIGVmZmVjdGl2ZUNhbG0pO1xuICAgIGNvbnN0IHRhcmdldEcgPSBNYXRoLnJvdW5kKDQyICsgKDIyNCAtIDQyKSAqIGVmZmVjdGl2ZUNhbG0pO1xuICAgIGNvbnN0IHRhcmdldEIgPSBNYXRoLnJvdW5kKDg0ICsgKDI1NSAtIDg0KSAqIGVmZmVjdGl2ZUNhbG0pO1xuXG4gICAgY29uc3QgbGVycCA9IE1hdGgubWluKDEsIGR0ICogNC41KTtcbiAgICB0aGlzLmN1cnJlbnRMYW1wQ29sb3Iuc2V0VG8oXG4gICAgICBNYXRoLnJvdW5kKHRoaXMuY3VycmVudExhbXBDb2xvci5yZWQgKyAodGFyZ2V0UiAtIHRoaXMuY3VycmVudExhbXBDb2xvci5yZWQpICogbGVycCksXG4gICAgICBNYXRoLnJvdW5kKHRoaXMuY3VycmVudExhbXBDb2xvci5ncmVlbiArICh0YXJnZXRHIC0gdGhpcy5jdXJyZW50TGFtcENvbG9yLmdyZWVuKSAqIGxlcnApLFxuICAgICAgTWF0aC5yb3VuZCh0aGlzLmN1cnJlbnRMYW1wQ29sb3IuYmx1ZSArICh0YXJnZXRCIC0gdGhpcy5jdXJyZW50TGFtcENvbG9yLmJsdWUpICogbGVycCksXG4gICAgKTtcblxuICAgIGNvbnN0IGhleENvbG9yID0gdGhpcy5jdXJyZW50TGFtcENvbG9yLmNvbG9yO1xuICAgIGNvbnN0IHB1bHNlUmF0ZSA9IDIuNCArICgxIC0gZWZmZWN0aXZlQ2FsbSkgKiA2LjU7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgMC4yOCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiBwdWxzZVJhdGUpO1xuXG4gICAgdGhpcy5sYW1wR2xvd1Nwcml0ZS5zZXRUaW50KGhleENvbG9yKS5zZXRBbHBoYSgwLjU1ICogcHVsc2UpO1xuXG4gICAgLy8gVm9sdW1ldHJpYyBzb2Z0IGxpZ2h0IGNvbmUgcG91cmluZyBkb3duIGZyb20gdGhlIGxhbXAgc2hhZGVcbiAgICBjb25zdCBjb25lID0gdGhpcy5sYW1wQ29uZUdmeDtcbiAgICBjb25lLmNsZWFyKCk7XG4gICAgY29uc3QgZ3ggPSB0aGlzLmxhbXBHbG93U3ByaXRlLng7XG4gICAgY29uc3QgZ3kgPSB0aGlzLmxhbXBHbG93U3ByaXRlLnkgKyA4O1xuICAgIGNvbmUuZmlsbFN0eWxlKGhleENvbG9yLCAwLjE0ICogcHVsc2UpO1xuICAgIGNvbmUuYmVnaW5QYXRoKCk7XG4gICAgY29uZS5tb3ZlVG8oZ3ggLSAxMiwgZ3kpO1xuICAgIGNvbmUubGluZVRvKGd4ICsgMTIsIGd5KTtcbiAgICBjb25lLmxpbmVUbyhneCArIDE0NSwgZ3kgKyAyNDApO1xuICAgIGNvbmUubGluZVRvKGd4IC0gMTU1LCBneSArIDI0MCk7XG4gICAgY29uZS5jbG9zZVBhdGgoKTtcbiAgICBjb25lLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBTdWJ0bGUgYW1iaWVudCB0aW50IHNoaWZ0IGFjcm9zcyBzdHVkaW9cbiAgICB0aGlzLmFtYmllbnRUaW50LnNldEZpbGxTdHlsZShoZXhDb2xvciwgMC4wNiArICgxIC0gZWZmZWN0aXZlQ2FsbSkgKiAwLjA4KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRm9jdXNDb3JlQXVyYXMoX2R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmb2N1c1JhdGlvID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgID8gMC44NVxuICAgICAgICA6IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDEsIHRoaXMuc3RhdHMuZm9jdXMgLyB0aGlzLnN0YXRzLm1heEZvY3VzKSk7XG5cbiAgICAvLyBHZW50bGUgaG92ZXIgYm9iIGZvciBGb2N1cyBDb3JlXG4gICAgY29uc3QgYm9iWSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjIpICogNTtcbiAgICB0aGlzLmZvY3VzQ29yZVNwcml0ZS55ID0gdGhpcy50cmFja1kgKyBib2JZO1xuXG4gICAgLy8gQ29sb3Igc2hpZnRzIGZyb20gYW54aW91cyBuZW9uIHJlZCAtPiBsYXZlbmRlciAtPiBjYWxtIGN5YW5cbiAgICBjb25zdCBhdXJhQ29sb3IgPVxuICAgICAgZm9jdXNSYXRpbyA+IDAuNlxuICAgICAgICA/IDB4NzJmMmU0XG4gICAgICAgIDogZm9jdXNSYXRpbyA+IDAuMzJcbiAgICAgICAgICA/IDB4YzNiNmZmXG4gICAgICAgICAgOiAweGZmMmU1NTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDYwIHx8IHRoaXMudmlld1cgPCA4ODA7XG4gICAgY29uc3QgYmFzZVJhZGl1cyA9IChjb21wYWN0ID8gNDIgOiA1OCkgKiAoMC42NSArIGZvY3VzUmF0aW8gKiAwLjY1KTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmF1cmFHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gMyBjb25jZW50cmljIGZsb2F0aW5nIGRpZ2l0YWwgYXVyYSByaW5ncyB0aGF0IHJlc2l6ZSB3aXRoIGZvY3VzXG4gICAgZm9yIChsZXQgcmluZyA9IDA7IHJpbmcgPCAzOyByaW5nKyspIHtcbiAgICAgIGNvbnN0IHIgPVxuICAgICAgICBiYXNlUmFkaXVzICtcbiAgICAgICAgcmluZyAqIChjb21wYWN0ID8gMTQgOiAyMCkgK1xuICAgICAgICBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogKDIuMiArIHJpbmcpICsgcmluZykgKiAzLjU7XG4gICAgICBjb25zdCBhbHBoYSA9ICgwLjQ4IC0gcmluZyAqIDAuMTIpICogKDAuNTUgKyBmb2N1c1JhdGlvICogMC40NSk7XG4gICAgICBjb25zdCBzZWdtZW50cyA9IDYgKyByaW5nICogMjtcbiAgICAgIGNvbnN0IHJvdCA9IHRoaXMuZWxhcHNlZFRpbWUgKiAocmluZyAlIDIgPT09IDAgPyAwLjU1IDogLTAuNDIpO1xuXG4gICAgICBnLmxpbmVTdHlsZShyaW5nID09PSAwID8gMi42IDogMS42LCByaW5nID09PSAxID8gMHhjM2I2ZmYgOiBhdXJhQ29sb3IsIGFscGhhKTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc2VnbWVudHM7IHMrKykge1xuICAgICAgICBjb25zdCBhMCA9IHJvdCArIChzICogTWF0aC5QSSAqIDIpIC8gc2VnbWVudHM7XG4gICAgICAgIGNvbnN0IGExID0gYTAgKyAoTWF0aC5QSSAqIDEuMjUpIC8gc2VnbWVudHM7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKHRoaXMuY29yZVgsIHRoaXMuZm9jdXNDb3JlU3ByaXRlLnksIHIsIGEwLCBhMSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE9yYml0aW5nIGRpZ2l0YWwgZW5lcmd5IG1vdGVzIGFyb3VuZCB0aGUgRm9jdXMgQ29yZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5hdXJhT3JiaXRlcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG9yYiA9IHRoaXMuYXVyYU9yYml0ZXJzW2ldO1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLmVsYXBzZWRUaW1lICogKDEuMSArIChpICUgMikgKiAwLjQ1KSArIChpICogTWF0aC5QSSAqIDIpIC8gdGhpcy5hdXJhT3JiaXRlcnMubGVuZ3RoO1xuICAgICAgY29uc3QgcnggPSBiYXNlUmFkaXVzICogKDEuMDggKyAoaSAlIDMpICogMC4xOCk7XG4gICAgICBjb25zdCByeSA9IHJ4ICogMC42MjtcbiAgICAgIG9yYi5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy5jb3JlWCArIE1hdGguY29zKGFuZ2xlKSAqIHJ4LFxuICAgICAgICB0aGlzLmZvY3VzQ29yZVNwcml0ZS55ICsgTWF0aC5zaW4oYW5nbGUpICogcnksXG4gICAgICApO1xuICAgICAgb3JiLnNldFRpbnQoaSAlIDIgPT09IDAgPyBhdXJhQ29sb3IgOiAweGMzYjZmZik7XG4gICAgICBvcmIuc2V0U2NhbGUoKGNvbXBhY3QgPyAwLjI0IDogMC4zNCkgKiAoMC43ICsgZm9jdXNSYXRpbyAqIDAuNSkpO1xuICAgICAgb3JiLnNldEFscGhhKDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDQgKyBpKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFZmZlY3RzR3JhcGhpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEZyaWN0aW9uIFNoaWVsZCBleHBhbmRpbmcgc2hvY2t3YXZlXG4gICAgY29uc3Qgc2cgPSB0aGlzLnNoaWVsZFdhdmVHZng7XG4gICAgc2cuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zaGllbGRXYXZlUHJvZ3Jlc3MgPj0gMCkge1xuICAgICAgdGhpcy5zaGllbGRXYXZlUHJvZ3Jlc3MgKz0gZHQgKiAyLjI7XG4gICAgICBpZiAodGhpcy5zaGllbGRXYXZlUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnNoaWVsZFdhdmVQcm9ncmVzcyA9IC0xO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuc2hpZWxkV2F2ZVByb2dyZXNzO1xuICAgICAgICBjb25zdCByYWRpdXMgPSAzMCArIHAgKiB0aGlzLnZpZXdXICogMC43MjtcbiAgICAgICAgc2cubGluZVN0eWxlKDUgKiAoMSAtIHApLCAweDcyZjJlNCwgKDEgLSBwKSAqIDAuOSk7XG4gICAgICAgIHNnLnN0cm9rZUNpcmNsZSh0aGlzLmdhdGVYLCB0aGlzLnRyYWNrWSwgcmFkaXVzKTtcbiAgICAgICAgc2cubGluZVN0eWxlKDIuNSAqICgxIC0gcCksIDB4YzNiNmZmLCAoMSAtIHApICogMC43NSk7XG4gICAgICAgIHNnLnN0cm9rZUNpcmNsZSh0aGlzLmdhdGVYLCB0aGlzLnRyYWNrWSwgcmFkaXVzICogMC44NCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21hcnQgRmlsdGVyIEF1dG8tQmxvY2tlciBiZWFtXG4gICAgY29uc3QgYWcgPSB0aGlzLmF1dG9CbG9ja0JlYW1HZng7XG4gICAgYWcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hdXRvQmxvY2tCZWFtQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLmF1dG9CbG9ja0JlYW1BbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuYXV0b0Jsb2NrQmVhbUFscGhhIC0gZHQgKiAzLjgpO1xuICAgICAgYWcubGluZVN0eWxlKDQsIDB4YzNiNmZmLCB0aGlzLmF1dG9CbG9ja0JlYW1BbHBoYSk7XG4gICAgICBhZy5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5nYXRlWCxcbiAgICAgICAgdGhpcy50cmFja1kgLSA0NixcbiAgICAgICAgdGhpcy5hdXRvQmxvY2tCZWFtVGFyZ2V0LngsXG4gICAgICAgIHRoaXMuYXV0b0Jsb2NrQmVhbVRhcmdldC55LFxuICAgICAgKTtcbiAgICAgIGFnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgdGhpcy5hdXRvQmxvY2tCZWFtQWxwaGEpO1xuICAgICAgYWcubGluZUJldHdlZW4oXG4gICAgICAgIHRoaXMuZ2F0ZVgsXG4gICAgICAgIHRoaXMudHJhY2tZIC0gNDYsXG4gICAgICAgIHRoaXMuYXV0b0Jsb2NrQmVhbVRhcmdldC54LFxuICAgICAgICB0aGlzLmF1dG9CbG9ja0JlYW1UYXJnZXQueSxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50TW90ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmFtYmllbnRNb3Rlcykge1xuICAgICAgbS5pbWcueSAtPSBtLnNwZWVkWSAqIGR0O1xuICAgICAgbS5pbWcueCArPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMC45ICsgbS5waGFzZSkgKiA4ICogZHQ7XG4gICAgICBpZiAobS5pbWcueSA8IC0yMCkge1xuICAgICAgICBtLmltZy55ID0gdGhpcy52aWV3SCArIDIwO1xuICAgICAgICBtLmltZy54ID0gTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld1c7XG4gICAgICB9XG4gICAgICBtLmltZy5zZXRUaW50KHRoaXMuY3VycmVudExhbXBDb2xvci5jb2xvcik7XG4gICAgICBtLmltZy5zZXRBbHBoYShtLmJhc2VBbHBoYSAqICgwLjcgKyAwLjMgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMiArIG0ucGhhc2UpKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3NwYXJrX2RvdCcpXG4gICAgICAgIC5zZXRUaW50KGNvbG9yKVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldERlcHRoKDI2KTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgc3RhcnRTY2FsZTogMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgICBlbmRTY2FsZTogMC4wNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHQgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBwLnNwcml0ZS54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuc3ByaXRlLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgcC5zcHJpdGUuc2V0U2NhbGUoUGhhc2VyLk1hdGguTGluZWFyKHAuc3RhcnRTY2FsZSwgcC5lbmRTY2FsZSwgdCkpO1xuICAgICAgcC5zcHJpdGUuc2V0QWxwaGEoMSAtIHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDcwYjE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDc4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEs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QUFXO0FBQ3JDLFVBQUksU0FBUyxLQUFLO0FBQUEsSUFDcEIsQ0FBQztBQUVELFVBQU0sT0FBTyxJQUFJLGVBQUFDLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxpQkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsZ0JBQU0sU0FBUztBQUFBLFFBQ2pCLENBQUM7QUFDRCxlQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxnQkFBTSxVQUFVO0FBQUEsUUFDbEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxxQkFBaUIsT0FBTyxFQUFFLDZCQUE2QixRQUFRLElBQUk7QUFBQSxNQUNqRSxZQUFZO0FBQUEsSUFDZCxDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0scUJBQXFCO0FBQUEsTUFDcEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxJQUFJLE9BQU87QUFBQSxNQUNuQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sU0FBUztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxVQUFVO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFlBQVk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLGVBQU8sTUFBTSxlQUFlO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFlBQVk7QUFDVixlQUFPLE1BQU0sY0FBYztBQUFBLE1BQzdCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxlQUFPLE1BQU0sc0JBQXNCO0FBQUEsTUFDckM7QUFBQSxNQUNBLGNBQWMsSUFBZTtBQUMzQixjQUFNLGNBQWMsRUFBRTtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEVBQUUsTUFBTSxDQUFDLFFBQVE7QUFDcEIsWUFBUSxNQUFNLHVDQUF1QyxHQUFHO0FBQUEsRUFDMUQsQ0FBQzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiZWwiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
