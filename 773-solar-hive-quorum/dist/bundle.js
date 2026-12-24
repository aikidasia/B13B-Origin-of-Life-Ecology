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

  // ../tmp/pf-build-phaser-shim-J2akgx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-J2akgx/phaser-global-shim.cjs"(exports, module) {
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
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "solar_hive_quorum_mute",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_quorum.mp3",
        buzz: "assets/audio/sfx_buzz.wav",
        lock: "assets/audio/sfx_lock.wav",
        boost: "assets/audio/sfx_boost.wav",
        quorum: "assets/audio/sfx_quorum.wav",
        storm: "assets/audio/sfx_storm.wav",
        polarize: "assets/audio/sfx_polarize.wav",
        landing: "assets/audio/sfx_landing.wav",
        click: "assets/audio/sfx_click.wav",
        split: "assets/audio/sfx_split.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, volume = 0.75, jitter = 0.06) {
      this.mgr.playSfx(key, { volume, jitter });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/scenes/RadarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/config.ts
  var COLORS = {
    gold: 16103733,
    goldBright: 16769149,
    amber: 14252569,
    brass: 10251815,
    obsidian: 1314570,
    crimson: 16281969,
    crimsonDeep: 12131356,
    cyan: 6220500,
    emerald: 4906624,
    cream: 16643811
  };
  var POLARIZE_DURATION = 10;
  var POLARIZE_COOLDOWN = 14;
  var AMPLIFY_COOLDOWN = 2;
  var AMPLIFY_BOOST_DURATION = 4.5;
  function computeQuality(volumeL, drynessPct) {
    const volDiff = Math.abs(volumeL - 42);
    const volScore = Math.max(0, 100 - volDiff * 3.1);
    const dryScore = Math.max(0, Math.min(100, (drynessPct - 35) * 1.58));
    const score = Math.round(volScore * 0.45 + dryScore * 0.55);
    let grade = "POOR";
    if (score >= 78) grade = "OPTIMAL";
    else if (score >= 52) grade = "FAIR";
    return { score, grade };
  }
  var ROUNDS = [
    {
      roundNumber: 1,
      title: "Morning Meadow",
      duskSeconds: 95,
      sunDriftSpeed: 0.045,
      stormInterval: 34,
      stormDuration: 11,
      rivalIntensity: 0.72,
      windStrength: 42,
      cavities: [
        { name: "Oak Spire", relativeAngleDeg: 48, distanceNorm: 0.66, volumeL: 43, drynessPct: 94, isRivalFavored: false },
        { name: "Mossy Stump", relativeAngleDeg: 175, distanceNorm: 0.48, volumeL: 24, drynessPct: 58, isRivalFavored: true },
        { name: "Birch Cleft", relativeAngleDeg: -82, distanceNorm: 0.78, volumeL: 34, drynessPct: 74, isRivalFavored: false }
      ]
    },
    {
      roundNumber: 2,
      title: "Rival Factions",
      duskSeconds: 90,
      sunDriftSpeed: 0.068,
      stormInterval: 26,
      stormDuration: 13,
      rivalIntensity: 1.05,
      windStrength: 68,
      cavities: [
        { name: "Cedar Crown", relativeAngleDeg: -38, distanceNorm: 0.76, volumeL: 41, drynessPct: 96, isRivalFavored: false },
        { name: "Damp Hollow", relativeAngleDeg: 95, distanceNorm: 0.44, volumeL: 22, drynessPct: 49, isRivalFavored: true },
        { name: "Alder Knot", relativeAngleDeg: 158, distanceNorm: 0.64, volumeL: 33, drynessPct: 72, isRivalFavored: false },
        { name: "Pine Snag", relativeAngleDeg: -132, distanceNorm: 0.82, volumeL: 58, drynessPct: 62, isRivalFavored: true }
      ]
    },
    {
      roundNumber: 3,
      title: "Equinox Squall",
      duskSeconds: 88,
      sunDriftSpeed: 0.088,
      stormInterval: 21,
      stormDuration: 14,
      rivalIntensity: 1.28,
      windStrength: 92,
      cavities: [
        { name: "Sunlit Elm", relativeAngleDeg: 122, distanceNorm: 0.8, volumeL: 42, drynessPct: 97, isRivalFavored: false },
        { name: "Soggy Trunk", relativeAngleDeg: -22, distanceNorm: 0.46, volumeL: 20, drynessPct: 44, isRivalFavored: true },
        { name: "Willow Arch", relativeAngleDeg: -115, distanceNorm: 0.62, volumeL: 36, drynessPct: 78, isRivalFavored: false },
        { name: "Drafty Cliff", relativeAngleDeg: 36, distanceNorm: 0.72, volumeL: 64, drynessPct: 55, isRivalFavored: true }
      ]
    }
  ];

  // src/scenes/RadarScene.ts
  var RadarScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Screen & round state
    screen = "title";
    phase = "voting";
    roundIndex = 0;
    score = 0;
    bestScore = 0;
    duskRemaining = 95;
    swarmCohesion = 100;
    isPaused = false;
    // Radar geometry (updated on resize)
    cx = 640;
    cy = 360;
    radarRadius = 250;
    // Sun, storm & polarization
    sunAngle = -Math.PI * 0.35;
    solarDriftPhase = 0;
    stormTimer = 0;
    stormActive = false;
    stormRemaining = 0;
    polarizeTimer = 0;
    polarizeCooldown = 0;
    amplifyCooldown = 0;
    splitActive = false;
    splitAlertPlayed = false;
    // Decoder reticle
    reticleAngle = 0.4;
    reticleRadiusNorm = 0.55;
    pointerActive = false;
    pointerWorldX = 640;
    pointerWorldY = 360;
    // Entities
    cavities = [];
    cavityVisuals = /* @__PURE__ */ new Map();
    scouts = [];
    workers = [];
    waves = [];
    windStreaks = [];
    // Queen & landing state
    winningCavityId = -1;
    queenSprite;
    queenX = 640;
    queenY = 360;
    queenVx = 0;
    queenVy = 0;
    escortBees = [];
    windAngle = 0;
    // Display layers
    bgTile;
    vignetteGfx;
    radarGfx;
    vectorGfx;
    overlayGfx;
    sunSprite;
    ringLabels = [];
    reticleReadout;
    // Input keys
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    keyP;
    // HUD throttle
    hudEmitAccum = 0;
    buzzSfxAccum = 0;
    elapsedTime = 0;
    constructor() {
      super("RadarScene");
    }
    bindAudio(audio) {
      this.audio = audio;
    }
    setBestScore(best) {
      this.bestScore = Math.max(this.bestScore, best);
    }
    preload() {
      this.load.image("bg_honeycomb", "assets/bg_honeycomb.png");
      this.load.image("bee_scout", "assets/bee_scout.png");
      this.load.image("bee_rival", "assets/bee_rival.png");
      this.load.image("bee_queen", "assets/bee_queen.png");
      this.load.image("cavity_hollow", "assets/cavity_hollow.png");
      this.load.image("sun_emblem", "assets/sun_emblem.png");
    }
    create() {
      this.cavityVisuals.clear();
      this.scouts = [];
      this.workers = [];
      this.waves = [];
      this.windStreaks = [];
      this.escortBees = [];
      this.ringLabels = [];
      this.reticleAngle = 0.4;
      this.reticleRadiusNorm = 0.55;
      this.pointerActive = false;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "bg_honeycomb").setOrigin(0, 0);
      this.bgTile.setTint(8018998);
      this.bgTile.setTileScale(0.32, 0.32);
      this.vignetteGfx = this.add.graphics();
      this.radarGfx = this.add.graphics();
      this.vectorGfx = this.add.graphics();
      const distances = ["200m", "400m", "600m", "800m"];
      for (let i = 0; i < distances.length; i++) {
        const txt = this.add.text(0, 0, distances[i], {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#c9a769",
          fontStyle: "bold"
        }).setOrigin(0.5, 1).setAlpha(0.75);
        this.ringLabels.push(txt);
      }
      this.sunSprite = this.add.image(0, 0, "sun_emblem").setScale(0.24).setDepth(12);
      this.queenSprite = this.add.image(0, 0, "bee_queen").setScale(0.22).setDepth(25).setVisible(false);
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2;
        const dist = 20 + i % 3 * 14;
        const sp = this.add.image(0, 0, "bee_scout").setScale(0.105).setDepth(24).setVisible(false);
        this.escortBees.push({
          sprite: sp,
          ox: Math.cos(ang) * dist,
          oy: Math.sin(ang) * dist,
          phase: i * 0.7
        });
      }
      this.overlayGfx = this.add.graphics().setDepth(30);
      this.reticleReadout = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe07d",
        backgroundColor: "#140f0acc",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 1).setDepth(35).setVisible(false);
      this.setupInput();
      this.updateLayout(w, h);
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.setupRound(0, true);
      this.screen = "title";
      this.emitHud();
      this.eventsBus.emit("ready");
    }
    handleResize(gameSize) {
      this.updateLayout(gameSize.width, gameSize.height);
    }
    updateLayout(w, h) {
      this.cx = w * 0.5;
      const topSafe = h < 450 ? 90 : 112;
      const bottomSafe = h < 450 ? 48 : 68;
      const availH = Math.max(160, h - topSafe - bottomSafe);
      const availW = Math.max(200, w - 40);
      this.cy = topSafe + availH * 0.5;
      this.radarRadius = Math.max(105, Math.min(availW, availH) * 0.45);
      if (this.bgTile) {
        this.bgTile.setSize(w, h);
      }
      if (this.vignetteGfx) {
        this.vignetteGfx.clear();
        this.vignetteGfx.fillStyle(854277, 0.52);
        this.vignetteGfx.fillRect(0, 0, w, h);
        this.vignetteGfx.fillStyle(1708553, 0.45);
        this.vignetteGfx.fillCircle(this.cx, this.cy, this.radarRadius * 1.04);
      }
      for (let i = 0; i < this.ringLabels.length; i++) {
        const r = this.radarRadius * ((i + 1) / 4);
        this.ringLabels[i].setPosition(this.cx, this.cy - r - 3);
      }
      this.syncCavityPositions();
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyP = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.P);
        this.keyP.on("down", () => {
          if (this.screen === "playing") this.triggerPolarize();
        });
        this.keySpace.on("down", () => {
          if (this.screen === "playing" && this.phase === "voting") {
            this.handlePrimaryRadarAction();
          }
        });
      }
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        this.pointerActive = true;
        this.pointerWorldX = pointer.x;
        this.pointerWorldY = pointer.y;
        if (this.phase === "voting") {
          this.updateReticleFromPoint(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.audio) this.audio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        this.pointerActive = true;
        this.pointerWorldX = pointer.x;
        this.pointerWorldY = pointer.y;
        if (this.phase === "voting") {
          this.updateReticleFromPoint(pointer.x, pointer.y);
          this.handlePrimaryRadarAction();
        }
      });
    }
    updateReticleFromPoint(px, py) {
      const dx = px - this.cx;
      const dy = py - this.cy;
      const dist = Math.hypot(dx, dy);
      this.reticleAngle = Math.atan2(dy, dx);
      this.reticleRadiusNorm = import_phaser.default.Math.Clamp(dist / this.radarRadius, 0.22, 0.96);
    }
    startNewGame() {
      if (this.audio) this.audio.unlockAndStartBgm();
      this.score = 0;
      this.roundIndex = 0;
      this.isPaused = false;
      this.setupRound(0, false);
      this.screen = "playing";
      this.emitHud();
    }
    startNextRound() {
      if (this.audio) this.audio.unlockAndStartBgm();
      this.roundIndex = Math.min(this.roundIndex + 1, ROUNDS.length - 1);
      this.isPaused = false;
      this.setupRound(this.roundIndex, false);
      this.screen = "playing";
      this.emitHud();
    }
    triggerPolarize() {
      if (this.screen !== "playing" || this.phase !== "voting") return;
      if (this.polarizeCooldown > 0 || this.polarizeTimer > 0) return;
      this.polarizeTimer = POLARIZE_DURATION;
      this.polarizeCooldown = POLARIZE_COOLDOWN;
      this.waves.push({
        x: this.cx,
        y: this.cy,
        radius: 18,
        maxRadius: this.radarRadius * 1.05,
        color: COLORS.cyan,
        alpha: 0.9
      });
      if (this.audio) this.audio.play("polarize", 0.8);
      this.emitHud();
    }
    pauseSim() {
      this.isPaused = true;
    }
    resumeSim() {
      this.isPaused = false;
    }
    clearRoundEntities() {
      for (const vis of this.cavityVisuals.values()) {
        vis.container.destroy();
      }
      this.cavityVisuals.clear();
      for (const s of this.scouts) s.sprite.destroy();
      this.scouts = [];
      for (const w of this.workers) w.sprite.destroy();
      this.workers = [];
      this.waves = [];
      this.windStreaks = [];
      this.queenSprite.setVisible(false);
      for (const e of this.escortBees) e.sprite.setVisible(false);
    }
    setupRound(index, isPreview) {
      this.clearRoundEntities();
      const cfg = ROUNDS[index] ?? ROUNDS[0];
      this.phase = "voting";
      this.duskRemaining = cfg.duskSeconds;
      this.swarmCohesion = 100;
      this.sunAngle = -Math.PI * 0.35 + index * 0.8;
      this.stormActive = false;
      this.stormRemaining = 0;
      this.stormTimer = cfg.stormInterval * 0.65;
      this.polarizeTimer = 0;
      this.polarizeCooldown = 0;
      this.amplifyCooldown = 0;
      this.splitActive = false;
      this.splitAlertPlayed = false;
      this.winningCavityId = -1;
      this.cavities = cfg.cavities.map((c, idx) => {
        const q = computeQuality(c.volumeL, c.drynessPct);
        return {
          id: idx,
          name: c.name,
          relativeAngle: import_phaser.default.Math.DegToRad(c.relativeAngleDeg),
          distanceNorm: c.distanceNorm,
          distanceMeters: Math.round(c.distanceNorm * 800),
          volumeL: c.volumeL,
          drynessPct: c.drynessPct,
          qualityScore: q.score,
          grade: q.grade,
          discovered: isPreview ? idx === 0 : false,
          decodeProgress: 0,
          quorum: isPreview ? idx === 0 ? 32 : 12 : c.isRivalFavored ? 14 : 6,
          boostTimer: 0,
          isRivalFavored: c.isRivalFavored,
          worldX: this.cx,
          worldY: this.cy
        };
      });
      for (const cav of this.cavities) {
        const container = this.add.container(this.cx, this.cy).setDepth(18).setVisible(cav.discovered);
        const hollow = this.add.image(0, 0, "cavity_hollow").setScale(0.21);
        const badgeBg = this.add.graphics();
        const gradeColor = cav.grade === "OPTIMAL" ? "#4ade80" : cav.grade === "FAIR" ? "#ffe07d" : "#f87171";
        const nameText = this.add.text(0, 30, `${cav.name}`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: gradeColor
        }).setOrigin(0.5, 0);
        const statsText = this.add.text(0, 44, `${cav.volumeL}L \xB7 ${cav.drynessPct}% Dry`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#f3e2bc"
        }).setOrigin(0.5, 0);
        const quorumText = this.add.text(0, -34, `${Math.round(cav.quorum)}%`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffe07d"
        }).setOrigin(0.5, 1);
        badgeBg.fillStyle(1314570, 0.88);
        badgeBg.lineStyle(1, cav.grade === "OPTIMAL" ? COLORS.emerald : cav.grade === "FAIR" ? COLORS.gold : COLORS.crimson, 0.85);
        badgeBg.fillRoundedRect(-54, 27, 108, 34, 6);
        badgeBg.strokeRoundedRect(-54, 27, 108, 34, 6);
        container.add([hollow, badgeBg, nameText, statsText, quorumText]);
        this.cavityVisuals.set(cav.id, { container, hollow, badgeBg, nameText, statsText, quorumText });
      }
      const totalScouts = 14;
      for (let i = 0; i < totalScouts; i++) {
        const cav = this.cavities[i % this.cavities.length];
        const isRival = cav.isRivalFavored;
        const sprite = this.add.image(this.cx, this.cy, isRival ? "bee_rival" : "bee_scout").setScale(isRival ? 0.125 : 0.118).setDepth(20);
        const ringAng = i / totalScouts * Math.PI * 2;
        const ringR = 14 + i % 3 * 10;
        this.scouts.push({
          sprite,
          cavityId: cav.id,
          isRival,
          dancePhase: i * 0.27 % 1,
          loopSide: i % 2 === 0 ? 1 : -1,
          speed: isRival ? 0.62 : 0.52 - cav.distanceNorm * 0.18,
          homeOffsetX: Math.cos(ringAng) * ringR,
          homeOffsetY: Math.sin(ringAng) * ringR
        });
      }
      for (let i = 0; i < 18; i++) {
        const cav = this.cavities[i % this.cavities.length];
        const sprite = this.add.image(this.cx, this.cy, cav.isRivalFavored ? "bee_rival" : "bee_scout").setScale(0.085).setDepth(16).setAlpha(0.85);
        this.workers.push({
          sprite,
          cavityId: cav.id,
          progress: i * 0.37 % 2,
          speed: 0.45 + i % 4 * 0.08,
          arcOffset: (i % 2 === 0 ? 1 : -1) * (14 + i % 3 * 10),
          active: true
        });
      }
      this.syncCavityPositions();
    }
    getDriftAngleOffset() {
      if (!this.stormActive || this.polarizeTimer > 0) return 0;
      return Math.sin(this.solarDriftPhase * 2.1) * 0.22 + Math.cos(this.solarDriftPhase * 3.7) * 0.11;
    }
    syncCavityPositions() {
      for (const cav of this.cavities) {
        const ang = this.sunAngle + cav.relativeAngle;
        const r = cav.distanceNorm * this.radarRadius;
        cav.worldX = this.cx + Math.cos(ang) * r;
        cav.worldY = this.cy + Math.sin(ang) * r;
        const vis = this.cavityVisuals.get(cav.id);
        if (vis) {
          vis.container.setPosition(cav.worldX, cav.worldY);
        }
      }
    }
    handlePrimaryRadarAction() {
      const rx = this.cx + Math.cos(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
      const ry = this.cy + Math.sin(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
      let closestDiscovered = null;
      let closestDiscDist = 54;
      for (const cav of this.cavities) {
        if (!cav.discovered) continue;
        const d = Math.hypot(rx - cav.worldX, ry - cav.worldY);
        if (d < closestDiscDist) {
          closestDiscDist = d;
          closestDiscovered = cav;
        }
      }
      if (closestDiscovered) {
        if (this.amplifyCooldown <= 0) {
          this.amplifyCavity(closestDiscovered);
        } else {
          if (this.audio) this.audio.play("click", 0.4);
        }
        return;
      }
      const drift = this.getDriftAngleOffset();
      for (const cav of this.cavities) {
        if (cav.discovered) continue;
        const targetAngle = this.sunAngle + cav.relativeAngle + drift;
        const angDiff = Math.abs(import_phaser.default.Math.Angle.Wrap(this.reticleAngle - targetAngle));
        const radDiff = Math.abs(this.reticleRadiusNorm - cav.distanceNorm);
        if (angDiff < 0.28 && radDiff < 0.16) {
          this.discoverCavity(cav);
          return;
        }
      }
      if (this.audio) this.audio.play("click", 0.35);
    }
    discoverCavity(cav) {
      if (cav.discovered) return;
      cav.discovered = true;
      cav.decodeProgress = 1;
      this.score += 150;
      const vis = this.cavityVisuals.get(cav.id);
      if (vis) {
        vis.container.setVisible(true);
        vis.container.setScale(0.4);
        this.tweens.add({
          targets: vis.container,
          scale: 1,
          duration: 280,
          ease: "Back.easeOut"
        });
      }
      this.waves.push({
        x: cav.worldX,
        y: cav.worldY,
        radius: 10,
        maxRadius: 72,
        color: cav.grade === "OPTIMAL" ? COLORS.emerald : cav.grade === "FAIR" ? COLORS.goldBright : COLORS.crimson,
        alpha: 0.95
      });
      if (this.audio) this.audio.play("lock", 0.85);
      this.emitHud();
    }
    amplifyCavity(cav) {
      cav.boostTimer = AMPLIFY_BOOST_DURATION;
      cav.quorum = Math.min(100, cav.quorum + 8.5);
      this.amplifyCooldown = AMPLIFY_COOLDOWN;
      for (const other of this.cavities) {
        if (other.id !== cav.id) {
          other.quorum = Math.max(0, other.quorum - 3.5);
        }
      }
      this.waves.push({
        x: cav.worldX,
        y: cav.worldY,
        radius: 14,
        maxRadius: 96,
        color: COLORS.goldBright,
        alpha: 0.95
      });
      this.waves.push({
        x: this.cx,
        y: this.cy,
        radius: 10,
        maxRadius: 68,
        color: COLORS.gold,
        alpha: 0.75
      });
      if (this.audio) this.audio.play("boost", 0.8);
      this.emitHud();
    }
    enterLandingPhase(winner) {
      this.phase = "landing";
      this.winningCavityId = winner.id;
      this.stormActive = false;
      this.splitActive = false;
      const qualityBonus = winner.grade === "OPTIMAL" ? 500 : winner.grade === "FAIR" ? 240 : 90;
      this.score += qualityBonus;
      this.queenX = this.cx;
      this.queenY = this.cy;
      this.queenVx = 0;
      this.queenVy = 0;
      this.queenSprite.setPosition(this.queenX, this.queenY).setVisible(true);
      for (const s of this.scouts) s.sprite.setVisible(false);
      for (const w of this.workers) w.sprite.setVisible(false);
      for (const e of this.escortBees) {
        e.sprite.setPosition(this.queenX + e.ox, this.queenY + e.oy).setVisible(true);
      }
      const flightAngle = Math.atan2(winner.worldY - this.cy, winner.worldX - this.cx);
      this.windAngle = flightAngle + Math.PI * 0.5;
      this.windStreaks = [];
      for (let i = 0; i < 20; i++) {
        this.windStreaks.push({
          x: this.cx + (Math.random() - 0.5) * this.radarRadius * 2.2,
          y: this.cy + (Math.random() - 0.5) * this.radarRadius * 2.2,
          len: 28 + Math.random() * 44,
          speed: 95 + Math.random() * 75,
          alpha: 0.25 + Math.random() * 0.35
        });
      }
      this.waves.push({
        x: winner.worldX,
        y: winner.worldY,
        radius: 14,
        maxRadius: 120,
        color: COLORS.emerald,
        alpha: 0.95
      });
      if (this.audio) this.audio.play("quorum", 0.9);
      this.emitHud();
    }
    completeRound(winner) {
      const timeBonus = Math.round(this.duskRemaining * 8);
      const siteBonus = winner.grade === "OPTIMAL" ? 400 : winner.grade === "FAIR" ? 180 : 60;
      const roundBonus = timeBonus + siteBonus;
      this.score += roundBonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.eventsBus.emit("best-score", this.bestScore);
      }
      if (this.audio) this.audio.play("landing", 0.9);
      if (this.roundIndex >= ROUNDS.length - 1) {
        this.screen = "victory";
      } else {
        this.screen = "roundclear";
      }
      this.emitHud(winner.grade, roundBonus);
    }
    triggerDuskGameOver() {
      this.screen = "gameover";
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.eventsBus.emit("best-score", this.bestScore);
      }
      if (this.audio) this.audio.play("split", 0.85);
      this.emitHud();
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    /** Deterministic simulation step usable by both update() and window.game.sim(seconds) */
    stepSimulation(dt) {
      this.elapsedTime += dt;
      const cfg = ROUNDS[this.roundIndex] ?? ROUNDS[0];
      if (this.bgTile) {
        this.bgTile.tilePositionX += dt * 4;
        this.bgTile.tilePositionY += dt * 2.5;
      }
      this.sunAngle = import_phaser.default.Math.Angle.Wrap(this.sunAngle + cfg.sunDriftSpeed * dt);
      this.solarDriftPhase += dt;
      this.syncCavityPositions();
      const sunR = this.radarRadius + 24;
      this.sunSprite.setPosition(
        this.cx + Math.cos(this.sunAngle) * sunR,
        this.cy + Math.sin(this.sunAngle) * sunR
      );
      this.sunSprite.rotation += dt * 0.25;
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.radius += dt * 150;
        w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
        if (w.radius >= w.maxRadius) this.waves.splice(i, 1);
      }
      if (this.screen === "title") {
        this.updateScoutDances(dt);
        this.updateWorkers(dt);
        this.renderRadarAndVectors();
        return;
      }
      if (this.screen !== "playing") {
        this.renderRadarAndVectors();
        return;
      }
      this.duskRemaining = Math.max(0, this.duskRemaining - dt);
      if (this.duskRemaining <= 0) {
        this.triggerDuskGameOver();
        return;
      }
      this.pollContinuousControls(dt);
      if (this.phase === "voting") {
        this.stepVotingPhase(dt, cfg);
      } else {
        this.stepLandingPhase(dt, cfg);
      }
      this.renderRadarAndVectors();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.12) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }
    pollContinuousControls(dt) {
      let moveX = 0;
      let moveY = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) moveX -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) moveX += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown) moveY -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) moveY += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads[0];
      if (gp) {
        if (Math.abs(gp.axes[0] || 0) > 0.2) moveX += gp.axes[0];
        if (Math.abs(gp.axes[1] || 0) > 0.2) moveY += gp.axes[1];
        if (gp.buttons[0]?.pressed && this.phase === "voting" && this.amplifyCooldown <= 0) {
          this.handlePrimaryRadarAction();
        }
        if (gp.buttons[1]?.pressed && this.phase === "voting") {
          this.triggerPolarize();
        }
      }
      if (Math.hypot(moveX, moveY) > 0.05) {
        if (this.phase === "voting") {
          this.reticleAngle = import_phaser.default.Math.Angle.Wrap(this.reticleAngle + moveX * 2.1 * dt);
          this.reticleRadiusNorm = import_phaser.default.Math.Clamp(this.reticleRadiusNorm - moveY * 0.65 * dt, 0.22, 0.95);
          this.pointerActive = false;
        } else {
          const len = Math.hypot(moveX, moveY);
          this.queenVx += moveX / len * 420 * dt;
          this.queenVy += moveY / len * 420 * dt;
          this.pointerActive = false;
        }
      }
    }
    stepVotingPhase(dt, cfg) {
      if (this.amplifyCooldown > 0) this.amplifyCooldown = Math.max(0, this.amplifyCooldown - dt);
      if (this.polarizeTimer > 0) this.polarizeTimer = Math.max(0, this.polarizeTimer - dt);
      if (this.polarizeCooldown > 0) this.polarizeCooldown = Math.max(0, this.polarizeCooldown - dt);
      if (this.stormActive) {
        this.stormRemaining -= dt;
        if (this.stormRemaining <= 0) {
          this.stormActive = false;
          this.stormTimer = cfg.stormInterval;
        }
      } else {
        this.stormTimer -= dt;
        if (this.stormTimer <= 0) {
          this.stormActive = true;
          this.stormRemaining = cfg.stormDuration;
          if (this.audio) this.audio.play("storm", 0.7);
        }
      }
      const drift = this.getDriftAngleOffset();
      let hoveringUndiscovered = false;
      for (const cav of this.cavities) {
        if (cav.discovered) continue;
        const targetAngle = this.sunAngle + cav.relativeAngle + drift;
        const angDiff = Math.abs(import_phaser.default.Math.Angle.Wrap(this.reticleAngle - targetAngle));
        const radDiff = Math.abs(this.reticleRadiusNorm - cav.distanceNorm);
        if (angDiff < 0.24 && radDiff < 0.14) {
          hoveringUndiscovered = true;
          cav.decodeProgress = Math.min(1, cav.decodeProgress + dt * 2.6);
          if (cav.decodeProgress >= 1) {
            this.discoverCavity(cav);
          }
        } else {
          cav.decodeProgress = Math.max(0, cav.decodeProgress - dt * 1.4);
        }
      }
      if (hoveringUndiscovered) {
        this.buzzSfxAccum += dt;
        if (this.buzzSfxAccum >= 0.34) {
          this.buzzSfxAccum = 0;
          if (this.audio) this.audio.play("buzz", 0.38, 0.08);
        }
      }
      const driftPenalty = this.stormActive && this.polarizeTimer <= 0 ? 0.45 : 1;
      const anyBoosted = this.cavities.some((c) => c.boostTimer > 0);
      let winner = null;
      for (const cav of this.cavities) {
        if (cav.boostTimer > 0) cav.boostTimer = Math.max(0, cav.boostTimer - dt);
        let rate = 0;
        if (cav.discovered) {
          const qualityFactor = cav.qualityScore / 100 * 3.1;
          const feedback = cav.quorum / 100 * 2.4;
          rate += (qualityFactor + feedback) * driftPenalty;
        } else {
          rate += 0.35;
        }
        if (cav.isRivalFavored) {
          const rivalSuppression = anyBoosted && cav.boostTimer <= 0 ? 0.42 : 1;
          rate += cfg.rivalIntensity * 3.1 * rivalSuppression;
        }
        if (cav.boostTimer > 0) {
          rate += 7.8 * driftPenalty;
        }
        if (this.splitActive) {
          rate *= 0.72;
        }
        cav.quorum = import_phaser.default.Math.Clamp(cav.quorum + rate * dt, 0, 100);
        const vis = this.cavityVisuals.get(cav.id);
        if (vis) {
          vis.quorumText.setText(`${Math.round(cav.quorum)}%`);
          vis.quorumText.setColor(cav.boostTimer > 0 ? "#4ade80" : "#ffe07d");
        }
        if (cav.quorum >= 100 && !winner) {
          winner = cav;
        }
      }
      const sorted = [...this.cavities].sort((a, b) => b.quorum - a.quorum);
      const isSplitting = sorted.length >= 2 && sorted[0].quorum >= 42 && sorted[1].quorum >= 36 && sorted[0].quorum - sorted[1].quorum < 16;
      if (isSplitting && !this.splitActive) {
        this.splitActive = true;
        if (!this.splitAlertPlayed) {
          this.splitAlertPlayed = true;
          if (this.audio) this.audio.play("split", 0.75);
        }
      } else if (!isSplitting && this.splitActive) {
        this.splitActive = false;
        this.splitAlertPlayed = false;
      }
      this.swarmCohesion = this.splitActive ? Math.max(58, this.swarmCohesion - dt * 5) : Math.min(100, this.swarmCohesion + dt * 8);
      this.updateScoutDances(dt);
      this.updateWorkers(dt);
      if (winner) {
        if (!winner.discovered) this.discoverCavity(winner);
        this.enterLandingPhase(winner);
      }
    }
    stepLandingPhase(dt, cfg) {
      const winner = this.cavities.find((c) => c.id === this.winningCavityId);
      if (!winner) return;
      if (this.pointerActive) {
        const dx = this.pointerWorldX - this.queenX;
        const dy = this.pointerWorldY - this.queenY;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) {
          const pull = Math.min(1, dist / 90) * 430;
          this.queenVx += dx / dist * pull * dt;
          this.queenVy += dy / dist * pull * dt;
        }
      }
      const gust = cfg.windStrength * (0.75 + 0.5 * Math.sin(this.elapsedTime * 2.4));
      this.queenVx += Math.cos(this.windAngle) * gust * dt;
      this.queenVy += Math.sin(this.windAngle) * gust * dt;
      const drag = Math.exp(-3.4 * dt);
      this.queenVx *= drag;
      this.queenVy *= drag;
      this.queenX += this.queenVx * dt;
      this.queenY += this.queenVy * dt;
      const dCenter = Math.hypot(this.queenX - this.cx, this.queenY - this.cy);
      const maxR = this.radarRadius * 1.05;
      if (dCenter > maxR) {
        this.queenX = this.cx + (this.queenX - this.cx) / dCenter * maxR;
        this.queenY = this.cy + (this.queenY - this.cy) / dCenter * maxR;
      }
      const speed = Math.hypot(this.queenVx, this.queenVy);
      if (speed > 8) {
        this.queenSprite.rotation = Math.atan2(this.queenVy, this.queenVx);
      }
      this.queenSprite.setPosition(this.queenX, this.queenY);
      for (const e of this.escortBees) {
        e.phase += dt * 4.2;
        const targetX = this.queenX + e.ox + Math.cos(e.phase) * 7;
        const targetY = this.queenY + e.oy + Math.sin(e.phase * 1.3) * 7;
        e.sprite.x = import_phaser.default.Math.Linear(e.sprite.x, targetX, Math.min(1, dt * 6.5));
        e.sprite.y = import_phaser.default.Math.Linear(e.sprite.y, targetY, Math.min(1, dt * 6.5));
        e.sprite.rotation = this.queenSprite.rotation + Math.sin(e.phase * 2) * 0.12;
      }
      for (const st of this.windStreaks) {
        st.x += Math.cos(this.windAngle) * st.speed * dt;
        st.y += Math.sin(this.windAngle) * st.speed * dt;
        if (Math.hypot(st.x - this.cx, st.y - this.cy) > this.radarRadius * 1.35) {
          st.x = this.cx - Math.cos(this.windAngle) * this.radarRadius * 1.15 + (Math.random() - 0.5) * this.radarRadius * 1.4;
          st.y = this.cy - Math.sin(this.windAngle) * this.radarRadius * 1.15 + (Math.random() - 0.5) * this.radarRadius * 1.4;
        }
      }
      const distToGoal = Math.hypot(this.queenX - winner.worldX, this.queenY - winner.worldY);
      if (distToGoal < 36) {
        this.completeRound(winner);
      }
    }
    updateScoutDances(dt) {
      const drift = this.getDriftAngleOffset();
      const sorted = [...this.cavities].sort((a, b) => b.quorum - a.quorum);
      const leaderA = sorted[0];
      const leaderB = sorted[1];
      for (const s of this.scouts) {
        const cav = this.cavities[s.cavityId];
        if (!cav) continue;
        const boostMult = cav.boostTimer > 0 ? 1.35 : 1;
        s.dancePhase += dt * s.speed * boostMult;
        if (s.dancePhase >= 1) {
          s.dancePhase -= 1;
          s.loopSide *= -1;
        }
        let clusterX = this.cx + s.homeOffsetX;
        let clusterY = this.cy + s.homeOffsetY;
        if (this.splitActive && leaderA && leaderB) {
          const pullDir = s.cavityId === leaderB.id ? leaderB : leaderA;
          const pAng = this.sunAngle + pullDir.relativeAngle;
          clusterX += Math.cos(pAng) * 26;
          clusterY += Math.sin(pAng) * 26;
        }
        const waggleAngle = this.sunAngle + cav.relativeAngle + drift;
        const runLen = 22 + cav.distanceNorm * 14;
        const perpAngle = waggleAngle + Math.PI * 0.5;
        if (s.dancePhase < 0.44) {
          const t = s.dancePhase / 0.44;
          const along = (t - 0.5) * runLen;
          const waggleHz = s.isRival ? 28 : 20;
          const lat = Math.sin(t * Math.PI * waggleHz) * 3.4;
          s.sprite.x = clusterX + Math.cos(waggleAngle) * along + Math.cos(perpAngle) * lat;
          s.sprite.y = clusterY + Math.sin(waggleAngle) * along + Math.sin(perpAngle) * lat;
          s.sprite.rotation = waggleAngle + Math.sin(t * Math.PI * waggleHz) * 0.22;
        } else {
          const t = (s.dancePhase - 0.44) / 0.56;
          const arcTheta = t * Math.PI;
          const along = Math.cos(arcTheta) * (runLen * 0.5);
          const bulge = Math.sin(arcTheta) * (runLen * 0.42) * s.loopSide;
          s.sprite.x = clusterX + Math.cos(waggleAngle) * along + Math.cos(perpAngle) * bulge;
          s.sprite.y = clusterY + Math.sin(waggleAngle) * along + Math.sin(perpAngle) * bulge;
          const dAlong = -Math.sin(arcTheta) * (runLen * 0.5);
          const dBulge = Math.cos(arcTheta) * (runLen * 0.42) * s.loopSide;
          const vx = Math.cos(waggleAngle) * dAlong + Math.cos(perpAngle) * dBulge;
          const vy = Math.sin(waggleAngle) * dAlong + Math.sin(perpAngle) * dBulge;
          s.sprite.rotation = Math.atan2(vy, vx);
        }
      }
    }
    updateWorkers(dt) {
      for (const w of this.workers) {
        const cav = this.cavities[w.cavityId];
        if (!cav) continue;
        const shouldShow = cav.discovered || cav.quorum > 22;
        w.sprite.setVisible(shouldShow);
        if (!shouldShow) continue;
        const boostMult = cav.boostTimer > 0 ? 1.55 : 1;
        w.progress += dt * w.speed * boostMult;
        if (w.progress >= 2) w.progress -= 2;
        const outbound = w.progress < 1;
        const t = outbound ? w.progress : 2 - w.progress;
        const midX = (this.cx + cav.worldX) * 0.5;
        const midY = (this.cy + cav.worldY) * 0.5;
        const ang = Math.atan2(cav.worldY - this.cy, cav.worldX - this.cx);
        const ctrlX = midX + Math.cos(ang + Math.PI * 0.5) * w.arcOffset;
        const ctrlY = midY + Math.sin(ang + Math.PI * 0.5) * w.arcOffset;
        const inv = 1 - t;
        const x = inv * inv * this.cx + 2 * inv * t * ctrlX + t * t * cav.worldX;
        const y = inv * inv * this.cy + 2 * inv * t * ctrlY + t * t * cav.worldY;
        const dx = x - w.sprite.x;
        const dy = y - w.sprite.y;
        w.sprite.setPosition(x, y);
        if (Math.hypot(dx, dy) > 0.2) {
          w.sprite.rotation = Math.atan2(dy, dx);
        }
      }
    }
    renderRadarAndVectors() {
      const g = this.radarGfx;
      const vg = this.vectorGfx;
      const og = this.overlayGfx;
      g.clear();
      vg.clear();
      og.clear();
      for (let i = 1; i <= 4; i++) {
        const r = this.radarRadius * (i / 4);
        g.lineStyle(i === 4 ? 2 : 1, COLORS.gold, i === 4 ? 0.55 : 0.25);
        g.strokeCircle(this.cx, this.cy, r);
      }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        g.lineStyle(1, COLORS.gold, i % 3 === 0 ? 0.24 : 0.11);
        g.lineBetween(
          this.cx + Math.cos(a) * (this.radarRadius * 0.18),
          this.cy + Math.sin(a) * (this.radarRadius * 0.18),
          this.cx + Math.cos(a) * this.radarRadius,
          this.cy + Math.sin(a) * this.radarRadius
        );
      }
      const hexR = this.radarRadius * 0.2;
      g.fillStyle(2365450, 0.72);
      g.lineStyle(2, this.splitActive ? COLORS.crimson : COLORS.gold, 0.78);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + Math.PI / 6;
        const hx = this.cx + Math.cos(a) * hexR;
        const hy = this.cy + Math.sin(a) * hexR;
        if (i === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
      const sunRayAlpha = this.stormActive && this.polarizeTimer <= 0 ? 0.22 : 0.65;
      g.lineStyle(2, COLORS.goldBright, sunRayAlpha);
      g.lineBetween(
        this.cx,
        this.cy,
        this.cx + Math.cos(this.sunAngle) * (this.radarRadius + 6),
        this.cy + Math.sin(this.sunAngle) * (this.radarRadius + 6)
      );
      if (this.polarizeTimer > 0) {
        const pAlpha = Math.min(0.65, this.polarizeTimer * 0.25);
        g.lineStyle(2.5, COLORS.cyan, pAlpha);
        g.strokeCircle(this.cx, this.cy, this.radarRadius * 1.02);
        g.lineStyle(1, COLORS.cyan, pAlpha * 0.45);
        for (let i = -3; i <= 3; i++) {
          const perp = this.sunAngle + Math.PI * 0.5;
          const off = i * (this.radarRadius * 0.28);
          const mx = this.cx + Math.cos(this.sunAngle) * off;
          const my = this.cy + Math.sin(this.sunAngle) * off;
          const chord = Math.sqrt(Math.max(0, this.radarRadius * this.radarRadius - off * off));
          g.lineBetween(
            mx - Math.cos(perp) * chord,
            my - Math.sin(perp) * chord,
            mx + Math.cos(perp) * chord,
            my + Math.sin(perp) * chord
          );
        }
      }
      const drift = this.getDriftAngleOffset();
      for (const cav of this.cavities) {
        if (this.phase === "landing" && cav.id !== this.winningCavityId) continue;
        const ang = this.sunAngle + cav.relativeAngle + (cav.discovered ? 0 : drift);
        const r = cav.distanceNorm * this.radarRadius;
        const tx = this.cx + Math.cos(ang) * r;
        const ty = this.cy + Math.sin(ang) * r;
        const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * (cav.isRivalFavored ? 7.5 : 4.2) + cav.id * 1.7);
        const vecColor = cav.isRivalFavored ? COLORS.crimson : cav.discovered && cav.grade === "OPTIMAL" ? COLORS.emerald : COLORS.goldBright;
        if (this.phase === "voting") {
          vg.lineStyle(cav.boostTimer > 0 ? 3.5 : 2, vecColor, cav.discovered ? 0.45 : 0.28 + pulse * 0.28);
          vg.lineBetween(this.cx + Math.cos(ang) * hexR, this.cy + Math.sin(ang) * hexR, tx, ty);
          const headLen = 11;
          vg.fillStyle(vecColor, cav.discovered ? 0.65 : 0.45 + pulse * 0.35);
          vg.fillTriangle(
            tx,
            ty,
            tx - Math.cos(ang - 0.38) * headLen,
            ty - Math.sin(ang - 0.38) * headLen,
            tx - Math.cos(ang + 0.38) * headLen,
            ty - Math.sin(ang + 0.38) * headLen
          );
          if (!cav.discovered) {
            vg.lineStyle(2, vecColor, 0.35 + pulse * 0.45);
            vg.strokeCircle(tx, ty, 11 + pulse * 6);
            if (cav.decodeProgress > 0.02) {
              vg.lineStyle(3.5, COLORS.goldBright, 0.95);
              vg.beginPath();
              vg.arc(tx, ty, 19, -Math.PI * 0.5, -Math.PI * 0.5 + cav.decodeProgress * Math.PI * 2, false);
              vg.strokePath();
            }
          } else {
            const qFrac = cav.quorum / 100;
            vg.lineStyle(3.5, 2760722, 0.85);
            vg.strokeCircle(cav.worldX, cav.worldY, 27);
            vg.lineStyle(4, cav.grade === "OPTIMAL" ? COLORS.emerald : cav.isRivalFavored ? COLORS.crimson : COLORS.goldBright, 0.95);
            vg.beginPath();
            vg.arc(cav.worldX, cav.worldY, 27, -Math.PI * 0.5, -Math.PI * 0.5 + qFrac * Math.PI * 2, false);
            vg.strokePath();
            if (cav.boostTimer > 0) {
              vg.lineStyle(2, COLORS.goldBright, 0.55 + 0.35 * Math.sin(this.elapsedTime * 10));
              vg.strokeCircle(cav.worldX, cav.worldY, 34);
            }
          }
        } else if (this.phase === "landing" && cav.id === this.winningCavityId) {
          vg.lineStyle(3, COLORS.emerald, 0.42);
          vg.lineBetween(this.cx, this.cy, cav.worldX, cav.worldY);
          const beaconR = 32 + Math.sin(this.elapsedTime * 6) * 6;
          vg.lineStyle(3, COLORS.emerald, 0.9);
          vg.strokeCircle(cav.worldX, cav.worldY, beaconR);
        }
      }
      if (this.stormActive && this.phase === "voting") {
        const sunX = this.cx + Math.cos(this.sunAngle) * (this.radarRadius + 24);
        const sunY = this.cy + Math.sin(this.sunAngle) * (this.radarRadius + 24);
        const cloudAlpha = this.polarizeTimer > 0 ? 0.32 : 0.72;
        og.fillStyle(1976635, cloudAlpha);
        og.fillCircle(sunX - 16, sunY + 4, 24);
        og.fillCircle(sunX + 14, sunY + 6, 22);
        og.fillCircle(sunX, sunY - 6, 26);
        og.lineStyle(1.5, COLORS.cyan, cloudAlpha * 0.6);
        og.strokeCircle(sunX, sunY, 32);
      }
      if (this.screen === "playing" && this.phase === "voting") {
        const rr = this.reticleRadiusNorm * this.radarRadius;
        const rx = this.cx + Math.cos(this.reticleAngle) * rr;
        const ry = this.cy + Math.sin(this.reticleAngle) * rr;
        const deltaAngle = import_phaser.default.Math.Angle.Wrap(this.reticleAngle - this.sunAngle);
        og.lineStyle(2, COLORS.goldBright, 0.48);
        og.beginPath();
        og.arc(this.cx, this.cy, Math.min(rr, this.radarRadius * 0.34), this.sunAngle, this.sunAngle + deltaAngle, deltaAngle < 0);
        og.strokePath();
        og.lineStyle(1.5, COLORS.goldBright, 0.6);
        og.lineBetween(this.cx, this.cy, rx, ry);
        og.lineStyle(2, COLORS.goldBright, 0.92);
        og.strokeCircle(rx, ry, 16);
        og.lineBetween(rx - 22, ry, rx - 12, ry);
        og.lineBetween(rx + 12, ry, rx + 22, ry);
        og.lineBetween(rx, ry - 22, rx, ry - 12);
        og.lineBetween(rx, ry + 12, rx, ry + 22);
        const deg = Math.round(import_phaser.default.Math.RadToDeg(deltaAngle));
        const meters = Math.round(this.reticleRadiusNorm * 800);
        this.reticleReadout.setVisible(true).setText(`${deg >= 0 ? "+" : ""}${deg}\xB0 \xB7 ${meters}m`).setPosition(rx, ry - 24);
      } else {
        this.reticleReadout.setVisible(false);
      }
      if (this.screen === "playing" && this.phase === "landing") {
        for (const st of this.windStreaks) {
          og.lineStyle(1.8, COLORS.cyan, st.alpha);
          og.lineBetween(
            st.x,
            st.y,
            st.x + Math.cos(this.windAngle) * st.len,
            st.y + Math.sin(this.windAngle) * st.len
          );
        }
        if (this.pointerActive) {
          og.lineStyle(1.5, COLORS.goldBright, 0.38);
          og.lineBetween(this.queenX, this.queenY, this.pointerWorldX, this.pointerWorldY);
          og.strokeCircle(this.pointerWorldX, this.pointerWorldY, 8);
        }
      }
      for (const w of this.waves) {
        og.lineStyle(2.5, w.color, w.alpha);
        og.strokeCircle(w.x, w.y, w.radius);
      }
    }
    getSnapshot(winningSiteGrade, roundBonus) {
      const topQuorum = this.cavities.reduce((m, c) => Math.max(m, c.quorum), 0);
      const discoveredCount = this.cavities.filter((c) => c.discovered).length;
      let bannerText = "DECODE SCOUT WAGGLE VECTORS RELATIVE TO THE SUN";
      let bannerMode = "normal";
      let telemetryText = "<strong>Decoder:</strong> Sweep radar onto pulsing vector tips to reveal cavities. Tap OPTIMAL hollows to amplify quorum.";
      if (this.phase === "landing") {
        bannerText = "QUORUM LOCKED \u2014 ESCORT THE QUEEN INTO THE CAVITY BEFORE DUSK!";
        bannerMode = "landing";
        telemetryText = "<strong>Landing:</strong> Drag or steer with WASD/Arrows to guide the Queen against dusk crosswinds into the green target.";
      } else if (this.splitActive) {
        bannerText = "SWARM SPLIT \u2014 AMPLIFY OPTIMAL CAVITY TO WIN OVER DISSENTERS!";
        bannerMode = "split";
        telemetryText = "<strong>Consensus Breakdown:</strong> Two sites are deadlocked! Tap the best cavity to rally undecided bees.";
      } else if (this.stormActive && this.polarizeTimer <= 0) {
        bannerText = "SOLAR DRIFT STORM \u2014 ACTIVATE POLARIZE SKY [P] TO STABILIZE VECTORS!";
        bannerMode = "storm";
        telemetryText = "<strong>Cloud Cover:</strong> Sun obscured! Engage Polarized Sky Ring to lock magnetic cues.";
      } else if (discoveredCount === this.cavities.length) {
        bannerText = "ALL SITES DECODED \u2014 AMPLIFY THE OPTIMAL CAVITY TO 100% QUORUM";
      }
      return {
        screen: this.screen,
        phase: this.phase,
        round: this.roundIndex + 1,
        totalRounds: ROUNDS.length,
        duskRemaining: this.duskRemaining,
        topQuorum: Math.round(topQuorum),
        swarmCohesion: Math.round(this.swarmCohesion),
        score: this.score,
        bestScore: this.bestScore,
        stormActive: this.stormActive,
        polarizeActive: this.polarizeTimer > 0,
        polarizeCooldown: this.polarizeCooldown,
        splitActive: this.splitActive,
        discoveredCount,
        totalCavities: this.cavities.length,
        bannerText,
        bannerMode,
        telemetryText,
        winningSiteGrade,
        roundBonus
      };
    }
    getPlayerDebug() {
      if (this.phase === "landing") {
        return {
          x: Math.round(this.queenX),
          y: Math.round(this.queenY),
          angleDeg: Math.round(import_phaser.default.Math.RadToDeg(this.queenSprite?.rotation || 0)),
          radiusNorm: Number((Math.hypot(this.queenX - this.cx, this.queenY - this.cy) / Math.max(1, this.radarRadius)).toFixed(2))
        };
      }
      const rx = this.cx + Math.cos(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
      const ry = this.cy + Math.sin(this.reticleAngle) * (this.reticleRadiusNorm * this.radarRadius);
      return {
        x: Math.round(rx),
        y: Math.round(ry),
        angleDeg: Math.round(import_phaser.default.Math.RadToDeg(import_phaser.default.Math.Angle.Wrap(this.reticleAngle - this.sunAngle))),
        radiusNorm: Number(this.reticleRadiusNorm.toFixed(2))
      };
    }
    emitHud(winningSiteGrade, roundBonus) {
      this.eventsBus.emit("hud", this.getSnapshot(winningSiteGrade, roundBonus));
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
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new GameAudio();
    void audio.preload();
    const savedBest = await loadState("solar_hive_quorum_best", 0);
    const radarScene = new RadarScene();
    radarScene.bindAudio(audio);
    radarScene.setBestScore(savedBest);
    const hudEl = document.getElementById("hud");
    const overlayTitle = document.getElementById("overlay-title");
    const overlayRound = document.getElementById("overlay-round");
    const overlayEnd = document.getElementById("overlay-end");
    const hudRound = document.getElementById("hud-round");
    const hudDusk = document.getElementById("hud-dusk");
    const hudQuorum = document.getElementById("hud-quorum");
    const hudSwarm = document.getElementById("hud-swarm");
    const hudScore = document.getElementById("hud-score");
    const phaseBanner = document.getElementById("phase-banner");
    const telemetryText = document.getElementById("telemetry-text");
    const btnStart = document.getElementById("btn-start");
    const btnNextRound = document.getElementById("btn-next-round");
    const btnReplay = document.getElementById("btn-replay");
    const btnMute = document.getElementById("btn-mute");
    const btnPolarize = document.getElementById("btn-polarize");
    const polarizeCd = document.getElementById("polarize-cd");
    const titleBest = document.getElementById("title-best");
    const roundSite = document.getElementById("round-site");
    const roundBonus = document.getElementById("round-bonus");
    const endEyebrow = document.getElementById("end-eyebrow");
    const endTitle = document.getElementById("end-title");
    const endDesc = document.getElementById("end-desc");
    const endScore = document.getElementById("end-score");
    const endBest = document.getElementById("end-best");
    titleBest.textContent = `BEST SCORE: ${savedBest}`;
    btnMute.textContent = audio.isMuted() ? "SFX OFF" : "SFX ON";
    const isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const renderHud = (snap) => {
      hudEl.classList.toggle("visible", snap.screen === "playing");
      overlayTitle.classList.toggle("active", snap.screen === "title");
      overlayRound.classList.toggle("active", snap.screen === "roundclear");
      overlayEnd.classList.toggle("active", snap.screen === "gameover" || snap.screen === "victory");
      hudRound.textContent = `${snap.round} / ${snap.totalRounds}`;
      hudDusk.textContent = `${Math.ceil(snap.duskRemaining)}s`;
      hudDusk.classList.toggle("urgent", snap.duskRemaining <= 20);
      hudQuorum.textContent = `${snap.topQuorum}%`;
      hudQuorum.classList.toggle("optimal", snap.topQuorum >= 85);
      hudSwarm.textContent = `${snap.swarmCohesion}%`;
      hudSwarm.classList.toggle("urgent", snap.splitActive);
      hudScore.textContent = String(snap.score);
      titleBest.textContent = `BEST SCORE: ${snap.bestScore}`;
      phaseBanner.textContent = snap.bannerText;
      phaseBanner.className = "";
      if (snap.bannerMode === "split") phaseBanner.classList.add("alert-split");
      else if (snap.bannerMode === "storm") phaseBanner.classList.add("alert-storm");
      else if (snap.bannerMode === "landing") phaseBanner.classList.add("alert-landing");
      if (isCoarse && snap.phase === "landing") {
        telemetryText.innerHTML = "<strong>Landing:</strong> Drag anywhere to escort the Queen into the green hollow.";
      } else {
        telemetryText.innerHTML = snap.telemetryText;
      }
      btnPolarize.style.display = snap.phase === "voting" ? "inline-flex" : "none";
      btnPolarize.classList.remove("polarize-ready", "polarize-active");
      if (snap.polarizeActive) {
        btnPolarize.disabled = true;
        btnPolarize.classList.add("polarize-active");
        polarizeCd.textContent = "ACTIVE";
      } else if (snap.polarizeCooldown > 0) {
        btnPolarize.disabled = true;
        polarizeCd.textContent = `${Math.ceil(snap.polarizeCooldown)}s`;
      } else {
        btnPolarize.disabled = false;
        if (snap.stormActive) btnPolarize.classList.add("polarize-ready");
        polarizeCd.textContent = isCoarse ? "TAP" : "[P]";
      }
      if (snap.screen === "roundclear") {
        roundSite.textContent = snap.winningSiteGrade ?? "SETTLED";
        roundBonus.textContent = `+${snap.roundBonus ?? 0}`;
      } else if (snap.screen === "gameover") {
        endEyebrow.textContent = "NIGHTFALL OVERTAKES THE SWARM";
        endTitle.textContent = "DUSK FELL";
        endDesc.textContent = "The colony could not settle inside a new cavity before sunset. Decode faster and amplify the best site!";
        endScore.textContent = String(snap.score);
        endBest.textContent = String(snap.bestScore);
      } else if (snap.screen === "victory") {
        endEyebrow.textContent = "ALL MIGRATIONS COMPLETE";
        endTitle.textContent = "COLONY THRIVING";
        endDesc.textContent = "Your swarm-democracy analysis guided the Queen across three seasons into optimal golden hives!";
        endScore.textContent = String(snap.score);
        endBest.textContent = String(snap.bestScore);
      }
    };
    radarScene.eventsBus.on("hud", renderHud);
    radarScene.eventsBus.on("best-score", (best) => {
      void saveState("solar_hive_quorum_best", best);
    });
    radarScene.eventsBus.once("ready", () => {
      btnStart.disabled = false;
    });
    btnStart.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.play("click", 0.7);
      radarScene.startNewGame();
    });
    btnNextRound.addEventListener("click", () => {
      audio.play("click", 0.7);
      radarScene.startNextRound();
    });
    btnReplay.addEventListener("click", () => {
      audio.play("click", 0.7);
      radarScene.startNewGame();
    });
    btnPolarize.addEventListener("click", () => {
      radarScene.triggerPolarize();
    });
    btnMute.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#120d08",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              radarScene.pauseSim();
            });
            canvas.addEventListener("webglcontextrestored", () => {
              radarScene.resumeSim();
            });
          }
        }
      },
      scene: [radarScene]
    });
    const handle = {
      get state() {
        const snap = radarScene.getSnapshot();
        return {
          screen: snap.screen,
          phase: snap.phase,
          score: snap.score,
          bestScore: snap.bestScore,
          lives: snap.screen === "gameover" ? 0 : 1,
          round: snap.round,
          duskRemaining: Number(snap.duskRemaining.toFixed(1)),
          topQuorum: snap.topQuorum,
          discoveredCount: snap.discoveredCount,
          totalCavities: snap.totalCavities,
          stormActive: snap.stormActive,
          polarizeActive: snap.polarizeActive,
          splitActive: snap.splitActive,
          player: radarScene.getPlayerDebug()
        };
      },
      sim(seconds) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 1e-4) {
          const dt = Math.min(step, remaining);
          radarScene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        radarScene.pauseSim();
      },
      resume() {
        radarScene.resumeSim();
      },
      start() {
        radarScene.startNewGame();
      },
      triggerPolarize() {
        radarScene.triggerPolarize();
      }
    };
    window.game = handle;
    void game;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUoyYWtneC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmFkYXJTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFJhZGFyU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SYWRhclNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgSHVkU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJiBmLnYwID09PSAxICYmIGYudTEgPT09IDEgJiYgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNhdmVkQmVzdCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KCdzb2xhcl9oaXZlX3F1b3J1bV9iZXN0JywgMCk7XG5cbiAgY29uc3QgcmFkYXJTY2VuZSA9IG5ldyBSYWRhclNjZW5lKCk7XG4gIHJhZGFyU2NlbmUuYmluZEF1ZGlvKGF1ZGlvKTtcbiAgcmFkYXJTY2VuZS5zZXRCZXN0U2NvcmUoc2F2ZWRCZXN0KTtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBjb25zdCBodWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQnKSE7XG4gIGNvbnN0IG92ZXJsYXlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LXRpdGxlJykhO1xuICBjb25zdCBvdmVybGF5Um91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1yb3VuZCcpITtcbiAgY29uc3Qgb3ZlcmxheUVuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWVuZCcpITtcblxuICBjb25zdCBodWRSb3VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm91bmQnKSE7XG4gIGNvbnN0IGh1ZER1c2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWR1c2snKSE7XG4gIGNvbnN0IGh1ZFF1b3J1bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcXVvcnVtJykhO1xuICBjb25zdCBodWRTd2FybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3dhcm0nKSE7XG4gIGNvbnN0IGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgY29uc3QgcGhhc2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtYmFubmVyJykhO1xuICBjb25zdCB0ZWxlbWV0cnlUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS10ZXh0JykhO1xuXG4gIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5OZXh0Um91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcm91bmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5Qb2xhcml6ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcG9sYXJpemUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgcG9sYXJpemVDZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb2xhcml6ZS1jZCcpITtcbiAgY29uc3QgdGl0bGVCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG5cbiAgY29uc3Qgcm91bmRTaXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvdW5kLXNpdGUnKSE7XG4gIGNvbnN0IHJvdW5kQm9udXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtYm9udXMnKSE7XG4gIGNvbnN0IGVuZEV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWV5ZWJyb3cnKSE7XG4gIGNvbnN0IGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgY29uc3QgZW5kRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZGVzYycpITtcbiAgY29uc3QgZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuICBjb25zdCBlbmRCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iZXN0JykhO1xuXG4gIHRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBCRVNUIFNDT1JFOiAke3NhdmVkQmVzdH1gO1xuICBidG5NdXRlLnRleHRDb250ZW50ID0gYXVkaW8uaXNNdXRlZCgpID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG5cbiAgLy8gVG91Y2gtZnJpZW5kbHkgdGVsZW1ldHJ5IGNvcHlcbiAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgY29uc3QgcmVuZGVySHVkID0gKHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCA9PiB7XG4gICAgaHVkRWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNuYXAuc2NyZWVuID09PSAncGxheWluZycpO1xuICAgIG92ZXJsYXlUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgb3ZlcmxheVJvdW5kLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc2NyZWVuID09PSAncm91bmRjbGVhcicpO1xuICAgIG92ZXJsYXlFbmQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5Jyk7XG5cbiAgICBodWRSb3VuZC50ZXh0Q29udGVudCA9IGAke3NuYXAucm91bmR9IC8gJHtzbmFwLnRvdGFsUm91bmRzfWA7XG4gICAgaHVkRHVzay50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChzbmFwLmR1c2tSZW1haW5pbmcpfXNgO1xuICAgIGh1ZER1c2suY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50Jywgc25hcC5kdXNrUmVtYWluaW5nIDw9IDIwKTtcbiAgICBodWRRdW9ydW0udGV4dENvbnRlbnQgPSBgJHtzbmFwLnRvcFF1b3J1bX0lYDtcbiAgICBodWRRdW9ydW0uY2xhc3NMaXN0LnRvZ2dsZSgnb3B0aW1hbCcsIHNuYXAudG9wUXVvcnVtID49IDg1KTtcbiAgICBodWRTd2FybS50ZXh0Q29udGVudCA9IGAke3NuYXAuc3dhcm1Db2hlc2lvbn0lYDtcbiAgICBodWRTd2FybS5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCBzbmFwLnNwbGl0QWN0aXZlKTtcbiAgICBodWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgQkVTVCBTQ09SRTogJHtzbmFwLmJlc3RTY29yZX1gO1xuXG4gICAgcGhhc2VCYW5uZXIudGV4dENvbnRlbnQgPSBzbmFwLmJhbm5lclRleHQ7XG4gICAgcGhhc2VCYW5uZXIuY2xhc3NOYW1lID0gJyc7XG4gICAgaWYgKHNuYXAuYmFubmVyTW9kZSA9PT0gJ3NwbGl0JykgcGhhc2VCYW5uZXIuY2xhc3NMaXN0LmFkZCgnYWxlcnQtc3BsaXQnKTtcbiAgICBlbHNlIGlmIChzbmFwLmJhbm5lck1vZGUgPT09ICdzdG9ybScpIHBoYXNlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2FsZXJ0LXN0b3JtJyk7XG4gICAgZWxzZSBpZiAoc25hcC5iYW5uZXJNb2RlID09PSAnbGFuZGluZycpIHBoYXNlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2FsZXJ0LWxhbmRpbmcnKTtcblxuICAgIGlmIChpc0NvYXJzZSAmJiBzbmFwLnBoYXNlID09PSAnbGFuZGluZycpIHtcbiAgICAgIHRlbGVtZXRyeVRleHQuaW5uZXJIVE1MID0gJzxzdHJvbmc+TGFuZGluZzo8L3N0cm9uZz4gRHJhZyBhbnl3aGVyZSB0byBlc2NvcnQgdGhlIFF1ZWVuIGludG8gdGhlIGdyZWVuIGhvbGxvdy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0ZWxlbWV0cnlUZXh0LmlubmVySFRNTCA9IHNuYXAudGVsZW1ldHJ5VGV4dDtcbiAgICB9XG5cbiAgICAvLyBQb2xhcml6ZSBidXR0b24gc3RhdGVcbiAgICBidG5Qb2xhcml6ZS5zdHlsZS5kaXNwbGF5ID0gc25hcC5waGFzZSA9PT0gJ3ZvdGluZycgPyAnaW5saW5lLWZsZXgnIDogJ25vbmUnO1xuICAgIGJ0blBvbGFyaXplLmNsYXNzTGlzdC5yZW1vdmUoJ3BvbGFyaXplLXJlYWR5JywgJ3BvbGFyaXplLWFjdGl2ZScpO1xuICAgIGlmIChzbmFwLnBvbGFyaXplQWN0aXZlKSB7XG4gICAgICBidG5Qb2xhcml6ZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgICBidG5Qb2xhcml6ZS5jbGFzc0xpc3QuYWRkKCdwb2xhcml6ZS1hY3RpdmUnKTtcbiAgICAgIHBvbGFyaXplQ2QudGV4dENvbnRlbnQgPSAnQUNUSVZFJztcbiAgICB9IGVsc2UgaWYgKHNuYXAucG9sYXJpemVDb29sZG93biA+IDApIHtcbiAgICAgIGJ0blBvbGFyaXplLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHBvbGFyaXplQ2QudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoc25hcC5wb2xhcml6ZUNvb2xkb3duKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgYnRuUG9sYXJpemUuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIGlmIChzbmFwLnN0b3JtQWN0aXZlKSBidG5Qb2xhcml6ZS5jbGFzc0xpc3QuYWRkKCdwb2xhcml6ZS1yZWFkeScpO1xuICAgICAgcG9sYXJpemVDZC50ZXh0Q29udGVudCA9IGlzQ29hcnNlID8gJ1RBUCcgOiAnW1BdJztcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdyb3VuZGNsZWFyJykge1xuICAgICAgcm91bmRTaXRlLnRleHRDb250ZW50ID0gc25hcC53aW5uaW5nU2l0ZUdyYWRlID8/ICdTRVRUTEVEJztcbiAgICAgIHJvdW5kQm9udXMudGV4dENvbnRlbnQgPSBgKyR7c25hcC5yb3VuZEJvbnVzID8/IDB9YDtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBlbmRFeWVicm93LnRleHRDb250ZW50ID0gJ05JR0hURkFMTCBPVkVSVEFLRVMgVEhFIFNXQVJNJztcbiAgICAgIGVuZFRpdGxlLnRleHRDb250ZW50ID0gJ0RVU0sgRkVMTCc7XG4gICAgICBlbmREZXNjLnRleHRDb250ZW50ID0gJ1RoZSBjb2xvbnkgY291bGQgbm90IHNldHRsZSBpbnNpZGUgYSBuZXcgY2F2aXR5IGJlZm9yZSBzdW5zZXQuIERlY29kZSBmYXN0ZXIgYW5kIGFtcGxpZnkgdGhlIGJlc3Qgc2l0ZSEnO1xuICAgICAgZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgICBlbmRCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuYmVzdFNjb3JlKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIGVuZEV5ZWJyb3cudGV4dENvbnRlbnQgPSAnQUxMIE1JR1JBVElPTlMgQ09NUExFVEUnO1xuICAgICAgZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnQ09MT05ZIFRIUklWSU5HJztcbiAgICAgIGVuZERlc2MudGV4dENvbnRlbnQgPSAnWW91ciBzd2FybS1kZW1vY3JhY3kgYW5hbHlzaXMgZ3VpZGVkIHRoZSBRdWVlbiBhY3Jvc3MgdGhyZWUgc2Vhc29ucyBpbnRvIG9wdGltYWwgZ29sZGVuIGhpdmVzISc7XG4gICAgICBlbmRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICAgIGVuZEJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U2NvcmUpO1xuICAgIH1cbiAgfTtcblxuICByYWRhclNjZW5lLmV2ZW50c0J1cy5vbignaHVkJywgcmVuZGVySHVkKTtcbiAgcmFkYXJTY2VuZS5ldmVudHNCdXMub24oJ2Jlc3Qtc2NvcmUnLCAoYmVzdDogbnVtYmVyKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3NvbGFyX2hpdmVfcXVvcnVtX2Jlc3QnLCBiZXN0KTtcbiAgfSk7XG4gIHJhZGFyU2NlbmUuZXZlbnRzQnVzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH0pO1xuXG4gIC8vIEJ1dHRvbiBsaXN0ZW5lcnNcbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5KCdjbGljaycsIDAuNyk7XG4gICAgcmFkYXJTY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgfSk7XG5cbiAgYnRuTmV4dFJvdW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJywgMC43KTtcbiAgICByYWRhclNjZW5lLnN0YXJ0TmV4dFJvdW5kKCk7XG4gIH0pO1xuXG4gIGJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby5wbGF5KCdjbGljaycsIDAuNyk7XG4gICAgcmFkYXJTY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgfSk7XG5cbiAgYnRuUG9sYXJpemUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcmFkYXJTY2VuZS50cmlnZ2VyUG9sYXJpemUoKTtcbiAgfSk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9KTtcblxuICAvLyBCb290IFBoYXNlciA0IEdhbWVcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTIwZDA4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGcuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgICAgcmFkYXJTY2VuZS5wYXVzZVNpbSgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgICAgIHJhZGFyU2NlbmUucmVzdW1lU2ltKCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW3JhZGFyU2NlbmVdLFxuICB9KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSByYWRhclNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgICBwaGFzZTogc25hcC5waGFzZSxcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGJlc3RTY29yZTogc25hcC5iZXN0U2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgICByb3VuZDogc25hcC5yb3VuZCxcbiAgICAgICAgZHVza1JlbWFpbmluZzogTnVtYmVyKHNuYXAuZHVza1JlbWFpbmluZy50b0ZpeGVkKDEpKSxcbiAgICAgICAgdG9wUXVvcnVtOiBzbmFwLnRvcFF1b3J1bSxcbiAgICAgICAgZGlzY292ZXJlZENvdW50OiBzbmFwLmRpc2NvdmVyZWRDb3VudCxcbiAgICAgICAgdG90YWxDYXZpdGllczogc25hcC50b3RhbENhdml0aWVzLFxuICAgICAgICBzdG9ybUFjdGl2ZTogc25hcC5zdG9ybUFjdGl2ZSxcbiAgICAgICAgcG9sYXJpemVBY3RpdmU6IHNuYXAucG9sYXJpemVBY3RpdmUsXG4gICAgICAgIHNwbGl0QWN0aXZlOiBzbmFwLnNwbGl0QWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHJhZGFyU2NlbmUuZ2V0UGxheWVyRGVidWcoKSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICAgIHJhZGFyU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHJhZGFyU2NlbmUucGF1c2VTaW0oKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHJhZGFyU2NlbmUucmVzdW1lU2ltKCk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHJhZGFyU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUG9sYXJpemUoKSB7XG4gICAgICByYWRhclNjZW5lLnRyaWdnZXJQb2xhcml6ZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIHZvaWQgZ2FtZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29sYXJfaGl2ZV9xdW9ydW1fbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3F1b3J1bS5tcDMnLFxuICAgICAgYnV6ejogJ2Fzc2V0cy9hdWRpby9zZnhfYnV6ei53YXYnLFxuICAgICAgbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfbG9jay53YXYnLFxuICAgICAgYm9vc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2Jvb3N0LndhdicsXG4gICAgICBxdW9ydW06ICdhc3NldHMvYXVkaW8vc2Z4X3F1b3J1bS53YXYnLFxuICAgICAgc3Rvcm06ICdhc3NldHMvYXVkaW8vc2Z4X3N0b3JtLndhdicsXG4gICAgICBwb2xhcml6ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcG9sYXJpemUud2F2JyxcbiAgICAgIGxhbmRpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2xhbmRpbmcud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgc3BsaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGl0LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogJ2J1enonIHwgJ2xvY2snIHwgJ2Jvb3N0JyB8ICdxdW9ydW0nIHwgJ3N0b3JtJyB8ICdwb2xhcml6ZScgfCAnbGFuZGluZycgfCAnY2xpY2snIHwgJ3NwbGl0Jywgdm9sdW1lID0gMC43NSwgaml0dGVyID0gMC4wNik6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFNUExJRllfQk9PU1RfRFVSQVRJT04sXG4gIEFNUExJRllfQ09PTERPV04sXG4gIENPTE9SUyxcbiAgUE9MQVJJWkVfQ09PTERPV04sXG4gIFBPTEFSSVpFX0RVUkFUSU9OLFxuICBST1VORFMsXG4gIGNvbXB1dGVRdWFsaXR5LFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBDYXZpdHlTaXRlLCBIdWRTbmFwc2hvdCwgUGxheVBoYXNlLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgU2NvdXRBZ2VudCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjYXZpdHlJZDogbnVtYmVyO1xuICBpc1JpdmFsOiBib29sZWFuO1xuICBkYW5jZVBoYXNlOiBudW1iZXI7XG4gIGxvb3BTaWRlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGhvbWVPZmZzZXRYOiBudW1iZXI7XG4gIGhvbWVPZmZzZXRZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXb3JrZXJGbHllciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjYXZpdHlJZDogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIG91dGJvdW5kLCAxLi4yIGluYm91bmRcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYXJjT2Zmc2V0OiBudW1iZXI7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIENhdml0eVZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaG9sbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBxdW9ydW1UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFB1bHNlV2F2ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUmFkYXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBldmVudHNCdXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG5cbiAgLy8gU2NyZWVuICYgcm91bmQgc3RhdGVcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgcGhhc2U6IFBsYXlQaGFzZSA9ICd2b3RpbmcnO1xuICBwdWJsaWMgcm91bmRJbmRleCA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBiZXN0U2NvcmUgPSAwO1xuICBwdWJsaWMgZHVza1JlbWFpbmluZyA9IDk1O1xuICBwdWJsaWMgc3dhcm1Db2hlc2lvbiA9IDEwMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIFJhZGFyIGdlb21ldHJ5ICh1cGRhdGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSBjeCA9IDY0MDtcbiAgcHJpdmF0ZSBjeSA9IDM2MDtcbiAgcHJpdmF0ZSByYWRhclJhZGl1cyA9IDI1MDtcblxuICAvLyBTdW4sIHN0b3JtICYgcG9sYXJpemF0aW9uXG4gIHByaXZhdGUgc3VuQW5nbGUgPSAtTWF0aC5QSSAqIDAuMzU7XG4gIHByaXZhdGUgc29sYXJEcmlmdFBoYXNlID0gMDtcbiAgcHJpdmF0ZSBzdG9ybVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0b3JtUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSBwb2xhcml6ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwb2xhcml6ZUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBhbXBsaWZ5Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNwbGl0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc3BsaXRBbGVydFBsYXllZCA9IGZhbHNlO1xuXG4gIC8vIERlY29kZXIgcmV0aWNsZVxuICBwcml2YXRlIHJldGljbGVBbmdsZSA9IDAuNDtcbiAgcHJpdmF0ZSByZXRpY2xlUmFkaXVzTm9ybSA9IDAuNTU7XG4gIHByaXZhdGUgcG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZFggPSA2NDA7XG4gIHByaXZhdGUgcG9pbnRlcldvcmxkWSA9IDM2MDtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIGNhdml0aWVzOiBDYXZpdHlTaXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXZpdHlWaXN1YWxzOiBNYXA8bnVtYmVyLCBDYXZpdHlWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHNjb3V0czogU2NvdXRBZ2VudFtdID0gW107XG4gIHByaXZhdGUgd29ya2VyczogV29ya2VyRmx5ZXJbXSA9IFtdO1xuICBwcml2YXRlIHdhdmVzOiBQdWxzZVdhdmVbXSA9IFtdO1xuICBwcml2YXRlIHdpbmRTdHJlYWtzOiBXaW5kU3RyZWFrW10gPSBbXTtcblxuICAvLyBRdWVlbiAmIGxhbmRpbmcgc3RhdGVcbiAgcHJpdmF0ZSB3aW5uaW5nQ2F2aXR5SWQgPSAtMTtcbiAgcHJpdmF0ZSBxdWVlblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBxdWVlblggPSA2NDA7XG4gIHByaXZhdGUgcXVlZW5ZID0gMzYwO1xuICBwcml2YXRlIHF1ZWVuVnggPSAwO1xuICBwcml2YXRlIHF1ZWVuVnkgPSAwO1xuICBwcml2YXRlIGVzY29ydEJlZXM6IEFycmF5PHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IG94OiBudW1iZXI7IG95OiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kQW5nbGUgPSAwO1xuXG4gIC8vIERpc3BsYXkgbGF5ZXJzXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgdmlnbmV0dGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmFkYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmVjdG9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3VuU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpbmdMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSByZXRpY2xlUmVhZG91dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIElucHV0IGtleXNcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5Vz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5Uz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RD86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVA/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIC8vIEhVRCB0aHJvdHRsZVxuICBwcml2YXRlIGh1ZEVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgYnV6elNmeEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1JhZGFyU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kQXVkaW8oYXVkaW86IEdhbWVBdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBzZXRCZXN0U2NvcmUoYmVzdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgYmVzdCk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfaG9uZXljb21iJywgJ2Fzc2V0cy9iZ19ob25leWNvbWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWVfc2NvdXQnLCAnYXNzZXRzL2JlZV9zY291dC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlZV9yaXZhbCcsICdhc3NldHMvYmVlX3JpdmFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVlX3F1ZWVuJywgJ2Fzc2V0cy9iZWVfcXVlZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXZpdHlfaG9sbG93JywgJ2Fzc2V0cy9jYXZpdHlfaG9sbG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VuX2VtYmxlbScsICdhc3NldHMvc3VuX2VtYmxlbS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBzaW5nbGV0b24gc2NlbmUgc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuY2F2aXR5VmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuc2NvdXRzID0gW107XG4gICAgdGhpcy53b3JrZXJzID0gW107XG4gICAgdGhpcy53YXZlcyA9IFtdO1xuICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICB0aGlzLmVzY29ydEJlZXMgPSBbXTtcbiAgICB0aGlzLnJpbmdMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnJldGljbGVBbmdsZSA9IDAuNDtcbiAgICB0aGlzLnJldGljbGVSYWRpdXNOb3JtID0gMC41NTtcbiAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIFRpbGVhYmxlIGhvbmV5Y29tYiBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdiZ19ob25leWNvbWInKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGludCgweDdhNWMzNik7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKDAuMzIsIDAuMzIpO1xuXG4gICAgLy8gMi4gTGF5ZXJlZCBHcmFwaGljc1xuICAgIHRoaXMudmlnbmV0dGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmFkYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudmVjdG9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDMuIERpc3RhbmNlIHJpbmcgbGFiZWxzICgyMDBtLCA0MDBtLCA2MDBtLCA4MDBtKVxuICAgIGNvbnN0IGRpc3RhbmNlcyA9IFsnMjAwbScsICc0MDBtJywgJzYwMG0nLCAnODAwbSddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGlzdGFuY2VzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGRpc3RhbmNlc1tpXSwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNjOWE3NjknLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDEpLnNldEFscGhhKDAuNzUpO1xuICAgICAgdGhpcy5yaW5nTGFiZWxzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBTdW4gZW1ibGVtIG9uIHBlcmltZXRlclxuICAgIHRoaXMuc3VuU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1bl9lbWJsZW0nKS5zZXRTY2FsZSgwLjI0KS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyA1LiBRdWVlbiBiZWUgKGhpZGRlbiB1bnRpbCBsYW5kaW5nIHBoYXNlKVxuICAgIHRoaXMucXVlZW5TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmVlX3F1ZWVuJykuc2V0U2NhbGUoMC4yMikuc2V0RGVwdGgoMjUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gRXNjb3J0IGJlZXMgZm9yIGxhbmRpbmcgcGhhc2VcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTYpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gMjAgKyAoaSAlIDMpICogMTQ7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZWVfc2NvdXQnKS5zZXRTY2FsZSgwLjEwNSkuc2V0RGVwdGgoMjQpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5lc2NvcnRCZWVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBveDogTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIG95OiBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBPdmVybGF5IGdyYXBoaWNzIChyZXRpY2xlLCB3YXZlcywgd2luZCwgc3Rvcm0gY2xvdWRzKVxuICAgIHRoaXMub3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gNy4gUmV0aWNsZSB0ZWxlbWV0cnkgcmVhZG91dFxuICAgIHRoaXMucmV0aWNsZVJlYWRvdXQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZlMDdkJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDBmMGFjYycsXG4gICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgzNSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA4LiBJbnB1dCBiaW5kaW5nc1xuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gOS4gTGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy51cGRhdGVMYXlvdXQodywgaCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICAvLyAxMC4gU2V0dXAgYW5pbWF0ZWQgdGl0bGUtc2NyZWVuIHByZXZpZXcgcm91bmRcbiAgICB0aGlzLnNldHVwUm91bmQoMCwgdHJ1ZSk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3JlYWR5Jyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN4ID0gdyAqIDAuNTtcbiAgICAvLyBMZWF2ZSBjbGVhbiBzYWZlIG1hcmdpbnMgZm9yIHRvcCBIVUQgKyBiYW5uZXIgYW5kIGJvdHRvbSBhY3Rpb24gZG9ja1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDUwID8gOTAgOiAxMTI7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGggPCA0NTAgPyA0OCA6IDY4O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSA0MCk7XG4gICAgdGhpcy5jeSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU7XG4gICAgdGhpcy5yYWRhclJhZGl1cyA9IE1hdGgubWF4KDEwNSwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NSk7XG5cbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IHN0YXRpYyBkYXJrIG9ic2lkaWFuIHZpZ25ldHRlIGFyb3VuZCByYWRhclxuICAgIGlmICh0aGlzLnZpZ25ldHRlR2Z4KSB7XG4gICAgICB0aGlzLnZpZ25ldHRlR2Z4LmNsZWFyKCk7XG4gICAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxTdHlsZSgweDBkMDkwNSwgMC41Mik7XG4gICAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgdGhpcy52aWduZXR0ZUdmeC5maWxsU3R5bGUoMHgxYTEyMDksIDAuNDUpO1xuICAgICAgdGhpcy52aWduZXR0ZUdmeC5maWxsQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIHRoaXMucmFkYXJSYWRpdXMgKiAxLjA0KTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBkaXN0YW5jZSByaW5nIGxhYmVsc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yaW5nTGFiZWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yYWRhclJhZGl1cyAqICgoaSArIDEpIC8gNCk7XG4gICAgICB0aGlzLnJpbmdMYWJlbHNbaV0uc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5jeSAtIHIgLSAzKTtcbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIGNhdml0aWVzXG4gICAgdGhpcy5zeW5jQ2F2aXR5UG9zaXRpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlXID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgICAgdGhpcy5rZXlBID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgICAgdGhpcy5rZXlTID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpO1xuICAgICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgICAgdGhpcy5rZXlTcGFjZSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSk7XG4gICAgICB0aGlzLmtleVAgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUCk7XG5cbiAgICAgIHRoaXMua2V5UC5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJpZ2dlclBvbGFyaXplKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5U3BhY2Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICd2b3RpbmcnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVQcmltYXJ5UmFkYXJBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRZID0gcG9pbnRlci55O1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd2b3RpbmcnKSB7XG4gICAgICAgIHRoaXMudXBkYXRlUmV0aWNsZUZyb21Qb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRZID0gcG9pbnRlci55O1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3ZvdGluZycpIHtcbiAgICAgICAgdGhpcy51cGRhdGVSZXRpY2xlRnJvbVBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5oYW5kbGVQcmltYXJ5UmFkYXJBY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmV0aWNsZUZyb21Qb2ludChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSBweCAtIHRoaXMuY3g7XG4gICAgY29uc3QgZHkgPSBweSAtIHRoaXMuY3k7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICB0aGlzLnJldGljbGVBbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICB0aGlzLnJldGljbGVSYWRpdXNOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoZGlzdCAvIHRoaXMucmFkYXJSYWRpdXMsIDAuMjIsIDAuOTYpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpbykgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBSb3VuZCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0Um91bmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSBNYXRoLm1pbih0aGlzLnJvdW5kSW5kZXggKyAxLCBST1VORFMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBSb3VuZCh0aGlzLnJvdW5kSW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUG9sYXJpemUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3ZvdGluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5wb2xhcml6ZUNvb2xkb3duID4gMCB8fCB0aGlzLnBvbGFyaXplVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGFyaXplVGltZXIgPSBQT0xBUklaRV9EVVJBVElPTjtcbiAgICB0aGlzLnBvbGFyaXplQ29vbGRvd24gPSBQT0xBUklaRV9DT09MRE9XTjtcbiAgICB0aGlzLndhdmVzLnB1c2goe1xuICAgICAgeDogdGhpcy5jeCxcbiAgICAgIHk6IHRoaXMuY3ksXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiB0aGlzLnJhZGFyUmFkaXVzICogMS4wNSxcbiAgICAgIGNvbG9yOiBDT0xPUlMuY3lhbixcbiAgICAgIGFscGhhOiAwLjksXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8ucGxheSgncG9sYXJpemUnLCAwLjgpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlU2ltKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZVNpbSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUm91bmRFbnRpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmNhdml0eVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNhdml0eVZpc3VhbHMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY291dHMpIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLnNjb3V0cyA9IFtdO1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndvcmtlcnMpIHcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLndvcmtlcnMgPSBbXTtcbiAgICB0aGlzLndhdmVzID0gW107XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIHRoaXMucXVlZW5TcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZXNjb3J0QmVlcykgZS5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwUm91bmQoaW5kZXg6IG51bWJlciwgaXNQcmV2aWV3OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclJvdW5kRW50aXRpZXMoKTtcblxuICAgIGNvbnN0IGNmZyA9IFJPVU5EU1tpbmRleF0gPz8gUk9VTkRTWzBdO1xuICAgIHRoaXMucGhhc2UgPSAndm90aW5nJztcbiAgICB0aGlzLmR1c2tSZW1haW5pbmcgPSBjZmcuZHVza1NlY29uZHM7XG4gICAgdGhpcy5zd2FybUNvaGVzaW9uID0gMTAwO1xuICAgIHRoaXMuc3VuQW5nbGUgPSAtTWF0aC5QSSAqIDAuMzUgKyBpbmRleCAqIDAuODtcbiAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdG9ybVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zdG9ybVRpbWVyID0gY2ZnLnN0b3JtSW50ZXJ2YWwgKiAwLjY1O1xuICAgIHRoaXMucG9sYXJpemVUaW1lciA9IDA7XG4gICAgdGhpcy5wb2xhcml6ZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLmFtcGxpZnlDb29sZG93biA9IDA7XG4gICAgdGhpcy5zcGxpdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3BsaXRBbGVydFBsYXllZCA9IGZhbHNlO1xuICAgIHRoaXMud2lubmluZ0Nhdml0eUlkID0gLTE7XG5cbiAgICAvLyBCdWlsZCBjYW5kaWRhdGUgY2F2aXRpZXNcbiAgICB0aGlzLmNhdml0aWVzID0gY2ZnLmNhdml0aWVzLm1hcCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBxID0gY29tcHV0ZVF1YWxpdHkoYy52b2x1bWVMLCBjLmRyeW5lc3NQY3QpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaWQ6IGlkeCxcbiAgICAgICAgbmFtZTogYy5uYW1lLFxuICAgICAgICByZWxhdGl2ZUFuZ2xlOiBQaGFzZXIuTWF0aC5EZWdUb1JhZChjLnJlbGF0aXZlQW5nbGVEZWcpLFxuICAgICAgICBkaXN0YW5jZU5vcm06IGMuZGlzdGFuY2VOb3JtLFxuICAgICAgICBkaXN0YW5jZU1ldGVyczogTWF0aC5yb3VuZChjLmRpc3RhbmNlTm9ybSAqIDgwMCksXG4gICAgICAgIHZvbHVtZUw6IGMudm9sdW1lTCxcbiAgICAgICAgZHJ5bmVzc1BjdDogYy5kcnluZXNzUGN0LFxuICAgICAgICBxdWFsaXR5U2NvcmU6IHEuc2NvcmUsXG4gICAgICAgIGdyYWRlOiBxLmdyYWRlLFxuICAgICAgICBkaXNjb3ZlcmVkOiBpc1ByZXZpZXcgPyBpZHggPT09IDAgOiBmYWxzZSxcbiAgICAgICAgZGVjb2RlUHJvZ3Jlc3M6IDAsXG4gICAgICAgIHF1b3J1bTogaXNQcmV2aWV3ID8gKGlkeCA9PT0gMCA/IDMyIDogMTIpIDogKGMuaXNSaXZhbEZhdm9yZWQgPyAxNCA6IDYpLFxuICAgICAgICBib29zdFRpbWVyOiAwLFxuICAgICAgICBpc1JpdmFsRmF2b3JlZDogYy5pc1JpdmFsRmF2b3JlZCxcbiAgICAgICAgd29ybGRYOiB0aGlzLmN4LFxuICAgICAgICB3b3JsZFk6IHRoaXMuY3ksXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgLy8gQ3JlYXRlIHZpc3VhbCBjb250YWluZXJzIGZvciBlYWNoIGNhdml0eVxuICAgIGZvciAoY29uc3QgY2F2IG9mIHRoaXMuY2F2aXRpZXMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLmN4LCB0aGlzLmN5KS5zZXREZXB0aCgxOCkuc2V0VmlzaWJsZShjYXYuZGlzY292ZXJlZCk7XG4gICAgICBjb25zdCBob2xsb3cgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2F2aXR5X2hvbGxvdycpLnNldFNjYWxlKDAuMjEpO1xuICAgICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBncmFkZUNvbG9yID0gY2F2LmdyYWRlID09PSAnT1BUSU1BTCcgPyAnIzRhZGU4MCcgOiBjYXYuZ3JhZGUgPT09ICdGQUlSJyA/ICcjZmZlMDdkJyA6ICcjZjg3MTcxJztcblxuICAgICAgY29uc3QgbmFtZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDMwLCBgJHtjYXYubmFtZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogZ3JhZGVDb2xvcixcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgICBjb25zdCBzdGF0c1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDQ0LCBgJHtjYXYudm9sdW1lTH1MIFx1MDBCNyAke2Nhdi5kcnluZXNzUGN0fSUgRHJ5YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmM2UyYmMnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAgIGNvbnN0IHF1b3J1bVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIC0zNCwgYCR7TWF0aC5yb3VuZChjYXYucXVvcnVtKX0lYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDdkJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDEpO1xuXG4gICAgICBiYWRnZUJnLmZpbGxTdHlsZSgweDE0MGYwYSwgMC44OCk7XG4gICAgICBiYWRnZUJnLmxpbmVTdHlsZSgxLCBjYXYuZ3JhZGUgPT09ICdPUFRJTUFMJyA/IENPTE9SUy5lbWVyYWxkIDogY2F2LmdyYWRlID09PSAnRkFJUicgPyBDT0xPUlMuZ29sZCA6IENPTE9SUy5jcmltc29uLCAwLjg1KTtcbiAgICAgIGJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC01NCwgMjcsIDEwOCwgMzQsIDYpO1xuICAgICAgYmFkZ2VCZy5zdHJva2VSb3VuZGVkUmVjdCgtNTQsIDI3LCAxMDgsIDM0LCA2KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbaG9sbG93LCBiYWRnZUJnLCBuYW1lVGV4dCwgc3RhdHNUZXh0LCBxdW9ydW1UZXh0XSk7XG4gICAgICB0aGlzLmNhdml0eVZpc3VhbHMuc2V0KGNhdi5pZCwgeyBjb250YWluZXIsIGhvbGxvdywgYmFkZ2VCZywgbmFtZVRleHQsIHN0YXRzVGV4dCwgcXVvcnVtVGV4dCB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biB3YWdnbGUtZGFuY2luZyBzY291dCBiZWVzIGluIHRoZSBjZW50cmFsIGRhbmNlIGZsb29yXG4gICAgY29uc3QgdG90YWxTY291dHMgPSAxNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsU2NvdXRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGNhdiA9IHRoaXMuY2F2aXRpZXNbaSAlIHRoaXMuY2F2aXRpZXMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IGlzUml2YWwgPSBjYXYuaXNSaXZhbEZhdm9yZWQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLmN4LCB0aGlzLmN5LCBpc1JpdmFsID8gJ2JlZV9yaXZhbCcgOiAnYmVlX3Njb3V0JylcbiAgICAgICAgLnNldFNjYWxlKGlzUml2YWwgPyAwLjEyNSA6IDAuMTE4KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuICAgICAgY29uc3QgcmluZ0FuZyA9IChpIC8gdG90YWxTY291dHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByaW5nUiA9IDE0ICsgKGkgJSAzKSAqIDEwO1xuICAgICAgdGhpcy5zY291dHMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgY2F2aXR5SWQ6IGNhdi5pZCxcbiAgICAgICAgaXNSaXZhbCxcbiAgICAgICAgZGFuY2VQaGFzZTogKGkgKiAwLjI3KSAlIDEsXG4gICAgICAgIGxvb3BTaWRlOiBpICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgc3BlZWQ6IGlzUml2YWwgPyAwLjYyIDogKDAuNTIgLSBjYXYuZGlzdGFuY2VOb3JtICogMC4xOCksXG4gICAgICAgIGhvbWVPZmZzZXRYOiBNYXRoLmNvcyhyaW5nQW5nKSAqIHJpbmdSLFxuICAgICAgICBob21lT2Zmc2V0WTogTWF0aC5zaW4ocmluZ0FuZykgKiByaW5nUixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHdvcmtlciBmbHllcnMgdGhhdCBjb21tdXRlIGJldHdlZW4gY2VudHJhbCBzd2FybSBhbmQgY2F2aXRpZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGNhdiA9IHRoaXMuY2F2aXRpZXNbaSAlIHRoaXMuY2F2aXRpZXMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMuY3gsIHRoaXMuY3ksIGNhdi5pc1JpdmFsRmF2b3JlZCA/ICdiZWVfcml2YWwnIDogJ2JlZV9zY291dCcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjA4NSlcbiAgICAgICAgLnNldERlcHRoKDE2KVxuICAgICAgICAuc2V0QWxwaGEoMC44NSk7XG4gICAgICB0aGlzLndvcmtlcnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgY2F2aXR5SWQ6IGNhdi5pZCxcbiAgICAgICAgcHJvZ3Jlc3M6IChpICogMC4zNykgJSAyLFxuICAgICAgICBzcGVlZDogMC40NSArIChpICUgNCkgKiAwLjA4LFxuICAgICAgICBhcmNPZmZzZXQ6IChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAoMTQgKyAoaSAlIDMpICogMTApLFxuICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNDYXZpdHlQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RHJpZnRBbmdsZU9mZnNldCgpOiBudW1iZXIge1xuICAgIGlmICghdGhpcy5zdG9ybUFjdGl2ZSB8fCB0aGlzLnBvbGFyaXplVGltZXIgPiAwKSByZXR1cm4gMDtcbiAgICByZXR1cm4gTWF0aC5zaW4odGhpcy5zb2xhckRyaWZ0UGhhc2UgKiAyLjEpICogMC4yMiArIE1hdGguY29zKHRoaXMuc29sYXJEcmlmdFBoYXNlICogMy43KSAqIDAuMTE7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYXZpdHlQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjYXYgb2YgdGhpcy5jYXZpdGllcykge1xuICAgICAgY29uc3QgYW5nID0gdGhpcy5zdW5BbmdsZSArIGNhdi5yZWxhdGl2ZUFuZ2xlO1xuICAgICAgY29uc3QgciA9IGNhdi5kaXN0YW5jZU5vcm0gKiB0aGlzLnJhZGFyUmFkaXVzO1xuICAgICAgY2F2LndvcmxkWCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhhbmcpICogcjtcbiAgICAgIGNhdi53b3JsZFkgPSB0aGlzLmN5ICsgTWF0aC5zaW4oYW5nKSAqIHI7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNhdml0eVZpc3VhbHMuZ2V0KGNhdi5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24oY2F2LndvcmxkWCwgY2F2LndvcmxkWSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQcmltYXJ5UmFkYXJBY3Rpb24oKTogdm9pZCB7XG4gICAgY29uc3QgcnggPSB0aGlzLmN4ICsgTWF0aC5jb3ModGhpcy5yZXRpY2xlQW5nbGUpICogKHRoaXMucmV0aWNsZVJhZGl1c05vcm0gKiB0aGlzLnJhZGFyUmFkaXVzKTtcbiAgICBjb25zdCByeSA9IHRoaXMuY3kgKyBNYXRoLnNpbih0aGlzLnJldGljbGVBbmdsZSkgKiAodGhpcy5yZXRpY2xlUmFkaXVzTm9ybSAqIHRoaXMucmFkYXJSYWRpdXMpO1xuXG4gICAgLy8gMS4gQ2hlY2sgaWYgY2xpY2tpbmcvYWN0aXZhdGluZyBuZWFyIGEgZGlzY292ZXJlZCBjYXZpdHkgdG8gQU1QTElGWSBpdFxuICAgIGxldCBjbG9zZXN0RGlzY292ZXJlZDogQ2F2aXR5U2l0ZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBjbG9zZXN0RGlzY0Rpc3QgPSA1NDtcbiAgICBmb3IgKGNvbnN0IGNhdiBvZiB0aGlzLmNhdml0aWVzKSB7XG4gICAgICBpZiAoIWNhdi5kaXNjb3ZlcmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHJ4IC0gY2F2LndvcmxkWCwgcnkgLSBjYXYud29ybGRZKTtcbiAgICAgIGlmIChkIDwgY2xvc2VzdERpc2NEaXN0KSB7XG4gICAgICAgIGNsb3Nlc3REaXNjRGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3REaXNjb3ZlcmVkID0gY2F2O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbG9zZXN0RGlzY292ZXJlZCkge1xuICAgICAgaWYgKHRoaXMuYW1wbGlmeUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5hbXBsaWZ5Q2F2aXR5KGNsb3Nlc3REaXNjb3ZlcmVkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh0aGlzLmF1ZGlvKSB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayBpZiBjbGlja2luZy9hY3RpdmF0aW5nIG5lYXIgYW4gdW5kaXNjb3ZlcmVkIGNhdml0eSB0byBERUNPREUgaXQgaW1tZWRpYXRlbHlcbiAgICBjb25zdCBkcmlmdCA9IHRoaXMuZ2V0RHJpZnRBbmdsZU9mZnNldCgpO1xuICAgIGZvciAoY29uc3QgY2F2IG9mIHRoaXMuY2F2aXRpZXMpIHtcbiAgICAgIGlmIChjYXYuZGlzY292ZXJlZCkgY29udGludWU7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IHRoaXMuc3VuQW5nbGUgKyBjYXYucmVsYXRpdmVBbmdsZSArIGRyaWZ0O1xuICAgICAgY29uc3QgYW5nRGlmZiA9IE1hdGguYWJzKFBoYXNlci5NYXRoLkFuZ2xlLldyYXAodGhpcy5yZXRpY2xlQW5nbGUgLSB0YXJnZXRBbmdsZSkpO1xuICAgICAgY29uc3QgcmFkRGlmZiA9IE1hdGguYWJzKHRoaXMucmV0aWNsZVJhZGl1c05vcm0gLSBjYXYuZGlzdGFuY2VOb3JtKTtcbiAgICAgIGlmIChhbmdEaWZmIDwgMC4yOCAmJiByYWREaWZmIDwgMC4xNikge1xuICAgICAgICB0aGlzLmRpc2NvdmVyQ2F2aXR5KGNhdik7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5hdWRpbykgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuMzUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNjb3ZlckNhdml0eShjYXY6IENhdml0eVNpdGUpOiB2b2lkIHtcbiAgICBpZiAoY2F2LmRpc2NvdmVyZWQpIHJldHVybjtcbiAgICBjYXYuZGlzY292ZXJlZCA9IHRydWU7XG4gICAgY2F2LmRlY29kZVByb2dyZXNzID0gMTtcbiAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICBjb25zdCB2aXMgPSB0aGlzLmNhdml0eVZpc3VhbHMuZ2V0KGNhdi5pZCk7XG4gICAgaWYgKHZpcykge1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRTY2FsZSgwLjQpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMud2F2ZXMucHVzaCh7XG4gICAgICB4OiBjYXYud29ybGRYLFxuICAgICAgeTogY2F2LndvcmxkWSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXM6IDcyLFxuICAgICAgY29sb3I6IGNhdi5ncmFkZSA9PT0gJ09QVElNQUwnID8gQ09MT1JTLmVtZXJhbGQgOiBjYXYuZ3JhZGUgPT09ICdGQUlSJyA/IENPTE9SUy5nb2xkQnJpZ2h0IDogQ09MT1JTLmNyaW1zb24sXG4gICAgICBhbHBoYTogMC45NSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5hdWRpbykgdGhpcy5hdWRpby5wbGF5KCdsb2NrJywgMC44NSk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGFtcGxpZnlDYXZpdHkoY2F2OiBDYXZpdHlTaXRlKTogdm9pZCB7XG4gICAgY2F2LmJvb3N0VGltZXIgPSBBTVBMSUZZX0JPT1NUX0RVUkFUSU9OO1xuICAgIGNhdi5xdW9ydW0gPSBNYXRoLm1pbigxMDAsIGNhdi5xdW9ydW0gKyA4LjUpO1xuICAgIHRoaXMuYW1wbGlmeUNvb2xkb3duID0gQU1QTElGWV9DT09MRE9XTjtcblxuICAgIC8vIERhbXBlbiByaXZhbCBtb21lbnR1bSBzbGlnaHRseVxuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jYXZpdGllcykge1xuICAgICAgaWYgKG90aGVyLmlkICE9PSBjYXYuaWQpIHtcbiAgICAgICAgb3RoZXIucXVvcnVtID0gTWF0aC5tYXgoMCwgb3RoZXIucXVvcnVtIC0gMy41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLndhdmVzLnB1c2goe1xuICAgICAgeDogY2F2LndvcmxkWCxcbiAgICAgIHk6IGNhdi53b3JsZFksXG4gICAgICByYWRpdXM6IDE0LFxuICAgICAgbWF4UmFkaXVzOiA5NixcbiAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZEJyaWdodCxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgIH0pO1xuICAgIHRoaXMud2F2ZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLmN4LFxuICAgICAgeTogdGhpcy5jeSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXM6IDY4LFxuICAgICAgY29sb3I6IENPTE9SUy5nb2xkLFxuICAgICAgYWxwaGE6IDAuNzUsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5hdWRpbykgdGhpcy5hdWRpby5wbGF5KCdib29zdCcsIDAuOCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyTGFuZGluZ1BoYXNlKHdpbm5lcjogQ2F2aXR5U2l0ZSk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnbGFuZGluZyc7XG4gICAgdGhpcy53aW5uaW5nQ2F2aXR5SWQgPSB3aW5uZXIuaWQ7XG4gICAgdGhpcy5zdG9ybUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3BsaXRBY3RpdmUgPSBmYWxzZTtcblxuICAgIC8vIFF1YWxpdHkgYm9udXMgZm9yIGxvY2tpbmcgcXVvcnVtXG4gICAgY29uc3QgcXVhbGl0eUJvbnVzID0gd2lubmVyLmdyYWRlID09PSAnT1BUSU1BTCcgPyA1MDAgOiB3aW5uZXIuZ3JhZGUgPT09ICdGQUlSJyA/IDI0MCA6IDkwO1xuICAgIHRoaXMuc2NvcmUgKz0gcXVhbGl0eUJvbnVzO1xuXG4gICAgLy8gUGxhY2UgUXVlZW4gYXQgY2VudGVyIHN3YXJtXG4gICAgdGhpcy5xdWVlblggPSB0aGlzLmN4O1xuICAgIHRoaXMucXVlZW5ZID0gdGhpcy5jeTtcbiAgICB0aGlzLnF1ZWVuVnggPSAwO1xuICAgIHRoaXMucXVlZW5WeSA9IDA7XG4gICAgdGhpcy5xdWVlblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnF1ZWVuWCwgdGhpcy5xdWVlblkpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBIaWRlIGNlbnRyYWwgc2NvdXRzICYgd29ya2Vycywgc2hvdyBsb3lhbCBlc2NvcnQgY2x1c3RlclxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjb3V0cykgcy5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud29ya2Vycykgdy5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZXNjb3J0QmVlcykge1xuICAgICAgZS5zcHJpdGUuc2V0UG9zaXRpb24odGhpcy5xdWVlblggKyBlLm94LCB0aGlzLnF1ZWVuWSArIGUub3kpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gUGVycGVuZGljdWxhciBjcm9zc3dpbmQgYW5nbGUgcmVsYXRpdmUgdG8gZmxpZ2h0IGNvcnJpZG9yXG4gICAgY29uc3QgZmxpZ2h0QW5nbGUgPSBNYXRoLmF0YW4yKHdpbm5lci53b3JsZFkgLSB0aGlzLmN5LCB3aW5uZXIud29ybGRYIC0gdGhpcy5jeCk7XG4gICAgdGhpcy53aW5kQW5nbGUgPSBmbGlnaHRBbmdsZSArIE1hdGguUEkgKiAwLjU7XG5cbiAgICAvLyBTZWVkIHZpc3VhbCB3aW5kIHN0cmVha3NcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICB0aGlzLndpbmRTdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5yYWRhclJhZGl1cyAqIDIuMixcbiAgICAgICAgeTogdGhpcy5jeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMucmFkYXJSYWRpdXMgKiAyLjIsXG4gICAgICAgIGxlbjogMjggKyBNYXRoLnJhbmRvbSgpICogNDQsXG4gICAgICAgIHNwZWVkOiA5NSArIE1hdGgucmFuZG9tKCkgKiA3NSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMud2F2ZXMucHVzaCh7XG4gICAgICB4OiB3aW5uZXIud29ybGRYLFxuICAgICAgeTogd2lubmVyLndvcmxkWSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXM6IDEyMCxcbiAgICAgIGNvbG9yOiBDT0xPUlMuZW1lcmFsZCxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8ucGxheSgncXVvcnVtJywgMC45KTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVSb3VuZCh3aW5uZXI6IENhdml0eVNpdGUpOiB2b2lkIHtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuZHVza1JlbWFpbmluZyAqIDgpO1xuICAgIGNvbnN0IHNpdGVCb251cyA9IHdpbm5lci5ncmFkZSA9PT0gJ09QVElNQUwnID8gNDAwIDogd2lubmVyLmdyYWRlID09PSAnRkFJUicgPyAxODAgOiA2MDtcbiAgICBjb25zdCByb3VuZEJvbnVzID0gdGltZUJvbnVzICsgc2l0ZUJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gcm91bmRCb251cztcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Jlc3Qtc2NvcmUnLCB0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8ucGxheSgnbGFuZGluZycsIDAuOSk7XG5cbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ID49IFJPVU5EUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncm91bmRjbGVhcic7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0SHVkKHdpbm5lci5ncmFkZSwgcm91bmRCb251cyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJEdXNrR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Jlc3Qtc2NvcmUnLCB0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmF1ZGlvKSB0aGlzLmF1ZGlvLnBsYXkoJ3NwbGl0JywgMC44NSk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIC8qKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcCB1c2FibGUgYnkgYm90aCB1cGRhdGUoKSBhbmQgd2luZG93LmdhbWUuc2ltKHNlY29uZHMpICovXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcbiAgICBjb25zdCBjZmcgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XSA/PyBST1VORFNbMF07XG5cbiAgICAvLyBHZW50bGUgaG9uZXljb21iIGJhY2tncm91bmQgZHJpZnRcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSArPSBkdCAqIDIuNTtcbiAgICB9XG5cbiAgICAvLyBTdW4gYWx3YXlzIGRyaWZ0cyBnZW50bHkgKGV2ZW4gb24gdGl0bGUgcHJldmlldylcbiAgICB0aGlzLnN1bkFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcCh0aGlzLnN1bkFuZ2xlICsgY2ZnLnN1bkRyaWZ0U3BlZWQgKiBkdCk7XG4gICAgdGhpcy5zb2xhckRyaWZ0UGhhc2UgKz0gZHQ7XG4gICAgdGhpcy5zeW5jQ2F2aXR5UG9zaXRpb25zKCk7XG5cbiAgICAvLyBVcGRhdGUgU3VuIGVtYmxlbSBzcHJpdGVcbiAgICBjb25zdCBzdW5SID0gdGhpcy5yYWRhclJhZGl1cyArIDI0O1xuICAgIHRoaXMuc3VuU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5jeCArIE1hdGguY29zKHRoaXMuc3VuQW5nbGUpICogc3VuUixcbiAgICAgIHRoaXMuY3kgKyBNYXRoLnNpbih0aGlzLnN1bkFuZ2xlKSAqIHN1blIsXG4gICAgKTtcbiAgICB0aGlzLnN1blNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMjU7XG5cbiAgICAvLyBVcGRhdGUgcHVsc2Ugd2F2ZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy53YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2F2ZXNbaV07XG4gICAgICB3LnJhZGl1cyArPSBkdCAqIDE1MDtcbiAgICAgIHcuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdy5yYWRpdXMgLyB3Lm1heFJhZGl1cyk7XG4gICAgICBpZiAody5yYWRpdXMgPj0gdy5tYXhSYWRpdXMpIHRoaXMud2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy51cGRhdGVTY291dERhbmNlcyhkdCk7XG4gICAgICB0aGlzLnVwZGF0ZVdvcmtlcnMoZHQpO1xuICAgICAgdGhpcy5yZW5kZXJSYWRhckFuZFZlY3RvcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZW5kZXJSYWRhckFuZFZlY3RvcnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEdXNrIHRpbWVyIHRpY2tzIGRvd24gZHVyaW5nIGFjdGl2ZSBwbGF5XG4gICAgdGhpcy5kdXNrUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5kdXNrUmVtYWluaW5nIC0gZHQpO1xuICAgIGlmICh0aGlzLmR1c2tSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyRHVza0dhbWVPdmVyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUG9sbCBrZXlib2FyZCAmIGhhcmR3YXJlIGdhbWVwYWRcbiAgICB0aGlzLnBvbGxDb250aW51b3VzQ29udHJvbHMoZHQpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd2b3RpbmcnKSB7XG4gICAgICB0aGlzLnN0ZXBWb3RpbmdQaGFzZShkdCwgY2ZnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGVwTGFuZGluZ1BoYXNlKGR0LCBjZmcpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUmFkYXJBbmRWZWN0b3JzKCk7XG5cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4xMikge1xuICAgICAgdGhpcy5odWRFbWl0QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsQ29udGludW91c0NvbnRyb2xzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgbW92ZVggPSAwO1xuICAgIGxldCBtb3ZlWSA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bikgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIG1vdmVYICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duKSBtb3ZlWSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5Uz8uaXNEb3duKSBtb3ZlWSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgZ3AgPSBwYWRzWzBdO1xuICAgIGlmIChncCkge1xuICAgICAgaWYgKE1hdGguYWJzKGdwLmF4ZXNbMF0gfHwgMCkgPiAwLjIpIG1vdmVYICs9IGdwLmF4ZXNbMF07XG4gICAgICBpZiAoTWF0aC5hYnMoZ3AuYXhlc1sxXSB8fCAwKSA+IDAuMikgbW92ZVkgKz0gZ3AuYXhlc1sxXTtcbiAgICAgIGlmIChncC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMucGhhc2UgPT09ICd2b3RpbmcnICYmIHRoaXMuYW1wbGlmeUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQcmltYXJ5UmFkYXJBY3Rpb24oKTtcbiAgICAgIH1cbiAgICAgIGlmIChncC5idXR0b25zWzFdPy5wcmVzc2VkICYmIHRoaXMucGhhc2UgPT09ICd2b3RpbmcnKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclBvbGFyaXplKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKE1hdGguaHlwb3QobW92ZVgsIG1vdmVZKSA+IDAuMDUpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndm90aW5nJykge1xuICAgICAgICB0aGlzLnJldGljbGVBbmdsZSA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAodGhpcy5yZXRpY2xlQW5nbGUgKyBtb3ZlWCAqIDIuMSAqIGR0KTtcbiAgICAgICAgdGhpcy5yZXRpY2xlUmFkaXVzTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucmV0aWNsZVJhZGl1c05vcm0gLSBtb3ZlWSAqIDAuNjUgKiBkdCwgMC4yMiwgMC45NSk7XG4gICAgICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3RlZXIgUXVlZW4gZGlyZWN0bHkgd2l0aCBrZXlib2FyZC9nYW1lcGFkXG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QobW92ZVgsIG1vdmVZKTtcbiAgICAgICAgdGhpcy5xdWVlblZ4ICs9IChtb3ZlWCAvIGxlbikgKiA0MjAgKiBkdDtcbiAgICAgICAgdGhpcy5xdWVlblZ5ICs9IChtb3ZlWSAvIGxlbikgKiA0MjAgKiBkdDtcbiAgICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwVm90aW5nUGhhc2UoZHQ6IG51bWJlciwgY2ZnOiB0eXBlb2YgUk9VTkRTWzBdKTogdm9pZCB7XG4gICAgLy8gQ29vbGRvd25zXG4gICAgaWYgKHRoaXMuYW1wbGlmeUNvb2xkb3duID4gMCkgdGhpcy5hbXBsaWZ5Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmFtcGxpZnlDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5wb2xhcml6ZVRpbWVyID4gMCkgdGhpcy5wb2xhcml6ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5wb2xhcml6ZVRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnBvbGFyaXplQ29vbGRvd24gPiAwKSB0aGlzLnBvbGFyaXplQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnBvbGFyaXplQ29vbGRvd24gLSBkdCk7XG5cbiAgICAvLyBTdG9ybSAmIHNvbGFyIGRyaWZ0IHNjaGVkdWxlclxuICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3JtUmVtYWluaW5nIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3Rvcm1SZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3Rvcm1UaW1lciA9IGNmZy5zdG9ybUludGVydmFsO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0b3JtVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdG9ybVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdG9ybUFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuc3Rvcm1SZW1haW5pbmcgPSBjZmcuc3Rvcm1EdXJhdGlvbjtcbiAgICAgICAgaWYgKHRoaXMuYXVkaW8pIHRoaXMuYXVkaW8ucGxheSgnc3Rvcm0nLCAwLjcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHJldGljbGUgaG92ZXItbG9jayBvbnRvIHVuZGlzY292ZXJlZCBjYXZpdGllc1xuICAgIGNvbnN0IGRyaWZ0ID0gdGhpcy5nZXREcmlmdEFuZ2xlT2Zmc2V0KCk7XG4gICAgbGV0IGhvdmVyaW5nVW5kaXNjb3ZlcmVkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBjYXYgb2YgdGhpcy5jYXZpdGllcykge1xuICAgICAgaWYgKGNhdi5kaXNjb3ZlcmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gdGhpcy5zdW5BbmdsZSArIGNhdi5yZWxhdGl2ZUFuZ2xlICsgZHJpZnQ7XG4gICAgICBjb25zdCBhbmdEaWZmID0gTWF0aC5hYnMoUGhhc2VyLk1hdGguQW5nbGUuV3JhcCh0aGlzLnJldGljbGVBbmdsZSAtIHRhcmdldEFuZ2xlKSk7XG4gICAgICBjb25zdCByYWREaWZmID0gTWF0aC5hYnModGhpcy5yZXRpY2xlUmFkaXVzTm9ybSAtIGNhdi5kaXN0YW5jZU5vcm0pO1xuICAgICAgaWYgKGFuZ0RpZmYgPCAwLjI0ICYmIHJhZERpZmYgPCAwLjE0KSB7XG4gICAgICAgIGhvdmVyaW5nVW5kaXNjb3ZlcmVkID0gdHJ1ZTtcbiAgICAgICAgY2F2LmRlY29kZVByb2dyZXNzID0gTWF0aC5taW4oMSwgY2F2LmRlY29kZVByb2dyZXNzICsgZHQgKiAyLjYpO1xuICAgICAgICBpZiAoY2F2LmRlY29kZVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLmRpc2NvdmVyQ2F2aXR5KGNhdik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhdi5kZWNvZGVQcm9ncmVzcyA9IE1hdGgubWF4KDAsIGNhdi5kZWNvZGVQcm9ncmVzcyAtIGR0ICogMS40KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaG92ZXJpbmdVbmRpc2NvdmVyZWQpIHtcbiAgICAgIHRoaXMuYnV6elNmeEFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMuYnV6elNmeEFjY3VtID49IDAuMzQpIHtcbiAgICAgICAgdGhpcy5idXp6U2Z4QWNjdW0gPSAwO1xuICAgICAgICBpZiAodGhpcy5hdWRpbykgdGhpcy5hdWRpby5wbGF5KCdidXp6JywgMC4zOCwgMC4wOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUXVvcnVtIHBvc2l0aXZlLWZlZWRiYWNrIHZvdGluZyBzaW11bGF0aW9uXG4gICAgY29uc3QgZHJpZnRQZW5hbHR5ID0gKHRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5wb2xhcml6ZVRpbWVyIDw9IDApID8gMC40NSA6IDEuMDtcbiAgICBjb25zdCBhbnlCb29zdGVkID0gdGhpcy5jYXZpdGllcy5zb21lKGMgPT4gYy5ib29zdFRpbWVyID4gMCk7XG4gICAgbGV0IHdpbm5lcjogQ2F2aXR5U2l0ZSB8IG51bGwgPSBudWxsO1xuXG4gICAgZm9yIChjb25zdCBjYXYgb2YgdGhpcy5jYXZpdGllcykge1xuICAgICAgaWYgKGNhdi5ib29zdFRpbWVyID4gMCkgY2F2LmJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCBjYXYuYm9vc3RUaW1lciAtIGR0KTtcblxuICAgICAgbGV0IHJhdGUgPSAwO1xuICAgICAgaWYgKGNhdi5kaXNjb3ZlcmVkKSB7XG4gICAgICAgIC8vIE5hdHVyYWwgcG9zaXRpdmUgZmVlZGJhY2sgYmFzZWQgb24gaW50cmluc2ljIHF1YWxpdHlcbiAgICAgICAgY29uc3QgcXVhbGl0eUZhY3RvciA9IChjYXYucXVhbGl0eVNjb3JlIC8gMTAwKSAqIDMuMTtcbiAgICAgICAgY29uc3QgZmVlZGJhY2sgPSAoY2F2LnF1b3J1bSAvIDEwMCkgKiAyLjQ7XG4gICAgICAgIHJhdGUgKz0gKHF1YWxpdHlGYWN0b3IgKyBmZWVkYmFjaykgKiBkcmlmdFBlbmFsdHk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBVbmRpc2NvdmVyZWQgc2l0ZXMgcmVjcnVpdCBzbG93bHlcbiAgICAgICAgcmF0ZSArPSAwLjM1O1xuICAgICAgfVxuXG4gICAgICAvLyBSaXZhbCBzY291dCB0ZWFtcyBhZ2dyZXNzaXZlbHkgcGVyZm9ybSBoaWdoLWludGVuc2l0eSBkYW5jZXMgdG8gc3RlYWwgdm90ZXNcbiAgICAgIGlmIChjYXYuaXNSaXZhbEZhdm9yZWQpIHtcbiAgICAgICAgY29uc3Qgcml2YWxTdXBwcmVzc2lvbiA9IGFueUJvb3N0ZWQgJiYgY2F2LmJvb3N0VGltZXIgPD0gMCA/IDAuNDIgOiAxLjA7XG4gICAgICAgIHJhdGUgKz0gY2ZnLnJpdmFsSW50ZW5zaXR5ICogMy4xICogcml2YWxTdXBwcmVzc2lvbjtcbiAgICAgIH1cblxuICAgICAgLy8gUGxheWVyIFNpZ25hbCBBbXBsaWZ5IGJvb3N0XG4gICAgICBpZiAoY2F2LmJvb3N0VGltZXIgPiAwKSB7XG4gICAgICAgIHJhdGUgKz0gNy44ICogZHJpZnRQZW5hbHR5O1xuICAgICAgfVxuXG4gICAgICAvLyBDb25zZW5zdXMgYnJlYWtkb3duIHNsb3dzIGJvdGggY29tcGV0aW5nIGxlYWRlcnMgc2xpZ2h0bHlcbiAgICAgIGlmICh0aGlzLnNwbGl0QWN0aXZlKSB7XG4gICAgICAgIHJhdGUgKj0gMC43MjtcbiAgICAgIH1cblxuICAgICAgY2F2LnF1b3J1bSA9IFBoYXNlci5NYXRoLkNsYW1wKGNhdi5xdW9ydW0gKyByYXRlICogZHQsIDAsIDEwMCk7XG5cbiAgICAgIC8vIFVwZGF0ZSBsYWJlbCB0ZXh0XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNhdml0eVZpc3VhbHMuZ2V0KGNhdi5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIHZpcy5xdW9ydW1UZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZChjYXYucXVvcnVtKX0lYCk7XG4gICAgICAgIHZpcy5xdW9ydW1UZXh0LnNldENvbG9yKGNhdi5ib29zdFRpbWVyID4gMCA/ICcjNGFkZTgwJyA6ICcjZmZlMDdkJyk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjYXYucXVvcnVtID49IDEwMCAmJiAhd2lubmVyKSB7XG4gICAgICAgIHdpbm5lciA9IGNhdjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEZXRlY3QgQ29uc2Vuc3VzIEJyZWFrZG93biAoU3dhcm0gU3BsaXQpXG4gICAgY29uc3Qgc29ydGVkID0gWy4uLnRoaXMuY2F2aXRpZXNdLnNvcnQoKGEsIGIpID0+IGIucXVvcnVtIC0gYS5xdW9ydW0pO1xuICAgIGNvbnN0IGlzU3BsaXR0aW5nID0gc29ydGVkLmxlbmd0aCA+PSAyICYmIHNvcnRlZFswXS5xdW9ydW0gPj0gNDIgJiYgc29ydGVkWzFdLnF1b3J1bSA+PSAzNiAmJiAoc29ydGVkWzBdLnF1b3J1bSAtIHNvcnRlZFsxXS5xdW9ydW0pIDwgMTY7XG4gICAgaWYgKGlzU3BsaXR0aW5nICYmICF0aGlzLnNwbGl0QWN0aXZlKSB7XG4gICAgICB0aGlzLnNwbGl0QWN0aXZlID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5zcGxpdEFsZXJ0UGxheWVkKSB7XG4gICAgICAgIHRoaXMuc3BsaXRBbGVydFBsYXllZCA9IHRydWU7XG4gICAgICAgIGlmICh0aGlzLmF1ZGlvKSB0aGlzLmF1ZGlvLnBsYXkoJ3NwbGl0JywgMC43NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghaXNTcGxpdHRpbmcgJiYgdGhpcy5zcGxpdEFjdGl2ZSkge1xuICAgICAgdGhpcy5zcGxpdEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zcGxpdEFsZXJ0UGxheWVkID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5zd2FybUNvaGVzaW9uID0gdGhpcy5zcGxpdEFjdGl2ZVxuICAgICAgPyBNYXRoLm1heCg1OCwgdGhpcy5zd2FybUNvaGVzaW9uIC0gZHQgKiA1KVxuICAgICAgOiBNYXRoLm1pbigxMDAsIHRoaXMuc3dhcm1Db2hlc2lvbiArIGR0ICogOCk7XG5cbiAgICB0aGlzLnVwZGF0ZVNjb3V0RGFuY2VzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVdvcmtlcnMoZHQpO1xuXG4gICAgaWYgKHdpbm5lcikge1xuICAgICAgLy8gRW5zdXJlIHdpbm5pbmcgY2F2aXR5IGlzIHJldmVhbGVkIGJlZm9yZSBsYW5kaW5nXG4gICAgICBpZiAoIXdpbm5lci5kaXNjb3ZlcmVkKSB0aGlzLmRpc2NvdmVyQ2F2aXR5KHdpbm5lcik7XG4gICAgICB0aGlzLmVudGVyTGFuZGluZ1BoYXNlKHdpbm5lcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwTGFuZGluZ1BoYXNlKGR0OiBudW1iZXIsIGNmZzogdHlwZW9mIFJPVU5EU1swXSk6IHZvaWQge1xuICAgIGNvbnN0IHdpbm5lciA9IHRoaXMuY2F2aXRpZXMuZmluZChjID0+IGMuaWQgPT09IHRoaXMud2lubmluZ0Nhdml0eUlkKTtcbiAgICBpZiAoIXdpbm5lcikgcmV0dXJuO1xuXG4gICAgLy8gUG9pbnRlciBzdGVlcmluZyB0b3dhcmQgY3Vyc29yL3RvdWNoXG4gICAgaWYgKHRoaXMucG9pbnRlckFjdGl2ZSkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJXb3JsZFggLSB0aGlzLnF1ZWVuWDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyV29ybGRZIC0gdGhpcy5xdWVlblk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiA4KSB7XG4gICAgICAgIGNvbnN0IHB1bGwgPSBNYXRoLm1pbigxLCBkaXN0IC8gOTApICogNDMwO1xuICAgICAgICB0aGlzLnF1ZWVuVnggKz0gKGR4IC8gZGlzdCkgKiBwdWxsICogZHQ7XG4gICAgICAgIHRoaXMucXVlZW5WeSArPSAoZHkgLyBkaXN0KSAqIHB1bGwgKiBkdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcm9zc3dpbmQgZ3VzdCBwdXNoXG4gICAgY29uc3QgZ3VzdCA9IGNmZy53aW5kU3RyZW5ndGggKiAoMC43NSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjQpKTtcbiAgICB0aGlzLnF1ZWVuVnggKz0gTWF0aC5jb3ModGhpcy53aW5kQW5nbGUpICogZ3VzdCAqIGR0O1xuICAgIHRoaXMucXVlZW5WeSArPSBNYXRoLnNpbih0aGlzLndpbmRBbmdsZSkgKiBndXN0ICogZHQ7XG5cbiAgICAvLyBTbW9vdGggYWlyIGRyYWdcbiAgICBjb25zdCBkcmFnID0gTWF0aC5leHAoLTMuNCAqIGR0KTtcbiAgICB0aGlzLnF1ZWVuVnggKj0gZHJhZztcbiAgICB0aGlzLnF1ZWVuVnkgKj0gZHJhZztcblxuICAgIHRoaXMucXVlZW5YICs9IHRoaXMucXVlZW5WeCAqIGR0O1xuICAgIHRoaXMucXVlZW5ZICs9IHRoaXMucXVlZW5WeSAqIGR0O1xuXG4gICAgLy8gS2VlcCBRdWVlbiBpbnNpZGUgcmFkYXIgYm91bmRzICsgc2xpZ2h0IG1hcmdpblxuICAgIGNvbnN0IGRDZW50ZXIgPSBNYXRoLmh5cG90KHRoaXMucXVlZW5YIC0gdGhpcy5jeCwgdGhpcy5xdWVlblkgLSB0aGlzLmN5KTtcbiAgICBjb25zdCBtYXhSID0gdGhpcy5yYWRhclJhZGl1cyAqIDEuMDU7XG4gICAgaWYgKGRDZW50ZXIgPiBtYXhSKSB7XG4gICAgICB0aGlzLnF1ZWVuWCA9IHRoaXMuY3ggKyAoKHRoaXMucXVlZW5YIC0gdGhpcy5jeCkgLyBkQ2VudGVyKSAqIG1heFI7XG4gICAgICB0aGlzLnF1ZWVuWSA9IHRoaXMuY3kgKyAoKHRoaXMucXVlZW5ZIC0gdGhpcy5jeSkgLyBkQ2VudGVyKSAqIG1heFI7XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMucXVlZW5WeCwgdGhpcy5xdWVlblZ5KTtcbiAgICBpZiAoc3BlZWQgPiA4KSB7XG4gICAgICB0aGlzLnF1ZWVuU3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMih0aGlzLnF1ZWVuVnksIHRoaXMucXVlZW5WeCk7XG4gICAgfVxuICAgIHRoaXMucXVlZW5TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5xdWVlblgsIHRoaXMucXVlZW5ZKTtcblxuICAgIC8vIFVwZGF0ZSBmbG9ja2luZyBlc2NvcnQgd29ya2VyIGJlZXNcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lc2NvcnRCZWVzKSB7XG4gICAgICBlLnBoYXNlICs9IGR0ICogNC4yO1xuICAgICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMucXVlZW5YICsgZS5veCArIE1hdGguY29zKGUucGhhc2UpICogNztcbiAgICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLnF1ZWVuWSArIGUub3kgKyBNYXRoLnNpbihlLnBoYXNlICogMS4zKSAqIDc7XG4gICAgICBlLnNwcml0ZS54ID0gUGhhc2VyLk1hdGguTGluZWFyKGUuc3ByaXRlLngsIHRhcmdldFgsIE1hdGgubWluKDEsIGR0ICogNi41KSk7XG4gICAgICBlLnNwcml0ZS55ID0gUGhhc2VyLk1hdGguTGluZWFyKGUuc3ByaXRlLnksIHRhcmdldFksIE1hdGgubWluKDEsIGR0ICogNi41KSk7XG4gICAgICBlLnNwcml0ZS5yb3RhdGlvbiA9IHRoaXMucXVlZW5TcHJpdGUucm90YXRpb24gKyBNYXRoLnNpbihlLnBoYXNlICogMikgKiAwLjEyO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB3aW5kIHN0cmVha3NcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIHN0LnggKz0gTWF0aC5jb3ModGhpcy53aW5kQW5nbGUpICogc3Quc3BlZWQgKiBkdDtcbiAgICAgIHN0LnkgKz0gTWF0aC5zaW4odGhpcy53aW5kQW5nbGUpICogc3Quc3BlZWQgKiBkdDtcbiAgICAgIGlmIChNYXRoLmh5cG90KHN0LnggLSB0aGlzLmN4LCBzdC55IC0gdGhpcy5jeSkgPiB0aGlzLnJhZGFyUmFkaXVzICogMS4zNSkge1xuICAgICAgICBzdC54ID0gdGhpcy5jeCAtIE1hdGguY29zKHRoaXMud2luZEFuZ2xlKSAqIHRoaXMucmFkYXJSYWRpdXMgKiAxLjE1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5yYWRhclJhZGl1cyAqIDEuNDtcbiAgICAgICAgc3QueSA9IHRoaXMuY3kgLSBNYXRoLnNpbih0aGlzLndpbmRBbmdsZSkgKiB0aGlzLnJhZGFyUmFkaXVzICogMS4xNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMucmFkYXJSYWRpdXMgKiAxLjQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgYXJyaXZhbCBhdCB3aW5uaW5nIGNhdml0eSBlbnRyYW5jZVxuICAgIGNvbnN0IGRpc3RUb0dvYWwgPSBNYXRoLmh5cG90KHRoaXMucXVlZW5YIC0gd2lubmVyLndvcmxkWCwgdGhpcy5xdWVlblkgLSB3aW5uZXIud29ybGRZKTtcbiAgICBpZiAoZGlzdFRvR29hbCA8IDM2KSB7XG4gICAgICB0aGlzLmNvbXBsZXRlUm91bmQod2lubmVyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNjb3V0RGFuY2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkcmlmdCA9IHRoaXMuZ2V0RHJpZnRBbmdsZU9mZnNldCgpO1xuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi50aGlzLmNhdml0aWVzXS5zb3J0KChhLCBiKSA9PiBiLnF1b3J1bSAtIGEucXVvcnVtKTtcbiAgICBjb25zdCBsZWFkZXJBID0gc29ydGVkWzBdO1xuICAgIGNvbnN0IGxlYWRlckIgPSBzb3J0ZWRbMV07XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY291dHMpIHtcbiAgICAgIGNvbnN0IGNhdiA9IHRoaXMuY2F2aXRpZXNbcy5jYXZpdHlJZF07XG4gICAgICBpZiAoIWNhdikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGJvb3N0TXVsdCA9IGNhdi5ib29zdFRpbWVyID4gMCA/IDEuMzUgOiAxLjA7XG4gICAgICBzLmRhbmNlUGhhc2UgKz0gZHQgKiBzLnNwZWVkICogYm9vc3RNdWx0O1xuICAgICAgaWYgKHMuZGFuY2VQaGFzZSA+PSAxKSB7XG4gICAgICAgIHMuZGFuY2VQaGFzZSAtPSAxO1xuICAgICAgICBzLmxvb3BTaWRlICo9IC0xO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBTd2FybSBTcGxpdCBpcyBhY3RpdmUsIG9mZnNldCBjb21wZXRpbmcgZGFuY2VycyBpbnRvIHR3byBwdWxsaW5nIGNsdXN0ZXJzXG4gICAgICBsZXQgY2x1c3RlclggPSB0aGlzLmN4ICsgcy5ob21lT2Zmc2V0WDtcbiAgICAgIGxldCBjbHVzdGVyWSA9IHRoaXMuY3kgKyBzLmhvbWVPZmZzZXRZO1xuICAgICAgaWYgKHRoaXMuc3BsaXRBY3RpdmUgJiYgbGVhZGVyQSAmJiBsZWFkZXJCKSB7XG4gICAgICAgIGNvbnN0IHB1bGxEaXIgPSBzLmNhdml0eUlkID09PSBsZWFkZXJCLmlkID8gbGVhZGVyQiA6IGxlYWRlckE7XG4gICAgICAgIGNvbnN0IHBBbmcgPSB0aGlzLnN1bkFuZ2xlICsgcHVsbERpci5yZWxhdGl2ZUFuZ2xlO1xuICAgICAgICBjbHVzdGVyWCArPSBNYXRoLmNvcyhwQW5nKSAqIDI2O1xuICAgICAgICBjbHVzdGVyWSArPSBNYXRoLnNpbihwQW5nKSAqIDI2O1xuICAgICAgfVxuXG4gICAgICBjb25zdCB3YWdnbGVBbmdsZSA9IHRoaXMuc3VuQW5nbGUgKyBjYXYucmVsYXRpdmVBbmdsZSArIGRyaWZ0O1xuICAgICAgY29uc3QgcnVuTGVuID0gMjIgKyBjYXYuZGlzdGFuY2VOb3JtICogMTQ7XG4gICAgICBjb25zdCBwZXJwQW5nbGUgPSB3YWdnbGVBbmdsZSArIE1hdGguUEkgKiAwLjU7XG5cbiAgICAgIGlmIChzLmRhbmNlUGhhc2UgPCAwLjQ0KSB7XG4gICAgICAgIC8vIFN0cmFpZ2h0IHdhZ2dsZSBydW4gd2l0aCByYXBpZCBsYXRlcmFsIGFiZG9tZW4gdmlicmF0aW9uXG4gICAgICAgIGNvbnN0IHQgPSBzLmRhbmNlUGhhc2UgLyAwLjQ0O1xuICAgICAgICBjb25zdCBhbG9uZyA9ICh0IC0gMC41KSAqIHJ1bkxlbjtcbiAgICAgICAgY29uc3Qgd2FnZ2xlSHogPSBzLmlzUml2YWwgPyAyOCA6IDIwO1xuICAgICAgICBjb25zdCBsYXQgPSBNYXRoLnNpbih0ICogTWF0aC5QSSAqIHdhZ2dsZUh6KSAqIDMuNDtcbiAgICAgICAgcy5zcHJpdGUueCA9IGNsdXN0ZXJYICsgTWF0aC5jb3Mod2FnZ2xlQW5nbGUpICogYWxvbmcgKyBNYXRoLmNvcyhwZXJwQW5nbGUpICogbGF0O1xuICAgICAgICBzLnNwcml0ZS55ID0gY2x1c3RlclkgKyBNYXRoLnNpbih3YWdnbGVBbmdsZSkgKiBhbG9uZyArIE1hdGguc2luKHBlcnBBbmdsZSkgKiBsYXQ7XG4gICAgICAgIHMuc3ByaXRlLnJvdGF0aW9uID0gd2FnZ2xlQW5nbGUgKyBNYXRoLnNpbih0ICogTWF0aC5QSSAqIHdhZ2dsZUh6KSAqIDAuMjI7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaWd1cmUtZWlnaHQgc2VtaWNpcmN1bGFyIHJldHVybiBsb29wXG4gICAgICAgIGNvbnN0IHQgPSAocy5kYW5jZVBoYXNlIC0gMC40NCkgLyAwLjU2O1xuICAgICAgICBjb25zdCBhcmNUaGV0YSA9IHQgKiBNYXRoLlBJO1xuICAgICAgICBjb25zdCBhbG9uZyA9IE1hdGguY29zKGFyY1RoZXRhKSAqIChydW5MZW4gKiAwLjUpO1xuICAgICAgICBjb25zdCBidWxnZSA9IE1hdGguc2luKGFyY1RoZXRhKSAqIChydW5MZW4gKiAwLjQyKSAqIHMubG9vcFNpZGU7XG4gICAgICAgIHMuc3ByaXRlLnggPSBjbHVzdGVyWCArIE1hdGguY29zKHdhZ2dsZUFuZ2xlKSAqIGFsb25nICsgTWF0aC5jb3MocGVycEFuZ2xlKSAqIGJ1bGdlO1xuICAgICAgICBzLnNwcml0ZS55ID0gY2x1c3RlclkgKyBNYXRoLnNpbih3YWdnbGVBbmdsZSkgKiBhbG9uZyArIE1hdGguc2luKHBlcnBBbmdsZSkgKiBidWxnZTtcbiAgICAgICAgLy8gVGFuZ2VudCBoZWFkaW5nIGFsb25nIHJldHVybiBsb29wXG4gICAgICAgIGNvbnN0IGRBbG9uZyA9IC1NYXRoLnNpbihhcmNUaGV0YSkgKiAocnVuTGVuICogMC41KTtcbiAgICAgICAgY29uc3QgZEJ1bGdlID0gTWF0aC5jb3MoYXJjVGhldGEpICogKHJ1bkxlbiAqIDAuNDIpICogcy5sb29wU2lkZTtcbiAgICAgICAgY29uc3QgdnggPSBNYXRoLmNvcyh3YWdnbGVBbmdsZSkgKiBkQWxvbmcgKyBNYXRoLmNvcyhwZXJwQW5nbGUpICogZEJ1bGdlO1xuICAgICAgICBjb25zdCB2eSA9IE1hdGguc2luKHdhZ2dsZUFuZ2xlKSAqIGRBbG9uZyArIE1hdGguc2luKHBlcnBBbmdsZSkgKiBkQnVsZ2U7XG4gICAgICAgIHMuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMih2eSwgdngpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV29ya2VycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud29ya2Vycykge1xuICAgICAgY29uc3QgY2F2ID0gdGhpcy5jYXZpdGllc1t3LmNhdml0eUlkXTtcbiAgICAgIGlmICghY2F2KSBjb250aW51ZTtcblxuICAgICAgLy8gV29ya2VycyBmbHkgdmlzaWJseSB0byBkaXNjb3ZlcmVkIGNhdml0aWVzIG9yIHJpdmFsLXByb21vdGVkIHNpdGVzXG4gICAgICBjb25zdCBzaG91bGRTaG93ID0gY2F2LmRpc2NvdmVyZWQgfHwgY2F2LnF1b3J1bSA+IDIyO1xuICAgICAgdy5zcHJpdGUuc2V0VmlzaWJsZShzaG91bGRTaG93KTtcbiAgICAgIGlmICghc2hvdWxkU2hvdykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGJvb3N0TXVsdCA9IGNhdi5ib29zdFRpbWVyID4gMCA/IDEuNTUgOiAxLjA7XG4gICAgICB3LnByb2dyZXNzICs9IGR0ICogdy5zcGVlZCAqIGJvb3N0TXVsdDtcbiAgICAgIGlmICh3LnByb2dyZXNzID49IDIpIHcucHJvZ3Jlc3MgLT0gMjtcblxuICAgICAgY29uc3Qgb3V0Ym91bmQgPSB3LnByb2dyZXNzIDwgMTtcbiAgICAgIGNvbnN0IHQgPSBvdXRib3VuZCA/IHcucHJvZ3Jlc3MgOiAoMiAtIHcucHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgbWlkWCA9ICh0aGlzLmN4ICsgY2F2LndvcmxkWCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gKHRoaXMuY3kgKyBjYXYud29ybGRZKSAqIDAuNTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoY2F2LndvcmxkWSAtIHRoaXMuY3ksIGNhdi53b3JsZFggLSB0aGlzLmN4KTtcbiAgICAgIGNvbnN0IGN0cmxYID0gbWlkWCArIE1hdGguY29zKGFuZyArIE1hdGguUEkgKiAwLjUpICogdy5hcmNPZmZzZXQ7XG4gICAgICBjb25zdCBjdHJsWSA9IG1pZFkgKyBNYXRoLnNpbihhbmcgKyBNYXRoLlBJICogMC41KSAqIHcuYXJjT2Zmc2V0O1xuXG4gICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgIGNvbnN0IHggPSBpbnYgKiBpbnYgKiB0aGlzLmN4ICsgMiAqIGludiAqIHQgKiBjdHJsWCArIHQgKiB0ICogY2F2LndvcmxkWDtcbiAgICAgIGNvbnN0IHkgPSBpbnYgKiBpbnYgKiB0aGlzLmN5ICsgMiAqIGludiAqIHQgKiBjdHJsWSArIHQgKiB0ICogY2F2LndvcmxkWTtcbiAgICAgIGNvbnN0IGR4ID0geCAtIHcuc3ByaXRlLng7XG4gICAgICBjb25zdCBkeSA9IHkgLSB3LnNwcml0ZS55O1xuICAgICAgdy5zcHJpdGUuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gMC4yKSB7XG4gICAgICAgIHcuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUmFkYXJBbmRWZWN0b3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnJhZGFyR2Z4O1xuICAgIGNvbnN0IHZnID0gdGhpcy52ZWN0b3JHZng7XG4gICAgY29uc3Qgb2cgPSB0aGlzLm92ZXJsYXlHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIHZnLmNsZWFyKCk7XG4gICAgb2cuY2xlYXIoKTtcblxuICAgIC8vIDEuIENvbmNlbnRyaWMgUG9sYXIgRGlzdGFuY2UgUmluZ3NcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJhZGFyUmFkaXVzICogKGkgLyA0KTtcbiAgICAgIGcubGluZVN0eWxlKGkgPT09IDQgPyAyIDogMSwgQ09MT1JTLmdvbGQsIGkgPT09IDQgPyAwLjU1IDogMC4yNSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCByKTtcbiAgICB9XG5cbiAgICAvLyAyLiAxMiBBemltdXRoIFNwb2tlIExpbmVzICgzMCBkZWcgaW5jcmVtZW50cylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDEyKSAqIE1hdGguUEkgKiAyO1xuICAgICAgZy5saW5lU3R5bGUoMSwgQ09MT1JTLmdvbGQsIGkgJSAzID09PSAwID8gMC4yNCA6IDAuMTEpO1xuICAgICAgZy5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5jeCArIE1hdGguY29zKGEpICogKHRoaXMucmFkYXJSYWRpdXMgKiAwLjE4KSxcbiAgICAgICAgdGhpcy5jeSArIE1hdGguc2luKGEpICogKHRoaXMucmFkYXJSYWRpdXMgKiAwLjE4KSxcbiAgICAgICAgdGhpcy5jeCArIE1hdGguY29zKGEpICogdGhpcy5yYWRhclJhZGl1cyxcbiAgICAgICAgdGhpcy5jeSArIE1hdGguc2luKGEpICogdGhpcy5yYWRhclJhZGl1cyxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2VudHJhbCBTd2FybSBEYW5jZS1GbG9vciBIZXhhZ29uXG4gICAgY29uc3QgaGV4UiA9IHRoaXMucmFkYXJSYWRpdXMgKiAwLjI7XG4gICAgZy5maWxsU3R5bGUoMHgyNDE4MGEsIDAuNzIpO1xuICAgIGcubGluZVN0eWxlKDIsIHRoaXMuc3BsaXRBY3RpdmUgPyBDT0xPUlMuY3JpbXNvbiA6IENPTE9SUy5nb2xkLCAwLjc4KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyICsgTWF0aC5QSSAvIDY7XG4gICAgICBjb25zdCBoeCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIGhleFI7XG4gICAgICBjb25zdCBoeSA9IHRoaXMuY3kgKyBNYXRoLnNpbihhKSAqIGhleFI7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oaHgsIGh5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oaHgsIGh5KTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyA0LiBTb2xhciBBemltdXRoIFJlZmVyZW5jZSBSYXkgKGZyb20gY2VudGVyIHRvIFN1bilcbiAgICBjb25zdCBzdW5SYXlBbHBoYSA9IHRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5wb2xhcml6ZVRpbWVyIDw9IDAgPyAwLjIyIDogMC42NTtcbiAgICBnLmxpbmVTdHlsZSgyLCBDT0xPUlMuZ29sZEJyaWdodCwgc3VuUmF5QWxwaGEpO1xuICAgIGcubGluZUJldHdlZW4oXG4gICAgICB0aGlzLmN4LFxuICAgICAgdGhpcy5jeSxcbiAgICAgIHRoaXMuY3ggKyBNYXRoLmNvcyh0aGlzLnN1bkFuZ2xlKSAqICh0aGlzLnJhZGFyUmFkaXVzICsgNiksXG4gICAgICB0aGlzLmN5ICsgTWF0aC5zaW4odGhpcy5zdW5BbmdsZSkgKiAodGhpcy5yYWRhclJhZGl1cyArIDYpLFxuICAgICk7XG5cbiAgICAvLyA1LiBQb2xhcml6ZWQgU2t5IEUtVmVjdG9yIE1hZ25ldGljIFJpbmcgKHdoZW4gYWN0aXZlKVxuICAgIGlmICh0aGlzLnBvbGFyaXplVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwQWxwaGEgPSBNYXRoLm1pbigwLjY1LCB0aGlzLnBvbGFyaXplVGltZXIgKiAwLjI1KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgQ09MT1JTLmN5YW4sIHBBbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLnJhZGFyUmFkaXVzICogMS4wMik7XG4gICAgICBnLmxpbmVTdHlsZSgxLCBDT0xPUlMuY3lhbiwgcEFscGhhICogMC40NSk7XG4gICAgICBmb3IgKGxldCBpID0gLTM7IGkgPD0gMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHBlcnAgPSB0aGlzLnN1bkFuZ2xlICsgTWF0aC5QSSAqIDAuNTtcbiAgICAgICAgY29uc3Qgb2ZmID0gaSAqICh0aGlzLnJhZGFyUmFkaXVzICogMC4yOCk7XG4gICAgICAgIGNvbnN0IG14ID0gdGhpcy5jeCArIE1hdGguY29zKHRoaXMuc3VuQW5nbGUpICogb2ZmO1xuICAgICAgICBjb25zdCBteSA9IHRoaXMuY3kgKyBNYXRoLnNpbih0aGlzLnN1bkFuZ2xlKSAqIG9mZjtcbiAgICAgICAgY29uc3QgY2hvcmQgPSBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgdGhpcy5yYWRhclJhZGl1cyAqIHRoaXMucmFkYXJSYWRpdXMgLSBvZmYgKiBvZmYpKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihcbiAgICAgICAgICBteCAtIE1hdGguY29zKHBlcnApICogY2hvcmQsXG4gICAgICAgICAgbXkgLSBNYXRoLnNpbihwZXJwKSAqIGNob3JkLFxuICAgICAgICAgIG14ICsgTWF0aC5jb3MocGVycCkgKiBjaG9yZCxcbiAgICAgICAgICBteSArIE1hdGguc2luKHBlcnApICogY2hvcmQsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gV2FnZ2xlIFZlY3RvciBBcnJvd3MgZm9yIGVhY2ggY2F2aXR5IChsaXZlIGJpb2xvZ2ljYWwgdGVsZW1ldHJ5ISlcbiAgICBjb25zdCBkcmlmdCA9IHRoaXMuZ2V0RHJpZnRBbmdsZU9mZnNldCgpO1xuICAgIGZvciAoY29uc3QgY2F2IG9mIHRoaXMuY2F2aXRpZXMpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGFuZGluZycgJiYgY2F2LmlkICE9PSB0aGlzLndpbm5pbmdDYXZpdHlJZCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGFuZyA9IHRoaXMuc3VuQW5nbGUgKyBjYXYucmVsYXRpdmVBbmdsZSArIChjYXYuZGlzY292ZXJlZCA/IDAgOiBkcmlmdCk7XG4gICAgICBjb25zdCByID0gY2F2LmRpc3RhbmNlTm9ybSAqIHRoaXMucmFkYXJSYWRpdXM7XG4gICAgICBjb25zdCB0eCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhhbmcpICogcjtcbiAgICAgIGNvbnN0IHR5ID0gdGhpcy5jeSArIE1hdGguc2luKGFuZykgKiByO1xuXG4gICAgICAvLyBQdWxzaW5nIHdhZ2dsZSBzaWduYWwgcmF5XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIChjYXYuaXNSaXZhbEZhdm9yZWQgPyA3LjUgOiA0LjIpICsgY2F2LmlkICogMS43KTtcbiAgICAgIGNvbnN0IHZlY0NvbG9yID0gY2F2LmlzUml2YWxGYXZvcmVkXG4gICAgICAgID8gQ09MT1JTLmNyaW1zb25cbiAgICAgICAgOiAoY2F2LmRpc2NvdmVyZWQgJiYgY2F2LmdyYWRlID09PSAnT1BUSU1BTCcgPyBDT0xPUlMuZW1lcmFsZCA6IENPTE9SUy5nb2xkQnJpZ2h0KTtcblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd2b3RpbmcnKSB7XG4gICAgICAgIHZnLmxpbmVTdHlsZShjYXYuYm9vc3RUaW1lciA+IDAgPyAzLjUgOiAyLCB2ZWNDb2xvciwgY2F2LmRpc2NvdmVyZWQgPyAwLjQ1IDogMC4yOCArIHB1bHNlICogMC4yOCk7XG4gICAgICAgIHZnLmxpbmVCZXR3ZWVuKHRoaXMuY3ggKyBNYXRoLmNvcyhhbmcpICogaGV4UiwgdGhpcy5jeSArIE1hdGguc2luKGFuZykgKiBoZXhSLCB0eCwgdHkpO1xuXG4gICAgICAgIC8vIENyaXNwIGFycm93aGVhZCBhdCB0aXBcbiAgICAgICAgY29uc3QgaGVhZExlbiA9IDExO1xuICAgICAgICB2Zy5maWxsU3R5bGUodmVjQ29sb3IsIGNhdi5kaXNjb3ZlcmVkID8gMC42NSA6IDAuNDUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICB2Zy5maWxsVHJpYW5nbGUoXG4gICAgICAgICAgdHgsXG4gICAgICAgICAgdHksXG4gICAgICAgICAgdHggLSBNYXRoLmNvcyhhbmcgLSAwLjM4KSAqIGhlYWRMZW4sXG4gICAgICAgICAgdHkgLSBNYXRoLnNpbihhbmcgLSAwLjM4KSAqIGhlYWRMZW4sXG4gICAgICAgICAgdHggLSBNYXRoLmNvcyhhbmcgKyAwLjM4KSAqIGhlYWRMZW4sXG4gICAgICAgICAgdHkgLSBNYXRoLnNpbihhbmcgKyAwLjM4KSAqIGhlYWRMZW4sXG4gICAgICAgICk7XG5cbiAgICAgICAgLy8gVW5kaXNjb3ZlcmVkIHNpZ25hbCBwaW5nIGJlYWNvbiBhdCB2ZWN0b3IgdGlwIHNvIHBsYXllcnMgY2FuIGRlY29kZSBpdCFcbiAgICAgICAgaWYgKCFjYXYuZGlzY292ZXJlZCkge1xuICAgICAgICAgIHZnLmxpbmVTdHlsZSgyLCB2ZWNDb2xvciwgMC4zNSArIHB1bHNlICogMC40NSk7XG4gICAgICAgICAgdmcuc3Ryb2tlQ2lyY2xlKHR4LCB0eSwgMTEgKyBwdWxzZSAqIDYpO1xuICAgICAgICAgIGlmIChjYXYuZGVjb2RlUHJvZ3Jlc3MgPiAwLjAyKSB7XG4gICAgICAgICAgICB2Zy5saW5lU3R5bGUoMy41LCBDT0xPUlMuZ29sZEJyaWdodCwgMC45NSk7XG4gICAgICAgICAgICB2Zy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIHZnLmFyYyh0eCwgdHksIDE5LCAtTWF0aC5QSSAqIDAuNSwgLU1hdGguUEkgKiAwLjUgKyBjYXYuZGVjb2RlUHJvZ3Jlc3MgKiBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgICAgICAgICAgdmcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBEaXNjb3ZlcmVkIGNhdml0eSBxdW9ydW0gcHJvZ3Jlc3MgcmluZyBhcm91bmQgaG9sbG93XG4gICAgICAgICAgY29uc3QgcUZyYWMgPSBjYXYucXVvcnVtIC8gMTAwO1xuICAgICAgICAgIHZnLmxpbmVTdHlsZSgzLjUsIDB4MmEyMDEyLCAwLjg1KTtcbiAgICAgICAgICB2Zy5zdHJva2VDaXJjbGUoY2F2LndvcmxkWCwgY2F2LndvcmxkWSwgMjcpO1xuICAgICAgICAgIHZnLmxpbmVTdHlsZSg0LCBjYXYuZ3JhZGUgPT09ICdPUFRJTUFMJyA/IENPTE9SUy5lbWVyYWxkIDogY2F2LmlzUml2YWxGYXZvcmVkID8gQ09MT1JTLmNyaW1zb24gOiBDT0xPUlMuZ29sZEJyaWdodCwgMC45NSk7XG4gICAgICAgICAgdmcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdmcuYXJjKGNhdi53b3JsZFgsIGNhdi53b3JsZFksIDI3LCAtTWF0aC5QSSAqIDAuNSwgLU1hdGguUEkgKiAwLjUgKyBxRnJhYyAqIE1hdGguUEkgKiAyLCBmYWxzZSk7XG4gICAgICAgICAgdmcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgICAgaWYgKGNhdi5ib29zdFRpbWVyID4gMCkge1xuICAgICAgICAgICAgdmcubGluZVN0eWxlKDIsIENPTE9SUy5nb2xkQnJpZ2h0LCAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMCkpO1xuICAgICAgICAgICAgdmcuc3Ryb2tlQ2lyY2xlKGNhdi53b3JsZFgsIGNhdi53b3JsZFksIDM0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2xhbmRpbmcnICYmIGNhdi5pZCA9PT0gdGhpcy53aW5uaW5nQ2F2aXR5SWQpIHtcbiAgICAgICAgLy8gRmxpZ2h0IGNvcnJpZG9yIGZyb20gY2VudGVyIHRvIHdpbm5pbmcgY2F2aXR5IGVudHJhbmNlXG4gICAgICAgIHZnLmxpbmVTdHlsZSgzLCBDT0xPUlMuZW1lcmFsZCwgMC40Mik7XG4gICAgICAgIHZnLmxpbmVCZXR3ZWVuKHRoaXMuY3gsIHRoaXMuY3ksIGNhdi53b3JsZFgsIGNhdi53b3JsZFkpO1xuICAgICAgICBjb25zdCBiZWFjb25SID0gMzIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNikgKiA2O1xuICAgICAgICB2Zy5saW5lU3R5bGUoMywgQ09MT1JTLmVtZXJhbGQsIDAuOSk7XG4gICAgICAgIHZnLnN0cm9rZUNpcmNsZShjYXYud29ybGRYLCBjYXYud29ybGRZLCBiZWFjb25SKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBTdG9ybSBDbG91ZCBGcm9udCBPdmVybGF5ICh3aGVuIHNvbGFyIGRyaWZ0IHN0b3JtIGlzIGFjdGl2ZSlcbiAgICBpZiAodGhpcy5zdG9ybUFjdGl2ZSAmJiB0aGlzLnBoYXNlID09PSAndm90aW5nJykge1xuICAgICAgY29uc3Qgc3VuWCA9IHRoaXMuY3ggKyBNYXRoLmNvcyh0aGlzLnN1bkFuZ2xlKSAqICh0aGlzLnJhZGFyUmFkaXVzICsgMjQpO1xuICAgICAgY29uc3Qgc3VuWSA9IHRoaXMuY3kgKyBNYXRoLnNpbih0aGlzLnN1bkFuZ2xlKSAqICh0aGlzLnJhZGFyUmFkaXVzICsgMjQpO1xuICAgICAgY29uc3QgY2xvdWRBbHBoYSA9IHRoaXMucG9sYXJpemVUaW1lciA+IDAgPyAwLjMyIDogMC43MjtcbiAgICAgIG9nLmZpbGxTdHlsZSgweDFlMjkzYiwgY2xvdWRBbHBoYSk7XG4gICAgICBvZy5maWxsQ2lyY2xlKHN1blggLSAxNiwgc3VuWSArIDQsIDI0KTtcbiAgICAgIG9nLmZpbGxDaXJjbGUoc3VuWCArIDE0LCBzdW5ZICsgNiwgMjIpO1xuICAgICAgb2cuZmlsbENpcmNsZShzdW5YLCBzdW5ZIC0gNiwgMjYpO1xuICAgICAgb2cubGluZVN0eWxlKDEuNSwgQ09MT1JTLmN5YW4sIGNsb3VkQWxwaGEgKiAwLjYpO1xuICAgICAgb2cuc3Ryb2tlQ2lyY2xlKHN1blgsIHN1blksIDMyKTtcbiAgICB9XG5cbiAgICAvLyA4LiBQb2xhciBWZWN0b3IgRGVjb2RlciBQcm90cmFjdG9yIFJldGljbGUgKHZvdGluZyBwaGFzZSlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAndm90aW5nJykge1xuICAgICAgY29uc3QgcnIgPSB0aGlzLnJldGljbGVSYWRpdXNOb3JtICogdGhpcy5yYWRhclJhZGl1cztcbiAgICAgIGNvbnN0IHJ4ID0gdGhpcy5jeCArIE1hdGguY29zKHRoaXMucmV0aWNsZUFuZ2xlKSAqIHJyO1xuICAgICAgY29uc3QgcnkgPSB0aGlzLmN5ICsgTWF0aC5zaW4odGhpcy5yZXRpY2xlQW5nbGUpICogcnI7XG5cbiAgICAgIC8vIEFuZ2xlIGFyYyBmcm9tIFN1biBhemltdXRoIHRvIGRlY29kZXIgcmF5XG4gICAgICBjb25zdCBkZWx0YUFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcCh0aGlzLnJldGljbGVBbmdsZSAtIHRoaXMuc3VuQW5nbGUpO1xuICAgICAgb2cubGluZVN0eWxlKDIsIENPTE9SUy5nb2xkQnJpZ2h0LCAwLjQ4KTtcbiAgICAgIG9nLmJlZ2luUGF0aCgpO1xuICAgICAgb2cuYXJjKHRoaXMuY3gsIHRoaXMuY3ksIE1hdGgubWluKHJyLCB0aGlzLnJhZGFyUmFkaXVzICogMC4zNCksIHRoaXMuc3VuQW5nbGUsIHRoaXMuc3VuQW5nbGUgKyBkZWx0YUFuZ2xlLCBkZWx0YUFuZ2xlIDwgMCk7XG4gICAgICBvZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERlY29kZXIgcmFkaWFsIGxpbmVcbiAgICAgIG9nLmxpbmVTdHlsZSgxLjUsIENPTE9SUy5nb2xkQnJpZ2h0LCAwLjYpO1xuICAgICAgb2cubGluZUJldHdlZW4odGhpcy5jeCwgdGhpcy5jeSwgcngsIHJ5KTtcblxuICAgICAgLy8gUmV0aWNsZSBicmFja2V0c1xuICAgICAgb2cubGluZVN0eWxlKDIsIENPTE9SUy5nb2xkQnJpZ2h0LCAwLjkyKTtcbiAgICAgIG9nLnN0cm9rZUNpcmNsZShyeCwgcnksIDE2KTtcbiAgICAgIG9nLmxpbmVCZXR3ZWVuKHJ4IC0gMjIsIHJ5LCByeCAtIDEyLCByeSk7XG4gICAgICBvZy5saW5lQmV0d2VlbihyeCArIDEyLCByeSwgcnggKyAyMiwgcnkpO1xuICAgICAgb2cubGluZUJldHdlZW4ocngsIHJ5IC0gMjIsIHJ4LCByeSAtIDEyKTtcbiAgICAgIG9nLmxpbmVCZXR3ZWVuKHJ4LCByeSArIDEyLCByeCwgcnkgKyAyMik7XG5cbiAgICAgIGNvbnN0IGRlZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguUmFkVG9EZWcoZGVsdGFBbmdsZSkpO1xuICAgICAgY29uc3QgbWV0ZXJzID0gTWF0aC5yb3VuZCh0aGlzLnJldGljbGVSYWRpdXNOb3JtICogODAwKTtcbiAgICAgIHRoaXMucmV0aWNsZVJlYWRvdXRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQoYCR7ZGVnID49IDAgPyAnKycgOiAnJ30ke2RlZ31cdTAwQjAgXHUwMEI3ICR7bWV0ZXJzfW1gKVxuICAgICAgICAuc2V0UG9zaXRpb24ocngsIHJ5IC0gMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJldGljbGVSZWFkb3V0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDkuIENyb3Nzd2luZCBzdHJlYWtzIChsYW5kaW5nIHBoYXNlKVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdsYW5kaW5nJykge1xuICAgICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICAgIG9nLmxpbmVTdHlsZSgxLjgsIENPTE9SUy5jeWFuLCBzdC5hbHBoYSk7XG4gICAgICAgIG9nLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHN0LngsXG4gICAgICAgICAgc3QueSxcbiAgICAgICAgICBzdC54ICsgTWF0aC5jb3ModGhpcy53aW5kQW5nbGUpICogc3QubGVuLFxuICAgICAgICAgIHN0LnkgKyBNYXRoLnNpbih0aGlzLndpbmRBbmdsZSkgKiBzdC5sZW4sXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgc3RlZXJpbmcgdGV0aGVyIGZyb20gUXVlZW4gdG8gcG9pbnRlclxuICAgICAgaWYgKHRoaXMucG9pbnRlckFjdGl2ZSkge1xuICAgICAgICBvZy5saW5lU3R5bGUoMS41LCBDT0xPUlMuZ29sZEJyaWdodCwgMC4zOCk7XG4gICAgICAgIG9nLmxpbmVCZXR3ZWVuKHRoaXMucXVlZW5YLCB0aGlzLnF1ZWVuWSwgdGhpcy5wb2ludGVyV29ybGRYLCB0aGlzLnBvaW50ZXJXb3JsZFkpO1xuICAgICAgICBvZy5zdHJva2VDaXJjbGUodGhpcy5wb2ludGVyV29ybGRYLCB0aGlzLnBvaW50ZXJXb3JsZFksIDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDEwLiBFeHBhbmRpbmcgUHVsc2UgV2F2ZXNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53YXZlcykge1xuICAgICAgb2cubGluZVN0eWxlKDIuNSwgdy5jb2xvciwgdy5hbHBoYSk7XG4gICAgICBvZy5zdHJva2VDaXJjbGUody54LCB3LnksIHcucmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3Qod2lubmluZ1NpdGVHcmFkZT86IENhdml0eVNpdGVbJ2dyYWRlJ10sIHJvdW5kQm9udXM/OiBudW1iZXIpOiBIdWRTbmFwc2hvdCB7XG4gICAgY29uc3QgdG9wUXVvcnVtID0gdGhpcy5jYXZpdGllcy5yZWR1Y2UoKG0sIGMpID0+IE1hdGgubWF4KG0sIGMucXVvcnVtKSwgMCk7XG4gICAgY29uc3QgZGlzY292ZXJlZENvdW50ID0gdGhpcy5jYXZpdGllcy5maWx0ZXIoYyA9PiBjLmRpc2NvdmVyZWQpLmxlbmd0aDtcblxuICAgIGxldCBiYW5uZXJUZXh0ID0gJ0RFQ09ERSBTQ09VVCBXQUdHTEUgVkVDVE9SUyBSRUxBVElWRSBUTyBUSEUgU1VOJztcbiAgICBsZXQgYmFubmVyTW9kZTogSHVkU25hcHNob3RbJ2Jhbm5lck1vZGUnXSA9ICdub3JtYWwnO1xuICAgIGxldCB0ZWxlbWV0cnlUZXh0ID0gJzxzdHJvbmc+RGVjb2Rlcjo8L3N0cm9uZz4gU3dlZXAgcmFkYXIgb250byBwdWxzaW5nIHZlY3RvciB0aXBzIHRvIHJldmVhbCBjYXZpdGllcy4gVGFwIE9QVElNQUwgaG9sbG93cyB0byBhbXBsaWZ5IHF1b3J1bS4nO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYW5kaW5nJykge1xuICAgICAgYmFubmVyVGV4dCA9ICdRVU9SVU0gTE9DS0VEIFx1MjAxNCBFU0NPUlQgVEhFIFFVRUVOIElOVE8gVEhFIENBVklUWSBCRUZPUkUgRFVTSyEnO1xuICAgICAgYmFubmVyTW9kZSA9ICdsYW5kaW5nJztcbiAgICAgIHRlbGVtZXRyeVRleHQgPSAnPHN0cm9uZz5MYW5kaW5nOjwvc3Ryb25nPiBEcmFnIG9yIHN0ZWVyIHdpdGggV0FTRC9BcnJvd3MgdG8gZ3VpZGUgdGhlIFF1ZWVuIGFnYWluc3QgZHVzayBjcm9zc3dpbmRzIGludG8gdGhlIGdyZWVuIHRhcmdldC4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zcGxpdEFjdGl2ZSkge1xuICAgICAgYmFubmVyVGV4dCA9ICdTV0FSTSBTUExJVCBcdTIwMTQgQU1QTElGWSBPUFRJTUFMIENBVklUWSBUTyBXSU4gT1ZFUiBESVNTRU5URVJTISc7XG4gICAgICBiYW5uZXJNb2RlID0gJ3NwbGl0JztcbiAgICAgIHRlbGVtZXRyeVRleHQgPSAnPHN0cm9uZz5Db25zZW5zdXMgQnJlYWtkb3duOjwvc3Ryb25nPiBUd28gc2l0ZXMgYXJlIGRlYWRsb2NrZWQhIFRhcCB0aGUgYmVzdCBjYXZpdHkgdG8gcmFsbHkgdW5kZWNpZGVkIGJlZXMuJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5wb2xhcml6ZVRpbWVyIDw9IDApIHtcbiAgICAgIGJhbm5lclRleHQgPSAnU09MQVIgRFJJRlQgU1RPUk0gXHUyMDE0IEFDVElWQVRFIFBPTEFSSVpFIFNLWSBbUF0gVE8gU1RBQklMSVpFIFZFQ1RPUlMhJztcbiAgICAgIGJhbm5lck1vZGUgPSAnc3Rvcm0nO1xuICAgICAgdGVsZW1ldHJ5VGV4dCA9ICc8c3Ryb25nPkNsb3VkIENvdmVyOjwvc3Ryb25nPiBTdW4gb2JzY3VyZWQhIEVuZ2FnZSBQb2xhcml6ZWQgU2t5IFJpbmcgdG8gbG9jayBtYWduZXRpYyBjdWVzLic7XG4gICAgfSBlbHNlIGlmIChkaXNjb3ZlcmVkQ291bnQgPT09IHRoaXMuY2F2aXRpZXMubGVuZ3RoKSB7XG4gICAgICBiYW5uZXJUZXh0ID0gJ0FMTCBTSVRFUyBERUNPREVEIFx1MjAxNCBBTVBMSUZZIFRIRSBPUFRJTUFMIENBVklUWSBUTyAxMDAlIFFVT1JVTSc7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kSW5kZXggKyAxLFxuICAgICAgdG90YWxSb3VuZHM6IFJPVU5EUy5sZW5ndGgsXG4gICAgICBkdXNrUmVtYWluaW5nOiB0aGlzLmR1c2tSZW1haW5pbmcsXG4gICAgICB0b3BRdW9ydW06IE1hdGgucm91bmQodG9wUXVvcnVtKSxcbiAgICAgIHN3YXJtQ29oZXNpb246IE1hdGgucm91bmQodGhpcy5zd2FybUNvaGVzaW9uKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHN0b3JtQWN0aXZlOiB0aGlzLnN0b3JtQWN0aXZlLFxuICAgICAgcG9sYXJpemVBY3RpdmU6IHRoaXMucG9sYXJpemVUaW1lciA+IDAsXG4gICAgICBwb2xhcml6ZUNvb2xkb3duOiB0aGlzLnBvbGFyaXplQ29vbGRvd24sXG4gICAgICBzcGxpdEFjdGl2ZTogdGhpcy5zcGxpdEFjdGl2ZSxcbiAgICAgIGRpc2NvdmVyZWRDb3VudCxcbiAgICAgIHRvdGFsQ2F2aXRpZXM6IHRoaXMuY2F2aXRpZXMubGVuZ3RoLFxuICAgICAgYmFubmVyVGV4dCxcbiAgICAgIGJhbm5lck1vZGUsXG4gICAgICB0ZWxlbWV0cnlUZXh0LFxuICAgICAgd2lubmluZ1NpdGVHcmFkZSxcbiAgICAgIHJvdW5kQm9udXMsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGF5ZXJEZWJ1ZygpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZURlZzogbnVtYmVyOyByYWRpdXNOb3JtOiBudW1iZXIgfSB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYW5kaW5nJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnF1ZWVuWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5xdWVlblkpLFxuICAgICAgICBhbmdsZURlZzogTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5SYWRUb0RlZyh0aGlzLnF1ZWVuU3ByaXRlPy5yb3RhdGlvbiB8fCAwKSksXG4gICAgICAgIHJhZGl1c05vcm06IE51bWJlcigoTWF0aC5oeXBvdCh0aGlzLnF1ZWVuWCAtIHRoaXMuY3gsIHRoaXMucXVlZW5ZIC0gdGhpcy5jeSkgLyBNYXRoLm1heCgxLCB0aGlzLnJhZGFyUmFkaXVzKSkudG9GaXhlZCgyKSksXG4gICAgICB9O1xuICAgIH1cbiAgICBjb25zdCByeCA9IHRoaXMuY3ggKyBNYXRoLmNvcyh0aGlzLnJldGljbGVBbmdsZSkgKiAodGhpcy5yZXRpY2xlUmFkaXVzTm9ybSAqIHRoaXMucmFkYXJSYWRpdXMpO1xuICAgIGNvbnN0IHJ5ID0gdGhpcy5jeSArIE1hdGguc2luKHRoaXMucmV0aWNsZUFuZ2xlKSAqICh0aGlzLnJldGljbGVSYWRpdXNOb3JtICogdGhpcy5yYWRhclJhZGl1cyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQocngpLFxuICAgICAgeTogTWF0aC5yb3VuZChyeSksXG4gICAgICBhbmdsZURlZzogTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5SYWRUb0RlZyhQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKHRoaXMucmV0aWNsZUFuZ2xlIC0gdGhpcy5zdW5BbmdsZSkpKSxcbiAgICAgIHJhZGl1c05vcm06IE51bWJlcih0aGlzLnJldGljbGVSYWRpdXNOb3JtLnRvRml4ZWQoMikpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRIdWQod2lubmluZ1NpdGVHcmFkZT86IENhdml0eVNpdGVbJ2dyYWRlJ10sIHJvdW5kQm9udXM/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdodWQnLCB0aGlzLmdldFNuYXBzaG90KHdpbm5pbmdTaXRlR3JhZGUsIHJvdW5kQm9udXMpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgUm91bmRDb25maWcsIFNpdGVHcmFkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBnb2xkOiAweGY1YjkzNSxcbiAgZ29sZEJyaWdodDogMHhmZmUwN2QsXG4gIGFtYmVyOiAweGQ5N2ExOSxcbiAgYnJhc3M6IDB4OWM2ZTI3LFxuICBvYnNpZGlhbjogMHgxNDBmMGEsXG4gIGNyaW1zb246IDB4Zjg3MTcxLFxuICBjcmltc29uRGVlcDogMHhiOTFjMWMsXG4gIGN5YW46IDB4NWVlYWQ0LFxuICBlbWVyYWxkOiAweDRhZGU4MCxcbiAgY3JlYW06IDB4ZmRmNmUzLFxufTtcblxuZXhwb3J0IGNvbnN0IFBPTEFSSVpFX0RVUkFUSU9OID0gMTAuMDtcbmV4cG9ydCBjb25zdCBQT0xBUklaRV9DT09MRE9XTiA9IDE0LjA7XG5leHBvcnQgY29uc3QgQU1QTElGWV9DT09MRE9XTiA9IDIuMDtcbmV4cG9ydCBjb25zdCBBTVBMSUZZX0JPT1NUX0RVUkFUSU9OID0gNC41O1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVF1YWxpdHkodm9sdW1lTDogbnVtYmVyLCBkcnluZXNzUGN0OiBudW1iZXIpOiB7IHNjb3JlOiBudW1iZXI7IGdyYWRlOiBTaXRlR3JhZGUgfSB7XG4gIC8vIElkZWFsIGhvbmV5YmVlIG5lc3QgY2F2aXR5IGlzIH40MEwgKDM1LTQ4TCkgYW5kID49IDg4JSBkcnlcbiAgY29uc3Qgdm9sRGlmZiA9IE1hdGguYWJzKHZvbHVtZUwgLSA0Mik7XG4gIGNvbnN0IHZvbFNjb3JlID0gTWF0aC5tYXgoMCwgMTAwIC0gdm9sRGlmZiAqIDMuMSk7XG4gIGNvbnN0IGRyeVNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoZHJ5bmVzc1BjdCAtIDM1KSAqIDEuNTgpKTtcbiAgY29uc3Qgc2NvcmUgPSBNYXRoLnJvdW5kKHZvbFNjb3JlICogMC40NSArIGRyeVNjb3JlICogMC41NSk7XG4gIGxldCBncmFkZTogU2l0ZUdyYWRlID0gJ1BPT1InO1xuICBpZiAoc2NvcmUgPj0gNzgpIGdyYWRlID0gJ09QVElNQUwnO1xuICBlbHNlIGlmIChzY29yZSA+PSA1MikgZ3JhZGUgPSAnRkFJUic7XG4gIHJldHVybiB7IHNjb3JlLCBncmFkZSB9O1xufVxuXG5leHBvcnQgY29uc3QgUk9VTkRTOiBSb3VuZENvbmZpZ1tdID0gW1xuICB7XG4gICAgcm91bmROdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdNb3JuaW5nIE1lYWRvdycsXG4gICAgZHVza1NlY29uZHM6IDk1LFxuICAgIHN1bkRyaWZ0U3BlZWQ6IDAuMDQ1LFxuICAgIHN0b3JtSW50ZXJ2YWw6IDM0LFxuICAgIHN0b3JtRHVyYXRpb246IDExLFxuICAgIHJpdmFsSW50ZW5zaXR5OiAwLjcyLFxuICAgIHdpbmRTdHJlbmd0aDogNDIsXG4gICAgY2F2aXRpZXM6IFtcbiAgICAgIHsgbmFtZTogJ09hayBTcGlyZScsIHJlbGF0aXZlQW5nbGVEZWc6IDQ4LCBkaXN0YW5jZU5vcm06IDAuNjYsIHZvbHVtZUw6IDQzLCBkcnluZXNzUGN0OiA5NCwgaXNSaXZhbEZhdm9yZWQ6IGZhbHNlIH0sXG4gICAgICB7IG5hbWU6ICdNb3NzeSBTdHVtcCcsIHJlbGF0aXZlQW5nbGVEZWc6IDE3NSwgZGlzdGFuY2VOb3JtOiAwLjQ4LCB2b2x1bWVMOiAyNCwgZHJ5bmVzc1BjdDogNTgsIGlzUml2YWxGYXZvcmVkOiB0cnVlIH0sXG4gICAgICB7IG5hbWU6ICdCaXJjaCBDbGVmdCcsIHJlbGF0aXZlQW5nbGVEZWc6IC04MiwgZGlzdGFuY2VOb3JtOiAwLjc4LCB2b2x1bWVMOiAzNCwgZHJ5bmVzc1BjdDogNzQsIGlzUml2YWxGYXZvcmVkOiBmYWxzZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICByb3VuZE51bWJlcjogMixcbiAgICB0aXRsZTogJ1JpdmFsIEZhY3Rpb25zJyxcbiAgICBkdXNrU2Vjb25kczogOTAsXG4gICAgc3VuRHJpZnRTcGVlZDogMC4wNjgsXG4gICAgc3Rvcm1JbnRlcnZhbDogMjYsXG4gICAgc3Rvcm1EdXJhdGlvbjogMTMsXG4gICAgcml2YWxJbnRlbnNpdHk6IDEuMDUsXG4gICAgd2luZFN0cmVuZ3RoOiA2OCxcbiAgICBjYXZpdGllczogW1xuICAgICAgeyBuYW1lOiAnQ2VkYXIgQ3Jvd24nLCByZWxhdGl2ZUFuZ2xlRGVnOiAtMzgsIGRpc3RhbmNlTm9ybTogMC43Niwgdm9sdW1lTDogNDEsIGRyeW5lc3NQY3Q6IDk2LCBpc1JpdmFsRmF2b3JlZDogZmFsc2UgfSxcbiAgICAgIHsgbmFtZTogJ0RhbXAgSG9sbG93JywgcmVsYXRpdmVBbmdsZURlZzogOTUsIGRpc3RhbmNlTm9ybTogMC40NCwgdm9sdW1lTDogMjIsIGRyeW5lc3NQY3Q6IDQ5LCBpc1JpdmFsRmF2b3JlZDogdHJ1ZSB9LFxuICAgICAgeyBuYW1lOiAnQWxkZXIgS25vdCcsIHJlbGF0aXZlQW5nbGVEZWc6IDE1OCwgZGlzdGFuY2VOb3JtOiAwLjY0LCB2b2x1bWVMOiAzMywgZHJ5bmVzc1BjdDogNzIsIGlzUml2YWxGYXZvcmVkOiBmYWxzZSB9LFxuICAgICAgeyBuYW1lOiAnUGluZSBTbmFnJywgcmVsYXRpdmVBbmdsZURlZzogLTEzMiwgZGlzdGFuY2VOb3JtOiAwLjgyLCB2b2x1bWVMOiA1OCwgZHJ5bmVzc1BjdDogNjIsIGlzUml2YWxGYXZvcmVkOiB0cnVlIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHJvdW5kTnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnRXF1aW5veCBTcXVhbGwnLFxuICAgIGR1c2tTZWNvbmRzOiA4OCxcbiAgICBzdW5EcmlmdFNwZWVkOiAwLjA4OCxcbiAgICBzdG9ybUludGVydmFsOiAyMSxcbiAgICBzdG9ybUR1cmF0aW9uOiAxNCxcbiAgICByaXZhbEludGVuc2l0eTogMS4yOCxcbiAgICB3aW5kU3RyZW5ndGg6IDkyLFxuICAgIGNhdml0aWVzOiBbXG4gICAgICB7IG5hbWU6ICdTdW5saXQgRWxtJywgcmVsYXRpdmVBbmdsZURlZzogMTIyLCBkaXN0YW5jZU5vcm06IDAuODAsIHZvbHVtZUw6IDQyLCBkcnluZXNzUGN0OiA5NywgaXNSaXZhbEZhdm9yZWQ6IGZhbHNlIH0sXG4gICAgICB7IG5hbWU6ICdTb2dneSBUcnVuaycsIHJlbGF0aXZlQW5nbGVEZWc6IC0yMiwgZGlzdGFuY2VOb3JtOiAwLjQ2LCB2b2x1bWVMOiAyMCwgZHJ5bmVzc1BjdDogNDQsIGlzUml2YWxGYXZvcmVkOiB0cnVlIH0sXG4gICAgICB7IG5hbWU6ICdXaWxsb3cgQXJjaCcsIHJlbGF0aXZlQW5nbGVEZWc6IC0xMTUsIGRpc3RhbmNlTm9ybTogMC42Miwgdm9sdW1lTDogMzYsIGRyeW5lc3NQY3Q6IDc4LCBpc1JpdmFsRmF2b3JlZDogZmFsc2UgfSxcbiAgICAgIHsgbmFtZTogJ0RyYWZ0eSBDbGlmZicsIHJlbGF0aXZlQW5nbGVEZWc6IDM2LCBkaXN0YW5jZU5vcm06IDAuNzIsIHZvbHVtZUw6IDY0LCBkcnluZXNzUGN0OiA1NSwgaXNSaXZhbEZhdm9yZWQ6IHRydWUgfSxcbiAgICBdLFxuICB9LFxuXTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZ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LGVBQU87QUFBQSxVQUNMLFFBQVEsS0FBSztBQUFBLFVBQ2IsT0FBTyxLQUFLO0FBQUEsVUFDWixPQUFPLEtBQUs7QUFBQSxVQUNaLFdBQVcsS0FBSztBQUFBLFVBQ2hCLE9BQU8sS0FBSyxXQUFXLGFBQWEsSUFBSTtBQUFBLFVBQ3hDLE9BQU8sS0FBSztBQUFBLFVBQ1osZUFBZSxPQUFPLEtBQUssY0FBYyxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQ25ELFdBQVcsS0FBSztBQUFBLFVBQ2hCLGlCQUFpQixLQUFLO0FBQUEsVUFDdEIsZUFBZSxLQUFLO0FBQUEsVUFDcEIsYUFBYSxLQUFLO0FBQUEsVUFDbEIsZ0JBQWdCLEtBQUs7QUFBQSxVQUNyQixhQUFhLEtBQUs7QUFBQSxVQUNsQixRQUFRLFdBQVcsZUFBZTtBQUFBLFFBQ3BDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixZQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxlQUFPLFlBQVksTUFBUTtBQUN6QixnQkFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFNBQVM7QUFDbkMscUJBQVcsZUFBZSxFQUFFO0FBQzVCLHVCQUFhO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxTQUFTO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxVQUFVO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFFBQVE7QUFDTixtQkFBVyxhQUFhO0FBQUEsTUFDMUI7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixtQkFBVyxnQkFBZ0I7QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFDZCxTQUFLO0FBQUEsRUFDUDtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
