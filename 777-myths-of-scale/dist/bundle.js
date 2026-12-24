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

  // ../tmp/pf-build-phaser-shim-pmle44/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pmle44/phaser-global-shim.cjs"(exports, module) {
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
    bgm_valley: "assets/audio/bgm_valley.mp3",
    click: "assets/audio/sfx_click.wav",
    build: "assets/audio/sfx_build.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    breakthrough: "assets/audio/sfx_breakthrough.wav",
    event: "assets/audio/sfx_event.wav",
    warn: "assets/audio/sfx_warn.wav",
    victory: "assets/audio/sfx_victory.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    murmurGain = null;
    murmurFilter = null;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "myths_of_scale_muted",
        defaultSfxMinGapMs: 55
      });
    }
    unlockAndStart() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        this.manager.load(AUDIO_TRACKS).then(() => {
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm_valley", { loop: true, volume: 0.42, fadeMs: 900 });
          }
          this.initCrowdAmbience();
        });
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm_valley", { loop: true, volume: 0.42, fadeMs: 600 });
        this.initCrowdAmbience();
      }
    }
    /**
     * Subtle procedural warm crowd murmur + river breeze layered onto the shared
     * AudioContext/bgmGain so mute & unlock work seamlessly.
     */
    initCrowdAmbience() {
      if (this.murmurGain || !this.manager.context || !this.manager.bgmGain) return;
      try {
        const ctx = this.manager.context;
        const bufferSize = ctx.sampleRate * 3;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const out = noiseBuffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.03 * white) / 1.03;
          out[i] = last * 3.2;
        }
        const source = ctx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 340;
        filter.Q.value = 1.4;
        const gain = ctx.createGain();
        gain.gain.value = 0.015;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.manager.bgmGain);
        source.start();
        this.murmurFilter = filter;
        this.murmurGain = gain;
      } catch {
      }
    }
    updateEraAmbience(population) {
      if (!this.murmurGain || !this.murmurFilter || !this.manager.context) return;
      const t = Math.min(1, Math.log10(Math.max(10, population) / 30) / 3.25);
      const now = this.manager.context.currentTime;
      this.murmurGain.gain.setTargetAtTime(0.014 + t * 0.055, now, 0.4);
      this.murmurFilter.frequency.setTargetAtTime(300 + t * 240, now, 0.4);
    }
    playSfx(key) {
      this.manager.playSfx(key, { jitter: 0.04 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/ValleyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var WORLD_WIDTH = 2048;
  var WORLD_HEIGHT = 1024;
  var TARGET_POPULATION = 5e4;
  var BASE_COOPERATION_CAP = 50;
  var ERAS = [
    {
      index: 0,
      kicker: "Era I",
      name: "Warm Campfires",
      minPop: 0,
      ambientTint: 16766888,
      citizenTarget: 14,
      boatCount: 0
    },
    {
      index: 1,
      kicker: "Era II",
      name: "Bustling Village",
      minPop: 150,
      ambientTint: 16771266,
      citizenTarget: 28,
      boatCount: 2
    },
    {
      index: 2,
      kicker: "Era III",
      name: "Sunlit River City",
      minPop: 1500,
      ambientTint: 16774108,
      citizenTarget: 46,
      boatCount: 4
    },
    {
      index: 3,
      kicker: "Era IV",
      name: "Metropolis of Myths",
      minPop: 1e4,
      ambientTint: 16775403,
      citizenTarget: 64,
      boatCount: 6
    }
  ];
  var BUILDINGS = [
    {
      id: "campfire",
      name: "Campfire",
      spriteKey: "bldg_campfire",
      spritePath: "assets/sprites/bldg_campfire.png",
      foodCost: 15,
      tokenCost: 10,
      foodRate: 0,
      cohesionRate: 1.5,
      tokenRate: 0.9,
      growthBonus: 0.12,
      fertileFoodMult: 1,
      summary: "+1.5 Cohesion/s \xB7 +0.9 Tokens/s"
    },
    {
      id: "foraging_camp",
      name: "Foraging Camp",
      spriteKey: "bldg_foraging_camp",
      spritePath: "assets/sprites/bldg_foraging_camp.png",
      foodCost: 20,
      tokenCost: 10,
      foodRate: 4.8,
      cohesionRate: 0.1,
      tokenRate: 0.3,
      growthBonus: 0.14,
      fertileFoodMult: 1.45,
      summary: "+4.8 Food/s (+45% Riverbank)"
    },
    {
      id: "granary",
      name: "Shared Granary",
      spriteKey: "bldg_granary",
      spritePath: "assets/sprites/bldg_granary.png",
      foodCost: 35,
      tokenCost: 30,
      foodRate: 9,
      cohesionRate: 0.9,
      tokenRate: 0.6,
      growthBonus: 0.24,
      fertileFoodMult: 1.3,
      requiredBreakthrough: "symbolic_language",
      summary: "+9.0 Food/s \xB7 +0.9 Cohesion/s"
    },
    {
      id: "trade_post",
      name: "Trade Post",
      spriteKey: "bldg_trade_post",
      spritePath: "assets/sprites/bldg_trade_post.png",
      foodCost: 45,
      tokenCost: 45,
      foodRate: 3.5,
      cohesionRate: 0.5,
      tokenRate: 7.5,
      growthBonus: 0.38,
      fertileFoodMult: 1.15,
      requiredBreakthrough: "barter_tokens",
      summary: "+7.5 Tokens/s \xB7 +3.5 Food/s"
    },
    {
      id: "scribal_hall",
      name: "Scribal Hall",
      spriteKey: "bldg_scribal_hall",
      spritePath: "assets/sprites/bldg_scribal_hall.png",
      foodCost: 75,
      tokenCost: 85,
      foodRate: 2,
      cohesionRate: 2.6,
      tokenRate: 13.5,
      growthBonus: 0.55,
      fertileFoodMult: 1,
      requiredBreakthrough: "written_tallies",
      summary: "+13.5 Tokens/s \xB7 +2.6 Cohesion/s"
    },
    {
      id: "civic_plaza",
      name: "Civic Plaza",
      spriteKey: "bldg_civic_plaza",
      spritePath: "assets/sprites/bldg_civic_plaza.png",
      foodCost: 115,
      tokenCost: 140,
      foodRate: 4,
      cohesionRate: 4.8,
      tokenRate: 18,
      growthBonus: 1.15,
      fertileFoodMult: 1,
      requiredBreakthrough: "civic_laws",
      summary: "+4.8 Cohesion/s \xB7 Metropolis Growth"
    }
  ];
  var BUILDING_MAP = Object.fromEntries(
    BUILDINGS.map((b) => [b.id, b])
  );
  var BREAKTHROUGHS = [
    {
      id: "symbolic_language",
      name: "Symbolic Language",
      foodCost: 22,
      tokenCost: 18,
      newCap: 150,
      minPop: 35,
      summary: "Shared myths and oral storytelling unite strangers beyond kinship, raising cooperation to Dunbar\u2019s Number (150).",
      unlocksText: "Cap -> 150 \xB7 Unlocks Shared Granary \xB7 +1.0 Cohesion/s"
    },
    {
      id: "shared_calendars",
      name: "Shared Calendars",
      foodCost: 50,
      tokenCost: 42,
      newCap: 250,
      requires: "symbolic_language",
      summary: "Lunar and solar festival cycles synchronize planting, harvests, and river-flood readiness across clans.",
      unlocksText: "Cap -> 250 \xB7 +35% Food Output \xB7 Buffers Droughts"
    },
    {
      id: "barter_tokens",
      name: "Barter Tokens",
      foodCost: 80,
      tokenCost: 70,
      newCap: 1e3,
      requires: "shared_calendars",
      summary: "Stamped clay tokens let distant neighbors trade grain and craft goods without personal acquaintance.",
      unlocksText: "Cap -> 1,000 \xB7 Unlocks Trade Post \xB7 +35% Tokens"
    },
    {
      id: "shared_granary_rules",
      name: "Shared Granary Rules",
      foodCost: 135,
      tokenCost: 115,
      newCap: 2500,
      requires: "barter_tokens",
      summary: "Collective storage oaths prevent hoarding during lean seasons and stabilize growing river districts.",
      unlocksText: "Cap -> 2,500 \xB7 -30% Food Upkeep \xB7 +1.2 Cohesion/s"
    },
    {
      id: "written_tallies",
      name: "Written Tallies",
      foodCost: 210,
      tokenCost: 200,
      newCap: 1e4,
      requires: "shared_granary_rules",
      summary: "Cuneiform-style clay ledgers track grain tributes, irrigation rosters, and regional treaties at scale.",
      unlocksText: "Cap -> 10,000 \xB7 Unlocks Scribal Hall \xB7 +45% Tokens"
    },
    {
      id: "civic_laws",
      name: "Civic Laws & Shared Myths",
      foodCost: 340,
      tokenCost: 340,
      newCap: 5e4,
      requires: "written_tallies",
      summary: "Codified charters and grand civic sanctuaries bind fifty thousand strangers into one sunlit river city.",
      unlocksText: "Cap -> 50,000 \xB7 Unlocks Civic Plaza \xB7 Rapid City Growth"
    }
  ];
  var BREAKTHROUGH_MAP = Object.fromEntries(
    BREAKTHROUGHS.map((b) => [b.id, b])
  );
  var VALLEY_PLOTS = [
    // Upper plateau row 1
    { id: 0, x: 460, y: 210, terrain: "plain" },
    { id: 1, x: 690, y: 195, terrain: "plain" },
    { id: 2, x: 920, y: 185, terrain: "plain" },
    { id: 3, x: 1150, y: 185, terrain: "plain" },
    { id: 4, x: 1380, y: 195, terrain: "plain" },
    { id: 5, x: 1600, y: 215, terrain: "plain" },
    // Central plain row 2 (heart of the settlement)
    { id: 6, x: 350, y: 345, terrain: "plain" },
    { id: 7, x: 585, y: 335, terrain: "plain" },
    { id: 8, x: 825, y: 330, terrain: "plain" },
    // Starting Campfire
    { id: 9, x: 1065, y: 330, terrain: "plain" },
    { id: 10, x: 1305, y: 335, terrain: "plain" },
    { id: 11, x: 1545, y: 345, terrain: "plain" },
    { id: 12, x: 1755, y: 355, terrain: "plain" },
    // North fertile riverbank row 3 (bonus Food)
    { id: 13, x: 440, y: 495, terrain: "fertile" },
    { id: 14, x: 690, y: 535, terrain: "fertile" },
    // Starting Foraging Camp
    { id: 15, x: 955, y: 492, terrain: "fertile" },
    { id: 16, x: 1215, y: 455, terrain: "fertile" },
    { id: 17, x: 1470, y: 445, terrain: "fertile" },
    // South fertile riverbank & terrace row 4
    { id: 18, x: 580, y: 865, terrain: "fertile" },
    { id: 19, x: 855, y: 875, terrain: "fertile" },
    { id: 20, x: 1135, y: 845, terrain: "fertile" },
    { id: 21, x: 1405, y: 835, terrain: "fertile" }
  ];
  var SOCIAL_EVENTS = [
    {
      id: "rival_migration",
      kicker: "Migration Event",
      title: "Rival Band at the Riverbend",
      body: "A neighboring foraging clan arrives seeking water and hearth-fire. Welcoming them swells your numbers, but unfamiliar customs test local trust.",
      minEra: 0,
      choices: [
        {
          label: "Share the Hearth & Welcome Them",
          effectSummary: "+25% Population \xB7 +20 Tokens \xB7 -10 Cohesion",
          popDelta: 0.25,
          tokenDelta: 20,
          cohesionDelta: -10
        },
        {
          label: "Exchange Gifts & Form an Alliance",
          effectSummary: "-20 Food \xB7 +14 Cohesion \xB7 +15 Tokens",
          foodDelta: -20,
          cohesionDelta: 14,
          tokenDelta: 15
        }
      ]
    },
    {
      id: "harvest_festival",
      kicker: "Seasonal Opportunity",
      title: "Golden Silt Harvest",
      body: "Rich river silt yields an abundant harvest of wild barley and figs. Elders ask whether to hold a uniting myth-festival or fill the stores.",
      minEra: 0,
      choices: [
        {
          label: "Host a Grand Storytelling Feast",
          effectSummary: "+18 Cohesion \xB7 +25 Tokens",
          cohesionDelta: 18,
          tokenDelta: 25
        },
        {
          label: "Seal the Surplus in Clay Jars",
          effectSummary: "+65 Food \xB7 +5 Cohesion",
          foodDelta: 65,
          cohesionDelta: 5
        }
      ]
    },
    {
      id: "faction_split",
      kicker: "Social Friction",
      title: "Whispered Faction Split",
      body: "Rumors spread across the outer shelters that inner-circle elders keep the choicest river plots. Without mediation, families may break away.",
      minEra: 0,
      choices: [
        {
          label: "Hold an Open Council & Redistribute",
          effectSummary: "-25 Food \xB7 -15 Tokens \xB7 +16 Cohesion",
          foodDelta: -25,
          tokenDelta: -15,
          cohesionDelta: 16
        },
        {
          label: "Invoke Ancestral Myths of Unity",
          effectSummary: "-12 Cohesion \xB7 +35 Tokens",
          cohesionDelta: -12,
          tokenDelta: 35
        }
      ]
    },
    {
      id: "drought",
      kicker: "Environmental Crisis",
      title: "Dry Winds Over the Valley",
      body: "Summer rains arrive late and the turquoise river runs shallow. Families look to the community leaders for calm coordination.",
      minEra: 0,
      choices: [
        {
          label: "Enforce Fair Rationing Rules",
          effectSummary: "-35 Food \xB7 +10 Cohesion",
          foodDelta: -35,
          cohesionDelta: 10
        },
        {
          label: "Barter Tokens with Upstream Clans",
          effectSummary: "-35 Tokens \xB7 +45 Food",
          tokenDelta: -35,
          foodDelta: 45
        }
      ]
    },
    {
      id: "wandering_bards",
      kicker: "Cultural Milestone",
      title: "Chants of the River Founders",
      body: "Traveling singers compose a rhythmic fresco-ballad about your valley\u2019s shared origins, drawing curious traders and pilgrims.",
      minEra: 1,
      choices: [
        {
          label: "Sponsor the Singers at Every Plaza",
          effectSummary: "-30 Tokens \xB7 +20 Cohesion \xB7 +18% Population",
          tokenDelta: -30,
          cohesionDelta: 20,
          popDelta: 0.18
        },
        {
          label: "Inscribe the Myth on Clay Tablets",
          effectSummary: "+60 Tokens \xB7 +8 Cohesion",
          tokenDelta: 60,
          cohesionDelta: 8
        }
      ]
    },
    {
      id: "token_dispute",
      kicker: "Trade Crisis",
      title: "Counterfeit Clay Tokens",
      body: "Merchants discover unstamped clay tokens circulating near the river docks, threatening faith in regional barter.",
      minEra: 1,
      choices: [
        {
          label: "Issue Official Lapis-Stamped Seals",
          effectSummary: "-40 Tokens \xB7 +16 Cohesion",
          tokenDelta: -40,
          cohesionDelta: 16
        },
        {
          label: "Declare a One-Time Market Jubilee",
          effectSummary: "-45 Food \xB7 +55 Tokens \xB7 +6 Cohesion",
          foodDelta: -45,
          tokenDelta: 55,
          cohesionDelta: 6
        }
      ]
    },
    {
      id: "pilgrim_caravan",
      kicker: "Metropolis Boom",
      title: "Caravan of the Sunlit River",
      body: "Word of your peaceful civic laws reaches distant valleys. Thousands of artisans and river-folk ask to settle beneath your banners.",
      minEra: 2,
      choices: [
        {
          label: "Grant Civic Charters to All Arrivals",
          effectSummary: "+30% Population \xB7 +80 Tokens \xB7 -8 Cohesion",
          popDelta: 0.3,
          tokenDelta: 80,
          cohesionDelta: -8
        },
        {
          label: "Welcome Artisans & Share Granary Bread",
          effectSummary: "-70 Food \xB7 +15% Population \xB7 +14 Cohesion",
          foodDelta: -70,
          popDelta: 0.15,
          cohesionDelta: 14
        }
      ]
    }
  ];

  // src/scenes/ValleyScene.ts
  var ValleyScene = class extends import_phaser.default.Scene {
    sim;
    onPlotClick;
    bgImage;
    roadGraphics;
    eraOverlay;
    plotMarkers = /* @__PURE__ */ new Map();
    plotRings = /* @__PURE__ */ new Map();
    buildingVisuals = /* @__PURE__ */ new Map();
    citizens = [];
    boats = [];
    selectedBuildType = null;
    selectedPlotId = null;
    animTime = 0;
    // Bindable resize handler so shutdown cleans up cleanly
    resizeHandler;
    constructor() {
      super({ key: "ValleyScene" });
    }
    bindController(sim, onPlotClick) {
      this.sim = sim;
      this.onPlotClick = onPlotClick;
    }
    setSelectedBuildType(type) {
      this.selectedBuildType = type;
      this.refreshPlotMarkers();
    }
    setSelectedPlot(plotId) {
      this.selectedPlotId = plotId;
      this.refreshPlotMarkers();
    }
    preload() {
      this.load.image("river_valley", "assets/backgrounds/river_valley.png");
      for (const b of BUILDINGS) {
        this.load.image(b.spriteKey, b.spritePath);
      }
    }
    create() {
      this.plotMarkers.clear();
      this.plotRings.clear();
      this.buildingVisuals.clear();
      this.citizens = [];
      this.boats = [];
      this.animTime = 0;
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "river_valley");
      this.bgImage.setDepth(0);
      this.roadGraphics = this.add.graphics();
      this.roadGraphics.setDepth(2);
      for (const plot of VALLEY_PLOTS) {
        const container = this.add.container(plot.x, plot.y);
        container.setDepth(4);
        const isFertile = plot.terrain === "fertile";
        const fill = isFertile ? 3903324 : 13933127;
        const stroke = isFertile ? 10285240 : 16773314;
        const disc = this.add.ellipse(0, 12, 92, 54, fill, 0.28);
        disc.setStrokeStyle(2.5, stroke, 0.72);
        const ring = this.add.ellipse(0, 12, 102, 62, 16109665, 0);
        ring.setStrokeStyle(3, 16766310, 0.92);
        ring.setVisible(false);
        const diamond = this.add.polygon(0, 12, [0, -8, 10, 0, 0, 8, -10, 0], stroke, 0.75);
        container.add([disc, ring, diamond]);
        container.setSize(106, 72);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", () => {
          if (this.onPlotClick) this.onPlotClick(plot.id);
        });
        container.on("pointerover", () => {
          if (!this.sim.buildings.has(plot.id)) {
            disc.setFillStyle(fill, 0.5);
          }
        });
        container.on("pointerout", () => {
          disc.setFillStyle(fill, 0.28);
        });
        this.plotMarkers.set(plot.id, container);
        this.plotRings.set(plot.id, ring);
      }
      this.eraOverlay = this.add.rectangle(
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2,
        WORLD_WIDTH,
        WORLD_HEIGHT,
        16765590,
        0.08
      );
      this.eraOverlay.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.eraOverlay.setDepth(40);
      this.syncAllBuildings();
      this.syncEraVisuals();
      this.refreshPlotMarkers();
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      const onReset = () => {
        this.syncAllBuildings();
        this.syncEraVisuals();
        this.refreshPlotMarkers();
      };
      const onPlaced = (b) => {
        this.addBuildingVisual(b, true);
        this.drawRoads();
        this.refreshPlotMarkers();
      };
      const onUpgraded = (b) => {
        this.updateBuildingVisual(b);
        this.spawnGoldenBurst(this.getPlotPos(b.plotId).x, this.getPlotPos(b.plotId).y - 16, 14);
      };
      const onRemoved = (plotId) => {
        this.removeBuildingVisual(plotId);
        this.drawRoads();
        this.refreshPlotMarkers();
      };
      const onEra = () => {
        this.syncEraVisuals();
        this.spawnGoldenBurst(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.36, 26);
      };
      const onBreakthrough = () => {
        this.spawnGoldenBurst(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.34, 24);
      };
      this.sim.on("reset", onReset);
      this.sim.on("building-placed", onPlaced);
      this.sim.on("building-upgraded", onUpgraded);
      this.sim.on("building-removed", onRemoved);
      this.sim.on("era-changed", onEra);
      this.sim.on("breakthrough-unlocked", onBreakthrough);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.sim.off("reset", onReset);
        this.sim.off("building-placed", onPlaced);
        this.sim.off("building-upgraded", onUpgraded);
        this.sim.off("building-removed", onRemoved);
        this.sim.off("era-changed", onEra);
        this.sim.off("breakthrough-unlocked", onBreakthrough);
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.1, delta / 1e3);
      this.animTime += dt;
      if (this.sim) {
        this.sim.step(dt);
      }
      for (const vis of this.buildingVisuals.values()) {
        if (vis.glow) {
          vis.glow.setAlpha(0.2 + Math.sin(this.animTime * 6 + vis.plotId) * 0.08);
          const s = 1 + Math.sin(this.animTime * 4.5 + vis.plotId) * 0.06;
          vis.glow.setScale(s);
        }
      }
      this.updateCitizens(dt);
      this.updateBoats(dt);
    }
    updateCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      const scaleX = viewW / WORLD_WIDTH;
      const scaleY = viewH / WORLD_HEIGHT;
      const zoom = Math.max(scaleX, scaleY);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT * 0.49);
    }
    getPlotPos(plotId) {
      const p = VALLEY_PLOTS.find((v) => v.id === plotId);
      return p ? { x: p.x, y: p.y } : { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
    }
    syncAllBuildings() {
      for (const vis of this.buildingVisuals.values()) {
        vis.container.destroy();
      }
      this.buildingVisuals.clear();
      for (const placed of this.sim.buildings.values()) {
        this.addBuildingVisual(placed, false);
      }
      this.drawRoads();
    }
    addBuildingVisual(placed, animatePop) {
      const pos = this.getPlotPos(placed.plotId);
      const def = BUILDING_MAP[placed.type];
      const container = this.add.container(pos.x, pos.y);
      container.setDepth(10 + Math.floor(pos.y / 10));
      const shadow = this.add.ellipse(0, 26, 126, 56, 2364429, 0.28);
      container.add(shadow);
      const halo = this.add.arc(0, 14, 62, 0, 360, false, 15909198, 0.14);
      halo.setStrokeStyle(3, 15909198, 0.85);
      halo.setVisible(false);
      container.add(halo);
      let glow;
      if (placed.type === "campfire" || placed.type === "civic_plaza") {
        const glowColor = placed.type === "campfire" ? 16751421 : 5756635;
        glow = this.add.arc(0, 4, 68, 0, 360, false, glowColor, 0.22);
        glow.setBlendMode(import_phaser.default.BlendModes.ADD);
        container.add(glow);
      }
      const sprite = this.add.image(0, -14, def.spriteKey);
      const scale = placed.type === "civic_plaza" ? 0.62 : 0.54;
      sprite.setScale(scale);
      container.add(sprite);
      const pips = [];
      for (let i = 0; i < 3; i++) {
        const pip = this.add.arc(-18 + i * 18, 44, 6, 0, 360, false, 16238920, 1);
        pip.setStrokeStyle(2, 3021586, 1);
        pip.setVisible(i < placed.level);
        container.add(pip);
        pips.push(pip);
      }
      container.setSize(128, 118);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        if (this.onPlotClick) this.onPlotClick(placed.plotId);
      });
      this.buildingVisuals.set(placed.plotId, {
        plotId: placed.plotId,
        container,
        sprite,
        halo,
        pips,
        glow
      });
      if (animatePop) {
        container.setScale(0.35);
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 280,
          ease: "Back.easeOut"
        });
        this.spawnGoldenBurst(pos.x, pos.y - 10, 12);
      }
    }
    updateBuildingVisual(placed) {
      const vis = this.buildingVisuals.get(placed.plotId);
      if (!vis) return;
      vis.pips.forEach((pip, idx) => pip.setVisible(idx < placed.level));
      const baseScale = placed.type === "civic_plaza" ? 0.62 : 0.54;
      const targetScale = baseScale + (placed.level - 1) * 0.04;
      this.tweens.add({
        targets: vis.sprite,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 240,
        ease: "Back.easeOut"
      });
    }
    removeBuildingVisual(plotId) {
      const vis = this.buildingVisuals.get(plotId);
      if (!vis) return;
      vis.container.destroy();
      this.buildingVisuals.delete(plotId);
    }
    refreshPlotMarkers() {
      const buildMode = this.selectedBuildType !== null;
      for (const plot of VALLEY_PLOTS) {
        const marker = this.plotMarkers.get(plot.id);
        const ring = this.plotRings.get(plot.id);
        const occupied = this.sim.buildings.has(plot.id);
        if (marker) {
          marker.setVisible(!occupied);
          marker.setAlpha(buildMode ? 1 : 0.55);
        }
        if (ring) {
          ring.setVisible(!occupied && buildMode);
        }
        const vis = this.buildingVisuals.get(plot.id);
        if (vis) {
          vis.halo.setVisible(this.selectedPlotId === plot.id);
        }
      }
    }
    drawRoads() {
      this.roadGraphics.clear();
      const list = Array.from(this.sim.buildings.values());
      if (list.length < 2) return;
      const roadColor = this.sim.era >= 2 ? 15323040 : 13146466;
      const roadAlpha = this.sim.era >= 2 ? 0.62 : 0.36;
      const roadWidth = this.sim.era >= 2 ? 12 : 7;
      this.roadGraphics.lineStyle(roadWidth, roadColor, roadAlpha);
      for (let i = 0; i < list.length; i++) {
        const a = this.getPlotPos(list[i].plotId);
        const neighbors = list.filter((other, idx) => idx !== i).map((other) => {
          const b = this.getPlotPos(other.plotId);
          return { pos: b, dist: import_phaser.default.Math.Distance.Between(a.x, a.y, b.x, b.y) };
        }).filter((n) => n.dist < 420 && (a.y < 600 && n.pos.y < 600 || a.y > 600 && n.pos.y > 600)).sort((m, n) => m.dist - n.dist).slice(0, 2);
        for (const n of neighbors) {
          this.roadGraphics.beginPath();
          this.roadGraphics.moveTo(a.x, a.y + 18);
          this.roadGraphics.lineTo(n.pos.x, n.pos.y + 18);
          this.roadGraphics.strokePath();
        }
      }
    }
    syncEraVisuals() {
      const eraDef = ERAS[this.sim.era] ?? ERAS[0];
      if (this.eraOverlay) {
        this.eraOverlay.setFillStyle(eraDef.ambientTint, this.sim.era === 0 ? 0.05 : 0.1 + this.sim.era * 0.03);
      }
      while (this.citizens.length < eraDef.citizenTarget) {
        this.spawnCitizen();
      }
      while (this.citizens.length > eraDef.citizenTarget) {
        const c = this.citizens.pop();
        c?.graphics.destroy();
      }
      while (this.boats.length < eraDef.boatCount) {
        this.spawnBoat(this.boats.length);
      }
      while (this.boats.length > eraDef.boatCount) {
        const b = this.boats.pop();
        b?.graphics.destroy();
      }
      this.drawRoads();
    }
    spawnCitizen() {
      const buildingPlots = Array.from(this.sim.buildings.keys());
      const startPlot = buildingPlots.length > 0 ? buildingPlots[Math.floor(Math.random() * buildingPlots.length)] : 8;
      const startPos = this.getPlotPos(startPlot);
      const x = startPos.x + import_phaser.default.Math.Between(-60, 60);
      const y = startPos.y + import_phaser.default.Math.Between(-30, 40);
      const palette = [1786741, 13130290, 2463388, 15116325, 8141610];
      const tunicColor = palette[Math.floor(Math.random() * palette.length)];
      const container = this.add.container(x, y);
      container.setDepth(28);
      const shadow = this.add.ellipse(0, 7, 12, 6, 2364429, 0.35);
      const body = this.add.polygon(0, 0, [-5, 6, 5, 6, 3, -6, -3, -6], tunicColor, 1);
      body.setStrokeStyle(1.5, 3021586, 1);
      const head = this.add.arc(0, -10, 4, 0, 360, false, 15911067, 1);
      head.setStrokeStyle(1.5, 3021586, 1);
      container.add([shadow, body, head]);
      const target = this.pickCitizenTarget();
      this.citizens.push({
        graphics: container,
        x,
        y,
        targetX: target.x,
        targetY: target.y,
        speed: import_phaser.default.Math.Between(34, 58),
        bobPhase: Math.random() * Math.PI * 2
      });
    }
    pickCitizenTarget() {
      const keys = Array.from(this.sim.buildings.keys());
      const plotId = keys.length > 0 && Math.random() < 0.8 ? keys[Math.floor(Math.random() * keys.length)] : VALLEY_PLOTS[Math.floor(Math.random() * 17)].id;
      const pos = this.getPlotPos(plotId);
      return {
        x: pos.x + import_phaser.default.Math.Between(-75, 75),
        y: Math.min(545, pos.y + import_phaser.default.Math.Between(-25, 45))
      };
    }
    updateCitizens(dt) {
      const speedMult = this.sim.screen === "playing" ? Math.max(0.35, this.sim.speed) : 0.7;
      for (const c of this.citizens) {
        const dx = c.targetX - c.x;
        const dy = c.targetY - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          const next = this.pickCitizenTarget();
          c.targetX = next.x;
          c.targetY = next.y;
        } else {
          const step = c.speed * speedMult * dt;
          c.x += dx / dist * step;
          c.y += dy / dist * step;
        }
        c.bobPhase += dt * 9 * speedMult;
        c.graphics.setPosition(c.x, c.y + Math.sin(c.bobPhase) * 1.8);
        c.graphics.setDepth(12 + Math.floor(c.y / 10));
      }
    }
    sampleRiverCurve(t) {
      const x = t * WORLD_WIDTH;
      const y = 635 + Math.sin(t * Math.PI * 2.15 + 0.35) * 98 - (t - 0.5) * 35;
      return { x, y };
    }
    spawnBoat(idx) {
      const t = (idx * 0.21 + 0.1) % 1;
      const pos = this.sampleRiverCurve(t);
      const dir = idx % 2 === 0 ? 1 : -1;
      const container = this.add.container(pos.x, pos.y);
      container.setDepth(8);
      const hull = this.add.polygon(0, 0, [-20, 0, -12, 8, 12, 8, 20, 0, 12, -5, -12, -5], 10243620, 1);
      hull.setStrokeStyle(2, 3021586, 1);
      const sail = this.add.polygon(0, -11, [-10, 6, 10, 6, 7, -9, -7, -9], 16314072, 1);
      sail.setStrokeStyle(1.5, 1786741, 1);
      const stripe = this.add.rectangle(0, -10, 16, 4, 1786741, 1);
      container.add([hull, sail, stripe]);
      this.boats.push({
        graphics: container,
        t,
        speed: 0.025 + Math.random() * 0.014,
        direction: dir
      });
    }
    updateBoats(dt) {
      const speedMult = this.sim.screen === "playing" ? Math.max(0.3, this.sim.speed) : 0.6;
      for (const b of this.boats) {
        b.t += b.direction * b.speed * speedMult * dt;
        if (b.t > 1.04) b.t = -0.04;
        if (b.t < -0.04) b.t = 1.04;
        const pos = this.sampleRiverCurve(b.t);
        const ahead = this.sampleRiverCurve(b.t + 0.01 * b.direction);
        b.graphics.setPosition(pos.x, pos.y);
        b.graphics.setRotation(Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 0.35);
      }
    }
    spawnGoldenBurst(x, y, count) {
      const colors = [16238920, 2463388, 13130290, 16774614];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.3;
        const dist = import_phaser.default.Math.Between(36, 95);
        const color = colors[i % colors.length];
        const shard = this.add.polygon(x, y, [0, -6, 6, 0, 0, 6, -6, 0], color, 1);
        shard.setStrokeStyle(1.5, 3021586, 0.9);
        shard.setDepth(50);
        this.tweens.add({
          targets: shard,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 18,
          alpha: 0,
          scale: 0.3,
          angle: import_phaser.default.Math.Between(-180, 180),
          duration: 620,
          ease: "Cubic.easeOut",
          onComplete: () => shard.destroy()
        });
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim.ts
  var SettlementSim = class extends eventemitter3_default {
    screen = "title";
    population = 38;
    peakPopulation = 38;
    cooperationCap = BASE_COOPERATION_CAP;
    food = 65;
    cohesion = 80;
    tokens = 30;
    foodRate = 0;
    cohesionRate = 0;
    tokenRate = 0;
    popRate = 0;
    era = 0;
    frictionActive = false;
    frictionWarning = false;
    speed = 1;
    elapsedSeconds = 0;
    unlocked = /* @__PURE__ */ new Set();
    buildings = /* @__PURE__ */ new Map();
    activeEvent = null;
    eventCooldown = 26;
    eventCounter = 0;
    lastWarnedFriction = false;
    constructor() {
      super();
      this.reset("title");
    }
    reset(initialScreen = "playing") {
      this.screen = initialScreen;
      this.population = 38;
      this.peakPopulation = 38;
      this.cooperationCap = BASE_COOPERATION_CAP;
      this.food = 65;
      this.cohesion = 80;
      this.tokens = 30;
      this.era = 0;
      this.frictionActive = false;
      this.frictionWarning = false;
      this.speed = 1;
      this.elapsedSeconds = 0;
      this.unlocked.clear();
      this.buildings.clear();
      this.activeEvent = null;
      this.eventCooldown = 26;
      this.eventCounter = 0;
      this.lastWarnedFriction = false;
      this.buildings.set(8, { plotId: 8, type: "campfire", level: 1 });
      this.buildings.set(14, { plotId: 14, type: "foraging_camp", level: 1 });
      this.recomputeRates();
      this.emit("reset");
      this.emit("state", this.getSnapshot());
    }
    startRun() {
      this.reset("playing");
    }
    setSpeed(speed) {
      this.speed = speed;
      this.emit("state", this.getSnapshot());
    }
    getUpgradeCost(building) {
      const def = BUILDING_MAP[building.type];
      const mult = building.level === 1 ? 1.45 : 2.2;
      return {
        food: Math.round(def.foodCost * mult),
        tokens: Math.round(def.tokenCost * mult)
      };
    }
    canAfford(foodCost, tokenCost) {
      return this.food >= foodCost && this.tokens >= tokenCost;
    }
    isBuildingUnlocked(type) {
      const def = BUILDING_MAP[type];
      return !def.requiredBreakthrough || this.unlocked.has(def.requiredBreakthrough);
    }
    placeBuilding(plotId, type) {
      if (this.screen !== "playing") return false;
      const plot = VALLEY_PLOTS.find((p) => p.id === plotId);
      if (!plot || this.buildings.has(plotId)) return false;
      if (!this.isBuildingUnlocked(type)) return false;
      const def = BUILDING_MAP[type];
      if (!this.canAfford(def.foodCost, def.tokenCost)) return false;
      this.food -= def.foodCost;
      this.tokens -= def.tokenCost;
      const placed = { plotId, type, level: 1 };
      this.buildings.set(plotId, placed);
      this.recomputeRates();
      this.emit("building-placed", placed);
      this.emit("state", this.getSnapshot());
      return true;
    }
    upgradeBuilding(plotId) {
      if (this.screen !== "playing") return false;
      const placed = this.buildings.get(plotId);
      if (!placed || placed.level >= 3) return false;
      const cost = this.getUpgradeCost(placed);
      if (!this.canAfford(cost.food, cost.tokens)) return false;
      this.food -= cost.food;
      this.tokens -= cost.tokens;
      placed.level += 1;
      this.recomputeRates();
      this.emit("building-upgraded", placed);
      this.emit("state", this.getSnapshot());
      return true;
    }
    removeBuilding(plotId) {
      if (this.screen !== "playing") return false;
      const placed = this.buildings.get(plotId);
      if (!placed) return false;
      if (this.buildings.size <= 1) return false;
      const def = BUILDING_MAP[placed.type];
      this.food += Math.round(def.foodCost * 0.45);
      this.tokens += Math.round(def.tokenCost * 0.45);
      this.buildings.delete(plotId);
      this.recomputeRates();
      this.emit("building-removed", plotId);
      this.emit("state", this.getSnapshot());
      return true;
    }
    canUnlockBreakthrough(id) {
      if (this.unlocked.has(id)) return { ok: false, reason: "Unlocked" };
      const def = BREAKTHROUGH_MAP[id];
      if (def.requires && !this.unlocked.has(def.requires)) {
        return { ok: false, reason: `Requires ${BREAKTHROUGH_MAP[def.requires].name}` };
      }
      if (def.minPop && this.population < def.minPop) {
        return { ok: false, reason: `Reach ${def.minPop} residents` };
      }
      if (!this.canAfford(def.foodCost, def.tokenCost)) {
        return { ok: false, reason: "Need more Food or Tokens" };
      }
      return { ok: true };
    }
    hasAffordableBreakthrough() {
      return BREAKTHROUGHS.some((b) => this.canUnlockBreakthrough(b.id).ok);
    }
    unlockBreakthrough(id) {
      if (this.screen !== "playing") return false;
      const check = this.canUnlockBreakthrough(id);
      if (!check.ok) return false;
      const def = BREAKTHROUGH_MAP[id];
      this.food -= def.foodCost;
      this.tokens -= def.tokenCost;
      this.unlocked.add(id);
      this.cooperationCap = Math.max(this.cooperationCap, def.newCap);
      this.cohesion = Math.min(100, this.cohesion + 14);
      this.recomputeRates();
      this.emit("breakthrough-unlocked", def);
      this.emit("state", this.getSnapshot());
      return true;
    }
    resolveEvent(choiceIndex) {
      if (!this.activeEvent) return false;
      const choice = this.activeEvent.choices[choiceIndex];
      if (!choice) return false;
      if (choice.foodDelta) {
        let delta = choice.foodDelta;
        if (delta < 0 && this.unlocked.has("shared_calendars")) {
          delta = Math.round(delta * 0.72);
        }
        this.food = Math.max(0, this.food + delta);
      }
      if (choice.tokenDelta) {
        this.tokens = Math.max(0, this.tokens + choice.tokenDelta);
      }
      if (choice.cohesionDelta) {
        this.cohesion = Math.max(0, Math.min(100, this.cohesion + choice.cohesionDelta));
      }
      if (choice.popDelta) {
        const gained = Math.max(6, Math.round(this.population * choice.popDelta));
        this.population = Math.min(TARGET_POPULATION, this.population + gained);
        this.peakPopulation = Math.max(this.peakPopulation, this.population);
      }
      this.activeEvent = null;
      this.recomputeRates();
      this.checkEndConditions();
      this.emit("event-resolved");
      this.emit("state", this.getSnapshot());
      return true;
    }
    step(dtSeconds, ignoreSpeed = false) {
      if (this.screen !== "playing" || this.activeEvent) return;
      const mult = ignoreSpeed ? 1 : this.speed;
      if (mult <= 0) return;
      const dt = Math.min(0.25, Math.max(0, dtSeconds)) * mult;
      if (dt <= 0) return;
      this.elapsedSeconds += dt;
      this.recomputeRates();
      this.food = Math.max(0, this.food + this.foodRate * dt);
      this.tokens = Math.max(0, this.tokens + this.tokenRate * dt);
      this.cohesion = Math.max(0, Math.min(100, this.cohesion + this.cohesionRate * dt));
      this.population = Math.max(10, Math.min(TARGET_POPULATION, this.population + this.popRate * dt));
      this.peakPopulation = Math.max(this.peakPopulation, Math.floor(this.population));
      const nextEra = this.computeEraForPopulation(this.population);
      if (nextEra > this.era) {
        this.era = nextEra;
        this.cohesion = Math.min(100, this.cohesion + 10);
        this.emit("era-changed", ERAS[this.era]);
      }
      if (this.frictionActive && !this.lastWarnedFriction) {
        this.lastWarnedFriction = true;
        this.emit("friction-started");
      } else if (!this.frictionActive) {
        this.lastWarnedFriction = false;
      }
      this.eventCooldown -= dt;
      if (this.eventCooldown <= 0) {
        this.triggerNextEvent();
        this.eventCooldown = 34;
      }
      this.checkEndConditions();
      this.emit("state", this.getSnapshot());
    }
    sim(seconds) {
      const stepSize = 0.1;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4 && this.screen === "playing" && !this.activeEvent) {
        const chunk = Math.min(stepSize, remaining);
        this.step(chunk, true);
        remaining -= chunk;
      }
    }
    triggerNextEvent() {
      const eligible = SOCIAL_EVENTS.filter((e) => e.minEra <= this.era);
      if (eligible.length === 0) return;
      const ev = eligible[this.eventCounter % eligible.length];
      this.eventCounter += 1;
      this.activeEvent = ev;
      this.emit("event-triggered", ev);
    }
    computeEraForPopulation(pop) {
      let idx = 0;
      for (const e of ERAS) {
        if (pop >= e.minPop) idx = e.index;
      }
      return idx;
    }
    recomputeRates() {
      let foodProd = 1.6;
      let tokenProd = 0.5;
      let cohesionProd = 0.4;
      let growthMult = 1;
      for (const placed of this.buildings.values()) {
        const def = BUILDING_MAP[placed.type];
        const plot = VALLEY_PLOTS.find((p) => p.id === placed.plotId);
        const lvlMult = 1 + (placed.level - 1) * 0.65;
        const fertileMult = plot?.terrain === "fertile" ? def.fertileFoodMult : 1;
        foodProd += def.foodRate * lvlMult * fertileMult;
        tokenProd += def.tokenRate * lvlMult;
        cohesionProd += def.cohesionRate * lvlMult;
        growthMult += def.growthBonus * lvlMult;
      }
      if (this.unlocked.has("symbolic_language")) cohesionProd += 1;
      if (this.unlocked.has("shared_calendars")) foodProd *= 1.35;
      if (this.unlocked.has("barter_tokens")) tokenProd *= 1.35;
      if (this.unlocked.has("shared_granary_rules")) cohesionProd += 1.2;
      if (this.unlocked.has("written_tallies")) tokenProd *= 1.45;
      if (this.unlocked.has("civic_laws")) growthMult *= 1.75;
      const logPop = Math.log10(Math.max(10, this.population));
      let foodUpkeep = 1.2 + Math.pow(logPop, 1.85) * 1.45;
      if (this.unlocked.has("shared_granary_rules")) {
        foodUpkeep *= 0.7;
      }
      this.foodRate = foodProd - foodUpkeep;
      this.tokenRate = tokenProd;
      const capRatio = this.population / this.cooperationCap;
      this.frictionWarning = capRatio >= 0.85 && this.cooperationCap < TARGET_POPULATION;
      this.frictionActive = this.population >= this.cooperationCap && this.cooperationCap < TARGET_POPULATION;
      let cohesionDrain = 0.55 + Math.max(0, logPop - 1.3) * 0.75;
      if (this.food <= 0.1) {
        cohesionDrain += 4.2;
      }
      if (this.frictionActive) {
        const excess = Math.max(0, this.population - this.cooperationCap);
        cohesionDrain += 4.5 + Math.min(4, excess / Math.max(20, this.cooperationCap) * 12);
      }
      this.cohesionRate = cohesionProd - cohesionDrain;
      if (this.food > 0.5 && this.cohesion >= 25) {
        if (this.population < this.cooperationCap) {
          const baseGrowth = Math.max(2.2, this.population * 0.068);
          const cohesionFactor = Math.max(0.4, this.cohesion / 72);
          this.popRate = baseGrowth * growthMult * cohesionFactor;
        } else if (this.cooperationCap < TARGET_POPULATION) {
          this.popRate = Math.max(0.4, this.cooperationCap * 8e-3);
        } else {
          this.popRate = 0;
        }
      } else if (this.food <= 0.5 || this.cohesion < 15) {
        this.popRate = -Math.max(1.5, this.population * 0.02);
      } else {
        this.popRate = 0;
      }
    }
    checkEndConditions() {
      if (this.screen !== "playing") return;
      if (this.population >= TARGET_POPULATION) {
        this.population = TARGET_POPULATION;
        this.peakPopulation = TARGET_POPULATION;
        this.screen = "victory";
        this.emit("end", "victory");
      } else if (this.cohesion <= 0) {
        this.cohesion = 0;
        this.screen = "gameover";
        this.emit("end", "gameover");
      }
    }
    getSnapshot() {
      const pop = Math.floor(this.population);
      return {
        screen: this.screen,
        score: pop,
        lives: Math.ceil(this.cohesion),
        player: {
          population: pop,
          cooperationCap: this.cooperationCap,
          era: this.era
        },
        population: pop,
        peakPopulation: this.peakPopulation,
        cooperationCap: this.cooperationCap,
        food: Math.floor(this.food),
        cohesion: Math.round(this.cohesion),
        tokens: Math.floor(this.tokens),
        foodRate: Number(this.foodRate.toFixed(1)),
        cohesionRate: Number(this.cohesionRate.toFixed(1)),
        tokenRate: Number(this.tokenRate.toFixed(1)),
        popRate: Number(this.popRate.toFixed(1)),
        era: this.era,
        frictionActive: this.frictionActive,
        frictionWarning: this.frictionWarning,
        speed: this.speed,
        elapsedSeconds: Number(this.elapsedSeconds.toFixed(1)),
        unlockedBreakthroughs: Array.from(this.unlocked),
        buildings: Array.from(this.buildings.values()),
        activeEvent: this.activeEvent
      };
    }
  };

  // src/ui.ts
  function formatNum(n) {
    return Math.floor(n).toLocaleString("en-US");
  }
  function formatDelta(v) {
    const sign = v >= 0 ? "+" : "";
    return `${sign}${v.toFixed(1)}/s`;
  }
  var UIController = class {
    sim;
    audio;
    scene;
    selectedBuildType = null;
    selectedPlotId = null;
    buildTrayOpen = false;
    lastEventId = null;
    // Cached DOM references
    titleScreen = document.getElementById("title-screen");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    valPop = document.getElementById("val-pop");
    valCap = document.getElementById("val-cap");
    barPop = document.getElementById("bar-pop");
    valFood = document.getElementById("val-food");
    deltaFood = document.getElementById("delta-food");
    valCohesion = document.getElementById("val-cohesion");
    deltaCohesion = document.getElementById("delta-cohesion");
    barCohesion = document.getElementById("bar-cohesion");
    valTokens = document.getElementById("val-tokens");
    deltaTokens = document.getElementById("delta-tokens");
    valEraKicker = document.getElementById("val-era-kicker");
    valEraName = document.getElementById("val-era-name");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed2 = document.getElementById("btn-speed-2");
    btnMute = document.getElementById("btn-mute");
    alertBanner = document.getElementById("alert-banner");
    buildTray = document.getElementById("build-tray");
    btnBuild = document.getElementById("btn-build");
    btnTech = document.getElementById("btn-tech");
    techBadge = document.getElementById("tech-badge");
    inspectorBar = document.getElementById("inspector-bar");
    inspTitle = document.getElementById("insp-title");
    inspSub = document.getElementById("insp-sub");
    btnUpgrade = document.getElementById("btn-upgrade");
    btnDemolish = document.getElementById("btn-demolish");
    btnInspClose = document.getElementById("btn-insp-close");
    modalTech = document.getElementById("modal-tech");
    techGrid = document.getElementById("tech-grid");
    btnTechClose = document.getElementById("btn-tech-close");
    modalEvent = document.getElementById("modal-event");
    eventKicker = document.getElementById("event-kicker");
    eventTitle = document.getElementById("event-title");
    eventBody = document.getElementById("event-body");
    eventChoices = document.getElementById("event-choices");
    modalEnd = document.getElementById("modal-end");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endPop = document.getElementById("end-pop");
    endTechs = document.getElementById("end-techs");
    endEra = document.getElementById("end-era");
    btnRetry = document.getElementById("btn-retry");
    constructor(sim, audio, scene) {
      this.sim = sim;
      this.audio = audio;
      this.scene = scene;
      this.bindEvents();
      this.renderBuildTray();
      this.render(this.sim.getSnapshot());
    }
    handlePlotClick(plotId) {
      if (this.sim.screen !== "playing") return;
      this.audio.unlockAndStart();
      const existing = this.sim.buildings.get(plotId);
      if (existing) {
        this.selectedBuildType = null;
        this.selectedPlotId = plotId;
        this.scene.setSelectedBuildType(null);
        this.scene.setSelectedPlot(plotId);
        this.audio.playSfx("click");
        this.renderInspector();
        this.renderBuildTray();
        return;
      }
      if (this.selectedBuildType) {
        const ok = this.sim.placeBuilding(plotId, this.selectedBuildType);
        if (ok) {
          this.audio.playSfx("build");
          this.selectedPlotId = plotId;
          this.scene.setSelectedPlot(plotId);
          this.renderInspector();
        } else {
          this.audio.playSfx("warn");
        }
        this.renderBuildTray();
      } else {
        this.buildTrayOpen = true;
        this.selectedBuildType = "foraging_camp";
        this.scene.setSelectedBuildType("foraging_camp");
        this.audio.playSfx("click");
        this.renderBuildTray();
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("breakthrough");
        this.sim.startRun();
      });
      this.btnRetry.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.selectedBuildType = null;
        this.selectedPlotId = null;
        this.buildTrayOpen = false;
        this.scene.setSelectedBuildType(null);
        this.scene.setSelectedPlot(null);
        this.sim.startRun();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.sim.setSpeed(this.sim.speed === 0 ? 1 : 0);
      });
      this.btnSpeed1.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.sim.setSpeed(1);
      });
      this.btnSpeed2.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.sim.setSpeed(2);
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
        this.btnMute.classList.toggle("active", !muted);
      });
      this.btnBuild.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.buildTrayOpen = !this.buildTrayOpen;
        if (this.buildTrayOpen) {
          this.selectedPlotId = null;
          this.scene.setSelectedPlot(null);
          if (!this.selectedBuildType) {
            this.selectedBuildType = "foraging_camp";
          }
          this.scene.setSelectedBuildType(this.selectedBuildType);
        } else {
          this.selectedBuildType = null;
          this.scene.setSelectedBuildType(null);
        }
        this.renderInspector();
        this.renderBuildTray();
      });
      this.btnTech.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.openTechModal();
      });
      this.alertBanner.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playSfx("click");
        this.openTechModal();
      });
      this.btnTechClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.modalTech.classList.add("hidden");
      });
      this.modalTech.addEventListener("click", (e) => {
        if (e.target === this.modalTech) {
          this.modalTech.classList.add("hidden");
        }
      });
      this.btnUpgrade.addEventListener("click", () => {
        if (this.selectedPlotId === null) return;
        const ok = this.sim.upgradeBuilding(this.selectedPlotId);
        this.audio.playSfx(ok ? "upgrade" : "warn");
        this.renderInspector();
      });
      this.btnDemolish.addEventListener("click", () => {
        if (this.selectedPlotId === null) return;
        const ok = this.sim.removeBuilding(this.selectedPlotId);
        if (ok) {
          this.audio.playSfx("click");
          this.selectedPlotId = null;
          this.scene.setSelectedPlot(null);
        } else {
          this.audio.playSfx("warn");
        }
        this.renderInspector();
      });
      this.btnInspClose.addEventListener("click", () => {
        this.selectedPlotId = null;
        this.scene.setSelectedPlot(null);
        this.renderInspector();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.setSpeed(this.sim.speed === 0 ? 1 : 0);
        } else if (e.key === "1") {
          this.sim.setSpeed(1);
        } else if (e.key === "2") {
          this.sim.setSpeed(2);
        } else if (e.key.toLowerCase() === "b") {
          this.btnBuild.click();
        } else if (e.key.toLowerCase() === "t") {
          if (this.modalTech.classList.contains("hidden")) {
            this.openTechModal();
          } else {
            this.modalTech.classList.add("hidden");
          }
        } else if (e.code === "Escape") {
          this.modalTech.classList.add("hidden");
          this.buildTrayOpen = false;
          this.selectedBuildType = null;
          this.selectedPlotId = null;
          this.scene.setSelectedBuildType(null);
          this.scene.setSelectedPlot(null);
          this.renderBuildTray();
          this.renderInspector();
        }
      });
      this.sim.on("state", (snap) => {
        this.render(snap);
        this.audio.updateEraAmbience(snap.population);
      });
      this.sim.on("breakthrough-unlocked", () => {
        this.audio.playSfx("breakthrough");
        this.renderBuildTray();
        if (!this.modalTech.classList.contains("hidden")) {
          this.renderTechModal();
        }
      });
      this.sim.on("event-triggered", () => {
        this.audio.playSfx("event");
      });
      this.sim.on("friction-started", () => {
        this.audio.playSfx("warn");
      });
      this.sim.on("era-changed", () => {
        this.audio.playSfx("breakthrough");
      });
      this.sim.on("end", (outcome) => {
        this.audio.playSfx(outcome === "victory" ? "victory" : "warn");
      });
    }
    openTechModal() {
      this.renderTechModal();
      this.modalTech.classList.remove("hidden");
    }
    renderBuildTray() {
      this.buildTray.classList.toggle("hidden", !this.buildTrayOpen);
      this.btnBuild.classList.toggle("active", this.buildTrayOpen);
      this.buildTray.innerHTML = "";
      for (const b of BUILDINGS) {
        const unlocked = this.sim.isBuildingUnlocked(b.id);
        const affordable = this.sim.canAfford(b.foodCost, b.tokenCost);
        const selected = this.selectedBuildType === b.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `build-card${selected ? " selected" : ""}${!unlocked ? " locked" : ""}`;
        card.innerHTML = `
        <img src="${b.spritePath}" alt="${b.name}" />
        <div class="build-card-name">${b.name}</div>
        <div class="build-card-cost" style="color:${affordable || !unlocked ? "#6b4934" : "#c73626"}">${b.foodCost}F \xB7 ${b.tokenCost}T</div>
        <div class="build-card-yield">${unlocked ? b.summary : "Locked"}</div>
      `;
        card.addEventListener("click", () => {
          if (!unlocked) {
            this.audio.playSfx("warn");
            return;
          }
          this.audio.playSfx("click");
          this.selectedBuildType = b.id;
          this.scene.setSelectedBuildType(b.id);
          this.renderBuildTray();
        });
        this.buildTray.appendChild(card);
      }
    }
    renderInspector() {
      if (this.selectedPlotId === null) {
        this.inspectorBar.classList.add("hidden");
        return;
      }
      const placed = this.sim.buildings.get(this.selectedPlotId);
      if (!placed) {
        this.inspectorBar.classList.add("hidden");
        return;
      }
      const def = BUILDING_MAP[placed.type];
      this.inspTitle.textContent = `${def.name} (Lv ${placed.level})`;
      this.inspSub.textContent = def.summary;
      if (placed.level >= 3) {
        this.btnUpgrade.textContent = "Max Level";
        this.btnUpgrade.disabled = true;
      } else {
        const cost = this.sim.getUpgradeCost(placed);
        this.btnUpgrade.textContent = `Upgrade (${cost.food}F \xB7 ${cost.tokens}T)`;
        this.btnUpgrade.disabled = !this.sim.canAfford(cost.food, cost.tokens);
      }
      this.inspectorBar.classList.remove("hidden");
    }
    renderTechModal() {
      this.techGrid.innerHTML = "";
      for (const tech of BREAKTHROUGHS) {
        const isUnlocked = this.sim.unlocked.has(tech.id);
        const check = this.sim.canUnlockBreakthrough(tech.id);
        const card = document.createElement("div");
        card.className = `tech-card ${isUnlocked ? "unlocked" : check.ok ? "available" : "locked"}`;
        card.innerHTML = `
        <div>
          <div class="tech-top">
            <span class="tech-name">${tech.name}</span>
            <span class="tech-cap">Cap ${formatNum(tech.newCap)}</span>
          </div>
          <p class="tech-desc" style="margin:6px 0 4px;">${tech.summary}</p>
          <div style="font-size:12px;font-weight:700;color:#1b4375;">${tech.unlocksText}</div>
        </div>
        <div class="tech-footer">
          <span class="tech-cost">${isUnlocked ? "Unlocked" : `${tech.foodCost} Food \xB7 ${tech.tokenCost} Tokens`}</span>
        </div>
      `;
        if (!isUnlocked) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = check.ok ? "action-btn" : "ctrl-btn";
          btn.style.minHeight = "36px";
          btn.style.padding = "6px 12px";
          btn.style.fontSize = "13px";
          btn.textContent = check.ok ? "Unlock" : check.reason ?? "Locked";
          btn.disabled = !check.ok;
          btn.addEventListener("click", () => {
            this.sim.unlockBreakthrough(tech.id);
          });
          card.querySelector(".tech-footer").appendChild(btn);
        }
        this.techGrid.appendChild(card);
      }
    }
    renderEventModal(snap) {
      const ev = snap.activeEvent;
      if (!ev) {
        this.modalEvent.classList.add("hidden");
        this.lastEventId = null;
        return;
      }
      if (this.lastEventId === ev.id) return;
      this.lastEventId = ev.id;
      this.eventKicker.textContent = ev.kicker;
      this.eventTitle.textContent = ev.title;
      this.eventBody.textContent = ev.body;
      this.eventChoices.innerHTML = "";
      ev.choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.innerHTML = `
        <span class="choice-title">${choice.label}</span>
        <span class="choice-effect">${choice.effectSummary}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playSfx("click");
          this.sim.resolveEvent(idx);
        });
        this.eventChoices.appendChild(btn);
      });
      this.modalEvent.classList.remove("hidden");
    }
    renderEndModal(snap) {
      const isEnd = snap.screen === "victory" || snap.screen === "gameover";
      this.modalEnd.classList.toggle("hidden", !isEnd);
      if (!isEnd) return;
      const eraDef = ERAS[snap.era] ?? ERAS[0];
      this.endPop.textContent = formatNum(snap.peakPopulation);
      this.endTechs.textContent = `${snap.unlockedBreakthroughs.length} / ${BREAKTHROUGHS.length}`;
      this.endEra.textContent = eraDef.name;
      if (snap.screen === "victory") {
        this.endKicker.textContent = "Chronicle Complete";
        this.endTitle.textContent = "Sunlit Metropolis of 50,000";
        this.endBody.textContent = "Through shared myths, calendars, tokens, and civic laws, a small prehistoric foraging band scaled peaceful cooperation into a thriving river metropolis.";
      } else {
        this.endKicker.textContent = "Band Fractured";
        this.endTitle.textContent = "Cohesion Collapsed";
        this.endBody.textContent = "Social friction outpaced your shared coordination tools, causing the settlement to splinter into rival bands. Unlock breakthroughs before hitting cooperation caps.";
      }
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      this.titleScreen.classList.toggle("hidden", !isTitle);
      this.uiRoot.classList.toggle("hidden", isTitle);
      this.valPop.textContent = formatNum(snap.population);
      this.valCap.textContent = `/ ${formatNum(snap.cooperationCap)}`;
      this.valCap.classList.toggle("neg", snap.frictionActive);
      const logPct = Math.min(
        100,
        Math.max(4, Math.log10(Math.max(10, snap.population) / 30) / Math.log10(TARGET_POPULATION / 30) * 100)
      );
      this.barPop.style.width = `${logPct.toFixed(1)}%`;
      this.valFood.textContent = formatNum(snap.food);
      this.deltaFood.textContent = formatDelta(snap.foodRate);
      this.deltaFood.classList.toggle("neg", snap.foodRate < 0);
      this.valCohesion.textContent = `${snap.cohesion}%`;
      this.deltaCohesion.textContent = formatDelta(snap.cohesionRate);
      this.deltaCohesion.classList.toggle("neg", snap.cohesionRate < 0);
      this.barCohesion.style.width = `${snap.cohesion}%`;
      this.barCohesion.classList.toggle("warn", snap.cohesion < 50 && snap.cohesion >= 25);
      this.barCohesion.classList.toggle("danger", snap.cohesion < 25);
      this.valTokens.textContent = formatNum(snap.tokens);
      this.deltaTokens.textContent = formatDelta(snap.tokenRate);
      this.deltaTokens.classList.toggle("neg", snap.tokenRate < 0);
      const eraDef = ERAS[snap.era] ?? ERAS[0];
      this.valEraKicker.textContent = eraDef.kicker;
      this.valEraName.textContent = eraDef.name;
      this.btnPause.classList.toggle("active", snap.speed === 0);
      this.btnSpeed1.classList.toggle("active", snap.speed === 1);
      this.btnSpeed2.classList.toggle("active", snap.speed === 2);
      const canUnlock = this.sim.hasAffordableBreakthrough();
      this.techBadge.classList.toggle("hidden", !canUnlock);
      if (snap.frictionActive) {
        this.alertBanner.textContent = `Cooperation Cap (${formatNum(snap.cooperationCap)}) Reached! Cohesion draining \u2014 Unlock a Breakthrough.`;
        this.alertBanner.classList.remove("hidden", "info");
      } else if (snap.frictionWarning && canUnlock) {
        this.alertBanner.textContent = `Breakthrough Ready! Open Breakthroughs to scale past ${formatNum(snap.cooperationCap)} residents.`;
        this.alertBanner.classList.remove("hidden");
        this.alertBanner.classList.add("info");
      } else {
        this.alertBanner.classList.add("hidden");
      }
      if (this.selectedPlotId !== null) {
        this.renderInspector();
      }
      if (this.buildTrayOpen) {
        this.renderBuildTray();
      }
      this.renderEventModal(snap);
      this.renderEndModal(snap);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => void 0);
    }
    const sim = new SettlementSim();
    const audio = new GameAudio();
    const valleyScene = new ValleyScene();
    const ui = new UIController(sim, audio, valleyScene);
    valleyScene.bindController(sim, (plotId) => {
      ui.handlePlotClick(plotId);
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b2836",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [valleyScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        sim.sim(seconds);
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      startNewRun() {
        sim.startRun();
      },
      placeBuilding(plotId, type) {
        return sim.placeBuilding(plotId, type);
      },
      upgradeBuilding(plotId) {
        return sim.upgradeBuilding(plotId);
      },
      unlockBreakthrough(id) {
        return sim.unlockBreakthrough(id);
      },
      resolveEvent(choiceIndex) {
        return sim.resolveEvent(choiceIndex);
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBtbGU0NC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmFsbGV5U2NlbmUudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBWYWxsZXlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhbGxleVNjZW5lJztcbmltcG9ydCB7IFNldHRsZW1lbnRTaW0gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgeyBCcmVha3Rocm91Z2hJZCwgQnVpbGRpbmdJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gRW5zdXJlIG9mZmxpbmUgU3BlY3RyYWwgZm9udCBpcyByZWFkeSBiZWZvcmUgcmVuZGVyaW5nXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgU2V0dGxlbWVudFNpbSgpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgY29uc3QgdmFsbGV5U2NlbmUgPSBuZXcgVmFsbGV5U2NlbmUoKTtcbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHNpbSwgYXVkaW8sIHZhbGxleVNjZW5lKTtcblxuICB2YWxsZXlTY2VuZS5iaW5kQ29udHJvbGxlcihzaW0sIChwbG90SWQ6IG51bWJlcikgPT4ge1xuICAgIHVpLmhhbmRsZVBsb3RDbGljayhwbG90SWQpO1xuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIyODM2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbdmFsbGV5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgdHlwZWQgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzaW0uc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0U3BlZWQoMSk7XG4gICAgfSxcbiAgICBzdGFydE5ld1J1bigpIHtcbiAgICAgIHNpbS5zdGFydFJ1bigpO1xuICAgIH0sXG4gICAgcGxhY2VCdWlsZGluZyhwbG90SWQ6IG51bWJlciwgdHlwZTogQnVpbGRpbmdJZCkge1xuICAgICAgcmV0dXJuIHNpbS5wbGFjZUJ1aWxkaW5nKHBsb3RJZCwgdHlwZSk7XG4gICAgfSxcbiAgICB1cGdyYWRlQnVpbGRpbmcocGxvdElkOiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzaW0udXBncmFkZUJ1aWxkaW5nKHBsb3RJZCk7XG4gICAgfSxcbiAgICB1bmxvY2tCcmVha3Rocm91Z2goaWQ6IEJyZWFrdGhyb3VnaElkKSB7XG4gICAgICByZXR1cm4gc2ltLnVubG9ja0JyZWFrdGhyb3VnaChpZCk7XG4gICAgfSxcbiAgICByZXNvbHZlRXZlbnQoY2hvaWNlSW5kZXg6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNpbS5yZXNvbHZlRXZlbnQoY2hvaWNlSW5kZXgpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ2J1aWxkJ1xuICB8ICd1cGdyYWRlJ1xuICB8ICdicmVha3Rocm91Z2gnXG4gIHwgJ2V2ZW50J1xuICB8ICd3YXJuJ1xuICB8ICd2aWN0b3J5JztcblxuY29uc3QgQVVESU9fVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ21fdmFsbGV5OiAnYXNzZXRzL2F1ZGlvL2JnbV92YWxsZXkubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIGJ1aWxkOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWlsZC53YXYnLFxuICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gIGJyZWFrdGhyb3VnaDogJ2Fzc2V0cy9hdWRpby9zZnhfYnJlYWt0aHJvdWdoLndhdicsXG4gIGV2ZW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9ldmVudC53YXYnLFxuICB3YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuLndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbXVybXVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXJtdXJGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ215dGhzX29mX3NjYWxlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5sb2FkKEFVRElPX1RSQUNLUykudGhlbigoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtX3ZhbGxleScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmluaXRDcm93ZEFtYmllbmNlKCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtX3ZhbGxleScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjQyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIHRoaXMuaW5pdENyb3dkQW1iaWVuY2UoKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU3VidGxlIHByb2NlZHVyYWwgd2FybSBjcm93ZCBtdXJtdXIgKyByaXZlciBicmVlemUgbGF5ZXJlZCBvbnRvIHRoZSBzaGFyZWRcbiAgICogQXVkaW9Db250ZXh0L2JnbUdhaW4gc28gbXV0ZSAmIHVubG9jayB3b3JrIHNlYW1sZXNzbHkuXG4gICAqL1xuICBwcml2YXRlIGluaXRDcm93ZEFtYmllbmNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11cm11ckdhaW4gfHwgIXRoaXMubWFuYWdlci5jb250ZXh0IHx8ICF0aGlzLm1hbmFnZXIuYmdtR2FpbikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBjdHguc2FtcGxlUmF0ZSAqIDM7XG4gICAgICBjb25zdCBub2lzZUJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3Qgb3V0ID0gbm9pc2VCdWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBsZXQgbGFzdCA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBjb25zdCB3aGl0ZSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICAgICAgbGFzdCA9IChsYXN0ICsgMC4wMyAqIHdoaXRlKSAvIDEuMDM7XG4gICAgICAgIG91dFtpXSA9IGxhc3QgKiAzLjI7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBub2lzZUJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gdHJ1ZTtcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDM0MDtcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMS40O1xuXG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDE1O1xuXG4gICAgICBzb3VyY2UuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5tYW5hZ2VyLmJnbUdhaW4pO1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG5cbiAgICAgIHRoaXMubXVybXVyRmlsdGVyID0gZmlsdGVyO1xuICAgICAgdGhpcy5tdXJtdXJHYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpZiBicm93c2VyIGF1ZGlvIG5vZGUgY3JlYXRpb24gaXMgcmVzdHJpY3RlZFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVFcmFBbWJpZW5jZShwb3B1bGF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubXVybXVyR2FpbiB8fCAhdGhpcy5tdXJtdXJGaWx0ZXIgfHwgIXRoaXMubWFuYWdlci5jb250ZXh0KSByZXR1cm47XG4gICAgY29uc3QgdCA9IE1hdGgubWluKDEsIE1hdGgubG9nMTAoTWF0aC5tYXgoMTAsIHBvcHVsYXRpb24pIC8gMzApIC8gMy4yNSk7XG4gICAgY29uc3Qgbm93ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQuY3VycmVudFRpbWU7XG4gICAgdGhpcy5tdXJtdXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDE0ICsgdCAqIDAuMDU1LCBub3csIDAuNCk7XG4gICAgdGhpcy5tdXJtdXJGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSgzMDAgKyB0ICogMjQwLCBub3csIDAuNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgeyBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQlVJTERJTkdfTUFQLFxuICBCVUlMRElOR1MsXG4gIEVSQVMsXG4gIFZBTExFWV9QTE9UUyxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBTZXR0bGVtZW50U2ltIH0gZnJvbSAnLi4vc2ltJztcbmltcG9ydCB7IEJ1aWxkaW5nSWQsIFBsYWNlZEJ1aWxkaW5nIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ2l0aXplbkVudGl0eSB7XG4gIGdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCb2F0RW50aXR5IHtcbiAgZ3JhcGhpY3M6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZGlyZWN0aW9uOiAxIHwgLTE7XG59XG5cbmludGVyZmFjZSBCdWlsZGluZ1Zpc3VhbCB7XG4gIHBsb3RJZDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwaXBzOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjW107XG4gIGdsb3c/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xufVxuXG5leHBvcnQgY2xhc3MgVmFsbGV5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNldHRsZW1lbnRTaW07XG4gIHByaXZhdGUgb25QbG90Q2xpY2shOiAocGxvdElkOiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJvYWRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlcmFPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBwbG90TWFya2VycyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyPigpO1xuICBwcml2YXRlIHBsb3RSaW5ncyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZT4oKTtcbiAgcHJpdmF0ZSBidWlsZGluZ1Zpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgQnVpbGRpbmdWaXN1YWw+KCk7XG5cbiAgcHJpdmF0ZSBjaXRpemVuczogQ2l0aXplbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYm9hdHM6IEJvYXRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkQnVpbGRUeXBlOiBCdWlsZGluZ0lkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRQbG90SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcblxuICAvLyBCaW5kYWJsZSByZXNpemUgaGFuZGxlciBzbyBzaHV0ZG93biBjbGVhbnMgdXAgY2xlYW5seVxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWYWxsZXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZENvbnRyb2xsZXIoc2ltOiBTZXR0bGVtZW50U2ltLCBvblBsb3RDbGljazogKHBsb3RJZDogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5vblBsb3RDbGljayA9IG9uUGxvdENsaWNrO1xuICB9XG5cbiAgcHVibGljIHNldFNlbGVjdGVkQnVpbGRUeXBlKHR5cGU6IEJ1aWxkaW5nSWQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSA9IHR5cGU7XG4gICAgdGhpcy5yZWZyZXNoUGxvdE1hcmtlcnMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTZWxlY3RlZFBsb3QocGxvdElkOiBudW1iZXIgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFBsb3RJZCA9IHBsb3RJZDtcbiAgICB0aGlzLnJlZnJlc2hQbG90TWFya2VycygpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaXZlcl92YWxsZXknLCAnYXNzZXRzL2JhY2tncm91bmRzL3JpdmVyX3ZhbGxleS5wbmcnKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgQlVJTERJTkdTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoYi5zcHJpdGVLZXksIGIuc3ByaXRlUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItc2NlbmUgcnVudGltZSBjb250YWluZXJzXG4gICAgdGhpcy5wbG90TWFya2Vycy5jbGVhcigpO1xuICAgIHRoaXMucGxvdFJpbmdzLmNsZWFyKCk7XG4gICAgdGhpcy5idWlsZGluZ1Zpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmNpdGl6ZW5zID0gW107XG4gICAgdGhpcy5ib2F0cyA9IFtdO1xuICAgIHRoaXMuYW5pbVRpbWUgPSAwO1xuXG4gICAgLy8gMS4gUml2ZXIgVmFsbGV5IEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsICdyaXZlcl92YWxsZXknKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBEeW5hbWljIHN0b25lIGF2ZW51ZXMgY29ubmVjdGluZyBzZXR0bGVtZW50IHN0cnVjdHVyZXNcbiAgICB0aGlzLnJvYWRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5yb2FkR3JhcGhpY3Muc2V0RGVwdGgoMik7XG5cbiAgICAvLyAzLiBDdXJhdGVkIEJ1aWxkYWJsZSBQbG90c1xuICAgIGZvciAoY29uc3QgcGxvdCBvZiBWQUxMRVlfUExPVFMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihwbG90LngsIHBsb3QueSk7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoNCk7XG5cbiAgICAgIGNvbnN0IGlzRmVydGlsZSA9IHBsb3QudGVycmFpbiA9PT0gJ2ZlcnRpbGUnO1xuICAgICAgY29uc3QgZmlsbCA9IGlzRmVydGlsZSA/IDB4M2I4ZjVjIDogMHhkNDlhNDc7XG4gICAgICBjb25zdCBzdHJva2UgPSBpc0ZlcnRpbGUgPyAweDljZjBiOCA6IDB4ZmZmMGMyO1xuXG4gICAgICBjb25zdCBkaXNjID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxMiwgOTIsIDU0LCBmaWxsLCAwLjI4KTtcbiAgICAgIGRpc2Muc2V0U3Ryb2tlU3R5bGUoMi41LCBzdHJva2UsIDAuNzIpO1xuXG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxMiwgMTAyLCA2MiwgMHhmNWQwNjEsIDApO1xuICAgICAgcmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGZmZDU2NiwgMC45Mik7XG4gICAgICByaW5nLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBkaWFtb25kID0gdGhpcy5hZGQucG9seWdvbigwLCAxMiwgWzAsIC04LCAxMCwgMCwgMCwgOCwgLTEwLCAwXSwgc3Ryb2tlLCAwLjc1KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbZGlzYywgcmluZywgZGlhbW9uZF0pO1xuICAgICAgY29udGFpbmVyLnNldFNpemUoMTA2LCA3Mik7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5vblBsb3RDbGljaykgdGhpcy5vblBsb3RDbGljayhwbG90LmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuc2ltLmJ1aWxkaW5ncy5oYXMocGxvdC5pZCkpIHtcbiAgICAgICAgICBkaXNjLnNldEZpbGxTdHlsZShmaWxsLCAwLjUpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBkaXNjLnNldEZpbGxTdHlsZShmaWxsLCAwLjI4KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnBsb3RNYXJrZXJzLnNldChwbG90LmlkLCBjb250YWluZXIpO1xuICAgICAgdGhpcy5wbG90UmluZ3Muc2V0KHBsb3QuaWQsIHJpbmcpO1xuICAgIH1cblxuICAgIC8vIDQuIFN1YnRsZSBzdW5saXQgYXRtb3NwaGVyaWMgdGludCBsYXllclxuICAgIHRoaXMuZXJhT3ZlcmxheSA9IHRoaXMuYWRkLnJlY3RhbmdsZShcbiAgICAgIFdPUkxEX1dJRFRIIC8gMixcbiAgICAgIFdPUkxEX0hFSUdIVCAvIDIsXG4gICAgICBXT1JMRF9XSURUSCxcbiAgICAgIFdPUkxEX0hFSUdIVCxcbiAgICAgIDB4ZmZkMjk2LFxuICAgICAgMC4wOFxuICAgICk7XG4gICAgdGhpcy5lcmFPdmVybGF5LnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMuZXJhT3ZlcmxheS5zZXREZXB0aCg0MCk7XG5cbiAgICAvLyA1LiBTeW5jIGluaXRpYWwgc2ltdWxhdGlvbiBidWlsZGluZ3MgJiB2aXN1YWwgYXRtb3NwaGVyZVxuICAgIHRoaXMuc3luY0FsbEJ1aWxkaW5ncygpO1xuICAgIHRoaXMuc3luY0VyYVZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hQbG90TWFya2VycygpO1xuXG4gICAgLy8gNi4gUmVzcG9uc2l2ZSBDYW1lcmEgRnJhbWluZ1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIDcuIFdpcmUgU2ltdWxhdGlvbiBldmVudHMgdG8gdmlzdWFsc1xuICAgIGNvbnN0IG9uUmVzZXQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnN5bmNBbGxCdWlsZGluZ3MoKTtcbiAgICAgIHRoaXMuc3luY0VyYVZpc3VhbHMoKTtcbiAgICAgIHRoaXMucmVmcmVzaFBsb3RNYXJrZXJzKCk7XG4gICAgfTtcbiAgICBjb25zdCBvblBsYWNlZCA9IChiOiBQbGFjZWRCdWlsZGluZykgPT4ge1xuICAgICAgdGhpcy5hZGRCdWlsZGluZ1Zpc3VhbChiLCB0cnVlKTtcbiAgICAgIHRoaXMuZHJhd1JvYWRzKCk7XG4gICAgICB0aGlzLnJlZnJlc2hQbG90TWFya2VycygpO1xuICAgIH07XG4gICAgY29uc3Qgb25VcGdyYWRlZCA9IChiOiBQbGFjZWRCdWlsZGluZykgPT4ge1xuICAgICAgdGhpcy51cGRhdGVCdWlsZGluZ1Zpc3VhbChiKTtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5CdXJzdCh0aGlzLmdldFBsb3RQb3MoYi5wbG90SWQpLngsIHRoaXMuZ2V0UGxvdFBvcyhiLnBsb3RJZCkueSAtIDE2LCAxNCk7XG4gICAgfTtcbiAgICBjb25zdCBvblJlbW92ZWQgPSAocGxvdElkOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmVtb3ZlQnVpbGRpbmdWaXN1YWwocGxvdElkKTtcbiAgICAgIHRoaXMuZHJhd1JvYWRzKCk7XG4gICAgICB0aGlzLnJlZnJlc2hQbG90TWFya2VycygpO1xuICAgIH07XG4gICAgY29uc3Qgb25FcmEgPSAoKSA9PiB7XG4gICAgICB0aGlzLnN5bmNFcmFWaXN1YWxzKCk7XG4gICAgICB0aGlzLnNwYXduR29sZGVuQnVyc3QoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgKiAwLjM2LCAyNik7XG4gICAgfTtcbiAgICBjb25zdCBvbkJyZWFrdGhyb3VnaCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5CdXJzdChXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAqIDAuMzQsIDI0KTtcbiAgICB9O1xuXG4gICAgdGhpcy5zaW0ub24oJ3Jlc2V0Jywgb25SZXNldCk7XG4gICAgdGhpcy5zaW0ub24oJ2J1aWxkaW5nLXBsYWNlZCcsIG9uUGxhY2VkKTtcbiAgICB0aGlzLnNpbS5vbignYnVpbGRpbmctdXBncmFkZWQnLCBvblVwZ3JhZGVkKTtcbiAgICB0aGlzLnNpbS5vbignYnVpbGRpbmctcmVtb3ZlZCcsIG9uUmVtb3ZlZCk7XG4gICAgdGhpcy5zaW0ub24oJ2VyYS1jaGFuZ2VkJywgb25FcmEpO1xuICAgIHRoaXMuc2ltLm9uKCdicmVha3Rocm91Z2gtdW5sb2NrZWQnLCBvbkJyZWFrdGhyb3VnaCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaW0ub2ZmKCdyZXNldCcsIG9uUmVzZXQpO1xuICAgICAgdGhpcy5zaW0ub2ZmKCdidWlsZGluZy1wbGFjZWQnLCBvblBsYWNlZCk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ2J1aWxkaW5nLXVwZ3JhZGVkJywgb25VcGdyYWRlZCk7XG4gICAgICB0aGlzLnNpbS5vZmYoJ2J1aWxkaW5nLXJlbW92ZWQnLCBvblJlbW92ZWQpO1xuICAgICAgdGhpcy5zaW0ub2ZmKCdlcmEtY2hhbmdlZCcsIG9uRXJhKTtcbiAgICAgIHRoaXMuc2ltLm9mZignYnJlYWt0aHJvdWdoLXVubG9ja2VkJywgb25CcmVha3Rocm91Z2gpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIC8vIEFkdmFuY2UgZ2FtZXBsYXkgc2ltdWxhdGlvblxuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBjYW1wZmlyZSBnbG93ICYgcGxvdCByaW5nc1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMuYnVpbGRpbmdWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBpZiAodmlzLmdsb3cpIHtcbiAgICAgICAgdmlzLmdsb3cuc2V0QWxwaGEoMC4yICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDYgKyB2aXMucGxvdElkKSAqIDAuMDgpO1xuICAgICAgICBjb25zdCBzID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0LjUgKyB2aXMucGxvdElkKSAqIDAuMDY7XG4gICAgICAgIHZpcy5nbG93LnNldFNjYWxlKHMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgd2FuZGVyaW5nIGdlb21ldHJpYy1mcmVzY28gY2l0aXplbnNcbiAgICB0aGlzLnVwZGF0ZUNpdGl6ZW5zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUJvYXRzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhTGF5b3V0KHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNhbS5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aGlsZSBrZWVwaW5nIGNlbnRyYWwgcGxheWFibGUgdmFsbGV5IGNvbWZvcnRhYmx5IHZpc2libGVcbiAgICBjb25zdCBzY2FsZVggPSB2aWV3VyAvIFdPUkxEX1dJRFRIO1xuICAgIGNvbnN0IHNjYWxlWSA9IHZpZXdIIC8gV09STERfSEVJR0hUO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUICogMC40OSk7XG4gIH1cblxuICBwcml2YXRlIGdldFBsb3RQb3MocGxvdElkOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHAgPSBWQUxMRVlfUExPVFMuZmluZCgodikgPT4gdi5pZCA9PT0gcGxvdElkKTtcbiAgICByZXR1cm4gcCA/IHsgeDogcC54LCB5OiBwLnkgfSA6IHsgeDogV09STERfV0lEVEggLyAyLCB5OiBXT1JMRF9IRUlHSFQgLyAyIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGxCdWlsZGluZ3MoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5idWlsZGluZ1Zpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmJ1aWxkaW5nVmlzdWFscy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBwbGFjZWQgb2YgdGhpcy5zaW0uYnVpbGRpbmdzLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLmFkZEJ1aWxkaW5nVmlzdWFsKHBsYWNlZCwgZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLmRyYXdSb2FkcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRCdWlsZGluZ1Zpc3VhbChwbGFjZWQ6IFBsYWNlZEJ1aWxkaW5nLCBhbmltYXRlUG9wOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRQbG90UG9zKHBsYWNlZC5wbG90SWQpO1xuICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HX01BUFtwbGFjZWQudHlwZV07XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocG9zLngsIHBvcy55KTtcbiAgICBjb250YWluZXIuc2V0RGVwdGgoMTAgKyBNYXRoLmZsb29yKHBvcy55IC8gMTApKTtcblxuICAgIC8vIFNvZnQgZ3JvdW5kIHNoYWRvd1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMjYsIDEyNiwgNTYsIDB4MjQxNDBkLCAwLjI4KTtcbiAgICBjb250YWluZXIuYWRkKHNoYWRvdyk7XG5cbiAgICAvLyBTZWxlY3Rpb24gLyBFcmEgZ29sZGVuIGZyZXNjbyBoYWxvXG4gICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkLmFyYygwLCAxNCwgNjIsIDAsIDM2MCwgZmFsc2UsIDB4ZjJjMTRlLCAwLjE0KTtcbiAgICBoYWxvLnNldFN0cm9rZVN0eWxlKDMsIDB4ZjJjMTRlLCAwLjg1KTtcbiAgICBoYWxvLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnRhaW5lci5hZGQoaGFsbyk7XG5cbiAgICAvLyBPcHRpb25hbCB3YXJtIGdsb3cgZm9yIENhbXBmaXJlICYgQ2l2aWMgUGxhemFcbiAgICBsZXQgZ2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IHVuZGVmaW5lZDtcbiAgICBpZiAocGxhY2VkLnR5cGUgPT09ICdjYW1wZmlyZScgfHwgcGxhY2VkLnR5cGUgPT09ICdjaXZpY19wbGF6YScpIHtcbiAgICAgIGNvbnN0IGdsb3dDb2xvciA9IHBsYWNlZC50eXBlID09PSAnY2FtcGZpcmUnID8gMHhmZjliM2QgOiAweDU3ZDZkYjtcbiAgICAgIGdsb3cgPSB0aGlzLmFkZC5hcmMoMCwgNCwgNjgsIDAsIDM2MCwgZmFsc2UsIGdsb3dDb2xvciwgMC4yMik7XG4gICAgICBnbG93LnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgICAgY29udGFpbmVyLmFkZChnbG93KTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCByYXN0ZXIgZnJlc2NvIHNwcml0ZSAoMjU2eDI1NiBkb3duc2NhbGVkIHdpdGggTElORUFSX01JUE1BUF9MSU5FQVIpXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTE0LCBkZWYuc3ByaXRlS2V5KTtcbiAgICBjb25zdCBzY2FsZSA9IHBsYWNlZC50eXBlID09PSAnY2l2aWNfcGxhemEnID8gMC42MiA6IDAuNTQ7XG4gICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICBjb250YWluZXIuYWRkKHNwcml0ZSk7XG5cbiAgICAvLyBMZXZlbCBwaXBzICgxIHRvIDMgZ29sZGVuIGdlb21ldHJpYyBiZWFkcylcbiAgICBjb25zdCBwaXBzOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcGlwID0gdGhpcy5hZGQuYXJjKC0xOCArIGkgKiAxOCwgNDQsIDYsIDAsIDM2MCwgZmFsc2UsIDB4ZjdjOTQ4LCAxKTtcbiAgICAgIHBpcC5zZXRTdHJva2VTdHlsZSgyLCAweDJlMWIxMiwgMSk7XG4gICAgICBwaXAuc2V0VmlzaWJsZShpIDwgcGxhY2VkLmxldmVsKTtcbiAgICAgIGNvbnRhaW5lci5hZGQocGlwKTtcbiAgICAgIHBpcHMucHVzaChwaXApO1xuICAgIH1cblxuICAgIC8vIE1ha2UgcGxhY2VkIGJ1aWxkaW5nIGRpcmVjdGx5IHRhcHBhYmxlIGZvciBpbnNwZWN0aW9uL3VwZ3JhZGVcbiAgICBjb250YWluZXIuc2V0U2l6ZSgxMjgsIDExOCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25QbG90Q2xpY2spIHRoaXMub25QbG90Q2xpY2socGxhY2VkLnBsb3RJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1aWxkaW5nVmlzdWFscy5zZXQocGxhY2VkLnBsb3RJZCwge1xuICAgICAgcGxvdElkOiBwbGFjZWQucGxvdElkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgaGFsbyxcbiAgICAgIHBpcHMsXG4gICAgICBnbG93LFxuICAgIH0pO1xuXG4gICAgaWYgKGFuaW1hdGVQb3ApIHtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgwLjM1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduR29sZGVuQnVyc3QocG9zLngsIHBvcy55IC0gMTAsIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJ1aWxkaW5nVmlzdWFsKHBsYWNlZDogUGxhY2VkQnVpbGRpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmJ1aWxkaW5nVmlzdWFscy5nZXQocGxhY2VkLnBsb3RJZCk7XG4gICAgaWYgKCF2aXMpIHJldHVybjtcbiAgICB2aXMucGlwcy5mb3JFYWNoKChwaXAsIGlkeCkgPT4gcGlwLnNldFZpc2libGUoaWR4IDwgcGxhY2VkLmxldmVsKSk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gcGxhY2VkLnR5cGUgPT09ICdjaXZpY19wbGF6YScgPyAwLjYyIDogMC41NDtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IGJhc2VTY2FsZSArIChwbGFjZWQubGV2ZWwgLSAxKSAqIDAuMDQ7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHZpcy5zcHJpdGUsXG4gICAgICBzY2FsZVg6IHRhcmdldFNjYWxlLFxuICAgICAgc2NhbGVZOiB0YXJnZXRTY2FsZSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlQnVpbGRpbmdWaXN1YWwocGxvdElkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmJ1aWxkaW5nVmlzdWFscy5nZXQocGxvdElkKTtcbiAgICBpZiAoIXZpcykgcmV0dXJuO1xuICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIHRoaXMuYnVpbGRpbmdWaXN1YWxzLmRlbGV0ZShwbG90SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoUGxvdE1hcmtlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgYnVpbGRNb2RlID0gdGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSAhPT0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IHBsb3Qgb2YgVkFMTEVZX1BMT1RTKSB7XG4gICAgICBjb25zdCBtYXJrZXIgPSB0aGlzLnBsb3RNYXJrZXJzLmdldChwbG90LmlkKTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLnBsb3RSaW5ncy5nZXQocGxvdC5pZCk7XG4gICAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMuc2ltLmJ1aWxkaW5ncy5oYXMocGxvdC5pZCk7XG5cbiAgICAgIGlmIChtYXJrZXIpIHtcbiAgICAgICAgbWFya2VyLnNldFZpc2libGUoIW9jY3VwaWVkKTtcbiAgICAgICAgbWFya2VyLnNldEFscGhhKGJ1aWxkTW9kZSA/IDEgOiAwLjU1KTtcbiAgICAgIH1cbiAgICAgIGlmIChyaW5nKSB7XG4gICAgICAgIHJpbmcuc2V0VmlzaWJsZSghb2NjdXBpZWQgJiYgYnVpbGRNb2RlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdmlzID0gdGhpcy5idWlsZGluZ1Zpc3VhbHMuZ2V0KHBsb3QuaWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICB2aXMuaGFsby5zZXRWaXNpYmxlKHRoaXMuc2VsZWN0ZWRQbG90SWQgPT09IHBsb3QuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvYWRzKCk6IHZvaWQge1xuICAgIHRoaXMucm9hZEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgbGlzdCA9IEFycmF5LmZyb20odGhpcy5zaW0uYnVpbGRpbmdzLnZhbHVlcygpKTtcbiAgICBpZiAobGlzdC5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICAvLyBXYXJtIHNhbmRzdG9uZSAmIGxhcGlzLXRyaW1tZWQgcGF0aHMgY29ubmVjdCBuZWFyYnkgYnVpbGRpbmdzXG4gICAgY29uc3Qgcm9hZENvbG9yID0gdGhpcy5zaW0uZXJhID49IDIgPyAweGU5Y2ZhMCA6IDB4Yzg5OTYyO1xuICAgIGNvbnN0IHJvYWRBbHBoYSA9IHRoaXMuc2ltLmVyYSA+PSAyID8gMC42MiA6IDAuMzY7XG4gICAgY29uc3Qgcm9hZFdpZHRoID0gdGhpcy5zaW0uZXJhID49IDIgPyAxMiA6IDc7XG5cbiAgICB0aGlzLnJvYWRHcmFwaGljcy5saW5lU3R5bGUocm9hZFdpZHRoLCByb2FkQ29sb3IsIHJvYWRBbHBoYSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpc3QubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdldFBsb3RQb3MobGlzdFtpXS5wbG90SWQpO1xuICAgICAgLy8gQ29ubmVjdCB0byBuZWFyZXN0IDIgbmVpZ2hib3JzIG9uIHRoZSBzYW1lIHNpZGUgb2YgdGhlIHJpdmVyXG4gICAgICBjb25zdCBuZWlnaGJvcnMgPSBsaXN0XG4gICAgICAgIC5maWx0ZXIoKG90aGVyLCBpZHgpID0+IGlkeCAhPT0gaSlcbiAgICAgICAgLm1hcCgob3RoZXIpID0+IHtcbiAgICAgICAgICBjb25zdCBiID0gdGhpcy5nZXRQbG90UG9zKG90aGVyLnBsb3RJZCk7XG4gICAgICAgICAgcmV0dXJuIHsgcG9zOiBiLCBkaXN0OiBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSkgfTtcbiAgICAgICAgfSlcbiAgICAgICAgLmZpbHRlcigobikgPT4gbi5kaXN0IDwgNDIwICYmICgoYS55IDwgNjAwICYmIG4ucG9zLnkgPCA2MDApIHx8IChhLnkgPiA2MDAgJiYgbi5wb3MueSA+IDYwMCkpKVxuICAgICAgICAuc29ydCgobSwgbikgPT4gbS5kaXN0IC0gbi5kaXN0KVxuICAgICAgICAuc2xpY2UoMCwgMik7XG5cbiAgICAgIGZvciAoY29uc3QgbiBvZiBuZWlnaGJvcnMpIHtcbiAgICAgICAgdGhpcy5yb2FkR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMucm9hZEdyYXBoaWNzLm1vdmVUbyhhLngsIGEueSArIDE4KTtcbiAgICAgICAgdGhpcy5yb2FkR3JhcGhpY3MubGluZVRvKG4ucG9zLngsIG4ucG9zLnkgKyAxOCk7XG4gICAgICAgIHRoaXMucm9hZEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNFcmFWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGVyYURlZiA9IEVSQVNbdGhpcy5zaW0uZXJhXSA/PyBFUkFTWzBdO1xuXG4gICAgLy8gV2FybSBjYW1wZmlyZSBkdXNrIC0+IGJyaWdodCBzdW5saXQgcml2ZXIgY2l0eSBhdG1vc3BoZXJlXG4gICAgaWYgKHRoaXMuZXJhT3ZlcmxheSkge1xuICAgICAgdGhpcy5lcmFPdmVybGF5LnNldEZpbGxTdHlsZShlcmFEZWYuYW1iaWVudFRpbnQsIHRoaXMuc2ltLmVyYSA9PT0gMCA/IDAuMDUgOiAwLjEgKyB0aGlzLnNpbS5lcmEgKiAwLjAzKTtcbiAgICB9XG5cbiAgICAvLyBBZGp1c3Qgd2FuZGVyaW5nIGdlb21ldHJpYy1mcmVzY28gY2l0aXplbiBjb3VudFxuICAgIHdoaWxlICh0aGlzLmNpdGl6ZW5zLmxlbmd0aCA8IGVyYURlZi5jaXRpemVuVGFyZ2V0KSB7XG4gICAgICB0aGlzLnNwYXduQ2l0aXplbigpO1xuICAgIH1cbiAgICB3aGlsZSAodGhpcy5jaXRpemVucy5sZW5ndGggPiBlcmFEZWYuY2l0aXplblRhcmdldCkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2l0aXplbnMucG9wKCk7XG4gICAgICBjPy5ncmFwaGljcy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gQWRqdXN0IHR1cnF1b2lzZSByaXZlciBib2F0cyBmb3IgRXJhIElJK1xuICAgIHdoaWxlICh0aGlzLmJvYXRzLmxlbmd0aCA8IGVyYURlZi5ib2F0Q291bnQpIHtcbiAgICAgIHRoaXMuc3Bhd25Cb2F0KHRoaXMuYm9hdHMubGVuZ3RoKTtcbiAgICB9XG4gICAgd2hpbGUgKHRoaXMuYm9hdHMubGVuZ3RoID4gZXJhRGVmLmJvYXRDb3VudCkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9hdHMucG9wKCk7XG4gICAgICBiPy5ncmFwaGljcy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Um9hZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DaXRpemVuKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1aWxkaW5nUGxvdHMgPSBBcnJheS5mcm9tKHRoaXMuc2ltLmJ1aWxkaW5ncy5rZXlzKCkpO1xuICAgIGNvbnN0IHN0YXJ0UGxvdCA9IGJ1aWxkaW5nUGxvdHMubGVuZ3RoID4gMFxuICAgICAgPyBidWlsZGluZ1Bsb3RzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGJ1aWxkaW5nUGxvdHMubGVuZ3RoKV1cbiAgICAgIDogODtcbiAgICBjb25zdCBzdGFydFBvcyA9IHRoaXMuZ2V0UGxvdFBvcyhzdGFydFBsb3QpO1xuICAgIGNvbnN0IHggPSBzdGFydFBvcy54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNjAsIDYwKTtcbiAgICBjb25zdCB5ID0gc3RhcnRQb3MueSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTMwLCA0MCk7XG5cbiAgICBjb25zdCBwYWxldHRlID0gWzB4MWI0Mzc1LCAweGM4NWEzMiwgMHgyNTk2OWMsIDB4ZTZhODI1LCAweDdjM2IyYV07XG4gICAgY29uc3QgdHVuaWNDb2xvciA9IHBhbGV0dGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcGFsZXR0ZS5sZW5ndGgpXTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb250YWluZXIuc2V0RGVwdGgoMjgpO1xuXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCA3LCAxMiwgNiwgMHgyNDE0MGQsIDAuMzUpO1xuICAgIGNvbnN0IGJvZHkgPSB0aGlzLmFkZC5wb2x5Z29uKDAsIDAsIFstNSwgNiwgNSwgNiwgMywgLTYsIC0zLCAtNl0sIHR1bmljQ29sb3IsIDEpO1xuICAgIGJvZHkuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDJlMWIxMiwgMSk7XG4gICAgY29uc3QgaGVhZCA9IHRoaXMuYWRkLmFyYygwLCAtMTAsIDQsIDAsIDM2MCwgZmFsc2UsIDB4ZjJjODliLCAxKTtcbiAgICBoZWFkLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgyZTFiMTIsIDEpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc2hhZG93LCBib2R5LCBoZWFkXSk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnBpY2tDaXRpemVuVGFyZ2V0KCk7XG4gICAgdGhpcy5jaXRpemVucy5wdXNoKHtcbiAgICAgIGdyYXBoaWNzOiBjb250YWluZXIsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRhcmdldFg6IHRhcmdldC54LFxuICAgICAgdGFyZ2V0WTogdGFyZ2V0LnksXG4gICAgICBzcGVlZDogUGhhc2VyLk1hdGguQmV0d2VlbigzNCwgNTgpLFxuICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGlja0NpdGl6ZW5UYXJnZXQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBrZXlzID0gQXJyYXkuZnJvbSh0aGlzLnNpbS5idWlsZGluZ3Mua2V5cygpKTtcbiAgICBjb25zdCBwbG90SWQgPSBrZXlzLmxlbmd0aCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuOFxuICAgICAgPyBrZXlzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGtleXMubGVuZ3RoKV1cbiAgICAgIDogVkFMTEVZX1BMT1RTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDE3KV0uaWQ7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRQbG90UG9zKHBsb3RJZCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHBvcy54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNzUsIDc1KSxcbiAgICAgIHk6IE1hdGgubWluKDU0NSwgcG9zLnkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yNSwgNDUpKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDaXRpemVucyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgPyBNYXRoLm1heCgwLjM1LCB0aGlzLnNpbS5zcGVlZCkgOiAwLjc7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2l0aXplbnMpIHtcbiAgICAgIGNvbnN0IGR4ID0gYy50YXJnZXRYIC0gYy54O1xuICAgICAgY29uc3QgZHkgPSBjLnRhcmdldFkgLSBjLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPCAxMCkge1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5waWNrQ2l0aXplblRhcmdldCgpO1xuICAgICAgICBjLnRhcmdldFggPSBuZXh0Lng7XG4gICAgICAgIGMudGFyZ2V0WSA9IG5leHQueTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBjLnNwZWVkICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICAgIGMueCArPSAoZHggLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgIGMueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICB9XG4gICAgICBjLmJvYlBoYXNlICs9IGR0ICogOSAqIHNwZWVkTXVsdDtcbiAgICAgIGMuZ3JhcGhpY3Muc2V0UG9zaXRpb24oYy54LCBjLnkgKyBNYXRoLnNpbihjLmJvYlBoYXNlKSAqIDEuOCk7XG4gICAgICBjLmdyYXBoaWNzLnNldERlcHRoKDEyICsgTWF0aC5mbG9vcihjLnkgLyAxMCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUml2ZXJDdXJ2ZSh0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIC8vIEZvbGxvd3MgdGhlIHdpbmRpbmcgdHVycXVvaXNlIHJpdmVyIGFjcm9zcyByaXZlcl92YWxsZXkucG5nICgyMDQ4eDEwMjQpXG4gICAgY29uc3QgeCA9IHQgKiBXT1JMRF9XSURUSDtcbiAgICBjb25zdCB5ID0gNjM1ICsgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAyLjE1ICsgMC4zNSkgKiA5OCAtICh0IC0gMC41KSAqIDM1O1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Cb2F0KGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IChpZHggKiAwLjIxICsgMC4xKSAlIDE7XG4gICAgY29uc3QgcG9zID0gdGhpcy5zYW1wbGVSaXZlckN1cnZlKHQpO1xuICAgIGNvbnN0IGRpcjogMSB8IC0xID0gaWR4ICUgMiA9PT0gMCA/IDEgOiAtMTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihwb3MueCwgcG9zLnkpO1xuICAgIGNvbnRhaW5lci5zZXREZXB0aCg4KTtcblxuICAgIGNvbnN0IGh1bGwgPSB0aGlzLmFkZC5wb2x5Z29uKDAsIDAsIFstMjAsIDAsIC0xMiwgOCwgMTIsIDgsIDIwLCAwLCAxMiwgLTUsIC0xMiwgLTVdLCAweDljNGUyNCwgMSk7XG4gICAgaHVsbC5zZXRTdHJva2VTdHlsZSgyLCAweDJlMWIxMiwgMSk7XG4gICAgY29uc3Qgc2FpbCA9IHRoaXMuYWRkLnBvbHlnb24oMCwgLTExLCBbLTEwLCA2LCAxMCwgNiwgNywgLTksIC03LCAtOV0sIDB4ZjhlZWQ4LCAxKTtcbiAgICBzYWlsLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgxYjQzNzUsIDEpO1xuICAgIGNvbnN0IHN0cmlwZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtMTAsIDE2LCA0LCAweDFiNDM3NSwgMSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtodWxsLCBzYWlsLCBzdHJpcGVdKTtcbiAgICB0aGlzLmJvYXRzLnB1c2goe1xuICAgICAgZ3JhcGhpY3M6IGNvbnRhaW5lcixcbiAgICAgIHQsXG4gICAgICBzcGVlZDogMC4wMjUgKyBNYXRoLnJhbmRvbSgpICogMC4wMTQsXG4gICAgICBkaXJlY3Rpb246IGRpcixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQm9hdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gTWF0aC5tYXgoMC4zLCB0aGlzLnNpbS5zcGVlZCkgOiAwLjY7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9hdHMpIHtcbiAgICAgIGIudCArPSBiLmRpcmVjdGlvbiAqIGIuc3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgIGlmIChiLnQgPiAxLjA0KSBiLnQgPSAtMC4wNDtcbiAgICAgIGlmIChiLnQgPCAtMC4wNCkgYi50ID0gMS4wNDtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2FtcGxlUml2ZXJDdXJ2ZShiLnQpO1xuICAgICAgY29uc3QgYWhlYWQgPSB0aGlzLnNhbXBsZVJpdmVyQ3VydmUoYi50ICsgMC4wMSAqIGIuZGlyZWN0aW9uKTtcbiAgICAgIGIuZ3JhcGhpY3Muc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIGIuZ3JhcGhpY3Muc2V0Um90YXRpb24oTWF0aC5hdGFuMihhaGVhZC55IC0gcG9zLnksIGFoZWFkLnggLSBwb3MueCkgKiAwLjM1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZGVuQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmN2M5NDgsIDB4MjU5NjljLCAweGM4NWEzMiwgMHhmZmY1ZDZdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM2LCA5NSk7XG4gICAgICBjb25zdCBjb2xvciA9IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF07XG4gICAgICBjb25zdCBzaGFyZCA9IHRoaXMuYWRkLnBvbHlnb24oeCwgeSwgWzAsIC02LCA2LCAwLCAwLCA2LCAtNiwgMF0sIGNvbG9yLCAxKTtcbiAgICAgIHNoYXJkLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgyZTFiMTIsIDAuOSk7XG4gICAgICBzaGFyZC5zZXREZXB0aCg1MCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNoYXJkLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QgLSAxOCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjMsXG4gICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xODAsIDE4MCksXG4gICAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc2hhcmQuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQnJlYWt0aHJvdWdoRGVmaW5pdGlvbixcbiAgQnVpbGRpbmdEZWZpbml0aW9uLFxuICBFcmFEZWZpbml0aW9uLFxuICBQbG90RGVmaW5pdGlvbixcbiAgU29jaWFsRXZlbnREZWZpbml0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMjA0ODtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSAxMDI0O1xuZXhwb3J0IGNvbnN0IFRBUkdFVF9QT1BVTEFUSU9OID0gNTAwMDA7XG5leHBvcnQgY29uc3QgQkFTRV9DT09QRVJBVElPTl9DQVAgPSA1MDtcblxuZXhwb3J0IGNvbnN0IEVSQVM6IEVyYURlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIGtpY2tlcjogJ0VyYSBJJyxcbiAgICBuYW1lOiAnV2FybSBDYW1wZmlyZXMnLFxuICAgIG1pblBvcDogMCxcbiAgICBhbWJpZW50VGludDogMHhmZmQ3YTgsXG4gICAgY2l0aXplblRhcmdldDogMTQsXG4gICAgYm9hdENvdW50OiAwLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAga2lja2VyOiAnRXJhIElJJyxcbiAgICBuYW1lOiAnQnVzdGxpbmcgVmlsbGFnZScsXG4gICAgbWluUG9wOiAxNTAsXG4gICAgYW1iaWVudFRpbnQ6IDB4ZmZlOGMyLFxuICAgIGNpdGl6ZW5UYXJnZXQ6IDI4LFxuICAgIGJvYXRDb3VudDogMixcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGtpY2tlcjogJ0VyYSBJSUknLFxuICAgIG5hbWU6ICdTdW5saXQgUml2ZXIgQ2l0eScsXG4gICAgbWluUG9wOiAxNTAwLFxuICAgIGFtYmllbnRUaW50OiAweGZmZjNkYyxcbiAgICBjaXRpemVuVGFyZ2V0OiA0NixcbiAgICBib2F0Q291bnQ6IDQsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBraWNrZXI6ICdFcmEgSVYnLFxuICAgIG5hbWU6ICdNZXRyb3BvbGlzIG9mIE15dGhzJyxcbiAgICBtaW5Qb3A6IDEwMDAwLFxuICAgIGFtYmllbnRUaW50OiAweGZmZjhlYixcbiAgICBjaXRpemVuVGFyZ2V0OiA2NCxcbiAgICBib2F0Q291bnQ6IDYsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQlVJTERJTkdTOiBCdWlsZGluZ0RlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnY2FtcGZpcmUnLFxuICAgIG5hbWU6ICdDYW1wZmlyZScsXG4gICAgc3ByaXRlS2V5OiAnYmxkZ19jYW1wZmlyZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JsZGdfY2FtcGZpcmUucG5nJyxcbiAgICBmb29kQ29zdDogMTUsXG4gICAgdG9rZW5Db3N0OiAxMCxcbiAgICBmb29kUmF0ZTogMCxcbiAgICBjb2hlc2lvblJhdGU6IDEuNSxcbiAgICB0b2tlblJhdGU6IDAuOSxcbiAgICBncm93dGhCb251czogMC4xMixcbiAgICBmZXJ0aWxlRm9vZE11bHQ6IDEsXG4gICAgc3VtbWFyeTogJysxLjUgQ29oZXNpb24vcyBcdTAwQjcgKzAuOSBUb2tlbnMvcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZvcmFnaW5nX2NhbXAnLFxuICAgIG5hbWU6ICdGb3JhZ2luZyBDYW1wJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX2ZvcmFnaW5nX2NhbXAnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ibGRnX2ZvcmFnaW5nX2NhbXAucG5nJyxcbiAgICBmb29kQ29zdDogMjAsXG4gICAgdG9rZW5Db3N0OiAxMCxcbiAgICBmb29kUmF0ZTogNC44LFxuICAgIGNvaGVzaW9uUmF0ZTogMC4xLFxuICAgIHRva2VuUmF0ZTogMC4zLFxuICAgIGdyb3d0aEJvbnVzOiAwLjE0LFxuICAgIGZlcnRpbGVGb29kTXVsdDogMS40NSxcbiAgICBzdW1tYXJ5OiAnKzQuOCBGb29kL3MgKCs0NSUgUml2ZXJiYW5rKScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYW5hcnknLFxuICAgIG5hbWU6ICdTaGFyZWQgR3JhbmFyeScsXG4gICAgc3ByaXRlS2V5OiAnYmxkZ19ncmFuYXJ5JyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmxkZ19ncmFuYXJ5LnBuZycsXG4gICAgZm9vZENvc3Q6IDM1LFxuICAgIHRva2VuQ29zdDogMzAsXG4gICAgZm9vZFJhdGU6IDkuMCxcbiAgICBjb2hlc2lvblJhdGU6IDAuOSxcbiAgICB0b2tlblJhdGU6IDAuNixcbiAgICBncm93dGhCb251czogMC4yNCxcbiAgICBmZXJ0aWxlRm9vZE11bHQ6IDEuMyxcbiAgICByZXF1aXJlZEJyZWFrdGhyb3VnaDogJ3N5bWJvbGljX2xhbmd1YWdlJyxcbiAgICBzdW1tYXJ5OiAnKzkuMCBGb29kL3MgXHUwMEI3ICswLjkgQ29oZXNpb24vcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyYWRlX3Bvc3QnLFxuICAgIG5hbWU6ICdUcmFkZSBQb3N0JyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX3RyYWRlX3Bvc3QnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ibGRnX3RyYWRlX3Bvc3QucG5nJyxcbiAgICBmb29kQ29zdDogNDUsXG4gICAgdG9rZW5Db3N0OiA0NSxcbiAgICBmb29kUmF0ZTogMy41LFxuICAgIGNvaGVzaW9uUmF0ZTogMC41LFxuICAgIHRva2VuUmF0ZTogNy41LFxuICAgIGdyb3d0aEJvbnVzOiAwLjM4LFxuICAgIGZlcnRpbGVGb29kTXVsdDogMS4xNSxcbiAgICByZXF1aXJlZEJyZWFrdGhyb3VnaDogJ2JhcnRlcl90b2tlbnMnLFxuICAgIHN1bW1hcnk6ICcrNy41IFRva2Vucy9zIFx1MDBCNyArMy41IEZvb2QvcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjcmliYWxfaGFsbCcsXG4gICAgbmFtZTogJ1NjcmliYWwgSGFsbCcsXG4gICAgc3ByaXRlS2V5OiAnYmxkZ19zY3JpYmFsX2hhbGwnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ibGRnX3NjcmliYWxfaGFsbC5wbmcnLFxuICAgIGZvb2RDb3N0OiA3NSxcbiAgICB0b2tlbkNvc3Q6IDg1LFxuICAgIGZvb2RSYXRlOiAyLjAsXG4gICAgY29oZXNpb25SYXRlOiAyLjYsXG4gICAgdG9rZW5SYXRlOiAxMy41LFxuICAgIGdyb3d0aEJvbnVzOiAwLjU1LFxuICAgIGZlcnRpbGVGb29kTXVsdDogMSxcbiAgICByZXF1aXJlZEJyZWFrdGhyb3VnaDogJ3dyaXR0ZW5fdGFsbGllcycsXG4gICAgc3VtbWFyeTogJysxMy41IFRva2Vucy9zIFx1MDBCNyArMi42IENvaGVzaW9uL3MnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXZpY19wbGF6YScsXG4gICAgbmFtZTogJ0NpdmljIFBsYXphJyxcbiAgICBzcHJpdGVLZXk6ICdibGRnX2NpdmljX3BsYXphJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmxkZ19jaXZpY19wbGF6YS5wbmcnLFxuICAgIGZvb2RDb3N0OiAxMTUsXG4gICAgdG9rZW5Db3N0OiAxNDAsXG4gICAgZm9vZFJhdGU6IDQuMCxcbiAgICBjb2hlc2lvblJhdGU6IDQuOCxcbiAgICB0b2tlblJhdGU6IDE4LjAsXG4gICAgZ3Jvd3RoQm9udXM6IDEuMTUsXG4gICAgZmVydGlsZUZvb2RNdWx0OiAxLFxuICAgIHJlcXVpcmVkQnJlYWt0aHJvdWdoOiAnY2l2aWNfbGF3cycsXG4gICAgc3VtbWFyeTogJys0LjggQ29oZXNpb24vcyBcdTAwQjcgTWV0cm9wb2xpcyBHcm93dGgnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJVSUxESU5HX01BUCA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgQlVJTERJTkdTLm1hcCgoYikgPT4gW2IuaWQsIGJdKVxuKSBhcyBSZWNvcmQ8QnVpbGRpbmdEZWZpbml0aW9uWydpZCddLCBCdWlsZGluZ0RlZmluaXRpb24+O1xuXG5leHBvcnQgY29uc3QgQlJFQUtUSFJPVUdIUzogQnJlYWt0aHJvdWdoRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdzeW1ib2xpY19sYW5ndWFnZScsXG4gICAgbmFtZTogJ1N5bWJvbGljIExhbmd1YWdlJyxcbiAgICBmb29kQ29zdDogMjIsXG4gICAgdG9rZW5Db3N0OiAxOCxcbiAgICBuZXdDYXA6IDE1MCxcbiAgICBtaW5Qb3A6IDM1LFxuICAgIHN1bW1hcnk6XG4gICAgICAnU2hhcmVkIG15dGhzIGFuZCBvcmFsIHN0b3J5dGVsbGluZyB1bml0ZSBzdHJhbmdlcnMgYmV5b25kIGtpbnNoaXAsIHJhaXNpbmcgY29vcGVyYXRpb24gdG8gRHVuYmFyXHUyMDE5cyBOdW1iZXIgKDE1MCkuJyxcbiAgICB1bmxvY2tzVGV4dDogJ0NhcCAtPiAxNTAgXHUwMEI3IFVubG9ja3MgU2hhcmVkIEdyYW5hcnkgXHUwMEI3ICsxLjAgQ29oZXNpb24vcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoYXJlZF9jYWxlbmRhcnMnLFxuICAgIG5hbWU6ICdTaGFyZWQgQ2FsZW5kYXJzJyxcbiAgICBmb29kQ29zdDogNTAsXG4gICAgdG9rZW5Db3N0OiA0MixcbiAgICBuZXdDYXA6IDI1MCxcbiAgICByZXF1aXJlczogJ3N5bWJvbGljX2xhbmd1YWdlJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0x1bmFyIGFuZCBzb2xhciBmZXN0aXZhbCBjeWNsZXMgc3luY2hyb25pemUgcGxhbnRpbmcsIGhhcnZlc3RzLCBhbmQgcml2ZXItZmxvb2QgcmVhZGluZXNzIGFjcm9zcyBjbGFucy4nLFxuICAgIHVubG9ja3NUZXh0OiAnQ2FwIC0+IDI1MCBcdTAwQjcgKzM1JSBGb29kIE91dHB1dCBcdTAwQjcgQnVmZmVycyBEcm91Z2h0cycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhcnRlcl90b2tlbnMnLFxuICAgIG5hbWU6ICdCYXJ0ZXIgVG9rZW5zJyxcbiAgICBmb29kQ29zdDogODAsXG4gICAgdG9rZW5Db3N0OiA3MCxcbiAgICBuZXdDYXA6IDEwMDAsXG4gICAgcmVxdWlyZXM6ICdzaGFyZWRfY2FsZW5kYXJzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1N0YW1wZWQgY2xheSB0b2tlbnMgbGV0IGRpc3RhbnQgbmVpZ2hib3JzIHRyYWRlIGdyYWluIGFuZCBjcmFmdCBnb29kcyB3aXRob3V0IHBlcnNvbmFsIGFjcXVhaW50YW5jZS4nLFxuICAgIHVubG9ja3NUZXh0OiAnQ2FwIC0+IDEsMDAwIFx1MDBCNyBVbmxvY2tzIFRyYWRlIFBvc3QgXHUwMEI3ICszNSUgVG9rZW5zJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hhcmVkX2dyYW5hcnlfcnVsZXMnLFxuICAgIG5hbWU6ICdTaGFyZWQgR3JhbmFyeSBSdWxlcycsXG4gICAgZm9vZENvc3Q6IDEzNSxcbiAgICB0b2tlbkNvc3Q6IDExNSxcbiAgICBuZXdDYXA6IDI1MDAsXG4gICAgcmVxdWlyZXM6ICdiYXJ0ZXJfdG9rZW5zJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NvbGxlY3RpdmUgc3RvcmFnZSBvYXRocyBwcmV2ZW50IGhvYXJkaW5nIGR1cmluZyBsZWFuIHNlYXNvbnMgYW5kIHN0YWJpbGl6ZSBncm93aW5nIHJpdmVyIGRpc3RyaWN0cy4nLFxuICAgIHVubG9ja3NUZXh0OiAnQ2FwIC0+IDIsNTAwIFx1MDBCNyAtMzAlIEZvb2QgVXBrZWVwIFx1MDBCNyArMS4yIENvaGVzaW9uL3MnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3cml0dGVuX3RhbGxpZXMnLFxuICAgIG5hbWU6ICdXcml0dGVuIFRhbGxpZXMnLFxuICAgIGZvb2RDb3N0OiAyMTAsXG4gICAgdG9rZW5Db3N0OiAyMDAsXG4gICAgbmV3Q2FwOiAxMDAwMCxcbiAgICByZXF1aXJlczogJ3NoYXJlZF9ncmFuYXJ5X3J1bGVzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0N1bmVpZm9ybS1zdHlsZSBjbGF5IGxlZGdlcnMgdHJhY2sgZ3JhaW4gdHJpYnV0ZXMsIGlycmlnYXRpb24gcm9zdGVycywgYW5kIHJlZ2lvbmFsIHRyZWF0aWVzIGF0IHNjYWxlLicsXG4gICAgdW5sb2Nrc1RleHQ6ICdDYXAgLT4gMTAsMDAwIFx1MDBCNyBVbmxvY2tzIFNjcmliYWwgSGFsbCBcdTAwQjcgKzQ1JSBUb2tlbnMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXZpY19sYXdzJyxcbiAgICBuYW1lOiAnQ2l2aWMgTGF3cyAmIFNoYXJlZCBNeXRocycsXG4gICAgZm9vZENvc3Q6IDM0MCxcbiAgICB0b2tlbkNvc3Q6IDM0MCxcbiAgICBuZXdDYXA6IDUwMDAwLFxuICAgIHJlcXVpcmVzOiAnd3JpdHRlbl90YWxsaWVzJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0NvZGlmaWVkIGNoYXJ0ZXJzIGFuZCBncmFuZCBjaXZpYyBzYW5jdHVhcmllcyBiaW5kIGZpZnR5IHRob3VzYW5kIHN0cmFuZ2VycyBpbnRvIG9uZSBzdW5saXQgcml2ZXIgY2l0eS4nLFxuICAgIHVubG9ja3NUZXh0OiAnQ2FwIC0+IDUwLDAwMCBcdTAwQjcgVW5sb2NrcyBDaXZpYyBQbGF6YSBcdTAwQjcgUmFwaWQgQ2l0eSBHcm93dGgnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJSRUFLVEhST1VHSF9NQVAgPSBPYmplY3QuZnJvbUVudHJpZXMoXG4gIEJSRUFLVEhST1VHSFMubWFwKChiKSA9PiBbYi5pZCwgYl0pXG4pIGFzIFJlY29yZDxCcmVha3Rocm91Z2hEZWZpbml0aW9uWydpZCddLCBCcmVha3Rocm91Z2hEZWZpbml0aW9uPjtcblxuLyoqXG4gKiAyMiBjdXJhdGVkIHNldHRsZW1lbnQgcGxvdHMgcG9zaXRpb25lZCBzdHJpY3RseSBvbiBvcGVuIGJ1aWxkYWJsZSBwbGFpbnNcbiAqIGFuZCBmZXJ0aWxlIG9saXZlLWdyZWVuIHJpdmVyYmFua3Mgb2Ygcml2ZXJfdmFsbGV5LnBuZyAoMjA0OHgxMDI0KSxcbiAqIGF2b2lkaW5nIHRoZSB3aW5kaW5nIHR1cnF1b2lzZSByaXZlciBhbmQgY29ybmVyIGNsaWZmcy9wYWxtcy5cbiAqL1xuZXhwb3J0IGNvbnN0IFZBTExFWV9QTE9UUzogUGxvdERlZmluaXRpb25bXSA9IFtcbiAgLy8gVXBwZXIgcGxhdGVhdSByb3cgMVxuICB7IGlkOiAwLCB4OiA0NjAsIHk6IDIxMCwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiAxLCB4OiA2OTAsIHk6IDE5NSwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiAyLCB4OiA5MjAsIHk6IDE4NSwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiAzLCB4OiAxMTUwLCB5OiAxODUsIHRlcnJhaW46ICdwbGFpbicgfSxcbiAgeyBpZDogNCwgeDogMTM4MCwgeTogMTk1LCB0ZXJyYWluOiAncGxhaW4nIH0sXG4gIHsgaWQ6IDUsIHg6IDE2MDAsIHk6IDIxNSwgdGVycmFpbjogJ3BsYWluJyB9LFxuXG4gIC8vIENlbnRyYWwgcGxhaW4gcm93IDIgKGhlYXJ0IG9mIHRoZSBzZXR0bGVtZW50KVxuICB7IGlkOiA2LCB4OiAzNTAsIHk6IDM0NSwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiA3LCB4OiA1ODUsIHk6IDMzNSwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiA4LCB4OiA4MjUsIHk6IDMzMCwgdGVycmFpbjogJ3BsYWluJyB9LCAvLyBTdGFydGluZyBDYW1wZmlyZVxuICB7IGlkOiA5LCB4OiAxMDY1LCB5OiAzMzAsIHRlcnJhaW46ICdwbGFpbicgfSxcbiAgeyBpZDogMTAsIHg6IDEzMDUsIHk6IDMzNSwgdGVycmFpbjogJ3BsYWluJyB9LFxuICB7IGlkOiAxMSwgeDogMTU0NSwgeTogMzQ1LCB0ZXJyYWluOiAncGxhaW4nIH0sXG4gIHsgaWQ6IDEyLCB4OiAxNzU1LCB5OiAzNTUsIHRlcnJhaW46ICdwbGFpbicgfSxcblxuICAvLyBOb3J0aCBmZXJ0aWxlIHJpdmVyYmFuayByb3cgMyAoYm9udXMgRm9vZClcbiAgeyBpZDogMTMsIHg6IDQ0MCwgeTogNDk1LCB0ZXJyYWluOiAnZmVydGlsZScgfSxcbiAgeyBpZDogMTQsIHg6IDY5MCwgeTogNTM1LCB0ZXJyYWluOiAnZmVydGlsZScgfSwgLy8gU3RhcnRpbmcgRm9yYWdpbmcgQ2FtcFxuICB7IGlkOiAxNSwgeDogOTU1LCB5OiA0OTIsIHRlcnJhaW46ICdmZXJ0aWxlJyB9LFxuICB7IGlkOiAxNiwgeDogMTIxNSwgeTogNDU1LCB0ZXJyYWluOiAnZmVydGlsZScgfSxcbiAgeyBpZDogMTcsIHg6IDE0NzAsIHk6IDQ0NSwgdGVycmFpbjogJ2ZlcnRpbGUnIH0sXG5cbiAgLy8gU291dGggZmVydGlsZSByaXZlcmJhbmsgJiB0ZXJyYWNlIHJvdyA0XG4gIHsgaWQ6IDE4LCB4OiA1ODAsIHk6IDg2NSwgdGVycmFpbjogJ2ZlcnRpbGUnIH0sXG4gIHsgaWQ6IDE5LCB4OiA4NTUsIHk6IDg3NSwgdGVycmFpbjogJ2ZlcnRpbGUnIH0sXG4gIHsgaWQ6IDIwLCB4OiAxMTM1LCB5OiA4NDUsIHRlcnJhaW46ICdmZXJ0aWxlJyB9LFxuICB7IGlkOiAyMSwgeDogMTQwNSwgeTogODM1LCB0ZXJyYWluOiAnZmVydGlsZScgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTT0NJQUxfRVZFTlRTOiBTb2NpYWxFdmVudERlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAncml2YWxfbWlncmF0aW9uJyxcbiAgICBraWNrZXI6ICdNaWdyYXRpb24gRXZlbnQnLFxuICAgIHRpdGxlOiAnUml2YWwgQmFuZCBhdCB0aGUgUml2ZXJiZW5kJyxcbiAgICBib2R5OiAnQSBuZWlnaGJvcmluZyBmb3JhZ2luZyBjbGFuIGFycml2ZXMgc2Vla2luZyB3YXRlciBhbmQgaGVhcnRoLWZpcmUuIFdlbGNvbWluZyB0aGVtIHN3ZWxscyB5b3VyIG51bWJlcnMsIGJ1dCB1bmZhbWlsaWFyIGN1c3RvbXMgdGVzdCBsb2NhbCB0cnVzdC4nLFxuICAgIG1pbkVyYTogMCxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnU2hhcmUgdGhlIEhlYXJ0aCAmIFdlbGNvbWUgVGhlbScsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICcrMjUlIFBvcHVsYXRpb24gXHUwMEI3ICsyMCBUb2tlbnMgXHUwMEI3IC0xMCBDb2hlc2lvbicsXG4gICAgICAgIHBvcERlbHRhOiAwLjI1LFxuICAgICAgICB0b2tlbkRlbHRhOiAyMCxcbiAgICAgICAgY29oZXNpb25EZWx0YTogLTEwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdFeGNoYW5nZSBHaWZ0cyAmIEZvcm0gYW4gQWxsaWFuY2UnLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnLTIwIEZvb2QgXHUwMEI3ICsxNCBDb2hlc2lvbiBcdTAwQjcgKzE1IFRva2VucycsXG4gICAgICAgIGZvb2REZWx0YTogLTIwLFxuICAgICAgICBjb2hlc2lvbkRlbHRhOiAxNCxcbiAgICAgICAgdG9rZW5EZWx0YTogMTUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcnZlc3RfZmVzdGl2YWwnLFxuICAgIGtpY2tlcjogJ1NlYXNvbmFsIE9wcG9ydHVuaXR5JyxcbiAgICB0aXRsZTogJ0dvbGRlbiBTaWx0IEhhcnZlc3QnLFxuICAgIGJvZHk6ICdSaWNoIHJpdmVyIHNpbHQgeWllbGRzIGFuIGFidW5kYW50IGhhcnZlc3Qgb2Ygd2lsZCBiYXJsZXkgYW5kIGZpZ3MuIEVsZGVycyBhc2sgd2hldGhlciB0byBob2xkIGEgdW5pdGluZyBteXRoLWZlc3RpdmFsIG9yIGZpbGwgdGhlIHN0b3Jlcy4nLFxuICAgIG1pbkVyYTogMCxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSG9zdCBhIEdyYW5kIFN0b3J5dGVsbGluZyBGZWFzdCcsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICcrMTggQ29oZXNpb24gXHUwMEI3ICsyNSBUb2tlbnMnLFxuICAgICAgICBjb2hlc2lvbkRlbHRhOiAxOCxcbiAgICAgICAgdG9rZW5EZWx0YTogMjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsYWJlbDogJ1NlYWwgdGhlIFN1cnBsdXMgaW4gQ2xheSBKYXJzJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJys2NSBGb29kIFx1MDBCNyArNSBDb2hlc2lvbicsXG4gICAgICAgIGZvb2REZWx0YTogNjUsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZhY3Rpb25fc3BsaXQnLFxuICAgIGtpY2tlcjogJ1NvY2lhbCBGcmljdGlvbicsXG4gICAgdGl0bGU6ICdXaGlzcGVyZWQgRmFjdGlvbiBTcGxpdCcsXG4gICAgYm9keTogJ1J1bW9ycyBzcHJlYWQgYWNyb3NzIHRoZSBvdXRlciBzaGVsdGVycyB0aGF0IGlubmVyLWNpcmNsZSBlbGRlcnMga2VlcCB0aGUgY2hvaWNlc3Qgcml2ZXIgcGxvdHMuIFdpdGhvdXQgbWVkaWF0aW9uLCBmYW1pbGllcyBtYXkgYnJlYWsgYXdheS4nLFxuICAgIG1pbkVyYTogMCxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSG9sZCBhbiBPcGVuIENvdW5jaWwgJiBSZWRpc3RyaWJ1dGUnLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnLTI1IEZvb2QgXHUwMEI3IC0xNSBUb2tlbnMgXHUwMEI3ICsxNiBDb2hlc2lvbicsXG4gICAgICAgIGZvb2REZWx0YTogLTI1LFxuICAgICAgICB0b2tlbkRlbHRhOiAtMTUsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDE2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdJbnZva2UgQW5jZXN0cmFsIE15dGhzIG9mIFVuaXR5JyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJy0xMiBDb2hlc2lvbiBcdTAwQjcgKzM1IFRva2VucycsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IC0xMixcbiAgICAgICAgdG9rZW5EZWx0YTogMzUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Ryb3VnaHQnLFxuICAgIGtpY2tlcjogJ0Vudmlyb25tZW50YWwgQ3Jpc2lzJyxcbiAgICB0aXRsZTogJ0RyeSBXaW5kcyBPdmVyIHRoZSBWYWxsZXknLFxuICAgIGJvZHk6ICdTdW1tZXIgcmFpbnMgYXJyaXZlIGxhdGUgYW5kIHRoZSB0dXJxdW9pc2Ugcml2ZXIgcnVucyBzaGFsbG93LiBGYW1pbGllcyBsb29rIHRvIHRoZSBjb21tdW5pdHkgbGVhZGVycyBmb3IgY2FsbSBjb29yZGluYXRpb24uJyxcbiAgICBtaW5FcmE6IDAsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0VuZm9yY2UgRmFpciBSYXRpb25pbmcgUnVsZXMnLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnLTM1IEZvb2QgXHUwMEI3ICsxMCBDb2hlc2lvbicsXG4gICAgICAgIGZvb2REZWx0YTogLTM1LFxuICAgICAgICBjb2hlc2lvbkRlbHRhOiAxMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnQmFydGVyIFRva2VucyB3aXRoIFVwc3RyZWFtIENsYW5zJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJy0zNSBUb2tlbnMgXHUwMEI3ICs0NSBGb29kJyxcbiAgICAgICAgdG9rZW5EZWx0YTogLTM1LFxuICAgICAgICBmb29kRGVsdGE6IDQ1LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3YW5kZXJpbmdfYmFyZHMnLFxuICAgIGtpY2tlcjogJ0N1bHR1cmFsIE1pbGVzdG9uZScsXG4gICAgdGl0bGU6ICdDaGFudHMgb2YgdGhlIFJpdmVyIEZvdW5kZXJzJyxcbiAgICBib2R5OiAnVHJhdmVsaW5nIHNpbmdlcnMgY29tcG9zZSBhIHJoeXRobWljIGZyZXNjby1iYWxsYWQgYWJvdXQgeW91ciB2YWxsZXlcdTIwMTlzIHNoYXJlZCBvcmlnaW5zLCBkcmF3aW5nIGN1cmlvdXMgdHJhZGVycyBhbmQgcGlsZ3JpbXMuJyxcbiAgICBtaW5FcmE6IDEsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ1Nwb25zb3IgdGhlIFNpbmdlcnMgYXQgRXZlcnkgUGxhemEnLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnLTMwIFRva2VucyBcdTAwQjcgKzIwIENvaGVzaW9uIFx1MDBCNyArMTglIFBvcHVsYXRpb24nLFxuICAgICAgICB0b2tlbkRlbHRhOiAtMzAsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDIwLFxuICAgICAgICBwb3BEZWx0YTogMC4xOCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSW5zY3JpYmUgdGhlIE15dGggb24gQ2xheSBUYWJsZXRzJyxcbiAgICAgICAgZWZmZWN0U3VtbWFyeTogJys2MCBUb2tlbnMgXHUwMEI3ICs4IENvaGVzaW9uJyxcbiAgICAgICAgdG9rZW5EZWx0YTogNjAsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDgsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rva2VuX2Rpc3B1dGUnLFxuICAgIGtpY2tlcjogJ1RyYWRlIENyaXNpcycsXG4gICAgdGl0bGU6ICdDb3VudGVyZmVpdCBDbGF5IFRva2VucycsXG4gICAgYm9keTogJ01lcmNoYW50cyBkaXNjb3ZlciB1bnN0YW1wZWQgY2xheSB0b2tlbnMgY2lyY3VsYXRpbmcgbmVhciB0aGUgcml2ZXIgZG9ja3MsIHRocmVhdGVuaW5nIGZhaXRoIGluIHJlZ2lvbmFsIGJhcnRlci4nLFxuICAgIG1pbkVyYTogMSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSXNzdWUgT2ZmaWNpYWwgTGFwaXMtU3RhbXBlZCBTZWFscycsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICctNDAgVG9rZW5zIFx1MDBCNyArMTYgQ29oZXNpb24nLFxuICAgICAgICB0b2tlbkRlbHRhOiAtNDAsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDE2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdEZWNsYXJlIGEgT25lLVRpbWUgTWFya2V0IEp1YmlsZWUnLFxuICAgICAgICBlZmZlY3RTdW1tYXJ5OiAnLTQ1IEZvb2QgXHUwMEI3ICs1NSBUb2tlbnMgXHUwMEI3ICs2IENvaGVzaW9uJyxcbiAgICAgICAgZm9vZERlbHRhOiAtNDUsXG4gICAgICAgIHRva2VuRGVsdGE6IDU1LFxuICAgICAgICBjb2hlc2lvbkRlbHRhOiA2LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaWxncmltX2NhcmF2YW4nLFxuICAgIGtpY2tlcjogJ01ldHJvcG9saXMgQm9vbScsXG4gICAgdGl0bGU6ICdDYXJhdmFuIG9mIHRoZSBTdW5saXQgUml2ZXInLFxuICAgIGJvZHk6ICdXb3JkIG9mIHlvdXIgcGVhY2VmdWwgY2l2aWMgbGF3cyByZWFjaGVzIGRpc3RhbnQgdmFsbGV5cy4gVGhvdXNhbmRzIG9mIGFydGlzYW5zIGFuZCByaXZlci1mb2xrIGFzayB0byBzZXR0bGUgYmVuZWF0aCB5b3VyIGJhbm5lcnMuJyxcbiAgICBtaW5FcmE6IDIsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0dyYW50IENpdmljIENoYXJ0ZXJzIHRvIEFsbCBBcnJpdmFscycsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICcrMzAlIFBvcHVsYXRpb24gXHUwMEI3ICs4MCBUb2tlbnMgXHUwMEI3IC04IENvaGVzaW9uJyxcbiAgICAgICAgcG9wRGVsdGE6IDAuMyxcbiAgICAgICAgdG9rZW5EZWx0YTogODAsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IC04LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdXZWxjb21lIEFydGlzYW5zICYgU2hhcmUgR3JhbmFyeSBCcmVhZCcsXG4gICAgICAgIGVmZmVjdFN1bW1hcnk6ICctNzAgRm9vZCBcdTAwQjcgKzE1JSBQb3B1bGF0aW9uIFx1MDBCNyArMTQgQ29oZXNpb24nLFxuICAgICAgICBmb29kRGVsdGE6IC03MCxcbiAgICAgICAgcG9wRGVsdGE6IDAuMTUsXG4gICAgICAgIGNvaGVzaW9uRGVsdGE6IDE0LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQkFTRV9DT09QRVJBVElPTl9DQVAsXG4gIEJSRUFLVEhST1VHSF9NQVAsXG4gIEJSRUFLVEhST1VHSFMsXG4gIEJVSUxESU5HX01BUCxcbiAgRVJBUyxcbiAgU09DSUFMX0VWRU5UUyxcbiAgVEFSR0VUX1BPUFVMQVRJT04sXG4gIFZBTExFWV9QTE9UUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIEJyZWFrdGhyb3VnaElkLFxuICBCdWlsZGluZ0lkLFxuICBQbGFjZWRCdWlsZGluZyxcbiAgU2NyZWVuU3RhdGUsXG4gIFNpbXVsYXRpb25TbmFwc2hvdCxcbiAgU29jaWFsRXZlbnREZWZpbml0aW9uLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFNldHRsZW1lbnRTaW0gZXh0ZW5kcyBFdmVudEVtaXR0ZXIge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwb3B1bGF0aW9uID0gMzg7XG4gIHB1YmxpYyBwZWFrUG9wdWxhdGlvbiA9IDM4O1xuICBwdWJsaWMgY29vcGVyYXRpb25DYXAgPSBCQVNFX0NPT1BFUkFUSU9OX0NBUDtcbiAgcHVibGljIGZvb2QgPSA2NTtcbiAgcHVibGljIGNvaGVzaW9uID0gODA7XG4gIHB1YmxpYyB0b2tlbnMgPSAzMDtcbiAgcHVibGljIGZvb2RSYXRlID0gMDtcbiAgcHVibGljIGNvaGVzaW9uUmF0ZSA9IDA7XG4gIHB1YmxpYyB0b2tlblJhdGUgPSAwO1xuICBwdWJsaWMgcG9wUmF0ZSA9IDA7XG4gIHB1YmxpYyBlcmEgPSAwO1xuICBwdWJsaWMgZnJpY3Rpb25BY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIGZyaWN0aW9uV2FybmluZyA9IGZhbHNlO1xuICBwdWJsaWMgc3BlZWQ6IDAgfCAxIHwgMiA9IDE7XG4gIHB1YmxpYyBlbGFwc2VkU2Vjb25kcyA9IDA7XG5cbiAgcHVibGljIHVubG9ja2VkID0gbmV3IFNldDxCcmVha3Rocm91Z2hJZD4oKTtcbiAgcHVibGljIGJ1aWxkaW5ncyA9IG5ldyBNYXA8bnVtYmVyLCBQbGFjZWRCdWlsZGluZz4oKTtcbiAgcHVibGljIGFjdGl2ZUV2ZW50OiBTb2NpYWxFdmVudERlZmluaXRpb24gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGV2ZW50Q29vbGRvd24gPSAyNjtcbiAgcHJpdmF0ZSBldmVudENvdW50ZXIgPSAwO1xuICBwcml2YXRlIGxhc3RXYXJuZWRGcmljdGlvbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChpbml0aWFsU2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gaW5pdGlhbFNjcmVlbjtcbiAgICB0aGlzLnBvcHVsYXRpb24gPSAzODtcbiAgICB0aGlzLnBlYWtQb3B1bGF0aW9uID0gMzg7XG4gICAgdGhpcy5jb29wZXJhdGlvbkNhcCA9IEJBU0VfQ09PUEVSQVRJT05fQ0FQO1xuICAgIHRoaXMuZm9vZCA9IDY1O1xuICAgIHRoaXMuY29oZXNpb24gPSA4MDtcbiAgICB0aGlzLnRva2VucyA9IDMwO1xuICAgIHRoaXMuZXJhID0gMDtcbiAgICB0aGlzLmZyaWN0aW9uQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5mcmljdGlvbldhcm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLmVsYXBzZWRTZWNvbmRzID0gMDtcbiAgICB0aGlzLnVubG9ja2VkLmNsZWFyKCk7XG4gICAgdGhpcy5idWlsZGluZ3MuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICB0aGlzLmV2ZW50Q29vbGRvd24gPSAyNjtcbiAgICB0aGlzLmV2ZW50Q291bnRlciA9IDA7XG4gICAgdGhpcy5sYXN0V2FybmVkRnJpY3Rpb24gPSBmYWxzZTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCBwcmVoaXN0b3JpYyBmb3JhZ2luZyBiYW5kIHN0cnVjdHVyZXNcbiAgICB0aGlzLmJ1aWxkaW5ncy5zZXQoOCwgeyBwbG90SWQ6IDgsIHR5cGU6ICdjYW1wZmlyZScsIGxldmVsOiAxIH0pO1xuICAgIHRoaXMuYnVpbGRpbmdzLnNldCgxNCwgeyBwbG90SWQ6IDE0LCB0eXBlOiAnZm9yYWdpbmdfY2FtcCcsIGxldmVsOiAxIH0pO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVSYXRlcygpO1xuICAgIHRoaXMuZW1pdCgncmVzZXQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0KCdwbGF5aW5nJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWQoc3BlZWQ6IDAgfCAxIHwgMik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWQgPSBzcGVlZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRVcGdyYWRlQ29zdChidWlsZGluZzogUGxhY2VkQnVpbGRpbmcpOiB7IGZvb2Q6IG51bWJlcjsgdG9rZW5zOiBudW1iZXIgfSB7XG4gICAgY29uc3QgZGVmID0gQlVJTERJTkdfTUFQW2J1aWxkaW5nLnR5cGVdO1xuICAgIGNvbnN0IG11bHQgPSBidWlsZGluZy5sZXZlbCA9PT0gMSA/IDEuNDUgOiAyLjI7XG4gICAgcmV0dXJuIHtcbiAgICAgIGZvb2Q6IE1hdGgucm91bmQoZGVmLmZvb2RDb3N0ICogbXVsdCksXG4gICAgICB0b2tlbnM6IE1hdGgucm91bmQoZGVmLnRva2VuQ29zdCAqIG11bHQpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgY2FuQWZmb3JkKGZvb2RDb3N0OiBudW1iZXIsIHRva2VuQ29zdDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZm9vZCA+PSBmb29kQ29zdCAmJiB0aGlzLnRva2VucyA+PSB0b2tlbkNvc3Q7XG4gIH1cblxuICBwdWJsaWMgaXNCdWlsZGluZ1VubG9ja2VkKHR5cGU6IEJ1aWxkaW5nSWQpOiBib29sZWFuIHtcbiAgICBjb25zdCBkZWYgPSBCVUlMRElOR19NQVBbdHlwZV07XG4gICAgcmV0dXJuICFkZWYucmVxdWlyZWRCcmVha3Rocm91Z2ggfHwgdGhpcy51bmxvY2tlZC5oYXMoZGVmLnJlcXVpcmVkQnJlYWt0aHJvdWdoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZUJ1aWxkaW5nKHBsb3RJZDogbnVtYmVyLCB0eXBlOiBCdWlsZGluZ0lkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwbG90ID0gVkFMTEVZX1BMT1RTLmZpbmQoKHApID0+IHAuaWQgPT09IHBsb3RJZCk7XG4gICAgaWYgKCFwbG90IHx8IHRoaXMuYnVpbGRpbmdzLmhhcyhwbG90SWQpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKCF0aGlzLmlzQnVpbGRpbmdVbmxvY2tlZCh0eXBlKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZGVmID0gQlVJTERJTkdfTUFQW3R5cGVdO1xuICAgIGlmICghdGhpcy5jYW5BZmZvcmQoZGVmLmZvb2RDb3N0LCBkZWYudG9rZW5Db3N0KSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5mb29kIC09IGRlZi5mb29kQ29zdDtcbiAgICB0aGlzLnRva2VucyAtPSBkZWYudG9rZW5Db3N0O1xuICAgIGNvbnN0IHBsYWNlZDogUGxhY2VkQnVpbGRpbmcgPSB7IHBsb3RJZCwgdHlwZSwgbGV2ZWw6IDEgfTtcbiAgICB0aGlzLmJ1aWxkaW5ncy5zZXQocGxvdElkLCBwbGFjZWQpO1xuICAgIHRoaXMucmVjb21wdXRlUmF0ZXMoKTtcblxuICAgIHRoaXMuZW1pdCgnYnVpbGRpbmctcGxhY2VkJywgcGxhY2VkKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1cGdyYWRlQnVpbGRpbmcocGxvdElkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuYnVpbGRpbmdzLmdldChwbG90SWQpO1xuICAgIGlmICghcGxhY2VkIHx8IHBsYWNlZC5sZXZlbCA+PSAzKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRVcGdyYWRlQ29zdChwbGFjZWQpO1xuICAgIGlmICghdGhpcy5jYW5BZmZvcmQoY29zdC5mb29kLCBjb3N0LnRva2VucykpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuZm9vZCAtPSBjb3N0LmZvb2Q7XG4gICAgdGhpcy50b2tlbnMgLT0gY29zdC50b2tlbnM7XG4gICAgcGxhY2VkLmxldmVsICs9IDE7XG4gICAgdGhpcy5yZWNvbXB1dGVSYXRlcygpO1xuXG4gICAgdGhpcy5lbWl0KCdidWlsZGluZy11cGdyYWRlZCcsIHBsYWNlZCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlQnVpbGRpbmcocGxvdElkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuYnVpbGRpbmdzLmdldChwbG90SWQpO1xuICAgIGlmICghcGxhY2VkKSByZXR1cm4gZmFsc2U7XG4gICAgLy8gS2VlcCBhdCBsZWFzdCBvbmUgc3RydWN0dXJlIHNvIHRoZSBiYW5kIGlzbid0IGVtcHR5XG4gICAgaWYgKHRoaXMuYnVpbGRpbmdzLnNpemUgPD0gMSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZGVmID0gQlVJTERJTkdfTUFQW3BsYWNlZC50eXBlXTtcbiAgICB0aGlzLmZvb2QgKz0gTWF0aC5yb3VuZChkZWYuZm9vZENvc3QgKiAwLjQ1KTtcbiAgICB0aGlzLnRva2VucyArPSBNYXRoLnJvdW5kKGRlZi50b2tlbkNvc3QgKiAwLjQ1KTtcbiAgICB0aGlzLmJ1aWxkaW5ncy5kZWxldGUocGxvdElkKTtcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG5cbiAgICB0aGlzLmVtaXQoJ2J1aWxkaW5nLXJlbW92ZWQnLCBwbG90SWQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGNhblVubG9ja0JyZWFrdGhyb3VnaChpZDogQnJlYWt0aHJvdWdoSWQpOiB7XG4gICAgb2s6IGJvb2xlYW47XG4gICAgcmVhc29uPzogc3RyaW5nO1xuICB9IHtcbiAgICBpZiAodGhpcy51bmxvY2tlZC5oYXMoaWQpKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1VubG9ja2VkJyB9O1xuICAgIGNvbnN0IGRlZiA9IEJSRUFLVEhST1VHSF9NQVBbaWRdO1xuICAgIGlmIChkZWYucmVxdWlyZXMgJiYgIXRoaXMudW5sb2NrZWQuaGFzKGRlZi5yZXF1aXJlcykpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgUmVxdWlyZXMgJHtCUkVBS1RIUk9VR0hfTUFQW2RlZi5yZXF1aXJlc10ubmFtZX1gIH07XG4gICAgfVxuICAgIGlmIChkZWYubWluUG9wICYmIHRoaXMucG9wdWxhdGlvbiA8IGRlZi5taW5Qb3ApIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBgUmVhY2ggJHtkZWYubWluUG9wfSByZXNpZGVudHNgIH07XG4gICAgfVxuICAgIGlmICghdGhpcy5jYW5BZmZvcmQoZGVmLmZvb2RDb3N0LCBkZWYudG9rZW5Db3N0KSkge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdOZWVkIG1vcmUgRm9vZCBvciBUb2tlbnMnIH07XG4gICAgfVxuICAgIHJldHVybiB7IG9rOiB0cnVlIH07XG4gIH1cblxuICBwdWJsaWMgaGFzQWZmb3JkYWJsZUJyZWFrdGhyb3VnaCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gQlJFQUtUSFJPVUdIUy5zb21lKChiKSA9PiB0aGlzLmNhblVubG9ja0JyZWFrdGhyb3VnaChiLmlkKS5vayk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQnJlYWt0aHJvdWdoKGlkOiBCcmVha3Rocm91Z2hJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhblVubG9ja0JyZWFrdGhyb3VnaChpZCk7XG4gICAgaWYgKCFjaGVjay5vaykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZGVmID0gQlJFQUtUSFJPVUdIX01BUFtpZF07XG4gICAgdGhpcy5mb29kIC09IGRlZi5mb29kQ29zdDtcbiAgICB0aGlzLnRva2VucyAtPSBkZWYudG9rZW5Db3N0O1xuICAgIHRoaXMudW5sb2NrZWQuYWRkKGlkKTtcbiAgICB0aGlzLmNvb3BlcmF0aW9uQ2FwID0gTWF0aC5tYXgodGhpcy5jb29wZXJhdGlvbkNhcCwgZGVmLm5ld0NhcCk7XG4gICAgLy8gQ2VsZWJyYXRvcnkgY29oZXNpb24gc3VyZ2UgdXBvbiBzaGFyZWQgY3VsdHVyYWwgYnJlYWt0aHJvdWdoXG4gICAgdGhpcy5jb2hlc2lvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5jb2hlc2lvbiArIDE0KTtcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG5cbiAgICB0aGlzLmVtaXQoJ2JyZWFrdGhyb3VnaC11bmxvY2tlZCcsIGRlZik7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZUV2ZW50KGNob2ljZUluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlRXZlbnQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjaG9pY2UgPSB0aGlzLmFjdGl2ZUV2ZW50LmNob2ljZXNbY2hvaWNlSW5kZXhdO1xuICAgIGlmICghY2hvaWNlKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoY2hvaWNlLmZvb2REZWx0YSkge1xuICAgICAgbGV0IGRlbHRhID0gY2hvaWNlLmZvb2REZWx0YTtcbiAgICAgIGlmIChkZWx0YSA8IDAgJiYgdGhpcy51bmxvY2tlZC5oYXMoJ3NoYXJlZF9jYWxlbmRhcnMnKSkge1xuICAgICAgICBkZWx0YSA9IE1hdGgucm91bmQoZGVsdGEgKiAwLjcyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZm9vZCA9IE1hdGgubWF4KDAsIHRoaXMuZm9vZCArIGRlbHRhKTtcbiAgICB9XG4gICAgaWYgKGNob2ljZS50b2tlbkRlbHRhKSB7XG4gICAgICB0aGlzLnRva2VucyA9IE1hdGgubWF4KDAsIHRoaXMudG9rZW5zICsgY2hvaWNlLnRva2VuRGVsdGEpO1xuICAgIH1cbiAgICBpZiAoY2hvaWNlLmNvaGVzaW9uRGVsdGEpIHtcbiAgICAgIHRoaXMuY29oZXNpb24gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMuY29oZXNpb24gKyBjaG9pY2UuY29oZXNpb25EZWx0YSkpO1xuICAgIH1cbiAgICBpZiAoY2hvaWNlLnBvcERlbHRhKSB7XG4gICAgICBjb25zdCBnYWluZWQgPSBNYXRoLm1heCg2LCBNYXRoLnJvdW5kKHRoaXMucG9wdWxhdGlvbiAqIGNob2ljZS5wb3BEZWx0YSkpO1xuICAgICAgdGhpcy5wb3B1bGF0aW9uID0gTWF0aC5taW4oVEFSR0VUX1BPUFVMQVRJT04sIHRoaXMucG9wdWxhdGlvbiArIGdhaW5lZCk7XG4gICAgICB0aGlzLnBlYWtQb3B1bGF0aW9uID0gTWF0aC5tYXgodGhpcy5wZWFrUG9wdWxhdGlvbiwgdGhpcy5wb3B1bGF0aW9uKTtcbiAgICB9XG5cbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG4gICAgdGhpcy5jaGVja0VuZENvbmRpdGlvbnMoKTtcbiAgICB0aGlzLmVtaXQoJ2V2ZW50LXJlc29sdmVkJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlciwgaWdub3JlU3BlZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlRXZlbnQpIHJldHVybjtcbiAgICBjb25zdCBtdWx0ID0gaWdub3JlU3BlZWQgPyAxIDogdGhpcy5zcGVlZDtcbiAgICBpZiAobXVsdCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMjUsIE1hdGgubWF4KDAsIGR0U2Vjb25kcykpICogbXVsdDtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICB0aGlzLnJlY29tcHV0ZVJhdGVzKCk7XG5cbiAgICAvLyBVcGRhdGUgcmVzb3VyY2VzXG4gICAgdGhpcy5mb29kID0gTWF0aC5tYXgoMCwgdGhpcy5mb29kICsgdGhpcy5mb29kUmF0ZSAqIGR0KTtcbiAgICB0aGlzLnRva2VucyA9IE1hdGgubWF4KDAsIHRoaXMudG9rZW5zICsgdGhpcy50b2tlblJhdGUgKiBkdCk7XG4gICAgdGhpcy5jb2hlc2lvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5jb2hlc2lvbiArIHRoaXMuY29oZXNpb25SYXRlICogZHQpKTtcblxuICAgIC8vIFVwZGF0ZSBwb3B1bGF0aW9uXG4gICAgdGhpcy5wb3B1bGF0aW9uID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKFRBUkdFVF9QT1BVTEFUSU9OLCB0aGlzLnBvcHVsYXRpb24gKyB0aGlzLnBvcFJhdGUgKiBkdCkpO1xuICAgIHRoaXMucGVha1BvcHVsYXRpb24gPSBNYXRoLm1heCh0aGlzLnBlYWtQb3B1bGF0aW9uLCBNYXRoLmZsb29yKHRoaXMucG9wdWxhdGlvbikpO1xuXG4gICAgLy8gQ2hlY2sgRXJhIHByb2dyZXNzaW9uXG4gICAgY29uc3QgbmV4dEVyYSA9IHRoaXMuY29tcHV0ZUVyYUZvclBvcHVsYXRpb24odGhpcy5wb3B1bGF0aW9uKTtcbiAgICBpZiAobmV4dEVyYSA+IHRoaXMuZXJhKSB7XG4gICAgICB0aGlzLmVyYSA9IG5leHRFcmE7XG4gICAgICB0aGlzLmNvaGVzaW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLmNvaGVzaW9uICsgMTApO1xuICAgICAgdGhpcy5lbWl0KCdlcmEtY2hhbmdlZCcsIEVSQVNbdGhpcy5lcmFdKTtcbiAgICB9XG5cbiAgICAvLyBXYXJuIGF1ZGlvIGN1ZSBvbiBjcm9zc2luZyBpbnRvIGZyaWN0aW9uXG4gICAgaWYgKHRoaXMuZnJpY3Rpb25BY3RpdmUgJiYgIXRoaXMubGFzdFdhcm5lZEZyaWN0aW9uKSB7XG4gICAgICB0aGlzLmxhc3RXYXJuZWRGcmljdGlvbiA9IHRydWU7XG4gICAgICB0aGlzLmVtaXQoJ2ZyaWN0aW9uLXN0YXJ0ZWQnKTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmZyaWN0aW9uQWN0aXZlKSB7XG4gICAgICB0aGlzLmxhc3RXYXJuZWRGcmljdGlvbiA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIFNvY2lhbCBFdmVudHNcbiAgICB0aGlzLmV2ZW50Q29vbGRvd24gLT0gZHQ7XG4gICAgaWYgKHRoaXMuZXZlbnRDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJOZXh0RXZlbnQoKTtcbiAgICAgIHRoaXMuZXZlbnRDb29sZG93biA9IDM0O1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBTaXplID0gMC4xO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYWN0aXZlRXZlbnQpIHtcbiAgICAgIGNvbnN0IGNodW5rID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXAoY2h1bmssIHRydWUpO1xuICAgICAgcmVtYWluaW5nIC09IGNodW5rO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck5leHRFdmVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBlbGlnaWJsZSA9IFNPQ0lBTF9FVkVOVFMuZmlsdGVyKChlKSA9PiBlLm1pbkVyYSA8PSB0aGlzLmVyYSk7XG4gICAgaWYgKGVsaWdpYmxlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGV2ID0gZWxpZ2libGVbdGhpcy5ldmVudENvdW50ZXIgJSBlbGlnaWJsZS5sZW5ndGhdO1xuICAgIHRoaXMuZXZlbnRDb3VudGVyICs9IDE7XG4gICAgdGhpcy5hY3RpdmVFdmVudCA9IGV2O1xuICAgIHRoaXMuZW1pdCgnZXZlbnQtdHJpZ2dlcmVkJywgZXYpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlRXJhRm9yUG9wdWxhdGlvbihwb3A6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGlkeCA9IDA7XG4gICAgZm9yIChjb25zdCBlIG9mIEVSQVMpIHtcbiAgICAgIGlmIChwb3AgPj0gZS5taW5Qb3ApIGlkeCA9IGUuaW5kZXg7XG4gICAgfVxuICAgIHJldHVybiBpZHg7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVJhdGVzKCk6IHZvaWQge1xuICAgIGxldCBmb29kUHJvZCA9IDEuNjsgLy8gQmFzZWxpbmUgdmFsbGV5IGZvcmFnaW5nXG4gICAgbGV0IHRva2VuUHJvZCA9IDAuNTtcbiAgICBsZXQgY29oZXNpb25Qcm9kID0gMC40O1xuICAgIGxldCBncm93dGhNdWx0ID0gMS4wO1xuXG4gICAgZm9yIChjb25zdCBwbGFjZWQgb2YgdGhpcy5idWlsZGluZ3MudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HX01BUFtwbGFjZWQudHlwZV07XG4gICAgICBjb25zdCBwbG90ID0gVkFMTEVZX1BMT1RTLmZpbmQoKHApID0+IHAuaWQgPT09IHBsYWNlZC5wbG90SWQpO1xuICAgICAgY29uc3QgbHZsTXVsdCA9IDEgKyAocGxhY2VkLmxldmVsIC0gMSkgKiAwLjY1O1xuICAgICAgY29uc3QgZmVydGlsZU11bHQgPSBwbG90Py50ZXJyYWluID09PSAnZmVydGlsZScgPyBkZWYuZmVydGlsZUZvb2RNdWx0IDogMTtcblxuICAgICAgZm9vZFByb2QgKz0gZGVmLmZvb2RSYXRlICogbHZsTXVsdCAqIGZlcnRpbGVNdWx0O1xuICAgICAgdG9rZW5Qcm9kICs9IGRlZi50b2tlblJhdGUgKiBsdmxNdWx0O1xuICAgICAgY29oZXNpb25Qcm9kICs9IGRlZi5jb2hlc2lvblJhdGUgKiBsdmxNdWx0O1xuICAgICAgZ3Jvd3RoTXVsdCArPSBkZWYuZ3Jvd3RoQm9udXMgKiBsdmxNdWx0O1xuICAgIH1cblxuICAgIC8vIEJyZWFrdGhyb3VnaCBwYXNzaXZlIG1vZGlmaWVyc1xuICAgIGlmICh0aGlzLnVubG9ja2VkLmhhcygnc3ltYm9saWNfbGFuZ3VhZ2UnKSkgY29oZXNpb25Qcm9kICs9IDEuMDtcbiAgICBpZiAodGhpcy51bmxvY2tlZC5oYXMoJ3NoYXJlZF9jYWxlbmRhcnMnKSkgZm9vZFByb2QgKj0gMS4zNTtcbiAgICBpZiAodGhpcy51bmxvY2tlZC5oYXMoJ2JhcnRlcl90b2tlbnMnKSkgdG9rZW5Qcm9kICo9IDEuMzU7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQuaGFzKCdzaGFyZWRfZ3JhbmFyeV9ydWxlcycpKSBjb2hlc2lvblByb2QgKz0gMS4yO1xuICAgIGlmICh0aGlzLnVubG9ja2VkLmhhcygnd3JpdHRlbl90YWxsaWVzJykpIHRva2VuUHJvZCAqPSAxLjQ1O1xuICAgIGlmICh0aGlzLnVubG9ja2VkLmhhcygnY2l2aWNfbGF3cycpKSBncm93dGhNdWx0ICo9IDEuNzU7XG5cbiAgICAvLyBHZW50bGUgbG9nYXJpdGhtaWMgZm9vZCBjb25zdW1wdGlvbiBzbyBzY2FsaW5nIHRvIDUwayBmZWVscyByZXdhcmRpbmdcbiAgICBjb25zdCBsb2dQb3AgPSBNYXRoLmxvZzEwKE1hdGgubWF4KDEwLCB0aGlzLnBvcHVsYXRpb24pKTtcbiAgICBsZXQgZm9vZFVwa2VlcCA9IDEuMiArIE1hdGgucG93KGxvZ1BvcCwgMS44NSkgKiAxLjQ1O1xuICAgIGlmICh0aGlzLnVubG9ja2VkLmhhcygnc2hhcmVkX2dyYW5hcnlfcnVsZXMnKSkge1xuICAgICAgZm9vZFVwa2VlcCAqPSAwLjc7XG4gICAgfVxuXG4gICAgdGhpcy5mb29kUmF0ZSA9IGZvb2RQcm9kIC0gZm9vZFVwa2VlcDtcbiAgICB0aGlzLnRva2VuUmF0ZSA9IHRva2VuUHJvZDtcblxuICAgIC8vIENvb3BlcmF0aW9uIGNhcCBmcmljdGlvblxuICAgIGNvbnN0IGNhcFJhdGlvID0gdGhpcy5wb3B1bGF0aW9uIC8gdGhpcy5jb29wZXJhdGlvbkNhcDtcbiAgICB0aGlzLmZyaWN0aW9uV2FybmluZyA9IGNhcFJhdGlvID49IDAuODUgJiYgdGhpcy5jb29wZXJhdGlvbkNhcCA8IFRBUkdFVF9QT1BVTEFUSU9OO1xuICAgIHRoaXMuZnJpY3Rpb25BY3RpdmUgPSB0aGlzLnBvcHVsYXRpb24gPj0gdGhpcy5jb29wZXJhdGlvbkNhcCAmJiB0aGlzLmNvb3BlcmF0aW9uQ2FwIDwgVEFSR0VUX1BPUFVMQVRJT047XG5cbiAgICBsZXQgY29oZXNpb25EcmFpbiA9IDAuNTUgKyBNYXRoLm1heCgwLCBsb2dQb3AgLSAxLjMpICogMC43NTtcbiAgICBpZiAodGhpcy5mb29kIDw9IDAuMSkge1xuICAgICAgY29oZXNpb25EcmFpbiArPSA0LjI7IC8vIEZhbWluZSBzdHJhaW5cbiAgICB9XG4gICAgaWYgKHRoaXMuZnJpY3Rpb25BY3RpdmUpIHtcbiAgICAgIC8vIFJhcGlkIGZyYWN0dXJlIGRyYWluIHdoZW4gZXhjZWVkaW5nIGNvb3BlcmF0aW9uIGNhcFxuICAgICAgY29uc3QgZXhjZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5wb3B1bGF0aW9uIC0gdGhpcy5jb29wZXJhdGlvbkNhcCk7XG4gICAgICBjb2hlc2lvbkRyYWluICs9IDQuNSArIE1hdGgubWluKDQuMCwgKGV4Y2VzcyAvIE1hdGgubWF4KDIwLCB0aGlzLmNvb3BlcmF0aW9uQ2FwKSkgKiAxMik7XG4gICAgfVxuXG4gICAgdGhpcy5jb2hlc2lvblJhdGUgPSBjb2hlc2lvblByb2QgLSBjb2hlc2lvbkRyYWluO1xuXG4gICAgLy8gUG9wdWxhdGlvbiBncm93dGhcbiAgICBpZiAodGhpcy5mb29kID4gMC41ICYmIHRoaXMuY29oZXNpb24gPj0gMjUpIHtcbiAgICAgIGlmICh0aGlzLnBvcHVsYXRpb24gPCB0aGlzLmNvb3BlcmF0aW9uQ2FwKSB7XG4gICAgICAgIGNvbnN0IGJhc2VHcm93dGggPSBNYXRoLm1heCgyLjIsIHRoaXMucG9wdWxhdGlvbiAqIDAuMDY4KTtcbiAgICAgICAgY29uc3QgY29oZXNpb25GYWN0b3IgPSBNYXRoLm1heCgwLjQsIHRoaXMuY29oZXNpb24gLyA3Mik7XG4gICAgICAgIHRoaXMucG9wUmF0ZSA9IGJhc2VHcm93dGggKiBncm93dGhNdWx0ICogY29oZXNpb25GYWN0b3I7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29vcGVyYXRpb25DYXAgPCBUQVJHRVRfUE9QVUxBVElPTikge1xuICAgICAgICAvLyBDcmVlcHMgc2xpZ2h0bHkgcGFzdCBjYXAgdG8gaW50ZW5zaWZ5IGZyaWN0aW9uXG4gICAgICAgIHRoaXMucG9wUmF0ZSA9IE1hdGgubWF4KDAuNCwgdGhpcy5jb29wZXJhdGlvbkNhcCAqIDAuMDA4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucG9wUmF0ZSA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmZvb2QgPD0gMC41IHx8IHRoaXMuY29oZXNpb24gPCAxNSkge1xuICAgICAgdGhpcy5wb3BSYXRlID0gLU1hdGgubWF4KDEuNSwgdGhpcy5wb3B1bGF0aW9uICogMC4wMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucG9wUmF0ZSA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0VuZENvbmRpdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5wb3B1bGF0aW9uID49IFRBUkdFVF9QT1BVTEFUSU9OKSB7XG4gICAgICB0aGlzLnBvcHVsYXRpb24gPSBUQVJHRVRfUE9QVUxBVElPTjtcbiAgICAgIHRoaXMucGVha1BvcHVsYXRpb24gPSBUQVJHRVRfUE9QVUxBVElPTjtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbWl0KCdlbmQnLCAndmljdG9yeScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jb2hlc2lvbiA8PSAwKSB7XG4gICAgICB0aGlzLmNvaGVzaW9uID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdCgnZW5kJywgJ2dhbWVvdmVyJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbXVsYXRpb25TbmFwc2hvdCB7XG4gICAgY29uc3QgcG9wID0gTWF0aC5mbG9vcih0aGlzLnBvcHVsYXRpb24pO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHBvcCxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy5jb2hlc2lvbiksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcG9wdWxhdGlvbjogcG9wLFxuICAgICAgICBjb29wZXJhdGlvbkNhcDogdGhpcy5jb29wZXJhdGlvbkNhcCxcbiAgICAgICAgZXJhOiB0aGlzLmVyYSxcbiAgICAgIH0sXG4gICAgICBwb3B1bGF0aW9uOiBwb3AsXG4gICAgICBwZWFrUG9wdWxhdGlvbjogdGhpcy5wZWFrUG9wdWxhdGlvbixcbiAgICAgIGNvb3BlcmF0aW9uQ2FwOiB0aGlzLmNvb3BlcmF0aW9uQ2FwLFxuICAgICAgZm9vZDogTWF0aC5mbG9vcih0aGlzLmZvb2QpLFxuICAgICAgY29oZXNpb246IE1hdGgucm91bmQodGhpcy5jb2hlc2lvbiksXG4gICAgICB0b2tlbnM6IE1hdGguZmxvb3IodGhpcy50b2tlbnMpLFxuICAgICAgZm9vZFJhdGU6IE51bWJlcih0aGlzLmZvb2RSYXRlLnRvRml4ZWQoMSkpLFxuICAgICAgY29oZXNpb25SYXRlOiBOdW1iZXIodGhpcy5jb2hlc2lvblJhdGUudG9GaXhlZCgxKSksXG4gICAgICB0b2tlblJhdGU6IE51bWJlcih0aGlzLnRva2VuUmF0ZS50b0ZpeGVkKDEpKSxcbiAgICAgIHBvcFJhdGU6IE51bWJlcih0aGlzLnBvcFJhdGUudG9GaXhlZCgxKSksXG4gICAgICBlcmE6IHRoaXMuZXJhLFxuICAgICAgZnJpY3Rpb25BY3RpdmU6IHRoaXMuZnJpY3Rpb25BY3RpdmUsXG4gICAgICBmcmljdGlvbldhcm5pbmc6IHRoaXMuZnJpY3Rpb25XYXJuaW5nLFxuICAgICAgc3BlZWQ6IHRoaXMuc3BlZWQsXG4gICAgICBlbGFwc2VkU2Vjb25kczogTnVtYmVyKHRoaXMuZWxhcHNlZFNlY29uZHMudG9GaXhlZCgxKSksXG4gICAgICB1bmxvY2tlZEJyZWFrdGhyb3VnaHM6IEFycmF5LmZyb20odGhpcy51bmxvY2tlZCksXG4gICAgICBidWlsZGluZ3M6IEFycmF5LmZyb20odGhpcy5idWlsZGluZ3MudmFsdWVzKCkpLFxuICAgICAgYWN0aXZlRXZlbnQ6IHRoaXMuYWN0aXZlRXZlbnQsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQlJFQUtUSFJPVUdIUyxcbiAgQlVJTERJTkdfTUFQLFxuICBCVUlMRElOR1MsXG4gIEVSQVMsXG4gIFRBUkdFVF9QT1BVTEFUSU9OLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgVmFsbGV5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9WYWxsZXlTY2VuZSc7XG5pbXBvcnQgeyBTZXR0bGVtZW50U2ltIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHsgQnVpbGRpbmdJZCwgU2ltdWxhdGlvblNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gTWF0aC5mbG9vcihuKS50b0xvY2FsZVN0cmluZygnZW4tVVMnKTtcbn1cblxuZnVuY3Rpb24gZm9ybWF0RGVsdGEodjogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3Qgc2lnbiA9IHYgPj0gMCA/ICcrJyA6ICcnO1xuICByZXR1cm4gYCR7c2lnbn0ke3YudG9GaXhlZCgxKX0vc2A7XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogU2V0dGxlbWVudFNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIHNjZW5lOiBWYWxsZXlTY2VuZTtcblxuICBwcml2YXRlIHNlbGVjdGVkQnVpbGRUeXBlOiBCdWlsZGluZ0lkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRQbG90SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1aWxkVHJheU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0RXZlbnRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcblxuICBwcml2YXRlIHZhbFBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG9wJykhO1xuICBwcml2YXRlIHZhbENhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtY2FwJykhO1xuICBwcml2YXRlIGJhclBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItcG9wJykhO1xuICBwcml2YXRlIHZhbEZvb2QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZvb2QnKSE7XG4gIHByaXZhdGUgZGVsdGFGb29kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLWZvb2QnKSE7XG4gIHByaXZhdGUgdmFsQ29oZXNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWNvaGVzaW9uJykhO1xuICBwcml2YXRlIGRlbHRhQ29oZXNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVsdGEtY29oZXNpb24nKSE7XG4gIHByaXZhdGUgYmFyQ29oZXNpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWNvaGVzaW9uJykhO1xuICBwcml2YXRlIHZhbFRva2VucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdG9rZW5zJykhO1xuICBwcml2YXRlIGRlbHRhVG9rZW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlbHRhLXRva2VucycpITtcbiAgcHJpdmF0ZSB2YWxFcmFLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWVyYS1raWNrZXInKSE7XG4gIHByaXZhdGUgdmFsRXJhTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZXJhLW5hbWUnKSE7XG5cbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSE7XG4gIHByaXZhdGUgYnRuU3BlZWQxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0xJykhO1xuICBwcml2YXRlIGJ0blNwZWVkMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMicpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuICBwcml2YXRlIGJ1aWxkVHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC10cmF5JykhO1xuICBwcml2YXRlIGJ0bkJ1aWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1idWlsZCcpITtcbiAgcHJpdmF0ZSBidG5UZWNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZWNoJykhO1xuICBwcml2YXRlIHRlY2hCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWNoLWJhZGdlJykhO1xuXG4gIHByaXZhdGUgaW5zcGVjdG9yQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1iYXInKSE7XG4gIHByaXZhdGUgaW5zcFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtdGl0bGUnKSE7XG4gIHByaXZhdGUgaW5zcFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLXN1YicpITtcbiAgcHJpdmF0ZSBidG5VcGdyYWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlJykhO1xuICBwcml2YXRlIGJ0bkRlbW9saXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZW1vbGlzaCcpITtcbiAgcHJpdmF0ZSBidG5JbnNwQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluc3AtY2xvc2UnKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbFRlY2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGVjaCcpITtcbiAgcHJpdmF0ZSB0ZWNoR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWNoLWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuVGVjaENsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZWNoLWNsb3NlJykhO1xuXG4gIHByaXZhdGUgbW9kYWxFdmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ldmVudCcpITtcbiAgcHJpdmF0ZSBldmVudEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1raWNrZXInKSE7XG4gIHByaXZhdGUgZXZlbnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC10aXRsZScpITtcbiAgcHJpdmF0ZSBldmVudEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYm9keScpITtcbiAgcHJpdmF0ZSBldmVudENob2ljZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtY2hvaWNlcycpITtcblxuICBwcml2YXRlIG1vZGFsRW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWVuZCcpITtcbiAgcHJpdmF0ZSBlbmRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYm9keScpITtcbiAgcHJpdmF0ZSBlbmRQb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXBvcCcpITtcbiAgcHJpdmF0ZSBlbmRUZWNocyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGVjaHMnKSE7XG4gIHByaXZhdGUgZW5kRXJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1lcmEnKSE7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5JykhO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogU2V0dGxlbWVudFNpbSwgYXVkaW86IEdhbWVBdWRpbywgc2NlbmU6IFZhbGxleVNjZW5lKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyQnVpbGRUcmF5KCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUGxvdENsaWNrKHBsb3RJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuXG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNpbS5idWlsZGluZ3MuZ2V0KHBsb3RJZCk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICAvLyBJbnNwZWN0IGV4aXN0aW5nIGJ1aWxkaW5nXG4gICAgICB0aGlzLnNlbGVjdGVkQnVpbGRUeXBlID0gbnVsbDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQbG90SWQgPSBwbG90SWQ7XG4gICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkQnVpbGRUeXBlKG51bGwpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZFBsb3QocGxvdElkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMucmVuZGVySW5zcGVjdG9yKCk7XG4gICAgICB0aGlzLnJlbmRlckJ1aWxkVHJheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEVtcHR5IHBsb3Q6IHBsYWNlIHNlbGVjdGVkIGJ1aWxkaW5nIGlmIGluIGJ1aWxkIG1vZGVcbiAgICBpZiAodGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSkge1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLnNpbS5wbGFjZUJ1aWxkaW5nKHBsb3RJZCwgdGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSk7XG4gICAgICBpZiAob2spIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdidWlsZCcpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkUGxvdElkID0gcGxvdElkO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkUGxvdChwbG90SWQpO1xuICAgICAgICB0aGlzLnJlbmRlckluc3BlY3RvcigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckJ1aWxkVHJheSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPcGVuIGJ1aWxkIHRyYXkgdG8gaGVscCBwbGF5ZXIgcGxhY2UgYSBzdHJ1Y3R1cmVcbiAgICAgIHRoaXMuYnVpbGRUcmF5T3BlbiA9IHRydWU7XG4gICAgICB0aGlzLnNlbGVjdGVkQnVpbGRUeXBlID0gJ2ZvcmFnaW5nX2NhbXAnO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZEJ1aWxkVHlwZSgnZm9yYWdpbmdfY2FtcCcpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5yZW5kZXJCdWlsZFRyYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYnJlYWt0aHJvdWdoJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydFJ1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRCdWlsZFR5cGUgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZFBsb3RJZCA9IG51bGw7XG4gICAgICB0aGlzLmJ1aWxkVHJheU9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRCdWlsZFR5cGUobnVsbCk7XG4gICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkUGxvdChudWxsKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc2V0U3BlZWQodGhpcy5zaW0uc3BlZWQgPT09IDAgPyAxIDogMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNwZWVkMS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZDIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZXRTcGVlZCgyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkJ1aWxkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5idWlsZFRyYXlPcGVuID0gIXRoaXMuYnVpbGRUcmF5T3BlbjtcbiAgICAgIGlmICh0aGlzLmJ1aWxkVHJheU9wZW4pIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBsb3RJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRQbG90KG51bGwpO1xuICAgICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRCdWlsZFR5cGUpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQnVpbGRUeXBlID0gJ2ZvcmFnaW5nX2NhbXAnO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRCdWlsZFR5cGUodGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQnVpbGRUeXBlID0gbnVsbDtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZEJ1aWxkVHlwZShudWxsKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVySW5zcGVjdG9yKCk7XG4gICAgICB0aGlzLnJlbmRlckJ1aWxkVHJheSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UZWNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuVGVjaE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFsZXJ0QmFubmVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuVGVjaE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRlY2hDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxUZWNoLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbFRlY2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsVGVjaCkge1xuICAgICAgICB0aGlzLm1vZGFsVGVjaC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVXBncmFkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkUGxvdElkID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBvayA9IHRoaXMuc2ltLnVwZ3JhZGVCdWlsZGluZyh0aGlzLnNlbGVjdGVkUGxvdElkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChvayA/ICd1cGdyYWRlJyA6ICd3YXJuJyk7XG4gICAgICB0aGlzLnJlbmRlckluc3BlY3RvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EZW1vbGlzaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkUGxvdElkID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBvayA9IHRoaXMuc2ltLnJlbW92ZUJ1aWxkaW5nKHRoaXMuc2VsZWN0ZWRQbG90SWQpO1xuICAgICAgaWYgKG9rKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBsb3RJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRQbG90KG51bGwpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckluc3BlY3RvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5JbnNwQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxvdElkID0gbnVsbDtcbiAgICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRQbG90KG51bGwpO1xuICAgICAgdGhpcy5yZW5kZXJJbnNwZWN0b3IoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLnNldFNwZWVkKHRoaXMuc2ltLnNwZWVkID09PSAwID8gMSA6IDApO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFNwZWVkKDIpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnYicpIHtcbiAgICAgICAgdGhpcy5idG5CdWlsZC5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAndCcpIHtcbiAgICAgICAgaWYgKHRoaXMubW9kYWxUZWNoLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLm9wZW5UZWNoTW9kYWwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm1vZGFsVGVjaC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMubW9kYWxUZWNoLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmJ1aWxkVHJheU9wZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEJ1aWxkVHlwZSA9IG51bGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRQbG90SWQgPSBudWxsO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkQnVpbGRUeXBlKG51bGwpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkUGxvdChudWxsKTtcbiAgICAgICAgdGhpcy5yZW5kZXJCdWlsZFRyYXkoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJJbnNwZWN0b3IoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIExpc3RlbiB0byBzaW11bGF0aW9uIHN0YXRlICYgYXVkaW8gdHJpZ2dlcnNcbiAgICB0aGlzLnNpbS5vbignc3RhdGUnLCAoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcihzbmFwKTtcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlRXJhQW1iaWVuY2Uoc25hcC5wb3B1bGF0aW9uKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignYnJlYWt0aHJvdWdoLXVubG9ja2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdicmVha3Rocm91Z2gnKTtcbiAgICAgIHRoaXMucmVuZGVyQnVpbGRUcmF5KCk7XG4gICAgICBpZiAoIXRoaXMubW9kYWxUZWNoLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJUZWNoTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignZXZlbnQtdHJpZ2dlcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdldmVudCcpO1xuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdmcmljdGlvbi1zdGFydGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ2VyYS1jaGFuZ2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdicmVha3Rocm91Z2gnKTtcbiAgICB9KTtcbiAgICB0aGlzLnNpbS5vbignZW5kJywgKG91dGNvbWU6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KG91dGNvbWUgPT09ICd2aWN0b3J5JyA/ICd2aWN0b3J5JyA6ICd3YXJuJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UZWNoTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJUZWNoTW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsVGVjaC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQnVpbGRUcmF5KCk6IHZvaWQge1xuICAgIHRoaXMuYnVpbGRUcmF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLmJ1aWxkVHJheU9wZW4pO1xuICAgIHRoaXMuYnRuQnVpbGQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5idWlsZFRyYXlPcGVuKTtcblxuICAgIHRoaXMuYnVpbGRUcmF5LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYiBvZiBCVUlMRElOR1MpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zaW0uaXNCdWlsZGluZ1VubG9ja2VkKGIuaWQpO1xuICAgICAgY29uc3QgYWZmb3JkYWJsZSA9IHRoaXMuc2ltLmNhbkFmZm9yZChiLmZvb2RDb3N0LCBiLnRva2VuQ29zdCk7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRCdWlsZFR5cGUgPT09IGIuaWQ7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgYnVpbGQtY2FyZCR7c2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfSR7IXVubG9ja2VkID8gJyBsb2NrZWQnIDogJyd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8aW1nIHNyYz1cIiR7Yi5zcHJpdGVQYXRofVwiIGFsdD1cIiR7Yi5uYW1lfVwiIC8+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJidWlsZC1jYXJkLW5hbWVcIj4ke2IubmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJ1aWxkLWNhcmQtY29zdFwiIHN0eWxlPVwiY29sb3I6JHthZmZvcmRhYmxlIHx8ICF1bmxvY2tlZCA/ICcjNmI0OTM0JyA6ICcjYzczNjI2J31cIj4ke2IuZm9vZENvc3R9RiBcdTAwQjcgJHtiLnRva2VuQ29zdH1UPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJidWlsZC1jYXJkLXlpZWxkXCI+JHt1bmxvY2tlZCA/IGIuc3VtbWFyeSA6ICdMb2NrZWQnfTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCF1bmxvY2tlZCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRCdWlsZFR5cGUgPSBiLmlkO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkQnVpbGRUeXBlKGIuaWQpO1xuICAgICAgICB0aGlzLnJlbmRlckJ1aWxkVHJheSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYnVpbGRUcmF5LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW5zcGVjdG9yKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlbGVjdGVkUGxvdElkID09PSBudWxsKSB7XG4gICAgICB0aGlzLmluc3BlY3RvckJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGxhY2VkID0gdGhpcy5zaW0uYnVpbGRpbmdzLmdldCh0aGlzLnNlbGVjdGVkUGxvdElkKTtcbiAgICBpZiAoIXBsYWNlZCkge1xuICAgICAgdGhpcy5pbnNwZWN0b3JCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HX01BUFtwbGFjZWQudHlwZV07XG4gICAgdGhpcy5pbnNwVGl0bGUudGV4dENvbnRlbnQgPSBgJHtkZWYubmFtZX0gKEx2ICR7cGxhY2VkLmxldmVsfSlgO1xuICAgIHRoaXMuaW5zcFN1Yi50ZXh0Q29udGVudCA9IGRlZi5zdW1tYXJ5O1xuXG4gICAgaWYgKHBsYWNlZC5sZXZlbCA+PSAzKSB7XG4gICAgICB0aGlzLmJ0blVwZ3JhZGUudGV4dENvbnRlbnQgPSAnTWF4IExldmVsJztcbiAgICAgICh0aGlzLmJ0blVwZ3JhZGUgYXMgSFRNTEJ1dHRvbkVsZW1lbnQpLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29zdCA9IHRoaXMuc2ltLmdldFVwZ3JhZGVDb3N0KHBsYWNlZCk7XG4gICAgICB0aGlzLmJ0blVwZ3JhZGUudGV4dENvbnRlbnQgPSBgVXBncmFkZSAoJHtjb3N0LmZvb2R9RiBcdTAwQjcgJHtjb3N0LnRva2Vuc31UKWA7XG4gICAgICAodGhpcy5idG5VcGdyYWRlIGFzIEhUTUxCdXR0b25FbGVtZW50KS5kaXNhYmxlZCA9ICF0aGlzLnNpbS5jYW5BZmZvcmQoY29zdC5mb29kLCBjb3N0LnRva2Vucyk7XG4gICAgfVxuICAgIHRoaXMuaW5zcGVjdG9yQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUZWNoTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy50ZWNoR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRlY2ggb2YgQlJFQUtUSFJPVUdIUykge1xuICAgICAgY29uc3QgaXNVbmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkLmhhcyh0ZWNoLmlkKTtcbiAgICAgIGNvbnN0IGNoZWNrID0gdGhpcy5zaW0uY2FuVW5sb2NrQnJlYWt0aHJvdWdoKHRlY2guaWQpO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgdGVjaC1jYXJkICR7aXNVbmxvY2tlZCA/ICd1bmxvY2tlZCcgOiBjaGVjay5vayA/ICdhdmFpbGFibGUnIDogJ2xvY2tlZCd9YDtcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRlY2gtdG9wXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRlY2gtbmFtZVwiPiR7dGVjaC5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVjaC1jYXBcIj5DYXAgJHtmb3JtYXROdW0odGVjaC5uZXdDYXApfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInRlY2gtZGVzY1wiIHN0eWxlPVwibWFyZ2luOjZweCAwIDRweDtcIj4ke3RlY2guc3VtbWFyeX08L3A+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2ZvbnQtd2VpZ2h0OjcwMDtjb2xvcjojMWI0Mzc1O1wiPiR7dGVjaC51bmxvY2tzVGV4dH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWNoLWZvb3RlclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVjaC1jb3N0XCI+JHtpc1VubG9ja2VkID8gJ1VubG9ja2VkJyA6IGAke3RlY2guZm9vZENvc3R9IEZvb2QgXHUwMEI3ICR7dGVjaC50b2tlbkNvc3R9IFRva2Vuc2B9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGlmICghaXNVbmxvY2tlZCkge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGNoZWNrLm9rID8gJ2FjdGlvbi1idG4nIDogJ2N0cmwtYnRuJztcbiAgICAgICAgYnRuLnN0eWxlLm1pbkhlaWdodCA9ICczNnB4JztcbiAgICAgICAgYnRuLnN0eWxlLnBhZGRpbmcgPSAnNnB4IDEycHgnO1xuICAgICAgICBidG4uc3R5bGUuZm9udFNpemUgPSAnMTNweCc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGNoZWNrLm9rID8gJ1VubG9jaycgOiAoY2hlY2sucmVhc29uID8/ICdMb2NrZWQnKTtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gIWNoZWNrLm9rO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zaW0udW5sb2NrQnJlYWt0aHJvdWdoKHRlY2guaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgY2FyZC5xdWVyeVNlbGVjdG9yKCcudGVjaC1mb290ZXInKSEuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy50ZWNoR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckV2ZW50TW9kYWwoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZXYgPSBzbmFwLmFjdGl2ZUV2ZW50O1xuICAgIGlmICghZXYpIHtcbiAgICAgIHRoaXMubW9kYWxFdmVudC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubGFzdEV2ZW50SWQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5sYXN0RXZlbnRJZCA9PT0gZXYuaWQpIHJldHVybjtcbiAgICB0aGlzLmxhc3RFdmVudElkID0gZXYuaWQ7XG5cbiAgICB0aGlzLmV2ZW50S2lja2VyLnRleHRDb250ZW50ID0gZXYua2lja2VyO1xuICAgIHRoaXMuZXZlbnRUaXRsZS50ZXh0Q29udGVudCA9IGV2LnRpdGxlO1xuICAgIHRoaXMuZXZlbnRCb2R5LnRleHRDb250ZW50ID0gZXYuYm9keTtcbiAgICB0aGlzLmV2ZW50Q2hvaWNlcy5pbm5lckhUTUwgPSAnJztcblxuICAgIGV2LmNob2ljZXMuZm9yRWFjaCgoY2hvaWNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7Y2hvaWNlLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtZWZmZWN0XCI+JHtjaG9pY2UuZWZmZWN0U3VtbWFyeX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnJlc29sdmVFdmVudChpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmV2ZW50Q2hvaWNlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEV2ZW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmRNb2RhbChzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc0VuZCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgfHwgc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuICAgIGlmICghaXNFbmQpIHJldHVybjtcblxuICAgIGNvbnN0IGVyYURlZiA9IEVSQVNbc25hcC5lcmFdID8/IEVSQVNbMF07XG4gICAgdGhpcy5lbmRQb3AudGV4dENvbnRlbnQgPSBmb3JtYXROdW0oc25hcC5wZWFrUG9wdWxhdGlvbik7XG4gICAgdGhpcy5lbmRUZWNocy50ZXh0Q29udGVudCA9IGAke3NuYXAudW5sb2NrZWRCcmVha3Rocm91Z2hzLmxlbmd0aH0gLyAke0JSRUFLVEhST1VHSFMubGVuZ3RofWA7XG4gICAgdGhpcy5lbmRFcmEudGV4dENvbnRlbnQgPSBlcmFEZWYubmFtZTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdDaHJvbmljbGUgQ29tcGxldGUnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdTdW5saXQgTWV0cm9wb2xpcyBvZiA1MCwwMDAnO1xuICAgICAgdGhpcy5lbmRCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1Rocm91Z2ggc2hhcmVkIG15dGhzLCBjYWxlbmRhcnMsIHRva2VucywgYW5kIGNpdmljIGxhd3MsIGEgc21hbGwgcHJlaGlzdG9yaWMgZm9yYWdpbmcgYmFuZCBzY2FsZWQgcGVhY2VmdWwgY29vcGVyYXRpb24gaW50byBhIHRocml2aW5nIHJpdmVyIG1ldHJvcG9saXMuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnQmFuZCBGcmFjdHVyZWQnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdDb2hlc2lvbiBDb2xsYXBzZWQnO1xuICAgICAgdGhpcy5lbmRCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1NvY2lhbCBmcmljdGlvbiBvdXRwYWNlZCB5b3VyIHNoYXJlZCBjb29yZGluYXRpb24gdG9vbHMsIGNhdXNpbmcgdGhlIHNldHRsZW1lbnQgdG8gc3BsaW50ZXIgaW50byByaXZhbCBiYW5kcy4gVW5sb2NrIGJyZWFrdGhyb3VnaHMgYmVmb3JlIGhpdHRpbmcgY29vcGVyYXRpb24gY2Fwcy4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgY29uc3QgaXNUaXRsZSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgLy8gU3RhdHNcbiAgICB0aGlzLnZhbFBvcC50ZXh0Q29udGVudCA9IGZvcm1hdE51bShzbmFwLnBvcHVsYXRpb24pO1xuICAgIHRoaXMudmFsQ2FwLnRleHRDb250ZW50ID0gYC8gJHtmb3JtYXROdW0oc25hcC5jb29wZXJhdGlvbkNhcCl9YDtcbiAgICB0aGlzLnZhbENhcC5jbGFzc0xpc3QudG9nZ2xlKCduZWcnLCBzbmFwLmZyaWN0aW9uQWN0aXZlKTtcblxuICAgIGNvbnN0IGxvZ1BjdCA9IE1hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgTWF0aC5tYXgoNCwgKE1hdGgubG9nMTAoTWF0aC5tYXgoMTAsIHNuYXAucG9wdWxhdGlvbikgLyAzMCkgLyBNYXRoLmxvZzEwKFRBUkdFVF9QT1BVTEFUSU9OIC8gMzApKSAqIDEwMClcbiAgICApO1xuICAgIHRoaXMuYmFyUG9wLnN0eWxlLndpZHRoID0gYCR7bG9nUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICB0aGlzLnZhbEZvb2QudGV4dENvbnRlbnQgPSBmb3JtYXROdW0oc25hcC5mb29kKTtcbiAgICB0aGlzLmRlbHRhRm9vZC50ZXh0Q29udGVudCA9IGZvcm1hdERlbHRhKHNuYXAuZm9vZFJhdGUpO1xuICAgIHRoaXMuZGVsdGFGb29kLmNsYXNzTGlzdC50b2dnbGUoJ25lZycsIHNuYXAuZm9vZFJhdGUgPCAwKTtcblxuICAgIHRoaXMudmFsQ29oZXNpb24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmNvaGVzaW9ufSVgO1xuICAgIHRoaXMuZGVsdGFDb2hlc2lvbi50ZXh0Q29udGVudCA9IGZvcm1hdERlbHRhKHNuYXAuY29oZXNpb25SYXRlKTtcbiAgICB0aGlzLmRlbHRhQ29oZXNpb24uY2xhc3NMaXN0LnRvZ2dsZSgnbmVnJywgc25hcC5jb2hlc2lvblJhdGUgPCAwKTtcbiAgICB0aGlzLmJhckNvaGVzaW9uLnN0eWxlLndpZHRoID0gYCR7c25hcC5jb2hlc2lvbn0lYDtcbiAgICB0aGlzLmJhckNvaGVzaW9uLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBzbmFwLmNvaGVzaW9uIDwgNTAgJiYgc25hcC5jb2hlc2lvbiA+PSAyNSk7XG4gICAgdGhpcy5iYXJDb2hlc2lvbi5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzbmFwLmNvaGVzaW9uIDwgMjUpO1xuXG4gICAgdGhpcy52YWxUb2tlbnMudGV4dENvbnRlbnQgPSBmb3JtYXROdW0oc25hcC50b2tlbnMpO1xuICAgIHRoaXMuZGVsdGFUb2tlbnMudGV4dENvbnRlbnQgPSBmb3JtYXREZWx0YShzbmFwLnRva2VuUmF0ZSk7XG4gICAgdGhpcy5kZWx0YVRva2Vucy5jbGFzc0xpc3QudG9nZ2xlKCduZWcnLCBzbmFwLnRva2VuUmF0ZSA8IDApO1xuXG4gICAgLy8gRXJhXG4gICAgY29uc3QgZXJhRGVmID0gRVJBU1tzbmFwLmVyYV0gPz8gRVJBU1swXTtcbiAgICB0aGlzLnZhbEVyYUtpY2tlci50ZXh0Q29udGVudCA9IGVyYURlZi5raWNrZXI7XG4gICAgdGhpcy52YWxFcmFOYW1lLnRleHRDb250ZW50ID0gZXJhRGVmLm5hbWU7XG5cbiAgICAvLyBTcGVlZCBjb250cm9sc1xuICAgIHRoaXMuYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMCk7XG4gICAgdGhpcy5idG5TcGVlZDEuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMSk7XG4gICAgdGhpcy5idG5TcGVlZDIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMik7XG5cbiAgICAvLyBCcmVha3Rocm91Z2ggYWZmb3JkYWJsZSBiYWRnZVxuICAgIGNvbnN0IGNhblVubG9jayA9IHRoaXMuc2ltLmhhc0FmZm9yZGFibGVCcmVha3Rocm91Z2goKTtcbiAgICB0aGlzLnRlY2hCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhY2FuVW5sb2NrKTtcblxuICAgIC8vIEZyaWN0aW9uIC8gZ3VpZGFuY2UgYWxlcnQgYmFubmVyXG4gICAgaWYgKHNuYXAuZnJpY3Rpb25BY3RpdmUpIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIudGV4dENvbnRlbnQgPSBgQ29vcGVyYXRpb24gQ2FwICgke2Zvcm1hdE51bShzbmFwLmNvb3BlcmF0aW9uQ2FwKX0pIFJlYWNoZWQhIENvaGVzaW9uIGRyYWluaW5nIFx1MjAxNCBVbmxvY2sgYSBCcmVha3Rocm91Z2guYDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2luZm8nKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuZnJpY3Rpb25XYXJuaW5nICYmIGNhblVubG9jaykge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci50ZXh0Q29udGVudCA9IGBCcmVha3Rocm91Z2ggUmVhZHkhIE9wZW4gQnJlYWt0aHJvdWdocyB0byBzY2FsZSBwYXN0ICR7Zm9ybWF0TnVtKHNuYXAuY29vcGVyYXRpb25DYXApfSByZXNpZGVudHMuYDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2luZm8nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBSZWZyZXNoIG9wZW4gaW5zcGVjdG9yIG9yIGJ1aWxkIHRyYXkgY29zdHNcbiAgICBpZiAodGhpcy5zZWxlY3RlZFBsb3RJZCAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5yZW5kZXJJbnNwZWN0b3IoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYnVpbGRUcmF5T3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJCdWlsZFRyYXkoKTtcbiAgICB9XG5cbiAgICAvLyBNb2RhbHNcbiAgICB0aGlzLnJlbmRlckV2ZW50TW9kYWwoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJFbmRNb2RhbChzbmFwKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFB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Q1IsVUFBVTtBQUFBLE1BQ1YsU0FDRTtBQUFBLE1BQ0YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxtQkFBbUIsT0FBTztBQUFBLElBQ3JDLGNBQWMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQUEsRUFDcEM7QUFPTyxNQUFNLGVBQWlDO0FBQUE7QUFBQSxJQUU1QyxFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssR0FBRyxLQUFLLFNBQVMsUUFBUTtBQUFBLElBQzFDLEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLEtBQUssU0FBUyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFBQSxJQUMxQyxFQUFFLElBQUksR0FBRyxHQUFHLE1BQU0sR0FBRyxLQUFLLFNBQVMsUUFBUTtBQUFBLElBQzNDLEVBQUUsSUFBSSxHQUFHLEdBQUcsTUFBTSxHQUFHLEtBQUssU0FBUyxRQUFRO0FBQUEsSUFDM0MsRUFBRSxJQUFJLEdBQUcsR0FBRyxNQUFNLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFBQTtBQUFBLElBRzNDLEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLEtBQUssU0FBUyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFBQSxJQUMxQyxFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssR0FBRyxLQUFLLFNBQVMsUUFBUTtBQUFBO0FBQUEsSUFDMUMsRUFBRSxJQUFJLEdBQUcsR0FBRyxNQUFNLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFBQSxJQUMzQyxFQUFFLElBQUksSUFBSSxHQUFHLE1BQU0sR0FBRyxLQUFLLFNBQVMsUUFBUTtBQUFBLElBQzVDLEVBQUUsSUFBSSxJQUFJLEdBQUcsTUFBTSxHQUFHLEtBQUssU0FBUyxRQUFRO0FBQUEsSUFDNUMsRUFBRSxJQUFJLElBQUksR0FBRyxNQUFNLEdBQUcsS0FBSyxTQUFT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
