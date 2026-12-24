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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "chicxulub_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/impact_winter_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playUiClick() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    playImpactRumble() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 1.35);
      subGain.gain.setValueAtTime(0.45, now);
      subGain.gain.exponentialRampToValueAtTime(1e-3, now + 1.45);
      sub.connect(subGain);
      subGain.connect(out);
      sub.start(now);
      sub.stop(now + 1.5);
      const bufferSize = Math.floor(ctx.sampleRate * 1.1);
      const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.32));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + 1);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.32, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 1.1);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
    }
    playShockwavePulse() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(65, now + 0.55);
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.55);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.58);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.6);
    }
    playCardDraw() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = [392, 523.25, 659.25];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t0 = now + idx * 0.055;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.14, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      });
    }
    playFossilChime() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = [587.33, 880, 1174.66];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.065;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.16, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    }
    playExtinctionAlert() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [311.13, 293.66].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(720, now);
        const t0 = now + idx * 0.16;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.12, t0);
        gain.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.26);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.28);
      });
    }
    playDefenseLaunch() {
      const nodes = this.getCtx();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.45);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.5);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.52);
    }
  };

  // src/data/worldGeo.ts
  var CHICXULUB_LAT = 21.4;
  var CHICXULUB_LON = -89.5;
  var CONTINENT_POLYGONS = [
    {
      name: "North America (Laramidia & Appalachia)",
      coords: [
        [68, -162],
        [70, -140],
        [67, -112],
        [62, -92],
        [58, -76],
        [48, -60],
        [41, -70],
        [34, -76],
        [26, -80],
        [29, -86],
        [28, -94],
        [21, -97],
        [17, -92],
        [20, -87],
        [15, -84],
        [11, -85],
        [16, -98],
        [22, -106],
        [30, -114],
        [38, -123],
        [49, -126],
        [58, -138],
        [62, -155],
        [68, -162]
      ]
    },
    {
      name: "Greenland",
      coords: [
        [78, -56],
        [81, -24],
        [73, -18],
        [62, -40],
        [61, -48],
        [72, -58],
        [78, -56]
      ]
    },
    {
      name: "South America",
      coords: [
        [10, -75],
        [11, -62],
        [4, -50],
        [-4, -36],
        [-15, -38],
        [-26, -48],
        [-38, -58],
        [-52, -68],
        [-55, -72],
        [-44, -75],
        [-24, -71],
        [-6, -81],
        [4, -78],
        [10, -75]
      ]
    },
    {
      name: "Europe (Cretaceous Archipelago)",
      coords: [
        [37, -9],
        [43, -9],
        [48, -4],
        [54, 4],
        [60, 6],
        [68, 16],
        [70, 32],
        [62, 42],
        [52, 40],
        [45, 32],
        [41, 24],
        [38, 14],
        [42, 4],
        [36, -5],
        [37, -9]
      ]
    },
    {
      name: "Africa",
      coords: [
        [35, -6],
        [37, 10],
        [31, 32],
        [18, 40],
        [11, 51],
        [0, 44],
        [-14, 40],
        [-26, 33],
        [-34, 20],
        [-28, 14],
        [-12, 13],
        [4, 9],
        [5, -8],
        [15, -17],
        [28, -13],
        [35, -6]
      ]
    },
    {
      name: "Asia",
      coords: [
        [68, 42],
        [72, 78],
        [72, 120],
        [66, 165],
        [54, 158],
        [44, 140],
        [32, 122],
        [20, 110],
        [10, 105],
        [16, 95],
        [24, 88],
        [26, 68],
        [28, 50],
        [38, 42],
        [50, 42],
        [68, 42]
      ]
    },
    {
      name: "Deccan India (66 Ma Drift)",
      coords: [
        [-6, 64],
        [-10, 74],
        [-20, 75],
        [-25, 67],
        [-16, 59],
        [-6, 64]
      ]
    },
    {
      name: "Australia",
      coords: [
        [-28, 118],
        [-25, 136],
        [-30, 152],
        [-44, 150],
        [-48, 134],
        [-42, 116],
        [-28, 118]
      ]
    },
    {
      name: "Antarctica",
      coords: [
        [-68, -60],
        [-72, -10],
        [-70, 45],
        [-68, 105],
        [-74, 160],
        [-78, -140],
        [-72, -90],
        [-68, -60]
      ]
    }
  ];
  var FOSSIL_SITES = [
    {
      id: "chicxulub_core",
      name: "Chicxulub Peak Ring Core",
      region: "Yucatan Shelf, Mexico",
      lat: 21.4,
      lon: -89.5,
      unlockT: 0,
      rewardRp: 25,
      clue: "Shocked quartz and vaporized anhydrite-gypsum evaporites confirm >325 gigatons of sulfur injected into the stratosphere.",
      scienceNote: "Shallow carbonate-sulfate bedrock made this exact strike location uniquely lethal to global climate."
    },
    {
      id: "tanis_bed",
      name: "Tanis Seiche Deposit",
      region: "North Dakota, Laramidia",
      lat: 46.2,
      lon: -103.5,
      unlockT: 8,
      rewardRp: 30,
      clue: "Sturgeon gills packed with glassy impact spherules\u2014deposited within 30\u201360 minutes by a seismic seiche wave.",
      scienceNote: "Captures the exact hour of impact, showing ballistic ejecta raining down 3,000 km north of Yucatan."
    },
    {
      id: "hell_creek",
      name: "Hell Creek Iridium Clay",
      region: "Montana, Laramidia",
      lat: 47.6,
      lon: -106.8,
      unlockT: 22,
      rewardRp: 30,
      clue: "A 2 cm iridium-rich clay layer marks the abrupt disappearance of Triceratops and Tyrannosaurus, topped by a massive fern-spore spike.",
      scienceNote: "Above the clay, burrowing multituberculates and seed-eating birds rapidly radiate."
    },
    {
      id: "gorgonilla",
      name: "Gorgonilla Microtektite Bed",
      region: "Pacific Margin, Colombia",
      lat: 2.9,
      lon: -78.2,
      unlockT: 18,
      rewardRp: 25,
      clue: "Pristine millimeter glass spherules preserved on the seafloor record molten rock-rain quenching in the Pacific.",
      scienceNote: "Confirms global re-entry heating that ignited continental firestorms within hours."
    },
    {
      id: "gubbio_clay",
      name: "Gubbio Boundary Limestone",
      region: "Umbria, Tethys Sea",
      lat: 43.3,
      lon: 12.6,
      unlockT: 38,
      rewardRp: 35,
      clue: "Anomalous 30\xD7 iridium spike separating rich Cretaceous foraminifera from barren Paleogene ooze.",
      scienceNote: "The historic discovery site that linked the K\u2013Pg extinction to an extraterrestrial bolide."
    },
    {
      id: "seymour_island",
      name: "Seymour Island Marine Bed",
      region: "Antarctic Peninsula",
      lat: -64.2,
      lon: -56.7,
      unlockT: 58,
      rewardRp: 40,
      clue: "Even at high southern latitudes, marine ammonites and mosasaurs vanish abruptly as oceanic food webs collapse.",
      scienceNote: "Proves the sulfate impact winter was truly global, leaving no sunlit tropical refuge."
    }
  ];

  // src/render/globeRenderer.ts
  var DEG2RAD = Math.PI / 180;
  var GlobeRenderer = class {
    canvas;
    ctx;
    sim;
    width = 1280;
    height = 720;
    dpr = 1;
    // Orthographic camera center (degrees), initially centered on Chicxulub
    centerLat = CHICXULUB_LAT;
    centerLon = CHICXULUB_LON;
    targetLat = CHICXULUB_LAT;
    targetLon = CHICXULUB_LON;
    zoom = 1;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    smokeParticles = [];
    ejectaArcs = [];
    stars = [];
    clock = 0;
    onFossilClick;
    projectedFossils = [];
    constructor(canvas, sim, onFossilClick) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.sim = sim;
      this.onFossilClick = onFossilClick;
      this.initParticles();
      this.bindPointerEvents();
      this.resize();
    }
    initParticles() {
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.3,
          a: 0.15 + Math.random() * 0.45
        });
      }
      for (let i = 0; i < 260; i++) {
        const spread = Math.random();
        const lat = -72 + Math.random() * 144;
        const lon = -180 + Math.random() * 360;
        this.smokeParticles.push({
          lat,
          lon,
          vLat: (Math.random() - 0.5) * 2.2,
          vLon: 3.5 + Math.random() * 6.5,
          // prevailing stratospheric zonal winds
          size: 16 + spread * 34,
          seed: Math.random() * Math.PI * 2
        });
      }
      for (let i = 0; i < 32; i++) {
        const angle = i / 32 * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const distDeg = 22 + Math.random() * 110;
        const tLat = Math.max(-75, Math.min(78, CHICXULUB_LAT + Math.sin(angle) * distDeg * 0.72));
        const tLon = CHICXULUB_LON + Math.cos(angle) * distDeg;
        this.ejectaArcs.push({
          targetLat: tLat,
          targetLon: tLon,
          phaseOffset: Math.random(),
          peakAlt: 0.18 + Math.random() * 0.28
        });
      }
    }
    bindPointerEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.isDragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragMoved = false;
        this.canvas.setPointerCapture(e.pointerId);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.targetLon -= dx * 0.28 / this.zoom;
        this.targetLat = Math.max(-75, Math.min(75, this.targetLat + dy * 0.28 / this.zoom));
      });
      const endDrag = (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        if (!this.dragMoved) {
          this.hitTestFossils(e.clientX, e.clientY);
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      this.canvas.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const delta = e.deltaY > 0 ? -0.09 : 0.09;
          this.zoom = Math.max(0.75, Math.min(1.85, this.zoom + delta));
        },
        { passive: false }
      );
    }
    hitTestFossils(clientX, clientY) {
      for (const f of this.projectedFossils) {
        if (!f.unlocked) continue;
        if (Math.hypot(clientX - f.x, clientY - f.y) <= 22) {
          this.onFossilClick(f.id);
          return;
        }
      }
    }
    centerOnCrater() {
      this.targetLat = CHICXULUB_LAT;
      this.targetLon = CHICXULUB_LON;
      this.zoom = 1.05;
    }
    focusOnCoord(lat, lon) {
      this.targetLat = Math.max(-70, Math.min(70, lat));
      this.targetLon = lon;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    getGlobeGeometry() {
      const panelOffset = this.width >= 940 ? -115 : this.width >= 740 ? -80 : 0;
      const cx = this.width * 0.5 + panelOffset;
      const cy = this.height * 0.49;
      const minDim = Math.min(this.width * (this.width >= 940 ? 0.68 : 0.85), this.height * 0.72);
      const r = Math.max(95, minDim * 0.46 * this.zoom);
      return { cx, cy, r };
    }
    project(latDeg, lonDeg, cx, cy, r, altScale = 1) {
      const phi = latDeg * DEG2RAD;
      const lam = lonDeg * DEG2RAD;
      const phi0 = this.centerLat * DEG2RAD;
      const lam0 = this.centerLon * DEG2RAD;
      const dLam = lam - lam0;
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const cosPhi0 = Math.cos(phi0);
      const sinPhi0 = Math.sin(phi0);
      const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLam);
      const x = cx + r * altScale * cosPhi * Math.sin(dLam);
      const y = cy - r * altScale * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLam));
      return { x, y, z, visible: z >= -0.05 };
    }
    render(dtSeconds) {
      this.clock += dtSeconds;
      if (this.sim.screen === "title" && !this.isDragging) {
        this.targetLon += dtSeconds * 4.5;
      }
      this.centerLat += (this.targetLat - this.centerLat) * Math.min(1, dtSeconds * 7);
      this.centerLon += (this.targetLon - this.centerLon) * Math.min(1, dtSeconds * 7);
      const windSpeed = this.sim.paused ? 0.25 : 1 * this.sim.speed;
      for (const p of this.smokeParticles) {
        p.lon += p.vLon * dtSeconds * windSpeed;
        if (p.lon > 180) p.lon -= 360;
        p.lat += Math.sin(this.clock * 0.4 + p.seed) * p.vLat * dtSeconds * 0.4;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.45,
        this.height * 0.48,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      bgGrad.addColorStop(0, "#181410");
      bgGrad.addColorStop(0.5, "#0d0d11");
      bgGrad.addColorStop(1, "#070709");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        const twinkle = s.a * (0.75 + 0.25 * Math.sin(this.clock * 1.4 + s.x * 40));
        ctx.fillStyle = `rgba(251, 191, 36, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const { cx, cy, r } = this.getGlobeGeometry();
      const t = this.sim.timeline;
      const sulfateFrac = this.sim.metrics.sulfateIndex / 100;
      const deflected = this.sim.deflectionPct >= 100;
      const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.18);
      if (deflected) {
        haloGrad.addColorStop(0, "rgba(56, 189, 248, 0.35)");
        haloGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.14)");
        haloGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
      } else {
        haloGrad.addColorStop(0, `rgba(245, 158, 11, ${(0.38 - sulfateFrac * 0.16).toFixed(2)})`);
        haloGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.12)");
        haloGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
      }
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const oceanGrad = ctx.createRadialGradient(
        cx - r * 0.28,
        cy - r * 0.25,
        r * 0.1,
        cx,
        cy,
        r
      );
      oceanGrad.addColorStop(0, "#1e1b16");
      oceanGrad.addColorStop(0.65, "#121216");
      oceanGrad.addColorStop(1, "#09090b");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      this.drawGraticule(ctx, cx, cy, r);
      this.drawContinents(ctx, cx, cy, r, t, sulfateFrac, deflected);
      if (!deflected && t >= 14 && t <= 62) {
        this.drawTsunamiFronts(ctx, cx, cy, r, t);
      }
      const showPreviewWave = this.sim.screen === "title";
      if (!deflected && t > 0.2 && t <= 55 || showPreviewWave) {
        this.drawShockwaveRings(ctx, cx, cy, r, showPreviewWave ? this.clock * 7 % 24 + 1 : t);
      }
      if (!deflected && t >= 26 && t <= 78) {
        this.drawWildfires(ctx, cx, cy, r, t);
      }
      if (!deflected && sulfateFrac > 0.04) {
        this.drawSulfateFog(ctx, cx, cy, r, sulfateFrac);
      }
      this.drawCraterMarker(ctx, cx, cy, r, t, deflected);
      const rimGrad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rimGrad.addColorStop(0, "rgba(0,0,0,0)");
      rimGrad.addColorStop(1, "rgba(0,0,0,0.58)");
      ctx.fillStyle = rimGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = deflected ? "rgba(56, 189, 248, 0.7)" : "rgba(245, 158, 11, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      if (!deflected && t >= 10 && t <= 58) {
        this.drawEjectaArcs(ctx, cx, cy, r, t);
      }
      this.drawAsteroidTrajectory(ctx, cx, cy, r, t, deflected);
      this.drawFossilMarkers(ctx, cx, cy, r, t);
      ctx.restore();
    }
    drawGraticule(ctx, cx, cy, r) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.11)";
      ctx.lineWidth = 0.8;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = this.project(lat, lon, cx, cy, r);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = this.project(lat, lon, cx, cy, r);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
    }
    drawContinents(ctx, cx, cy, r, t, sulfateFrac, deflected) {
      const heatPulse = !deflected && t >= 22 && t <= 52 ? Math.sin((t - 22) / 30 * Math.PI) : 0;
      const fillR = Math.round(38 + heatPulse * 48 - sulfateFrac * 16);
      const fillG = Math.round(32 + heatPulse * 14 - sulfateFrac * 12);
      const fillB = Math.round(24 - sulfateFrac * 6);
      ctx.fillStyle = `rgb(${fillR}, ${fillG}, ${fillB})`;
      ctx.strokeStyle = deflected ? "rgba(251, 191, 36, 0.82)" : `rgba(245, 158, 11, ${(0.85 - sulfateFrac * 0.35).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      for (const poly of CONTINENT_POLYGONS) {
        ctx.beginPath();
        let visibleCount = 0;
        let started = false;
        for (const [lat, lon] of poly.coords) {
          const p = this.project(lat, lon, cx, cy, r);
          if (p.z > -0.12) {
            visibleCount++;
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
        }
        if (visibleCount >= 3) {
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    drawShockwaveRings(ctx, cx, cy, r, t) {
      const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
      if (!p.visible) return;
      const fade = Math.max(0, 1 - Math.max(0, t - 28) / 27);
      const ringCount = 3;
      for (let i = 0; i < ringCount; i++) {
        const progress = (t * 0.085 + i * 0.33) % 1;
        const radius = r * (0.04 + progress * 1.15);
        const alpha = (1 - progress) * 0.85 * fade;
        if (alpha <= 0.02) continue;
        ctx.strokeStyle = i === 0 ? `rgba(254, 240, 138, ${alpha.toFixed(3)})` : `rgba(245, 158, 11, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = 3.2 - progress * 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (t < 15) {
        const flashAlpha = Math.max(0, 1 - t / 15) * 0.9;
        const flashR = r * (0.1 + t / 15 * 0.25);
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, flashR);
        grad.addColorStop(0, `rgba(255, 251, 235, ${flashAlpha.toFixed(2)})`);
        grad.addColorStop(0.4, `rgba(251, 191, 36, ${(flashAlpha * 0.7).toFixed(2)})`);
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, flashR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawTsunamiFronts(ctx, cx, cy, r, t) {
      const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
      if (!p.visible) return;
      const localT = (t - 14) / 48;
      const alpha = Math.sin(Math.min(1, localT) * Math.PI) * 0.65;
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.setLineDash([8, 6]);
      for (let i = 0; i < 2; i++) {
        const waveR = r * (0.12 + (localT * 1.4 + i * 0.35) % 0.85);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * (1 - i * 0.3)).toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, waveR, -Math.PI * 0.4, Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawEjectaArcs(ctx, cx, cy, r, t) {
      const origin = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
      if (!origin.visible) return;
      const intensity = Math.sin(Math.min(1, (t - 10) / 48) * Math.PI);
      if (intensity <= 0.03) return;
      for (const arc of this.ejectaArcs) {
        const dest = this.project(arc.targetLat, arc.targetLon, cx, cy, r);
        if (!dest.visible) continue;
        const prog = ((t - 10) * 0.045 + arc.phaseOffset) % 1;
        const midX = (origin.x + dest.x) * 0.5;
        const midY = (origin.y + dest.y) * 0.5;
        const dx = midX - cx;
        const dy = midY - cy;
        const len = Math.hypot(dx, dy) || 1;
        const ctrlX = midX + dx / len * r * arc.peakAlt;
        const ctrlY = midY + dy / len * r * arc.peakAlt;
        ctx.strokeStyle = `rgba(251, 191, 36, ${(intensity * 0.22).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, dest.x, dest.y);
        ctx.stroke();
        const inv = 1 - prog;
        const px = inv * inv * origin.x + 2 * inv * prog * ctrlX + prog * prog * dest.x;
        const py = inv * inv * origin.y + 2 * inv * prog * ctrlY + prog * prog * dest.y;
        ctx.fillStyle = `rgba(254, 240, 138, ${(intensity * 0.95).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawWildfires(ctx, cx, cy, r, t) {
      const fireAlpha = Math.sin(Math.min(1, (t - 26) / 52) * Math.PI) * 0.78;
      const hotspots = [
        [35, -96],
        [43, -104],
        [28, -102],
        [4, -68],
        [-12, -55],
        [48, 8],
        [22, 18],
        [38, 108],
        [-32, 138]
      ];
      for (let i = 0; i < hotspots.length; i++) {
        const [lat, lon] = hotspots[i];
        const p = this.project(lat, lon, cx, cy, r);
        if (!p.visible) continue;
        const pulse = 0.65 + 0.35 * Math.sin(this.clock * 5 + i * 1.9);
        const rad = 7 + pulse * 8;
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
        grad.addColorStop(0, `rgba(251, 146, 60, ${(fireAlpha * pulse).toFixed(2)})`);
        grad.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawSulfateFog(ctx, cx, cy, r, sulfateFrac) {
      ctx.fillStyle = `rgba(9, 9, 12, ${(sulfateFrac * 0.42).toFixed(2)})`;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const visibleCount = Math.floor(this.smokeParticles.length * Math.min(1, sulfateFrac * 1.2));
      for (let i = 0; i < visibleCount; i++) {
        const sp = this.smokeParticles[i];
        const p = this.project(sp.lat, sp.lon, cx, cy, r);
        if (!p.visible) continue;
        const rad = sp.size * (0.72 + sulfateFrac * 0.85) * (r / 240);
        const alpha = (0.22 + sulfateFrac * 0.4) * Math.min(1, p.z + 0.35);
        const grad = ctx.createRadialGradient(p.x, p.y, rad * 0.1, p.x, p.y, rad);
        grad.addColorStop(0, `rgba(12, 11, 15, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(34, 28, 22, ${(alpha * 0.65).toFixed(3)})`);
        grad.addColorStop(1, "rgba(12, 11, 15, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        if (i % 10 === 0 && sulfateFrac > 0.25) {
          ctx.fillStyle = `rgba(245, 158, 11, ${(0.22 * sulfateFrac).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(this.clock + sp.seed) * 4, p.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    drawCraterMarker(ctx, cx, cy, r, t, deflected) {
      const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
      if (!p.visible) return;
      const pulse = 1 + 0.25 * Math.sin(this.clock * 4);
      ctx.strokeStyle = deflected ? "#38bdf8" : "#fbbf24";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = deflected ? "#38bdf8" : t > 0.5 ? "#fef08a" : "#f59e0b";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.fillStyle = deflected ? "#bae6fd" : "#fcd34d";
      ctx.fillText(deflected ? "YUCATAN [SAFE]" : "CHICXULUB", p.x + 11, p.y + 4);
    }
    drawAsteroidTrajectory(ctx, cx, cy, r, t, deflected) {
      if (deflected) {
        const startX = cx - r * 1.35;
        const startY = cy - r * 0.95;
        const endX = cx + r * 1.25;
        const endY = cy - r * 1.05;
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(cx, cy - r * 1.22, endX, endY);
        ctx.stroke();
        const prog = this.clock * 0.28 % 1;
        const inv = 1 - prog;
        const bx = inv * inv * startX + 2 * inv * prog * cx + prog * prog * endX;
        const by = inv * inv * startY + 2 * inv * prog * (cy - r * 1.22) + prog * prog * endY;
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
      if (t <= 6) {
        const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
        if (!p.visible) return;
        const frac = Math.min(1, t / 4);
        const startX = p.x - r * 0.65;
        const startY = p.y - r * 0.55;
        const curX = startX + (p.x - startX) * frac;
        const curY = startY + (p.y - startY) * frac;
        const grad = ctx.createLinearGradient(startX, startY, curX, curY);
        grad.addColorStop(0, "rgba(245, 158, 11, 0)");
        grad.addColorStop(1, "rgba(254, 240, 138, 0.95)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
      }
    }
    drawFossilMarkers(ctx, cx, cy, r, t) {
      this.projectedFossils = [];
      for (const site of FOSSIL_SITES) {
        const p = this.project(site.lat, site.lon, cx, cy, r);
        if (!p.visible || p.z < 0.08) continue;
        const unlocked = t >= site.unlockT || this.sim.discoveredFossils.has(site.id);
        this.projectedFossils.push({ id: site.id, x: p.x, y: p.y, unlocked });
        if (!unlocked) continue;
        const discovered = this.sim.discoveredFossils.has(site.id);
        const pulse = discovered ? 1 : 1 + 0.22 * Math.sin(this.clock * 4.5 + site.lat);
        const sz = 6.5 * pulse;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = discovered ? "#34d399" : "#fbbf24";
        ctx.strokeStyle = "#09090b";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();
        if (!discovered) {
          ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 11 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/simulationData.ts
  var PHASES = [
    {
      id: "minutes",
      kicker: "PHASE I \xB7 T+0m TO T+60m",
      name: "Impact & Shockwave",
      description: "10 km bolide strikes shallow Yucatan seas at 20 km/s, blasting an M11+ seismic ring and supersonic airblast.",
      startT: 0,
      endT: 25
    },
    {
      id: "hours",
      kicker: "PHASE II \xB7 T+1h TO T+24h",
      name: "Mega-Tsunami & Ejecta Rain",
      description: "100 m tsunami fronts race across basins while ballistic rock-rain re-enters the atmosphere, baking the surface.",
      startT: 25,
      endT: 50
    },
    {
      id: "months",
      kicker: "PHASE III \xB7 T+1mo TO T+12mo",
      name: "Wildfires & Darkness",
      description: "Continental firestorms and vaporized gypsum sulfates shroud the stratosphere, plunging Earth into twilight.",
      startT: 50,
      endT: 75
    },
    {
      id: "years",
      kicker: "PHASE IV \xB7 T+1yr TO T+10yr",
      name: "Sulfate Impact Winter",
      description: "Photosynthesis collapses for years. Surface temperatures plunge below freezing, testing every survivor trait.",
      startT: 75,
      endT: 100
    }
  ];
  var CLADES = [
    {
      id: "non_avian_dinos",
      name: "Non-Avian Dinosaurs",
      shortName: "Non-Avian Dinos",
      color: "#ef4444",
      role: "Large terrestrial megafauna \xB7 High caloric demand",
      traitAffinities: { small_size: 0.25, burrowing: 0.15, seed_eating: 0.12 },
      heatSensitivity: 1.25,
      darknessSensitivity: 1.45,
      sulfateSensitivity: 1.2
    },
    {
      id: "burrowing_mammals",
      name: "Burrowing Mammals",
      shortName: "Mammals",
      color: "#34d399",
      role: "Small subterranean omnivores \xB7 Thermal shelter",
      traitAffinities: { small_size: 0.9, burrowing: 1, seed_eating: 0.7, dormant_spores: 0.45 },
      heatSensitivity: 0.42,
      darknessSensitivity: 0.48,
      sulfateSensitivity: 0.45
    },
    {
      id: "avian_theropods",
      name: "Avian Theropods",
      shortName: "Early Birds",
      color: "#fbbf24",
      role: "Toothless beaked fliers \xB7 Granivores",
      traitAffinities: { small_size: 0.75, avian_flight: 1, seed_eating: 0.95 },
      heatSensitivity: 0.58,
      darknessSensitivity: 0.52,
      sulfateSensitivity: 0.55
    },
    {
      id: "marine_reptiles",
      name: "Marine Reptiles",
      shortName: "Marine Reptiles",
      color: "#38bdf8",
      role: "Mosasaurs & plesiosaurs \xB7 Plankton-dependent",
      traitAffinities: { small_size: 0.2, dormant_spores: 0.25 },
      heatSensitivity: 0.65,
      darknessSensitivity: 1.35,
      sulfateSensitivity: 1.4
    },
    {
      id: "ferns_seed_plants",
      name: "Ferns & Seed Plants",
      shortName: "Flora / Ferns",
      color: "#a3e635",
      role: "Primary producers \xB7 Spores & dormant seeds",
      traitAffinities: { dormant_spores: 1, seed_eating: 0.35, burrowing: 0.3 },
      heatSensitivity: 0.85,
      darknessSensitivity: 1.05,
      sulfateSensitivity: 0.72
    }
  ];
  var TRAITS = [
    {
      id: "small_size",
      name: "Small Body Size",
      description: "Drastically cuts metabolic demand during multi-year famine.",
      cost: 15,
      mitigates: "Famine & Apex Starvation"
    },
    {
      id: "burrowing",
      name: "Burrowing Shelter",
      description: "Subterranean dens insulate against infrared rock-rain heat.",
      cost: 15,
      mitigates: "Thermal Pulse Firestorm"
    },
    {
      id: "seed_eating",
      name: "Seed & Detritus Diet",
      description: "Feeds on buried seeds and decay after live foliage dies.",
      cost: 20,
      mitigates: "Canopy Collapse"
    },
    {
      id: "avian_flight",
      name: "Avian Flight Mobility",
      description: "Long-range flight escapes wildfire fronts and tsunami zones.",
      cost: 20,
      mitigates: "Regional Firestorms"
    },
    {
      id: "dormant_spores",
      name: "Dormant Spores & Torpor",
      description: "Suspends growth or metabolism across the darkest sulfate years.",
      cost: 25,
      mitigates: "Photosynthesis Collapse"
    }
  ];
  var INSIGHT_DECK = [
    {
      id: "subterranean_buffer",
      title: "Subterranean Thermal Buffering",
      description: "Just 15 cm of moist soil blocks 99% of the re-entry infrared heat pulse.",
      effectText: "+14% Mammals, +8% Flora \xB7 Blunts Firestorm domino",
      cost: 20,
      cladeBoost: { burrowing_mammals: 14, ferns_seed_plants: 8 },
      dominoShield: "thermal_firestorm"
    },
    {
      id: "dormant_seed_banks",
      title: "Dormant Seed Banks",
      description: "Buried Cretaceous seeds remain viable in dark, frozen soils for decades.",
      effectText: "+16% Early Birds, +12% Flora \xB7 Blunts Canopy Collapse",
      cost: 25,
      cladeBoost: { avian_theropods: 16, ferns_seed_plants: 12 },
      dominoShield: "canopy_collapse"
    },
    {
      id: "deep_ocean_refuge",
      title: "Deep-Ocean Thermal Refuge",
      description: "Benthic detritus chains buffer deeper marine niches from acidifying surface waters.",
      effectText: "+18% Marine Reptiles \xB7 Blunts Acidification domino",
      cost: 25,
      cladeBoost: { marine_reptiles: 18 },
      dominoShield: "acid_rain"
    },
    {
      id: "fern_spore_spike",
      title: "Pioneer Fern Spore Spike",
      description: "Shade-tolerant ferns rapidly recolonize charred landscapes under dim amber skies.",
      effectText: "+20% Flora, +6% Sunlight recovery",
      cost: 20,
      sunlightBonus: 6,
      cladeBoost: { ferns_seed_plants: 20 }
    },
    {
      id: "freshwater_detritus",
      title: "Freshwater Detritus Web",
      description: "Riverbeds fed by dead organic matter outlast sunlit marine food webs.",
      effectText: "+12% Mammals, +10% Early Birds, +8% Dinos",
      cost: 25,
      cladeBoost: { burrowing_mammals: 12, avian_theropods: 10, non_avian_dinos: 8 }
    },
    {
      id: "twilight_pocket",
      title: "High-Latitude Twilight Pocket",
      description: "Polar ecosystems already adapted to months of winter darkness endure better.",
      effectText: "+10% Non-Avian Dinos, +8% Marine Reptiles",
      cost: 30,
      cladeBoost: { non_avian_dinos: 10, marine_reptiles: 8 },
      dominoShield: "apex_starvation"
    },
    {
      id: "aerosol_coagulation",
      title: "Stratospheric Aerosol Coagulation",
      description: "Larger sulfate droplets coalesce faster and rain out earlier than modeled.",
      effectText: "-18% Sulfate haze, +10% Sunlight",
      cost: 35,
      sulfateReduction: 18,
      sunlightBonus: 10
    },
    {
      id: "beaked_granivore",
      title: "Toothless Beak Granivory",
      description: "Specialized beaks crack hard seeds left intact in ash-covered soil.",
      effectText: "+18% Avian Theropods \xB7 +6% Mammals",
      cost: 20,
      cladeBoost: { avian_theropods: 18, burrowing_mammals: 6 }
    }
  ];
  var DEFENSE_PROJECTS = [
    {
      id: "kinetic_impactor",
      name: "Kinetic Impactor Swarm",
      description: "High-velocity autonomous interceptors strike the bolide 18 months out, shifting its ground track off the Yucatan sulfate shelf.",
      cost: 35,
      deflectionGain: 38,
      sulfateCut: 32
    },
    {
      id: "gravity_tractor",
      name: "Gravity Tractor Fleet",
      description: "Station-keeping spacecraft exert steady gravitational tug, reducing entry angle and atmospheric dust yield.",
      cost: 40,
      deflectionGain: 36,
      sulfateCut: 34
    },
    {
      id: "laser_ablation",
      name: "Solar-Pumped Laser Ablation",
      description: "Orbital mirror arrays vaporize surface rock into a continuous thrust jet, steering the 10 km asteroid clear of Earth.",
      cost: 50,
      deflectionGain: 45,
      sulfateCut: 40
    }
  ];

  // src/sim/simulation.ts
  var ChicxulubSim = class extends eventemitter3_default {
    screen = "title";
    /** Timeline progress 0..100 */
    timeline = 0;
    paused = true;
    speed = 1;
    rp = 45;
    activeTraits = /* @__PURE__ */ new Set(["burrowing"]);
    discoveredFossils = /* @__PURE__ */ new Set();
    playedInsights = /* @__PURE__ */ new Set();
    fundedDefenses = /* @__PURE__ */ new Set();
    shieldedDominoes = /* @__PURE__ */ new Set();
    /** Current 3-card Insight hand */
    hand = [];
    /** Clade survival states */
    clades = this.createInitialClades();
    /** Active bonuses from Insight Cards */
    insightSunlightBonus = 0;
    insightSulfateCut = 0;
    insightCladeBoost = {};
    /** Planetary defense totals */
    deflectionPct = 0;
    defenseSulfateCut = 0;
    /** Triggered Extinction Dominoes */
    dominoes = [];
    triggeredDominoIds = /* @__PURE__ */ new Set();
    /** Real-time physical metrics */
    metrics = {
      surfaceTempC: 21,
      minTempC: 21,
      sunlightPct: 100,
      sulfateIndex: 0,
      biodiversityPct: 100
    };
    lastPhaseId = "minutes";
    rpAccumulator = 0;
    hasReportedCompletion = false;
    constructor() {
      super();
      this.dealFreshHand();
      this.recomputeMetrics();
    }
    createInitialClades() {
      const out = {};
      for (const c of CLADES) {
        out[c.id] = { id: c.id, population: 100, extinct: false };
      }
      return out;
    }
    start() {
      this.screen = "playing";
      this.paused = false;
      this.emit("stateChange");
    }
    restart() {
      this.screen = "playing";
      this.timeline = 0;
      this.paused = false;
      this.speed = 1;
      this.rp = 45;
      this.activeTraits = /* @__PURE__ */ new Set(["burrowing"]);
      this.discoveredFossils.clear();
      this.playedInsights.clear();
      this.fundedDefenses.clear();
      this.shieldedDominoes.clear();
      this.insightSunlightBonus = 0;
      this.insightSulfateCut = 0;
      this.insightCladeBoost = {};
      this.deflectionPct = 0;
      this.defenseSulfateCut = 0;
      this.dominoes = [];
      this.triggeredDominoIds.clear();
      this.clades = this.createInitialClades();
      this.metrics.minTempC = 21;
      this.lastPhaseId = "minutes";
      this.rpAccumulator = 0;
      this.hasReportedCompletion = false;
      this.dealFreshHand();
      this.recomputeMetrics();
      this.emit("stateChange");
    }
    togglePause() {
      this.paused = !this.paused;
      this.emit("stateChange");
      return this.paused;
    }
    setSpeed(s) {
      this.speed = Math.max(1, Math.min(4, s));
      this.emit("stateChange");
    }
    getPhaseInfo(t = this.timeline) {
      if (t < 25) return PHASES[0];
      if (t < 50) return PHASES[1];
      if (t < 75) return PHASES[2];
      return PHASES[3];
    }
    formatTimeline(t = this.timeline) {
      if (t < 25) {
        const mins = t / 25 * 60;
        const m = Math.floor(mins);
        const s = Math.floor((mins - m) * 60);
        return `T+${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
      }
      if (t < 50) {
        const hrs = 1 + (t - 25) / 25 * 23;
        const h = Math.floor(hrs);
        const m = Math.floor((hrs - h) * 60);
        return `T+${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`;
      }
      if (t < 75) {
        const mos = 1 + (t - 50) / 25 * 11;
        return `T+${mos.toFixed(1)} MONTHS`;
      }
      const yrs = 1 + (t - 75) / 25 * 9;
      return `T+${yrs.toFixed(1)} YEARS`;
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
      const advance = clampedDt * 1.48 * this.speed;
      if (this.timeline < 100) {
        this.timeline = Math.min(100, this.timeline + advance);
        this.rpAccumulator += clampedDt * 2.2 * this.speed;
        if (this.rpAccumulator >= 1) {
          const gain = Math.floor(this.rpAccumulator);
          this.rp += gain;
          this.rpAccumulator -= gain;
        }
        this.recomputeMetrics();
        this.checkPhaseAndDominoes();
        if (this.timeline >= 100 && !this.hasReportedCompletion) {
          this.hasReportedCompletion = true;
          this.paused = true;
          this.screen = "gameover";
          this.emit("completed");
        }
        this.emit("stateChange");
      }
    }
    scrubTo(targetT) {
      this.timeline = Math.max(0, Math.min(100, targetT));
      if (this.timeline < 100) {
        this.hasReportedCompletion = false;
        if (this.screen === "gameover") this.screen = "playing";
      }
      this.recomputeMetrics();
      this.checkPhaseAndDominoes();
      this.emit("stateChange");
    }
    toggleTrait(traitId) {
      const cfg = TRAITS.find((tr) => tr.id === traitId);
      if (!cfg) return false;
      if (this.activeTraits.has(traitId)) {
        this.activeTraits.delete(traitId);
        this.rp += Math.floor(cfg.cost * 0.5);
      } else {
        if (this.rp < cfg.cost) return false;
        this.rp -= cfg.cost;
        this.activeTraits.add(traitId);
      }
      this.recomputeMetrics();
      this.emit("stateChange");
      return true;
    }
    dealFreshHand(costRp = 0) {
      if (costRp > 0) {
        if (this.rp < costRp) return false;
        this.rp -= costRp;
      }
      const available = INSIGHT_DECK.filter((c) => !this.playedInsights.has(c.id));
      const pool = [...available];
      const picked = [];
      while (picked.length < 3 && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
      }
      this.hand = picked;
      this.emit("stateChange");
      return true;
    }
    playInsight(cardId) {
      const card = this.hand.find((c) => c.id === cardId);
      if (!card || this.rp < card.cost) return false;
      this.rp -= card.cost;
      this.playedInsights.add(card.id);
      if (card.sunlightBonus) this.insightSunlightBonus += card.sunlightBonus;
      if (card.sulfateReduction) this.insightSulfateCut += card.sulfateReduction;
      if (card.cladeBoost) {
        for (const [cid, val] of Object.entries(card.cladeBoost)) {
          const key = cid;
          this.insightCladeBoost[key] = (this.insightCladeBoost[key] ?? 0) + (val ?? 0);
        }
      }
      if (card.dominoShield) {
        this.shieldedDominoes.add(card.dominoShield);
      }
      this.hand = this.hand.filter((c) => c.id !== cardId);
      if (this.hand.length === 0) {
        this.dealFreshHand(0);
      }
      this.recomputeMetrics();
      this.emit("stateChange");
      return true;
    }
    discoverFossil(siteId) {
      const site = FOSSIL_SITES.find((s) => s.id === siteId);
      if (!site || this.discoveredFossils.has(siteId)) return false;
      this.discoveredFossils.add(siteId);
      this.rp += site.rewardRp;
      this.emit("fossilDiscovered", siteId);
      this.emit("stateChange");
      return true;
    }
    fundDefense(projectId) {
      const proj = DEFENSE_PROJECTS.find((d) => d.id === projectId);
      if (!proj || this.fundedDefenses.has(projectId)) return false;
      if (this.rp < proj.cost) return false;
      this.rp -= proj.cost;
      this.fundedDefenses.add(projectId);
      this.deflectionPct = Math.min(100, this.deflectionPct + proj.deflectionGain);
      this.defenseSulfateCut = Math.min(95, this.defenseSulfateCut + proj.sulfateCut);
      if (this.deflectionPct >= 100 && !this.triggeredDominoIds.has("fracture_averted")) {
        this.triggeredDominoIds.add("fracture_averted");
        const ev = {
          id: "fracture_averted",
          title: "TIMELINE FRACTURED: IMPACT AVERTED",
          detail: "Bolide deflected clear of Earth! Late Cretaceous megafauna endure untouched.",
          triggeredAtT: this.timeline,
          mitigated: true,
          isFracture: true
        };
        this.dominoes.unshift(ev);
        this.emit("dominoTriggered", ev);
      } else if (this.deflectionPct >= 38 && !this.triggeredDominoIds.has("fracture_glancing")) {
        this.triggeredDominoIds.add("fracture_glancing");
        const ev = {
          id: "fracture_glancing",
          title: "TIMELINE FRACTURED: DEEP-OCEAN SHIFT",
          detail: "Strike diverted off Yucatan gypsum shelf\u2014stratospheric sulfate yield cut sharply.",
          triggeredAtT: this.timeline,
          mitigated: true,
          isFracture: true
        };
        this.dominoes.unshift(ev);
        this.emit("dominoTriggered", ev);
      }
      this.recomputeMetrics();
      this.emit("stateChange");
      return true;
    }
    getTimelineStatusLabel() {
      if (this.deflectionPct >= 100) return "IMPACT AVERTED";
      if (this.deflectionPct >= 38) return "GLANCING STRIKE";
      if (this.metrics.biodiversityPct >= 52) return "MITIGATED K\u2013PG";
      return "HISTORIC K\u2013PG";
    }
    recomputeMetrics() {
      const t = this.timeline;
      const severity = this.deflectionPct >= 100 ? 0.04 : Math.max(0.22, 1 - this.deflectionPct / 100 * 0.72);
      let rawSulfate = 0;
      if (t > 12) {
        const ramp = Math.min(1, (t - 12) / 48);
        const decay = t > 82 ? (t - 82) / 18 * 0.22 : 0;
        rawSulfate = (ramp - decay) * 96 * severity;
      }
      const sulfate = Math.max(
        0,
        Math.min(100, rawSulfate - this.insightSulfateCut * 0.85 - this.defenseSulfateCut * 0.45)
      );
      const baseSunDrop = sulfate * 0.96;
      const sunlight = Math.max(
        2,
        Math.min(100, 100 - baseSunDrop + (t > 20 ? this.insightSunlightBonus : 0))
      );
      let temp = 21;
      if (t >= 20 && t <= 50) {
        const pulse = Math.sin((t - 20) / 30 * Math.PI);
        temp += pulse * 14.5 * severity;
      }
      if (t > 45) {
        const winterFactor = Math.min(1, (t - 45) / 36);
        const recovery = t > 86 ? (t - 86) / 14 * 5.5 : 0;
        temp -= winterFactor * (sulfate / 100) * 32.5 - recovery;
      }
      this.metrics.sulfateIndex = Math.round(sulfate);
      this.metrics.sunlightPct = Math.round(sunlight);
      this.metrics.surfaceTempC = Math.round(temp * 10) / 10;
      if (this.metrics.surfaceTempC < this.metrics.minTempC) {
        this.metrics.minTempC = this.metrics.surfaceTempC;
      }
      const heatStress = t > 15 ? Math.min(1, (t - 15) / 35) * severity : 0;
      const darknessStress = (100 - sunlight) / 100;
      const winterStress = t > 52 ? Math.min(1, (t - 52) / 42) * (sulfate / 100) : 0;
      let totalPop = 0;
      for (const cfg of CLADES) {
        let traitShield = 0;
        for (const tr of this.activeTraits) {
          const aff = cfg.traitAffinities[tr] ?? 0;
          traitShield += aff * 0.24;
        }
        traitShield = Math.min(0.74, traitShield);
        const rawDamage = (heatStress * 26 * cfg.heatSensitivity + darknessStress * 48 * cfg.darknessSensitivity + winterStress * 42 * cfg.sulfateSensitivity) * (1 - traitShield);
        const insightBonus = this.insightCladeBoost[cfg.id] ?? 0;
        let dominoPenalty = 0;
        if (cfg.id === "non_avian_dinos" && t > 58 && !this.shieldedDominoes.has("canopy_collapse") && severity > 0.3) {
          dominoPenalty += 14 * severity;
        }
        if (cfg.id === "marine_reptiles" && t > 66 && !this.shieldedDominoes.has("acid_rain") && severity > 0.3) {
          dominoPenalty += 12 * severity;
        }
        const pop = Math.max(0, Math.min(100, Math.round(100 - rawDamage - dominoPenalty + insightBonus)));
        this.clades[cfg.id] = {
          id: cfg.id,
          population: pop,
          extinct: pop <= 4
        };
        totalPop += pop;
      }
      this.metrics.biodiversityPct = Math.round(totalPop / CLADES.length);
    }
    checkPhaseAndDominoes() {
      const phase = this.getPhaseInfo();
      if (phase.id !== this.lastPhaseId) {
        this.lastPhaseId = phase.id;
        this.emit("phaseChange", phase);
      }
      if (this.deflectionPct >= 100) return;
      const tryDomino = (id, condition, title, detail, mitigated) => {
        if (!condition || this.triggeredDominoIds.has(id)) return;
        this.triggeredDominoIds.add(id);
        const ev = {
          id,
          title: mitigated ? `${title} [MITIGATED]` : title,
          detail,
          triggeredAtT: this.timeline,
          mitigated
        };
        this.dominoes.unshift(ev);
        if (this.dominoes.length > 6) this.dominoes.pop();
        this.emit("dominoTriggered", ev);
      };
      tryDomino(
        "thermal_firestorm",
        this.timeline >= 32,
        "DOMINO: THERMAL FIRESTORM",
        "Re-entering rock-rain ignites continental forests. Burrowing & Flight shelter survivors.",
        this.shieldedDominoes.has("thermal_firestorm") || this.activeTraits.has("burrowing")
      );
      tryDomino(
        "canopy_collapse",
        this.metrics.sunlightPct <= 28 && this.timeline >= 52,
        "DOMINO: CANOPY COLLAPSE",
        "Sunlight plunges below photosynthesis threshold. Large herbivores face starvation.",
        this.shieldedDominoes.has("canopy_collapse") || this.activeTraits.has("seed_eating")
      );
      tryDomino(
        "acid_rain",
        this.metrics.sulfateIndex >= 64 && this.timeline >= 64,
        "DOMINO: OCEAN ACIDIFICATION",
        "Sulfuric acid rain collapses surface plankton chains, devastating marine reptiles.",
        this.shieldedDominoes.has("acid_rain")
      );
      tryDomino(
        "apex_starvation",
        this.clades.non_avian_dinos.population <= 28 && this.timeline >= 74,
        "DOMINO: APEX TROPHIC CASCADE",
        "Large non-avian dinosaurs cross extinction threshold while small mammals & birds radiate.",
        this.shieldedDominoes.has("apex_starvation") || this.deflectionPct >= 38
      );
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    sim;
    globe;
    sound;
    activeTab = "traits";
    lastPanelFingerprint = "";
    lastDominoFingerprint = "";
    isScrubbing = false;
    // Cached DOM references
    elTemp = document.getElementById("m-temp");
    elSun = document.getElementById("m-sun");
    elSulfate = document.getElementById("m-sulfate");
    elBio = document.getElementById("m-bio");
    elRp = document.getElementById("m-rp");
    elPhaseKicker = document.getElementById("phase-kicker");
    elPhaseName = document.getElementById("phase-name");
    elPhaseDesc = document.getElementById("phase-desc");
    elDominoFeed = document.getElementById("domino-feed");
    elSciencePanel = document.getElementById("science-panel");
    elPanelBody = document.getElementById("panel-body");
    elPlayBtn = document.getElementById("btn-play");
    elTimeReadout = document.getElementById("time-readout");
    elSlider = document.getElementById("timeline-slider");
    elReportBtn = document.getElementById("btn-report");
    elMuteBtn = document.getElementById("btn-mute");
    elTitleModal = document.getElementById("title-modal");
    elReportModal = document.getElementById("report-modal");
    elFossilCallout = document.getElementById("fossil-callout");
    elFcTitle = document.getElementById("fc-title");
    elFcBody = document.getElementById("fc-body");
    elFcReward = document.getElementById("fc-reward");
    constructor(sim, globe, sound) {
      this.sim = sim;
      this.globe = globe;
      this.sound = sound;
      this.adaptTouchCopy();
      this.bindEvents();
      this.syncAll();
    }
    adaptTouchCopy() {
      const hint = document.getElementById("title-hint");
      if (hint && window.matchMedia("(pointer: coarse)").matches) {
        hint.textContent = "Drag globe to spin \xB7 Tap golden diamonds for fossils \xB7 Use LAB drawer";
      }
      if (window.innerHeight <= 440) {
        this.elSciencePanel.classList.add("collapsed");
      }
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      const triggerStart = () => {
        if (this.sim.screen !== "title") return;
        this.sound.unlockAndStartBgm();
        this.sound.playImpactRumble();
        this.elTitleModal.classList.add("hidden");
        this.sim.start();
        this.globe.centerOnCrater();
        this.syncAll();
      };
      startBtn.addEventListener("click", triggerStart);
      document.getElementById("btn-panel-toggle").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.elSciencePanel.classList.toggle("collapsed");
      });
      this.elMuteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.elMuteBtn.textContent = muted ? "MUTED" : "SFX ON";
        this.elMuteBtn.classList.toggle("active", muted);
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playImpactRumble();
        this.elReportModal.classList.add("hidden");
        this.elFossilCallout.classList.remove("visible");
        this.sim.restart();
        this.globe.centerOnCrater();
        this.lastPanelFingerprint = "";
        this.lastDominoFingerprint = "";
        this.syncAll();
      });
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          this.activeTab = btn.dataset.tab || "traits";
          document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.lastPanelFingerprint = "";
          this.renderActiveTab();
        });
      });
      this.elPlayBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        if (this.sim.timeline >= 100) {
          this.sim.scrubTo(0);
          this.sim.paused = false;
          this.sound.playImpactRumble();
        } else {
          this.sim.togglePause();
        }
        this.syncAll();
      });
      document.querySelectorAll("[data-speed]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          const spd = Number(btn.dataset.speed || 1);
          this.sim.setSpeed(spd);
          document.querySelectorAll("[data-speed]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
      document.getElementById("btn-center").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.globe.centerOnCrater();
      });
      this.elReportBtn.addEventListener("click", () => {
        this.sound.playUiClick();
        this.showReportModal();
      });
      this.elSlider.addEventListener("pointerdown", () => {
        this.isScrubbing = true;
      });
      this.elSlider.addEventListener("input", () => {
        this.sound.unlockAndStartBgm();
        this.sim.scrubTo(Number(this.elSlider.value));
      });
      const endScrub = () => {
        this.isScrubbing = false;
      };
      this.elSlider.addEventListener("pointerup", endScrub);
      this.elSlider.addEventListener("change", endScrub);
      document.querySelectorAll(".phase-tick").forEach((tick) => {
        tick.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.playShockwavePulse();
          const target = Number(tick.dataset.jump || 0);
          this.sim.scrubTo(target);
        });
      });
      document.getElementById("fc-close").addEventListener("click", () => {
        this.elFossilCallout.classList.remove("visible");
      });
      document.getElementById("btn-rep-inspect").addEventListener("click", () => {
        this.sound.playUiClick();
        this.elReportModal.classList.add("hidden");
      });
      document.getElementById("btn-rep-restart").addEventListener("click", () => {
        this.sound.playImpactRumble();
        this.elReportModal.classList.add("hidden");
        this.sim.restart();
        this.globe.centerOnCrater();
        this.lastPanelFingerprint = "";
        this.lastDominoFingerprint = "";
        this.syncAll();
      });
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
          e.preventDefault();
          if (this.sim.screen === "title") {
            triggerStart();
          } else {
            this.sound.unlockAndStartBgm();
            this.sound.playUiClick();
            this.sim.togglePause();
          }
        } else if (e.code === "Enter" && this.sim.screen === "title") {
          triggerStart();
        } else if (e.key === "1") {
          this.sim.setSpeed(1);
        } else if (e.key === "2") {
          this.sim.setSpeed(2);
        } else if (e.key === "4") {
          this.sim.setSpeed(4);
        }
      });
      this.sim.on("stateChange", () => this.syncAll());
      this.sim.on("phaseChange", () => this.sound.playShockwavePulse());
      this.sim.on("dominoTriggered", () => this.sound.playExtinctionAlert());
      this.sim.on("completed", () => this.showReportModal());
    }
    openFossilSite(siteId) {
      const site = FOSSIL_SITES.find((s) => s.id === siteId);
      if (!site) return;
      this.sound.unlockAndStartBgm();
      const newlyFound = this.sim.discoverFossil(siteId);
      if (newlyFound) {
        this.sound.playFossilChime();
      } else {
        this.sound.playUiClick();
      }
      this.globe.focusOnCoord(site.lat, site.lon);
      this.elFcTitle.textContent = `${site.name} (${site.region})`;
      this.elFcBody.textContent = `${site.clue} ${site.scienceNote}`;
      this.elFcReward.textContent = newlyFound ? `NEW DISCOVERY \xB7 +${site.rewardRp} RESEARCH POINTS` : "SITE ANALYZED \xB7 RECORD LOGGED";
      this.elFossilCallout.classList.add("visible");
      this.lastPanelFingerprint = "";
      this.renderActiveTab();
    }
    syncAll() {
      const m = this.sim.metrics;
      const tempSign = m.surfaceTempC >= 0 ? "+" : "";
      this.elTemp.textContent = `${tempSign}${m.surfaceTempC.toFixed(1)}\xB0C`;
      this.elTemp.className = `metric-val ${m.surfaceTempC <= 2 ? "crit" : m.surfaceTempC >= 28 ? "warn" : ""}`;
      this.elSun.textContent = `${m.sunlightPct}%`;
      this.elSun.className = `metric-val ${m.sunlightPct <= 25 ? "crit" : m.sunlightPct <= 60 ? "warn" : ""}`;
      this.elSulfate.textContent = `${m.sulfateIndex}%`;
      this.elSulfate.className = `metric-val ${m.sulfateIndex >= 65 ? "crit" : m.sulfateIndex >= 30 ? "warn" : ""}`;
      this.elBio.textContent = `${m.biodiversityPct}%`;
      this.elBio.className = `metric-val ${m.biodiversityPct >= 55 ? "good" : m.biodiversityPct >= 30 ? "warn" : "crit"}`;
      this.elRp.textContent = `RP: ${this.sim.rp}`;
      const phase = this.sim.getPhaseInfo();
      this.elPhaseKicker.textContent = phase.kicker;
      this.elPhaseName.textContent = this.sim.deflectionPct >= 100 ? "Timeline Fractured \xB7 Safe Pass" : phase.name;
      this.elPhaseDesc.textContent = this.sim.deflectionPct >= 100 ? "Planetary defense deflected the 10 km asteroid clear of Earth. Late Cretaceous ecosystems thrive." : phase.description;
      this.elTimeReadout.textContent = this.sim.formatTimeline();
      if (!this.isScrubbing) {
        this.elSlider.value = this.sim.timeline.toFixed(1);
      }
      this.elPlayBtn.textContent = this.sim.timeline >= 100 ? "REPLAY" : this.sim.paused ? "PLAY" : "PAUSE";
      this.elReportBtn.style.display = this.sim.timeline >= 99.5 ? "inline-flex" : "none";
      const ticks = document.querySelectorAll(".phase-tick");
      const phaseIdx = phase.id === "minutes" ? 0 : phase.id === "hours" ? 1 : phase.id === "months" ? 2 : 3;
      ticks.forEach((el, i) => el.classList.toggle("active", i === phaseIdx));
      const isTitle = this.sim.screen === "title";
      this.elTitleModal.classList.toggle("hidden", !isTitle);
      const hudRoot = document.getElementById("hud-root");
      if (hudRoot) hudRoot.classList.toggle("hud-hidden", isTitle);
      this.renderDominoFeed();
      this.renderActiveTab();
    }
    renderDominoFeed() {
      const fp = this.sim.dominoes.map((d) => d.id).join("|");
      if (fp === this.lastDominoFingerprint) return;
      this.lastDominoFingerprint = fp;
      this.elDominoFeed.innerHTML = "";
      for (const d of this.sim.dominoes.slice(0, 4)) {
        const div = document.createElement("div");
        div.className = `domino-pill${d.isFracture ? " fracture" : d.mitigated ? " mitigated" : ""}`;
        div.innerHTML = `<strong>${d.title}</strong>${d.detail}`;
        this.elDominoFeed.appendChild(div);
      }
    }
    renderActiveTab() {
      const cladeFp = CLADES.map((c) => this.sim.clades[c.id].population).join(",");
      const fp = `${this.activeTab}|${this.sim.rp}|${cladeFp}|${[...this.sim.activeTraits].join(",")}|${this.sim.hand.map((h) => h.id).join(",")}|${this.sim.discoveredFossils.size}|${this.sim.deflectionPct}|${Math.floor(this.sim.timeline / 5)}`;
      if (fp === this.lastPanelFingerprint) return;
      this.lastPanelFingerprint = fp;
      this.elPanelBody.innerHTML = "";
      if (this.activeTab === "traits") {
        this.renderTraitsAndClades();
      } else if (this.activeTab === "insights") {
        this.renderInsightDeck();
      } else if (this.activeTab === "fossils") {
        this.renderFossilList();
      } else {
        this.renderFracturePanel();
      }
    }
    renderTraitsAndClades() {
      const h1 = document.createElement("div");
      h1.className = "section-heading";
      h1.innerHTML = "<span>CLADE SURVIVAL</span><span>POP %</span>";
      this.elPanelBody.appendChild(h1);
      for (const cfg of CLADES) {
        const st = this.sim.clades[cfg.id];
        const row = document.createElement("div");
        row.className = "clade-row";
        row.innerHTML = `
        <div class="clade-head">
          <span>${cfg.shortName}</span>
          <span class="clade-pct" style="color:${st.extinct ? "#ef4444" : cfg.color}">
            ${st.extinct ? "EXTINCT" : `${st.population}%`}
          </span>
        </div>
        <div class="clade-bar-bg">
          <div class="clade-bar-fill" style="width:${st.population}%; background:${cfg.color};"></div>
        </div>
        <div class="clade-meta"><span>${cfg.role}</span></div>
      `;
        this.elPanelBody.appendChild(row);
      }
      const h2 = document.createElement("div");
      h2.className = "section-heading";
      h2.style.marginTop = "6px";
      h2.innerHTML = "<span>SURVIVAL TRAITS</span><span>TOGGLE</span>";
      this.elPanelBody.appendChild(h2);
      for (const tr of TRAITS) {
        const active = this.sim.activeTraits.has(tr.id);
        const btn = document.createElement("button");
        btn.className = `trait-card${active ? " active" : ""}`;
        btn.innerHTML = `
        <div class="trait-info">
          <div class="trait-name">${tr.name}</div>
          <div class="trait-desc">${tr.description}</div>
        </div>
        <span class="trait-pill">${active ? "ACTIVE" : `${tr.cost} RP`}</span>
      `;
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          const ok = this.sim.toggleTrait(tr.id);
          if (ok) this.sound.playUiClick();
        });
        this.elPanelBody.appendChild(btn);
      }
    }
    renderInsightDeck() {
      const h = document.createElement("div");
      h.className = "section-heading";
      h.innerHTML = `<span>INSIGHT DECK</span><span>${this.sim.playedInsights.size} APPLIED</span>`;
      this.elPanelBody.appendChild(h);
      const redrawBtn = document.createElement("button");
      redrawBtn.className = "action-btn";
      redrawBtn.textContent = "DRAW NEW HAND (10 RP)";
      redrawBtn.disabled = this.sim.rp < 10;
      redrawBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        if (this.sim.dealFreshHand(10)) {
          this.sound.playCardDraw();
        }
      });
      this.elPanelBody.appendChild(redrawBtn);
      if (this.sim.hand.length === 0) {
        const empty = document.createElement("div");
        empty.className = "trait-desc";
        empty.textContent = "All scientific breakthroughs have been integrated into this model.";
        this.elPanelBody.appendChild(empty);
        return;
      }
      for (const card of this.sim.hand) {
        const el = document.createElement("div");
        el.className = "insight-card";
        el.innerHTML = `
        <div class="insight-card-head">
          <div class="insight-title">${card.title}</div>
          <div class="insight-cost">${card.cost} RP</div>
        </div>
        <div class="insight-desc">${card.description}</div>
        <div class="insight-effect">${card.effectText}</div>
      `;
        const playBtn = document.createElement("button");
        playBtn.className = "action-btn";
        playBtn.textContent = "APPLY INSIGHT";
        playBtn.disabled = this.sim.rp < card.cost;
        playBtn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          if (this.sim.playInsight(card.id)) {
            this.sound.playCardDraw();
          }
        });
        el.appendChild(playBtn);
        this.elPanelBody.appendChild(el);
      }
    }
    renderFossilList() {
      const h = document.createElement("div");
      h.className = "section-heading";
      h.innerHTML = `<span>BOUNDARY SITES</span><span>${this.sim.discoveredFossils.size}/${FOSSIL_SITES.length}</span>`;
      this.elPanelBody.appendChild(h);
      for (const site of FOSSIL_SITES) {
        const unlocked = this.sim.timeline >= site.unlockT || this.sim.discoveredFossils.has(site.id);
        const discovered = this.sim.discoveredFossils.has(site.id);
        const btn = document.createElement("button");
        btn.className = `fossil-item${discovered ? " discovered" : ""}`;
        btn.disabled = !unlocked;
        btn.style.opacity = unlocked ? "1" : "0.45";
        btn.innerHTML = `
        <div class="fossil-item-head">
          <span>${site.name}</span>
          <span style="color:${discovered ? "#34d399" : "#fbbf24"}">
            ${discovered ? "LOGGED" : unlocked ? `+${site.rewardRp} RP` : `T>${site.unlockT}%`}
          </span>
        </div>
        <div class="fossil-item-loc">${site.region}</div>
      `;
        btn.addEventListener("click", () => {
          if (!unlocked) return;
          this.openFossilSite(site.id);
        });
        this.elPanelBody.appendChild(btn);
      }
    }
    renderFracturePanel() {
      const h = document.createElement("div");
      h.className = "section-heading";
      h.innerHTML = "<span>TIMELINE FRACTURE</span><span>DEFENSE</span>";
      this.elPanelBody.appendChild(h);
      const meter = document.createElement("div");
      meter.className = "fracture-meter-box";
      const statusDesc = this.sim.deflectionPct >= 100 ? "Bolide deflected clear of Earth! Impact Winter averted." : this.sim.deflectionPct >= 38 ? "Strike shifted off Yucatan gypsum shelf\u2014sulfate winter severely blunted." : "Divert research into alternate pre-impact planetary defense to fracture the K\u2013Pg timeline.";
      meter.innerHTML = `
      <div class="fracture-meter-head">
        <span>DEFLECTION DELTA-V</span>
        <span>${this.sim.deflectionPct}%</span>
      </div>
      <div class="fracture-bar-bg">
        <div class="fracture-bar-fill" style="width:${this.sim.deflectionPct}%"></div>
      </div>
      <div class="fracture-status">${statusDesc}</div>
    `;
      this.elPanelBody.appendChild(meter);
      for (const proj of DEFENSE_PROJECTS) {
        const funded = this.sim.fundedDefenses.has(proj.id);
        const card = document.createElement("div");
        card.className = "insight-card";
        card.style.borderColor = funded ? "rgba(56, 189, 248, 0.7)" : "rgba(56, 189, 248, 0.35)";
        card.innerHTML = `
        <div class="insight-card-head">
          <div class="insight-title" style="color:#bae6fd">${proj.name}</div>
          <div class="insight-cost" style="color:#38bdf8">${funded ? "ACTIVE" : `${proj.cost} RP`}</div>
        </div>
        <div class="insight-desc">${proj.description}</div>
        <div class="insight-effect" style="color:#38bdf8">+${proj.deflectionGain}% Deflection \xB7 -${proj.sulfateCut}% Sulfate</div>
      `;
        if (!funded) {
          const btn = document.createElement("button");
          btn.className = "action-btn";
          btn.style.borderColor = "#38bdf8";
          btn.style.color = "#bae6fd";
          btn.textContent = "DIVERT RESEARCH FUNDS";
          btn.disabled = this.sim.rp < proj.cost;
          btn.addEventListener("click", () => {
            this.sound.unlockAndStartBgm();
            if (this.sim.fundDefense(proj.id)) {
              this.sound.playDefenseLaunch();
            }
          });
          card.appendChild(btn);
        }
        this.elPanelBody.appendChild(card);
      }
    }
    showReportModal() {
      const status = this.sim.getTimelineStatusLabel();
      document.getElementById("rep-kicker").textContent = `K\u2013PG BOUNDARY REPORT \xB7 ${status}`;
      document.getElementById("rep-title").textContent = this.sim.deflectionPct >= 100 ? "TIMELINE FRACTURED: IMPACT AVERTED" : "IMPACT WINTER SIMULATION COMPLETE";
      document.getElementById("rep-summary").textContent = this.sim.deflectionPct >= 100 ? "Planetary defense redirected the Chicxulub asteroid safely past Earth. Non-avian dinosaurs continue their Mesozoic reign across a sunlit planet." : `Across 10 years of modeled shockwaves, rock-rain, and sulfate darkness, global biodiversity settled at ${this.sim.metrics.biodiversityPct}%. Small burrowing mammals, beaked avian theropods, and pioneer ferns proved most resilient.`;
      document.getElementById("rep-bio").textContent = `${this.sim.metrics.biodiversityPct}%`;
      document.getElementById("rep-temp").textContent = `${this.sim.metrics.minTempC.toFixed(1)}\xB0C`;
      document.getElementById("rep-fossils").textContent = `${this.sim.discoveredFossils.size} / ${FOSSIL_SITES.length}`;
      document.getElementById("rep-status").textContent = status;
      const list = document.getElementById("rep-clades");
      list.innerHTML = "";
      for (const cfg of CLADES) {
        const st = this.sim.clades[cfg.id];
        const line = document.createElement("div");
        line.className = "report-clade-line";
        line.innerHTML = `
        <span>${cfg.name}</span>
        <span class="${st.extinct ? "badge-extinct" : "badge-survived"}">
          ${st.extinct ? "EXTINCT (0%)" : `SURVIVED (${st.population}%)`}
        </span>
      `;
        list.appendChild(line);
      }
      this.elReportModal.classList.remove("hidden");
    }
  };

  // src/main.ts
  var DEFAULT_RECORD = {
    bestSurvivalPct: 0,
    runsCompleted: 0,
    deflectionsAchieved: 0
  };
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const canvas = document.getElementById("globe-canvas");
    if (!canvas) throw new Error("Missing #globe-canvas");
    const sim = new ChicxulubSim();
    const sound = new SoundEngine();
    void sound.preload();
    let hud = null;
    const globe = new GlobeRenderer(canvas, sim, (siteId) => {
      hud?.openFossilSite(siteId);
    });
    hud = new HudController(sim, globe, sound);
    let record = await loadState("chicxulub_records", DEFAULT_RECORD).catch(
      () => ({ ...DEFAULT_RECORD })
    );
    if (!record || typeof record !== "object") {
      record = { ...DEFAULT_RECORD };
    }
    sim.on("completed", () => {
      record = {
        bestSurvivalPct: Math.max(record.bestSurvivalPct || 0, sim.metrics.biodiversityPct),
        runsCompleted: (record.runsCompleted || 0) + 1,
        deflectionsAchieved: (record.deflectionsAchieved || 0) + (sim.deflectionPct >= 100 ? 1 : 0)
      };
      void saveState("chicxulub_records", record).catch(() => {
      });
    });
    const onResize = () => globe.resize();
    window.addEventListener("resize", onResize);
    const buildState = () => {
      const clades = {};
      for (const key of Object.keys(sim.clades)) {
        clades[key] = sim.clades[key].population;
      }
      return {
        screen: sim.screen,
        score: sim.metrics.biodiversityPct,
        lives: Math.max(0, Object.values(sim.clades).filter((c) => !c.extinct).length),
        timeline: Math.round(sim.timeline * 10) / 10,
        phase: sim.getPhaseInfo().id,
        paused: sim.paused,
        speed: sim.speed,
        rp: sim.rp,
        deflectionPct: sim.deflectionPct,
        metrics: { ...sim.metrics },
        clades,
        activeTraits: [...sim.activeTraits],
        discoveredFossils: [...sim.discoveredFossils],
        player: { x: 0, y: 0 }
      };
    };
    window.game = {
      get state() {
        return buildState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
          globe.render(dt);
        }
        hud?.syncAll();
      },
      pause() {
        sim.paused = true;
        hud?.syncAll();
      },
      resume() {
        sim.paused = false;
        hud?.syncAll();
      },
      start() {
        sim.start();
        globe.centerOnCrater();
        hud?.syncAll();
      },
      restart() {
        sim.restart();
        globe.centerOnCrater();
        hud?.syncAll();
      },
      setTimeline(t) {
        sim.scrubTo(t);
        hud?.syncAll();
      }
    };
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, Math.max(1e-3, (now - lastTime) / 1e3));
      lastTime = now;
      sim.step(dt);
      globe.render(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL2RhdGEvd29ybGRHZW8udHMiLCAiLi4vc3JjL3JlbmRlci9nbG9iZVJlbmRlcmVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc2ltdWxhdGlvbkRhdGEudHMiLCAiLi4vc3JjL3NpbS9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NoaWN4dWx1Yl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2ltcGFjdF93aW50ZXJfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzMjAsIG5vdyArIDAuMDU1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNjUpO1xuICB9XG5cbiAgcGxheUltcGFjdFJ1bWJsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIERlZXAgc3ViLWJhc3MgaW1wYWN0IGRyb3BcbiAgICBjb25zdCBzdWIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHN1YkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHN1Yi50eXBlID0gJ3NpbmUnO1xuICAgIHN1Yi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTIsIG5vdyk7XG4gICAgc3ViLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI0LCBub3cgKyAxLjM1KTtcbiAgICBzdWJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC40NSwgbm93KTtcbiAgICBzdWJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMS40NSk7XG4gICAgc3ViLmNvbm5lY3Qoc3ViR2Fpbik7XG4gICAgc3ViR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3ViLnN0YXJ0KG5vdyk7XG4gICAgc3ViLnN0b3Aobm93ICsgMS41KTtcblxuICAgIC8vIEZpbHRlcmVkIG5vaXNlIGJsYXN0XG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAxLjEpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGN0eC5zYW1wbGVSYXRlICogMC4zMikpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3NSwgbm93ICsgMS4wKTtcbiAgICBjb25zdCBuR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgbkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjMyLCBub3cpO1xuICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMS4xKTtcbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QobkdhaW4pO1xuICAgIG5HYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuICB9XG5cbiAgcGxheVNob2Nrd2F2ZVB1bHNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjUsIG5vdyArIDAuNTUpO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTE1LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0Miwgbm93ICsgMC41NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNTgpO1xuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC42KTtcbiAgfVxuXG4gIHBsYXlDYXJkRHJhdygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFszOTIsIDUyMy4yNSwgNjU5LjI1XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQwID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCB0MCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjI0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjI2KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlGb3NzaWxDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1ODcuMzMsIDg4MCwgMTE3NC42Nl07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQwID0gbm93ICsgaWR4ICogMC4wNjU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0MCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjQyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodDApO1xuICAgICAgb3NjLnN0b3AodDAgKyAwLjQ1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlFeHRpbmN0aW9uQWxlcnQoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgWzMxMS4xMywgMjkzLjY2XS5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3MjAsIG5vdyk7XG4gICAgICBjb25zdCB0MCA9IG5vdyArIGlkeCAqIDAuMTY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQwKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCB0MCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdDAgKyAwLjI2KTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQwKTtcbiAgICAgIG9zYy5zdG9wKHQwICsgMC4yOCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5RGVmZW5zZUxhdW5jaCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNTIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBGb3NzaWxTaXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdlb1BvbHlnb24ge1xuICBuYW1lOiBzdHJpbmc7XG4gIC8qKiBBcnJheSBvZiBbbGF0LCBsb25dIGRlZ3JlZSBwYWlycyAqL1xuICBjb29yZHM6IFtudW1iZXIsIG51bWJlcl1bXTtcbn1cblxuLyoqIENoaWN4dWx1YiBDcmF0ZXIgZXBpY2VudGVyIG9uIHRoZSBZdWNhdGFuIGNhcmJvbmF0ZSBwbGF0Zm9ybSAoNjYgTWEpICovXG5leHBvcnQgY29uc3QgQ0hJQ1hVTFVCX0xBVCA9IDIxLjQ7XG5leHBvcnQgY29uc3QgQ0hJQ1hVTFVCX0xPTiA9IC04OS41O1xuXG4vKipcbiAqIFN0eWxpemVkIExhdGUgQ3JldGFjZW91cyAoNjYgTWEpIGNvbnRpbmVudGFsIHBvbHlnb25zIGZvciB0aGUgb3J0aG9ncmFwaGljIGdsb2JlLlxuICogQ3Jpc3AgaW5mb2dyYXBoaWMgdmVjdG9ycyB3aXRoIHJlY29nbml6YWJsZSBBbWVyaWNhcywgRXVyYXNpYSwgQWZyaWNhLCBJbmRpYSwgYW5kIEdvbmR3YW5hLlxuICovXG5leHBvcnQgY29uc3QgQ09OVElORU5UX1BPTFlHT05TOiBHZW9Qb2x5Z29uW10gPSBbXG4gIHtcbiAgICBuYW1lOiAnTm9ydGggQW1lcmljYSAoTGFyYW1pZGlhICYgQXBwYWxhY2hpYSknLFxuICAgIGNvb3JkczogW1xuICAgICAgWzY4LCAtMTYyXSwgWzcwLCAtMTQwXSwgWzY3LCAtMTEyXSwgWzYyLCAtOTJdLCBbNTgsIC03Nl0sXG4gICAgICBbNDgsIC02MF0sIFs0MSwgLTcwXSwgWzM0LCAtNzZdLCBbMjYsIC04MF0sIFsyOSwgLTg2XSxcbiAgICAgIFsyOCwgLTk0XSwgWzIxLCAtOTddLCBbMTcsIC05Ml0sIFsyMCwgLTg3XSwgWzE1LCAtODRdLFxuICAgICAgWzExLCAtODVdLCBbMTYsIC05OF0sIFsyMiwgLTEwNl0sIFszMCwgLTExNF0sIFszOCwgLTEyM10sXG4gICAgICBbNDksIC0xMjZdLCBbNTgsIC0xMzhdLCBbNjIsIC0xNTVdLCBbNjgsIC0xNjJdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnR3JlZW5sYW5kJyxcbiAgICBjb29yZHM6IFtcbiAgICAgIFs3OCwgLTU2XSwgWzgxLCAtMjRdLCBbNzMsIC0xOF0sIFs2MiwgLTQwXSwgWzYxLCAtNDhdLCBbNzIsIC01OF0sIFs3OCwgLTU2XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ1NvdXRoIEFtZXJpY2EnLFxuICAgIGNvb3JkczogW1xuICAgICAgWzEwLCAtNzVdLCBbMTEsIC02Ml0sIFs0LCAtNTBdLCBbLTQsIC0zNl0sIFstMTUsIC0zOF0sXG4gICAgICBbLTI2LCAtNDhdLCBbLTM4LCAtNThdLCBbLTUyLCAtNjhdLCBbLTU1LCAtNzJdLCBbLTQ0LCAtNzVdLFxuICAgICAgWy0yNCwgLTcxXSwgWy02LCAtODFdLCBbNCwgLTc4XSwgWzEwLCAtNzVdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnRXVyb3BlIChDcmV0YWNlb3VzIEFyY2hpcGVsYWdvKScsXG4gICAgY29vcmRzOiBbXG4gICAgICBbMzcsIC05XSwgWzQzLCAtOV0sIFs0OCwgLTRdLCBbNTQsIDRdLCBbNjAsIDZdLCBbNjgsIDE2XSxcbiAgICAgIFs3MCwgMzJdLCBbNjIsIDQyXSwgWzUyLCA0MF0sIFs0NSwgMzJdLCBbNDEsIDI0XSwgWzM4LCAxNF0sXG4gICAgICBbNDIsIDRdLCBbMzYsIC01XSwgWzM3LCAtOV0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdBZnJpY2EnLFxuICAgIGNvb3JkczogW1xuICAgICAgWzM1LCAtNl0sIFszNywgMTBdLCBbMzEsIDMyXSwgWzE4LCA0MF0sIFsxMSwgNTFdLCBbMCwgNDRdLFxuICAgICAgWy0xNCwgNDBdLCBbLTI2LCAzM10sIFstMzQsIDIwXSwgWy0yOCwgMTRdLCBbLTEyLCAxM10sIFs0LCA5XSxcbiAgICAgIFs1LCAtOF0sIFsxNSwgLTE3XSwgWzI4LCAtMTNdLCBbMzUsIC02XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0FzaWEnLFxuICAgIGNvb3JkczogW1xuICAgICAgWzY4LCA0Ml0sIFs3MiwgNzhdLCBbNzIsIDEyMF0sIFs2NiwgMTY1XSwgWzU0LCAxNThdLCBbNDQsIDE0MF0sXG4gICAgICBbMzIsIDEyMl0sIFsyMCwgMTEwXSwgWzEwLCAxMDVdLCBbMTYsIDk1XSwgWzI0LCA4OF0sIFsyNiwgNjhdLFxuICAgICAgWzI4LCA1MF0sIFszOCwgNDJdLCBbNTAsIDQyXSwgWzY4LCA0Ml0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdEZWNjYW4gSW5kaWEgKDY2IE1hIERyaWZ0KScsXG4gICAgY29vcmRzOiBbXG4gICAgICBbLTYsIDY0XSwgWy0xMCwgNzRdLCBbLTIwLCA3NV0sIFstMjUsIDY3XSwgWy0xNiwgNTldLCBbLTYsIDY0XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0F1c3RyYWxpYScsXG4gICAgY29vcmRzOiBbXG4gICAgICBbLTI4LCAxMThdLCBbLTI1LCAxMzZdLCBbLTMwLCAxNTJdLCBbLTQ0LCAxNTBdLCBbLTQ4LCAxMzRdLCBbLTQyLCAxMTZdLCBbLTI4LCAxMThdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnQW50YXJjdGljYScsXG4gICAgY29vcmRzOiBbXG4gICAgICBbLTY4LCAtNjBdLCBbLTcyLCAtMTBdLCBbLTcwLCA0NV0sIFstNjgsIDEwNV0sIFstNzQsIDE2MF0sIFstNzgsIC0xNDBdLCBbLTcyLCAtOTBdLCBbLTY4LCAtNjBdLFxuICAgIF0sXG4gIH0sXG5dO1xuXG4vKiogU2l4IGludGVyYWN0aXZlIHBhbGVvZ2VvcGh5c2ljYWwgZm9zc2lsICYgS1x1MjAxM1BnIGJvdW5kYXJ5IGNsYXkgZGlzY292ZXJ5IHNpdGVzICovXG5leHBvcnQgY29uc3QgRk9TU0lMX1NJVEVTOiBGb3NzaWxTaXRlW10gPSBbXG4gIHtcbiAgICBpZDogJ2NoaWN4dWx1Yl9jb3JlJyxcbiAgICBuYW1lOiAnQ2hpY3h1bHViIFBlYWsgUmluZyBDb3JlJyxcbiAgICByZWdpb246ICdZdWNhdGFuIFNoZWxmLCBNZXhpY28nLFxuICAgIGxhdDogMjEuNCxcbiAgICBsb246IC04OS41LFxuICAgIHVubG9ja1Q6IDAsXG4gICAgcmV3YXJkUnA6IDI1LFxuICAgIGNsdWU6ICdTaG9ja2VkIHF1YXJ0eiBhbmQgdmFwb3JpemVkIGFuaHlkcml0ZS1neXBzdW0gZXZhcG9yaXRlcyBjb25maXJtID4zMjUgZ2lnYXRvbnMgb2Ygc3VsZnVyIGluamVjdGVkIGludG8gdGhlIHN0cmF0b3NwaGVyZS4nLFxuICAgIHNjaWVuY2VOb3RlOiAnU2hhbGxvdyBjYXJib25hdGUtc3VsZmF0ZSBiZWRyb2NrIG1hZGUgdGhpcyBleGFjdCBzdHJpa2UgbG9jYXRpb24gdW5pcXVlbHkgbGV0aGFsIHRvIGdsb2JhbCBjbGltYXRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RhbmlzX2JlZCcsXG4gICAgbmFtZTogJ1RhbmlzIFNlaWNoZSBEZXBvc2l0JyxcbiAgICByZWdpb246ICdOb3J0aCBEYWtvdGEsIExhcmFtaWRpYScsXG4gICAgbGF0OiA0Ni4yLFxuICAgIGxvbjogLTEwMy41LFxuICAgIHVubG9ja1Q6IDgsXG4gICAgcmV3YXJkUnA6IDMwLFxuICAgIGNsdWU6ICdTdHVyZ2VvbiBnaWxscyBwYWNrZWQgd2l0aCBnbGFzc3kgaW1wYWN0IHNwaGVydWxlc1x1MjAxNGRlcG9zaXRlZCB3aXRoaW4gMzBcdTIwMTM2MCBtaW51dGVzIGJ5IGEgc2Vpc21pYyBzZWljaGUgd2F2ZS4nLFxuICAgIHNjaWVuY2VOb3RlOiAnQ2FwdHVyZXMgdGhlIGV4YWN0IGhvdXIgb2YgaW1wYWN0LCBzaG93aW5nIGJhbGxpc3RpYyBlamVjdGEgcmFpbmluZyBkb3duIDMsMDAwIGttIG5vcnRoIG9mIFl1Y2F0YW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVsbF9jcmVlaycsXG4gICAgbmFtZTogJ0hlbGwgQ3JlZWsgSXJpZGl1bSBDbGF5JyxcbiAgICByZWdpb246ICdNb250YW5hLCBMYXJhbWlkaWEnLFxuICAgIGxhdDogNDcuNixcbiAgICBsb246IC0xMDYuOCxcbiAgICB1bmxvY2tUOiAyMixcbiAgICByZXdhcmRScDogMzAsXG4gICAgY2x1ZTogJ0EgMiBjbSBpcmlkaXVtLXJpY2ggY2xheSBsYXllciBtYXJrcyB0aGUgYWJydXB0IGRpc2FwcGVhcmFuY2Ugb2YgVHJpY2VyYXRvcHMgYW5kIFR5cmFubm9zYXVydXMsIHRvcHBlZCBieSBhIG1hc3NpdmUgZmVybi1zcG9yZSBzcGlrZS4nLFxuICAgIHNjaWVuY2VOb3RlOiAnQWJvdmUgdGhlIGNsYXksIGJ1cnJvd2luZyBtdWx0aXR1YmVyY3VsYXRlcyBhbmQgc2VlZC1lYXRpbmcgYmlyZHMgcmFwaWRseSByYWRpYXRlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvcmdvbmlsbGEnLFxuICAgIG5hbWU6ICdHb3Jnb25pbGxhIE1pY3JvdGVrdGl0ZSBCZWQnLFxuICAgIHJlZ2lvbjogJ1BhY2lmaWMgTWFyZ2luLCBDb2xvbWJpYScsXG4gICAgbGF0OiAyLjksXG4gICAgbG9uOiAtNzguMixcbiAgICB1bmxvY2tUOiAxOCxcbiAgICByZXdhcmRScDogMjUsXG4gICAgY2x1ZTogJ1ByaXN0aW5lIG1pbGxpbWV0ZXIgZ2xhc3Mgc3BoZXJ1bGVzIHByZXNlcnZlZCBvbiB0aGUgc2VhZmxvb3IgcmVjb3JkIG1vbHRlbiByb2NrLXJhaW4gcXVlbmNoaW5nIGluIHRoZSBQYWNpZmljLicsXG4gICAgc2NpZW5jZU5vdGU6ICdDb25maXJtcyBnbG9iYWwgcmUtZW50cnkgaGVhdGluZyB0aGF0IGlnbml0ZWQgY29udGluZW50YWwgZmlyZXN0b3JtcyB3aXRoaW4gaG91cnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3ViYmlvX2NsYXknLFxuICAgIG5hbWU6ICdHdWJiaW8gQm91bmRhcnkgTGltZXN0b25lJyxcbiAgICByZWdpb246ICdVbWJyaWEsIFRldGh5cyBTZWEnLFxuICAgIGxhdDogNDMuMyxcbiAgICBsb246IDEyLjYsXG4gICAgdW5sb2NrVDogMzgsXG4gICAgcmV3YXJkUnA6IDM1LFxuICAgIGNsdWU6ICdBbm9tYWxvdXMgMzBcdTAwRDcgaXJpZGl1bSBzcGlrZSBzZXBhcmF0aW5nIHJpY2ggQ3JldGFjZW91cyBmb3JhbWluaWZlcmEgZnJvbSBiYXJyZW4gUGFsZW9nZW5lIG9vemUuJyxcbiAgICBzY2llbmNlTm90ZTogJ1RoZSBoaXN0b3JpYyBkaXNjb3Zlcnkgc2l0ZSB0aGF0IGxpbmtlZCB0aGUgS1x1MjAxM1BnIGV4dGluY3Rpb24gdG8gYW4gZXh0cmF0ZXJyZXN0cmlhbCBib2xpZGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2V5bW91cl9pc2xhbmQnLFxuICAgIG5hbWU6ICdTZXltb3VyIElzbGFuZCBNYXJpbmUgQmVkJyxcbiAgICByZWdpb246ICdBbnRhcmN0aWMgUGVuaW5zdWxhJyxcbiAgICBsYXQ6IC02NC4yLFxuICAgIGxvbjogLTU2LjcsXG4gICAgdW5sb2NrVDogNTgsXG4gICAgcmV3YXJkUnA6IDQwLFxuICAgIGNsdWU6ICdFdmVuIGF0IGhpZ2ggc291dGhlcm4gbGF0aXR1ZGVzLCBtYXJpbmUgYW1tb25pdGVzIGFuZCBtb3Nhc2F1cnMgdmFuaXNoIGFicnVwdGx5IGFzIG9jZWFuaWMgZm9vZCB3ZWJzIGNvbGxhcHNlLicsXG4gICAgc2NpZW5jZU5vdGU6ICdQcm92ZXMgdGhlIHN1bGZhdGUgaW1wYWN0IHdpbnRlciB3YXMgdHJ1bHkgZ2xvYmFsLCBsZWF2aW5nIG5vIHN1bmxpdCB0cm9waWNhbCByZWZ1Z2UuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHtcbiAgQ0hJQ1hVTFVCX0xBVCxcbiAgQ0hJQ1hVTFVCX0xPTixcbiAgQ09OVElORU5UX1BPTFlHT05TLFxuICBGT1NTSUxfU0lURVMsXG59IGZyb20gJy4uL2RhdGEvd29ybGRHZW8nO1xuaW1wb3J0IHR5cGUgeyBDaGljeHVsdWJTaW0gfSBmcm9tICcuLi9zaW0vc2ltdWxhdGlvbic7XG5cbmludGVyZmFjZSBTbW9rZVBhcnRpY2xlIHtcbiAgbGF0OiBudW1iZXI7XG4gIGxvbjogbnVtYmVyO1xuICB2TGF0OiBudW1iZXI7XG4gIHZMb246IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBzZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBFamVjdGFBcmMge1xuICB0YXJnZXRMYXQ6IG51bWJlcjtcbiAgdGFyZ2V0TG9uOiBudW1iZXI7XG4gIHBoYXNlT2Zmc2V0OiBudW1iZXI7XG4gIHBlYWtBbHQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFByb2plY3RlZFBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHo6IG51bWJlcjtcbiAgdmlzaWJsZTogYm9vbGVhbjtcbn1cblxuY29uc3QgREVHMlJBRCA9IE1hdGguUEkgLyAxODA7XG5cbmV4cG9ydCBjbGFzcyBHbG9iZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNpbTogQ2hpY3h1bHViU2ltO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIC8vIE9ydGhvZ3JhcGhpYyBjYW1lcmEgY2VudGVyIChkZWdyZWVzKSwgaW5pdGlhbGx5IGNlbnRlcmVkIG9uIENoaWN4dWx1YlxuICBwcml2YXRlIGNlbnRlckxhdCA9IENISUNYVUxVQl9MQVQ7XG4gIHByaXZhdGUgY2VudGVyTG9uID0gQ0hJQ1hVTFVCX0xPTjtcbiAgcHJpdmF0ZSB0YXJnZXRMYXQgPSBDSElDWFVMVUJfTEFUO1xuICBwcml2YXRlIHRhcmdldExvbiA9IENISUNYVUxVQl9MT047XG4gIHByaXZhdGUgem9vbSA9IDEuMDtcblxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHNtb2tlUGFydGljbGVzOiBTbW9rZVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBlamVjdGFBcmNzOiBFamVjdGFBcmNbXSA9IFtdO1xuICBwcml2YXRlIHN0YXJzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IGE6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBjbG9jayA9IDA7XG5cbiAgcHJpdmF0ZSBvbkZvc3NpbENsaWNrOiAoc2l0ZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHByaXZhdGUgcHJvamVjdGVkRm9zc2lsczogeyBpZDogc3RyaW5nOyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdW5sb2NrZWQ6IGJvb2xlYW4gfVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoXG4gICAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBzaW06IENoaWN4dWx1YlNpbSxcbiAgICBvbkZvc3NpbENsaWNrOiAoc2l0ZUlkOiBzdHJpbmcpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIENhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5vbkZvc3NpbENsaWNrID0gb25Gb3NzaWxDbGljaztcblxuICAgIHRoaXMuaW5pdFBhcnRpY2xlcygpO1xuICAgIHRoaXMuYmluZFBvaW50ZXJFdmVudHMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIC8vIEJhY2tncm91bmQgc3RhcmZpZWxkXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMC42ICsgTWF0aC5yYW5kb20oKSAqIDEuMyxcbiAgICAgICAgYTogMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMjYwIGRhcmsgc3VsZmF0ZSAmIHNtb2tlIGNsb3VkIHBhcnRpY2xlcyBleHBhbmRpbmcgb3V0d2FyZCBmcm9tIFl1Y2F0YW5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2MDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJlYWQgPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgY29uc3QgbGF0ID0gLTcyICsgTWF0aC5yYW5kb20oKSAqIDE0NDtcbiAgICAgIGNvbnN0IGxvbiA9IC0xODAgKyBNYXRoLnJhbmRvbSgpICogMzYwO1xuICAgICAgdGhpcy5zbW9rZVBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgbGF0LFxuICAgICAgICBsb24sXG4gICAgICAgIHZMYXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuMixcbiAgICAgICAgdkxvbjogMy41ICsgTWF0aC5yYW5kb20oKSAqIDYuNSwgLy8gcHJldmFpbGluZyBzdHJhdG9zcGhlcmljIHpvbmFsIHdpbmRzXG4gICAgICAgIHNpemU6IDE2ICsgc3ByZWFkICogMzQsXG4gICAgICAgIHNlZWQ6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMyIGJhbGxpc3RpYyBzdXBlcmhlYXRlZCByb2NrLXJhaW4gZWplY3RhIGFyY3MgcmFkaWF0aW5nIGdsb2JhbGx5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzMjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChpIC8gMzIpICogTWF0aC5QSSAqIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI7XG4gICAgICBjb25zdCBkaXN0RGVnID0gMjIgKyBNYXRoLnJhbmRvbSgpICogMTEwO1xuICAgICAgY29uc3QgdExhdCA9IE1hdGgubWF4KC03NSwgTWF0aC5taW4oNzgsIENISUNYVUxVQl9MQVQgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0RGVnICogMC43MikpO1xuICAgICAgY29uc3QgdExvbiA9IENISUNYVUxVQl9MT04gKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0RGVnO1xuICAgICAgdGhpcy5lamVjdGFBcmNzLnB1c2goe1xuICAgICAgICB0YXJnZXRMYXQ6IHRMYXQsXG4gICAgICAgIHRhcmdldExvbjogdExvbixcbiAgICAgICAgcGhhc2VPZmZzZXQ6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHBlYWtBbHQ6IDAuMTggKyBNYXRoLnJhbmRvbSgpICogMC4yOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFBvaW50ZXJFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiA0KSB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBlLmNsaWVudFk7XG4gICAgICB0aGlzLnRhcmdldExvbiAtPSBkeCAqIDAuMjggLyB0aGlzLnpvb207XG4gICAgICB0aGlzLnRhcmdldExhdCA9IE1hdGgubWF4KC03NSwgTWF0aC5taW4oNzUsIHRoaXMudGFyZ2V0TGF0ICsgZHkgKiAwLjI4IC8gdGhpcy56b29tKSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICB0aGlzLmhpdFRlc3RGb3NzaWxzKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAnd2hlZWwnLFxuICAgICAgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjb25zdCBkZWx0YSA9IGUuZGVsdGFZID4gMCA/IC0wLjA5IDogMC4wOTtcbiAgICAgICAgdGhpcy56b29tID0gTWF0aC5tYXgoMC43NSwgTWF0aC5taW4oMS44NSwgdGhpcy56b29tICsgZGVsdGEpKTtcbiAgICAgIH0sXG4gICAgICB7IHBhc3NpdmU6IGZhbHNlIH0sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdEZvc3NpbHMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5wcm9qZWN0ZWRGb3NzaWxzKSB7XG4gICAgICBpZiAoIWYudW5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3QoY2xpZW50WCAtIGYueCwgY2xpZW50WSAtIGYueSkgPD0gMjIpIHtcbiAgICAgICAgdGhpcy5vbkZvc3NpbENsaWNrKGYuaWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY2VudGVyT25DcmF0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRMYXQgPSBDSElDWFVMVUJfTEFUO1xuICAgIHRoaXMudGFyZ2V0TG9uID0gQ0hJQ1hVTFVCX0xPTjtcbiAgICB0aGlzLnpvb20gPSAxLjA1O1xuICB9XG5cbiAgZm9jdXNPbkNvb3JkKGxhdDogbnVtYmVyLCBsb246IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0TGF0ID0gTWF0aC5tYXgoLTcwLCBNYXRoLm1pbig3MCwgbGF0KSk7XG4gICAgdGhpcy50YXJnZXRMb24gPSBsb247XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0R2xvYmVHZW9tZXRyeSgpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHI6IG51bWJlciB9IHtcbiAgICAvLyBTbGlnaHRseSBzaGlmdCBnbG9iZSBsZWZ0IG9uIHdpZGUgc2NyZWVucyBzbyBpdCBzaXRzIGJhbGFuY2VkIGJlc2lkZSB0aGUgcmlnaHQgc2NpZW5jZSBwYW5lbFxuICAgIGNvbnN0IHBhbmVsT2Zmc2V0ID0gdGhpcy53aWR0aCA+PSA5NDAgPyAtMTE1IDogdGhpcy53aWR0aCA+PSA3NDAgPyAtODAgOiAwO1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNSArIHBhbmVsT2Zmc2V0O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ5O1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHRoaXMud2lkdGggKiAodGhpcy53aWR0aCA+PSA5NDAgPyAwLjY4IDogMC44NSksIHRoaXMuaGVpZ2h0ICogMC43Mik7XG4gICAgY29uc3QgciA9IE1hdGgubWF4KDk1LCBtaW5EaW0gKiAwLjQ2ICogdGhpcy56b29tKTtcbiAgICByZXR1cm4geyBjeCwgY3ksIHIgfTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvamVjdChcbiAgICBsYXREZWc6IG51bWJlcixcbiAgICBsb25EZWc6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGFsdFNjYWxlID0gMSxcbiAgKTogUHJvamVjdGVkUG9pbnQge1xuICAgIGNvbnN0IHBoaSA9IGxhdERlZyAqIERFRzJSQUQ7XG4gICAgY29uc3QgbGFtID0gbG9uRGVnICogREVHMlJBRDtcbiAgICBjb25zdCBwaGkwID0gdGhpcy5jZW50ZXJMYXQgKiBERUcyUkFEO1xuICAgIGNvbnN0IGxhbTAgPSB0aGlzLmNlbnRlckxvbiAqIERFRzJSQUQ7XG5cbiAgICBjb25zdCBkTGFtID0gbGFtIC0gbGFtMDtcbiAgICBjb25zdCBjb3NQaGkgPSBNYXRoLmNvcyhwaGkpO1xuICAgIGNvbnN0IHNpblBoaSA9IE1hdGguc2luKHBoaSk7XG4gICAgY29uc3QgY29zUGhpMCA9IE1hdGguY29zKHBoaTApO1xuICAgIGNvbnN0IHNpblBoaTAgPSBNYXRoLnNpbihwaGkwKTtcblxuICAgIGNvbnN0IHogPSBzaW5QaGkwICogc2luUGhpICsgY29zUGhpMCAqIGNvc1BoaSAqIE1hdGguY29zKGRMYW0pO1xuICAgIGNvbnN0IHggPSBjeCArIHIgKiBhbHRTY2FsZSAqIGNvc1BoaSAqIE1hdGguc2luKGRMYW0pO1xuICAgIGNvbnN0IHkgPSBjeSAtIHIgKiBhbHRTY2FsZSAqIChjb3NQaGkwICogc2luUGhpIC0gc2luUGhpMCAqIGNvc1BoaSAqIE1hdGguY29zKGRMYW0pKTtcblxuICAgIHJldHVybiB7IHgsIHksIHosIHZpc2libGU6IHogPj0gLTAuMDUgfTtcbiAgfVxuXG4gIHJlbmRlcihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xvY2sgKz0gZHRTZWNvbmRzO1xuXG4gICAgLy8gR2VudGxlIGNhbWVyYSBzbW9vdGhpbmcgKyBzbG93IHRpdGxlLXNjcmVlbiByb3RhdGlvblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgIXRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgdGhpcy50YXJnZXRMb24gKz0gZHRTZWNvbmRzICogNC41O1xuICAgIH1cbiAgICB0aGlzLmNlbnRlckxhdCArPSAodGhpcy50YXJnZXRMYXQgLSB0aGlzLmNlbnRlckxhdCkgKiBNYXRoLm1pbigxLCBkdFNlY29uZHMgKiA3KTtcbiAgICB0aGlzLmNlbnRlckxvbiArPSAodGhpcy50YXJnZXRMb24gLSB0aGlzLmNlbnRlckxvbikgKiBNYXRoLm1pbigxLCBkdFNlY29uZHMgKiA3KTtcblxuICAgIC8vIERyaWZ0IHNtb2tlIHBhcnRpY2xlc1xuICAgIGNvbnN0IHdpbmRTcGVlZCA9IHRoaXMuc2ltLnBhdXNlZCA/IDAuMjUgOiAxLjAgKiB0aGlzLnNpbS5zcGVlZDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zbW9rZVBhcnRpY2xlcykge1xuICAgICAgcC5sb24gKz0gcC52TG9uICogZHRTZWNvbmRzICogd2luZFNwZWVkO1xuICAgICAgaWYgKHAubG9uID4gMTgwKSBwLmxvbiAtPSAzNjA7XG4gICAgICBwLmxhdCArPSBNYXRoLnNpbih0aGlzLmNsb2NrICogMC40ICsgcC5zZWVkKSAqIHAudkxhdCAqIGR0U2Vjb25kcyAqIDAuNDtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gMS4gRGVlcCBPYnNpZGlhbiBTcGFjZSBCYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjQ1LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ4LFxuICAgICAgNDAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc4LFxuICAgICk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzE4MTQxMCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzBkMGQxMScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNzA3MDknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IHMuYSAqICgwLjc1ICsgMC4yNSAqIE1hdGguc2luKHRoaXMuY2xvY2sgKiAxLjQgKyBzLnggKiA0MCkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1MSwgMTkxLCAzNiwgJHt0d2lua2xlLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHRoaXMud2lkdGgsIHMueSAqIHRoaXMuaGVpZ2h0LCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY29uc3QgeyBjeCwgY3ksIHIgfSA9IHRoaXMuZ2V0R2xvYmVHZW9tZXRyeSgpO1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50aW1lbGluZTtcbiAgICBjb25zdCBzdWxmYXRlRnJhYyA9IHRoaXMuc2ltLm1ldHJpY3Muc3VsZmF0ZUluZGV4IC8gMTAwO1xuICAgIGNvbnN0IGRlZmxlY3RlZCA9IHRoaXMuc2ltLmRlZmxlY3Rpb25QY3QgPj0gMTAwO1xuXG4gICAgLy8gMi4gT3V0ZXIgR29sZGVuLUFtYmVyIEF0bW9zcGhlcmljIExpbWIgSGFsb1xuICAgIGNvbnN0IGhhbG9HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgciAqIDAuOTIsIGN4LCBjeSwgciAqIDEuMTgpO1xuICAgIGlmIChkZWZsZWN0ZWQpIHtcbiAgICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJyk7XG4gICAgICBoYWxvR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjE0KScpO1xuICAgICAgaGFsb0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDksIDksIDExLCAwKScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBoYWxvR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjQ1LCAxNTgsIDExLCAkeygwLjM4IC0gc3VsZmF0ZUZyYWMgKiAwLjE2KS50b0ZpeGVkKDIpfSlgKTtcbiAgICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xMiknKTtcbiAgICAgIGhhbG9HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg5LCA5LCAxMSwgMCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG9HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciAqIDEuMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gMy4gQ2xpcCB0byBHbG9iZSBTcGhlcmVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBPY2VhbiBCYXNlIEZpbGwgKE9ic2lkaWFuLVNsYXRlIHdpdGggc3VidGxlIGdvbGRlbiBzcGVjdWxhcilcbiAgICBjb25zdCBvY2VhbkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBjeCAtIHIgKiAwLjI4LFxuICAgICAgY3kgLSByICogMC4yNSxcbiAgICAgIHIgKiAwLjEsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgcixcbiAgICApO1xuICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxZTFiMTYnKTtcbiAgICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICcjMTIxMjE2Jyk7XG4gICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA5MDkwYicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBvY2VhbkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gciwgY3kgLSByLCByICogMiwgciAqIDIpO1xuXG4gICAgLy8gNC4gQ3Jpc3AgTGF0aXR1ZGUgLyBMb25naXR1ZGUgR3JhdGljdWxlXG4gICAgdGhpcy5kcmF3R3JhdGljdWxlKGN0eCwgY3gsIGN5LCByKTtcblxuICAgIC8vIDUuIFZlY3RvciBDb250aW5lbnRzIChHb2xkZW4tQW1iZXIgSW5mb2dyYXBoaWMgT3V0bGluZXMgJiBPYnNpZGlhbiBGaWxsKVxuICAgIHRoaXMuZHJhd0NvbnRpbmVudHMoY3R4LCBjeCwgY3ksIHIsIHQsIHN1bGZhdGVGcmFjLCBkZWZsZWN0ZWQpO1xuXG4gICAgLy8gNi4gTWVnYS1Uc3VuYW1pIFdhdmUgRnJvbnRzIChQaGFzZSBJSTogSG91cnMpXG4gICAgaWYgKCFkZWZsZWN0ZWQgJiYgdCA+PSAxNCAmJiB0IDw9IDYyKSB7XG4gICAgICB0aGlzLmRyYXdUc3VuYW1pRnJvbnRzKGN0eCwgY3gsIGN5LCByLCB0KTtcbiAgICB9XG5cbiAgICAvLyA3LiBFeHBhbmRpbmcgU2hvY2t3YXZlIFJpbmdzIGZyb20gQ2hpY3h1bHViIChQaGFzZSBJICYgVGl0bGUgUHJldmlldylcbiAgICBjb25zdCBzaG93UHJldmlld1dhdmUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgaWYgKCghZGVmbGVjdGVkICYmIHQgPiAwLjIgJiYgdCA8PSA1NSkgfHwgc2hvd1ByZXZpZXdXYXZlKSB7XG4gICAgICB0aGlzLmRyYXdTaG9ja3dhdmVSaW5ncyhjdHgsIGN4LCBjeSwgciwgc2hvd1ByZXZpZXdXYXZlID8gKCh0aGlzLmNsb2NrICogNykgJSAyNCkgKyAxIDogdCk7XG4gICAgfVxuXG4gICAgLy8gOC4gV2lsZGZpcmUgSG90c3BvdHMgYWNyb3NzIGNvbnRpbmVudHMgZHVyaW5nIEhvdXJzIC0+IE1vbnRoc1xuICAgIGlmICghZGVmbGVjdGVkICYmIHQgPj0gMjYgJiYgdCA8PSA3OCkge1xuICAgICAgdGhpcy5kcmF3V2lsZGZpcmVzKGN0eCwgY3gsIGN5LCByLCB0KTtcbiAgICB9XG5cbiAgICAvLyA5LiBUaGljayBEYXJrIFN1bGZhdGUgJiBTbW9rZSBQYXJ0aWNsZSBGb2cgc3dhbGxvd2luZyBjb250aW5lbnRzXG4gICAgaWYgKCFkZWZsZWN0ZWQgJiYgc3VsZmF0ZUZyYWMgPiAwLjA0KSB7XG4gICAgICB0aGlzLmRyYXdTdWxmYXRlRm9nKGN0eCwgY3gsIGN5LCByLCBzdWxmYXRlRnJhYyk7XG4gICAgfVxuXG4gICAgLy8gMTAuIENyYXRlciBFcGljZW50ZXIgUmV0aWNsZVxuICAgIHRoaXMuZHJhd0NyYXRlck1hcmtlcihjdHgsIGN4LCBjeSwgciwgdCwgZGVmbGVjdGVkKTtcblxuICAgIC8vIElubmVyIHNwaGVyaWNhbCByaW0gc2hhZG93XG4gICAgY29uc3QgcmltR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHIgKiAwLjcyLCBjeCwgY3ksIHIpO1xuICAgIHJpbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMC41OCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcmltR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoY3ggLSByLCBjeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBFbmQgZ2xvYmUgY2xpcFxuXG4gICAgLy8gMTEuIENyaXNwIEdvbGRlbi1BbWJlciBHbG9iZSBSaW0gU3Ryb2tlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gZGVmbGVjdGVkID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjcpJyA6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMTIuIEJhbGxpc3RpYyBTdXBlcmhlYXRlZCBSb2NrLVJhaW4gLyBFamVjdGEgQXJjcyAoZHJhd24gYWJvdmUgbGltYiEpXG4gICAgaWYgKCFkZWZsZWN0ZWQgJiYgdCA+PSAxMCAmJiB0IDw9IDU4KSB7XG4gICAgICB0aGlzLmRyYXdFamVjdGFBcmNzKGN0eCwgY3gsIGN5LCByLCB0KTtcbiAgICB9XG5cbiAgICAvLyAxMy4gSW5jb21pbmcgQm9saWRlIG9yIERlZmxlY3RlZCBUaW1lbGluZSBGcmFjdHVyZSBBc3Rlcm9pZCBUcmFqZWN0b3J5XG4gICAgdGhpcy5kcmF3QXN0ZXJvaWRUcmFqZWN0b3J5KGN0eCwgY3gsIGN5LCByLCB0LCBkZWZsZWN0ZWQpO1xuXG4gICAgLy8gMTQuIEludGVyYWN0aXZlIEZvc3NpbCAvIEltcGFjdC1MYXllciBTaXRlIEJlYWNvbnNcbiAgICB0aGlzLmRyYXdGb3NzaWxNYXJrZXJzKGN0eCwgY3gsIGN5LCByLCB0KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmF0aWN1bGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAwLjg7XG5cbiAgICAvLyBQYXJhbGxlbHMgKExhdGl0dWRlKVxuICAgIGZvciAobGV0IGxhdCA9IC02MDsgbGF0IDw9IDYwOyBsYXQgKz0gMzApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBsb24gPSAtMTgwOyBsb24gPD0gMTgwOyBsb24gKz0gNikge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KGxhdCwgbG9uLCBjeCwgY3ksIHIpO1xuICAgICAgICBpZiAocC56ID4gMCkge1xuICAgICAgICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgICAgICAgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHN0YXJ0ZWQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE1lcmlkaWFucyAoTG9uZ2l0dWRlKVxuICAgIGZvciAobGV0IGxvbiA9IC0xODA7IGxvbiA8IDE4MDsgbG9uICs9IDMwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgbGF0ID0gLTg0OyBsYXQgPD0gODQ7IGxhdCArPSA2KSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnByb2plY3QobGF0LCBsb24sIGN4LCBjeSwgcik7XG4gICAgICAgIGlmIChwLnogPiAwKSB7XG4gICAgICAgICAgaWYgKCFzdGFydGVkKSB7XG4gICAgICAgICAgICBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjdHgubGluZVRvKHAueCwgcC55KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udGluZW50cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgICBzdWxmYXRlRnJhYzogbnVtYmVyLFxuICAgIGRlZmxlY3RlZDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgLy8gSGVhdCB0aW50IGR1cmluZyByb2NrLXJhaW4gaG91cnM7IGNoaWxsZWQgZGVzYXR1cmF0ZWQgb2JzaWRpYW4gZHVyaW5nIEltcGFjdCBXaW50ZXJcbiAgICBjb25zdCBoZWF0UHVsc2UgPSAhZGVmbGVjdGVkICYmIHQgPj0gMjIgJiYgdCA8PSA1MiA/IE1hdGguc2luKCgodCAtIDIyKSAvIDMwKSAqIE1hdGguUEkpIDogMDtcbiAgICBjb25zdCBmaWxsUiA9IE1hdGgucm91bmQoMzggKyBoZWF0UHVsc2UgKiA0OCAtIHN1bGZhdGVGcmFjICogMTYpO1xuICAgIGNvbnN0IGZpbGxHID0gTWF0aC5yb3VuZCgzMiArIGhlYXRQdWxzZSAqIDE0IC0gc3VsZmF0ZUZyYWMgKiAxMik7XG4gICAgY29uc3QgZmlsbEIgPSBNYXRoLnJvdW5kKDI0IC0gc3VsZmF0ZUZyYWMgKiA2KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiKCR7ZmlsbFJ9LCAke2ZpbGxHfSwgJHtmaWxsQn0pYDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBkZWZsZWN0ZWRcbiAgICAgID8gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjgyKSdcbiAgICAgIDogYHJnYmEoMjQ1LCAxNTgsIDExLCAkeygwLjg1IC0gc3VsZmF0ZUZyYWMgKiAwLjM1KS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG5cbiAgICBmb3IgKGNvbnN0IHBvbHkgb2YgQ09OVElORU5UX1BPTFlHT05TKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBsZXQgdmlzaWJsZUNvdW50ID0gMDtcbiAgICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IFtsYXQsIGxvbl0gb2YgcG9seS5jb29yZHMpIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChsYXQsIGxvbiwgY3gsIGN5LCByKTtcbiAgICAgICAgaWYgKHAueiA+IC0wLjEyKSB7XG4gICAgICAgICAgdmlzaWJsZUNvdW50Kys7XG4gICAgICAgICAgaWYgKCFzdGFydGVkKSB7XG4gICAgICAgICAgICBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjdHgubGluZVRvKHAueCwgcC55KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh2aXNpYmxlQ291bnQgPj0gMykge1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaG9ja3dhdmVSaW5ncyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChDSElDWFVMVUJfTEFULCBDSElDWFVMVUJfTE9OLCBjeCwgY3ksIHIpO1xuICAgIGlmICghcC52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBmYWRlID0gTWF0aC5tYXgoMCwgMSAtIE1hdGgubWF4KDAsIHQgLSAyOCkgLyAyNyk7XG4gICAgY29uc3QgcmluZ0NvdW50ID0gMztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJpbmdDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9ICgodCAqIDAuMDg1ICsgaSAqIDAuMzMpICUgMSk7XG4gICAgICBjb25zdCByYWRpdXMgPSByICogKDAuMDQgKyBwcm9ncmVzcyAqIDEuMTUpO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHByb2dyZXNzKSAqIDAuODUgKiBmYWRlO1xuICAgICAgaWYgKGFscGhhIDw9IDAuMDIpIGNvbnRpbnVlO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpID09PSAwXG4gICAgICAgID8gYHJnYmEoMjU0LCAyNDAsIDEzOCwgJHthbHBoYS50b0ZpeGVkKDMpfSlgXG4gICAgICAgIDogYHJnYmEoMjQ1LCAxNTgsIDExLCAkeyhhbHBoYSAqIDAuODUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy4yIC0gcHJvZ3Jlc3MgKiAyLjA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBJbmNhbmRlc2NlbnQgZmxhc2ggYXQgVD0wLi4xMlxuICAgIGlmICh0IDwgMTUpIHtcbiAgICAgIGNvbnN0IGZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdCAvIDE1KSAqIDAuOTtcbiAgICAgIGNvbnN0IGZsYXNoUiA9IHIgKiAoMC4xICsgKHQgLyAxNSkgKiAwLjI1KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocC54LCBwLnksIDEsIHAueCwgcC55LCBmbGFzaFIpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyNTEsIDIzNSwgJHtmbGFzaEFscGhhLnRvRml4ZWQoMil9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40LCBgcmdiYSgyNTEsIDE5MSwgMzYsICR7KGZsYXNoQWxwaGEgKiAwLjcpLnRvRml4ZWQoMil9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBmbGFzaFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHN1bmFtaUZyb250cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChDSElDWFVMVUJfTEFULCBDSElDWFVMVUJfTE9OLCBjeCwgY3ksIHIpO1xuICAgIGlmICghcC52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBsb2NhbFQgPSAodCAtIDE0KSAvIDQ4O1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oTWF0aC5taW4oMSwgbG9jYWxUKSAqIE1hdGguUEkpICogMC42NTtcbiAgICBpZiAoYWxwaGEgPD0gMC4wMikgcmV0dXJuO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzgsIDZdKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgd2F2ZVIgPSByICogKDAuMTIgKyAoKGxvY2FsVCAqIDEuNCArIGkgKiAwLjM1KSAlIDAuODUpKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHsoYWxwaGEgKiAoMSAtIGkgKiAwLjMpKS50b0ZpeGVkKDIpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHdhdmVSLCAtTWF0aC5QSSAqIDAuNCwgTWF0aC5QSSAqIDAuOSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFamVjdGFBcmNzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvcmlnaW4gPSB0aGlzLnByb2plY3QoQ0hJQ1hVTFVCX0xBVCwgQ0hJQ1hVTFVCX0xPTiwgY3gsIGN5LCByKTtcbiAgICBpZiAoIW9yaWdpbi52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLnNpbihNYXRoLm1pbigxLCAodCAtIDEwKSAvIDQ4KSAqIE1hdGguUEkpO1xuICAgIGlmIChpbnRlbnNpdHkgPD0gMC4wMykgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCBhcmMgb2YgdGhpcy5lamVjdGFBcmNzKSB7XG4gICAgICBjb25zdCBkZXN0ID0gdGhpcy5wcm9qZWN0KGFyYy50YXJnZXRMYXQsIGFyYy50YXJnZXRMb24sIGN4LCBjeSwgcik7XG4gICAgICBpZiAoIWRlc3QudmlzaWJsZSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHByb2cgPSAoKHQgLSAxMCkgKiAwLjA0NSArIGFyYy5waGFzZU9mZnNldCkgJSAxO1xuICAgICAgY29uc3QgbWlkWCA9IChvcmlnaW4ueCArIGRlc3QueCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gKG9yaWdpbi55ICsgZGVzdC55KSAqIDAuNTtcbiAgICAgIGNvbnN0IGR4ID0gbWlkWCAtIGN4O1xuICAgICAgY29uc3QgZHkgPSBtaWRZIC0gY3k7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IGN0cmxYID0gbWlkWCArIChkeCAvIGxlbikgKiByICogYXJjLnBlYWtBbHQ7XG4gICAgICBjb25zdCBjdHJsWSA9IG1pZFkgKyAoZHkgLyBsZW4pICogciAqIGFyYy5wZWFrQWx0O1xuXG4gICAgICAvLyBTdWJ0bGUgZ2xvd2luZyBwYXJhYm9saWMgYXJjXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTEsIDE5MSwgMzYsICR7KGludGVuc2l0eSAqIDAuMjIpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ob3JpZ2luLngsIG9yaWdpbi55KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN0cmxYLCBjdHJsWSwgZGVzdC54LCBkZXN0LnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTdXBlcmhlYXRlZCByb2NrLXJhaW4gZmlyZWJhbGwgdHJhdmVsaW5nIGFsb25nIGFyY1xuICAgICAgY29uc3QgaW52ID0gMSAtIHByb2c7XG4gICAgICBjb25zdCBweCA9IGludiAqIGludiAqIG9yaWdpbi54ICsgMiAqIGludiAqIHByb2cgKiBjdHJsWCArIHByb2cgKiBwcm9nICogZGVzdC54O1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBvcmlnaW4ueSArIDIgKiBpbnYgKiBwcm9nICogY3RybFkgKyBwcm9nICogcHJvZyAqIGRlc3QueTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NCwgMjQwLCAxMzgsICR7KGludGVuc2l0eSAqIDAuOTUpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dpbGRmaXJlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZmlyZUFscGhhID0gTWF0aC5zaW4oTWF0aC5taW4oMSwgKHQgLSAyNikgLyA1MikgKiBNYXRoLlBJKSAqIDAuNzg7XG4gICAgY29uc3QgaG90c3BvdHM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgIFszNSwgLTk2XSwgWzQzLCAtMTA0XSwgWzI4LCAtMTAyXSwgWzQsIC02OF0sIFstMTIsIC01NV0sXG4gICAgICBbNDgsIDhdLCBbMjIsIDE4XSwgWzM4LCAxMDhdLCBbLTMyLCAxMzhdLFxuICAgIF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBob3RzcG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgW2xhdCwgbG9uXSA9IGhvdHNwb3RzW2ldO1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChsYXQsIGxvbiwgY3gsIGN5LCByKTtcbiAgICAgIGlmICghcC52aXNpYmxlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmNsb2NrICogNSArIGkgKiAxLjkpO1xuICAgICAgY29uc3QgcmFkID0gNyArIHB1bHNlICogODtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocC54LCBwLnksIDEsIHAueCwgcC55LCByYWQpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjUxLCAxNDYsIDYwLCAkeyhmaXJlQWxwaGEgKiBwdWxzZSkudG9GaXhlZCgyKX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMzksIDY4LCA2OCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcmFkLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1bGZhdGVGb2coXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBzdWxmYXRlRnJhYzogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICAvLyBHbG9iYWwgZGFya2VuaW5nIGhhemUgdmVpbFxuICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSg5LCA5LCAxMiwgJHsoc3VsZmF0ZUZyYWMgKiAwLjQyKS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIHIsIGN5IC0gciwgciAqIDIsIHIgKiAyKTtcblxuICAgIC8vIFN3aXJsaW5nIHRoaWNrIG9ic2lkaWFuL2NoYXJjb2FsIHN1bGZhdGUgc21va2UgY2xvdWQgcGFydGljbGVzXG4gICAgY29uc3QgdmlzaWJsZUNvdW50ID0gTWF0aC5mbG9vcih0aGlzLnNtb2tlUGFydGljbGVzLmxlbmd0aCAqIE1hdGgubWluKDEsIHN1bGZhdGVGcmFjICogMS4yKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2aXNpYmxlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNtb2tlUGFydGljbGVzW2ldO1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChzcC5sYXQsIHNwLmxvbiwgY3gsIGN5LCByKTtcbiAgICAgIGlmICghcC52aXNpYmxlKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcmFkID0gc3Auc2l6ZSAqICgwLjcyICsgc3VsZmF0ZUZyYWMgKiAwLjg1KSAqIChyIC8gMjQwKTtcbiAgICAgIGNvbnN0IGFscGhhID0gKDAuMjIgKyBzdWxmYXRlRnJhYyAqIDAuNCkgKiBNYXRoLm1pbigxLCBwLnogKyAwLjM1KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocC54LCBwLnksIHJhZCAqIDAuMSwgcC54LCBwLnksIHJhZCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxMiwgMTEsIDE1LCAke2FscGhhLnRvRml4ZWQoMyl9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoMzQsIDI4LCAyMiwgJHsoYWxwaGEgKiAwLjY1KS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyLCAxMSwgMTUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU3VidGxlIGdsb3dpbmcgc3VsZmF0ZS9hc2ggZmxlY2sgb24gZXZlcnkgMTB0aCBjbG91ZFxuICAgICAgaWYgKGkgJSAxMCA9PT0gMCAmJiBzdWxmYXRlRnJhYyA+IDAuMjUpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NSwgMTU4LCAxMSwgJHsoMC4yMiAqIHN1bGZhdGVGcmFjKS50b0ZpeGVkKDIpfSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54ICsgTWF0aC5zaW4odGhpcy5jbG9jayArIHNwLnNlZWQpICogNCwgcC55LCAxLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDcmF0ZXJNYXJrZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICB0OiBudW1iZXIsXG4gICAgZGVmbGVjdGVkOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KENISUNYVUxVQl9MQVQsIENISUNYVUxVQl9MT04sIGN4LCBjeSwgcik7XG4gICAgaWYgKCFwLnZpc2libGUpIHJldHVybjtcblxuICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmNsb2NrICogNCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gZGVmbGVjdGVkID8gJyMzOGJkZjgnIDogJyNmYmJmMjQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocC54LCBwLnksIDcgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBkZWZsZWN0ZWQgPyAnIzM4YmRmOCcgOiB0ID4gMC41ID8gJyNmZWYwOGEnIDogJyNmNTllMGInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHAueCwgcC55LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gTGFiZWxcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRlZmxlY3RlZCA/ICcjYmFlNmZkJyA6ICcjZmNkMzRkJztcbiAgICBjdHguZmlsbFRleHQoZGVmbGVjdGVkID8gJ1lVQ0FUQU4gW1NBRkVdJyA6ICdDSElDWFVMVUInLCBwLnggKyAxMSwgcC55ICsgNCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBc3Rlcm9pZFRyYWplY3RvcnkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICB0OiBudW1iZXIsXG4gICAgZGVmbGVjdGVkOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBpZiAoZGVmbGVjdGVkKSB7XG4gICAgICAvLyBEcmF3IGJyaWdodCBjeWFuLWdvbGQgZGVmbGVjdGVkIG1pc3MgdHJhamVjdG9yeSBzdHJlYWtpbmcgc2FmZWx5IHBhc3QgdGhlIG5vcnRoZXJuIGxpbWJcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGN4IC0gciAqIDEuMzU7XG4gICAgICBjb25zdCBzdGFydFkgPSBjeSAtIHIgKiAwLjk1O1xuICAgICAgY29uc3QgZW5kWCA9IGN4ICsgciAqIDEuMjU7XG4gICAgICBjb25zdCBlbmRZID0gY3kgLSByICogMS4wNTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNzIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHN0YXJ0WCwgc3RhcnRZKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSAtIHIgKiAxLjIyLCBlbmRYLCBlbmRZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY29uc3QgcHJvZyA9ICh0aGlzLmNsb2NrICogMC4yOCkgJSAxO1xuICAgICAgY29uc3QgaW52ID0gMSAtIHByb2c7XG4gICAgICBjb25zdCBieCA9IGludiAqIGludiAqIHN0YXJ0WCArIDIgKiBpbnYgKiBwcm9nICogY3ggKyBwcm9nICogcHJvZyAqIGVuZFg7XG4gICAgICBjb25zdCBieSA9IGludiAqIGludiAqIHN0YXJ0WSArIDIgKiBpbnYgKiBwcm9nICogKGN5IC0gciAqIDEuMjIpICsgcHJvZyAqIHByb2cgKiBlbmRZO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYmFlNmZkJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoYngsIGJ5LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJbmNvbWluZyBzdHJlYWsgcmlnaHQgYXQgVD0wLi41XG4gICAgaWYgKHQgPD0gNikge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChDSElDWFVMVUJfTEFULCBDSElDWFVMVUJfTE9OLCBjeCwgY3ksIHIpO1xuICAgICAgaWYgKCFwLnZpc2libGUpIHJldHVybjtcbiAgICAgIGNvbnN0IGZyYWMgPSBNYXRoLm1pbigxLCB0IC8gNCk7XG4gICAgICBjb25zdCBzdGFydFggPSBwLnggLSByICogMC42NTtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHAueSAtIHIgKiAwLjU1O1xuICAgICAgY29uc3QgY3VyWCA9IHN0YXJ0WCArIChwLnggLSBzdGFydFgpICogZnJhYztcbiAgICAgIGNvbnN0IGN1clkgPSBzdGFydFkgKyAocC55IC0gc3RhcnRZKSAqIGZyYWM7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc3RhcnRYLCBzdGFydFksIGN1clgsIGN1clkpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU0LCAyNDAsIDEzOCwgMC45NSknKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgY3R4LmxpbmVUbyhjdXJYLCBjdXJZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGb3NzaWxNYXJrZXJzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnByb2plY3RlZEZvc3NpbHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHNpdGUgb2YgRk9TU0lMX1NJVEVTKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KHNpdGUubGF0LCBzaXRlLmxvbiwgY3gsIGN5LCByKTtcbiAgICAgIGlmICghcC52aXNpYmxlIHx8IHAueiA8IDAuMDgpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHQgPj0gc2l0ZS51bmxvY2tUIHx8IHRoaXMuc2ltLmRpc2NvdmVyZWRGb3NzaWxzLmhhcyhzaXRlLmlkKTtcbiAgICAgIHRoaXMucHJvamVjdGVkRm9zc2lscy5wdXNoKHsgaWQ6IHNpdGUuaWQsIHg6IHAueCwgeTogcC55LCB1bmxvY2tlZCB9KTtcbiAgICAgIGlmICghdW5sb2NrZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkaXNjb3ZlcmVkID0gdGhpcy5zaW0uZGlzY292ZXJlZEZvc3NpbHMuaGFzKHNpdGUuaWQpO1xuICAgICAgY29uc3QgcHVsc2UgPSBkaXNjb3ZlcmVkID8gMSA6IDEgKyAwLjIyICogTWF0aC5zaW4odGhpcy5jbG9jayAqIDQuNSArIHNpdGUubGF0KTtcbiAgICAgIGNvbnN0IHN6ID0gNi41ICogcHVsc2U7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHAueCwgcC55KTtcbiAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAvIDQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGRpc2NvdmVyZWQgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzA5MDkwYic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmZpbGxSZWN0KC1zeiAvIDIsIC1zeiAvIDIsIHN6LCBzeik7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgtc3ogLyAyLCAtc3ogLyAyLCBzeiwgc3opO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgaWYgKCFkaXNjb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC40NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCAxMSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7XG4gIENsYWRlQ29uZmlnLFxuICBEZWZlbnNlUHJvamVjdCxcbiAgSW5zaWdodENhcmQsXG4gIFBoYXNlSW5mbyxcbiAgVHJhaXRDb25maWcsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBIQVNFUzogUGhhc2VJbmZvW10gPSBbXG4gIHtcbiAgICBpZDogJ21pbnV0ZXMnLFxuICAgIGtpY2tlcjogJ1BIQVNFIEkgXHUwMEI3IFQrMG0gVE8gVCs2MG0nLFxuICAgIG5hbWU6ICdJbXBhY3QgJiBTaG9ja3dhdmUnLFxuICAgIGRlc2NyaXB0aW9uOiAnMTAga20gYm9saWRlIHN0cmlrZXMgc2hhbGxvdyBZdWNhdGFuIHNlYXMgYXQgMjAga20vcywgYmxhc3RpbmcgYW4gTTExKyBzZWlzbWljIHJpbmcgYW5kIHN1cGVyc29uaWMgYWlyYmxhc3QuJyxcbiAgICBzdGFydFQ6IDAsXG4gICAgZW5kVDogMjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hvdXJzJyxcbiAgICBraWNrZXI6ICdQSEFTRSBJSSBcdTAwQjcgVCsxaCBUTyBUKzI0aCcsXG4gICAgbmFtZTogJ01lZ2EtVHN1bmFtaSAmIEVqZWN0YSBSYWluJyxcbiAgICBkZXNjcmlwdGlvbjogJzEwMCBtIHRzdW5hbWkgZnJvbnRzIHJhY2UgYWNyb3NzIGJhc2lucyB3aGlsZSBiYWxsaXN0aWMgcm9jay1yYWluIHJlLWVudGVycyB0aGUgYXRtb3NwaGVyZSwgYmFraW5nIHRoZSBzdXJmYWNlLicsXG4gICAgc3RhcnRUOiAyNSxcbiAgICBlbmRUOiA1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9udGhzJyxcbiAgICBraWNrZXI6ICdQSEFTRSBJSUkgXHUwMEI3IFQrMW1vIFRPIFQrMTJtbycsXG4gICAgbmFtZTogJ1dpbGRmaXJlcyAmIERhcmtuZXNzJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbnRpbmVudGFsIGZpcmVzdG9ybXMgYW5kIHZhcG9yaXplZCBneXBzdW0gc3VsZmF0ZXMgc2hyb3VkIHRoZSBzdHJhdG9zcGhlcmUsIHBsdW5naW5nIEVhcnRoIGludG8gdHdpbGlnaHQuJyxcbiAgICBzdGFydFQ6IDUwLFxuICAgIGVuZFQ6IDc1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd5ZWFycycsXG4gICAga2lja2VyOiAnUEhBU0UgSVYgXHUwMEI3IFQrMXlyIFRPIFQrMTB5cicsXG4gICAgbmFtZTogJ1N1bGZhdGUgSW1wYWN0IFdpbnRlcicsXG4gICAgZGVzY3JpcHRpb246ICdQaG90b3N5bnRoZXNpcyBjb2xsYXBzZXMgZm9yIHllYXJzLiBTdXJmYWNlIHRlbXBlcmF0dXJlcyBwbHVuZ2UgYmVsb3cgZnJlZXppbmcsIHRlc3RpbmcgZXZlcnkgc3Vydml2b3IgdHJhaXQuJyxcbiAgICBzdGFydFQ6IDc1LFxuICAgIGVuZFQ6IDEwMCxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDTEFERVM6IENsYWRlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ25vbl9hdmlhbl9kaW5vcycsXG4gICAgbmFtZTogJ05vbi1BdmlhbiBEaW5vc2F1cnMnLFxuICAgIHNob3J0TmFtZTogJ05vbi1BdmlhbiBEaW5vcycsXG4gICAgY29sb3I6ICcjZWY0NDQ0JyxcbiAgICByb2xlOiAnTGFyZ2UgdGVycmVzdHJpYWwgbWVnYWZhdW5hIFx1MDBCNyBIaWdoIGNhbG9yaWMgZGVtYW5kJyxcbiAgICB0cmFpdEFmZmluaXRpZXM6IHsgc21hbGxfc2l6ZTogMC4yNSwgYnVycm93aW5nOiAwLjE1LCBzZWVkX2VhdGluZzogMC4xMiB9LFxuICAgIGhlYXRTZW5zaXRpdml0eTogMS4yNSxcbiAgICBkYXJrbmVzc1NlbnNpdGl2aXR5OiAxLjQ1LFxuICAgIHN1bGZhdGVTZW5zaXRpdml0eTogMS4yLFxuICB9LFxuICB7XG4gICAgaWQ6ICdidXJyb3dpbmdfbWFtbWFscycsXG4gICAgbmFtZTogJ0J1cnJvd2luZyBNYW1tYWxzJyxcbiAgICBzaG9ydE5hbWU6ICdNYW1tYWxzJyxcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIHJvbGU6ICdTbWFsbCBzdWJ0ZXJyYW5lYW4gb21uaXZvcmVzIFx1MDBCNyBUaGVybWFsIHNoZWx0ZXInLFxuICAgIHRyYWl0QWZmaW5pdGllczogeyBzbWFsbF9zaXplOiAwLjksIGJ1cnJvd2luZzogMS4wLCBzZWVkX2VhdGluZzogMC43LCBkb3JtYW50X3Nwb3JlczogMC40NSB9LFxuICAgIGhlYXRTZW5zaXRpdml0eTogMC40MixcbiAgICBkYXJrbmVzc1NlbnNpdGl2aXR5OiAwLjQ4LFxuICAgIHN1bGZhdGVTZW5zaXRpdml0eTogMC40NSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXZpYW5fdGhlcm9wb2RzJyxcbiAgICBuYW1lOiAnQXZpYW4gVGhlcm9wb2RzJyxcbiAgICBzaG9ydE5hbWU6ICdFYXJseSBCaXJkcycsXG4gICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICByb2xlOiAnVG9vdGhsZXNzIGJlYWtlZCBmbGllcnMgXHUwMEI3IEdyYW5pdm9yZXMnLFxuICAgIHRyYWl0QWZmaW5pdGllczogeyBzbWFsbF9zaXplOiAwLjc1LCBhdmlhbl9mbGlnaHQ6IDEuMCwgc2VlZF9lYXRpbmc6IDAuOTUgfSxcbiAgICBoZWF0U2Vuc2l0aXZpdHk6IDAuNTgsXG4gICAgZGFya25lc3NTZW5zaXRpdml0eTogMC41MixcbiAgICBzdWxmYXRlU2Vuc2l0aXZpdHk6IDAuNTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcmluZV9yZXB0aWxlcycsXG4gICAgbmFtZTogJ01hcmluZSBSZXB0aWxlcycsXG4gICAgc2hvcnROYW1lOiAnTWFyaW5lIFJlcHRpbGVzJyxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIHJvbGU6ICdNb3Nhc2F1cnMgJiBwbGVzaW9zYXVycyBcdTAwQjcgUGxhbmt0b24tZGVwZW5kZW50JyxcbiAgICB0cmFpdEFmZmluaXRpZXM6IHsgc21hbGxfc2l6ZTogMC4yLCBkb3JtYW50X3Nwb3JlczogMC4yNSB9LFxuICAgIGhlYXRTZW5zaXRpdml0eTogMC42NSxcbiAgICBkYXJrbmVzc1NlbnNpdGl2aXR5OiAxLjM1LFxuICAgIHN1bGZhdGVTZW5zaXRpdml0eTogMS40LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmZXJuc19zZWVkX3BsYW50cycsXG4gICAgbmFtZTogJ0Zlcm5zICYgU2VlZCBQbGFudHMnLFxuICAgIHNob3J0TmFtZTogJ0Zsb3JhIC8gRmVybnMnLFxuICAgIGNvbG9yOiAnI2EzZTYzNScsXG4gICAgcm9sZTogJ1ByaW1hcnkgcHJvZHVjZXJzIFx1MDBCNyBTcG9yZXMgJiBkb3JtYW50IHNlZWRzJyxcbiAgICB0cmFpdEFmZmluaXRpZXM6IHsgZG9ybWFudF9zcG9yZXM6IDEuMCwgc2VlZF9lYXRpbmc6IDAuMzUsIGJ1cnJvd2luZzogMC4zIH0sXG4gICAgaGVhdFNlbnNpdGl2aXR5OiAwLjg1LFxuICAgIGRhcmtuZXNzU2Vuc2l0aXZpdHk6IDEuMDUsXG4gICAgc3VsZmF0ZVNlbnNpdGl2aXR5OiAwLjcyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSQUlUUzogVHJhaXRDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnc21hbGxfc2l6ZScsXG4gICAgbmFtZTogJ1NtYWxsIEJvZHkgU2l6ZScsXG4gICAgZGVzY3JpcHRpb246ICdEcmFzdGljYWxseSBjdXRzIG1ldGFib2xpYyBkZW1hbmQgZHVyaW5nIG11bHRpLXllYXIgZmFtaW5lLicsXG4gICAgY29zdDogMTUsXG4gICAgbWl0aWdhdGVzOiAnRmFtaW5lICYgQXBleCBTdGFydmF0aW9uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVycm93aW5nJyxcbiAgICBuYW1lOiAnQnVycm93aW5nIFNoZWx0ZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnU3VidGVycmFuZWFuIGRlbnMgaW5zdWxhdGUgYWdhaW5zdCBpbmZyYXJlZCByb2NrLXJhaW4gaGVhdC4nLFxuICAgIGNvc3Q6IDE1LFxuICAgIG1pdGlnYXRlczogJ1RoZXJtYWwgUHVsc2UgRmlyZXN0b3JtJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2VlZF9lYXRpbmcnLFxuICAgIG5hbWU6ICdTZWVkICYgRGV0cml0dXMgRGlldCcsXG4gICAgZGVzY3JpcHRpb246ICdGZWVkcyBvbiBidXJpZWQgc2VlZHMgYW5kIGRlY2F5IGFmdGVyIGxpdmUgZm9saWFnZSBkaWVzLicsXG4gICAgY29zdDogMjAsXG4gICAgbWl0aWdhdGVzOiAnQ2Fub3B5IENvbGxhcHNlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXZpYW5fZmxpZ2h0JyxcbiAgICBuYW1lOiAnQXZpYW4gRmxpZ2h0IE1vYmlsaXR5JyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvbmctcmFuZ2UgZmxpZ2h0IGVzY2FwZXMgd2lsZGZpcmUgZnJvbnRzIGFuZCB0c3VuYW1pIHpvbmVzLicsXG4gICAgY29zdDogMjAsXG4gICAgbWl0aWdhdGVzOiAnUmVnaW9uYWwgRmlyZXN0b3JtcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Rvcm1hbnRfc3BvcmVzJyxcbiAgICBuYW1lOiAnRG9ybWFudCBTcG9yZXMgJiBUb3Jwb3InLFxuICAgIGRlc2NyaXB0aW9uOiAnU3VzcGVuZHMgZ3Jvd3RoIG9yIG1ldGFib2xpc20gYWNyb3NzIHRoZSBkYXJrZXN0IHN1bGZhdGUgeWVhcnMuJyxcbiAgICBjb3N0OiAyNSxcbiAgICBtaXRpZ2F0ZXM6ICdQaG90b3N5bnRoZXNpcyBDb2xsYXBzZScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgSU5TSUdIVF9ERUNLOiBJbnNpZ2h0Q2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICdzdWJ0ZXJyYW5lYW5fYnVmZmVyJyxcbiAgICB0aXRsZTogJ1N1YnRlcnJhbmVhbiBUaGVybWFsIEJ1ZmZlcmluZycsXG4gICAgZGVzY3JpcHRpb246ICdKdXN0IDE1IGNtIG9mIG1vaXN0IHNvaWwgYmxvY2tzIDk5JSBvZiB0aGUgcmUtZW50cnkgaW5mcmFyZWQgaGVhdCBwdWxzZS4nLFxuICAgIGVmZmVjdFRleHQ6ICcrMTQlIE1hbW1hbHMsICs4JSBGbG9yYSBcdTAwQjcgQmx1bnRzIEZpcmVzdG9ybSBkb21pbm8nLFxuICAgIGNvc3Q6IDIwLFxuICAgIGNsYWRlQm9vc3Q6IHsgYnVycm93aW5nX21hbW1hbHM6IDE0LCBmZXJuc19zZWVkX3BsYW50czogOCB9LFxuICAgIGRvbWlub1NoaWVsZDogJ3RoZXJtYWxfZmlyZXN0b3JtJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZG9ybWFudF9zZWVkX2JhbmtzJyxcbiAgICB0aXRsZTogJ0Rvcm1hbnQgU2VlZCBCYW5rcycsXG4gICAgZGVzY3JpcHRpb246ICdCdXJpZWQgQ3JldGFjZW91cyBzZWVkcyByZW1haW4gdmlhYmxlIGluIGRhcmssIGZyb3plbiBzb2lscyBmb3IgZGVjYWRlcy4nLFxuICAgIGVmZmVjdFRleHQ6ICcrMTYlIEVhcmx5IEJpcmRzLCArMTIlIEZsb3JhIFx1MDBCNyBCbHVudHMgQ2Fub3B5IENvbGxhcHNlJyxcbiAgICBjb3N0OiAyNSxcbiAgICBjbGFkZUJvb3N0OiB7IGF2aWFuX3RoZXJvcG9kczogMTYsIGZlcm5zX3NlZWRfcGxhbnRzOiAxMiB9LFxuICAgIGRvbWlub1NoaWVsZDogJ2Nhbm9weV9jb2xsYXBzZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZXBfb2NlYW5fcmVmdWdlJyxcbiAgICB0aXRsZTogJ0RlZXAtT2NlYW4gVGhlcm1hbCBSZWZ1Z2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnQmVudGhpYyBkZXRyaXR1cyBjaGFpbnMgYnVmZmVyIGRlZXBlciBtYXJpbmUgbmljaGVzIGZyb20gYWNpZGlmeWluZyBzdXJmYWNlIHdhdGVycy4nLFxuICAgIGVmZmVjdFRleHQ6ICcrMTglIE1hcmluZSBSZXB0aWxlcyBcdTAwQjcgQmx1bnRzIEFjaWRpZmljYXRpb24gZG9taW5vJyxcbiAgICBjb3N0OiAyNSxcbiAgICBjbGFkZUJvb3N0OiB7IG1hcmluZV9yZXB0aWxlczogMTggfSxcbiAgICBkb21pbm9TaGllbGQ6ICdhY2lkX3JhaW4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmZXJuX3Nwb3JlX3NwaWtlJyxcbiAgICB0aXRsZTogJ1Bpb25lZXIgRmVybiBTcG9yZSBTcGlrZScsXG4gICAgZGVzY3JpcHRpb246ICdTaGFkZS10b2xlcmFudCBmZXJucyByYXBpZGx5IHJlY29sb25pemUgY2hhcnJlZCBsYW5kc2NhcGVzIHVuZGVyIGRpbSBhbWJlciBza2llcy4nLFxuICAgIGVmZmVjdFRleHQ6ICcrMjAlIEZsb3JhLCArNiUgU3VubGlnaHQgcmVjb3ZlcnknLFxuICAgIGNvc3Q6IDIwLFxuICAgIHN1bmxpZ2h0Qm9udXM6IDYsXG4gICAgY2xhZGVCb29zdDogeyBmZXJuc19zZWVkX3BsYW50czogMjAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnJlc2h3YXRlcl9kZXRyaXR1cycsXG4gICAgdGl0bGU6ICdGcmVzaHdhdGVyIERldHJpdHVzIFdlYicsXG4gICAgZGVzY3JpcHRpb246ICdSaXZlcmJlZHMgZmVkIGJ5IGRlYWQgb3JnYW5pYyBtYXR0ZXIgb3V0bGFzdCBzdW5saXQgbWFyaW5lIGZvb2Qgd2Vicy4nLFxuICAgIGVmZmVjdFRleHQ6ICcrMTIlIE1hbW1hbHMsICsxMCUgRWFybHkgQmlyZHMsICs4JSBEaW5vcycsXG4gICAgY29zdDogMjUsXG4gICAgY2xhZGVCb29zdDogeyBidXJyb3dpbmdfbWFtbWFsczogMTIsIGF2aWFuX3RoZXJvcG9kczogMTAsIG5vbl9hdmlhbl9kaW5vczogOCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0d2lsaWdodF9wb2NrZXQnLFxuICAgIHRpdGxlOiAnSGlnaC1MYXRpdHVkZSBUd2lsaWdodCBQb2NrZXQnLFxuICAgIGRlc2NyaXB0aW9uOiAnUG9sYXIgZWNvc3lzdGVtcyBhbHJlYWR5IGFkYXB0ZWQgdG8gbW9udGhzIG9mIHdpbnRlciBkYXJrbmVzcyBlbmR1cmUgYmV0dGVyLicsXG4gICAgZWZmZWN0VGV4dDogJysxMCUgTm9uLUF2aWFuIERpbm9zLCArOCUgTWFyaW5lIFJlcHRpbGVzJyxcbiAgICBjb3N0OiAzMCxcbiAgICBjbGFkZUJvb3N0OiB7IG5vbl9hdmlhbl9kaW5vczogMTAsIG1hcmluZV9yZXB0aWxlczogOCB9LFxuICAgIGRvbWlub1NoaWVsZDogJ2FwZXhfc3RhcnZhdGlvbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Flcm9zb2xfY29hZ3VsYXRpb24nLFxuICAgIHRpdGxlOiAnU3RyYXRvc3BoZXJpYyBBZXJvc29sIENvYWd1bGF0aW9uJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xhcmdlciBzdWxmYXRlIGRyb3BsZXRzIGNvYWxlc2NlIGZhc3RlciBhbmQgcmFpbiBvdXQgZWFybGllciB0aGFuIG1vZGVsZWQuJyxcbiAgICBlZmZlY3RUZXh0OiAnLTE4JSBTdWxmYXRlIGhhemUsICsxMCUgU3VubGlnaHQnLFxuICAgIGNvc3Q6IDM1LFxuICAgIHN1bGZhdGVSZWR1Y3Rpb246IDE4LFxuICAgIHN1bmxpZ2h0Qm9udXM6IDEwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiZWFrZWRfZ3Jhbml2b3JlJyxcbiAgICB0aXRsZTogJ1Rvb3RobGVzcyBCZWFrIEdyYW5pdm9yeScsXG4gICAgZGVzY3JpcHRpb246ICdTcGVjaWFsaXplZCBiZWFrcyBjcmFjayBoYXJkIHNlZWRzIGxlZnQgaW50YWN0IGluIGFzaC1jb3ZlcmVkIHNvaWwuJyxcbiAgICBlZmZlY3RUZXh0OiAnKzE4JSBBdmlhbiBUaGVyb3BvZHMgXHUwMEI3ICs2JSBNYW1tYWxzJyxcbiAgICBjb3N0OiAyMCxcbiAgICBjbGFkZUJvb3N0OiB7IGF2aWFuX3RoZXJvcG9kczogMTgsIGJ1cnJvd2luZ19tYW1tYWxzOiA2IH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVGRU5TRV9QUk9KRUNUUzogRGVmZW5zZVByb2plY3RbXSA9IFtcbiAge1xuICAgIGlkOiAna2luZXRpY19pbXBhY3RvcicsXG4gICAgbmFtZTogJ0tpbmV0aWMgSW1wYWN0b3IgU3dhcm0nLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaC12ZWxvY2l0eSBhdXRvbm9tb3VzIGludGVyY2VwdG9ycyBzdHJpa2UgdGhlIGJvbGlkZSAxOCBtb250aHMgb3V0LCBzaGlmdGluZyBpdHMgZ3JvdW5kIHRyYWNrIG9mZiB0aGUgWXVjYXRhbiBzdWxmYXRlIHNoZWxmLicsXG4gICAgY29zdDogMzUsXG4gICAgZGVmbGVjdGlvbkdhaW46IDM4LFxuICAgIHN1bGZhdGVDdXQ6IDMyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmF2aXR5X3RyYWN0b3InLFxuICAgIG5hbWU6ICdHcmF2aXR5IFRyYWN0b3IgRmxlZXQnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RhdGlvbi1rZWVwaW5nIHNwYWNlY3JhZnQgZXhlcnQgc3RlYWR5IGdyYXZpdGF0aW9uYWwgdHVnLCByZWR1Y2luZyBlbnRyeSBhbmdsZSBhbmQgYXRtb3NwaGVyaWMgZHVzdCB5aWVsZC4nLFxuICAgIGNvc3Q6IDQwLFxuICAgIGRlZmxlY3Rpb25HYWluOiAzNixcbiAgICBzdWxmYXRlQ3V0OiAzNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGFzZXJfYWJsYXRpb24nLFxuICAgIG5hbWU6ICdTb2xhci1QdW1wZWQgTGFzZXIgQWJsYXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnT3JiaXRhbCBtaXJyb3IgYXJyYXlzIHZhcG9yaXplIHN1cmZhY2Ugcm9jayBpbnRvIGEgY29udGludW91cyB0aHJ1c3QgamV0LCBzdGVlcmluZyB0aGUgMTAga20gYXN0ZXJvaWQgY2xlYXIgb2YgRWFydGguJyxcbiAgICBjb3N0OiA1MCxcbiAgICBkZWZsZWN0aW9uR2FpbjogNDUsXG4gICAgc3VsZmF0ZUN1dDogNDAsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDTEFERVMsXG4gIERFRkVOU0VfUFJPSkVDVFMsXG4gIElOU0lHSFRfREVDSyxcbiAgUEhBU0VTLFxuICBUUkFJVFMsXG59IGZyb20gJy4uL2RhdGEvc2ltdWxhdGlvbkRhdGEnO1xuaW1wb3J0IHsgRk9TU0lMX1NJVEVTIH0gZnJvbSAnLi4vZGF0YS93b3JsZEdlbyc7XG5pbXBvcnQgdHlwZSB7XG4gIENsYWRlSWQsXG4gIENsYWRlU3RhdGUsXG4gIERvbWlub0V2ZW50LFxuICBHbG9iYWxNZXRyaWNzLFxuICBJbnNpZ2h0Q2FyZCxcbiAgUGhhc2VJZCxcbiAgUGhhc2VJbmZvLFxuICBTY3JlZW5TdGF0ZSxcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlOiAoKSA9PiB2b2lkO1xuICBwaGFzZUNoYW5nZTogKHBoYXNlOiBQaGFzZUluZm8pID0+IHZvaWQ7XG4gIGRvbWlub1RyaWdnZXJlZDogKGRvbWlubzogRG9taW5vRXZlbnQpID0+IHZvaWQ7XG4gIGZvc3NpbERpc2NvdmVyZWQ6IChzaXRlSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgY29tcGxldGVkOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ2hpY3h1bHViU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgLyoqIFRpbWVsaW5lIHByb2dyZXNzIDAuLjEwMCAqL1xuICB0aW1lbGluZSA9IDA7XG4gIHBhdXNlZCA9IHRydWU7XG4gIHNwZWVkID0gMTtcbiAgcnAgPSA0NTtcblxuICBhY3RpdmVUcmFpdHMgPSBuZXcgU2V0PFRyYWl0SWQ+KFsnYnVycm93aW5nJ10pO1xuICBkaXNjb3ZlcmVkRm9zc2lscyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwbGF5ZWRJbnNpZ2h0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBmdW5kZWREZWZlbnNlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBzaGllbGRlZERvbWlub2VzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgLyoqIEN1cnJlbnQgMy1jYXJkIEluc2lnaHQgaGFuZCAqL1xuICBoYW5kOiBJbnNpZ2h0Q2FyZFtdID0gW107XG5cbiAgLyoqIENsYWRlIHN1cnZpdmFsIHN0YXRlcyAqL1xuICBjbGFkZXM6IFJlY29yZDxDbGFkZUlkLCBDbGFkZVN0YXRlPiA9IHRoaXMuY3JlYXRlSW5pdGlhbENsYWRlcygpO1xuXG4gIC8qKiBBY3RpdmUgYm9udXNlcyBmcm9tIEluc2lnaHQgQ2FyZHMgKi9cbiAgcHJpdmF0ZSBpbnNpZ2h0U3VubGlnaHRCb251cyA9IDA7XG4gIHByaXZhdGUgaW5zaWdodFN1bGZhdGVDdXQgPSAwO1xuICBwcml2YXRlIGluc2lnaHRDbGFkZUJvb3N0OiBQYXJ0aWFsPFJlY29yZDxDbGFkZUlkLCBudW1iZXI+PiA9IHt9O1xuXG4gIC8qKiBQbGFuZXRhcnkgZGVmZW5zZSB0b3RhbHMgKi9cbiAgZGVmbGVjdGlvblBjdCA9IDA7XG4gIHByaXZhdGUgZGVmZW5zZVN1bGZhdGVDdXQgPSAwO1xuXG4gIC8qKiBUcmlnZ2VyZWQgRXh0aW5jdGlvbiBEb21pbm9lcyAqL1xuICBkb21pbm9lczogRG9taW5vRXZlbnRbXSA9IFtdO1xuICBwcml2YXRlIHRyaWdnZXJlZERvbWlub0lkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIC8qKiBSZWFsLXRpbWUgcGh5c2ljYWwgbWV0cmljcyAqL1xuICBtZXRyaWNzOiBHbG9iYWxNZXRyaWNzID0ge1xuICAgIHN1cmZhY2VUZW1wQzogMjEuMCxcbiAgICBtaW5UZW1wQzogMjEuMCxcbiAgICBzdW5saWdodFBjdDogMTAwLFxuICAgIHN1bGZhdGVJbmRleDogMCxcbiAgICBiaW9kaXZlcnNpdHlQY3Q6IDEwMCxcbiAgfTtcblxuICBwcml2YXRlIGxhc3RQaGFzZUlkOiBQaGFzZUlkID0gJ21pbnV0ZXMnO1xuICBwcml2YXRlIHJwQWNjdW11bGF0b3IgPSAwO1xuICBwcml2YXRlIGhhc1JlcG9ydGVkQ29tcGxldGlvbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5kZWFsRnJlc2hIYW5kKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxDbGFkZXMoKTogUmVjb3JkPENsYWRlSWQsIENsYWRlU3RhdGU+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8Q2xhZGVJZCwgQ2xhZGVTdGF0ZT47XG4gICAgZm9yIChjb25zdCBjIG9mIENMQURFUykge1xuICAgICAgb3V0W2MuaWRdID0geyBpZDogYy5pZCwgcG9wdWxhdGlvbjogMTAwLCBleHRpbmN0OiBmYWxzZSB9O1xuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gIH1cblxuICByZXN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGltZWxpbmUgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zcGVlZCA9IDE7XG4gICAgdGhpcy5ycCA9IDQ1O1xuICAgIHRoaXMuYWN0aXZlVHJhaXRzID0gbmV3IFNldDxUcmFpdElkPihbJ2J1cnJvd2luZyddKTtcbiAgICB0aGlzLmRpc2NvdmVyZWRGb3NzaWxzLmNsZWFyKCk7XG4gICAgdGhpcy5wbGF5ZWRJbnNpZ2h0cy5jbGVhcigpO1xuICAgIHRoaXMuZnVuZGVkRGVmZW5zZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNoaWVsZGVkRG9taW5vZXMuY2xlYXIoKTtcbiAgICB0aGlzLmluc2lnaHRTdW5saWdodEJvbnVzID0gMDtcbiAgICB0aGlzLmluc2lnaHRTdWxmYXRlQ3V0ID0gMDtcbiAgICB0aGlzLmluc2lnaHRDbGFkZUJvb3N0ID0ge307XG4gICAgdGhpcy5kZWZsZWN0aW9uUGN0ID0gMDtcbiAgICB0aGlzLmRlZmVuc2VTdWxmYXRlQ3V0ID0gMDtcbiAgICB0aGlzLmRvbWlub2VzID0gW107XG4gICAgdGhpcy50cmlnZ2VyZWREb21pbm9JZHMuY2xlYXIoKTtcbiAgICB0aGlzLmNsYWRlcyA9IHRoaXMuY3JlYXRlSW5pdGlhbENsYWRlcygpO1xuICAgIHRoaXMubWV0cmljcy5taW5UZW1wQyA9IDIxLjA7XG4gICAgdGhpcy5sYXN0UGhhc2VJZCA9ICdtaW51dGVzJztcbiAgICB0aGlzLnJwQWNjdW11bGF0b3IgPSAwO1xuICAgIHRoaXMuaGFzUmVwb3J0ZWRDb21wbGV0aW9uID0gZmFsc2U7XG4gICAgdGhpcy5kZWFsRnJlc2hIYW5kKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHNldFNwZWVkKHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSBNYXRoLm1heCgxLCBNYXRoLm1pbig0LCBzKSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICB9XG5cbiAgZ2V0UGhhc2VJbmZvKHQgPSB0aGlzLnRpbWVsaW5lKTogUGhhc2VJbmZvIHtcbiAgICBpZiAodCA8IDI1KSByZXR1cm4gUEhBU0VTWzBdO1xuICAgIGlmICh0IDwgNTApIHJldHVybiBQSEFTRVNbMV07XG4gICAgaWYgKHQgPCA3NSkgcmV0dXJuIFBIQVNFU1syXTtcbiAgICByZXR1cm4gUEhBU0VTWzNdO1xuICB9XG5cbiAgZm9ybWF0VGltZWxpbmUodCA9IHRoaXMudGltZWxpbmUpOiBzdHJpbmcge1xuICAgIGlmICh0IDwgMjUpIHtcbiAgICAgIGNvbnN0IG1pbnMgPSAodCAvIDI1KSAqIDYwO1xuICAgICAgY29uc3QgbSA9IE1hdGguZmxvb3IobWlucyk7XG4gICAgICBjb25zdCBzID0gTWF0aC5mbG9vcigobWlucyAtIG0pICogNjApO1xuICAgICAgcmV0dXJuIGBUKyR7U3RyaW5nKG0pLnBhZFN0YXJ0KDIsICcwJyl9bSAke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfXNgO1xuICAgIH1cbiAgICBpZiAodCA8IDUwKSB7XG4gICAgICBjb25zdCBocnMgPSAxICsgKCh0IC0gMjUpIC8gMjUpICogMjM7XG4gICAgICBjb25zdCBoID0gTWF0aC5mbG9vcihocnMpO1xuICAgICAgY29uc3QgbSA9IE1hdGguZmxvb3IoKGhycyAtIGgpICogNjApO1xuICAgICAgcmV0dXJuIGBUKyR7U3RyaW5nKGgpLnBhZFN0YXJ0KDIsICcwJyl9aCAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfW1gO1xuICAgIH1cbiAgICBpZiAodCA8IDc1KSB7XG4gICAgICBjb25zdCBtb3MgPSAxICsgKCh0IC0gNTApIC8gMjUpICogMTE7XG4gICAgICByZXR1cm4gYFQrJHttb3MudG9GaXhlZCgxKX0gTU9OVEhTYDtcbiAgICB9XG4gICAgY29uc3QgeXJzID0gMSArICgodCAtIDc1KSAvIDI1KSAqIDk7XG4gICAgcmV0dXJuIGBUKyR7eXJzLnRvRml4ZWQoMSl9IFlFQVJTYDtcbiAgfVxuXG4gIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWNvbmRzKSk7XG4gICAgLy8gRnVsbCAwLi4xMDAgdGltZWxpbmUgdGFrZXMgfjY4IHNlY29uZHMgYXQgMXggc3BlZWRcbiAgICBjb25zdCBhZHZhbmNlID0gY2xhbXBlZER0ICogMS40OCAqIHRoaXMuc3BlZWQ7XG4gICAgaWYgKHRoaXMudGltZWxpbmUgPCAxMDApIHtcbiAgICAgIHRoaXMudGltZWxpbmUgPSBNYXRoLm1pbigxMDAsIHRoaXMudGltZWxpbmUgKyBhZHZhbmNlKTtcbiAgICAgIC8vIFBhc3NpdmUgcGFsZW9nZW9waHlzaWNzIHJlc2VhcmNoIGluY29tZVxuICAgICAgdGhpcy5ycEFjY3VtdWxhdG9yICs9IGNsYW1wZWREdCAqIDIuMiAqIHRoaXMuc3BlZWQ7XG4gICAgICBpZiAodGhpcy5ycEFjY3VtdWxhdG9yID49IDEpIHtcbiAgICAgICAgY29uc3QgZ2FpbiA9IE1hdGguZmxvb3IodGhpcy5ycEFjY3VtdWxhdG9yKTtcbiAgICAgICAgdGhpcy5ycCArPSBnYWluO1xuICAgICAgICB0aGlzLnJwQWNjdW11bGF0b3IgLT0gZ2FpbjtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgICAgdGhpcy5jaGVja1BoYXNlQW5kRG9taW5vZXMoKTtcblxuICAgICAgaWYgKHRoaXMudGltZWxpbmUgPj0gMTAwICYmICF0aGlzLmhhc1JlcG9ydGVkQ29tcGxldGlvbikge1xuICAgICAgICB0aGlzLmhhc1JlcG9ydGVkQ29tcGxldGlvbiA9IHRydWU7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmVtaXQoJ2NvbXBsZXRlZCcpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICAgIH1cbiAgfVxuXG4gIHNjcnViVG8odGFyZ2V0VDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lbGluZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGFyZ2V0VCkpO1xuICAgIGlmICh0aGlzLnRpbWVsaW5lIDwgMTAwKSB7XG4gICAgICB0aGlzLmhhc1JlcG9ydGVkQ29tcGxldGlvbiA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5jaGVja1BoYXNlQW5kRG9taW5vZXMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gIH1cblxuICB0b2dnbGVUcmFpdCh0cmFpdElkOiBUcmFpdElkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2ZnID0gVFJBSVRTLmZpbmQoKHRyKSA9PiB0ci5pZCA9PT0gdHJhaXRJZCk7XG4gICAgaWYgKCFjZmcpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5hY3RpdmVUcmFpdHMuaGFzKHRyYWl0SWQpKSB7XG4gICAgICB0aGlzLmFjdGl2ZVRyYWl0cy5kZWxldGUodHJhaXRJZCk7XG4gICAgICAvLyBSZWZ1bmQgNTAlIFJQIHdoZW4gdG9nZ2xpbmcgb2ZmIHRvIGV4cGVyaW1lbnQgZnJlZWx5XG4gICAgICB0aGlzLnJwICs9IE1hdGguZmxvb3IoY2ZnLmNvc3QgKiAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5ycCA8IGNmZy5jb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLnJwIC09IGNmZy5jb3N0O1xuICAgICAgdGhpcy5hY3RpdmVUcmFpdHMuYWRkKHRyYWl0SWQpO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBkZWFsRnJlc2hIYW5kKGNvc3RScCA9IDApOiBib29sZWFuIHtcbiAgICBpZiAoY29zdFJwID4gMCkge1xuICAgICAgaWYgKHRoaXMucnAgPCBjb3N0UnApIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMucnAgLT0gY29zdFJwO1xuICAgIH1cbiAgICBjb25zdCBhdmFpbGFibGUgPSBJTlNJR0hUX0RFQ0suZmlsdGVyKChjKSA9PiAhdGhpcy5wbGF5ZWRJbnNpZ2h0cy5oYXMoYy5pZCkpO1xuICAgIGNvbnN0IHBvb2wgPSBbLi4uYXZhaWxhYmxlXTtcbiAgICBjb25zdCBwaWNrZWQ6IEluc2lnaHRDYXJkW10gPSBbXTtcbiAgICB3aGlsZSAocGlja2VkLmxlbmd0aCA8IDMgJiYgcG9vbC5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCk7XG4gICAgICBwaWNrZWQucHVzaChwb29sLnNwbGljZShpZHgsIDEpWzBdKTtcbiAgICB9XG4gICAgdGhpcy5oYW5kID0gcGlja2VkO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYXlJbnNpZ2h0KGNhcmRJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuaGFuZC5maW5kKChjKSA9PiBjLmlkID09PSBjYXJkSWQpO1xuICAgIGlmICghY2FyZCB8fCB0aGlzLnJwIDwgY2FyZC5jb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5ycCAtPSBjYXJkLmNvc3Q7XG4gICAgdGhpcy5wbGF5ZWRJbnNpZ2h0cy5hZGQoY2FyZC5pZCk7XG4gICAgaWYgKGNhcmQuc3VubGlnaHRCb251cykgdGhpcy5pbnNpZ2h0U3VubGlnaHRCb251cyArPSBjYXJkLnN1bmxpZ2h0Qm9udXM7XG4gICAgaWYgKGNhcmQuc3VsZmF0ZVJlZHVjdGlvbikgdGhpcy5pbnNpZ2h0U3VsZmF0ZUN1dCArPSBjYXJkLnN1bGZhdGVSZWR1Y3Rpb247XG4gICAgaWYgKGNhcmQuY2xhZGVCb29zdCkge1xuICAgICAgZm9yIChjb25zdCBbY2lkLCB2YWxdIG9mIE9iamVjdC5lbnRyaWVzKGNhcmQuY2xhZGVCb29zdCkpIHtcbiAgICAgICAgY29uc3Qga2V5ID0gY2lkIGFzIENsYWRlSWQ7XG4gICAgICAgIHRoaXMuaW5zaWdodENsYWRlQm9vc3Rba2V5XSA9ICh0aGlzLmluc2lnaHRDbGFkZUJvb3N0W2tleV0gPz8gMCkgKyAodmFsID8/IDApO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY2FyZC5kb21pbm9TaGllbGQpIHtcbiAgICAgIHRoaXMuc2hpZWxkZWREb21pbm9lcy5hZGQoY2FyZC5kb21pbm9TaGllbGQpO1xuICAgIH1cbiAgICB0aGlzLmhhbmQgPSB0aGlzLmhhbmQuZmlsdGVyKChjKSA9PiBjLmlkICE9PSBjYXJkSWQpO1xuICAgIGlmICh0aGlzLmhhbmQubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmRlYWxGcmVzaEhhbmQoMCk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGRpc2NvdmVyRm9zc2lsKHNpdGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2l0ZSA9IEZPU1NJTF9TSVRFUy5maW5kKChzKSA9PiBzLmlkID09PSBzaXRlSWQpO1xuICAgIGlmICghc2l0ZSB8fCB0aGlzLmRpc2NvdmVyZWRGb3NzaWxzLmhhcyhzaXRlSWQpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5kaXNjb3ZlcmVkRm9zc2lscy5hZGQoc2l0ZUlkKTtcbiAgICB0aGlzLnJwICs9IHNpdGUucmV3YXJkUnA7XG4gICAgdGhpcy5lbWl0KCdmb3NzaWxEaXNjb3ZlcmVkJywgc2l0ZUlkKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBmdW5kRGVmZW5zZShwcm9qZWN0SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHByb2ogPSBERUZFTlNFX1BST0pFQ1RTLmZpbmQoKGQpID0+IGQuaWQgPT09IHByb2plY3RJZCk7XG4gICAgaWYgKCFwcm9qIHx8IHRoaXMuZnVuZGVkRGVmZW5zZXMuaGFzKHByb2plY3RJZCkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5ycCA8IHByb2ouY29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucnAgLT0gcHJvai5jb3N0O1xuICAgIHRoaXMuZnVuZGVkRGVmZW5zZXMuYWRkKHByb2plY3RJZCk7XG4gICAgdGhpcy5kZWZsZWN0aW9uUGN0ID0gTWF0aC5taW4oMTAwLCB0aGlzLmRlZmxlY3Rpb25QY3QgKyBwcm9qLmRlZmxlY3Rpb25HYWluKTtcbiAgICB0aGlzLmRlZmVuc2VTdWxmYXRlQ3V0ID0gTWF0aC5taW4oOTUsIHRoaXMuZGVmZW5zZVN1bGZhdGVDdXQgKyBwcm9qLnN1bGZhdGVDdXQpO1xuXG4gICAgaWYgKHRoaXMuZGVmbGVjdGlvblBjdCA+PSAxMDAgJiYgIXRoaXMudHJpZ2dlcmVkRG9taW5vSWRzLmhhcygnZnJhY3R1cmVfYXZlcnRlZCcpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJlZERvbWlub0lkcy5hZGQoJ2ZyYWN0dXJlX2F2ZXJ0ZWQnKTtcbiAgICAgIGNvbnN0IGV2OiBEb21pbm9FdmVudCA9IHtcbiAgICAgICAgaWQ6ICdmcmFjdHVyZV9hdmVydGVkJyxcbiAgICAgICAgdGl0bGU6ICdUSU1FTElORSBGUkFDVFVSRUQ6IElNUEFDVCBBVkVSVEVEJyxcbiAgICAgICAgZGV0YWlsOiAnQm9saWRlIGRlZmxlY3RlZCBjbGVhciBvZiBFYXJ0aCEgTGF0ZSBDcmV0YWNlb3VzIG1lZ2FmYXVuYSBlbmR1cmUgdW50b3VjaGVkLicsXG4gICAgICAgIHRyaWdnZXJlZEF0VDogdGhpcy50aW1lbGluZSxcbiAgICAgICAgbWl0aWdhdGVkOiB0cnVlLFxuICAgICAgICBpc0ZyYWN0dXJlOiB0cnVlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZG9taW5vZXMudW5zaGlmdChldik7XG4gICAgICB0aGlzLmVtaXQoJ2RvbWlub1RyaWdnZXJlZCcsIGV2KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZGVmbGVjdGlvblBjdCA+PSAzOCAmJiAhdGhpcy50cmlnZ2VyZWREb21pbm9JZHMuaGFzKCdmcmFjdHVyZV9nbGFuY2luZycpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJlZERvbWlub0lkcy5hZGQoJ2ZyYWN0dXJlX2dsYW5jaW5nJyk7XG4gICAgICBjb25zdCBldjogRG9taW5vRXZlbnQgPSB7XG4gICAgICAgIGlkOiAnZnJhY3R1cmVfZ2xhbmNpbmcnLFxuICAgICAgICB0aXRsZTogJ1RJTUVMSU5FIEZSQUNUVVJFRDogREVFUC1PQ0VBTiBTSElGVCcsXG4gICAgICAgIGRldGFpbDogJ1N0cmlrZSBkaXZlcnRlZCBvZmYgWXVjYXRhbiBneXBzdW0gc2hlbGZcdTIwMTRzdHJhdG9zcGhlcmljIHN1bGZhdGUgeWllbGQgY3V0IHNoYXJwbHkuJyxcbiAgICAgICAgdHJpZ2dlcmVkQXRUOiB0aGlzLnRpbWVsaW5lLFxuICAgICAgICBtaXRpZ2F0ZWQ6IHRydWUsXG4gICAgICAgIGlzRnJhY3R1cmU6IHRydWUsXG4gICAgICB9O1xuICAgICAgdGhpcy5kb21pbm9lcy51bnNoaWZ0KGV2KTtcbiAgICAgIHRoaXMuZW1pdCgnZG9taW5vVHJpZ2dlcmVkJywgZXYpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGdldFRpbWVsaW5lU3RhdHVzTGFiZWwoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5kZWZsZWN0aW9uUGN0ID49IDEwMCkgcmV0dXJuICdJTVBBQ1QgQVZFUlRFRCc7XG4gICAgaWYgKHRoaXMuZGVmbGVjdGlvblBjdCA+PSAzOCkgcmV0dXJuICdHTEFOQ0lORyBTVFJJS0UnO1xuICAgIGlmICh0aGlzLm1ldHJpY3MuYmlvZGl2ZXJzaXR5UGN0ID49IDUyKSByZXR1cm4gJ01JVElHQVRFRCBLXHUyMDEzUEcnO1xuICAgIHJldHVybiAnSElTVE9SSUMgS1x1MjAxM1BHJztcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWV0cmljcygpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy50aW1lbGluZTtcbiAgICAvLyBEZWZsZWN0aW9uIHNldmVyaXR5IGZhY3RvcjogMS4wID0gZnVsbCBoaXN0b3JpYyBZdWNhdGFuIHN0cmlrZSwgMC4wID0gY29tcGxldGUgbWlzc1xuICAgIGNvbnN0IHNldmVyaXR5ID0gdGhpcy5kZWZsZWN0aW9uUGN0ID49IDEwMFxuICAgICAgPyAwLjA0XG4gICAgICA6IE1hdGgubWF4KDAuMjIsIDEgLSAodGhpcy5kZWZsZWN0aW9uUGN0IC8gMTAwKSAqIDAuNzIpO1xuXG4gICAgLy8gMS4gQXRtb3NwaGVyaWMgU3VsZmF0ZSAmIFNvb3QgSW5kZXggKDAuLjEwMClcbiAgICBsZXQgcmF3U3VsZmF0ZSA9IDA7XG4gICAgaWYgKHQgPiAxMikge1xuICAgICAgY29uc3QgcmFtcCA9IE1hdGgubWluKDEsICh0IC0gMTIpIC8gNDgpO1xuICAgICAgY29uc3QgZGVjYXkgPSB0ID4gODIgPyAoKHQgLSA4MikgLyAxOCkgKiAwLjIyIDogMDtcbiAgICAgIHJhd1N1bGZhdGUgPSAocmFtcCAtIGRlY2F5KSAqIDk2ICogc2V2ZXJpdHk7XG4gICAgfVxuICAgIGNvbnN0IHN1bGZhdGUgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLm1pbigxMDAsIHJhd1N1bGZhdGUgLSB0aGlzLmluc2lnaHRTdWxmYXRlQ3V0ICogMC44NSAtIHRoaXMuZGVmZW5zZVN1bGZhdGVDdXQgKiAwLjQ1KSxcbiAgICApO1xuXG4gICAgLy8gMi4gU3VubGlnaHQgLyBQaG90b3N5bnRoZXNpcyAoJSlcbiAgICBjb25zdCBiYXNlU3VuRHJvcCA9IHN1bGZhdGUgKiAwLjk2O1xuICAgIGNvbnN0IHN1bmxpZ2h0ID0gTWF0aC5tYXgoXG4gICAgICAyLFxuICAgICAgTWF0aC5taW4oMTAwLCAxMDAgLSBiYXNlU3VuRHJvcCArICh0ID4gMjAgPyB0aGlzLmluc2lnaHRTdW5saWdodEJvbnVzIDogMCkpLFxuICAgICk7XG5cbiAgICAvLyAzLiBHbG9iYWwgU3VyZmFjZSBUZW1wZXJhdHVyZSAoXHUwMEIwQyk6IHN0YXJ0cyBhdCArMjFcdTAwQjBDICh3YXJtIExhdGUgQ3JldGFjZW91cyksXG4gICAgLy8gYnJpZWYgaW5mcmFyZWQgaGVhdCBzcGlrZSBpbiBIb3VycyAodD0yNS4uNDgpLCB0aGVuIGNyYXNoZXMgaW50byBzdWxmYXRlIGltcGFjdCB3aW50ZXIgKC0xMFx1MDBCMEMpXG4gICAgbGV0IHRlbXAgPSAyMS4wO1xuICAgIGlmICh0ID49IDIwICYmIHQgPD0gNTApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gTWF0aC5zaW4oKCh0IC0gMjApIC8gMzApICogTWF0aC5QSSk7XG4gICAgICB0ZW1wICs9IHB1bHNlICogMTQuNSAqIHNldmVyaXR5O1xuICAgIH1cbiAgICBpZiAodCA+IDQ1KSB7XG4gICAgICBjb25zdCB3aW50ZXJGYWN0b3IgPSBNYXRoLm1pbigxLCAodCAtIDQ1KSAvIDM2KTtcbiAgICAgIGNvbnN0IHJlY292ZXJ5ID0gdCA+IDg2ID8gKCh0IC0gODYpIC8gMTQpICogNS41IDogMDtcbiAgICAgIHRlbXAgLT0gd2ludGVyRmFjdG9yICogKHN1bGZhdGUgLyAxMDApICogMzIuNSAtIHJlY292ZXJ5O1xuICAgIH1cblxuICAgIHRoaXMubWV0cmljcy5zdWxmYXRlSW5kZXggPSBNYXRoLnJvdW5kKHN1bGZhdGUpO1xuICAgIHRoaXMubWV0cmljcy5zdW5saWdodFBjdCA9IE1hdGgucm91bmQoc3VubGlnaHQpO1xuICAgIHRoaXMubWV0cmljcy5zdXJmYWNlVGVtcEMgPSBNYXRoLnJvdW5kKHRlbXAgKiAxMCkgLyAxMDtcbiAgICBpZiAodGhpcy5tZXRyaWNzLnN1cmZhY2VUZW1wQyA8IHRoaXMubWV0cmljcy5taW5UZW1wQykge1xuICAgICAgdGhpcy5tZXRyaWNzLm1pblRlbXBDID0gdGhpcy5tZXRyaWNzLnN1cmZhY2VUZW1wQztcbiAgICB9XG5cbiAgICAvLyA0LiBDbGFkZSBQb3B1bGF0aW9uIER5bmFtaWNzXG4gICAgY29uc3QgaGVhdFN0cmVzcyA9IHQgPiAxNSA/IE1hdGgubWluKDEsICh0IC0gMTUpIC8gMzUpICogc2V2ZXJpdHkgOiAwO1xuICAgIGNvbnN0IGRhcmtuZXNzU3RyZXNzID0gKDEwMCAtIHN1bmxpZ2h0KSAvIDEwMDtcbiAgICBjb25zdCB3aW50ZXJTdHJlc3MgPSB0ID4gNTIgPyBNYXRoLm1pbigxLCAodCAtIDUyKSAvIDQyKSAqIChzdWxmYXRlIC8gMTAwKSA6IDA7XG5cbiAgICBsZXQgdG90YWxQb3AgPSAwO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIENMQURFUykge1xuICAgICAgLy8gVHJhaXQgcHJvdGVjdGlvbiBtdWx0aXBsaWVyXG4gICAgICBsZXQgdHJhaXRTaGllbGQgPSAwO1xuICAgICAgZm9yIChjb25zdCB0ciBvZiB0aGlzLmFjdGl2ZVRyYWl0cykge1xuICAgICAgICBjb25zdCBhZmYgPSBjZmcudHJhaXRBZmZpbml0aWVzW3RyXSA/PyAwO1xuICAgICAgICB0cmFpdFNoaWVsZCArPSBhZmYgKiAwLjI0O1xuICAgICAgfVxuICAgICAgdHJhaXRTaGllbGQgPSBNYXRoLm1pbigwLjc0LCB0cmFpdFNoaWVsZCk7XG5cbiAgICAgIGNvbnN0IHJhd0RhbWFnZSA9XG4gICAgICAgIChoZWF0U3RyZXNzICogMjYgKiBjZmcuaGVhdFNlbnNpdGl2aXR5ICtcbiAgICAgICAgICBkYXJrbmVzc1N0cmVzcyAqIDQ4ICogY2ZnLmRhcmtuZXNzU2Vuc2l0aXZpdHkgK1xuICAgICAgICAgIHdpbnRlclN0cmVzcyAqIDQyICogY2ZnLnN1bGZhdGVTZW5zaXRpdml0eSkgKlxuICAgICAgICAoMSAtIHRyYWl0U2hpZWxkKTtcblxuICAgICAgY29uc3QgaW5zaWdodEJvbnVzID0gdGhpcy5pbnNpZ2h0Q2xhZGVCb29zdFtjZmcuaWRdID8/IDA7XG4gICAgICAvLyBFeHRpbmN0aW9uIGRvbWlubyBleHRyYSBwZW5hbHR5IGlmIHVuc2hpZWxkZWRcbiAgICAgIGxldCBkb21pbm9QZW5hbHR5ID0gMDtcbiAgICAgIGlmIChcbiAgICAgICAgY2ZnLmlkID09PSAnbm9uX2F2aWFuX2Rpbm9zJyAmJlxuICAgICAgICB0ID4gNTggJiZcbiAgICAgICAgIXRoaXMuc2hpZWxkZWREb21pbm9lcy5oYXMoJ2Nhbm9weV9jb2xsYXBzZScpICYmXG4gICAgICAgIHNldmVyaXR5ID4gMC4zXG4gICAgICApIHtcbiAgICAgICAgZG9taW5vUGVuYWx0eSArPSAxNCAqIHNldmVyaXR5O1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICBjZmcuaWQgPT09ICdtYXJpbmVfcmVwdGlsZXMnICYmXG4gICAgICAgIHQgPiA2NiAmJlxuICAgICAgICAhdGhpcy5zaGllbGRlZERvbWlub2VzLmhhcygnYWNpZF9yYWluJykgJiZcbiAgICAgICAgc2V2ZXJpdHkgPiAwLjNcbiAgICAgICkge1xuICAgICAgICBkb21pbm9QZW5hbHR5ICs9IDEyICogc2V2ZXJpdHk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBvcCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgxMDAgLSByYXdEYW1hZ2UgLSBkb21pbm9QZW5hbHR5ICsgaW5zaWdodEJvbnVzKSkpO1xuICAgICAgdGhpcy5jbGFkZXNbY2ZnLmlkXSA9IHtcbiAgICAgICAgaWQ6IGNmZy5pZCxcbiAgICAgICAgcG9wdWxhdGlvbjogcG9wLFxuICAgICAgICBleHRpbmN0OiBwb3AgPD0gNCxcbiAgICAgIH07XG4gICAgICB0b3RhbFBvcCArPSBwb3A7XG4gICAgfVxuXG4gICAgdGhpcy5tZXRyaWNzLmJpb2RpdmVyc2l0eVBjdCA9IE1hdGgucm91bmQodG90YWxQb3AgLyBDTEFERVMubGVuZ3RoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tQaGFzZUFuZERvbWlub2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IHBoYXNlID0gdGhpcy5nZXRQaGFzZUluZm8oKTtcbiAgICBpZiAocGhhc2UuaWQgIT09IHRoaXMubGFzdFBoYXNlSWQpIHtcbiAgICAgIHRoaXMubGFzdFBoYXNlSWQgPSBwaGFzZS5pZDtcbiAgICAgIHRoaXMuZW1pdCgncGhhc2VDaGFuZ2UnLCBwaGFzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVmbGVjdGlvblBjdCA+PSAxMDApIHJldHVybjtcblxuICAgIGNvbnN0IHRyeURvbWlubyA9IChcbiAgICAgIGlkOiBzdHJpbmcsXG4gICAgICBjb25kaXRpb246IGJvb2xlYW4sXG4gICAgICB0aXRsZTogc3RyaW5nLFxuICAgICAgZGV0YWlsOiBzdHJpbmcsXG4gICAgICBtaXRpZ2F0ZWQ6IGJvb2xlYW4sXG4gICAgKSA9PiB7XG4gICAgICBpZiAoIWNvbmRpdGlvbiB8fCB0aGlzLnRyaWdnZXJlZERvbWlub0lkcy5oYXMoaWQpKSByZXR1cm47XG4gICAgICB0aGlzLnRyaWdnZXJlZERvbWlub0lkcy5hZGQoaWQpO1xuICAgICAgY29uc3QgZXY6IERvbWlub0V2ZW50ID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgdGl0bGU6IG1pdGlnYXRlZCA/IGAke3RpdGxlfSBbTUlUSUdBVEVEXWAgOiB0aXRsZSxcbiAgICAgICAgZGV0YWlsLFxuICAgICAgICB0cmlnZ2VyZWRBdFQ6IHRoaXMudGltZWxpbmUsXG4gICAgICAgIG1pdGlnYXRlZCxcbiAgICAgIH07XG4gICAgICB0aGlzLmRvbWlub2VzLnVuc2hpZnQoZXYpO1xuICAgICAgaWYgKHRoaXMuZG9taW5vZXMubGVuZ3RoID4gNikgdGhpcy5kb21pbm9lcy5wb3AoKTtcbiAgICAgIHRoaXMuZW1pdCgnZG9taW5vVHJpZ2dlcmVkJywgZXYpO1xuICAgIH07XG5cbiAgICB0cnlEb21pbm8oXG4gICAgICAndGhlcm1hbF9maXJlc3Rvcm0nLFxuICAgICAgdGhpcy50aW1lbGluZSA+PSAzMixcbiAgICAgICdET01JTk86IFRIRVJNQUwgRklSRVNUT1JNJyxcbiAgICAgICdSZS1lbnRlcmluZyByb2NrLXJhaW4gaWduaXRlcyBjb250aW5lbnRhbCBmb3Jlc3RzLiBCdXJyb3dpbmcgJiBGbGlnaHQgc2hlbHRlciBzdXJ2aXZvcnMuJyxcbiAgICAgIHRoaXMuc2hpZWxkZWREb21pbm9lcy5oYXMoJ3RoZXJtYWxfZmlyZXN0b3JtJykgfHwgdGhpcy5hY3RpdmVUcmFpdHMuaGFzKCdidXJyb3dpbmcnKSxcbiAgICApO1xuXG4gICAgdHJ5RG9taW5vKFxuICAgICAgJ2Nhbm9weV9jb2xsYXBzZScsXG4gICAgICB0aGlzLm1ldHJpY3Muc3VubGlnaHRQY3QgPD0gMjggJiYgdGhpcy50aW1lbGluZSA+PSA1MixcbiAgICAgICdET01JTk86IENBTk9QWSBDT0xMQVBTRScsXG4gICAgICAnU3VubGlnaHQgcGx1bmdlcyBiZWxvdyBwaG90b3N5bnRoZXNpcyB0aHJlc2hvbGQuIExhcmdlIGhlcmJpdm9yZXMgZmFjZSBzdGFydmF0aW9uLicsXG4gICAgICB0aGlzLnNoaWVsZGVkRG9taW5vZXMuaGFzKCdjYW5vcHlfY29sbGFwc2UnKSB8fCB0aGlzLmFjdGl2ZVRyYWl0cy5oYXMoJ3NlZWRfZWF0aW5nJyksXG4gICAgKTtcblxuICAgIHRyeURvbWlubyhcbiAgICAgICdhY2lkX3JhaW4nLFxuICAgICAgdGhpcy5tZXRyaWNzLnN1bGZhdGVJbmRleCA+PSA2NCAmJiB0aGlzLnRpbWVsaW5lID49IDY0LFxuICAgICAgJ0RPTUlOTzogT0NFQU4gQUNJRElGSUNBVElPTicsXG4gICAgICAnU3VsZnVyaWMgYWNpZCByYWluIGNvbGxhcHNlcyBzdXJmYWNlIHBsYW5rdG9uIGNoYWlucywgZGV2YXN0YXRpbmcgbWFyaW5lIHJlcHRpbGVzLicsXG4gICAgICB0aGlzLnNoaWVsZGVkRG9taW5vZXMuaGFzKCdhY2lkX3JhaW4nKSxcbiAgICApO1xuXG4gICAgdHJ5RG9taW5vKFxuICAgICAgJ2FwZXhfc3RhcnZhdGlvbicsXG4gICAgICB0aGlzLmNsYWRlcy5ub25fYXZpYW5fZGlub3MucG9wdWxhdGlvbiA8PSAyOCAmJiB0aGlzLnRpbWVsaW5lID49IDc0LFxuICAgICAgJ0RPTUlOTzogQVBFWCBUUk9QSElDIENBU0NBREUnLFxuICAgICAgJ0xhcmdlIG5vbi1hdmlhbiBkaW5vc2F1cnMgY3Jvc3MgZXh0aW5jdGlvbiB0aHJlc2hvbGQgd2hpbGUgc21hbGwgbWFtbWFscyAmIGJpcmRzIHJhZGlhdGUuJyxcbiAgICAgIHRoaXMuc2hpZWxkZWREb21pbm9lcy5oYXMoJ2FwZXhfc3RhcnZhdGlvbicpIHx8IHRoaXMuZGVmbGVjdGlvblBjdCA+PSAzOCxcbiAgICApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ0xBREVTLCBERUZFTlNFX1BST0pFQ1RTLCBUUkFJVFMgfSBmcm9tICcuLi9kYXRhL3NpbXVsYXRpb25EYXRhJztcbmltcG9ydCB7IEZPU1NJTF9TSVRFUyB9IGZyb20gJy4uL2RhdGEvd29ybGRHZW8nO1xuaW1wb3J0IHR5cGUgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kRW5naW5lJztcbmltcG9ydCB0eXBlIHsgR2xvYmVSZW5kZXJlciB9IGZyb20gJy4uL3JlbmRlci9nbG9iZVJlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgQ2hpY3h1bHViU2ltIH0gZnJvbSAnLi4vc2ltL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBQYW5lbFRhYiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogQ2hpY3h1bHViU2ltO1xuICBwcml2YXRlIGdsb2JlOiBHbG9iZVJlbmRlcmVyO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZEVuZ2luZTtcblxuICBwcml2YXRlIGFjdGl2ZVRhYjogUGFuZWxUYWIgPSAndHJhaXRzJztcbiAgcHJpdmF0ZSBsYXN0UGFuZWxGaW5nZXJwcmludCA9ICcnO1xuICBwcml2YXRlIGxhc3REb21pbm9GaW5nZXJwcmludCA9ICcnO1xuICBwcml2YXRlIGlzU2NydWJiaW5nID0gZmFsc2U7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgZWxUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ20tdGVtcCcpITtcbiAgcHJpdmF0ZSBlbFN1biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtLXN1bicpITtcbiAgcHJpdmF0ZSBlbFN1bGZhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbS1zdWxmYXRlJykhO1xuICBwcml2YXRlIGVsQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ20tYmlvJykhO1xuICBwcml2YXRlIGVsUnAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbS1ycCcpITtcblxuICBwcml2YXRlIGVsUGhhc2VLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2Uta2lja2VyJykhO1xuICBwcml2YXRlIGVsUGhhc2VOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLW5hbWUnKSE7XG4gIHByaXZhdGUgZWxQaGFzZURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtZGVzYycpITtcblxuICBwcml2YXRlIGVsRG9taW5vRmVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb21pbm8tZmVlZCcpITtcbiAgcHJpdmF0ZSBlbFNjaWVuY2VQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLXBhbmVsJykhO1xuICBwcml2YXRlIGVsUGFuZWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmVsLWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBlbFBsYXlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSE7XG4gIHByaXZhdGUgZWxUaW1lUmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lLXJlYWRvdXQnKSE7XG4gIHByaXZhdGUgZWxTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZWxpbmUtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlcG9ydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwb3J0JykhO1xuICBwcml2YXRlIGVsTXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIGVsVGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbFJlcG9ydE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1tb2RhbCcpITtcblxuICBwcml2YXRlIGVsRm9zc2lsQ2FsbG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3NzaWwtY2FsbG91dCcpITtcbiAgcHJpdmF0ZSBlbEZjVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmMtdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxGY0JvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmMtYm9keScpITtcbiAgcHJpdmF0ZSBlbEZjUmV3YXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZjLXJld2FyZCcpITtcblxuICBjb25zdHJ1Y3RvcihzaW06IENoaWN4dWx1YlNpbSwgZ2xvYmU6IEdsb2JlUmVuZGVyZXIsIHNvdW5kOiBTb3VuZEVuZ2luZSkge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuZ2xvYmUgPSBnbG9iZTtcbiAgICB0aGlzLnNvdW5kID0gc291bmQ7XG5cbiAgICB0aGlzLmFkYXB0VG91Y2hDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGFkYXB0VG91Y2hDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGludCcpO1xuICAgIGlmIChoaW50ICYmIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIGhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBnbG9iZSB0byBzcGluIFx1MDBCNyBUYXAgZ29sZGVuIGRpYW1vbmRzIGZvciBmb3NzaWxzIFx1MDBCNyBVc2UgTEFCIGRyYXdlcic7XG4gICAgfVxuICAgIC8vIFN0YXJ0IHdpdGggZHJhd2VyIGNvbGxhcHNlZCBvbiBjb21wYWN0IGxhbmRzY2FwZSBwaG9uZXMgc28gZ2xvYmUgc3RheXMgY2xlYXJcbiAgICBpZiAod2luZG93LmlubmVySGVpZ2h0IDw9IDQ0MCkge1xuICAgICAgdGhpcy5lbFNjaWVuY2VQYW5lbC5jbGFzc0xpc3QuYWRkKCdjb2xsYXBzZWQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgU3RhcnQgQ1RBXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIGNvbnN0IHRyaWdnZXJTdGFydCA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUltcGFjdFJ1bWJsZSgpO1xuICAgICAgdGhpcy5lbFRpdGxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydCgpO1xuICAgICAgdGhpcy5nbG9iZS5jZW50ZXJPbkNyYXRlcigpO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTdGFydCk7XG5cbiAgICAvLyBUb3AgYmFyIGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhbmVsLXRvZ2dsZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxTY2llbmNlUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnY29sbGFwc2VkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsTXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICAgICAgdGhpcy5lbE11dGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUltcGFjdFJ1bWJsZSgpO1xuICAgICAgdGhpcy5lbFJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbEZvc3NpbENhbGxvdXQuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5zaW0ucmVzdGFydCgpO1xuICAgICAgdGhpcy5nbG9iZS5jZW50ZXJPbkNyYXRlcigpO1xuICAgICAgdGhpcy5sYXN0UGFuZWxGaW5nZXJwcmludCA9ICcnO1xuICAgICAgdGhpcy5sYXN0RG9taW5vRmluZ2VycHJpbnQgPSAnJztcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUGFuZWwgdGFic1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGFiLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5hY3RpdmVUYWIgPSAoYnRuLmRhdGFzZXQudGFiIGFzIFBhbmVsVGFiKSB8fCAndHJhaXRzJztcbiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnRhYi1idG4nKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICB0aGlzLmxhc3RQYW5lbEZpbmdlcnByaW50ID0gJyc7XG4gICAgICAgIHRoaXMucmVuZGVyQWN0aXZlVGFiKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFBsYXliYWNrIGNvbnRyb2xzXG4gICAgdGhpcy5lbFBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy5zaW0udGltZWxpbmUgPj0gMTAwKSB7XG4gICAgICAgIHRoaXMuc2ltLnNjcnViVG8oMCk7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlJbXBhY3RSdW1ibGUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zcGVlZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IHNwZCA9IE51bWJlcihidG4uZGF0YXNldC5zcGVlZCB8fCAxKTtcbiAgICAgICAgdGhpcy5zaW0uc2V0U3BlZWQoc3BkKTtcbiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtc3BlZWRdJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKSk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jZW50ZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmdsb2JlLmNlbnRlck9uQ3JhdGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsUmVwb3J0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zaG93UmVwb3J0TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIFNjcnViYmVyXG4gICAgdGhpcy5lbFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuaXNTY3J1YmJpbmcgPSB0cnVlO1xuICAgIH0pO1xuICAgIHRoaXMuZWxTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zY3J1YlRvKE51bWJlcih0aGlzLmVsU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgY29uc3QgZW5kU2NydWIgPSAoKSA9PiB7XG4gICAgICB0aGlzLmlzU2NydWJiaW5nID0gZmFsc2U7XG4gICAgfTtcbiAgICB0aGlzLmVsU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZFNjcnViKTtcbiAgICB0aGlzLmVsU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsIGVuZFNjcnViKTtcblxuICAgIC8vIFBoYXNlIHRpY2sganVtcCBidXR0b25zXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5waGFzZS10aWNrJykuZm9yRWFjaCgodGljaykgPT4ge1xuICAgICAgdGljay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTaG9ja3dhdmVQdWxzZSgpO1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBOdW1iZXIodGljay5kYXRhc2V0Lmp1bXAgfHwgMCk7XG4gICAgICAgIHRoaXMuc2ltLnNjcnViVG8odGFyZ2V0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRm9zc2lsIGNhbGxvdXQgY2xvc2VcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmMtY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsRm9zc2lsQ2FsbG91dC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXBvcnQgbW9kYWwgYWN0aW9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwLWluc3BlY3QnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmVsUmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXAtcmVzdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUltcGFjdFJ1bWJsZSgpO1xuICAgICAgdGhpcy5lbFJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0ucmVzdGFydCgpO1xuICAgICAgdGhpcy5nbG9iZS5jZW50ZXJPbkNyYXRlcigpO1xuICAgICAgdGhpcy5sYXN0UGFuZWxGaW5nZXJwcmludCA9ICcnO1xuICAgICAgdGhpcy5sYXN0RG9taW5vRmluZ2VycHJpbnQgPSAnJztcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0cmlnZ2VyU3RhcnQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0cmlnZ2VyU3RhcnQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZCgyKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICc0Jykge1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZCg0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNpbSBldmVudCBsaXN0ZW5lcnNcbiAgICB0aGlzLnNpbS5vbignc3RhdGVDaGFuZ2UnLCAoKSA9PiB0aGlzLnN5bmNBbGwoKSk7XG4gICAgdGhpcy5zaW0ub24oJ3BoYXNlQ2hhbmdlJywgKCkgPT4gdGhpcy5zb3VuZC5wbGF5U2hvY2t3YXZlUHVsc2UoKSk7XG4gICAgdGhpcy5zaW0ub24oJ2RvbWlub1RyaWdnZXJlZCcsICgpID0+IHRoaXMuc291bmQucGxheUV4dGluY3Rpb25BbGVydCgpKTtcbiAgICB0aGlzLnNpbS5vbignY29tcGxldGVkJywgKCkgPT4gdGhpcy5zaG93UmVwb3J0TW9kYWwoKSk7XG4gIH1cblxuICBvcGVuRm9zc2lsU2l0ZShzaXRlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNpdGUgPSBGT1NTSUxfU0lURVMuZmluZCgocykgPT4gcy5pZCA9PT0gc2l0ZUlkKTtcbiAgICBpZiAoIXNpdGUpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgbmV3bHlGb3VuZCA9IHRoaXMuc2ltLmRpc2NvdmVyRm9zc2lsKHNpdGVJZCk7XG4gICAgaWYgKG5ld2x5Rm91bmQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheUZvc3NpbENoaW1lKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICB9XG4gICAgdGhpcy5nbG9iZS5mb2N1c09uQ29vcmQoc2l0ZS5sYXQsIHNpdGUubG9uKTtcbiAgICB0aGlzLmVsRmNUaXRsZS50ZXh0Q29udGVudCA9IGAke3NpdGUubmFtZX0gKCR7c2l0ZS5yZWdpb259KWA7XG4gICAgdGhpcy5lbEZjQm9keS50ZXh0Q29udGVudCA9IGAke3NpdGUuY2x1ZX0gJHtzaXRlLnNjaWVuY2VOb3RlfWA7XG4gICAgdGhpcy5lbEZjUmV3YXJkLnRleHRDb250ZW50ID0gbmV3bHlGb3VuZFxuICAgICAgPyBgTkVXIERJU0NPVkVSWSBcdTAwQjcgKyR7c2l0ZS5yZXdhcmRScH0gUkVTRUFSQ0ggUE9JTlRTYFxuICAgICAgOiAnU0lURSBBTkFMWVpFRCBcdTAwQjcgUkVDT1JEIExPR0dFRCc7XG4gICAgdGhpcy5lbEZvc3NpbENhbGxvdXQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMubGFzdFBhbmVsRmluZ2VycHJpbnQgPSAnJztcbiAgICB0aGlzLnJlbmRlckFjdGl2ZVRhYigpO1xuICB9XG5cbiAgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5zaW0ubWV0cmljcztcbiAgICBjb25zdCB0ZW1wU2lnbiA9IG0uc3VyZmFjZVRlbXBDID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLmVsVGVtcC50ZXh0Q29udGVudCA9IGAke3RlbXBTaWdufSR7bS5zdXJmYWNlVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYDtcbiAgICB0aGlzLmVsVGVtcC5jbGFzc05hbWUgPSBgbWV0cmljLXZhbCAke1xuICAgICAgbS5zdXJmYWNlVGVtcEMgPD0gMiA/ICdjcml0JyA6IG0uc3VyZmFjZVRlbXBDID49IDI4ID8gJ3dhcm4nIDogJydcbiAgICB9YDtcblxuICAgIHRoaXMuZWxTdW4udGV4dENvbnRlbnQgPSBgJHttLnN1bmxpZ2h0UGN0fSVgO1xuICAgIHRoaXMuZWxTdW4uY2xhc3NOYW1lID0gYG1ldHJpYy12YWwgJHtcbiAgICAgIG0uc3VubGlnaHRQY3QgPD0gMjUgPyAnY3JpdCcgOiBtLnN1bmxpZ2h0UGN0IDw9IDYwID8gJ3dhcm4nIDogJydcbiAgICB9YDtcblxuICAgIHRoaXMuZWxTdWxmYXRlLnRleHRDb250ZW50ID0gYCR7bS5zdWxmYXRlSW5kZXh9JWA7XG4gICAgdGhpcy5lbFN1bGZhdGUuY2xhc3NOYW1lID0gYG1ldHJpYy12YWwgJHtcbiAgICAgIG0uc3VsZmF0ZUluZGV4ID49IDY1ID8gJ2NyaXQnIDogbS5zdWxmYXRlSW5kZXggPj0gMzAgPyAnd2FybicgOiAnJ1xuICAgIH1gO1xuXG4gICAgdGhpcy5lbEJpby50ZXh0Q29udGVudCA9IGAke20uYmlvZGl2ZXJzaXR5UGN0fSVgO1xuICAgIHRoaXMuZWxCaW8uY2xhc3NOYW1lID0gYG1ldHJpYy12YWwgJHtcbiAgICAgIG0uYmlvZGl2ZXJzaXR5UGN0ID49IDU1ID8gJ2dvb2QnIDogbS5iaW9kaXZlcnNpdHlQY3QgPj0gMzAgPyAnd2FybicgOiAnY3JpdCdcbiAgICB9YDtcblxuICAgIHRoaXMuZWxScC50ZXh0Q29udGVudCA9IGBSUDogJHt0aGlzLnNpbS5ycH1gO1xuXG4gICAgLy8gUGhhc2UgYmFubmVyXG4gICAgY29uc3QgcGhhc2UgPSB0aGlzLnNpbS5nZXRQaGFzZUluZm8oKTtcbiAgICB0aGlzLmVsUGhhc2VLaWNrZXIudGV4dENvbnRlbnQgPSBwaGFzZS5raWNrZXI7XG4gICAgdGhpcy5lbFBoYXNlTmFtZS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNpbS5kZWZsZWN0aW9uUGN0ID49IDEwMCA/ICdUaW1lbGluZSBGcmFjdHVyZWQgXHUwMEI3IFNhZmUgUGFzcycgOiBwaGFzZS5uYW1lO1xuICAgIHRoaXMuZWxQaGFzZURlc2MudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zaW0uZGVmbGVjdGlvblBjdCA+PSAxMDBcbiAgICAgICAgPyAnUGxhbmV0YXJ5IGRlZmVuc2UgZGVmbGVjdGVkIHRoZSAxMCBrbSBhc3Rlcm9pZCBjbGVhciBvZiBFYXJ0aC4gTGF0ZSBDcmV0YWNlb3VzIGVjb3N5c3RlbXMgdGhyaXZlLidcbiAgICAgICAgOiBwaGFzZS5kZXNjcmlwdGlvbjtcblxuICAgIC8vIFRpbWVsaW5lIGJhclxuICAgIHRoaXMuZWxUaW1lUmVhZG91dC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmZvcm1hdFRpbWVsaW5lKCk7XG4gICAgaWYgKCF0aGlzLmlzU2NydWJiaW5nKSB7XG4gICAgICB0aGlzLmVsU2xpZGVyLnZhbHVlID0gdGhpcy5zaW0udGltZWxpbmUudG9GaXhlZCgxKTtcbiAgICB9XG4gICAgdGhpcy5lbFBsYXlCdG4udGV4dENvbnRlbnQgPSB0aGlzLnNpbS50aW1lbGluZSA+PSAxMDBcbiAgICAgID8gJ1JFUExBWSdcbiAgICAgIDogdGhpcy5zaW0ucGF1c2VkXG4gICAgICAgID8gJ1BMQVknXG4gICAgICAgIDogJ1BBVVNFJztcblxuICAgIHRoaXMuZWxSZXBvcnRCdG4uc3R5bGUuZGlzcGxheSA9IHRoaXMuc2ltLnRpbWVsaW5lID49IDk5LjUgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuXG4gICAgLy8gSGlnaGxpZ2h0IGFjdGl2ZSBwaGFzZSB0aWNrXG4gICAgY29uc3QgdGlja3MgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnBoYXNlLXRpY2snKTtcbiAgICBjb25zdCBwaGFzZUlkeCA9IHBoYXNlLmlkID09PSAnbWludXRlcycgPyAwIDogcGhhc2UuaWQgPT09ICdob3VycycgPyAxIDogcGhhc2UuaWQgPT09ICdtb250aHMnID8gMiA6IDM7XG4gICAgdGlja3MuZm9yRWFjaCgoZWwsIGkpID0+IGVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGkgPT09IHBoYXNlSWR4KSk7XG5cbiAgICAvLyBUaXRsZSBtb2RhbCAmIEhVRCB2aXNpYmlsaXR5IHN5bmNcbiAgICBjb25zdCBpc1RpdGxlID0gdGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMuZWxUaXRsZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICBjb25zdCBodWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290Jyk7XG4gICAgaWYgKGh1ZFJvb3QpIGh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgLy8gRG9taW5vIGZlZWRcbiAgICB0aGlzLnJlbmRlckRvbWlub0ZlZWQoKTtcblxuICAgIC8vIEFjdGl2ZSBzY2llbmNlIHBhbmVsIHRhYiAob25seSByZS1yZW5kZXIgd2hlbiBkYXRhIGZpbmdlcnByaW50IGNoYW5nZXMpXG4gICAgdGhpcy5yZW5kZXJBY3RpdmVUYWIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRG9taW5vRmVlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBmcCA9IHRoaXMuc2ltLmRvbWlub2VzLm1hcCgoZCkgPT4gZC5pZCkuam9pbignfCcpO1xuICAgIGlmIChmcCA9PT0gdGhpcy5sYXN0RG9taW5vRmluZ2VycHJpbnQpIHJldHVybjtcbiAgICB0aGlzLmxhc3REb21pbm9GaW5nZXJwcmludCA9IGZwO1xuXG4gICAgdGhpcy5lbERvbWlub0ZlZWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuc2ltLmRvbWlub2VzLnNsaWNlKDAsIDQpKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgZG9taW5vLXBpbGwke2QuaXNGcmFjdHVyZSA/ICcgZnJhY3R1cmUnIDogZC5taXRpZ2F0ZWQgPyAnIG1pdGlnYXRlZCcgOiAnJ31gO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7ZC50aXRsZX08L3N0cm9uZz4ke2QuZGV0YWlsfWA7XG4gICAgICB0aGlzLmVsRG9taW5vRmVlZC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWN0aXZlVGFiKCk6IHZvaWQge1xuICAgIGNvbnN0IGNsYWRlRnAgPSBDTEFERVMubWFwKChjKSA9PiB0aGlzLnNpbS5jbGFkZXNbYy5pZF0ucG9wdWxhdGlvbikuam9pbignLCcpO1xuICAgIGNvbnN0IGZwID0gYCR7dGhpcy5hY3RpdmVUYWJ9fCR7dGhpcy5zaW0ucnB9fCR7Y2xhZGVGcH18JHtbLi4udGhpcy5zaW0uYWN0aXZlVHJhaXRzXS5qb2luKCcsJyl9fCR7dGhpcy5zaW0uaGFuZC5tYXAoKGgpID0+IGguaWQpLmpvaW4oJywnKX18JHt0aGlzLnNpbS5kaXNjb3ZlcmVkRm9zc2lscy5zaXplfXwke3RoaXMuc2ltLmRlZmxlY3Rpb25QY3R9fCR7TWF0aC5mbG9vcih0aGlzLnNpbS50aW1lbGluZSAvIDUpfWA7XG4gICAgaWYgKGZwID09PSB0aGlzLmxhc3RQYW5lbEZpbmdlcnByaW50KSByZXR1cm47XG4gICAgdGhpcy5sYXN0UGFuZWxGaW5nZXJwcmludCA9IGZwO1xuXG4gICAgdGhpcy5lbFBhbmVsQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ3RyYWl0cycpIHtcbiAgICAgIHRoaXMucmVuZGVyVHJhaXRzQW5kQ2xhZGVzKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVRhYiA9PT0gJ2luc2lnaHRzJykge1xuICAgICAgdGhpcy5yZW5kZXJJbnNpZ2h0RGVjaygpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUYWIgPT09ICdmb3NzaWxzJykge1xuICAgICAgdGhpcy5yZW5kZXJGb3NzaWxMaXN0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyRnJhY3R1cmVQYW5lbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJhaXRzQW5kQ2xhZGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGgxID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaDEuY2xhc3NOYW1lID0gJ3NlY3Rpb24taGVhZGluZyc7XG4gICAgaDEuaW5uZXJIVE1MID0gJzxzcGFuPkNMQURFIFNVUlZJVkFMPC9zcGFuPjxzcGFuPlBPUCAlPC9zcGFuPic7XG4gICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChoMSk7XG5cbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBDTEFERVMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zaW0uY2xhZGVzW2NmZy5pZF07XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnY2xhZGUtcm93JztcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjbGFkZS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+JHtjZmcuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNsYWRlLXBjdFwiIHN0eWxlPVwiY29sb3I6JHtzdC5leHRpbmN0ID8gJyNlZjQ0NDQnIDogY2ZnLmNvbG9yfVwiPlxuICAgICAgICAgICAgJHtzdC5leHRpbmN0ID8gJ0VYVElOQ1QnIDogYCR7c3QucG9wdWxhdGlvbn0lYH1cbiAgICAgICAgICA8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2xhZGUtYmFyLWJnXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNsYWRlLWJhci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3N0LnBvcHVsYXRpb259JTsgYmFja2dyb3VuZDoke2NmZy5jb2xvcn07XCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2xhZGUtbWV0YVwiPjxzcGFuPiR7Y2ZnLnJvbGV9PC9zcGFuPjwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZWxQYW5lbEJvZHkuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICBjb25zdCBoMiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGgyLmNsYXNzTmFtZSA9ICdzZWN0aW9uLWhlYWRpbmcnO1xuICAgIGgyLnN0eWxlLm1hcmdpblRvcCA9ICc2cHgnO1xuICAgIGgyLmlubmVySFRNTCA9ICc8c3Bhbj5TVVJWSVZBTCBUUkFJVFM8L3NwYW4+PHNwYW4+VE9HR0xFPC9zcGFuPic7XG4gICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChoMik7XG5cbiAgICBmb3IgKGNvbnN0IHRyIG9mIFRSQUlUUykge1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5zaW0uYWN0aXZlVHJhaXRzLmhhcyh0ci5pZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgdHJhaXQtY2FyZCR7YWN0aXZlID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmFpdC1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYWl0LW5hbWVcIj4ke3RyLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRyYWl0LWRlc2NcIj4ke3RyLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmFpdC1waWxsXCI+JHthY3RpdmUgPyAnQUNUSVZFJyA6IGAke3RyLmNvc3R9IFJQYH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG9rID0gdGhpcy5zaW0udG9nZ2xlVHJhaXQodHIuaWQpO1xuICAgICAgICBpZiAob2spIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW5zaWdodERlY2soKTogdm9pZCB7XG4gICAgY29uc3QgaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGguY2xhc3NOYW1lID0gJ3NlY3Rpb24taGVhZGluZyc7XG4gICAgaC5pbm5lckhUTUwgPSBgPHNwYW4+SU5TSUdIVCBERUNLPC9zcGFuPjxzcGFuPiR7dGhpcy5zaW0ucGxheWVkSW5zaWdodHMuc2l6ZX0gQVBQTElFRDwvc3Bhbj5gO1xuICAgIHRoaXMuZWxQYW5lbEJvZHkuYXBwZW5kQ2hpbGQoaCk7XG5cbiAgICBjb25zdCByZWRyYXdCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICByZWRyYXdCdG4uY2xhc3NOYW1lID0gJ2FjdGlvbi1idG4nO1xuICAgIHJlZHJhd0J0bi50ZXh0Q29udGVudCA9ICdEUkFXIE5FVyBIQU5EICgxMCBSUCknO1xuICAgIHJlZHJhd0J0bi5kaXNhYmxlZCA9IHRoaXMuc2ltLnJwIDwgMTA7XG4gICAgcmVkcmF3QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltLmRlYWxGcmVzaEhhbmQoMTApKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNhcmREcmF3KCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChyZWRyYXdCdG4pO1xuXG4gICAgaWYgKHRoaXMuc2ltLmhhbmQubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZW1wdHkuY2xhc3NOYW1lID0gJ3RyYWl0LWRlc2MnO1xuICAgICAgZW1wdHkudGV4dENvbnRlbnQgPSAnQWxsIHNjaWVudGlmaWMgYnJlYWt0aHJvdWdocyBoYXZlIGJlZW4gaW50ZWdyYXRlZCBpbnRvIHRoaXMgbW9kZWwuJztcbiAgICAgIHRoaXMuZWxQYW5lbEJvZHkuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLnNpbS5oYW5kKSB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZWwuY2xhc3NOYW1lID0gJ2luc2lnaHQtY2FyZCc7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LWNhcmQtaGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LXRpdGxlXCI+JHtjYXJkLnRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LWNvc3RcIj4ke2NhcmQuY29zdH0gUlA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LWRlc2NcIj4ke2NhcmQuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LWVmZmVjdFwiPiR7Y2FyZC5lZmZlY3RUZXh0fTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IHBsYXlCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHBsYXlCdG4uY2xhc3NOYW1lID0gJ2FjdGlvbi1idG4nO1xuICAgICAgcGxheUJ0bi50ZXh0Q29udGVudCA9ICdBUFBMWSBJTlNJR0hUJztcbiAgICAgIHBsYXlCdG4uZGlzYWJsZWQgPSB0aGlzLnNpbS5ycCA8IGNhcmQuY29zdDtcbiAgICAgIHBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnBsYXlJbnNpZ2h0KGNhcmQuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2FyZERyYXcoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBlbC5hcHBlbmRDaGlsZChwbGF5QnRuKTtcbiAgICAgIHRoaXMuZWxQYW5lbEJvZHkuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRm9zc2lsTGlzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaC5jbGFzc05hbWUgPSAnc2VjdGlvbi1oZWFkaW5nJztcbiAgICBoLmlubmVySFRNTCA9IGA8c3Bhbj5CT1VOREFSWSBTSVRFUzwvc3Bhbj48c3Bhbj4ke3RoaXMuc2ltLmRpc2NvdmVyZWRGb3NzaWxzLnNpemV9LyR7Rk9TU0lMX1NJVEVTLmxlbmd0aH08L3NwYW4+YDtcbiAgICB0aGlzLmVsUGFuZWxCb2R5LmFwcGVuZENoaWxkKGgpO1xuXG4gICAgZm9yIChjb25zdCBzaXRlIG9mIEZPU1NJTF9TSVRFUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNpbS50aW1lbGluZSA+PSBzaXRlLnVubG9ja1QgfHwgdGhpcy5zaW0uZGlzY292ZXJlZEZvc3NpbHMuaGFzKHNpdGUuaWQpO1xuICAgICAgY29uc3QgZGlzY292ZXJlZCA9IHRoaXMuc2ltLmRpc2NvdmVyZWRGb3NzaWxzLmhhcyhzaXRlLmlkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBmb3NzaWwtaXRlbSR7ZGlzY292ZXJlZCA/ICcgZGlzY292ZXJlZCcgOiAnJ31gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnN0eWxlLm9wYWNpdHkgPSB1bmxvY2tlZCA/ICcxJyA6ICcwLjQ1JztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJmb3NzaWwtaXRlbS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4+JHtzaXRlLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6JHtkaXNjb3ZlcmVkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnfVwiPlxuICAgICAgICAgICAgJHtkaXNjb3ZlcmVkID8gJ0xPR0dFRCcgOiB1bmxvY2tlZCA/IGArJHtzaXRlLnJld2FyZFJwfSBSUGAgOiBgVD4ke3NpdGUudW5sb2NrVH0lYH1cbiAgICAgICAgICA8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZm9zc2lsLWl0ZW0tbG9jXCI+JHtzaXRlLnJlZ2lvbn08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICghdW5sb2NrZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5vcGVuRm9zc2lsU2l0ZShzaXRlLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhY3R1cmVQYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaC5jbGFzc05hbWUgPSAnc2VjdGlvbi1oZWFkaW5nJztcbiAgICBoLmlubmVySFRNTCA9ICc8c3Bhbj5USU1FTElORSBGUkFDVFVSRTwvc3Bhbj48c3Bhbj5ERUZFTlNFPC9zcGFuPic7XG4gICAgdGhpcy5lbFBhbmVsQm9keS5hcHBlbmRDaGlsZChoKTtcblxuICAgIGNvbnN0IG1ldGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgbWV0ZXIuY2xhc3NOYW1lID0gJ2ZyYWN0dXJlLW1ldGVyLWJveCc7XG4gICAgY29uc3Qgc3RhdHVzRGVzYyA9XG4gICAgICB0aGlzLnNpbS5kZWZsZWN0aW9uUGN0ID49IDEwMFxuICAgICAgICA/ICdCb2xpZGUgZGVmbGVjdGVkIGNsZWFyIG9mIEVhcnRoISBJbXBhY3QgV2ludGVyIGF2ZXJ0ZWQuJ1xuICAgICAgICA6IHRoaXMuc2ltLmRlZmxlY3Rpb25QY3QgPj0gMzhcbiAgICAgICAgICA/ICdTdHJpa2Ugc2hpZnRlZCBvZmYgWXVjYXRhbiBneXBzdW0gc2hlbGZcdTIwMTRzdWxmYXRlIHdpbnRlciBzZXZlcmVseSBibHVudGVkLidcbiAgICAgICAgICA6ICdEaXZlcnQgcmVzZWFyY2ggaW50byBhbHRlcm5hdGUgcHJlLWltcGFjdCBwbGFuZXRhcnkgZGVmZW5zZSB0byBmcmFjdHVyZSB0aGUgS1x1MjAxM1BnIHRpbWVsaW5lLic7XG4gICAgbWV0ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImZyYWN0dXJlLW1ldGVyLWhlYWRcIj5cbiAgICAgICAgPHNwYW4+REVGTEVDVElPTiBERUxUQS1WPC9zcGFuPlxuICAgICAgICA8c3Bhbj4ke3RoaXMuc2ltLmRlZmxlY3Rpb25QY3R9JTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImZyYWN0dXJlLWJhci1iZ1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZnJhY3R1cmUtYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7dGhpcy5zaW0uZGVmbGVjdGlvblBjdH0lXCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJmcmFjdHVyZS1zdGF0dXNcIj4ke3N0YXR1c0Rlc2N9PC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmVsUGFuZWxCb2R5LmFwcGVuZENoaWxkKG1ldGVyKTtcblxuICAgIGZvciAoY29uc3QgcHJvaiBvZiBERUZFTlNFX1BST0pFQ1RTKSB7XG4gICAgICBjb25zdCBmdW5kZWQgPSB0aGlzLnNpbS5mdW5kZWREZWZlbnNlcy5oYXMocHJvai5pZCk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdpbnNpZ2h0LWNhcmQnO1xuICAgICAgY2FyZC5zdHlsZS5ib3JkZXJDb2xvciA9IGZ1bmRlZCA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43KScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zaWdodC1jYXJkLWhlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zaWdodC10aXRsZVwiIHN0eWxlPVwiY29sb3I6I2JhZTZmZFwiPiR7cHJvai5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNpZ2h0LWNvc3RcIiBzdHlsZT1cImNvbG9yOiMzOGJkZjhcIj4ke2Z1bmRlZCA/ICdBQ1RJVkUnIDogYCR7cHJvai5jb3N0fSBSUGB9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zaWdodC1kZXNjXCI+JHtwcm9qLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zaWdodC1lZmZlY3RcIiBzdHlsZT1cImNvbG9yOiMzOGJkZjhcIj4rJHtwcm9qLmRlZmxlY3Rpb25HYWlufSUgRGVmbGVjdGlvbiBcdTAwQjcgLSR7cHJvai5zdWxmYXRlQ3V0fSUgU3VsZmF0ZTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGlmICghZnVuZGVkKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2FjdGlvbi1idG4nO1xuICAgICAgICBidG4uc3R5bGUuYm9yZGVyQ29sb3IgPSAnIzM4YmRmOCc7XG4gICAgICAgIGJ0bi5zdHlsZS5jb2xvciA9ICcjYmFlNmZkJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0RJVkVSVCBSRVNFQVJDSCBGVU5EUyc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRoaXMuc2ltLnJwIDwgcHJvai5jb3N0O1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIGlmICh0aGlzLnNpbS5mdW5kRGVmZW5zZShwcm9qLmlkKSkge1xuICAgICAgICAgICAgdGhpcy5zb3VuZC5wbGF5RGVmZW5zZUxhdW5jaCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZWxQYW5lbEJvZHkuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93UmVwb3J0TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHVzID0gdGhpcy5zaW0uZ2V0VGltZWxpbmVTdGF0dXNMYWJlbCgpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAta2lja2VyJykhLnRleHRDb250ZW50ID0gYEtcdTIwMTNQRyBCT1VOREFSWSBSRVBPUlQgXHUwMEI3ICR7c3RhdHVzfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC10aXRsZScpIS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNpbS5kZWZsZWN0aW9uUGN0ID49IDEwMFxuICAgICAgICA/ICdUSU1FTElORSBGUkFDVFVSRUQ6IElNUEFDVCBBVkVSVEVEJ1xuICAgICAgICA6ICdJTVBBQ1QgV0lOVEVSIFNJTVVMQVRJT04gQ09NUExFVEUnO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1zdW1tYXJ5JykhLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuc2ltLmRlZmxlY3Rpb25QY3QgPj0gMTAwXG4gICAgICAgID8gJ1BsYW5ldGFyeSBkZWZlbnNlIHJlZGlyZWN0ZWQgdGhlIENoaWN4dWx1YiBhc3Rlcm9pZCBzYWZlbHkgcGFzdCBFYXJ0aC4gTm9uLWF2aWFuIGRpbm9zYXVycyBjb250aW51ZSB0aGVpciBNZXNvem9pYyByZWlnbiBhY3Jvc3MgYSBzdW5saXQgcGxhbmV0LidcbiAgICAgICAgOiBgQWNyb3NzIDEwIHllYXJzIG9mIG1vZGVsZWQgc2hvY2t3YXZlcywgcm9jay1yYWluLCBhbmQgc3VsZmF0ZSBkYXJrbmVzcywgZ2xvYmFsIGJpb2RpdmVyc2l0eSBzZXR0bGVkIGF0ICR7dGhpcy5zaW0ubWV0cmljcy5iaW9kaXZlcnNpdHlQY3R9JS4gU21hbGwgYnVycm93aW5nIG1hbW1hbHMsIGJlYWtlZCBhdmlhbiB0aGVyb3BvZHMsIGFuZCBwaW9uZWVyIGZlcm5zIHByb3ZlZCBtb3N0IHJlc2lsaWVudC5gO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1iaW8nKSEudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5tZXRyaWNzLmJpb2RpdmVyc2l0eVBjdH0lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXRlbXAnKSEudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNpbS5tZXRyaWNzLm1pblRlbXBDLnRvRml4ZWQoMSl9XHUwMEIwQ2A7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1mb3NzaWxzJykhLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uZGlzY292ZXJlZEZvc3NpbHMuc2l6ZX0gLyAke0ZPU1NJTF9TSVRFUy5sZW5ndGh9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXN0YXR1cycpIS50ZXh0Q29udGVudCA9IHN0YXR1cztcblxuICAgIGNvbnN0IGxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLWNsYWRlcycpITtcbiAgICBsaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIENMQURFUykge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5jbGFkZXNbY2ZnLmlkXTtcbiAgICAgIGNvbnN0IGxpbmUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGxpbmUuY2xhc3NOYW1lID0gJ3JlcG9ydC1jbGFkZS1saW5lJztcbiAgICAgIGxpbmUuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3Bhbj4ke2NmZy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCIke3N0LmV4dGluY3QgPyAnYmFkZ2UtZXh0aW5jdCcgOiAnYmFkZ2Utc3Vydml2ZWQnfVwiPlxuICAgICAgICAgICR7c3QuZXh0aW5jdCA/ICdFWFRJTkNUICgwJSknIDogYFNVUlZJVkVEICgke3N0LnBvcHVsYXRpb259JSlgfVxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgbGlzdC5hcHBlbmRDaGlsZChsaW5lKTtcbiAgICB9XG5cbiAgICB0aGlzLmVsUmVwb3J0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvL3NvdW5kRW5naW5lJztcbmltcG9ydCB7IEdsb2JlUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9nbG9iZVJlbmRlcmVyJztcbmltcG9ydCB7IENoaWN4dWx1YlNpbSB9IGZyb20gJy4vc2ltL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDbGFkZUlkLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9odWRDb250cm9sbGVyJztcblxuaW50ZXJmYWNlIExpZmV0aW1lUmVjb3JkIHtcbiAgYmVzdFN1cnZpdmFsUGN0OiBudW1iZXI7XG4gIHJ1bnNDb21wbGV0ZWQ6IG51bWJlcjtcbiAgZGVmbGVjdGlvbnNBY2hpZXZlZDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRDogTGlmZXRpbWVSZWNvcmQgPSB7XG4gIGJlc3RTdXJ2aXZhbFBjdDogMCxcbiAgcnVuc0NvbXBsZXRlZDogMCxcbiAgZGVmbGVjdGlvbnNBY2hpZXZlZDogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb2JlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnbG9iZS1jYW52YXMnKTtcblxuICBjb25zdCBzaW0gPSBuZXcgQ2hpY3h1bHViU2ltKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGxldCBodWQ6IEh1ZENvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcbiAgY29uc3QgZ2xvYmUgPSBuZXcgR2xvYmVSZW5kZXJlcihjYW52YXMsIHNpbSwgKHNpdGVJZCkgPT4ge1xuICAgIGh1ZD8ub3BlbkZvc3NpbFNpdGUoc2l0ZUlkKTtcbiAgfSk7XG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgZ2xvYmUsIHNvdW5kKTtcblxuICAvLyBIeWRyYXRlIGxpZmV0aW1lIHBhbGVvZ2VvcGh5c2ljcyByZWNvcmRzIHNhZmVseVxuICBsZXQgcmVjb3JkID0gYXdhaXQgbG9hZFN0YXRlPExpZmV0aW1lUmVjb3JkPignY2hpY3h1bHViX3JlY29yZHMnLCBERUZBVUxUX1JFQ09SRCkuY2F0Y2goXG4gICAgKCkgPT4gKHsgLi4uREVGQVVMVF9SRUNPUkQgfSksXG4gICk7XG4gIGlmICghcmVjb3JkIHx8IHR5cGVvZiByZWNvcmQgIT09ICdvYmplY3QnKSB7XG4gICAgcmVjb3JkID0geyAuLi5ERUZBVUxUX1JFQ09SRCB9O1xuICB9XG5cbiAgc2ltLm9uKCdjb21wbGV0ZWQnLCAoKSA9PiB7XG4gICAgcmVjb3JkID0ge1xuICAgICAgYmVzdFN1cnZpdmFsUGN0OiBNYXRoLm1heChyZWNvcmQuYmVzdFN1cnZpdmFsUGN0IHx8IDAsIHNpbS5tZXRyaWNzLmJpb2RpdmVyc2l0eVBjdCksXG4gICAgICBydW5zQ29tcGxldGVkOiAocmVjb3JkLnJ1bnNDb21wbGV0ZWQgfHwgMCkgKyAxLFxuICAgICAgZGVmbGVjdGlvbnNBY2hpZXZlZDpcbiAgICAgICAgKHJlY29yZC5kZWZsZWN0aW9uc0FjaGlldmVkIHx8IDApICsgKHNpbS5kZWZsZWN0aW9uUGN0ID49IDEwMCA/IDEgOiAwKSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdjaGljeHVsdWJfcmVjb3JkcycsIHJlY29yZCkuY2F0Y2goKCkgPT4ge30pO1xuICB9KTtcblxuICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IGdsb2JlLnJlc2l6ZSgpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBidWlsZFN0YXRlID0gKCk6IEdhbWVIYW5kbGVbJ3N0YXRlJ10gPT4ge1xuICAgIGNvbnN0IGNsYWRlcyA9IHt9IGFzIFJlY29yZDxDbGFkZUlkLCBudW1iZXI+O1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKHNpbS5jbGFkZXMpIGFzIENsYWRlSWRbXSkge1xuICAgICAgY2xhZGVzW2tleV0gPSBzaW0uY2xhZGVzW2tleV0ucG9wdWxhdGlvbjtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgIHNjb3JlOiBzaW0ubWV0cmljcy5iaW9kaXZlcnNpdHlQY3QsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgT2JqZWN0LnZhbHVlcyhzaW0uY2xhZGVzKS5maWx0ZXIoKGMpID0+ICFjLmV4dGluY3QpLmxlbmd0aCksXG4gICAgICB0aW1lbGluZTogTWF0aC5yb3VuZChzaW0udGltZWxpbmUgKiAxMCkgLyAxMCxcbiAgICAgIHBoYXNlOiBzaW0uZ2V0UGhhc2VJbmZvKCkuaWQsXG4gICAgICBwYXVzZWQ6IHNpbS5wYXVzZWQsXG4gICAgICBzcGVlZDogc2ltLnNwZWVkLFxuICAgICAgcnA6IHNpbS5ycCxcbiAgICAgIGRlZmxlY3Rpb25QY3Q6IHNpbS5kZWZsZWN0aW9uUGN0LFxuICAgICAgbWV0cmljczogeyAuLi5zaW0ubWV0cmljcyB9LFxuICAgICAgY2xhZGVzLFxuICAgICAgYWN0aXZlVHJhaXRzOiBbLi4uc2ltLmFjdGl2ZVRyYWl0c10sXG4gICAgICBkaXNjb3ZlcmVkRm9zc2lsczogWy4uLnNpbS5kaXNjb3ZlcmVkRm9zc2lsc10sXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGJ1aWxkU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICAgIGdsb2JlLnJlbmRlcihkdCk7XG4gICAgICB9XG4gICAgICBodWQ/LnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICBodWQ/LnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGh1ZD8uc3luY0FsbCgpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICAgIGdsb2JlLmNlbnRlck9uQ3JhdGVyKCk7XG4gICAgICBodWQ/LnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzaW0ucmVzdGFydCgpO1xuICAgICAgZ2xvYmUuY2VudGVyT25DcmF0ZXIoKTtcbiAgICAgIGh1ZD8uc3luY0FsbCgpO1xuICAgIH0sXG4gICAgc2V0VGltZWxpbmUodDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2NydWJUbyh0KTtcbiAgICAgIGh1ZD8uc3luY0FsbCgpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICBsYXN0VGltZSA9IG5vdztcbiAgICBzaW0uc3RlcChkdCk7XG4gICAgZ2xvYmUucmVuZGVyKGR0KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxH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QUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixDQUFDLElBQUksSUFBSTtBQUFBLFFBQUcsQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUFHLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUN2RCxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUNwRCxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUNwRCxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQUksSUFBSTtBQUFBLFFBQUcsQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUN2RCxDQUFDLElBQUksSUFBSTtBQUFBLFFBQUcsQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUFHLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQUksSUFBSTtBQUFBLE1BQy9DO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxRQUNOLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsTUFDNUU7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLEdBQUcsR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsS0FBSyxHQUFHO0FBQUEsUUFDcEQsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUFHLENBQUMsS0FBSyxHQUFHO0FBQUEsUUFBRyxDQUFDLEtBQUssR0FBRztBQUFBLFFBQUcsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUFHLENBQUMsS0FBSyxHQUFHO0FBQUEsUUFDekQsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLEdBQUcsR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksQ0FBQztBQUFBLFFBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFDdkQsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQ3pELENBQUMsSUFBSSxDQUFDO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxNQUM1QjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsR0FBRyxFQUFFO0FBQUEsUUFDeEQsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLFFBQzVELENBQUMsR0FBRyxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQzdELENBQUMsSUFBSSxHQUFHO0FBQUEsUUFBRyxDQUFDLElBQUksR0FBRztBQUFBLFFBQUcsQ0FBQyxJQUFJLEdBQUc7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUM1RCxDQUFDLElBQUksRUFBRTtBQUFBLFFBQUcsQ0FBQyxJQUFJLEVBQUU7QUFBQSxRQUFHLENBQUMsSUFBSSxFQUFFO0FBQUEsUUFBRyxDQUFDLElBQUksRUFBRTtBQUFBLE1BQ3ZDO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNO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SyxNQUFNLElBQUksV0FBVyxFQUFFLElBQUk7QUFBQSxRQUMxQyxPQUFPLElBQUksYUFBYSxFQUFFO0FBQUEsUUFDMUIsUUFBUSxJQUFJO0FBQUEsUUFDWixPQUFPLElBQUk7QUFBQSxRQUNYLElBQUksSUFBSTtBQUFBLFFBQ1IsZUFBZSxJQUFJO0FBQUEsUUFDbkIsU0FBUyxFQUFFLEdBQUcsSUFBSSxRQUFRO0FBQUEsUUFDMUI7QUFBQSxRQUNBLGNBQWMsQ0FBQyxHQUFHLElBQUksWUFBWTtBQUFBLFFBQ2xDLG1CQUFtQixDQUFDLEdBQUcsSUFBSSxpQkFBaUI7QUFBQSxRQUM1QyxRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXO0FBQUEsTUFDcEI7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksQ0FBQztBQUNuRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLEVBQUU7QUFDWCxnQkFBTSxPQUFPLEVBQUU7QUFBQSxRQUNqQjtBQUNBLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFNBQVM7QUFDYixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTO0FBQ2IsYUFBSyxRQUFRO0FBQUEsTUFDZjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksTUFBTTtBQUNWLGNBQU0sZUFBZTtBQUNyQixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxRQUFRO0FBQ1osY0FBTSxlQUFlO0FBQ3JCLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLFlBQVksR0FBVztBQUNyQixZQUFJLFFBQVEsQ0FBQztBQUNiLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBR0EsUUFBSSxXQUFXLFlBQVksSUFBSTtBQUMvQixVQUFNLE9BQU8sQ0FBQyxRQUFnQjtBQUM1QixZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE9BQVEsTUFBTSxZQUFZLEdBQUksQ0FBQztBQUNqRSxpQkFBVztBQUNYLFVBQUksS0FBSyxFQUFFO0FBQ1gsWUFBTSxPQUFPLEVBQUU7QUFDZiw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgIkV2ZW50RW1pdHRlciJdCn0K
