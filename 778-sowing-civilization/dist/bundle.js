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

  // ../tmp/pf-build-phaser-shim-SN7gFr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-SN7gFr/phaser-global-shim.cjs"(exports, module) {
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
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "sowing_civilization_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_neolithic.mp3",
        click: "assets/audio/click.wav",
        build: "assets/audio/build.wav",
        harvest: "assets/audio/harvest.wav",
        pottery: "assets/audio/pottery.wav",
        flood: "assets/audio/flood.wav",
        drought: "assets/audio/drought.wav",
        law: "assets/audio/law.wav",
        dance: "assets/audio/dance.wav",
        warning: "assets/audio/warning.wav",
        victory: "assets/audio/victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, volume = 0.7) {
      this.manager.unlock();
      this.manager.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/config.ts
  var WORLD_WIDTH = 2048;
  var WORLD_HEIGHT = 1024;
  var SEASON_DURATION_SEC = 10;
  var SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
  var ERA_NAMES = {
    1: "Era I: Early Foraging",
    2: "Era II: First Granaries",
    3: "Era III: Village Growth",
    4: "Era IV: Science & Art"
  };
  var BUILDINGS = {
    wheat_plot: {
      type: "wheat_plot",
      name: "Wheat & Rice Plot",
      shortName: "Wheat Plot",
      spriteKey: "wheat_plot",
      cost: 20,
      upgradeCost: 30,
      labor: 4,
      description: "High calories (+18/szn), narrows diet & adds labor",
      affinityBonus: "riverbank"
    },
    foraging_grove: {
      type: "foraging_grove",
      name: "Foraging Grove",
      shortName: "Forage Grove",
      spriteKey: "foraging_grove",
      cost: 15,
      upgradeCost: 24,
      labor: 3,
      description: "+8 Grain/szn, +16 Diet Diversity, eases stress",
      affinityBonus: "outskirts"
    },
    pottery_kiln: {
      type: "pottery_kiln",
      name: "Pottery Kiln",
      shortName: "Pottery Kiln",
      spriteKey: "pottery_kiln",
      cost: 30,
      upgradeCost: 42,
      labor: 3,
      description: "+120 Storage, cuts grain spoilage, +6 Diet",
      affinityBonus: "central"
    },
    irrigation_canal: {
      type: "irrigation_canal",
      name: "Irrigation Canal",
      shortName: "Canal",
      spriteKey: "irrigation_canal",
      cost: 35,
      upgradeCost: 48,
      labor: 3,
      description: "Shields 2 farms from Drought & boosts yields +20%",
      affinityBonus: "riverbank"
    },
    sanitation_well: {
      type: "sanitation_well",
      name: "Sanitation Well",
      shortName: "Clean Well",
      spriteKey: "sanitation_well",
      cost: 28,
      upgradeCost: 40,
      labor: 2,
      description: "+24 Sanitation to stop crowd-borne disease",
      affinityBonus: "central"
    }
  };
  var HEARTH_POS = { x: 1024, y: 385 };
  var MONUMENT_POS = { x: 1024, y: 195 };
  var HUT_SLOTS = [
    { x: 890, y: 418, popThreshold: 10 },
    { x: 1158, y: 418, popThreshold: 18 },
    { x: 950, y: 472, popThreshold: 28 },
    { x: 1098, y: 472, popThreshold: 38 },
    { x: 810, y: 365, popThreshold: 50 },
    { x: 1245, y: 365, popThreshold: 60 }
  ];
  function createInitialPlots() {
    return [
      // Riverbank fertile plots (north of the winding river)
      { id: "P1", x: 385, y: 422, affinity: "riverbank", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P2", x: 635, y: 515, affinity: "riverbank", building: "wheat_plot", level: 1, enrichedSeasons: 0 },
      { id: "P3", x: 905, y: 580, affinity: "riverbank", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P4", x: 1205, y: 585, affinity: "riverbank", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P5", x: 1485, y: 622, affinity: "riverbank", building: null, level: 1, enrichedSeasons: 0 },
      // Central plain plots
      { id: "P6", x: 660, y: 345, affinity: "central", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P7", x: 840, y: 270, affinity: "central", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P8", x: 1210, y: 270, affinity: "central", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P9", x: 1385, y: 360, affinity: "central", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P10", x: 720, y: 432, affinity: "central", building: null, level: 1, enrichedSeasons: 0 },
      // Outskirts lush foraging groves
      { id: "P11", x: 375, y: 282, affinity: "outskirts", building: "foraging_grove", level: 1, enrichedSeasons: 0 },
      { id: "P12", x: 1645, y: 315, affinity: "outskirts", building: null, level: 1, enrichedSeasons: 0 },
      { id: "P13", x: 1685, y: 495, affinity: "outskirts", building: null, level: 1, enrichedSeasons: 0 }
    ];
  }

  // src/hud.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    sim;
    audio;
    hudLayer = byId("hud-layer");
    titleOverlay = byId("title-overlay");
    endOverlay = byId("end-overlay");
    btnStart = byId("btn-start");
    btnRestart = byId("btn-restart");
    btnContinue = byId("btn-continue");
    valGrain = byId("val-grain");
    barGrain = byId("bar-grain");
    gaugeGrain = byId("gauge-grain");
    valPop = byId("val-pop");
    barPop = byId("bar-pop");
    valHealth = byId("val-health");
    barHealth = byId("bar-health");
    gaugeHealth = byId("gauge-health");
    valDiversity = byId("val-diversity");
    barDiversity = byId("bar-diversity");
    gaugeDiversity = byId("gauge-diversity");
    valMorale = byId("val-morale");
    barMorale = byId("bar-morale");
    valUnrest = byId("val-unrest");
    barUnrest = byId("bar-unrest");
    gaugeUnrest = byId("gauge-unrest");
    valEra = byId("val-era");
    valSeason = byId("val-season");
    barSeason = byId("bar-season");
    valGoal = byId("val-goal");
    eventBanner = byId("event-banner");
    eventText = byId("event-text");
    btnSpeed = byId("btn-speed");
    btnPause = byId("btn-pause");
    btnMute = byId("btn-mute");
    btnStrictLaws = byId("btn-strict-laws");
    labelStrictLaws = byId("label-strict-laws");
    btnHarvestDance = byId("btn-harvest-dance");
    labelHarvestDance = byId("label-harvest-dance");
    plotCard = byId("plot-card");
    plotCardTitle = byId("plot-card-title");
    plotCardDesc = byId("plot-card-desc");
    btnPlotUpgrade = byId("btn-plot-upgrade");
    btnPlotClear = byId("btn-plot-clear");
    btnPlotClose = byId("btn-plot-close");
    endKicker = byId("end-kicker");
    endTitle = byId("end-title");
    endDesc = byId("end-desc");
    buildButtons;
    sceneReady = false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.buildButtons = Array.from(document.querySelectorAll(".build-btn"));
      this.bindEvents();
      this.render(this.sim.state);
    }
    setSceneReady() {
      this.sceneReady = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Begin Settlement";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.sceneReady) return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.startGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (!this.sceneReady) return;
        if (e.target === this.titleOverlay) {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.sim.startGame();
        }
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.reset(true);
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.continueSandbox();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.toggleSpeed();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.togglePause();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
        this.btnMute.classList.toggle("active", muted);
      });
      for (const btn of this.buildButtons) {
        btn.addEventListener("click", () => {
          const type = btn.dataset.build;
          if (!type) return;
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.sim.selectBuild(type);
        });
      }
      this.btnStrictLaws.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.toggleStrictLaws();
      });
      this.btnHarvestDance.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerHarvestDance();
      });
      this.btnPlotUpgrade.addEventListener("click", () => {
        const id = this.sim.state.selectedPlotId;
        if (!id) return;
        if (this.sim.upgradePlot(id)) {
          this.audio.playSfx("build");
        } else {
          this.audio.playSfx("warning", 0.45);
        }
      });
      this.btnPlotClear.addEventListener("click", () => {
        const id = this.sim.state.selectedPlotId;
        if (!id) return;
        if (this.sim.clearPlot(id)) {
          this.audio.playSfx("click");
        }
      });
      this.btnPlotClose.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.sim.selectPlot(null);
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          if (this.sceneReady) {
            this.audio.unlockAndStartBgm();
            this.audio.playSfx("click");
            this.sim.startGame();
          }
          return;
        }
        if (this.sim.state.screen !== "playing") return;
        const buildOrder = [
          "wheat_plot",
          "foraging_grove",
          "pottery_kiln",
          "irrigation_canal",
          "sanitation_well"
        ];
        if (e.key >= "1" && e.key <= "5") {
          const idx = Number(e.key) - 1;
          this.audio.playSfx("click");
          this.sim.selectBuild(buildOrder[idx]);
        } else if (e.key === " ") {
          e.preventDefault();
          this.sim.togglePause();
        } else if (e.key.toLowerCase() === "l") {
          this.sim.toggleStrictLaws();
        } else if (e.key.toLowerCase() === "h") {
          this.sim.triggerHarvestDance();
        } else if (e.key.toLowerCase() === "m") {
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? "MUTE" : "SFX";
          this.btnMute.classList.toggle("active", muted);
        } else if (e.key === "Escape") {
          this.sim.selectPlot(null);
          this.sim.selectBuild(null);
        }
      });
      this.sim.events.on("stateChanged", (state) => this.render(state));
    }
    updateSeasonBar(progress) {
      this.barSeason.style.width = `${Math.round(progress * 100)}%`;
    }
    render(s) {
      this.titleOverlay.classList.toggle("hidden", s.screen !== "title");
      this.hudLayer.classList.toggle("hidden", s.screen === "title");
      const isEnd = s.screen === "victory" || s.screen === "gameover";
      this.endOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        if (s.screen === "victory") {
          this.endKicker.textContent = "Era IV Achieved";
          this.endTitle.textContent = "Science & Art Unlocked!";
          this.endDesc.textContent = s.endReason;
          this.btnContinue.classList.remove("hidden");
        } else {
          this.endKicker.textContent = `Year ${s.year} \xB7 ${s.season}`;
          this.endTitle.textContent = "Settlement Collapsed";
          this.endDesc.textContent = s.endReason;
          this.btnContinue.classList.add("hidden");
        }
      }
      const deltaSign = s.lastGrainDelta >= 0 ? `+${s.lastGrainDelta}` : `${s.lastGrainDelta}`;
      this.valGrain.textContent = `${Math.round(s.grain)}/${s.maxGrain} (${deltaSign})`;
      this.barGrain.style.width = `${Math.min(100, Math.round(s.grain / Math.max(1, s.maxGrain) * 100))}%`;
      this.gaugeGrain.classList.toggle("alert", s.grain < 18);
      this.valPop.textContent = `${s.population} (${s.laborUsed}/${s.laborCapacity} Lab)`;
      this.barPop.style.width = `${Math.min(100, Math.round(s.population / 55 * 100))}%`;
      this.valHealth.textContent = `${s.health}%`;
      this.barHealth.style.width = `${s.health}%`;
      this.barHealth.style.background = s.health < 45 ? "#D94B3D" : s.health < 65 ? "#D99B43" : "#6E8B4E";
      this.gaugeHealth.classList.toggle("alert", s.health < 42 || s.outbreakActive);
      this.valDiversity.textContent = `${s.diversity}%`;
      this.barDiversity.style.width = `${s.diversity}%`;
      this.barDiversity.style.background = s.diversity < 45 ? "#D94B3D" : "#5EA37A";
      this.gaugeDiversity.classList.toggle("alert", s.diversity < 40);
      this.valMorale.textContent = `${s.morale}%`;
      this.barMorale.style.width = `${s.morale}%`;
      this.barMorale.style.background = s.morale < 42 ? "#D94B3D" : "#E08A4B";
      this.valUnrest.textContent = `${s.unrest}%`;
      this.barUnrest.style.width = `${s.unrest}%`;
      this.gaugeUnrest.classList.toggle("alert", s.unrest >= 60);
      this.valEra.textContent = s.eraName;
      this.valSeason.textContent = `Yr ${s.year} \xB7 ${s.season}`;
      this.barSeason.style.width = `${Math.round(s.seasonProgress * 100)}%`;
      this.valGoal.innerHTML = this.sim.getGoalText();
      this.btnSpeed.textContent = `${s.speed}x`;
      this.btnSpeed.classList.toggle("active", s.speed === 2);
      this.btnPause.textContent = s.paused ? "PLAY" : "||";
      this.btnPause.classList.toggle("active", s.paused);
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.classList.toggle("active", muted);
      if (s.activeEvent) {
        this.eventBanner.className = "event-banner visible";
        if (s.activeEvent.type === "flood") this.eventBanner.classList.add("flood");
        else if (s.activeEvent.type === "drought") this.eventBanner.classList.add("drought");
        else if (s.activeEvent.type === "dance") this.eventBanner.classList.add("dance");
        else if (s.activeEvent.type === "outbreak" || s.activeEvent.type === "unrest") {
          this.eventBanner.classList.add("danger");
        }
        this.eventText.innerHTML = `<strong>${s.activeEvent.title}</strong> \u2014 ${s.activeEvent.message}`;
      } else {
        this.eventBanner.className = "event-banner";
      }
      for (const btn of this.buildButtons) {
        const type = btn.dataset.build;
        const def = BUILDINGS[type];
        btn.classList.toggle("selected", s.selectedBuild === type);
        btn.classList.toggle("disabled", s.grain < def.cost);
      }
      this.btnStrictLaws.classList.toggle("active", s.strictLaws);
      this.labelStrictLaws.textContent = s.strictLaws ? "Strict Laws: ON" : "Strict Laws: OFF";
      const danceBlocked = s.harvestDanceCooldown > 0 || s.grain < 22;
      this.btnHarvestDance.classList.toggle("disabled", danceBlocked);
      if (s.harvestDanceSeasons > 0) {
        this.labelHarvestDance.textContent = `Active (${s.harvestDanceSeasons} szn left)`;
      } else if (s.harvestDanceCooldown > 0) {
        this.labelHarvestDance.textContent = `Ready in ${s.harvestDanceCooldown} szn`;
      } else {
        this.labelHarvestDance.textContent = s.season === "Autumn" ? "Autumn Bonus! 22 Grain" : "22 Grain \xB7 -25% Unrest";
      }
      const selectedPlot = s.selectedPlotId ? s.plots.find((p) => p.id === s.selectedPlotId) ?? null : null;
      if (selectedPlot && selectedPlot.building) {
        const def = BUILDINGS[selectedPlot.building];
        this.plotCard.classList.add("visible");
        this.plotCardTitle.textContent = `${def.shortName} Lv.${selectedPlot.level}`;
        const siltNote = selectedPlot.enrichedSeasons > 0 ? " \xB7 Rich Silt (+40%)" : "";
        const affNote = def.affinityBonus === selectedPlot.affinity ? " \xB7 Ideal Terrain (+25%)" : "";
        this.plotCardDesc.textContent = `${def.description}${affNote}${siltNote}`;
        if (selectedPlot.level >= 2) {
          this.btnPlotUpgrade.textContent = "Max Lv";
          this.btnPlotUpgrade.disabled = true;
        } else {
          this.btnPlotUpgrade.textContent = `Up (${def.upgradeCost}g)`;
          this.btnPlotUpgrade.disabled = s.grain < def.upgradeCost;
        }
      } else {
        this.plotCard.classList.remove("visible");
      }
    }
  };

  // src/scenes/SettlementScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var SettlementScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    hud;
    plotVisuals = /* @__PURE__ */ new Map();
    hutSprites = [];
    monumentSprite;
    hearthFireGlow;
    villagers = [];
    hasWalkAnim = false;
    floodOverlay;
    droughtOverlay;
    danceParticles = [];
    riverRipples = [];
    smokePuffs = [];
    smokeTimer = 0;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    camStartX = 0;
    camStartY = 0;
    dragMoved = false;
    onResizeBound;
    onStateChangedBound;
    onSeasonTickBound;
    onBuildingChangedBound;
    onEventTriggeredBound;
    onPolicyTriggeredBound;
    onGameEndedBound;
    constructor() {
      super({ key: "SettlementScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.audio = data.audio;
      this.hud = data.hud;
      this.plotVisuals.clear();
      this.hutSprites = [];
      this.villagers = [];
      this.danceParticles = [];
      this.riverRipples = [];
      this.smokePuffs = [];
      this.smokeTimer = 0;
      this.hasWalkAnim = false;
      this.isDragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.dragMoved = false;
    }
    preload() {
      this.load.image("valley_map", "assets/backgrounds/valley_map.png");
      this.load.image("hearth", "assets/sprites/hearth.png");
      this.load.image("wheat_plot", "assets/sprites/wheat_plot.png");
      this.load.image("foraging_grove", "assets/sprites/foraging_grove.png");
      this.load.image("pottery_kiln", "assets/sprites/pottery_kiln.png");
      this.load.image("irrigation_canal", "assets/sprites/irrigation_canal.png");
      this.load.image("sanitation_well", "assets/sprites/sanitation_well.png");
      this.load.image("mudbrick_hut", "assets/sprites/mudbrick_hut.png");
      this.load.image("monument_art", "assets/sprites/monument_art.png");
      this.load.image("villager", "assets/sprites/villager.png");
      this.load.pack("villager_walk_pack", "assets/villager_walk/pack.json");
    }
    create() {
      const bg = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "valley_map");
      bg.setDepth(0);
      this.createRiverRipples();
      this.floodOverlay = this.add.graphics().setDepth(3).setAlpha(0);
      this.drawFloodWaters();
      const hearth = this.add.image(HEARTH_POS.x, HEARTH_POS.y, "hearth");
      hearth.setScale(0.76).setDepth(20);
      this.hearthFireGlow = this.add.circle(HEARTH_POS.x, HEARTH_POS.y - 6, 36, 16754740, 0.24).setDepth(21);
      this.monumentSprite = this.add.image(MONUMENT_POS.x, MONUMENT_POS.y, "monument_art").setScale(0.84).setDepth(16).setVisible(false).setAlpha(0);
      for (const slot of HUT_SLOTS) {
        const hut = this.add.image(slot.x, slot.y, "mudbrick_hut").setScale(0.46).setDepth(18).setVisible(false);
        this.hutSprites.push(hut);
      }
      for (const plot of this.sim.state.plots) {
        this.createPlotVisual(plot);
      }
      this.setupVillagerAnimation();
      this.syncVillagerCount();
      for (let i = 0; i < 18; i++) {
        const angle = i / 18 * Math.PI * 2;
        const dist = 70 + i % 3 * 34;
        const dot = this.add.circle(
          HEARTH_POS.x + Math.cos(angle) * dist,
          HEARTH_POS.y + Math.sin(angle) * dist * 0.65,
          4.5,
          16766315,
          0
        ).setDepth(42);
        this.danceParticles.push(dot);
      }
      this.droughtOverlay = this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 15244344, 0).setDepth(45);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.updateCameraLayout();
      this.setupCameraInput();
      this.onResizeBound = () => this.updateCameraLayout();
      this.scale.on("resize", this.onResizeBound);
      this.syncAllVisuals();
      this.onStateChangedBound = () => this.syncAllVisuals();
      this.onSeasonTickBound = (payload) => this.handleSeasonTick(payload);
      this.onBuildingChangedBound = (plot, action) => this.handleBuildingChanged(plot, action);
      this.onEventTriggeredBound = (evt) => this.handleEventTriggered(evt.type);
      this.onPolicyTriggeredBound = (kind) => this.handlePolicyTriggered(kind);
      this.onGameEndedBound = (victory) => {
        this.audio.playSfx(victory ? "victory" : "warning", 0.8);
      };
      this.sim.events.on("stateChanged", this.onStateChangedBound);
      this.sim.events.on("seasonTick", this.onSeasonTickBound);
      this.sim.events.on("buildingChanged", this.onBuildingChangedBound);
      this.sim.events.on("eventTriggered", this.onEventTriggeredBound);
      this.sim.events.on("policyTriggered", this.onPolicyTriggeredBound);
      this.sim.events.on("gameEnded", this.onGameEndedBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onStateChangedBound) this.sim.events.off("stateChanged", this.onStateChangedBound);
        if (this.onSeasonTickBound) this.sim.events.off("seasonTick", this.onSeasonTickBound);
        if (this.onBuildingChangedBound) this.sim.events.off("buildingChanged", this.onBuildingChangedBound);
        if (this.onEventTriggeredBound) this.sim.events.off("eventTriggered", this.onEventTriggeredBound);
        if (this.onPolicyTriggeredBound) this.sim.events.off("policyTriggered", this.onPolicyTriggeredBound);
        if (this.onGameEndedBound) this.sim.events.off("gameEnded", this.onGameEndedBound);
      });
      this.hud.setSceneReady();
    }
    setupVillagerAnimation() {
      this.hasWalkAnim = this.anims.exists("villager_walk") && this.textures.exists("villager_walk__f000");
    }
    createRiverRipples() {
      const riverPoints = [
        { x: 180, y: 555 },
        { x: 420, y: 585 },
        { x: 660, y: 665 },
        { x: 920, y: 745 },
        { x: 1180, y: 765 },
        { x: 1450, y: 815 },
        { x: 1720, y: 885 },
        { x: 1920, y: 925 }
      ];
      riverPoints.forEach((pt, idx) => {
        const line = this.add.ellipse(pt.x, pt.y, 46 + idx % 3 * 14, 7, 15399163, 0.32).setDepth(2);
        this.riverRipples.push({ line, baseX: pt.x, phase: idx * 0.9 });
      });
    }
    drawFloodWaters() {
      this.floodOverlay.clear();
      this.floodOverlay.fillStyle(3963529, 0.36);
      this.floodOverlay.fillEllipse(420, 505, 360, 120);
      this.floodOverlay.fillEllipse(760, 585, 420, 130);
      this.floodOverlay.fillEllipse(1150, 640, 440, 135);
      this.floodOverlay.fillEllipse(1520, 695, 420, 135);
    }
    createPlotVisual(plot) {
      const ring = this.add.graphics().setDepth(8);
      const siltGlow = this.add.circle(plot.x, plot.y + 8, 66, 7244622, 0).setDepth(7);
      const affinityLabel = plot.affinity === "riverbank" ? "Fertile Silt" : plot.affinity === "outskirts" ? "Wild Grove" : "Village Plot";
      const affinityHint = this.add.text(plot.x, plot.y + 44, affinityLabel, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#FDF5E6",
        backgroundColor: "rgba(42, 26, 18, 0.72)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(12);
      const levelBadge = this.add.text(plot.x + 48, plot.y - 44, "Lv.2", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFF7E0",
        backgroundColor: "#C85A32",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(32).setVisible(false);
      const hitZone = this.add.zone(plot.x, plot.y, 132, 108).setInteractive({ useHandCursor: true }).setDepth(35);
      hitZone.on("pointerup", () => {
        if (this.dragMoved) return;
        this.onPlotClicked(plot.id);
      });
      hitZone.on("pointerover", () => {
        this.drawPlotRing(plot, true);
      });
      hitZone.on("pointerout", () => {
        this.drawPlotRing(plot, false);
      });
      this.plotVisuals.set(plot.id, {
        plotId: plot.id,
        ring,
        hitZone,
        sprite: null,
        levelBadge,
        affinityHint,
        siltGlow
      });
    }
    drawPlotRing(plot, hovered) {
      const vis = this.plotVisuals.get(plot.id);
      if (!vis) return;
      const isSelected = this.sim.state.selectedPlotId === plot.id;
      const g = vis.ring;
      g.clear();
      if (plot.building === null) {
        const fillAlpha = hovered ? 0.34 : 0.16;
        const strokeColor = plot.affinity === "riverbank" ? 6210262 : plot.affinity === "outskirts" ? 9287776 : 15120460;
        g.fillStyle(2759186, fillAlpha);
        g.fillEllipse(plot.x, plot.y + 8, 124, 74);
        g.lineStyle(hovered ? 3.5 : 2, hovered ? 16773304 : strokeColor, hovered ? 0.95 : 0.72);
        g.strokeEllipse(plot.x, plot.y + 8, 124, 74);
      } else if (hovered || isSelected) {
        g.lineStyle(isSelected ? 4 : 2.5, isSelected ? 16766315 : 16115400, 0.95);
        g.strokeEllipse(plot.x, plot.y + 12, 134, 80);
      }
    }
    onPlotClicked(plotId) {
      if (this.sim.state.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const plot = this.sim.state.plots.find((p) => p.id === plotId);
      if (!plot) return;
      if (plot.building === null) {
        const buildType = this.sim.state.selectedBuild;
        if (buildType) {
          const ok = this.sim.buildOnPlot(plotId, buildType);
          if (!ok) {
            this.audio.playSfx("warning", 0.45);
            this.spawnFloatingText(plot.x, plot.y - 24, "Need more Grain!", "#FF9E8A");
          }
        }
      } else {
        this.audio.playSfx("click");
        this.sim.selectPlot(this.sim.state.selectedPlotId === plotId ? null : plotId);
      }
    }
    handleBuildingChanged(plot, action) {
      if (action === "build" || action === "upgrade") {
        if (plot.building === "pottery_kiln") {
          this.audio.playSfx("pottery", 0.75);
        } else {
          this.audio.playSfx("build", 0.75);
        }
        const def = plot.building ? BUILDINGS[plot.building] : null;
        this.spawnFloatingText(
          plot.x,
          plot.y - 46,
          action === "build" ? `${def?.shortName ?? "Built"}!` : "Upgraded Lv.2!",
          "#FFE49E"
        );
      } else {
        this.spawnFloatingText(plot.x, plot.y - 36, "Plot Cleared", "#E6D4B8");
      }
      this.syncAllVisuals();
    }
    handleSeasonTick(payload) {
      if (payload.plotYields.length > 0) {
        this.audio.playSfx("harvest", 0.45);
      }
      for (const item of payload.plotYields) {
        const plot = this.sim.state.plots.find((p) => p.id === item.plotId);
        if (plot) {
          this.spawnFloatingText(plot.x, plot.y - 34, `+${item.amount} Grain`, "#F7D36B");
        }
      }
      if (payload.popDelta !== 0) {
        const color = payload.popDelta > 0 ? "#A8E695" : "#FF8A7A";
        const sign = payload.popDelta > 0 ? `+${payload.popDelta}` : `${payload.popDelta}`;
        this.spawnFloatingText(HEARTH_POS.x, HEARTH_POS.y - 54, `${sign} Pop`, color);
      }
    }
    handleEventTriggered(type) {
      if (type === "flood") this.audio.playSfx("flood", 0.72);
      else if (type === "drought") this.audio.playSfx("drought", 0.68);
      else if (type === "outbreak" || type === "unrest") this.audio.playSfx("warning", 0.7);
      else if (type === "era") this.audio.playSfx("victory", 0.68);
    }
    handlePolicyTriggered(kind) {
      if (kind === "dance") {
        this.audio.playSfx("dance", 0.8);
        this.spawnFloatingText(HEARTH_POS.x, HEARTH_POS.y - 72, "Harvest Dance!", "#FFE27A");
      } else {
        this.audio.playSfx("law", 0.72);
        this.spawnFloatingText(
          HEARTH_POS.x,
          HEARTH_POS.y - 72,
          kind === "laws_on" ? "Strict Laws Enacted" : "Laws Eased",
          kind === "laws_on" ? "#FF9A7A" : "#BFE6A8"
        );
      }
    }
    syncAllVisuals() {
      const s = this.sim.state;
      for (const plot of s.plots) {
        const vis = this.plotVisuals.get(plot.id);
        if (!vis) continue;
        this.drawPlotRing(plot, false);
        vis.affinityHint.setVisible(plot.building === null);
        vis.siltGlow.setAlpha(plot.enrichedSeasons > 0 ? 0.28 : 0);
        if (plot.building) {
          const key = BUILDINGS[plot.building].spriteKey;
          if (!vis.sprite || vis.sprite.texture.key !== key) {
            vis.sprite?.destroy();
            const img = this.add.image(plot.x, plot.y - 4, key).setDepth(15 + Math.round(plot.y / 80));
            img.setScale(0.1);
            this.tweens.add({
              targets: img,
              scale: plot.level === 2 ? 0.62 : 0.56,
              duration: 240,
              ease: "Back.easeOut"
            });
            vis.sprite = img;
          } else {
            vis.sprite.setScale(plot.level === 2 ? 0.62 : 0.56);
          }
          vis.levelBadge.setVisible(plot.level >= 2);
        } else {
          if (vis.sprite) {
            vis.sprite.destroy();
            vis.sprite = null;
          }
          vis.levelBadge.setVisible(false);
        }
      }
      HUT_SLOTS.forEach((slot, idx) => {
        const hut = this.hutSprites[idx];
        if (!hut) return;
        const shouldShow = s.population >= slot.popThreshold;
        if (shouldShow && !hut.visible) {
          hut.setVisible(true).setScale(0.1);
          this.tweens.add({
            targets: hut,
            scale: 0.46,
            duration: 320,
            ease: "Back.easeOut"
          });
        } else if (!shouldShow && hut.visible) {
          hut.setVisible(false);
        }
      });
      const showMonument = s.era >= 4;
      if (showMonument && !this.monumentSprite.visible) {
        this.monumentSprite.setVisible(true).setAlpha(0).setScale(0.4);
        this.tweens.add({
          targets: this.monumentSprite,
          alpha: 1,
          scale: 0.86,
          duration: 700,
          ease: "Back.easeOut"
        });
      } else if (!showMonument && this.monumentSprite.visible) {
        this.monumentSprite.setVisible(false);
      }
      this.tweens.add({
        targets: this.floodOverlay,
        alpha: s.floodActive ? 1 : 0,
        duration: 500
      });
      this.tweens.add({
        targets: this.droughtOverlay,
        alpha: s.droughtActive ? 0.16 : 0,
        duration: 500
      });
      this.syncVillagerCount();
    }
    syncVillagerCount() {
      const desired = Math.max(6, Math.min(18, Math.round(this.sim.state.population * 0.35)));
      while (this.villagers.length < desired) {
        const angle = Math.random() * Math.PI * 2;
        const startX = HEARTH_POS.x + Math.cos(angle) * 90;
        const startY = HEARTH_POS.y + Math.sin(angle) * 55;
        const sprite = this.add.sprite(startX, startY, this.hasWalkAnim ? "villager_walk__f000" : "villager").setOrigin(0.5, this.hasWalkAnim ? 0.9922 : 0.85).setScale(0.24).setDepth(28);
        if (this.hasWalkAnim) {
          sprite.play("villager_walk");
        }
        const agent = {
          sprite,
          targetX: startX,
          targetY: startY,
          speed: 44 + Math.random() * 24,
          waitTimer: Math.random() * 1.2
        };
        this.pickNextTarget(agent);
        this.villagers.push(agent);
      }
      while (this.villagers.length > desired) {
        const removed = this.villagers.pop();
        removed?.sprite.destroy();
      }
    }
    pickNextTarget(agent) {
      const activePlots = this.sim.state.plots.filter((p) => p.building !== null);
      if (activePlots.length > 0 && Math.random() < 0.72) {
        const chosen = activePlots[Math.floor(Math.random() * activePlots.length)];
        agent.targetX = chosen.x + (Math.random() - 0.5) * 64;
        agent.targetY = chosen.y + (Math.random() - 0.5) * 40;
      } else {
        const angle = Math.random() * Math.PI * 2;
        agent.targetX = HEARTH_POS.x + Math.cos(angle) * (60 + Math.random() * 75);
        agent.targetY = HEARTH_POS.y + Math.sin(angle) * (40 + Math.random() * 48);
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#2A1A12",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    setupCameraInput() {
      this.input.on("pointerdown", (pointer) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
          const zoom = this.cameras.main.zoom;
          this.cameras.main.scrollX = this.camStartX - dx / zoom;
          this.cameras.main.scrollY = this.camStartY - dy / zoom;
        }
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      this.input.on(
        "wheel",
        (_pointer, _gos, _dx, dy) => {
          const cam = this.cameras.main;
          const minZoom = this.getFitZoom();
          const next = import_phaser.default.Math.Clamp(cam.zoom - dy * 8e-4, minZoom, minZoom * 1.85);
          cam.setZoom(next);
        }
      );
    }
    getFitZoom() {
      const w = Math.max(320, this.scale.width);
      const h = Math.max(240, this.scale.height);
      return Math.max(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = this.getFitZoom();
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.48);
    }
    update(time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.sim.step(dt);
      this.hud.updateSeasonBar(this.sim.state.seasonProgress);
      const pulse = 0.22 + Math.sin(time * 7e-3) * 0.06;
      this.hearthFireGlow.setAlpha(pulse).setScale(1 + Math.sin(time * 0.011) * 0.07);
      for (const r of this.riverRipples) {
        r.line.x = r.baseX + Math.sin(time * 14e-4 + r.phase) * 26;
        r.line.alpha = 0.2 + (Math.sin(time * 2e-3 + r.phase) * 0.5 + 0.5) * 0.24;
      }
      this.smokeTimer += dt;
      if (this.smokeTimer >= 0.45) {
        this.smokeTimer = 0;
        this.spawnSmoke(HEARTH_POS.x, HEARTH_POS.y - 18, 15918028);
        for (const p of this.sim.state.plots) {
          if (p.building === "pottery_kiln") {
            this.spawnSmoke(p.x + 12, p.y - 44, 14205861);
          }
        }
      }
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const s = this.smokePuffs[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.puff.destroy();
          this.smokePuffs.splice(i, 1);
        } else {
          const t = s.life / s.maxLife;
          s.puff.x += s.vx * dt;
          s.puff.y += s.vy * dt;
          s.puff.setScale(0.6 + t * 1.4);
          s.puff.setAlpha((1 - t) * 0.34);
        }
      }
      const danceActive = this.sim.state.harvestDanceSeasons > 0;
      this.danceParticles.forEach((dot, i) => {
        if (danceActive) {
          const a = time * 18e-4 + i / this.danceParticles.length * Math.PI * 2;
          const rad = 75 + Math.sin(time * 3e-3 + i) * 28;
          dot.setPosition(
            HEARTH_POS.x + Math.cos(a) * rad,
            HEARTH_POS.y + Math.sin(a) * rad * 0.65 - 8
          );
          dot.setAlpha(0.55 + Math.sin(time * 8e-3 + i) * 0.35);
        } else {
          dot.setAlpha(0);
        }
      });
      const speedMult = this.sim.state.harvestDanceSeasons > 0 ? 1.3 : 1;
      for (const v of this.villagers) {
        if (v.waitTimer > 0) {
          v.waitTimer -= dt;
          continue;
        }
        const dx = v.targetX - v.sprite.x;
        const dy = v.targetY - v.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          v.waitTimer = 0.6 + Math.random() * 1.4;
          this.pickNextTarget(v);
        } else {
          const step = v.speed * speedMult * dt;
          v.sprite.x += dx / dist * step;
          v.sprite.y += dy / dist * step;
          v.sprite.setFlipX(dx < 0);
          if (!this.hasWalkAnim) {
            v.sprite.y += Math.sin(time * 0.015 + v.speed) * 0.25;
          }
          v.sprite.setDepth(16 + Math.round(v.sprite.y / 40));
        }
      }
    }
    spawnSmoke(x, y, color) {
      if (this.smokePuffs.length > 26) return;
      const puff = this.add.circle(x + (Math.random() - 0.5) * 10, y, 7, color, 0.32).setDepth(36);
      this.smokePuffs.push({
        puff,
        vx: 8 + Math.random() * 8,
        vy: -22 - Math.random() * 10,
        life: 0,
        maxLife: 2.2
      });
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var SettlementSim = class {
    events = new eventemitter3_default();
    state;
    seasonElapsed = 0;
    constructor() {
      this.state = this.createInitialState();
    }
    createInitialState() {
      const plots = createInitialPlots();
      const state = {
        screen: "title",
        year: 1,
        seasonIndex: 0,
        season: "Spring",
        seasonProgress: 0,
        era: 1,
        eraName: ERA_NAMES[1],
        score: 120,
        grain: 55,
        maxGrain: 120,
        lastGrainDelta: 12,
        population: 12,
        laborUsed: 7,
        laborCapacity: 12,
        sanitation: 84,
        health: 82,
        diversity: 74,
        morale: 76,
        unrest: 8,
        strictLaws: false,
        harvestDanceSeasons: 0,
        harvestDanceCooldown: 0,
        droughtActive: false,
        floodActive: false,
        outbreakActive: false,
        plots,
        selectedBuild: "wheat_plot",
        selectedPlotId: null,
        activeEvent: null,
        endReason: "",
        sandboxContinued: false,
        speed: 1,
        paused: false
      };
      this.recomputeCapacities(state);
      return state;
    }
    reset(startImmediately = false) {
      this.seasonElapsed = 0;
      this.state = this.createInitialState();
      if (startImmediately) {
        this.state.screen = "playing";
      }
      this.events.emit("stateChanged", this.state);
    }
    startGame() {
      if (this.state.screen === "title") {
        this.state.screen = "playing";
        this.events.emit("stateChanged", this.state);
      }
    }
    continueSandbox() {
      if (this.state.screen === "victory") {
        this.state.screen = "playing";
        this.state.sandboxContinued = true;
        this.events.emit("stateChanged", this.state);
      }
    }
    togglePause() {
      this.state.paused = !this.state.paused;
      this.events.emit("stateChanged", this.state);
    }
    toggleSpeed() {
      this.state.speed = this.state.speed === 1 ? 2 : 1;
      this.events.emit("stateChanged", this.state);
    }
    selectBuild(type) {
      this.state.selectedBuild = this.state.selectedBuild === type ? null : type;
      if (this.state.selectedBuild) {
        this.state.selectedPlotId = null;
      }
      this.events.emit("stateChanged", this.state);
    }
    selectPlot(plotId) {
      this.state.selectedPlotId = plotId;
      this.events.emit("stateChanged", this.state);
    }
    countBuildings(type) {
      return this.state.plots.reduce((acc, p) => acc + (p.building === type ? p.level : 0), 0);
    }
    countPlotType(type) {
      return this.state.plots.filter((p) => p.building === type).length;
    }
    buildOnPlot(plotId, type) {
      if (this.state.screen !== "playing") return false;
      const plot = this.state.plots.find((p) => p.id === plotId);
      if (!plot || plot.building !== null) return false;
      const def = BUILDINGS[type];
      if (this.state.grain < def.cost) return false;
      this.state.grain -= def.cost;
      plot.building = type;
      plot.level = 1;
      this.recomputeCapacities(this.state);
      this.checkEraProgress();
      this.events.emit("buildingChanged", plot, "build");
      this.events.emit("stateChanged", this.state);
      return true;
    }
    upgradePlot(plotId) {
      if (this.state.screen !== "playing") return false;
      const plot = this.state.plots.find((p) => p.id === plotId);
      if (!plot || !plot.building || plot.level >= 2) return false;
      const def = BUILDINGS[plot.building];
      if (this.state.grain < def.upgradeCost) return false;
      this.state.grain -= def.upgradeCost;
      plot.level = 2;
      this.recomputeCapacities(this.state);
      this.checkEraProgress();
      this.events.emit("buildingChanged", plot, "upgrade");
      this.events.emit("stateChanged", this.state);
      return true;
    }
    clearPlot(plotId) {
      if (this.state.screen !== "playing") return false;
      const plot = this.state.plots.find((p) => p.id === plotId);
      if (!plot || !plot.building) return false;
      const def = BUILDINGS[plot.building];
      this.state.grain = Math.min(this.state.maxGrain, this.state.grain + Math.round(def.cost * 0.5));
      plot.building = null;
      plot.level = 1;
      this.state.selectedPlotId = null;
      this.recomputeCapacities(this.state);
      this.events.emit("buildingChanged", plot, "clear");
      this.events.emit("stateChanged", this.state);
      return true;
    }
    toggleStrictLaws() {
      if (this.state.screen !== "playing") return;
      this.state.strictLaws = !this.state.strictLaws;
      this.events.emit("policyTriggered", this.state.strictLaws ? "laws_on" : "laws_off");
      this.events.emit("stateChanged", this.state);
    }
    triggerHarvestDance() {
      if (this.state.screen !== "playing") return false;
      if (this.state.harvestDanceCooldown > 0 || this.state.grain < 22) return false;
      this.state.grain -= 22;
      this.state.harvestDanceSeasons = 2;
      this.state.harvestDanceCooldown = 3;
      this.state.unrest = clamp(this.state.unrest - 25, 0, 100);
      this.state.morale = clamp(this.state.morale + 20, 0, 100);
      const evt = {
        type: "dance",
        title: "Harvest Dance!",
        message: "Drums & autumn fires lift spirits! -25% Unrest, +25% work speed for 2 seasons.",
        remainingSeasons: 2
      };
      this.state.activeEvent = evt;
      this.events.emit("policyTriggered", "dance");
      this.events.emit("eventTriggered", evt);
      this.events.emit("stateChanged", this.state);
      return true;
    }
    step(dtSeconds) {
      if (this.state.screen !== "playing" || this.state.paused) return;
      const scaled = dtSeconds * this.state.speed;
      this.seasonElapsed += scaled;
      while (this.seasonElapsed >= SEASON_DURATION_SEC) {
        this.seasonElapsed -= SEASON_DURATION_SEC;
        this.advanceSeason();
        if (this.state.screen !== "playing") break;
      }
      this.state.seasonProgress = clamp(this.seasonElapsed / SEASON_DURATION_SEC, 0, 1);
    }
    recomputeCapacities(s) {
      const kilns = s.plots.reduce((acc, p) => acc + (p.building === "pottery_kiln" ? p.level : 0), 0);
      s.maxGrain = 120 + kilns * 120;
      s.grain = clamp(s.grain, 0, s.maxGrain);
      s.laborCapacity = Math.max(8, Math.floor(s.population));
      s.laborUsed = s.plots.reduce((acc, p) => {
        if (!p.building) return acc;
        return acc + BUILDINGS[p.building].labor + (p.level > 1 ? 2 : 0);
      }, 0);
    }
    advanceSeason() {
      const s = this.state;
      s.seasonIndex = (s.seasonIndex + 1) % 4;
      if (s.seasonIndex === 0) {
        s.year += 1;
      }
      s.season = SEASONS[s.seasonIndex];
      if (s.harvestDanceSeasons > 0) s.harvestDanceSeasons -= 1;
      if (s.harvestDanceCooldown > 0) s.harvestDanceCooldown -= 1;
      if (s.activeEvent) {
        s.activeEvent.remainingSeasons -= 1;
        if (s.activeEvent.remainingSeasons <= 0) {
          s.activeEvent = null;
        }
      }
      s.floodActive = false;
      s.droughtActive = false;
      if (s.season === "Spring" && s.year >= 2 && s.year % 2 === 0) {
        s.floodActive = true;
        for (const p of s.plots) {
          if (p.affinity === "riverbank") {
            p.enrichedSeasons = 3;
          }
        }
        const evt = {
          type: "flood",
          title: "River Flood!",
          message: "Rising waters wash unprotected riverbank crops (-40% now), but enrich silt (+40% for 3 seasons)!",
          remainingSeasons: 1
        };
        s.activeEvent = evt;
        this.events.emit("eventTriggered", evt);
      } else if (s.season === "Summer" && s.year >= 2 && s.year % 2 === 1) {
        s.droughtActive = true;
        const evt = {
          type: "drought",
          title: "Prolonged Drought!",
          message: "Parched summer winds wither un-irrigated farms (-70%). Irrigation Canals protect crops!",
          remainingSeasons: 1
        };
        s.activeEvent = evt;
        this.events.emit("eventTriggered", evt);
      }
      this.recomputeCapacities(s);
      const laborEff = s.laborUsed > 0 ? clamp(s.laborCapacity / s.laborUsed, 0.45, 1) : 1;
      const wheatPower = this.countBuildings("wheat_plot");
      const foragePower = this.countBuildings("foraging_grove");
      const kilnPower = this.countBuildings("pottery_kiln");
      const canalPower = this.countBuildings("irrigation_canal");
      const wellPower = this.countBuildings("sanitation_well");
      let workMult = laborEff;
      if (s.strictLaws) workMult *= 1.35;
      if (s.harvestDanceSeasons > 0) workMult *= 1.25;
      if (s.morale < 35) workMult *= 0.8;
      if (s.outbreakActive) workMult *= 0.78;
      const canalBoost = 1 + Math.min(0.4, canalPower * 0.18);
      let irrigatedSlotsLeft = canalPower * 2;
      let totalProduced = 0;
      const plotYields = [];
      for (const plot of s.plots) {
        if (plot.building === "wheat_plot") {
          let y = 18 * (plot.level === 2 ? 1.55 : 1);
          if (plot.affinity === "riverbank") y *= 1.25;
          if (plot.enrichedSeasons > 0) y *= 1.4;
          y *= canalBoost;
          const isIrrigated = irrigatedSlotsLeft > 0;
          if (isIrrigated) irrigatedSlotsLeft -= 1;
          if (s.floodActive && plot.affinity === "riverbank") {
            y *= isIrrigated ? 0.8 : 0.6;
          }
          if (s.droughtActive) {
            y *= isIrrigated ? 0.9 : 0.3;
          }
          if (s.season === "Winter") y *= 0.65;
          if (s.season === "Autumn") y *= 1.15;
          const finalYield = Math.round(y * workMult);
          totalProduced += finalYield;
          plotYields.push({ plotId: plot.id, amount: finalYield });
        } else if (plot.building === "foraging_grove") {
          let y = 8.5 * (plot.level === 2 ? 1.45 : 1);
          if (plot.affinity === "outskirts") y *= 1.25;
          if (s.season === "Winter") y *= 0.8;
          const finalYield = Math.round(y * workMult);
          totalProduced += finalYield;
          plotYields.push({ plotId: plot.id, amount: finalYield });
        }
        if (plot.enrichedSeasons > 0) {
          plot.enrichedSeasons -= 1;
        }
      }
      const consumption = Math.round(s.population * 0.85);
      const spoilageRate = clamp(0.16 - kilnPower * 0.06, 0.02, 0.16);
      const spoilage = Math.round(s.grain * spoilageRate);
      const prevGrain = s.grain;
      s.grain = clamp(s.grain + totalProduced - consumption - spoilage, 0, s.maxGrain);
      s.lastGrainDelta = Math.round(s.grain - prevGrain);
      const starving = s.grain <= 0 && totalProduced < consumption;
      const diversityTarget = clamp(
        48 + foragePower * 17 + kilnPower * 6 - wheatPower * 7,
        12,
        100
      );
      s.diversity = Math.round(s.diversity + (diversityTarget - s.diversity) * 0.45);
      const crowdStrain = s.population * 0.92 + wheatPower * 3.5;
      const sanitationTarget = clamp(92 - crowdStrain + wellPower * 24, 5, 100);
      s.sanitation = Math.round(s.sanitation + (sanitationTarget - s.sanitation) * 0.45);
      let healthTarget = s.sanitation * 0.56 + s.diversity * 0.44;
      if (starving) healthTarget -= 30;
      s.health = Math.round(clamp(s.health + (healthTarget - s.health) * 0.4, 0, 100));
      if (s.health < 40) {
        if (!s.outbreakActive) {
          s.outbreakActive = true;
          const evt = {
            type: "outbreak",
            title: "Zoonotic Outbreak!",
            message: "Overcrowding & poor sanitation sparked illness! Build Clean Wells & Foraging Groves.",
            remainingSeasons: 2
          };
          s.activeEvent = evt;
          this.events.emit("eventTriggered", evt);
        }
      } else if (s.health >= 52) {
        s.outbreakActive = false;
      }
      let moraleTarget = 74 - wheatPower * 3.2 + foragePower * 4 + (s.harvestDanceSeasons > 0 ? 22 : 0) - (s.strictLaws ? 18 : 0) - (starving ? 28 : 0) - (s.outbreakActive ? 14 : 0);
      moraleTarget = clamp(moraleTarget, 5, 100);
      s.morale = Math.round(s.morale + (moraleTarget - s.morale) * 0.45);
      if (s.strictLaws) {
        s.unrest = clamp(s.unrest + (s.morale < 50 ? 11 : 7), 0, 100);
      } else if (s.morale < 35) {
        s.unrest = clamp(s.unrest + 6, 0, 100);
      } else {
        s.unrest = clamp(s.unrest - 4, 0, 100);
      }
      if (s.unrest >= 68 && (!s.activeEvent || s.activeEvent.type !== "unrest")) {
        const evt = {
          type: "unrest",
          title: "Secret Unrest Rising!",
          message: "Whispered anger spreads under harsh burdens. Ease Strict Laws or host a Harvest Dance!",
          remainingSeasons: 1
        };
        s.activeEvent = evt;
        this.events.emit("eventTriggered", evt);
      }
      let popDelta = 0;
      if (starving) {
        popDelta = -Math.max(2, Math.round(s.population * 0.14));
      } else if (s.outbreakActive) {
        popDelta = -Math.max(1, Math.round(s.population * 0.08));
      } else if (s.grain >= 18 && s.health >= 48) {
        const surplusBonus = s.grain >= 60 ? 4 : s.grain >= 32 ? 3 : 2;
        popDelta = surplusBonus + (s.harvestDanceSeasons > 0 ? 1 : 0);
      }
      s.population = Math.max(0, s.population + popDelta);
      s.score = Math.round(
        s.population * 12 + s.grain * 0.8 + s.health * 1.5 + s.diversity * 1.2 + s.era * 100
      );
      this.recomputeCapacities(s);
      this.events.emit("seasonTick", { grainDelta: s.lastGrainDelta, popDelta, plotYields });
      if (s.population <= 0) {
        s.screen = "gameover";
        s.endReason = starving ? "Famine emptied the granaries and scattered the valley settlement." : "Crowd-borne plague overwhelmed the village before sanitation could be built.";
        this.events.emit("gameEnded", false, s.endReason);
        this.events.emit("stateChanged", s);
        return;
      }
      if (s.unrest >= 100) {
        s.screen = "gameover";
        s.endReason = "Secret unrest boiled into open rebellion against harsh laws and heavy labor.";
        this.events.emit("gameEnded", false, s.endReason);
        this.events.emit("stateChanged", s);
        return;
      }
      this.checkEraProgress();
      this.events.emit("stateChanged", s);
    }
    checkEraProgress() {
      const s = this.state;
      const kilns = this.countPlotType("pottery_kiln");
      const canals = this.countPlotType("irrigation_canal");
      const wells = this.countPlotType("sanitation_well");
      if (s.era === 1 && s.population >= 20 && kilns >= 1) {
        s.era = 2;
        s.eraName = ERA_NAMES[2];
        this.emitEraBanner(2, "Clay granaries secure your surplus! Prepare Irrigation & Clean Wells.");
      } else if (s.era === 2 && s.population >= 35 && canals >= 1 && wells >= 1) {
        s.era = 3;
        s.eraName = ERA_NAMES[3];
        this.emitEraBanner(3, "Your village thrives! Balance Health, Diet & Surplus to unlock Science & Art.");
      } else if (s.era === 3 && !s.sandboxContinued && s.population >= 55 && s.grain >= 100 && s.health >= 60 && s.diversity >= 55 && s.unrest < 45) {
        s.era = 4;
        s.eraName = ERA_NAMES[4];
        s.screen = "victory";
        s.endReason = "Your balanced surplus sustained a healthy, harmonious settlement\u2014freeing minds for astronomy, carved T-pillars, and early science & art!";
        this.events.emit("eraAdvanced", 4);
        this.events.emit("gameEnded", true, s.endReason);
      }
    }
    emitEraBanner(era, message) {
      const evt = {
        type: "era",
        title: ERA_NAMES[era],
        message,
        remainingSeasons: 2
      };
      this.state.activeEvent = evt;
      this.events.emit("eraAdvanced", era);
      this.events.emit("eventTriggered", evt);
    }
    getGoalText() {
      const s = this.state;
      if (s.era === 1) {
        return `<strong>Era II Goal:</strong> Reach 20 Pop (${s.population}/20) &amp; build 1 Pottery Kiln`;
      }
      if (s.era === 2) {
        return `<strong>Era III Goal:</strong> Reach 35 Pop (${s.population}/35), 1 Canal &amp; 1 Clean Well`;
      }
      if (s.era === 3) {
        return `<strong>Civilization Goal:</strong> 55 Pop (${s.population}/55), 100 Grain, Health &ge; 60%, Diet &ge; 55%`;
      }
      return `<strong>Thriving Civilization:</strong> Science &amp; Art flourished across the river valley!`;
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new SettlementSim();
    const audio = new GameAudio();
    void audio.preload();
    const hud = new HudController(sim, audio);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#2A1A12",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [SettlementScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.scene.start("SettlementScene", { sim, audio, hud });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        const s = sim.state;
        return {
          screen: s.screen === "victory" ? "gameover" : s.screen,
          score: s.score,
          lives: s.population,
          player: {
            population: s.population,
            grain: s.grain,
            health: s.health,
            diversity: s.diversity,
            morale: s.morale,
            unrest: s.unrest,
            era: s.era
          },
          sim: s
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.render(sim.state);
      },
      pause() {
        if (!sim.state.paused) sim.togglePause();
      },
      resume() {
        if (sim.state.paused) sim.togglePause();
      },
      startGame() {
        sim.startGame();
      },
      restart() {
        sim.reset(true);
      },
      buildOnPlot(plotId, type) {
        return sim.buildOnPlot(plotId, type);
      },
      toggleStrictLaws() {
        sim.toggleStrictLaws();
      },
      triggerHarvestDance() {
        return sim.triggerHarvestDance();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVNON2dGci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL1NldHRsZW1lbnRTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBTZXR0bGVtZW50U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TZXR0bGVtZW50U2NlbmUnO1xuaW1wb3J0IHsgU2V0dGxlbWVudFNpbSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEJ1aWxkaW5nVHlwZSwgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBTZXR0bGVtZW50U2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBhdWRpbyk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMkExQTEyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1NldHRsZW1lbnRTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdTZXR0bGVtZW50U2NlbmUnLCB7IHNpbSwgYXVkaW8sIGh1ZCB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVjb3ZlcnlcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBzaW0uc3RhdGU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHMuc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICBsaXZlczogcy5wb3B1bGF0aW9uLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBwb3B1bGF0aW9uOiBzLnBvcHVsYXRpb24sXG4gICAgICAgICAgZ3JhaW46IHMuZ3JhaW4sXG4gICAgICAgICAgaGVhbHRoOiBzLmhlYWx0aCxcbiAgICAgICAgICBkaXZlcnNpdHk6IHMuZGl2ZXJzaXR5LFxuICAgICAgICAgIG1vcmFsZTogcy5tb3JhbGUsXG4gICAgICAgICAgdW5yZXN0OiBzLnVucmVzdCxcbiAgICAgICAgICBlcmE6IHMuZXJhLFxuICAgICAgICB9LFxuICAgICAgICBzaW06IHMsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcihzaW0uc3RhdGUpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBpZiAoIXNpbS5zdGF0ZS5wYXVzZWQpIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgaWYgKHNpbS5zdGF0ZS5wYXVzZWQpIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXNldCh0cnVlKTtcbiAgICB9LFxuICAgIGJ1aWxkT25QbG90KHBsb3RJZDogc3RyaW5nLCB0eXBlOiBCdWlsZGluZ1R5cGUpIHtcbiAgICAgIHJldHVybiBzaW0uYnVpbGRPblBsb3QocGxvdElkLCB0eXBlKTtcbiAgICB9LFxuICAgIHRvZ2dsZVN0cmljdExhd3MoKSB7XG4gICAgICBzaW0udG9nZ2xlU3RyaWN0TGF3cygpO1xuICAgIH0sXG4gICAgdHJpZ2dlckhhcnZlc3REYW5jZSgpIHtcbiAgICAgIHJldHVybiBzaW0udHJpZ2dlckhhcnZlc3REYW5jZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ2J1aWxkJ1xuICB8ICdoYXJ2ZXN0J1xuICB8ICdwb3R0ZXJ5J1xuICB8ICdmbG9vZCdcbiAgfCAnZHJvdWdodCdcbiAgfCAnbGF3J1xuICB8ICdkYW5jZSdcbiAgfCAnd2FybmluZydcbiAgfCAndmljdG9yeSc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzb3dpbmdfY2l2aWxpemF0aW9uX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9uZW9saXRoaWMubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICBidWlsZDogJ2Fzc2V0cy9hdWRpby9idWlsZC53YXYnLFxuICAgICAgaGFydmVzdDogJ2Fzc2V0cy9hdWRpby9oYXJ2ZXN0LndhdicsXG4gICAgICBwb3R0ZXJ5OiAnYXNzZXRzL2F1ZGlvL3BvdHRlcnkud2F2JyxcbiAgICAgIGZsb29kOiAnYXNzZXRzL2F1ZGlvL2Zsb29kLndhdicsXG4gICAgICBkcm91Z2h0OiAnYXNzZXRzL2F1ZGlvL2Ryb3VnaHQud2F2JyxcbiAgICAgIGxhdzogJ2Fzc2V0cy9hdWRpby9sYXcud2F2JyxcbiAgICAgIGRhbmNlOiAnYXNzZXRzL2F1ZGlvL2RhbmNlLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3dhcm5pbmcud2F2JyxcbiAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgdm9sdW1lLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQnVpbGRpbmdEZWYsIEJ1aWxkaW5nVHlwZSwgUGxvdFNsb3QsIFNlYXNvbk5hbWUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMjA0ODtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSAxMDI0O1xuZXhwb3J0IGNvbnN0IFNFQVNPTl9EVVJBVElPTl9TRUMgPSAxMDtcblxuZXhwb3J0IGNvbnN0IFNFQVNPTlM6IFNlYXNvbk5hbWVbXSA9IFsnU3ByaW5nJywgJ1N1bW1lcicsICdBdXR1bW4nLCAnV2ludGVyJ107XG5cbmV4cG9ydCBjb25zdCBFUkFfTkFNRVM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gIDE6ICdFcmEgSTogRWFybHkgRm9yYWdpbmcnLFxuICAyOiAnRXJhIElJOiBGaXJzdCBHcmFuYXJpZXMnLFxuICAzOiAnRXJhIElJSTogVmlsbGFnZSBHcm93dGgnLFxuICA0OiAnRXJhIElWOiBTY2llbmNlICYgQXJ0Jyxcbn07XG5cbmV4cG9ydCBjb25zdCBCVUlMRElOR1M6IFJlY29yZDxCdWlsZGluZ1R5cGUsIEJ1aWxkaW5nRGVmPiA9IHtcbiAgd2hlYXRfcGxvdDoge1xuICAgIHR5cGU6ICd3aGVhdF9wbG90JyxcbiAgICBuYW1lOiAnV2hlYXQgJiBSaWNlIFBsb3QnLFxuICAgIHNob3J0TmFtZTogJ1doZWF0IFBsb3QnLFxuICAgIHNwcml0ZUtleTogJ3doZWF0X3Bsb3QnLFxuICAgIGNvc3Q6IDIwLFxuICAgIHVwZ3JhZGVDb3N0OiAzMCxcbiAgICBsYWJvcjogNCxcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2ggY2Fsb3JpZXMgKCsxOC9zem4pLCBuYXJyb3dzIGRpZXQgJiBhZGRzIGxhYm9yJyxcbiAgICBhZmZpbml0eUJvbnVzOiAncml2ZXJiYW5rJyxcbiAgfSxcbiAgZm9yYWdpbmdfZ3JvdmU6IHtcbiAgICB0eXBlOiAnZm9yYWdpbmdfZ3JvdmUnLFxuICAgIG5hbWU6ICdGb3JhZ2luZyBHcm92ZScsXG4gICAgc2hvcnROYW1lOiAnRm9yYWdlIEdyb3ZlJyxcbiAgICBzcHJpdGVLZXk6ICdmb3JhZ2luZ19ncm92ZScsXG4gICAgY29zdDogMTUsXG4gICAgdXBncmFkZUNvc3Q6IDI0LFxuICAgIGxhYm9yOiAzLFxuICAgIGRlc2NyaXB0aW9uOiAnKzggR3JhaW4vc3puLCArMTYgRGlldCBEaXZlcnNpdHksIGVhc2VzIHN0cmVzcycsXG4gICAgYWZmaW5pdHlCb251czogJ291dHNraXJ0cycsXG4gIH0sXG4gIHBvdHRlcnlfa2lsbjoge1xuICAgIHR5cGU6ICdwb3R0ZXJ5X2tpbG4nLFxuICAgIG5hbWU6ICdQb3R0ZXJ5IEtpbG4nLFxuICAgIHNob3J0TmFtZTogJ1BvdHRlcnkgS2lsbicsXG4gICAgc3ByaXRlS2V5OiAncG90dGVyeV9raWxuJyxcbiAgICBjb3N0OiAzMCxcbiAgICB1cGdyYWRlQ29zdDogNDIsXG4gICAgbGFib3I6IDMsXG4gICAgZGVzY3JpcHRpb246ICcrMTIwIFN0b3JhZ2UsIGN1dHMgZ3JhaW4gc3BvaWxhZ2UsICs2IERpZXQnLFxuICAgIGFmZmluaXR5Qm9udXM6ICdjZW50cmFsJyxcbiAgfSxcbiAgaXJyaWdhdGlvbl9jYW5hbDoge1xuICAgIHR5cGU6ICdpcnJpZ2F0aW9uX2NhbmFsJyxcbiAgICBuYW1lOiAnSXJyaWdhdGlvbiBDYW5hbCcsXG4gICAgc2hvcnROYW1lOiAnQ2FuYWwnLFxuICAgIHNwcml0ZUtleTogJ2lycmlnYXRpb25fY2FuYWwnLFxuICAgIGNvc3Q6IDM1LFxuICAgIHVwZ3JhZGVDb3N0OiA0OCxcbiAgICBsYWJvcjogMyxcbiAgICBkZXNjcmlwdGlvbjogJ1NoaWVsZHMgMiBmYXJtcyBmcm9tIERyb3VnaHQgJiBib29zdHMgeWllbGRzICsyMCUnLFxuICAgIGFmZmluaXR5Qm9udXM6ICdyaXZlcmJhbmsnLFxuICB9LFxuICBzYW5pdGF0aW9uX3dlbGw6IHtcbiAgICB0eXBlOiAnc2FuaXRhdGlvbl93ZWxsJyxcbiAgICBuYW1lOiAnU2FuaXRhdGlvbiBXZWxsJyxcbiAgICBzaG9ydE5hbWU6ICdDbGVhbiBXZWxsJyxcbiAgICBzcHJpdGVLZXk6ICdzYW5pdGF0aW9uX3dlbGwnLFxuICAgIGNvc3Q6IDI4LFxuICAgIHVwZ3JhZGVDb3N0OiA0MCxcbiAgICBsYWJvcjogMixcbiAgICBkZXNjcmlwdGlvbjogJysyNCBTYW5pdGF0aW9uIHRvIHN0b3AgY3Jvd2QtYm9ybmUgZGlzZWFzZScsXG4gICAgYWZmaW5pdHlCb251czogJ2NlbnRyYWwnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEhFQVJUSF9QT1MgPSB7IHg6IDEwMjQsIHk6IDM4NSB9O1xuZXhwb3J0IGNvbnN0IE1PTlVNRU5UX1BPUyA9IHsgeDogMTAyNCwgeTogMTk1IH07XG5cbmV4cG9ydCBjb25zdCBIVVRfU0xPVFM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHBvcFRocmVzaG9sZDogbnVtYmVyIH0+ID0gW1xuICB7IHg6IDg5MCwgeTogNDE4LCBwb3BUaHJlc2hvbGQ6IDEwIH0sXG4gIHsgeDogMTE1OCwgeTogNDE4LCBwb3BUaHJlc2hvbGQ6IDE4IH0sXG4gIHsgeDogOTUwLCB5OiA0NzIsIHBvcFRocmVzaG9sZDogMjggfSxcbiAgeyB4OiAxMDk4LCB5OiA0NzIsIHBvcFRocmVzaG9sZDogMzggfSxcbiAgeyB4OiA4MTAsIHk6IDM2NSwgcG9wVGhyZXNob2xkOiA1MCB9LFxuICB7IHg6IDEyNDUsIHk6IDM2NSwgcG9wVGhyZXNob2xkOiA2MCB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQbG90cygpOiBQbG90U2xvdFtdIHtcbiAgcmV0dXJuIFtcbiAgICAvLyBSaXZlcmJhbmsgZmVydGlsZSBwbG90cyAobm9ydGggb2YgdGhlIHdpbmRpbmcgcml2ZXIpXG4gICAgeyBpZDogJ1AxJywgeDogMzg1LCB5OiA0MjIsIGFmZmluaXR5OiAncml2ZXJiYW5rJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDInLCB4OiA2MzUsIHk6IDUxNSwgYWZmaW5pdHk6ICdyaXZlcmJhbmsnLCBidWlsZGluZzogJ3doZWF0X3Bsb3QnLCBsZXZlbDogMSwgZW5yaWNoZWRTZWFzb25zOiAwIH0sXG4gICAgeyBpZDogJ1AzJywgeDogOTA1LCB5OiA1ODAsIGFmZmluaXR5OiAncml2ZXJiYW5rJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDQnLCB4OiAxMjA1LCB5OiA1ODUsIGFmZmluaXR5OiAncml2ZXJiYW5rJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDUnLCB4OiAxNDg1LCB5OiA2MjIsIGFmZmluaXR5OiAncml2ZXJiYW5rJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcblxuICAgIC8vIENlbnRyYWwgcGxhaW4gcGxvdHNcbiAgICB7IGlkOiAnUDYnLCB4OiA2NjAsIHk6IDM0NSwgYWZmaW5pdHk6ICdjZW50cmFsJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDcnLCB4OiA4NDAsIHk6IDI3MCwgYWZmaW5pdHk6ICdjZW50cmFsJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDgnLCB4OiAxMjEwLCB5OiAyNzAsIGFmZmluaXR5OiAnY2VudHJhbCcsIGJ1aWxkaW5nOiBudWxsLCBsZXZlbDogMSwgZW5yaWNoZWRTZWFzb25zOiAwIH0sXG4gICAgeyBpZDogJ1A5JywgeDogMTM4NSwgeTogMzYwLCBhZmZpbml0eTogJ2NlbnRyYWwnLCBidWlsZGluZzogbnVsbCwgbGV2ZWw6IDEsIGVucmljaGVkU2Vhc29uczogMCB9LFxuICAgIHsgaWQ6ICdQMTAnLCB4OiA3MjAsIHk6IDQzMiwgYWZmaW5pdHk6ICdjZW50cmFsJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcblxuICAgIC8vIE91dHNraXJ0cyBsdXNoIGZvcmFnaW5nIGdyb3Zlc1xuICAgIHsgaWQ6ICdQMTEnLCB4OiAzNzUsIHk6IDI4MiwgYWZmaW5pdHk6ICdvdXRza2lydHMnLCBidWlsZGluZzogJ2ZvcmFnaW5nX2dyb3ZlJywgbGV2ZWw6IDEsIGVucmljaGVkU2Vhc29uczogMCB9LFxuICAgIHsgaWQ6ICdQMTInLCB4OiAxNjQ1LCB5OiAzMTUsIGFmZmluaXR5OiAnb3V0c2tpcnRzJywgYnVpbGRpbmc6IG51bGwsIGxldmVsOiAxLCBlbnJpY2hlZFNlYXNvbnM6IDAgfSxcbiAgICB7IGlkOiAnUDEzJywgeDogMTY4NSwgeTogNDk1LCBhZmZpbml0eTogJ291dHNraXJ0cycsIGJ1aWxkaW5nOiBudWxsLCBsZXZlbDogMSwgZW5yaWNoZWRTZWFzb25zOiAwIH0sXG4gIF07XG59XG4iLCAiaW1wb3J0IHsgQlVJTERJTkdTIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgU2V0dGxlbWVudFNpbSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEJ1aWxkaW5nVHlwZSwgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYnlJZDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBzaW06IFNldHRsZW1lbnRTaW07XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IEdhbWVBdWRpbztcblxuICBwcml2YXRlIHJlYWRvbmx5IGh1ZExheWVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1sYXllcicpO1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdlbmQtb3ZlcmxheScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YXJ0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blJlc3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc3RhcnQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Db250aW51ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY29udGludWUnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHZhbEdyYWluID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtZ3JhaW4nKTtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJHcmFpbiA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdiYXItZ3JhaW4nKTtcbiAgcHJpdmF0ZSByZWFkb25seSBnYXVnZUdyYWluID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dhdWdlLWdyYWluJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB2YWxQb3AgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1wb3AnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJQb3AgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLXBvcCcpO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsSGVhbHRoID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtaGVhbHRoJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFySGVhbHRoID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1oZWFsdGgnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBnYXVnZUhlYWx0aCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnYXVnZS1oZWFsdGgnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHZhbERpdmVyc2l0eSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWRpdmVyc2l0eScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhckRpdmVyc2l0eSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdiYXItZGl2ZXJzaXR5Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ2F1Z2VEaXZlcnNpdHkgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZ2F1Z2UtZGl2ZXJzaXR5Jyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB2YWxNb3JhbGUgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1tb3JhbGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJNb3JhbGUgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLW1vcmFsZScpO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsVW5yZXN0ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtdW5yZXN0Jyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyVW5yZXN0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2Jhci11bnJlc3QnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBnYXVnZVVucmVzdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdnYXVnZS11bnJlc3QnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IHZhbEVyYSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd2YWwtZXJhJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsU2Vhc29uID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtc2Vhc29uJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyU2Vhc29uID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1zZWFzb24nKTtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxHb2FsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3ZhbC1nb2FsJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBldmVudEJhbm5lciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdldmVudC1iYW5uZXInKTtcbiAgcHJpdmF0ZSByZWFkb25seSBldmVudFRleHQgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2V2ZW50LXRleHQnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJ0blNwZWVkID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zcGVlZCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blBhdXNlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wYXVzZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0cmljdExhd3MgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0cmljdC1sYXdzJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgbGFiZWxTdHJpY3RMYXdzID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdsYWJlbC1zdHJpY3QtbGF3cycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkhhcnZlc3REYW5jZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taGFydmVzdC1kYW5jZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGxhYmVsSGFydmVzdERhbmNlID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdsYWJlbC1oYXJ2ZXN0LWRhbmNlJyk7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBwbG90Q2FyZCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdwbG90LWNhcmQnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBwbG90Q2FyZFRpdGxlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3Bsb3QtY2FyZC10aXRsZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IHBsb3RDYXJkRGVzYyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdwbG90LWNhcmQtZGVzYycpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blBsb3RVcGdyYWRlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbG90LXVwZ3JhZGUnKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5QbG90Q2xlYXIgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBsb3QtY2xlYXInKTtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5QbG90Q2xvc2UgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBsb3QtY2xvc2UnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGVuZEtpY2tlciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdlbmQta2lja2VyJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZW5kVGl0bGUgPSBieUlkPEhUTUxIZWFkaW5nRWxlbWVudD4oJ2VuZC10aXRsZScpO1xuICBwcml2YXRlIHJlYWRvbmx5IGVuZERlc2MgPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZW5kLWRlc2MnKTtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJ1aWxkQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBTZXR0bGVtZW50U2ltLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYnVpbGRCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ1aWxkLWJ0bicpKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NlbmVSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lUmVhZHkgPSB0cnVlO1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0JlZ2luIFNldHRsZW1lbnQnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmVSZWFkeSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IHRhcHBpbmcgdGhlIHRpdGxlIGJhY2tkcm9wIG9uIG1vYmlsZS9kZXNrdG9wIHRvIHN0YXJ0IG9uY2UgcmVhZHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmVSZWFkeSkgcmV0dXJuO1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5yZXNldCh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5jb250aW51ZVNhbmRib3goKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVTcGVlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmJ1aWxkQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0eXBlID0gYnRuLmRhdGFzZXQuYnVpbGQgYXMgQnVpbGRpbmdUeXBlIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoIXR5cGUpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdEJ1aWxkKHR5cGUpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdHJpY3RMYXdzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0udG9nZ2xlU3RyaWN0TGF3cygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IYXJ2ZXN0RGFuY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VySGFydmVzdERhbmNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsb3RVcGdyYWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSB0aGlzLnNpbS5zdGF0ZS5zZWxlY3RlZFBsb3RJZDtcbiAgICAgIGlmICghaWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNpbS51cGdyYWRlUGxvdChpZCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdidWlsZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXJuaW5nJywgMC40NSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsb3RDbGVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGlkID0gdGhpcy5zaW0uc3RhdGUuc2VsZWN0ZWRQbG90SWQ7XG4gICAgICBpZiAoIWlkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zaW0uY2xlYXJQbG90KGlkKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsb3RDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdFBsb3QobnVsbCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBpZiAodGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnNpbS5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3QgYnVpbGRPcmRlcjogQnVpbGRpbmdUeXBlW10gPSBbXG4gICAgICAgICd3aGVhdF9wbG90JyxcbiAgICAgICAgJ2ZvcmFnaW5nX2dyb3ZlJyxcbiAgICAgICAgJ3BvdHRlcnlfa2lsbicsXG4gICAgICAgICdpcnJpZ2F0aW9uX2NhbmFsJyxcbiAgICAgICAgJ3Nhbml0YXRpb25fd2VsbCcsXG4gICAgICBdO1xuICAgICAgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNScpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUua2V5KSAtIDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0QnVpbGQoYnVpbGRPcmRlcltpZHhdKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdsJykge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVTdHJpY3RMYXdzKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdoJykge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VySGFydmVzdERhbmNlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICAgICAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbXV0ZWQpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0UGxvdChudWxsKTtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0QnVpbGQobnVsbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3N0YXRlQ2hhbmdlZCcsIChzdGF0ZSkgPT4gdGhpcy5yZW5kZXIoc3RhdGUpKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTZWFzb25CYXIocHJvZ3Jlc3M6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmFyU2Vhc29uLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChwcm9ncmVzcyAqIDEwMCl9JWA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHM6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgLy8gU2NyZWVuIG92ZXJsYXlzXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcy5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuXG4gICAgY29uc3QgaXNFbmQgPSBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHMuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuICAgIGlmIChpc0VuZCkge1xuICAgICAgaWYgKHMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSAnRXJhIElWIEFjaGlldmVkJztcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdTY2llbmNlICYgQXJ0IFVubG9ja2VkISc7XG4gICAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9IHMuZW5kUmVhc29uO1xuICAgICAgICB0aGlzLmJ0bkNvbnRpbnVlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSBgWWVhciAke3MueWVhcn0gXHUwMEI3ICR7cy5zZWFzb259YDtcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdTZXR0bGVtZW50IENvbGxhcHNlZCc7XG4gICAgICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9IHMuZW5kUmVhc29uO1xuICAgICAgICB0aGlzLmJ0bkNvbnRpbnVlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdhdWdlc1xuICAgIGNvbnN0IGRlbHRhU2lnbiA9IHMubGFzdEdyYWluRGVsdGEgPj0gMCA/IGArJHtzLmxhc3RHcmFpbkRlbHRhfWAgOiBgJHtzLmxhc3RHcmFpbkRlbHRhfWA7XG4gICAgdGhpcy52YWxHcmFpbi50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocy5ncmFpbil9LyR7cy5tYXhHcmFpbn0gKCR7ZGVsdGFTaWdufSlgO1xuICAgIHRoaXMuYmFyR3JhaW4uc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHMuZ3JhaW4gLyBNYXRoLm1heCgxLCBzLm1heEdyYWluKSkgKiAxMDApKX0lYDtcbiAgICB0aGlzLmdhdWdlR3JhaW4uY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCBzLmdyYWluIDwgMTgpO1xuXG4gICAgdGhpcy52YWxQb3AudGV4dENvbnRlbnQgPSBgJHtzLnBvcHVsYXRpb259ICgke3MubGFib3JVc2VkfS8ke3MubGFib3JDYXBhY2l0eX0gTGFiKWA7XG4gICAgdGhpcy5iYXJQb3Auc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHMucG9wdWxhdGlvbiAvIDU1KSAqIDEwMCkpfSVgO1xuXG4gICAgdGhpcy52YWxIZWFsdGgudGV4dENvbnRlbnQgPSBgJHtzLmhlYWx0aH0lYDtcbiAgICB0aGlzLmJhckhlYWx0aC5zdHlsZS53aWR0aCA9IGAke3MuaGVhbHRofSVgO1xuICAgIHRoaXMuYmFySGVhbHRoLnN0eWxlLmJhY2tncm91bmQgPSBzLmhlYWx0aCA8IDQ1ID8gJyNEOTRCM0QnIDogcy5oZWFsdGggPCA2NSA/ICcjRDk5QjQzJyA6ICcjNkU4QjRFJztcbiAgICB0aGlzLmdhdWdlSGVhbHRoLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0Jywgcy5oZWFsdGggPCA0MiB8fCBzLm91dGJyZWFrQWN0aXZlKTtcblxuICAgIHRoaXMudmFsRGl2ZXJzaXR5LnRleHRDb250ZW50ID0gYCR7cy5kaXZlcnNpdHl9JWA7XG4gICAgdGhpcy5iYXJEaXZlcnNpdHkuc3R5bGUud2lkdGggPSBgJHtzLmRpdmVyc2l0eX0lYDtcbiAgICB0aGlzLmJhckRpdmVyc2l0eS5zdHlsZS5iYWNrZ3JvdW5kID0gcy5kaXZlcnNpdHkgPCA0NSA/ICcjRDk0QjNEJyA6ICcjNUVBMzdBJztcbiAgICB0aGlzLmdhdWdlRGl2ZXJzaXR5LmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0Jywgcy5kaXZlcnNpdHkgPCA0MCk7XG5cbiAgICB0aGlzLnZhbE1vcmFsZS50ZXh0Q29udGVudCA9IGAke3MubW9yYWxlfSVgO1xuICAgIHRoaXMuYmFyTW9yYWxlLnN0eWxlLndpZHRoID0gYCR7cy5tb3JhbGV9JWA7XG4gICAgdGhpcy5iYXJNb3JhbGUuc3R5bGUuYmFja2dyb3VuZCA9IHMubW9yYWxlIDwgNDIgPyAnI0Q5NEIzRCcgOiAnI0UwOEE0Qic7XG5cbiAgICB0aGlzLnZhbFVucmVzdC50ZXh0Q29udGVudCA9IGAke3MudW5yZXN0fSVgO1xuICAgIHRoaXMuYmFyVW5yZXN0LnN0eWxlLndpZHRoID0gYCR7cy51bnJlc3R9JWA7XG4gICAgdGhpcy5nYXVnZVVucmVzdC5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydCcsIHMudW5yZXN0ID49IDYwKTtcblxuICAgIC8vIEVyYSAmIFRpbWVcbiAgICB0aGlzLnZhbEVyYS50ZXh0Q29udGVudCA9IHMuZXJhTmFtZTtcbiAgICB0aGlzLnZhbFNlYXNvbi50ZXh0Q29udGVudCA9IGBZciAke3MueWVhcn0gXHUwMEI3ICR7cy5zZWFzb259YDtcbiAgICB0aGlzLmJhclNlYXNvbi5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocy5zZWFzb25Qcm9ncmVzcyAqIDEwMCl9JWA7XG4gICAgdGhpcy52YWxHb2FsLmlubmVySFRNTCA9IHRoaXMuc2ltLmdldEdvYWxUZXh0KCk7XG5cbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7cy5zcGVlZH14YDtcbiAgICB0aGlzLmJ0blNwZWVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHMuc3BlZWQgPT09IDIpO1xuICAgIHRoaXMuYnRuUGF1c2UudGV4dENvbnRlbnQgPSBzLnBhdXNlZCA/ICdQTEFZJyA6ICd8fCc7XG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzLnBhdXNlZCk7XG5cbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG11dGVkKTtcblxuICAgIC8vIEV2ZW50IGJhbm5lclxuICAgIGlmIChzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9ICdldmVudC1iYW5uZXIgdmlzaWJsZSc7XG4gICAgICBpZiAocy5hY3RpdmVFdmVudC50eXBlID09PSAnZmxvb2QnKSB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2Zsb29kJyk7XG4gICAgICBlbHNlIGlmIChzLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICdkcm91Z2h0JykgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKCdkcm91Z2h0Jyk7XG4gICAgICBlbHNlIGlmIChzLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICdkYW5jZScpIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZGFuY2UnKTtcbiAgICAgIGVsc2UgaWYgKHMuYWN0aXZlRXZlbnQudHlwZSA9PT0gJ291dGJyZWFrJyB8fCBzLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICd1bnJlc3QnKSB7XG4gICAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmV2ZW50VGV4dC5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke3MuYWN0aXZlRXZlbnQudGl0bGV9PC9zdHJvbmc+IFx1MjAxNCAke3MuYWN0aXZlRXZlbnQubWVzc2FnZX1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTmFtZSA9ICdldmVudC1iYW5uZXInO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIERvY2tcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmJ1aWxkQnV0dG9ucykge1xuICAgICAgY29uc3QgdHlwZSA9IGJ0bi5kYXRhc2V0LmJ1aWxkIGFzIEJ1aWxkaW5nVHlwZTtcbiAgICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HU1t0eXBlXTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHMuc2VsZWN0ZWRCdWlsZCA9PT0gdHlwZSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBzLmdyYWluIDwgZGVmLmNvc3QpO1xuICAgIH1cblxuICAgIC8vIFBvbGljaWVzXG4gICAgdGhpcy5idG5TdHJpY3RMYXdzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHMuc3RyaWN0TGF3cyk7XG4gICAgdGhpcy5sYWJlbFN0cmljdExhd3MudGV4dENvbnRlbnQgPSBzLnN0cmljdExhd3MgPyAnU3RyaWN0IExhd3M6IE9OJyA6ICdTdHJpY3QgTGF3czogT0ZGJztcblxuICAgIGNvbnN0IGRhbmNlQmxvY2tlZCA9IHMuaGFydmVzdERhbmNlQ29vbGRvd24gPiAwIHx8IHMuZ3JhaW4gPCAyMjtcbiAgICB0aGlzLmJ0bkhhcnZlc3REYW5jZS5jbGFzc0xpc3QudG9nZ2xlKCdkaXNhYmxlZCcsIGRhbmNlQmxvY2tlZCk7XG4gICAgaWYgKHMuaGFydmVzdERhbmNlU2Vhc29ucyA+IDApIHtcbiAgICAgIHRoaXMubGFiZWxIYXJ2ZXN0RGFuY2UudGV4dENvbnRlbnQgPSBgQWN0aXZlICgke3MuaGFydmVzdERhbmNlU2Vhc29uc30gc3puIGxlZnQpYDtcbiAgICB9IGVsc2UgaWYgKHMuaGFydmVzdERhbmNlQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmxhYmVsSGFydmVzdERhbmNlLnRleHRDb250ZW50ID0gYFJlYWR5IGluICR7cy5oYXJ2ZXN0RGFuY2VDb29sZG93bn0gc3puYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJlbEhhcnZlc3REYW5jZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHMuc2Vhc29uID09PSAnQXV0dW1uJyA/ICdBdXR1bW4gQm9udXMhIDIyIEdyYWluJyA6ICcyMiBHcmFpbiBcdTAwQjcgLTI1JSBVbnJlc3QnO1xuICAgIH1cblxuICAgIC8vIFNlbGVjdGVkIFBsb3QgSW5zcGVjdG9yXG4gICAgY29uc3Qgc2VsZWN0ZWRQbG90ID0gcy5zZWxlY3RlZFBsb3RJZFxuICAgICAgPyBzLnBsb3RzLmZpbmQoKHApID0+IHAuaWQgPT09IHMuc2VsZWN0ZWRQbG90SWQpID8/IG51bGxcbiAgICAgIDogbnVsbDtcblxuICAgIGlmIChzZWxlY3RlZFBsb3QgJiYgc2VsZWN0ZWRQbG90LmJ1aWxkaW5nKSB7XG4gICAgICBjb25zdCBkZWYgPSBCVUlMRElOR1Nbc2VsZWN0ZWRQbG90LmJ1aWxkaW5nXTtcbiAgICAgIHRoaXMucGxvdENhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5wbG90Q2FyZFRpdGxlLnRleHRDb250ZW50ID0gYCR7ZGVmLnNob3J0TmFtZX0gTHYuJHtzZWxlY3RlZFBsb3QubGV2ZWx9YDtcbiAgICAgIGNvbnN0IHNpbHROb3RlID0gc2VsZWN0ZWRQbG90LmVucmljaGVkU2Vhc29ucyA+IDAgPyAnIFx1MDBCNyBSaWNoIFNpbHQgKCs0MCUpJyA6ICcnO1xuICAgICAgY29uc3QgYWZmTm90ZSA9XG4gICAgICAgIGRlZi5hZmZpbml0eUJvbnVzID09PSBzZWxlY3RlZFBsb3QuYWZmaW5pdHkgPyAnIFx1MDBCNyBJZGVhbCBUZXJyYWluICgrMjUlKScgOiAnJztcbiAgICAgIHRoaXMucGxvdENhcmREZXNjLnRleHRDb250ZW50ID0gYCR7ZGVmLmRlc2NyaXB0aW9ufSR7YWZmTm90ZX0ke3NpbHROb3RlfWA7XG5cbiAgICAgIGlmIChzZWxlY3RlZFBsb3QubGV2ZWwgPj0gMikge1xuICAgICAgICB0aGlzLmJ0blBsb3RVcGdyYWRlLnRleHRDb250ZW50ID0gJ01heCBMdic7XG4gICAgICAgIHRoaXMuYnRuUGxvdFVwZ3JhZGUuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idG5QbG90VXBncmFkZS50ZXh0Q29udGVudCA9IGBVcCAoJHtkZWYudXBncmFkZUNvc3R9ZylgO1xuICAgICAgICB0aGlzLmJ0blBsb3RVcGdyYWRlLmRpc2FibGVkID0gcy5ncmFpbiA8IGRlZi51cGdyYWRlQ29zdDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbG90Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQlVJTERJTkdTLFxuICBIRUFSVEhfUE9TLFxuICBIVVRfU0xPVFMsXG4gIE1PTlVNRU5UX1BPUyxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vaHVkJztcbmltcG9ydCB0eXBlIHsgU2V0dGxlbWVudFNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBQbG90U2xvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBsb3RWaXN1YWwge1xuICBwbG90SWQ6IHN0cmluZztcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsO1xuICBsZXZlbEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYWZmaW5pdHlIaW50OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2lsdEdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmludGVyZmFjZSBWaWxsYWdlckFnZW50IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgd2FpdFRpbWVyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTZXR0bGVtZW50U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNldHRsZW1lbnRTaW07XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgaHVkITogSHVkQ29udHJvbGxlcjtcblxuICBwcml2YXRlIHBsb3RWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIFBsb3RWaXN1YWw+KCk7XG4gIHByaXZhdGUgaHV0U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBtb251bWVudFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoZWFydGhGaXJlR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgdmlsbGFnZXJzOiBWaWxsYWdlckFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBoYXNXYWxrQW5pbSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZmxvb2RPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyb3VnaHRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBkYW5jZVBhcnRpY2xlczogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gIHByaXZhdGUgcml2ZXJSaXBwbGVzOiBBcnJheTx7IGxpbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlOyBiYXNlWDogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgc21va2VQdWZmczogQXJyYXk8eyBwdWZmOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBsaWZlOiBudW1iZXI7IG1heExpZmU6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHNtb2tlVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGNhbVN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2VkQm91bmQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU2Vhc29uVGlja0JvdW5kPzogKHBheWxvYWQ6IHtcbiAgICBncmFpbkRlbHRhOiBudW1iZXI7XG4gICAgcG9wRGVsdGE6IG51bWJlcjtcbiAgICBwbG90WWllbGRzOiBBcnJheTx7IHBsb3RJZDogc3RyaW5nOyBhbW91bnQ6IG51bWJlciB9PjtcbiAgfSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkJ1aWxkaW5nQ2hhbmdlZEJvdW5kPzogKHBsb3Q6IFBsb3RTbG90LCBhY3Rpb246ICdidWlsZCcgfCAndXBncmFkZScgfCAnY2xlYXInKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uRXZlbnRUcmlnZ2VyZWRCb3VuZD86IChldnQ6IHsgdHlwZTogc3RyaW5nIH0pID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Qb2xpY3lUcmlnZ2VyZWRCb3VuZD86IChraW5kOiAnbGF3c19vbicgfCAnbGF3c19vZmYnIHwgJ2RhbmNlJykgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkdhbWVFbmRlZEJvdW5kPzogKHZpY3Rvcnk6IGJvb2xlYW4pID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTZXR0bGVtZW50U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBzaW06IFNldHRsZW1lbnRTaW07IGF1ZGlvOiBHYW1lQXVkaW87IGh1ZDogSHVkQ29udHJvbGxlciB9KTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICB0aGlzLmh1ZCA9IGRhdGEuaHVkO1xuICAgIHRoaXMucGxvdFZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmh1dFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnZpbGxhZ2VycyA9IFtdO1xuICAgIHRoaXMuZGFuY2VQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnJpdmVyUmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuc21va2VQdWZmcyA9IFtdO1xuICAgIHRoaXMuc21va2VUaW1lciA9IDA7XG4gICAgdGhpcy5oYXNXYWxrQW5pbSA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WCA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFkgPSAwO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhbGxleV9tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZhbGxleV9tYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZWFydGgnLCAnYXNzZXRzL3Nwcml0ZXMvaGVhcnRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2hlYXRfcGxvdCcsICdhc3NldHMvc3ByaXRlcy93aGVhdF9wbG90LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9yYWdpbmdfZ3JvdmUnLCAnYXNzZXRzL3Nwcml0ZXMvZm9yYWdpbmdfZ3JvdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb3R0ZXJ5X2tpbG4nLCAnYXNzZXRzL3Nwcml0ZXMvcG90dGVyeV9raWxuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaXJyaWdhdGlvbl9jYW5hbCcsICdhc3NldHMvc3ByaXRlcy9pcnJpZ2F0aW9uX2NhbmFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FuaXRhdGlvbl93ZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3Nhbml0YXRpb25fd2VsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ211ZGJyaWNrX2h1dCcsICdhc3NldHMvc3ByaXRlcy9tdWRicmlja19odXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtb251bWVudF9hcnQnLCAnYXNzZXRzL3Nwcml0ZXMvbW9udW1lbnRfYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlsbGFnZXInLCAnYXNzZXRzL3Nwcml0ZXMvdmlsbGFnZXIucG5nJyk7XG5cbiAgICAvLyBMb2FkIGdlbmVyYXRlZCB2aWxsYWdlciB3YWxrIGFuaW1hdGlvbiBwYWNrXG4gICAgdGhpcy5sb2FkLnBhY2soJ3ZpbGxhZ2VyX3dhbGtfcGFjaycsICdhc3NldHMvdmlsbGFnZXJfd2Fsay9wYWNrLmpzb24nKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gQmFja2dyb3VuZCB2YWxsZXkgdGVycmFpblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuaW1hZ2UoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCAndmFsbGV5X21hcCcpO1xuICAgIGJnLnNldERlcHRoKDApO1xuXG4gICAgLy8gQW5pbWF0ZWQgcml2ZXIgcmlwcGxlcyBhbG9uZyB0aGUgd2luZGluZyByaXZlciBwYXRoXG4gICAgdGhpcy5jcmVhdGVSaXZlclJpcHBsZXMoKTtcblxuICAgIC8vIEZsb29kIHdhdGVyIG92ZXJsYXkgKGFsb25nIHJpdmVyYmFua3MsIGluaXRpYWxseSBpbnZpc2libGUpXG4gICAgdGhpcy5mbG9vZE92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpLnNldEFscGhhKDApO1xuICAgIHRoaXMuZHJhd0Zsb29kV2F0ZXJzKCk7XG5cbiAgICAvLyBDZW50cmFsIEhlYXJ0aFxuICAgIGNvbnN0IGhlYXJ0aCA9IHRoaXMuYWRkLmltYWdlKEhFQVJUSF9QT1MueCwgSEVBUlRIX1BPUy55LCAnaGVhcnRoJyk7XG4gICAgaGVhcnRoLnNldFNjYWxlKDAuNzYpLnNldERlcHRoKDIwKTtcblxuICAgIHRoaXMuaGVhcnRoRmlyZUdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZShIRUFSVEhfUE9TLngsIEhFQVJUSF9QT1MueSAtIDYsIDM2LCAweGZmYTgzNCwgMC4yNClcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICAvLyBNb251bWVudCBvZiBTY2llbmNlICYgQXJ0IChhcHBlYXJzIHdoZW4gRXJhIDQgaXMgcmVhY2hlZCEpXG4gICAgdGhpcy5tb251bWVudFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoTU9OVU1FTlRfUE9TLngsIE1PTlVNRU5UX1BPUy55LCAnbW9udW1lbnRfYXJ0JylcbiAgICAgIC5zZXRTY2FsZSgwLjg0KVxuICAgICAgLnNldERlcHRoKDE2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAvLyBNdWRicmljayBIdXRzICh1bmxvY2sgb3JnYW5pY2FsbHkgd2l0aCBwb3B1bGF0aW9uKVxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBIVVRfU0xPVFMpIHtcbiAgICAgIGNvbnN0IGh1dCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzbG90LngsIHNsb3QueSwgJ211ZGJyaWNrX2h1dCcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaHV0U3ByaXRlcy5wdXNoKGh1dCk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgaW50ZXJhY3RpdmUgU2V0dGxlbWVudCBQbG90c1xuICAgIGZvciAoY29uc3QgcGxvdCBvZiB0aGlzLnNpbS5zdGF0ZS5wbG90cykge1xuICAgICAgdGhpcy5jcmVhdGVQbG90VmlzdWFsKHBsb3QpO1xuICAgIH1cblxuICAgIC8vIFNldHVwIFZpbGxhZ2VyIHdhbGsgYW5pbWF0aW9uIGlmIHBhY2sgbG9hZGVkIGNsZWFubHlcbiAgICB0aGlzLnNldHVwVmlsbGFnZXJBbmltYXRpb24oKTtcblxuICAgIC8vIFNwYXduIGluaXRpYWwgbGl2aW5nIHZpbGxhZ2Vyc1xuICAgIHRoaXMuc3luY1ZpbGxhZ2VyQ291bnQoKTtcblxuICAgIC8vIEhhcnZlc3QgRGFuY2UgZ2xvd2luZyBsYW50ZXJucyAvIGZpcmVmbGllc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoaSAvIDE4KSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgZGlzdCA9IDcwICsgKGkgJSAzKSAqIDM0O1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBIRUFSVEhfUE9TLnggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICAgIEhFQVJUSF9QT1MueSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QgKiAwLjY1LFxuICAgICAgICAgIDQuNSxcbiAgICAgICAgICAweGZmZDU2YixcbiAgICAgICAgICAwXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDQyKTtcbiAgICAgIHRoaXMuZGFuY2VQYXJ0aWNsZXMucHVzaChkb3QpO1xuICAgIH1cblxuICAgIC8vIERyb3VnaHQgc3VuLWhhemUgb3ZlcmxheVxuICAgIHRoaXMuZHJvdWdodE92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQsIDB4ZTg5YzM4LCAwKVxuICAgICAgLnNldERlcHRoKDQ1KTtcblxuICAgIC8vIENhbWVyYSBzZXR1cCAmIHJlc3BvbnNpdmUgZnJhbWluZ1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMuc2V0dXBDYW1lcmFJbnB1dCgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgLy8gU3luYyBpbml0aWFsIHZpc3VhbCBzdGF0ZVxuICAgIHRoaXMuc3luY0FsbFZpc3VhbHMoKTtcblxuICAgIC8vIEJpbmQgc2ltdWxhdGlvbiBldmVudHNcbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQgPSAoKSA9PiB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gICAgdGhpcy5vblNlYXNvblRpY2tCb3VuZCA9IChwYXlsb2FkKSA9PiB0aGlzLmhhbmRsZVNlYXNvblRpY2socGF5bG9hZCk7XG4gICAgdGhpcy5vbkJ1aWxkaW5nQ2hhbmdlZEJvdW5kID0gKHBsb3QsIGFjdGlvbikgPT4gdGhpcy5oYW5kbGVCdWlsZGluZ0NoYW5nZWQocGxvdCwgYWN0aW9uKTtcbiAgICB0aGlzLm9uRXZlbnRUcmlnZ2VyZWRCb3VuZCA9IChldnQpID0+IHRoaXMuaGFuZGxlRXZlbnRUcmlnZ2VyZWQoZXZ0LnR5cGUpO1xuICAgIHRoaXMub25Qb2xpY3lUcmlnZ2VyZWRCb3VuZCA9IChraW5kKSA9PiB0aGlzLmhhbmRsZVBvbGljeVRyaWdnZXJlZChraW5kKTtcbiAgICB0aGlzLm9uR2FtZUVuZGVkQm91bmQgPSAodmljdG9yeSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KHZpY3RvcnkgPyAndmljdG9yeScgOiAnd2FybmluZycsIDAuOCk7XG4gICAgfTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignc3RhdGVDaGFuZ2VkJywgdGhpcy5vblN0YXRlQ2hhbmdlZEJvdW5kKTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3NlYXNvblRpY2snLCB0aGlzLm9uU2Vhc29uVGlja0JvdW5kKTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2J1aWxkaW5nQ2hhbmdlZCcsIHRoaXMub25CdWlsZGluZ0NoYW5nZWRCb3VuZCk7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdldmVudFRyaWdnZXJlZCcsIHRoaXMub25FdmVudFRyaWdnZXJlZEJvdW5kKTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3BvbGljeVRyaWdnZXJlZCcsIHRoaXMub25Qb2xpY3lUcmlnZ2VyZWRCb3VuZCk7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdnYW1lRW5kZWQnLCB0aGlzLm9uR2FtZUVuZGVkQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uU3RhdGVDaGFuZ2VkQm91bmQpIHRoaXMuc2ltLmV2ZW50cy5vZmYoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMub25TdGF0ZUNoYW5nZWRCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vblNlYXNvblRpY2tCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZignc2Vhc29uVGljaycsIHRoaXMub25TZWFzb25UaWNrQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25CdWlsZGluZ0NoYW5nZWRCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZignYnVpbGRpbmdDaGFuZ2VkJywgdGhpcy5vbkJ1aWxkaW5nQ2hhbmdlZEJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uRXZlbnRUcmlnZ2VyZWRCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZignZXZlbnRUcmlnZ2VyZWQnLCB0aGlzLm9uRXZlbnRUcmlnZ2VyZWRCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vblBvbGljeVRyaWdnZXJlZEJvdW5kKSB0aGlzLnNpbS5ldmVudHMub2ZmKCdwb2xpY3lUcmlnZ2VyZWQnLCB0aGlzLm9uUG9saWN5VHJpZ2dlcmVkQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25HYW1lRW5kZWRCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZignZ2FtZUVuZGVkJywgdGhpcy5vbkdhbWVFbmRlZEJvdW5kKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnNldFNjZW5lUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBWaWxsYWdlckFuaW1hdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmhhc1dhbGtBbmltID1cbiAgICAgIHRoaXMuYW5pbXMuZXhpc3RzKCd2aWxsYWdlcl93YWxrJykgJiYgdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3ZpbGxhZ2VyX3dhbGtfX2YwMDAnKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUml2ZXJSaXBwbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHJpdmVyUG9pbnRzID0gW1xuICAgICAgeyB4OiAxODAsIHk6IDU1NSB9LFxuICAgICAgeyB4OiA0MjAsIHk6IDU4NSB9LFxuICAgICAgeyB4OiA2NjAsIHk6IDY2NSB9LFxuICAgICAgeyB4OiA5MjAsIHk6IDc0NSB9LFxuICAgICAgeyB4OiAxMTgwLCB5OiA3NjUgfSxcbiAgICAgIHsgeDogMTQ1MCwgeTogODE1IH0sXG4gICAgICB7IHg6IDE3MjAsIHk6IDg4NSB9LFxuICAgICAgeyB4OiAxOTIwLCB5OiA5MjUgfSxcbiAgICBdO1xuICAgIHJpdmVyUG9pbnRzLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGxpbmUgPSB0aGlzLmFkZFxuICAgICAgICAuZWxsaXBzZShwdC54LCBwdC55LCA0NiArIChpZHggJSAzKSAqIDE0LCA3LCAweGVhZjhmYiwgMC4zMilcbiAgICAgICAgLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5yaXZlclJpcHBsZXMucHVzaCh7IGxpbmUsIGJhc2VYOiBwdC54LCBwaGFzZTogaWR4ICogMC45IH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rmxvb2RXYXRlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5mbG9vZE92ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLmZsb29kT3ZlcmxheS5maWxsU3R5bGUoMHgzYzdhODksIDAuMzYpO1xuICAgIHRoaXMuZmxvb2RPdmVybGF5LmZpbGxFbGxpcHNlKDQyMCwgNTA1LCAzNjAsIDEyMCk7XG4gICAgdGhpcy5mbG9vZE92ZXJsYXkuZmlsbEVsbGlwc2UoNzYwLCA1ODUsIDQyMCwgMTMwKTtcbiAgICB0aGlzLmZsb29kT3ZlcmxheS5maWxsRWxsaXBzZSgxMTUwLCA2NDAsIDQ0MCwgMTM1KTtcbiAgICB0aGlzLmZsb29kT3ZlcmxheS5maWxsRWxsaXBzZSgxNTIwLCA2OTUsIDQyMCwgMTM1KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxvdFZpc3VhbChwbG90OiBQbG90U2xvdCk6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIGNvbnN0IHNpbHRHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUocGxvdC54LCBwbG90LnkgKyA4LCA2NiwgMHg2ZThiNGUsIDApXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICBjb25zdCBhZmZpbml0eUxhYmVsID1cbiAgICAgIHBsb3QuYWZmaW5pdHkgPT09ICdyaXZlcmJhbmsnXG4gICAgICAgID8gJ0ZlcnRpbGUgU2lsdCdcbiAgICAgICAgOiBwbG90LmFmZmluaXR5ID09PSAnb3V0c2tpcnRzJ1xuICAgICAgICAgID8gJ1dpbGQgR3JvdmUnXG4gICAgICAgICAgOiAnVmlsbGFnZSBQbG90JztcblxuICAgIGNvbnN0IGFmZmluaXR5SGludCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwbG90LngsIHBsb3QueSArIDQ0LCBhZmZpbml0eUxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI0ZERjVFNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNDIsIDI2LCAxOCwgMC43MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICBjb25zdCBsZXZlbEJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBsb3QueCArIDQ4LCBwbG90LnkgLSA0NCwgJ0x2LjInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkY3RTAnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjQzg1QTMyJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKHBsb3QueCwgcGxvdC55LCAxMzIsIDEwOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCgzNSk7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHJldHVybjtcbiAgICAgIHRoaXMub25QbG90Q2xpY2tlZChwbG90LmlkKTtcbiAgICB9KTtcblxuICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3UGxvdFJpbmcocGxvdCwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3UGxvdFJpbmcocGxvdCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wbG90VmlzdWFscy5zZXQocGxvdC5pZCwge1xuICAgICAgcGxvdElkOiBwbG90LmlkLFxuICAgICAgcmluZyxcbiAgICAgIGhpdFpvbmUsXG4gICAgICBzcHJpdGU6IG51bGwsXG4gICAgICBsZXZlbEJhZGdlLFxuICAgICAgYWZmaW5pdHlIaW50LFxuICAgICAgc2lsdEdsb3csXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbG90UmluZyhwbG90OiBQbG90U2xvdCwgaG92ZXJlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHZpcyA9IHRoaXMucGxvdFZpc3VhbHMuZ2V0KHBsb3QuaWQpO1xuICAgIGlmICghdmlzKSByZXR1cm47XG4gICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2ltLnN0YXRlLnNlbGVjdGVkUGxvdElkID09PSBwbG90LmlkO1xuICAgIGNvbnN0IGcgPSB2aXMucmluZztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBpZiAocGxvdC5idWlsZGluZyA9PT0gbnVsbCkge1xuICAgICAgY29uc3QgZmlsbEFscGhhID0gaG92ZXJlZCA/IDAuMzQgOiAwLjE2O1xuICAgICAgY29uc3Qgc3Ryb2tlQ29sb3IgPVxuICAgICAgICBwbG90LmFmZmluaXR5ID09PSAncml2ZXJiYW5rJ1xuICAgICAgICAgID8gMHg1ZWMyZDZcbiAgICAgICAgICA6IHBsb3QuYWZmaW5pdHkgPT09ICdvdXRza2lydHMnXG4gICAgICAgICAgICA/IDB4OGRiODYwXG4gICAgICAgICAgICA6IDB4ZTZiODRjO1xuICAgICAgZy5maWxsU3R5bGUoMHgyYTFhMTIsIGZpbGxBbHBoYSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKHBsb3QueCwgcGxvdC55ICsgOCwgMTI0LCA3NCk7XG4gICAgICBnLmxpbmVTdHlsZShob3ZlcmVkID8gMy41IDogMiwgaG92ZXJlZCA/IDB4ZmZmMGI4IDogc3Ryb2tlQ29sb3IsIGhvdmVyZWQgPyAwLjk1IDogMC43Mik7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UocGxvdC54LCBwbG90LnkgKyA4LCAxMjQsIDc0KTtcbiAgICB9IGVsc2UgaWYgKGhvdmVyZWQgfHwgaXNTZWxlY3RlZCkge1xuICAgICAgZy5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDQgOiAyLjUsIGlzU2VsZWN0ZWQgPyAweGZmZDU2YiA6IDB4ZjVlNmM4LCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlRWxsaXBzZShwbG90LngsIHBsb3QueSArIDEyLCAxMzQsIDgwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUGxvdENsaWNrZWQocGxvdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBwbG90ID0gdGhpcy5zaW0uc3RhdGUucGxvdHMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGxvdElkKTtcbiAgICBpZiAoIXBsb3QpIHJldHVybjtcblxuICAgIGlmIChwbG90LmJ1aWxkaW5nID09PSBudWxsKSB7XG4gICAgICBjb25zdCBidWlsZFR5cGUgPSB0aGlzLnNpbS5zdGF0ZS5zZWxlY3RlZEJ1aWxkO1xuICAgICAgaWYgKGJ1aWxkVHlwZSkge1xuICAgICAgICBjb25zdCBvayA9IHRoaXMuc2ltLmJ1aWxkT25QbG90KHBsb3RJZCwgYnVpbGRUeXBlKTtcbiAgICAgICAgaWYgKCFvaykge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybmluZycsIDAuNDUpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocGxvdC54LCBwbG90LnkgLSAyNCwgJ05lZWQgbW9yZSBHcmFpbiEnLCAnI0ZGOUU4QScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdFBsb3QodGhpcy5zaW0uc3RhdGUuc2VsZWN0ZWRQbG90SWQgPT09IHBsb3RJZCA/IG51bGwgOiBwbG90SWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQnVpbGRpbmdDaGFuZ2VkKHBsb3Q6IFBsb3RTbG90LCBhY3Rpb246ICdidWlsZCcgfCAndXBncmFkZScgfCAnY2xlYXInKTogdm9pZCB7XG4gICAgaWYgKGFjdGlvbiA9PT0gJ2J1aWxkJyB8fCBhY3Rpb24gPT09ICd1cGdyYWRlJykge1xuICAgICAgaWYgKHBsb3QuYnVpbGRpbmcgPT09ICdwb3R0ZXJ5X2tpbG4nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncG90dGVyeScsIDAuNzUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdidWlsZCcsIDAuNzUpO1xuICAgICAgfVxuICAgICAgY29uc3QgZGVmID0gcGxvdC5idWlsZGluZyA/IEJVSUxESU5HU1twbG90LmJ1aWxkaW5nXSA6IG51bGw7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICBwbG90LngsXG4gICAgICAgIHBsb3QueSAtIDQ2LFxuICAgICAgICBhY3Rpb24gPT09ICdidWlsZCcgPyBgJHtkZWY/LnNob3J0TmFtZSA/PyAnQnVpbHQnfSFgIDogJ1VwZ3JhZGVkIEx2LjIhJyxcbiAgICAgICAgJyNGRkU0OUUnXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBsb3QueCwgcGxvdC55IC0gMzYsICdQbG90IENsZWFyZWQnLCAnI0U2RDRCOCcpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNlYXNvblRpY2socGF5bG9hZDoge1xuICAgIGdyYWluRGVsdGE6IG51bWJlcjtcbiAgICBwb3BEZWx0YTogbnVtYmVyO1xuICAgIHBsb3RZaWVsZHM6IEFycmF5PHsgcGxvdElkOiBzdHJpbmc7IGFtb3VudDogbnVtYmVyIH0+O1xuICB9KTogdm9pZCB7XG4gICAgaWYgKHBheWxvYWQucGxvdFlpZWxkcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2hhcnZlc3QnLCAwLjQ1KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIHBheWxvYWQucGxvdFlpZWxkcykge1xuICAgICAgY29uc3QgcGxvdCA9IHRoaXMuc2ltLnN0YXRlLnBsb3RzLmZpbmQoKHApID0+IHAuaWQgPT09IGl0ZW0ucGxvdElkKTtcbiAgICAgIGlmIChwbG90KSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocGxvdC54LCBwbG90LnkgLSAzNCwgYCske2l0ZW0uYW1vdW50fSBHcmFpbmAsICcjRjdEMzZCJyk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChwYXlsb2FkLnBvcERlbHRhICE9PSAwKSB7XG4gICAgICBjb25zdCBjb2xvciA9IHBheWxvYWQucG9wRGVsdGEgPiAwID8gJyNBOEU2OTUnIDogJyNGRjhBN0EnO1xuICAgICAgY29uc3Qgc2lnbiA9IHBheWxvYWQucG9wRGVsdGEgPiAwID8gYCske3BheWxvYWQucG9wRGVsdGF9YCA6IGAke3BheWxvYWQucG9wRGVsdGF9YDtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoSEVBUlRIX1BPUy54LCBIRUFSVEhfUE9TLnkgLSA1NCwgYCR7c2lnbn0gUG9wYCwgY29sb3IpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRXZlbnRUcmlnZ2VyZWQodHlwZTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHR5cGUgPT09ICdmbG9vZCcpIHRoaXMuYXVkaW8ucGxheVNmeCgnZmxvb2QnLCAwLjcyKTtcbiAgICBlbHNlIGlmICh0eXBlID09PSAnZHJvdWdodCcpIHRoaXMuYXVkaW8ucGxheVNmeCgnZHJvdWdodCcsIDAuNjgpO1xuICAgIGVsc2UgaWYgKHR5cGUgPT09ICdvdXRicmVhaycgfHwgdHlwZSA9PT0gJ3VucmVzdCcpIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybmluZycsIDAuNyk7XG4gICAgZWxzZSBpZiAodHlwZSA9PT0gJ2VyYScpIHRoaXMuYXVkaW8ucGxheVNmeCgndmljdG9yeScsIDAuNjgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2xpY3lUcmlnZ2VyZWQoa2luZDogJ2xhd3Nfb24nIHwgJ2xhd3Nfb2ZmJyB8ICdkYW5jZScpOiB2b2lkIHtcbiAgICBpZiAoa2luZCA9PT0gJ2RhbmNlJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkYW5jZScsIDAuOCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KEhFQVJUSF9QT1MueCwgSEVBUlRIX1BPUy55IC0gNzIsICdIYXJ2ZXN0IERhbmNlIScsICcjRkZFMjdBJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbGF3JywgMC43Mik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICBIRUFSVEhfUE9TLngsXG4gICAgICAgIEhFQVJUSF9QT1MueSAtIDcyLFxuICAgICAgICBraW5kID09PSAnbGF3c19vbicgPyAnU3RyaWN0IExhd3MgRW5hY3RlZCcgOiAnTGF3cyBFYXNlZCcsXG4gICAgICAgIGtpbmQgPT09ICdsYXdzX29uJyA/ICcjRkY5QTdBJyA6ICcjQkZFNkE4J1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGxWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcblxuICAgIC8vIFN5bmMgcGxvdCBzcHJpdGVzICYgYmFkZ2VzXG4gICAgZm9yIChjb25zdCBwbG90IG9mIHMucGxvdHMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMucGxvdFZpc3VhbHMuZ2V0KHBsb3QuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICB0aGlzLmRyYXdQbG90UmluZyhwbG90LCBmYWxzZSk7XG4gICAgICB2aXMuYWZmaW5pdHlIaW50LnNldFZpc2libGUocGxvdC5idWlsZGluZyA9PT0gbnVsbCk7XG4gICAgICB2aXMuc2lsdEdsb3cuc2V0QWxwaGEocGxvdC5lbnJpY2hlZFNlYXNvbnMgPiAwID8gMC4yOCA6IDApO1xuXG4gICAgICBpZiAocGxvdC5idWlsZGluZykge1xuICAgICAgICBjb25zdCBrZXkgPSBCVUlMRElOR1NbcGxvdC5idWlsZGluZ10uc3ByaXRlS2V5O1xuICAgICAgICBpZiAoIXZpcy5zcHJpdGUgfHwgdmlzLnNwcml0ZS50ZXh0dXJlLmtleSAhPT0ga2V5KSB7XG4gICAgICAgICAgdmlzLnNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKHBsb3QueCwgcGxvdC55IC0gNCwga2V5KS5zZXREZXB0aCgxNSArIE1hdGgucm91bmQocGxvdC55IC8gODApKTtcbiAgICAgICAgICBpbWcuc2V0U2NhbGUoMC4xKTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogaW1nLFxuICAgICAgICAgICAgc2NhbGU6IHBsb3QubGV2ZWwgPT09IDIgPyAwLjYyIDogMC41NixcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB2aXMuc3ByaXRlID0gaW1nO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUocGxvdC5sZXZlbCA9PT0gMiA/IDAuNjIgOiAwLjU2KTtcbiAgICAgICAgfVxuICAgICAgICB2aXMubGV2ZWxCYWRnZS5zZXRWaXNpYmxlKHBsb3QubGV2ZWwgPj0gMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAodmlzLnNwcml0ZSkge1xuICAgICAgICAgIHZpcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIHZpcy5zcHJpdGUgPSBudWxsO1xuICAgICAgICB9XG4gICAgICAgIHZpcy5sZXZlbEJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN5bmMgb3JnYW5pYyBtdWRicmljayBodXRzIHdpdGggcG9wdWxhdGlvblxuICAgIEhVVF9TTE9UUy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGh1dCA9IHRoaXMuaHV0U3ByaXRlc1tpZHhdO1xuICAgICAgaWYgKCFodXQpIHJldHVybjtcbiAgICAgIGNvbnN0IHNob3VsZFNob3cgPSBzLnBvcHVsYXRpb24gPj0gc2xvdC5wb3BUaHJlc2hvbGQ7XG4gICAgICBpZiAoc2hvdWxkU2hvdyAmJiAhaHV0LnZpc2libGUpIHtcbiAgICAgICAgaHV0LnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4xKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBodXQsXG4gICAgICAgICAgc2NhbGU6IDAuNDYsXG4gICAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKCFzaG91bGRTaG93ICYmIGh1dC52aXNpYmxlKSB7XG4gICAgICAgIGh1dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFN5bmMgTW9udW1lbnQgb2YgU2NpZW5jZSAmIEFydFxuICAgIGNvbnN0IHNob3dNb251bWVudCA9IHMuZXJhID49IDQ7XG4gICAgaWYgKHNob3dNb251bWVudCAmJiAhdGhpcy5tb251bWVudFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICB0aGlzLm1vbnVtZW50U3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMCkuc2V0U2NhbGUoMC40KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMubW9udW1lbnRTcHJpdGUsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBzY2FsZTogMC44NixcbiAgICAgICAgZHVyYXRpb246IDcwMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKCFzaG93TW9udW1lbnQgJiYgdGhpcy5tb251bWVudFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICB0aGlzLm1vbnVtZW50U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgYXRtb3NwaGVyaWMgZmxvb2QgJiBkcm91Z2h0IG92ZXJsYXlzXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZmxvb2RPdmVybGF5LFxuICAgICAgYWxwaGE6IHMuZmxvb2RBY3RpdmUgPyAxIDogMCxcbiAgICAgIGR1cmF0aW9uOiA1MDAsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZHJvdWdodE92ZXJsYXksXG4gICAgICBhbHBoYTogcy5kcm91Z2h0QWN0aXZlID8gMC4xNiA6IDAsXG4gICAgICBkdXJhdGlvbjogNTAwLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jVmlsbGFnZXJDb3VudCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVmlsbGFnZXJDb3VudCgpOiB2b2lkIHtcbiAgICBjb25zdCBkZXNpcmVkID0gTWF0aC5tYXgoNiwgTWF0aC5taW4oMTgsIE1hdGgucm91bmQodGhpcy5zaW0uc3RhdGUucG9wdWxhdGlvbiAqIDAuMzUpKSk7XG4gICAgd2hpbGUgKHRoaXMudmlsbGFnZXJzLmxlbmd0aCA8IGRlc2lyZWQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3RhcnRYID0gSEVBUlRIX1BPUy54ICsgTWF0aC5jb3MoYW5nbGUpICogOTA7XG4gICAgICBjb25zdCBzdGFydFkgPSBIRUFSVEhfUE9TLnkgKyBNYXRoLnNpbihhbmdsZSkgKiA1NTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoc3RhcnRYLCBzdGFydFksIHRoaXMuaGFzV2Fsa0FuaW0gPyAndmlsbGFnZXJfd2Fsa19fZjAwMCcgOiAndmlsbGFnZXInKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgdGhpcy5oYXNXYWxrQW5pbSA/IDAuOTkyMiA6IDAuODUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAuc2V0RGVwdGgoMjgpO1xuICAgICAgaWYgKHRoaXMuaGFzV2Fsa0FuaW0pIHtcbiAgICAgICAgc3ByaXRlLnBsYXkoJ3ZpbGxhZ2VyX3dhbGsnKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGFnZW50OiBWaWxsYWdlckFnZW50ID0ge1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHRhcmdldFg6IHN0YXJ0WCxcbiAgICAgICAgdGFyZ2V0WTogc3RhcnRZLFxuICAgICAgICBzcGVlZDogNDQgKyBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgIHdhaXRUaW1lcjogTWF0aC5yYW5kb20oKSAqIDEuMixcbiAgICAgIH07XG4gICAgICB0aGlzLnBpY2tOZXh0VGFyZ2V0KGFnZW50KTtcbiAgICAgIHRoaXMudmlsbGFnZXJzLnB1c2goYWdlbnQpO1xuICAgIH1cbiAgICB3aGlsZSAodGhpcy52aWxsYWdlcnMubGVuZ3RoID4gZGVzaXJlZCkge1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMudmlsbGFnZXJzLnBvcCgpO1xuICAgICAgcmVtb3ZlZD8uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tOZXh0VGFyZ2V0KGFnZW50OiBWaWxsYWdlckFnZW50KTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlUGxvdHMgPSB0aGlzLnNpbS5zdGF0ZS5wbG90cy5maWx0ZXIoKHApID0+IHAuYnVpbGRpbmcgIT09IG51bGwpO1xuICAgIGlmIChhY3RpdmVQbG90cy5sZW5ndGggPiAwICYmIE1hdGgucmFuZG9tKCkgPCAwLjcyKSB7XG4gICAgICBjb25zdCBjaG9zZW4gPSBhY3RpdmVQbG90c1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhY3RpdmVQbG90cy5sZW5ndGgpXTtcbiAgICAgIGFnZW50LnRhcmdldFggPSBjaG9zZW4ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDY0O1xuICAgICAgYWdlbnQudGFyZ2V0WSA9IGNob3Nlbi55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgYWdlbnQudGFyZ2V0WCA9IEhFQVJUSF9QT1MueCArIE1hdGguY29zKGFuZ2xlKSAqICg2MCArIE1hdGgucmFuZG9tKCkgKiA3NSk7XG4gICAgICBhZ2VudC50YXJnZXRZID0gSEVBUlRIX1BPUy55ICsgTWF0aC5zaW4oYW5nbGUpICogKDQwICsgTWF0aC5yYW5kb20oKSAqIDQ4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMyQTFBMTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEzNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cENhbWVyYUlucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuY2FtU3RhcnRYID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWDtcbiAgICAgIHRoaXMuY2FtU3RhcnRZID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IHpvb20gPSB0aGlzLmNhbWVyYXMubWFpbi56b29tO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxYID0gdGhpcy5jYW1TdGFydFggLSBkeCAvIHpvb207XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFkgPSB0aGlzLmNhbVN0YXJ0WSAtIGR5IC8gem9vbTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICd3aGVlbCcsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfZ29zOiB1bmtub3duLCBfZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgICAgY29uc3QgbWluWm9vbSA9IHRoaXMuZ2V0Rml0Wm9vbSgpO1xuICAgICAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAoY2FtLnpvb20gLSBkeSAqIDAuMDAwOCwgbWluWm9vbSwgbWluWm9vbSAqIDEuODUpO1xuICAgICAgICBjYW0uc2V0Wm9vbShuZXh0KTtcbiAgICAgIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRGaXRab29tKCk6IG51bWJlciB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgdGhpcy5zY2FsZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIC8vIEZpdCB0aGUgdmFsbGV5IG5pY2VseSB3aXRoIHNsaWdodCBjb3ZlciBzbyBubyBibGFjayBiYXJzIGFwcGVhclxuICAgIHJldHVybiBNYXRoLm1heCh3IC8gV09STERfV0lEVEgsIGggLyBXT1JMRF9IRUlHSFQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB6b29tID0gdGhpcy5nZXRGaXRab29tKCk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjQ4KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUodGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuXG4gICAgLy8gQWR2YW5jZSBzZXR0bGVtZW50IHNpbXVsYXRpb25cbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB0aGlzLmh1ZC51cGRhdGVTZWFzb25CYXIodGhpcy5zaW0uc3RhdGUuc2Vhc29uUHJvZ3Jlc3MpO1xuXG4gICAgLy8gSGVhcnRoIGZpcmVsaWdodCBwdWxzZVxuICAgIGNvbnN0IHB1bHNlID0gMC4yMiArIE1hdGguc2luKHRpbWUgKiAwLjAwNykgKiAwLjA2O1xuICAgIHRoaXMuaGVhcnRoRmlyZUdsb3cuc2V0QWxwaGEocHVsc2UpLnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aW1lICogMC4wMTEpICogMC4wNyk7XG5cbiAgICAvLyBSaXZlciByaXBwbGVzIGRyaWZ0XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucml2ZXJSaXBwbGVzKSB7XG4gICAgICByLmxpbmUueCA9IHIuYmFzZVggKyBNYXRoLnNpbih0aW1lICogMC4wMDE0ICsgci5waGFzZSkgKiAyNjtcbiAgICAgIHIubGluZS5hbHBoYSA9IDAuMiArIChNYXRoLnNpbih0aW1lICogMC4wMDIgKyByLnBoYXNlKSAqIDAuNSArIDAuNSkgKiAwLjI0O1xuICAgIH1cblxuICAgIC8vIFNtb2tlIHB1ZmZzIGZyb20gSGVhcnRoIGFuZCBhY3RpdmUgUG90dGVyeSBLaWxuc1xuICAgIHRoaXMuc21va2VUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5zbW9rZVRpbWVyID49IDAuNDUpIHtcbiAgICAgIHRoaXMuc21va2VUaW1lciA9IDA7XG4gICAgICB0aGlzLnNwYXduU21va2UoSEVBUlRIX1BPUy54LCBIRUFSVEhfUE9TLnkgLSAxOCwgMHhmMmUzY2MpO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2ltLnN0YXRlLnBsb3RzKSB7XG4gICAgICAgIGlmIChwLmJ1aWxkaW5nID09PSAncG90dGVyeV9raWxuJykge1xuICAgICAgICAgIHRoaXMuc3Bhd25TbW9rZShwLnggKyAxMiwgcC55IC0gNDQsIDB4ZDhjM2E1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNtb2tlUHVmZnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNtb2tlUHVmZnNbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICBzLnB1ZmYuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNtb2tlUHVmZnMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgdCA9IHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgICAgcy5wdWZmLnggKz0gcy52eCAqIGR0O1xuICAgICAgICBzLnB1ZmYueSArPSBzLnZ5ICogZHQ7XG4gICAgICAgIHMucHVmZi5zZXRTY2FsZSgwLjYgKyB0ICogMS40KTtcbiAgICAgICAgcy5wdWZmLnNldEFscGhhKCgxIC0gdCkgKiAwLjM0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJ2ZXN0IERhbmNlIGdsb3dpbmcgZmlyZWZsaWVzIGFyb3VuZCB0aGUgSGVhcnRoXG4gICAgY29uc3QgZGFuY2VBY3RpdmUgPSB0aGlzLnNpbS5zdGF0ZS5oYXJ2ZXN0RGFuY2VTZWFzb25zID4gMDtcbiAgICB0aGlzLmRhbmNlUGFydGljbGVzLmZvckVhY2goKGRvdCwgaSkgPT4ge1xuICAgICAgaWYgKGRhbmNlQWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aW1lICogMC4wMDE4ICsgKGkgLyB0aGlzLmRhbmNlUGFydGljbGVzLmxlbmd0aCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgcmFkID0gNzUgKyBNYXRoLnNpbih0aW1lICogMC4wMDMgKyBpKSAqIDI4O1xuICAgICAgICBkb3Quc2V0UG9zaXRpb24oXG4gICAgICAgICAgSEVBUlRIX1BPUy54ICsgTWF0aC5jb3MoYSkgKiByYWQsXG4gICAgICAgICAgSEVBUlRIX1BPUy55ICsgTWF0aC5zaW4oYSkgKiByYWQgKiAwLjY1IC0gOFxuICAgICAgICApO1xuICAgICAgICBkb3Quc2V0QWxwaGEoMC41NSArIE1hdGguc2luKHRpbWUgKiAwLjAwOCArIGkpICogMC4zNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkb3Quc2V0QWxwaGEoMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgd2Fsa2luZyB2aWxsYWdlcnNcbiAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLnNpbS5zdGF0ZS5oYXJ2ZXN0RGFuY2VTZWFzb25zID4gMCA/IDEuMyA6IDEuMDtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52aWxsYWdlcnMpIHtcbiAgICAgIGlmICh2LndhaXRUaW1lciA+IDApIHtcbiAgICAgICAgdi53YWl0VGltZXIgLT0gZHQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgZHggPSB2LnRhcmdldFggLSB2LnNwcml0ZS54O1xuICAgICAgY29uc3QgZHkgPSB2LnRhcmdldFkgLSB2LnNwcml0ZS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgMTApIHtcbiAgICAgICAgdi53YWl0VGltZXIgPSAwLjYgKyBNYXRoLnJhbmRvbSgpICogMS40O1xuICAgICAgICB0aGlzLnBpY2tOZXh0VGFyZ2V0KHYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3RlcCA9IHYuc3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgICAgdi5zcHJpdGUueCArPSAoZHggLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgIHYuc3ByaXRlLnkgKz0gKGR5IC8gZGlzdCkgKiBzdGVwO1xuICAgICAgICB2LnNwcml0ZS5zZXRGbGlwWChkeCA8IDApO1xuICAgICAgICBpZiAoIXRoaXMuaGFzV2Fsa0FuaW0pIHtcbiAgICAgICAgICB2LnNwcml0ZS55ICs9IE1hdGguc2luKHRpbWUgKiAwLjAxNSArIHYuc3BlZWQpICogMC4yNTtcbiAgICAgICAgfVxuICAgICAgICB2LnNwcml0ZS5zZXREZXB0aCgxNiArIE1hdGgucm91bmQodi5zcHJpdGUueSAvIDQwKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNtb2tlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc21va2VQdWZmcy5sZW5ndGggPiAyNikgcmV0dXJuO1xuICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZC5jaXJjbGUoeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLCB5LCA3LCBjb2xvciwgMC4zMikuc2V0RGVwdGgoMzYpO1xuICAgIHRoaXMuc21va2VQdWZmcy5wdXNoKHtcbiAgICAgIHB1ZmYsXG4gICAgICB2eDogOCArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgdnk6IC0yMiAtIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAyLjIsXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQlVJTERJTkdTLFxuICBFUkFfTkFNRVMsXG4gIFNFQVNPTl9EVVJBVElPTl9TRUMsXG4gIFNFQVNPTlMsXG4gIGNyZWF0ZUluaXRpYWxQbG90cyxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBBY3RpdmVFdmVudCwgQnVpbGRpbmdUeXBlLCBQbG90U2xvdCwgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzdGF0ZTogU2ltU3RhdGUpID0+IHZvaWQ7XG4gIHNlYXNvblRpY2s6IChwYXlsb2FkOiB7XG4gICAgZ3JhaW5EZWx0YTogbnVtYmVyO1xuICAgIHBvcERlbHRhOiBudW1iZXI7XG4gICAgcGxvdFlpZWxkczogQXJyYXk8eyBwbG90SWQ6IHN0cmluZzsgYW1vdW50OiBudW1iZXIgfT47XG4gIH0pID0+IHZvaWQ7XG4gIGJ1aWxkaW5nQ2hhbmdlZDogKHBsb3Q6IFBsb3RTbG90LCBhY3Rpb246ICdidWlsZCcgfCAndXBncmFkZScgfCAnY2xlYXInKSA9PiB2b2lkO1xuICBldmVudFRyaWdnZXJlZDogKGV2dDogQWN0aXZlRXZlbnQpID0+IHZvaWQ7XG4gIHBvbGljeVRyaWdnZXJlZDogKGtpbmQ6ICdsYXdzX29uJyB8ICdsYXdzX29mZicgfCAnZGFuY2UnKSA9PiB2b2lkO1xuICBlcmFBZHZhbmNlZDogKGVyYTogbnVtYmVyKSA9PiB2b2lkO1xuICBnYW1lRW5kZWQ6ICh2aWN0b3J5OiBib29sZWFuLCByZWFzb246IHN0cmluZykgPT4gdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIFNldHRsZW1lbnRTaW0ge1xuICBwdWJsaWMgcmVhZG9ubHkgZXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+KCk7XG4gIHB1YmxpYyBzdGF0ZTogU2ltU3RhdGU7XG4gIHByaXZhdGUgc2Vhc29uRWxhcHNlZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlSW5pdGlhbFN0YXRlKCk6IFNpbVN0YXRlIHtcbiAgICBjb25zdCBwbG90cyA9IGNyZWF0ZUluaXRpYWxQbG90cygpO1xuICAgIGNvbnN0IHN0YXRlOiBTaW1TdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHllYXI6IDEsXG4gICAgICBzZWFzb25JbmRleDogMCxcbiAgICAgIHNlYXNvbjogJ1NwcmluZycsXG4gICAgICBzZWFzb25Qcm9ncmVzczogMCxcbiAgICAgIGVyYTogMSxcbiAgICAgIGVyYU5hbWU6IEVSQV9OQU1FU1sxXSxcbiAgICAgIHNjb3JlOiAxMjAsXG5cbiAgICAgIGdyYWluOiA1NSxcbiAgICAgIG1heEdyYWluOiAxMjAsXG4gICAgICBsYXN0R3JhaW5EZWx0YTogMTIsXG4gICAgICBwb3B1bGF0aW9uOiAxMixcbiAgICAgIGxhYm9yVXNlZDogNyxcbiAgICAgIGxhYm9yQ2FwYWNpdHk6IDEyLFxuXG4gICAgICBzYW5pdGF0aW9uOiA4NCxcbiAgICAgIGhlYWx0aDogODIsXG4gICAgICBkaXZlcnNpdHk6IDc0LFxuICAgICAgbW9yYWxlOiA3NixcbiAgICAgIHVucmVzdDogOCxcblxuICAgICAgc3RyaWN0TGF3czogZmFsc2UsXG4gICAgICBoYXJ2ZXN0RGFuY2VTZWFzb25zOiAwLFxuICAgICAgaGFydmVzdERhbmNlQ29vbGRvd246IDAsXG4gICAgICBkcm91Z2h0QWN0aXZlOiBmYWxzZSxcbiAgICAgIGZsb29kQWN0aXZlOiBmYWxzZSxcbiAgICAgIG91dGJyZWFrQWN0aXZlOiBmYWxzZSxcblxuICAgICAgcGxvdHMsXG4gICAgICBzZWxlY3RlZEJ1aWxkOiAnd2hlYXRfcGxvdCcsXG4gICAgICBzZWxlY3RlZFBsb3RJZDogbnVsbCxcbiAgICAgIGFjdGl2ZUV2ZW50OiBudWxsLFxuICAgICAgZW5kUmVhc29uOiAnJyxcbiAgICAgIHNhbmRib3hDb250aW51ZWQ6IGZhbHNlLFxuXG4gICAgICBzcGVlZDogMSxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLnJlY29tcHV0ZUNhcGFjaXRpZXMoc3RhdGUpO1xuICAgIHJldHVybiBzdGF0ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChzdGFydEltbWVkaWF0ZWx5ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnNlYXNvbkVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICAgIGlmIChzdGFydEltbWVkaWF0ZWx5KSB7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29udGludWVTYW5kYm94KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3RhdGUuc2FuZGJveENvbnRpbnVlZCA9IHRydWU7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSAhdGhpcy5zdGF0ZS5wYXVzZWQ7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU3BlZWQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zcGVlZCA9IHRoaXMuc3RhdGUuc3BlZWQgPT09IDEgPyAyIDogMTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RCdWlsZCh0eXBlOiBCdWlsZGluZ1R5cGUgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZEJ1aWxkID0gdGhpcy5zdGF0ZS5zZWxlY3RlZEJ1aWxkID09PSB0eXBlID8gbnVsbCA6IHR5cGU7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2VsZWN0ZWRCdWlsZCkge1xuICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFBsb3RJZCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFBsb3QocGxvdElkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFBsb3RJZCA9IHBsb3RJZDtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBjb3VudEJ1aWxkaW5ncyh0eXBlOiBCdWlsZGluZ1R5cGUpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnN0YXRlLnBsb3RzLnJlZHVjZSgoYWNjLCBwKSA9PiBhY2MgKyAocC5idWlsZGluZyA9PT0gdHlwZSA/IHAubGV2ZWwgOiAwKSwgMCk7XG4gIH1cblxuICBwdWJsaWMgY291bnRQbG90VHlwZSh0eXBlOiBCdWlsZGluZ1R5cGUpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnN0YXRlLnBsb3RzLmZpbHRlcigocCkgPT4gcC5idWlsZGluZyA9PT0gdHlwZSkubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGJ1aWxkT25QbG90KHBsb3RJZDogc3RyaW5nLCB0eXBlOiBCdWlsZGluZ1R5cGUpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBsb3QgPSB0aGlzLnN0YXRlLnBsb3RzLmZpbmQoKHApID0+IHAuaWQgPT09IHBsb3RJZCk7XG4gICAgaWYgKCFwbG90IHx8IHBsb3QuYnVpbGRpbmcgIT09IG51bGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZWYgPSBCVUlMRElOR1NbdHlwZV07XG4gICAgaWYgKHRoaXMuc3RhdGUuZ3JhaW4gPCBkZWYuY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zdGF0ZS5ncmFpbiAtPSBkZWYuY29zdDtcbiAgICBwbG90LmJ1aWxkaW5nID0gdHlwZTtcbiAgICBwbG90LmxldmVsID0gMTtcbiAgICB0aGlzLnJlY29tcHV0ZUNhcGFjaXRpZXModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jaGVja0VyYVByb2dyZXNzKCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnYnVpbGRpbmdDaGFuZ2VkJywgcGxvdCwgJ2J1aWxkJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXBncmFkZVBsb3QocGxvdElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBsb3QgPSB0aGlzLnN0YXRlLnBsb3RzLmZpbmQoKHApID0+IHAuaWQgPT09IHBsb3RJZCk7XG4gICAgaWYgKCFwbG90IHx8ICFwbG90LmJ1aWxkaW5nIHx8IHBsb3QubGV2ZWwgPj0gMikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HU1twbG90LmJ1aWxkaW5nXTtcbiAgICBpZiAodGhpcy5zdGF0ZS5ncmFpbiA8IGRlZi51cGdyYWRlQ29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zdGF0ZS5ncmFpbiAtPSBkZWYudXBncmFkZUNvc3Q7XG4gICAgcGxvdC5sZXZlbCA9IDI7XG4gICAgdGhpcy5yZWNvbXB1dGVDYXBhY2l0aWVzKHRoaXMuc3RhdGUpO1xuICAgIHRoaXMuY2hlY2tFcmFQcm9ncmVzcygpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2J1aWxkaW5nQ2hhbmdlZCcsIHBsb3QsICd1cGdyYWRlJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJQbG90KHBsb3RJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwbG90ID0gdGhpcy5zdGF0ZS5wbG90cy5maW5kKChwKSA9PiBwLmlkID09PSBwbG90SWQpO1xuICAgIGlmICghcGxvdCB8fCAhcGxvdC5idWlsZGluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlZiA9IEJVSUxESU5HU1twbG90LmJ1aWxkaW5nXTtcbiAgICB0aGlzLnN0YXRlLmdyYWluID0gTWF0aC5taW4odGhpcy5zdGF0ZS5tYXhHcmFpbiwgdGhpcy5zdGF0ZS5ncmFpbiArIE1hdGgucm91bmQoZGVmLmNvc3QgKiAwLjUpKTtcbiAgICBwbG90LmJ1aWxkaW5nID0gbnVsbDtcbiAgICBwbG90LmxldmVsID0gMTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUGxvdElkID0gbnVsbDtcbiAgICB0aGlzLnJlY29tcHV0ZUNhcGFjaXRpZXModGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnYnVpbGRpbmdDaGFuZ2VkJywgcGxvdCwgJ2NsZWFyJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU3RyaWN0TGF3cygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuc3RyaWN0TGF3cyA9ICF0aGlzLnN0YXRlLnN0cmljdExhd3M7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgncG9saWN5VHJpZ2dlcmVkJywgdGhpcy5zdGF0ZS5zdHJpY3RMYXdzID8gJ2xhd3Nfb24nIDogJ2xhd3Nfb2ZmJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckhhcnZlc3REYW5jZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLmhhcnZlc3REYW5jZUNvb2xkb3duID4gMCB8fCB0aGlzLnN0YXRlLmdyYWluIDwgMjIpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc3RhdGUuZ3JhaW4gLT0gMjI7XG4gICAgdGhpcy5zdGF0ZS5oYXJ2ZXN0RGFuY2VTZWFzb25zID0gMjtcbiAgICB0aGlzLnN0YXRlLmhhcnZlc3REYW5jZUNvb2xkb3duID0gMztcbiAgICB0aGlzLnN0YXRlLnVucmVzdCA9IGNsYW1wKHRoaXMuc3RhdGUudW5yZXN0IC0gMjUsIDAsIDEwMCk7XG4gICAgdGhpcy5zdGF0ZS5tb3JhbGUgPSBjbGFtcCh0aGlzLnN0YXRlLm1vcmFsZSArIDIwLCAwLCAxMDApO1xuICAgIGNvbnN0IGV2dDogQWN0aXZlRXZlbnQgPSB7XG4gICAgICB0eXBlOiAnZGFuY2UnLFxuICAgICAgdGl0bGU6ICdIYXJ2ZXN0IERhbmNlIScsXG4gICAgICBtZXNzYWdlOiAnRHJ1bXMgJiBhdXR1bW4gZmlyZXMgbGlmdCBzcGlyaXRzISAtMjUlIFVucmVzdCwgKzI1JSB3b3JrIHNwZWVkIGZvciAyIHNlYXNvbnMuJyxcbiAgICAgIHJlbWFpbmluZ1NlYXNvbnM6IDIsXG4gICAgfTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUV2ZW50ID0gZXZ0O1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3BvbGljeVRyaWdnZXJlZCcsICdkYW5jZScpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2V2ZW50VHJpZ2dlcmVkJywgZXZ0KTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBzY2FsZWQgPSBkdFNlY29uZHMgKiB0aGlzLnN0YXRlLnNwZWVkO1xuICAgIHRoaXMuc2Vhc29uRWxhcHNlZCArPSBzY2FsZWQ7XG4gICAgd2hpbGUgKHRoaXMuc2Vhc29uRWxhcHNlZCA+PSBTRUFTT05fRFVSQVRJT05fU0VDKSB7XG4gICAgICB0aGlzLnNlYXNvbkVsYXBzZWQgLT0gU0VBU09OX0RVUkFUSU9OX1NFQztcbiAgICAgIHRoaXMuYWR2YW5jZVNlYXNvbigpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIGJyZWFrO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLnNlYXNvblByb2dyZXNzID0gY2xhbXAodGhpcy5zZWFzb25FbGFwc2VkIC8gU0VBU09OX0RVUkFUSU9OX1NFQywgMCwgMSk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUNhcGFjaXRpZXMoczogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBraWxucyA9IHMucGxvdHMucmVkdWNlKChhY2MsIHApID0+IGFjYyArIChwLmJ1aWxkaW5nID09PSAncG90dGVyeV9raWxuJyA/IHAubGV2ZWwgOiAwKSwgMCk7XG4gICAgcy5tYXhHcmFpbiA9IDEyMCArIGtpbG5zICogMTIwO1xuICAgIHMuZ3JhaW4gPSBjbGFtcChzLmdyYWluLCAwLCBzLm1heEdyYWluKTtcbiAgICBzLmxhYm9yQ2FwYWNpdHkgPSBNYXRoLm1heCg4LCBNYXRoLmZsb29yKHMucG9wdWxhdGlvbikpO1xuICAgIHMubGFib3JVc2VkID0gcy5wbG90cy5yZWR1Y2UoKGFjYywgcCkgPT4ge1xuICAgICAgaWYgKCFwLmJ1aWxkaW5nKSByZXR1cm4gYWNjO1xuICAgICAgcmV0dXJuIGFjYyArIEJVSUxESU5HU1twLmJ1aWxkaW5nXS5sYWJvciArIChwLmxldmVsID4gMSA/IDIgOiAwKTtcbiAgICB9LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVNlYXNvbigpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBzLnNlYXNvbkluZGV4ID0gKHMuc2Vhc29uSW5kZXggKyAxKSAlIDQ7XG4gICAgaWYgKHMuc2Vhc29uSW5kZXggPT09IDApIHtcbiAgICAgIHMueWVhciArPSAxO1xuICAgIH1cbiAgICBzLnNlYXNvbiA9IFNFQVNPTlNbcy5zZWFzb25JbmRleF07XG5cbiAgICAvLyBEZWNyZW1lbnQgdGltZXJzXG4gICAgaWYgKHMuaGFydmVzdERhbmNlU2Vhc29ucyA+IDApIHMuaGFydmVzdERhbmNlU2Vhc29ucyAtPSAxO1xuICAgIGlmIChzLmhhcnZlc3REYW5jZUNvb2xkb3duID4gMCkgcy5oYXJ2ZXN0RGFuY2VDb29sZG93biAtPSAxO1xuICAgIGlmIChzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICBzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1NlYXNvbnMgLT0gMTtcbiAgICAgIGlmIChzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1NlYXNvbnMgPD0gMCkge1xuICAgICAgICBzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgcy5mbG9vZEFjdGl2ZSA9IGZhbHNlO1xuICAgIHMuZHJvdWdodEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgLy8gU2Vhc29uYWwgZW52aXJvbm1lbnRhbCBldmVudHMgKGRldGVybWluaXN0aWMtZnJpZW5kbHkgY2FkZW5jZSArIHZhcmlldHkpXG4gICAgaWYgKHMuc2Vhc29uID09PSAnU3ByaW5nJyAmJiBzLnllYXIgPj0gMiAmJiBzLnllYXIgJSAyID09PSAwKSB7XG4gICAgICBzLmZsb29kQWN0aXZlID0gdHJ1ZTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiBzLnBsb3RzKSB7XG4gICAgICAgIGlmIChwLmFmZmluaXR5ID09PSAncml2ZXJiYW5rJykge1xuICAgICAgICAgIHAuZW5yaWNoZWRTZWFzb25zID0gMztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY29uc3QgZXZ0OiBBY3RpdmVFdmVudCA9IHtcbiAgICAgICAgdHlwZTogJ2Zsb29kJyxcbiAgICAgICAgdGl0bGU6ICdSaXZlciBGbG9vZCEnLFxuICAgICAgICBtZXNzYWdlOiAnUmlzaW5nIHdhdGVycyB3YXNoIHVucHJvdGVjdGVkIHJpdmVyYmFuayBjcm9wcyAoLTQwJSBub3cpLCBidXQgZW5yaWNoIHNpbHQgKCs0MCUgZm9yIDMgc2Vhc29ucykhJyxcbiAgICAgICAgcmVtYWluaW5nU2Vhc29uczogMSxcbiAgICAgIH07XG4gICAgICBzLmFjdGl2ZUV2ZW50ID0gZXZ0O1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnZXZlbnRUcmlnZ2VyZWQnLCBldnQpO1xuICAgIH0gZWxzZSBpZiAocy5zZWFzb24gPT09ICdTdW1tZXInICYmIHMueWVhciA+PSAyICYmIHMueWVhciAlIDIgPT09IDEpIHtcbiAgICAgIHMuZHJvdWdodEFjdGl2ZSA9IHRydWU7XG4gICAgICBjb25zdCBldnQ6IEFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICB0eXBlOiAnZHJvdWdodCcsXG4gICAgICAgIHRpdGxlOiAnUHJvbG9uZ2VkIERyb3VnaHQhJyxcbiAgICAgICAgbWVzc2FnZTogJ1BhcmNoZWQgc3VtbWVyIHdpbmRzIHdpdGhlciB1bi1pcnJpZ2F0ZWQgZmFybXMgKC03MCUpLiBJcnJpZ2F0aW9uIENhbmFscyBwcm90ZWN0IGNyb3BzIScsXG4gICAgICAgIHJlbWFpbmluZ1NlYXNvbnM6IDEsXG4gICAgICB9O1xuICAgICAgcy5hY3RpdmVFdmVudCA9IGV2dDtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2V2ZW50VHJpZ2dlcmVkJywgZXZ0KTtcbiAgICB9XG5cbiAgICAvLyBSZWNvbXB1dGUgY2FwYWNpdGllcyAmIGxhYm9yIGVmZmljaWVuY3lcbiAgICB0aGlzLnJlY29tcHV0ZUNhcGFjaXRpZXMocyk7XG4gICAgY29uc3QgbGFib3JFZmYgPSBzLmxhYm9yVXNlZCA+IDAgPyBjbGFtcChzLmxhYm9yQ2FwYWNpdHkgLyBzLmxhYm9yVXNlZCwgMC40NSwgMS4wKSA6IDEuMDtcblxuICAgIC8vIENvdW50IHN0cnVjdHVyZXNcbiAgICBjb25zdCB3aGVhdFBvd2VyID0gdGhpcy5jb3VudEJ1aWxkaW5ncygnd2hlYXRfcGxvdCcpO1xuICAgIGNvbnN0IGZvcmFnZVBvd2VyID0gdGhpcy5jb3VudEJ1aWxkaW5ncygnZm9yYWdpbmdfZ3JvdmUnKTtcbiAgICBjb25zdCBraWxuUG93ZXIgPSB0aGlzLmNvdW50QnVpbGRpbmdzKCdwb3R0ZXJ5X2tpbG4nKTtcbiAgICBjb25zdCBjYW5hbFBvd2VyID0gdGhpcy5jb3VudEJ1aWxkaW5ncygnaXJyaWdhdGlvbl9jYW5hbCcpO1xuICAgIGNvbnN0IHdlbGxQb3dlciA9IHRoaXMuY291bnRCdWlsZGluZ3MoJ3Nhbml0YXRpb25fd2VsbCcpO1xuXG4gICAgLy8gR2xvYmFsIHdvcmsgc3BlZWQgbXVsdGlwbGllclxuICAgIGxldCB3b3JrTXVsdCA9IGxhYm9yRWZmO1xuICAgIGlmIChzLnN0cmljdExhd3MpIHdvcmtNdWx0ICo9IDEuMzU7XG4gICAgaWYgKHMuaGFydmVzdERhbmNlU2Vhc29ucyA+IDApIHdvcmtNdWx0ICo9IDEuMjU7XG4gICAgaWYgKHMubW9yYWxlIDwgMzUpIHdvcmtNdWx0ICo9IDAuODtcbiAgICBpZiAocy5vdXRicmVha0FjdGl2ZSkgd29ya011bHQgKj0gMC43ODtcblxuICAgIGNvbnN0IGNhbmFsQm9vc3QgPSAxICsgTWF0aC5taW4oMC40LCBjYW5hbFBvd2VyICogMC4xOCk7XG4gICAgbGV0IGlycmlnYXRlZFNsb3RzTGVmdCA9IGNhbmFsUG93ZXIgKiAyO1xuXG4gICAgbGV0IHRvdGFsUHJvZHVjZWQgPSAwO1xuICAgIGNvbnN0IHBsb3RZaWVsZHM6IEFycmF5PHsgcGxvdElkOiBzdHJpbmc7IGFtb3VudDogbnVtYmVyIH0+ID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHBsb3Qgb2Ygcy5wbG90cykge1xuICAgICAgaWYgKHBsb3QuYnVpbGRpbmcgPT09ICd3aGVhdF9wbG90Jykge1xuICAgICAgICBsZXQgeSA9IDE4ICogKHBsb3QubGV2ZWwgPT09IDIgPyAxLjU1IDogMSk7XG4gICAgICAgIGlmIChwbG90LmFmZmluaXR5ID09PSAncml2ZXJiYW5rJykgeSAqPSAxLjI1O1xuICAgICAgICBpZiAocGxvdC5lbnJpY2hlZFNlYXNvbnMgPiAwKSB5ICo9IDEuNDtcbiAgICAgICAgeSAqPSBjYW5hbEJvb3N0O1xuXG4gICAgICAgIGNvbnN0IGlzSXJyaWdhdGVkID0gaXJyaWdhdGVkU2xvdHNMZWZ0ID4gMDtcbiAgICAgICAgaWYgKGlzSXJyaWdhdGVkKSBpcnJpZ2F0ZWRTbG90c0xlZnQgLT0gMTtcblxuICAgICAgICBpZiAocy5mbG9vZEFjdGl2ZSAmJiBwbG90LmFmZmluaXR5ID09PSAncml2ZXJiYW5rJykge1xuICAgICAgICAgIHkgKj0gaXNJcnJpZ2F0ZWQgPyAwLjggOiAwLjY7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHMuZHJvdWdodEFjdGl2ZSkge1xuICAgICAgICAgIHkgKj0gaXNJcnJpZ2F0ZWQgPyAwLjkgOiAwLjM7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHMuc2Vhc29uID09PSAnV2ludGVyJykgeSAqPSAwLjY1O1xuICAgICAgICBpZiAocy5zZWFzb24gPT09ICdBdXR1bW4nKSB5ICo9IDEuMTU7XG5cbiAgICAgICAgY29uc3QgZmluYWxZaWVsZCA9IE1hdGgucm91bmQoeSAqIHdvcmtNdWx0KTtcbiAgICAgICAgdG90YWxQcm9kdWNlZCArPSBmaW5hbFlpZWxkO1xuICAgICAgICBwbG90WWllbGRzLnB1c2goeyBwbG90SWQ6IHBsb3QuaWQsIGFtb3VudDogZmluYWxZaWVsZCB9KTtcbiAgICAgIH0gZWxzZSBpZiAocGxvdC5idWlsZGluZyA9PT0gJ2ZvcmFnaW5nX2dyb3ZlJykge1xuICAgICAgICBsZXQgeSA9IDguNSAqIChwbG90LmxldmVsID09PSAyID8gMS40NSA6IDEpO1xuICAgICAgICBpZiAocGxvdC5hZmZpbml0eSA9PT0gJ291dHNraXJ0cycpIHkgKj0gMS4yNTtcbiAgICAgICAgaWYgKHMuc2Vhc29uID09PSAnV2ludGVyJykgeSAqPSAwLjg7XG4gICAgICAgIGNvbnN0IGZpbmFsWWllbGQgPSBNYXRoLnJvdW5kKHkgKiB3b3JrTXVsdCk7XG4gICAgICAgIHRvdGFsUHJvZHVjZWQgKz0gZmluYWxZaWVsZDtcbiAgICAgICAgcGxvdFlpZWxkcy5wdXNoKHsgcGxvdElkOiBwbG90LmlkLCBhbW91bnQ6IGZpbmFsWWllbGQgfSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChwbG90LmVucmljaGVkU2Vhc29ucyA+IDApIHtcbiAgICAgICAgcGxvdC5lbnJpY2hlZFNlYXNvbnMgLT0gMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb25zdW1wdGlvbiAmIFNwb2lsYWdlXG4gICAgY29uc3QgY29uc3VtcHRpb24gPSBNYXRoLnJvdW5kKHMucG9wdWxhdGlvbiAqIDAuODUpO1xuICAgIGNvbnN0IHNwb2lsYWdlUmF0ZSA9IGNsYW1wKDAuMTYgLSBraWxuUG93ZXIgKiAwLjA2LCAwLjAyLCAwLjE2KTtcbiAgICBjb25zdCBzcG9pbGFnZSA9IE1hdGgucm91bmQocy5ncmFpbiAqIHNwb2lsYWdlUmF0ZSk7XG5cbiAgICBjb25zdCBwcmV2R3JhaW4gPSBzLmdyYWluO1xuICAgIHMuZ3JhaW4gPSBjbGFtcChzLmdyYWluICsgdG90YWxQcm9kdWNlZCAtIGNvbnN1bXB0aW9uIC0gc3BvaWxhZ2UsIDAsIHMubWF4R3JhaW4pO1xuICAgIHMubGFzdEdyYWluRGVsdGEgPSBNYXRoLnJvdW5kKHMuZ3JhaW4gLSBwcmV2R3JhaW4pO1xuXG4gICAgY29uc3Qgc3RhcnZpbmcgPSBzLmdyYWluIDw9IDAgJiYgdG90YWxQcm9kdWNlZCA8IGNvbnN1bXB0aW9uO1xuXG4gICAgLy8gTnV0cml0aW9uYWwgRGl2ZXJzaXR5ICgwLi4xMDApXG4gICAgY29uc3QgZGl2ZXJzaXR5VGFyZ2V0ID0gY2xhbXAoXG4gICAgICA0OCArIGZvcmFnZVBvd2VyICogMTcgKyBraWxuUG93ZXIgKiA2IC0gd2hlYXRQb3dlciAqIDcsXG4gICAgICAxMixcbiAgICAgIDEwMFxuICAgICk7XG4gICAgcy5kaXZlcnNpdHkgPSBNYXRoLnJvdW5kKHMuZGl2ZXJzaXR5ICsgKGRpdmVyc2l0eVRhcmdldCAtIHMuZGl2ZXJzaXR5KSAqIDAuNDUpO1xuXG4gICAgLy8gU2FuaXRhdGlvbiAmIEhlYWx0aCAoMC4uMTAwKVxuICAgIGNvbnN0IGNyb3dkU3RyYWluID0gcy5wb3B1bGF0aW9uICogMC45MiArIHdoZWF0UG93ZXIgKiAzLjU7XG4gICAgY29uc3Qgc2FuaXRhdGlvblRhcmdldCA9IGNsYW1wKDkyIC0gY3Jvd2RTdHJhaW4gKyB3ZWxsUG93ZXIgKiAyNCwgNSwgMTAwKTtcbiAgICBzLnNhbml0YXRpb24gPSBNYXRoLnJvdW5kKHMuc2FuaXRhdGlvbiArIChzYW5pdGF0aW9uVGFyZ2V0IC0gcy5zYW5pdGF0aW9uKSAqIDAuNDUpO1xuXG4gICAgbGV0IGhlYWx0aFRhcmdldCA9IHMuc2FuaXRhdGlvbiAqIDAuNTYgKyBzLmRpdmVyc2l0eSAqIDAuNDQ7XG4gICAgaWYgKHN0YXJ2aW5nKSBoZWFsdGhUYXJnZXQgLT0gMzA7XG4gICAgcy5oZWFsdGggPSBNYXRoLnJvdW5kKGNsYW1wKHMuaGVhbHRoICsgKGhlYWx0aFRhcmdldCAtIHMuaGVhbHRoKSAqIDAuNCwgMCwgMTAwKSk7XG5cbiAgICAvLyBEaXNlYXNlIE91dGJyZWFrIGNoZWNrXG4gICAgaWYgKHMuaGVhbHRoIDwgNDApIHtcbiAgICAgIGlmICghcy5vdXRicmVha0FjdGl2ZSkge1xuICAgICAgICBzLm91dGJyZWFrQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgZXZ0OiBBY3RpdmVFdmVudCA9IHtcbiAgICAgICAgICB0eXBlOiAnb3V0YnJlYWsnLFxuICAgICAgICAgIHRpdGxlOiAnWm9vbm90aWMgT3V0YnJlYWshJyxcbiAgICAgICAgICBtZXNzYWdlOiAnT3ZlcmNyb3dkaW5nICYgcG9vciBzYW5pdGF0aW9uIHNwYXJrZWQgaWxsbmVzcyEgQnVpbGQgQ2xlYW4gV2VsbHMgJiBGb3JhZ2luZyBHcm92ZXMuJyxcbiAgICAgICAgICByZW1haW5pbmdTZWFzb25zOiAyLFxuICAgICAgICB9O1xuICAgICAgICBzLmFjdGl2ZUV2ZW50ID0gZXZ0O1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdldmVudFRyaWdnZXJlZCcsIGV2dCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzLmhlYWx0aCA+PSA1Mikge1xuICAgICAgcy5vdXRicmVha0FjdGl2ZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIE1vcmFsZSAmIFNlY3JldCBVbnJlc3RcbiAgICBsZXQgbW9yYWxlVGFyZ2V0ID1cbiAgICAgIDc0IC1cbiAgICAgIHdoZWF0UG93ZXIgKiAzLjIgK1xuICAgICAgZm9yYWdlUG93ZXIgKiA0ICtcbiAgICAgIChzLmhhcnZlc3REYW5jZVNlYXNvbnMgPiAwID8gMjIgOiAwKSAtXG4gICAgICAocy5zdHJpY3RMYXdzID8gMTggOiAwKSAtXG4gICAgICAoc3RhcnZpbmcgPyAyOCA6IDApIC1cbiAgICAgIChzLm91dGJyZWFrQWN0aXZlID8gMTQgOiAwKTtcbiAgICBtb3JhbGVUYXJnZXQgPSBjbGFtcChtb3JhbGVUYXJnZXQsIDUsIDEwMCk7XG4gICAgcy5tb3JhbGUgPSBNYXRoLnJvdW5kKHMubW9yYWxlICsgKG1vcmFsZVRhcmdldCAtIHMubW9yYWxlKSAqIDAuNDUpO1xuXG4gICAgaWYgKHMuc3RyaWN0TGF3cykge1xuICAgICAgcy51bnJlc3QgPSBjbGFtcChzLnVucmVzdCArIChzLm1vcmFsZSA8IDUwID8gMTEgOiA3KSwgMCwgMTAwKTtcbiAgICB9IGVsc2UgaWYgKHMubW9yYWxlIDwgMzUpIHtcbiAgICAgIHMudW5yZXN0ID0gY2xhbXAocy51bnJlc3QgKyA2LCAwLCAxMDApO1xuICAgIH0gZWxzZSB7XG4gICAgICBzLnVucmVzdCA9IGNsYW1wKHMudW5yZXN0IC0gNCwgMCwgMTAwKTtcbiAgICB9XG5cbiAgICBpZiAocy51bnJlc3QgPj0gNjggJiYgKCFzLmFjdGl2ZUV2ZW50IHx8IHMuYWN0aXZlRXZlbnQudHlwZSAhPT0gJ3VucmVzdCcpKSB7XG4gICAgICBjb25zdCBldnQ6IEFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICB0eXBlOiAndW5yZXN0JyxcbiAgICAgICAgdGl0bGU6ICdTZWNyZXQgVW5yZXN0IFJpc2luZyEnLFxuICAgICAgICBtZXNzYWdlOiAnV2hpc3BlcmVkIGFuZ2VyIHNwcmVhZHMgdW5kZXIgaGFyc2ggYnVyZGVucy4gRWFzZSBTdHJpY3QgTGF3cyBvciBob3N0IGEgSGFydmVzdCBEYW5jZSEnLFxuICAgICAgICByZW1haW5pbmdTZWFzb25zOiAxLFxuICAgICAgfTtcbiAgICAgIHMuYWN0aXZlRXZlbnQgPSBldnQ7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdldmVudFRyaWdnZXJlZCcsIGV2dCk7XG4gICAgfVxuXG4gICAgLy8gUG9wdWxhdGlvbiBncm93dGggb3IgbG9zc1xuICAgIGxldCBwb3BEZWx0YSA9IDA7XG4gICAgaWYgKHN0YXJ2aW5nKSB7XG4gICAgICBwb3BEZWx0YSA9IC1NYXRoLm1heCgyLCBNYXRoLnJvdW5kKHMucG9wdWxhdGlvbiAqIDAuMTQpKTtcbiAgICB9IGVsc2UgaWYgKHMub3V0YnJlYWtBY3RpdmUpIHtcbiAgICAgIHBvcERlbHRhID0gLU1hdGgubWF4KDEsIE1hdGgucm91bmQocy5wb3B1bGF0aW9uICogMC4wOCkpO1xuICAgIH0gZWxzZSBpZiAocy5ncmFpbiA+PSAxOCAmJiBzLmhlYWx0aCA+PSA0OCkge1xuICAgICAgY29uc3Qgc3VycGx1c0JvbnVzID0gcy5ncmFpbiA+PSA2MCA/IDQgOiBzLmdyYWluID49IDMyID8gMyA6IDI7XG4gICAgICBwb3BEZWx0YSA9IHN1cnBsdXNCb251cyArIChzLmhhcnZlc3REYW5jZVNlYXNvbnMgPiAwID8gMSA6IDApO1xuICAgIH1cbiAgICBzLnBvcHVsYXRpb24gPSBNYXRoLm1heCgwLCBzLnBvcHVsYXRpb24gKyBwb3BEZWx0YSk7XG5cbiAgICAvLyBTY29yZVxuICAgIHMuc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAgcy5wb3B1bGF0aW9uICogMTIgK1xuICAgICAgICBzLmdyYWluICogMC44ICtcbiAgICAgICAgcy5oZWFsdGggKiAxLjUgK1xuICAgICAgICBzLmRpdmVyc2l0eSAqIDEuMiArXG4gICAgICAgIHMuZXJhICogMTAwXG4gICAgKTtcblxuICAgIHRoaXMucmVjb21wdXRlQ2FwYWNpdGllcyhzKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZWFzb25UaWNrJywgeyBncmFpbkRlbHRhOiBzLmxhc3RHcmFpbkRlbHRhLCBwb3BEZWx0YSwgcGxvdFlpZWxkcyB9KTtcblxuICAgIC8vIENoZWNrIExvc3MgQ29uZGl0aW9uc1xuICAgIGlmIChzLnBvcHVsYXRpb24gPD0gMCkge1xuICAgICAgcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgcy5lbmRSZWFzb24gPSBzdGFydmluZ1xuICAgICAgICA/ICdGYW1pbmUgZW1wdGllZCB0aGUgZ3JhbmFyaWVzIGFuZCBzY2F0dGVyZWQgdGhlIHZhbGxleSBzZXR0bGVtZW50LidcbiAgICAgICAgOiAnQ3Jvd2QtYm9ybmUgcGxhZ3VlIG92ZXJ3aGVsbWVkIHRoZSB2aWxsYWdlIGJlZm9yZSBzYW5pdGF0aW9uIGNvdWxkIGJlIGJ1aWx0Lic7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdnYW1lRW5kZWQnLCBmYWxzZSwgcy5lbmRSZWFzb24pO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHMudW5yZXN0ID49IDEwMCkge1xuICAgICAgcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgcy5lbmRSZWFzb24gPSAnU2VjcmV0IHVucmVzdCBib2lsZWQgaW50byBvcGVuIHJlYmVsbGlvbiBhZ2FpbnN0IGhhcnNoIGxhd3MgYW5kIGhlYXZ5IGxhYm9yLic7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdnYW1lRW5kZWQnLCBmYWxzZSwgcy5lbmRSZWFzb24pO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja0VyYVByb2dyZXNzKCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgcyk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRXJhUHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3Qga2lsbnMgPSB0aGlzLmNvdW50UGxvdFR5cGUoJ3BvdHRlcnlfa2lsbicpO1xuICAgIGNvbnN0IGNhbmFscyA9IHRoaXMuY291bnRQbG90VHlwZSgnaXJyaWdhdGlvbl9jYW5hbCcpO1xuICAgIGNvbnN0IHdlbGxzID0gdGhpcy5jb3VudFBsb3RUeXBlKCdzYW5pdGF0aW9uX3dlbGwnKTtcblxuICAgIGlmIChzLmVyYSA9PT0gMSAmJiBzLnBvcHVsYXRpb24gPj0gMjAgJiYga2lsbnMgPj0gMSkge1xuICAgICAgcy5lcmEgPSAyO1xuICAgICAgcy5lcmFOYW1lID0gRVJBX05BTUVTWzJdO1xuICAgICAgdGhpcy5lbWl0RXJhQmFubmVyKDIsICdDbGF5IGdyYW5hcmllcyBzZWN1cmUgeW91ciBzdXJwbHVzISBQcmVwYXJlIElycmlnYXRpb24gJiBDbGVhbiBXZWxscy4nKTtcbiAgICB9IGVsc2UgaWYgKHMuZXJhID09PSAyICYmIHMucG9wdWxhdGlvbiA+PSAzNSAmJiBjYW5hbHMgPj0gMSAmJiB3ZWxscyA+PSAxKSB7XG4gICAgICBzLmVyYSA9IDM7XG4gICAgICBzLmVyYU5hbWUgPSBFUkFfTkFNRVNbM107XG4gICAgICB0aGlzLmVtaXRFcmFCYW5uZXIoMywgJ1lvdXIgdmlsbGFnZSB0aHJpdmVzISBCYWxhbmNlIEhlYWx0aCwgRGlldCAmIFN1cnBsdXMgdG8gdW5sb2NrIFNjaWVuY2UgJiBBcnQuJyk7XG4gICAgfSBlbHNlIGlmIChcbiAgICAgIHMuZXJhID09PSAzICYmXG4gICAgICAhcy5zYW5kYm94Q29udGludWVkICYmXG4gICAgICBzLnBvcHVsYXRpb24gPj0gNTUgJiZcbiAgICAgIHMuZ3JhaW4gPj0gMTAwICYmXG4gICAgICBzLmhlYWx0aCA+PSA2MCAmJlxuICAgICAgcy5kaXZlcnNpdHkgPj0gNTUgJiZcbiAgICAgIHMudW5yZXN0IDwgNDVcbiAgICApIHtcbiAgICAgIHMuZXJhID0gNDtcbiAgICAgIHMuZXJhTmFtZSA9IEVSQV9OQU1FU1s0XTtcbiAgICAgIHMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgcy5lbmRSZWFzb24gPVxuICAgICAgICAnWW91ciBiYWxhbmNlZCBzdXJwbHVzIHN1c3RhaW5lZCBhIGhlYWx0aHksIGhhcm1vbmlvdXMgc2V0dGxlbWVudFx1MjAxNGZyZWVpbmcgbWluZHMgZm9yIGFzdHJvbm9teSwgY2FydmVkIFQtcGlsbGFycywgYW5kIGVhcmx5IHNjaWVuY2UgJiBhcnQhJztcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2VyYUFkdmFuY2VkJywgNCk7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdnYW1lRW5kZWQnLCB0cnVlLCBzLmVuZFJlYXNvbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0RXJhQmFubmVyKGVyYTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBldnQ6IEFjdGl2ZUV2ZW50ID0ge1xuICAgICAgdHlwZTogJ2VyYScsXG4gICAgICB0aXRsZTogRVJBX05BTUVTW2VyYV0sXG4gICAgICBtZXNzYWdlLFxuICAgICAgcmVtYWluaW5nU2Vhc29uczogMixcbiAgICB9O1xuICAgIHRoaXMuc3RhdGUuYWN0aXZlRXZlbnQgPSBldnQ7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnZXJhQWR2YW5jZWQnLCBlcmEpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2V2ZW50VHJpZ2dlcmVkJywgZXZ0KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRHb2FsVGV4dCgpOiBzdHJpbmcge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGlmIChzLmVyYSA9PT0gMSkge1xuICAgICAgcmV0dXJuIGA8c3Ryb25nPkVyYSBJSSBHb2FsOjwvc3Ryb25nPiBSZWFjaCAyMCBQb3AgKCR7cy5wb3B1bGF0aW9ufS8yMCkgJmFtcDsgYnVpbGQgMSBQb3R0ZXJ5IEtpbG5gO1xuICAgIH1cbiAgICBpZiAocy5lcmEgPT09IDIpIHtcbiAgICAgIHJldHVybiBgPHN0cm9uZz5FcmEgSUlJIEdvYWw6PC9zdHJvbmc+IFJlYWNoIDM1IFBvcCAoJHtzLnBvcHVsYXRpb259LzM1KSwgMSBDYW5hbCAmYW1wOyAxIENsZWFuIFdlbGxgO1xuICAgIH1cbiAgICBpZiAocy5lcmEgPT09IDMpIHtcbiAgICAgIHJldHVybiBgPHN0cm9uZz5DaXZpbGl6YXRpb24gR29hbDo8L3N0cm9uZz4gNTUgUG9wICgke3MucG9wdWxhdGlvbn0vNTUpLCAxMDAgR3JhaW4sIEhlYWx0aCAmZ2U7IDYwJSwgRGlldCAmZ2U7IDU1JWA7XG4gICAgfVxuICAgIHJldHVybiBgPHN0cm9uZz5UaHJpdmluZyBDaXZpbGl6YXRpb246PC9zdHJvbmc+IFNjaWVuY2UgJmFtcDsgQXJ0IGZsb3VyaXNoZWQgYWNyb3NzIHRoZSByaXZlciB2YWxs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QSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLEVBQUU7QUFBQSxRQUNiO0FBQ0EsWUFBSSxPQUFPLElBQUksS0FBSztBQUFBLE1BQ3RCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxDQUFDLElBQUksTUFBTSxPQUFRLEtBQUksWUFBWTtBQUFBLE1BQ3pDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxJQUFJLE1BQU0sT0FBUSxLQUFJLFlBQVk7QUFBQSxNQUN4QztBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxNQUFNLElBQUk7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsWUFBWSxRQUFnQixNQUFvQjtBQUM5QyxlQUFPLElBQUksWUFBWSxRQUFRLElBQUk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLFlBQUksaUJBQWlCO0FBQUEsTUFDdkI7QUFBQSxNQUNBLHNCQUFzQjtBQUNwQixlQUFPLElBQUksb0JBQW9CO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
