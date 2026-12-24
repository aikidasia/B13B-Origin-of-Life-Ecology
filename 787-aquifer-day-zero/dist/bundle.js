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

  // ../tmp/pf-build-phaser-shim-EN2eWS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-EN2eWS/phaser-global-shim.cjs"(exports, module) {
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
  var AudioController = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.7,
        muteStorageKey: "aquifer_day_zero_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/bgm_watershed.mp3",
          click: "assets/audio/sfx_click.wav",
          repair: "assets/audio/sfx_repair.wav",
          upgrade: "assets/audio/sfx_upgrade.wav",
          audit: "assets/audio/sfx_audit.wav",
          desal: "assets/audio/sfx_desal.wav",
          alert: "assets/audio/sfx_alert.wav",
          victory: "assets/audio/sfx_victory.wav",
          gameover: "assets/audio/sfx_gameover.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playRepair() {
      this.mgr.playSfx("repair", { volume: 0.72, jitter: 0.04 });
    }
    playUpgrade() {
      this.mgr.playSfx("upgrade", { volume: 0.75 });
    }
    playAudit() {
      this.mgr.playSfx("audit", { volume: 0.72 });
    }
    playDesal() {
      this.mgr.playSfx("desal", { volume: 0.65 });
    }
    playAlert() {
      this.mgr.playSfx("alert", { volume: 0.85, minGapMs: 400 });
    }
    playVictory() {
      this.mgr.playSfx("victory", { volume: 0.85 });
    }
    playGameOver() {
      this.mgr.playSfx("gameover", { volume: 0.85 });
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

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var TARGET_DAYS = 120;
  var SECONDS_PER_DAY = 2.6;
  var STARTING_BUDGET = 850;
  var STARTING_AQUIFER = 720;
  var AQUIFER_MAX = 1e3;
  var STARTING_RESERVOIR = 390;
  var RESERVOIR_MAX = 500;
  var STARTING_ENERGY_CAP = 60;
  var GRAYWATER_RECLAIM = [0, 0.22, 0.4, 0.55];
  var GRAYWATER_COSTS = [0, 220, 320, 440];
  var DESAL_BUILD_COSTS = [0, 260, 360];
  var SOLAR_EXPAND_COST = 240;
  var SOLAR_EXPAND_KW = 30;
  var AUDIT_COST = 120;
  var SWITCH_CROP_COST = 160;
  var PIPE_REPAIR_COST = 65;
  var DISTRICT_REPAIR_COST = 90;
  var WEATHER_CONFIG = {
    normal: {
      label: "NORMAL",
      demandMult: 1,
      evapRate: 5,
      rechargeRate: 15,
      pipeWearMult: 1,
      solarMult: 1,
      reservoirInflow: 12,
      bannerClass: "",
      summary: "Seasonal watershed flow is steady."
    },
    rain: {
      label: "SEASONAL RAIN",
      demandMult: 0.85,
      evapRate: 2,
      rechargeRate: 26,
      pipeWearMult: 0.7,
      solarMult: 0.75,
      reservoirInflow: 28,
      bannerClass: "good",
      summary: "Rainfall refills the reservoir and recharges the aquifer. Solar output -25%."
    },
    dry: {
      label: "DRY SPELL",
      demandMult: 1.22,
      evapRate: 12,
      rechargeRate: 5,
      pipeWearMult: 1.5,
      solarMult: 1.15,
      reservoirInflow: 3,
      bannerClass: "warn",
      summary: "Aquifer recharge drops sharply, demand rises +22%, reservoir evaporation doubles."
    },
    heatwave: {
      label: "HEATWAVE",
      demandMult: 1.45,
      evapRate: 22,
      rechargeRate: 2,
      pipeWearMult: 2.6,
      solarMult: 1.1,
      reservoirInflow: 0,
      bannerClass: "danger",
      summary: "Extreme thermal stress! Demand +45%, rapid evaporation, old mains cracking fast!"
    }
  };
  function createInitialNodes() {
    return [
      {
        id: "res_north",
        name: "Highland Reservoir",
        kind: "reservoir",
        x: 725,
        y: 195,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: true,
        efficient: true,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "dist_mesa",
        name: "Mesa Heights",
        kind: "district",
        x: 475,
        y: 205,
        population: 4,
        maxPopulation: 4,
        baseDemand: 10,
        supplyRatio: 1,
        pipeHealth: 86,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 14,
        audited: true,
        efficient: false,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "dist_harbor",
        name: "Harbor Ward",
        kind: "district",
        x: 430,
        y: 410,
        population: 4,
        maxPopulation: 4,
        baseDemand: 11,
        supplyRatio: 1,
        pipeHealth: 82,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 15,
        audited: true,
        efficient: false,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "dist_central",
        name: "Old Quarter",
        kind: "district",
        x: 685,
        y: 380,
        population: 5,
        maxPopulation: 5,
        baseDemand: 13,
        supplyRatio: 1,
        pipeHealth: 76,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 16,
        audited: true,
        efficient: false,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "dist_east",
        name: "Sunbelt Plaza",
        kind: "district",
        x: 945,
        y: 365,
        population: 3,
        maxPopulation: 3,
        baseDemand: 9,
        supplyRatio: 1,
        pipeHealth: 84,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 15,
        audited: true,
        efficient: false,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "agri_valley",
        name: "River Valley Farms",
        kind: "agri",
        x: 745,
        y: 555,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: false,
        efficient: false,
        hiddenVirtualWater: 24,
        efficientWater: 7,
        exportRevenue: 44,
        efficientRevenue: 30,
        cropLabel: "Flood-Irrigated Alfalfa",
        efficientLabel: "Drip-Irrigated Millet",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "agri_orchard",
        name: "Terrace Orchards",
        kind: "agri",
        x: 970,
        y: 190,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: false,
        efficient: false,
        hiddenVirtualWater: 21,
        efficientWater: 6,
        exportRevenue: 40,
        efficientRevenue: 28,
        cropLabel: "Export Nut Groves",
        efficientLabel: "Arid Olive & Fig",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "agri_textile",
        name: "Millworks Depot",
        kind: "agri",
        x: 995,
        y: 545,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: false,
        efficient: false,
        hiddenVirtualWater: 19,
        efficientWater: 6,
        exportRevenue: 38,
        efficientRevenue: 27,
        cropLabel: "Wet-Dye Export Textiles",
        efficientLabel: "Dry-Weave Goods",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 0,
        desalEnergyPerLevel: 0
      },
      {
        id: "desal_west",
        name: "West Cape Desal",
        kind: "desal",
        x: 285,
        y: 265,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: true,
        efficient: true,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 1,
        desalActive: false,
        desalOutputPerLevel: 16,
        desalEnergyPerLevel: 30
      },
      {
        id: "desal_south",
        name: "South Bay Desal",
        kind: "desal",
        x: 375,
        y: 565,
        population: 0,
        maxPopulation: 0,
        baseDemand: 0,
        supplyRatio: 1,
        pipeHealth: 100,
        graywaterLevel: 0,
        dryDays: 0,
        panicked: false,
        taxPerPop: 0,
        audited: true,
        efficient: true,
        hiddenVirtualWater: 0,
        efficientWater: 0,
        exportRevenue: 0,
        efficientRevenue: 0,
        cropLabel: "",
        efficientLabel: "",
        desalLevel: 0,
        desalActive: false,
        desalOutputPerLevel: 16,
        desalEnergyPerLevel: 30
      }
    ];
  }
  function createInitialPipes() {
    return [
      { id: "p_res_mesa", from: "res_north", to: "dist_mesa", health: 88, flowRate: 10, leakRate: 0, repairingTimer: 0 },
      { id: "p_res_central", from: "res_north", to: "dist_central", health: 80, flowRate: 14, leakRate: 0, repairingTimer: 0 },
      { id: "p_res_orchard", from: "res_north", to: "agri_orchard", health: 90, flowRate: 8, leakRate: 0, repairingTimer: 0 },
      { id: "p_desalw_mesa", from: "desal_west", to: "dist_mesa", health: 94, flowRate: 6, leakRate: 0, repairingTimer: 0 },
      { id: "p_desalw_harbor", from: "desal_west", to: "dist_harbor", health: 85, flowRate: 9, leakRate: 0, repairingTimer: 0 },
      { id: "p_desals_harbor", from: "desal_south", to: "dist_harbor", health: 92, flowRate: 6, leakRate: 0, repairingTimer: 0 },
      { id: "p_harbor_central", from: "dist_harbor", to: "dist_central", health: 74, flowRate: 10, leakRate: 0, repairingTimer: 0 },
      { id: "p_central_east", from: "dist_central", to: "dist_east", health: 79, flowRate: 11, leakRate: 0, repairingTimer: 0 },
      { id: "p_central_valley", from: "dist_central", to: "agri_valley", health: 84, flowRate: 9, leakRate: 0, repairingTimer: 0 },
      { id: "p_east_textile", from: "dist_east", to: "agri_textile", health: 86, flowRate: 8, leakRate: 0, repairingTimer: 0 }
    ];
  }

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    sim;
    onSceneReady;
    bgImage;
    pipeGfx;
    flowGfx;
    weatherGfx;
    nodeVisuals = /* @__PURE__ */ new Map();
    flowPhase = 0;
    boundResize;
    boundToast;
    constructor(sim, onReady) {
      super({ key: "MapScene" });
      if (sim) this.sim = sim;
      if (onReady) this.onSceneReady = onReady;
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.onReady) this.onSceneReady = data.onReady;
    }
    preload() {
      this.load.image("watershed_map", "assets/backgrounds/watershed_map.png");
      this.load.image("district_urban", "assets/sprites/district_urban.png");
      this.load.image("zone_agri", "assets/sprites/zone_agri.png");
      this.load.image("reservoir", "assets/sprites/reservoir.png");
      this.load.image("desal_plant", "assets/sprites/desal_plant.png");
      this.load.image("recycling_plant", "assets/sprites/recycling_plant.png");
    }
    create() {
      this.nodeVisuals.clear();
      this.flowPhase = 0;
      this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, "watershed_map");
      this.bgImage.setDisplaySize(1640, 860);
      this.bgImage.setDepth(0);
      const gridGfx = this.add.graphics().setDepth(1);
      gridGfx.lineStyle(1, 736349, 0.08);
      for (let x = 80; x < WORLD_WIDTH; x += 80) {
        gridGfx.lineBetween(x, 0, x, WORLD_HEIGHT);
      }
      for (let y = 80; y < WORLD_HEIGHT; y += 80) {
        gridGfx.lineBetween(0, y, WORLD_WIDTH, y);
      }
      this.pipeGfx = this.add.graphics().setDepth(5);
      this.flowGfx = this.add.graphics().setDepth(6);
      this.weatherGfx = this.add.graphics().setDepth(30);
      const snap = this.sim.getSnapshot();
      for (const node of snap.nodes) {
        this.createNodeVisual(node);
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        if (this.sim.screen !== "playing") return;
        if (currentlyOver.length > 0) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const hitPipe = this.findNearestPipe(worldPt.x, worldPt.y, 26);
        if (hitPipe) {
          this.sim.select({ kind: "pipe", id: hitPipe.id });
        } else {
          this.sim.select(null);
        }
      });
      this.boundToast = (payload) => this.spawnFloatingToast(payload.x, payload.y, payload.text, payload.color);
      this.sim.on("toast", this.boundToast);
      this.boundResize = (size) => this.applyCameraLayout(size.width, size.height);
      this.scale.on("resize", this.boundResize);
      this.applyCameraLayout(this.scale.width, this.scale.height);
      this.events.once("shutdown", () => {
        if (this.boundResize) this.scale.off("resize", this.boundResize);
        if (this.boundToast) this.sim.off("toast", this.boundToast);
      });
      this.onSceneReady?.();
    }
    createNodeVisual(node) {
      const container = this.add.container(node.x, node.y).setDepth(12);
      const ringGfx = this.add.graphics();
      container.add(ringGfx);
      const texKey = node.kind === "district" ? "district_urban" : node.kind === "agri" ? "zone_agri" : node.kind === "reservoir" ? "reservoir" : "desal_plant";
      const spriteSize = node.kind === "district" ? 92 : node.kind === "reservoir" ? 96 : 86;
      const sprite = this.add.image(0, 0, texKey);
      sprite.setDisplaySize(spriteSize, spriteSize);
      container.add(sprite);
      let recycleBadge;
      if (node.kind === "district") {
        recycleBadge = this.add.image(34, -26, "recycling_plant");
        recycleBadge.setDisplaySize(38, 28);
        recycleBadge.setVisible(false);
        container.add(recycleBadge);
      }
      const nameBg = this.add.graphics();
      container.add(nameBg);
      const nameText = this.add.text(0, 52, node.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#102A3E",
        align: "center"
      }).setOrigin(0.5, 0.5);
      container.add(nameText);
      const pillW = Math.max(82, nameText.width + 16);
      nameBg.fillStyle(16512748, 0.92);
      nameBg.lineStyle(1.5, 736349, 0.85);
      nameBg.fillRoundedRect(-pillW * 0.5, 41, pillW, 22, 5);
      nameBg.strokeRoundedRect(-pillW * 0.5, 41, pillW, 22, 5);
      const badgeText = this.add.text(0, -52, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#FFFFFF",
        backgroundColor: "#0B3C5D",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5);
      container.add(badgeText);
      const hitZone = this.add.zone(0, 0, 108, 108).setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.select({ kind: "node", id: node.id });
      });
      container.add(hitZone);
      this.nodeVisuals.set(node.id, {
        container,
        sprite,
        recycleBadge,
        ringGfx,
        nameBg,
        nameText,
        badgeText
      });
    }
    applyCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam || viewW <= 0 || viewH <= 0) return;
      const zoom = Math.min(viewW / WORLD_WIDTH, viewH / WORLD_HEIGHT);
      cam.setZoom(Math.max(0.45, zoom));
      cam.centerOn(WORLD_WIDTH * 0.5 - 24, WORLD_HEIGHT * 0.5 + 8);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.sim.step(dt);
      const speedMult = this.sim.screen === "playing" ? this.sim.speed === 0 ? 0.15 : this.sim.speed : 0.45;
      this.flowPhase = (this.flowPhase + dt * 0.42 * speedMult) % 1;
      const snap = this.sim.getSnapshot();
      this.drawPipes(snap);
      this.updateNodes(snap);
      this.drawWeatherOverlay(snap, _time * 1e-3);
    }
    drawPipes(snap) {
      this.pipeGfx.clear();
      this.flowGfx.clear();
      const nodeMap = new Map(snap.nodes.map((n) => [n.id, n]));
      const selPipeId = snap.selection?.kind === "pipe" ? snap.selection.id : null;
      for (const p of snap.pipes) {
        const a = nodeMap.get(p.from);
        const b = nodeMap.get(p.to);
        if (!a || !b) continue;
        const isSelected = p.id === selPipeId;
        const isLeaky = p.health < 72;
        const isCritical = p.health < 42;
        this.pipeGfx.lineStyle(isSelected ? 12 : 9, isSelected ? 6218224 : 736349, isSelected ? 0.95 : 0.78);
        this.pipeGfx.lineBetween(a.x, a.y, b.x, b.y);
        const coreColor = p.repairingTimer > 0 ? 1679990 : isCritical ? 13185068 : isLeaky ? 14251782 : 2004175;
        this.pipeGfx.lineStyle(5, coreColor, 0.95);
        this.pipeGfx.lineBetween(a.x, a.y, b.x, b.y);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const count = Math.max(2, Math.floor(dist / 52));
        for (let i = 0; i < count; i++) {
          const t = (i / count + this.flowPhase) % 1;
          const px = a.x + dx * t;
          const py = a.y + dy * t;
          this.flowGfx.fillStyle(isCritical ? 16765132 : 10286079, 0.95);
          this.flowGfx.fillCircle(px, py, isSelected ? 3.8 : 2.8);
        }
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        if (p.repairingTimer > 0) {
          this.flowGfx.fillStyle(1280611, 0.95);
          this.flowGfx.fillCircle(mx, my, 9);
          this.flowGfx.lineStyle(2, 16777215, 0.95);
          this.flowGfx.strokeCircle(mx, my, 9);
        } else if (isLeaky) {
          const pulse = 7 + Math.sin(this.flowPhase * Math.PI * 6) * 3.5;
          this.flowGfx.lineStyle(2.2, isCritical ? 13185068 : 14251782, 0.9);
          this.flowGfx.strokeCircle(mx, my, pulse);
          this.flowGfx.fillStyle(isCritical ? 13185068 : 14251782, 0.92);
          this.flowGfx.fillCircle(mx, my, 4.5);
        }
      }
    }
    updateNodes(snap) {
      const selNodeId = snap.selection?.kind === "node" ? snap.selection.id : null;
      for (const node of snap.nodes) {
        const vis = this.nodeVisuals.get(node.id);
        if (!vis) continue;
        vis.ringGfx.clear();
        const isSelected = node.id === selNodeId;
        if (isSelected) {
          vis.ringGfx.lineStyle(4, 6218224, 0.95);
          vis.ringGfx.strokeCircle(0, 0, 56);
          vis.ringGfx.lineStyle(2, 736349, 0.9);
          vis.ringGfx.strokeCircle(0, 0, 60);
        }
        if (node.kind === "district") {
          if (vis.recycleBadge) {
            vis.recycleBadge.setVisible(node.graywaterLevel > 0);
          }
          const ringColor = node.panicked ? 13185068 : node.supplyRatio < 0.55 ? 14251782 : 2402785;
          vis.ringGfx.lineStyle(5, 736349, 0.25);
          vis.ringGfx.strokeCircle(0, 0, 49);
          vis.ringGfx.lineStyle(5, ringColor, 0.95);
          vis.ringGfx.beginPath();
          vis.ringGfx.arc(
            0,
            0,
            49,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, node.supplyRatio),
            false
          );
          vis.ringGfx.strokePath();
          if (node.panicked) {
            vis.badgeText.setText("DAY ZERO!");
            vis.badgeText.setStyle({ backgroundColor: "#C9302C", color: "#FFFFFF" });
            vis.sprite.setTint(14198944);
          } else if (node.pipeHealth < 62) {
            vis.badgeText.setText(`LEAK ${Math.round(node.pipeHealth)}%`);
            vis.badgeText.setStyle({ backgroundColor: "#D97706", color: "#FFFFFF" });
            vis.sprite.clearTint();
          } else {
            const gw = node.graywaterLevel > 0 ? ` \xB7 GW${node.graywaterLevel}` : "";
            vis.badgeText.setText(`${Math.round(node.supplyRatio * 100)}%${gw}`);
            vis.badgeText.setStyle({ backgroundColor: "#0B3C5D", color: "#EAF7FD" });
            vis.sprite.clearTint();
          }
        } else if (node.kind === "agri") {
          if (!node.audited) {
            vis.ringGfx.lineStyle(3, 14251782, 0.85);
            vis.ringGfx.strokeCircle(0, 0, 48);
            vis.badgeText.setText("? AUDIT");
            vis.badgeText.setStyle({ backgroundColor: "#D97706", color: "#FFFFFF" });
          } else if (!node.efficient) {
            vis.ringGfx.lineStyle(3, 13185068, 0.85);
            vis.ringGfx.strokeCircle(0, 0, 48);
            vis.badgeText.setText(`-${node.hiddenVirtualWater} ML/d`);
            vis.badgeText.setStyle({ backgroundColor: "#C9302C", color: "#FFFFFF" });
          } else {
            vis.ringGfx.lineStyle(3, 1280611, 0.9);
            vis.ringGfx.strokeCircle(0, 0, 48);
            vis.badgeText.setText(`ECO -${node.efficientWater} ML`);
            vis.badgeText.setStyle({ backgroundColor: "#138A63", color: "#FFFFFF" });
          }
        } else if (node.kind === "reservoir") {
          vis.ringGfx.lineStyle(4, 2402785, 0.8);
          vis.ringGfx.strokeCircle(0, 0, 50);
          vis.badgeText.setText(`RES ${snap.reservoirPct}%`);
          vis.badgeText.setStyle({
            backgroundColor: snap.reservoirPct < 30 ? "#D97706" : "#0B3C5D",
            color: "#FFFFFF"
          });
        } else if (node.kind === "desal") {
          if (node.desalLevel === 0) {
            vis.sprite.setAlpha(0.55);
            vis.badgeText.setText("BUILD SITE");
            vis.badgeText.setStyle({ backgroundColor: "#4A6375", color: "#FFFFFF" });
          } else if (node.desalActive) {
            vis.sprite.setAlpha(1);
            vis.ringGfx.lineStyle(4, 6218224, 0.95);
            vis.ringGfx.strokeCircle(0, 0, 48);
            vis.badgeText.setText(`+${node.desalLevel * node.desalOutputPerLevel} ML ON`);
            vis.badgeText.setStyle({ backgroundColor: "#138A63", color: "#FFFFFF" });
          } else {
            vis.sprite.setAlpha(0.88);
            vis.badgeText.setText(`LV.${node.desalLevel} OFF`);
            vis.badgeText.setStyle({ backgroundColor: "#4A6375", color: "#FFFFFF" });
          }
        }
      }
    }
    drawWeatherOverlay(snap, t) {
      this.weatherGfx.clear();
      if (snap.weather === "heatwave") {
        const alpha = 0.08 + Math.sin(t * 3.5) * 0.03;
        this.weatherGfx.fillStyle(15228164, alpha);
        this.weatherGfx.fillRect(-200, -100, WORLD_WIDTH + 400, WORLD_HEIGHT + 200);
      } else if (snap.weather === "dry") {
        this.weatherGfx.fillStyle(14251782, 0.05);
        this.weatherGfx.fillRect(-200, -100, WORLD_WIDTH + 400, WORLD_HEIGHT + 200);
      } else if (snap.weather === "rain") {
        this.weatherGfx.lineStyle(1.5, 6218224, 0.35);
        for (let i = 0; i < 36; i++) {
          const rx = (i * 97 + t * 240) % (WORLD_WIDTH + 120) - 60;
          const ry = (i * 61 + t * 420) % (WORLD_HEIGHT + 120) - 60;
          this.weatherGfx.lineBetween(rx, ry, rx - 8, ry + 18);
        }
      }
    }
    findNearestPipe(wx, wy, maxDist) {
      const snap = this.sim.getSnapshot();
      const nodeMap = new Map(snap.nodes.map((n) => [n.id, n]));
      let best = null;
      let bestD = maxDist;
      for (const p of snap.pipes) {
        const a = nodeMap.get(p.from);
        const b = nodeMap.get(p.to);
        if (!a || !b) continue;
        const d = pointToSegmentDist(wx, wy, a.x, a.y, b.x, b.y);
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      return best;
    }
    spawnFloatingToast(x, y, text, color) {
      const lbl = this.add.text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFFFFF",
        backgroundColor: color,
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(40);
      this.tweens.add({
        targets: lbl,
        y: y - 36,
        alpha: 0,
        duration: 1350,
        ease: "Cubic.easeOut",
        onComplete: () => lbl.destroy()
      });
    }
  };
  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0.12, Math.min(0.88, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim.ts
  var SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
  var WatershedSim = class extends eventemitter3_default {
    screen = "title";
    day = 1;
    dayClock = 0;
    endless = false;
    speed = 1;
    weather = "normal";
    weatherDaysLeft = 10;
    budget = STARTING_BUDGET;
    energyCapacity = STARTING_ENERGY_CAP;
    // Aquifer stored in scaled units (2200 ML effective capacity so 72% = 1584 ML)
    aquiferMax = AQUIFER_MAX * 2.2;
    aquifer = STARTING_AQUIFER * 2.2;
    reservoirMax = RESERVOIR_MAX;
    reservoir = STARTING_RESERVOIR;
    rechargeRate = 15;
    extractionRate = 0;
    netAquiferRate = 0;
    evaporationRate = 5;
    totalLeakLoss = 0;
    nodes = [];
    pipes = [];
    selection = null;
    lossReason = "";
    stats = {
      leaksRepaired: 0,
      auditsCompleted: 0,
      virtualWaterSavedTotal: 0,
      graywaterReclaimedTotal: 0,
      desalProducedTotal: 0,
      dayZeroEvents: 0
    };
    activeRepairWorkers = 0;
    weatherCycleIdx = 0;
    lowAquiferWarned = false;
    constructor() {
      super();
      this.reset("title");
    }
    reset(nextScreen = "playing") {
      this.screen = nextScreen;
      this.day = 1;
      this.dayClock = 0;
      this.endless = false;
      this.speed = 1;
      this.weather = "normal";
      this.weatherDaysLeft = 9;
      this.weatherCycleIdx = 0;
      this.lowAquiferWarned = false;
      this.budget = STARTING_BUDGET;
      this.energyCapacity = STARTING_ENERGY_CAP;
      this.aquiferMax = AQUIFER_MAX * 2.2;
      this.aquifer = STARTING_AQUIFER * 2.2;
      this.reservoirMax = RESERVOIR_MAX;
      this.reservoir = STARTING_RESERVOIR;
      this.nodes = createInitialNodes();
      this.pipes = createInitialPipes();
      this.selection = null;
      this.lossReason = "";
      this.activeRepairWorkers = 0;
      this.stats = {
        leaksRepaired: 0,
        auditsCompleted: 0,
        virtualWaterSavedTotal: 0,
        graywaterReclaimedTotal: 0,
        desalProducedTotal: 0,
        dayZeroEvents: 0
      };
      this.recomputeFlows(false);
      this.emitState();
    }
    start() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.speed = 1;
        this.emit("sfx", "click");
        this.emit("alert", {
          text: "Welcome, Planner. Audit agricultural zones to uncover hidden virtual water!",
          tone: ""
        });
        this.emitState();
      }
    }
    continueEndless() {
      if (this.screen === "victory") {
        this.endless = true;
        this.screen = "playing";
        this.speed = 1;
        this.emit("sfx", "click");
        this.emit("alert", {
          text: "Endless Mode active \u2014 keep the watershed resilient indefinitely.",
          tone: "good"
        });
        this.emitState();
      }
    }
    setSpeed(next) {
      this.speed = next;
      this.emit("sfx", "click");
      this.emitState();
    }
    togglePause() {
      if (this.screen !== "playing") return;
      this.speed = this.speed === 0 ? 1 : 0;
      this.emit("sfx", "click");
      this.emitState();
    }
    select(ref) {
      this.selection = ref;
      if (ref) this.emit("sfx", "click");
      this.emitState();
    }
    getNode(id) {
      return this.nodes.find((n) => n.id === id);
    }
    getPipe(id) {
      return this.pipes.find((p) => p.id === id);
    }
    getSeason() {
      const idx = Math.floor((this.day - 1) % 120 / 30);
      return SEASONS[idx] ?? "Spring";
    }
    getWorkforceTotal() {
      let sum = 0;
      for (const n of this.nodes) {
        if (n.kind === "district") sum += Math.round(n.population);
      }
      return Math.max(0, sum);
    }
    getWorkforceAvailable() {
      return Math.max(0, this.getWorkforceTotal() - this.activeRepairWorkers);
    }
    getEnergyUsed() {
      let used = 0;
      for (const n of this.nodes) {
        if (n.kind === "desal" && n.desalActive && n.desalLevel > 0) {
          used += n.desalLevel * n.desalEnergyPerLevel;
        }
      }
      return used;
    }
    getEffectiveEnergyCap() {
      const wp = WEATHER_CONFIG[this.weather];
      return Math.round(this.energyCapacity * wp.solarMult);
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.speed === 0) return;
      const scaledDt = Math.min(dtSeconds, 0.25) * this.speed;
      let busy = 0;
      let pipeChanged = false;
      for (const p of this.pipes) {
        if (p.repairingTimer > 0) {
          p.repairingTimer = Math.max(0, p.repairingTimer - scaledDt);
          if (p.repairingTimer === 0) {
            p.health = 100;
            this.stats.leaksRepaired += 1;
            pipeChanged = true;
            const a = this.getNode(p.from);
            const b = this.getNode(p.to);
            if (a && b) {
              this.emit("toast", {
                x: (a.x + b.x) * 0.5,
                y: (a.y + b.y) * 0.5,
                text: "Main Sealed!",
                color: "#138A63"
              });
            }
          } else {
            busy += 2;
          }
        }
      }
      this.activeRepairWorkers = busy;
      this.dayClock += scaledDt;
      let ticked = false;
      while (this.dayClock >= SECONDS_PER_DAY) {
        this.dayClock -= SECONDS_PER_DAY;
        this.advanceOneDay();
        ticked = true;
        if (this.screen !== "playing") break;
      }
      if (ticked || pipeChanged) {
        this.recomputeFlows(false);
        this.emitState();
      }
    }
    advanceOneDay() {
      this.day += 1;
      this.weatherDaysLeft -= 1;
      if (this.weatherDaysLeft <= 0) {
        this.rollNextWeather();
      }
      const wp = WEATHER_CONFIG[this.weather];
      const effCap = this.getEffectiveEnergyCap();
      while (this.getEnergyUsed() > effCap) {
        const activeDesal = this.nodes.find((n) => n.kind === "desal" && n.desalActive);
        if (!activeDesal) break;
        activeDesal.desalActive = false;
        this.emit("alert", {
          text: `${activeDesal.name} paused \u2014 solar output dipped below ${activeDesal.desalLevel * activeDesal.desalEnergyPerLevel} kW.`,
          tone: "warn"
        });
      }
      const panickedIds = new Set(
        this.nodes.filter((n) => n.kind === "district" && n.panicked).map((n) => n.id)
      );
      for (const p of this.pipes) {
        if (p.repairingTimer > 0) continue;
        let wear = 0.75 * wp.pipeWearMult;
        if (panickedIds.has(p.from) || panickedIds.has(p.to)) {
          wear += 3.2;
        }
        p.health = Math.max(8, p.health - wear);
      }
      for (const n of this.nodes) {
        if (n.kind !== "district") continue;
        let wear = 0.55 * wp.pipeWearMult;
        if (n.panicked) wear += 2.2;
        const hasPanickedNeighbor = this.pipes.some(
          (p) => p.from === n.id && panickedIds.has(p.to) || p.to === n.id && panickedIds.has(p.from)
        );
        if (hasPanickedNeighbor) wear += 1.4;
        n.pipeHealth = Math.max(10, n.pipeHealth - wear);
      }
      this.recomputeFlows(true);
      let dailyRevenue = 0;
      for (const n of this.nodes) {
        if (n.kind === "district") {
          if (n.supplyRatio <= 0.12) {
            n.dryDays += 1;
            if (!n.panicked && n.dryDays >= 3) {
              n.panicked = true;
              this.stats.dayZeroEvents += 1;
              this.emit("sfx", "alert");
              this.emit("alert", {
                text: `DAY ZERO in ${n.name}! Citizens are fleeing and abandoned mains are cracking!`,
                tone: "danger"
              });
              this.emit("toast", {
                x: n.x,
                y: n.y - 24,
                text: "DAY ZERO PANIC!",
                color: "#C9302C"
              });
            }
          } else if (n.supplyRatio >= 0.65) {
            n.dryDays = Math.max(0, n.dryDays - 1);
            if (n.panicked && n.dryDays === 0 && n.pipeHealth >= 60) {
              n.panicked = false;
              this.emit("alert", {
                text: `${n.name} stabilized! Water pressure restored and citizens are returning.`,
                tone: "good"
              });
            }
          }
          if (n.panicked) {
            n.population = Math.max(1, n.population - 0.18);
            dailyRevenue += Math.round(n.population * n.taxPerPop * 0.18);
          } else {
            if (n.supplyRatio >= 0.85 && n.population < n.maxPopulation) {
              n.population = Math.min(n.maxPopulation, n.population + 0.08);
            }
            dailyRevenue += Math.round(n.population * n.taxPerPop * (0.25 + 0.25 * n.supplyRatio));
          }
        } else if (n.kind === "agri") {
          dailyRevenue += Math.round((n.efficient ? n.efficientRevenue : n.exportRevenue) * 0.45);
        }
      }
      let desalUpkeep = 0;
      for (const n of this.nodes) {
        if (n.kind === "desal" && n.desalActive && n.desalLevel > 0) {
          desalUpkeep += n.desalLevel * 12;
        }
      }
      this.budget = Math.max(0, this.budget + dailyRevenue - desalUpkeep);
      const aqPct = this.aquifer / this.aquiferMax * 100;
      if (aqPct <= 25 && !this.lowAquiferWarned) {
        this.lowAquiferWarned = true;
        this.emit("sfx", "alert");
        this.emit("alert", {
          text: "CRITICAL: Underground aquifer below 25%! Cut virtual water or activate desalination!",
          tone: "danger"
        });
      } else if (aqPct > 35) {
        this.lowAquiferWarned = false;
      }
      const districts = this.nodes.filter((n) => n.kind === "district");
      const onlineCount = districts.filter((n) => !n.panicked).length;
      if (this.aquifer <= 0) {
        this.aquifer = 0;
        this.screen = "gameover";
        this.lossReason = "The ancient underground aquifer was completely depleted. Regional Day Zero has arrived.";
        this.emit("sfx", "gameover");
        return;
      }
      if (onlineCount === 0) {
        this.screen = "gameover";
        this.lossReason = "All four urban districts collapsed into Day Zero abandonment.";
        this.emit("sfx", "gameover");
        return;
      }
      if (!this.endless && this.day >= TARGET_DAYS) {
        this.screen = "victory";
        this.emit("sfx", "victory");
      }
    }
    rollNextWeather() {
      const season = this.getSeason();
      const pattern = season === "Summer" ? ["dry", "heatwave", "normal", "heatwave"] : season === "Winter" ? ["normal", "rain", "dry", "normal"] : ["dry", "normal", "heatwave", "rain"];
      this.weather = pattern[this.weatherCycleIdx % pattern.length] ?? "normal";
      this.weatherCycleIdx += 1;
      this.weatherDaysLeft = this.weather === "heatwave" ? 6 : this.weather === "rain" ? 6 : this.weather === "dry" ? 8 : 9;
      const wp = WEATHER_CONFIG[this.weather];
      if (this.weather === "heatwave" || this.weather === "dry") {
        this.emit("sfx", "alert");
      } else if (this.weather === "rain") {
        this.emit("sfx", "upgrade");
      }
      this.emit("alert", {
        text: `${wp.label}: ${wp.summary}`,
        tone: wp.bannerClass
      });
    }
    recomputeFlows(applyDailyDelta) {
      const wp = WEATHER_CONFIG[this.weather];
      let leakTotal = 0;
      for (const p of this.pipes) {
        const damage = Math.max(0, 100 - p.health);
        p.leakRate = damage > 12 ? Number(((damage - 12) * 0.095).toFixed(1)) : 0;
        leakTotal += p.leakRate;
      }
      let urbanDemandTotal = 0;
      let graywaterSavedToday = 0;
      for (const n of this.nodes) {
        if (n.kind !== "district") continue;
        const popFactor = Math.max(0.35, n.population / n.maxPopulation);
        const gross = n.baseDemand * popFactor * wp.demandMult;
        const reclaimFrac = GRAYWATER_RECLAIM[n.graywaterLevel] ?? 0;
        const saved = gross * reclaimFrac;
        graywaterSavedToday += saved;
        const localLeak = n.pipeHealth < 85 ? (85 - n.pipeHealth) * 0.09 : 0;
        leakTotal += localLeak;
        urbanDemandTotal += Math.max(1, gross - saved);
      }
      let agriDemandTotal = 0;
      let virtualSavedToday = 0;
      for (const n of this.nodes) {
        if (n.kind !== "agri") continue;
        const draw = (n.efficient ? n.efficientWater : n.hiddenVirtualWater) * (0.85 + 0.15 * wp.demandMult);
        agriDemandTotal += draw;
        if (n.efficient) {
          virtualSavedToday += n.hiddenVirtualWater - n.efficientWater;
        }
      }
      let desalSupply = 0;
      for (const n of this.nodes) {
        if (n.kind === "desal" && n.desalActive && n.desalLevel > 0) {
          desalSupply += n.desalLevel * n.desalOutputPerLevel;
        }
      }
      const totalNeed = urbanDemandTotal + agriDemandTotal + leakTotal;
      const needAfterDesal = Math.max(0, totalNeed - desalSupply);
      const maxResDraw = Math.min(this.reservoir, Math.min(34, needAfterDesal * 0.42));
      const aquiferDraw = Math.max(0, needAfterDesal - maxResDraw);
      this.rechargeRate = wp.rechargeRate;
      this.extractionRate = Math.round(aquiferDraw);
      this.netAquiferRate = Math.round(this.rechargeRate - aquiferDraw);
      this.evaporationRate = wp.evapRate;
      this.totalLeakLoss = Number(leakTotal.toFixed(1));
      for (const p of this.pipes) {
        p.flowRate = Math.max(2, Math.round(12 * (p.health / 100)));
      }
      const regionalRatio = this.aquifer > 18 ? 1 : Math.max(0, (desalSupply + maxResDraw + this.aquifer) / Math.max(1, totalNeed));
      for (const n of this.nodes) {
        if (n.kind !== "district") continue;
        const connPipes = this.pipes.filter((p) => p.from === n.id || p.to === n.id);
        const avgConnHealth = connPipes.length > 0 ? connPipes.reduce((acc, p) => acc + p.health, 0) / connPipes.length : 100;
        const pipeEfficiency = Math.min(1, (n.pipeHealth * 0.65 + avgConnHealth * 0.35 - 18) / 55);
        n.supplyRatio = Math.max(0, Math.min(1, regionalRatio * Math.max(0, pipeEfficiency)));
      }
      if (applyDailyDelta) {
        this.reservoir = Math.max(
          0,
          Math.min(this.reservoirMax, this.reservoir + wp.reservoirInflow - wp.evapRate - maxResDraw)
        );
        this.aquifer = Math.max(
          0,
          Math.min(this.aquiferMax, this.aquifer + this.rechargeRate - aquiferDraw)
        );
        this.stats.virtualWaterSavedTotal += Math.round(virtualSavedToday);
        this.stats.graywaterReclaimedTotal += Math.round(graywaterSavedToday);
        this.stats.desalProducedTotal += Math.round(desalSupply);
      }
    }
    // --- Player Actions ---
    repairPipe(pipeId) {
      const p = this.getPipe(pipeId);
      if (!p || p.health >= 98 || p.repairingTimer > 0) return false;
      if (this.budget < PIPE_REPAIR_COST || this.getWorkforceAvailable() < 2) return false;
      this.budget -= PIPE_REPAIR_COST;
      p.repairingTimer = 2;
      this.activeRepairWorkers += 2;
      this.emit("sfx", "repair");
      const a = this.getNode(p.from);
      const b = this.getNode(p.to);
      if (a && b) {
        this.emit("toast", {
          x: (a.x + b.x) * 0.5,
          y: (a.y + b.y) * 0.5,
          text: "Crew Dispatched",
          color: "#1679AB"
        });
      }
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    repairDistrictMains(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "district" || n.pipeHealth >= 98) return false;
      if (this.budget < DISTRICT_REPAIR_COST || this.getWorkforceAvailable() < 1) return false;
      this.budget -= DISTRICT_REPAIR_COST;
      n.pipeHealth = 100;
      this.stats.leaksRepaired += 1;
      this.emit("sfx", "repair");
      this.emit("toast", { x: n.x, y: n.y - 26, text: "Mains Repaired!", color: "#138A63" });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    upgradeGraywater(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "district" || n.graywaterLevel >= 3) return false;
      const cost = GRAYWATER_COSTS[n.graywaterLevel + 1] ?? 9999;
      if (this.budget < cost) return false;
      this.budget -= cost;
      n.graywaterLevel += 1;
      const pct = Math.round((GRAYWATER_RECLAIM[n.graywaterLevel] ?? 0) * 100);
      this.emit("sfx", "upgrade");
      this.emit("toast", {
        x: n.x,
        y: n.y - 28,
        text: `Graywater Lv.${n.graywaterLevel} (${pct}%)`,
        color: "#1679AB"
      });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    auditAgriZone(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "agri" || n.audited) return false;
      if (this.budget < AUDIT_COST || this.getWorkforceAvailable() < 1) return false;
      this.budget -= AUDIT_COST;
      n.audited = true;
      this.stats.auditsCompleted += 1;
      this.emit("sfx", "audit");
      this.emit("alert", {
        text: `AUDIT REVEAL: ${n.name} (${n.cropLabel}) drains ${n.hiddenVirtualWater} ML/d of hidden virtual water!`,
        tone: "warn"
      });
      this.emit("toast", {
        x: n.x,
        y: n.y - 28,
        text: `Revealed: ${n.hiddenVirtualWater} ML/d!`,
        color: "#D97706"
      });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    switchAgriEfficient(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "agri" || !n.audited || n.efficient) return false;
      if (this.budget < SWITCH_CROP_COST) return false;
      this.budget -= SWITCH_CROP_COST;
      n.efficient = true;
      const saved = n.hiddenVirtualWater - n.efficientWater;
      this.emit("sfx", "upgrade");
      this.emit("alert", {
        text: `${n.name} converted to ${n.efficientLabel} \u2014 saving ${saved} ML/day!`,
        tone: "good"
      });
      this.emit("toast", {
        x: n.x,
        y: n.y - 28,
        text: `-${saved} ML/d Saved!`,
        color: "#138A63"
      });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    buildOrUpgradeDesal(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "desal" || n.desalLevel >= 2) return false;
      const cost = DESAL_BUILD_COSTS[n.desalLevel + 1] ?? 9999;
      if (this.budget < cost) return false;
      this.budget -= cost;
      n.desalLevel += 1;
      const addedKw = n.desalEnergyPerLevel;
      if (!n.desalActive && this.getEnergyUsed() + n.desalLevel * addedKw <= this.getEffectiveEnergyCap()) {
        n.desalActive = true;
      } else if (n.desalActive && this.getEnergyUsed() > this.getEffectiveEnergyCap()) {
        n.desalActive = false;
      }
      this.emit("sfx", "desal");
      this.emit("toast", {
        x: n.x,
        y: n.y - 28,
        text: `Desalination Lv.${n.desalLevel}`,
        color: "#1679AB"
      });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    toggleDesal(nodeId) {
      const n = this.getNode(nodeId);
      if (!n || n.kind !== "desal" || n.desalLevel === 0) return false;
      if (!n.desalActive) {
        const needed = n.desalLevel * n.desalEnergyPerLevel;
        if (this.getEnergyUsed() + needed > this.getEffectiveEnergyCap()) {
          this.emit("sfx", "alert");
          this.emit("alert", {
            text: `Insufficient Solar Energy! Need ${needed} kW free (expand Solar Grid or pause another unit).`,
            tone: "warn"
          });
          return false;
        }
        n.desalActive = true;
      } else {
        n.desalActive = false;
      }
      this.emit("sfx", "desal");
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    expandSolarGrid() {
      if (this.budget < SOLAR_EXPAND_COST) return false;
      this.budget -= SOLAR_EXPAND_COST;
      this.energyCapacity += SOLAR_EXPAND_KW;
      this.emit("sfx", "upgrade");
      this.emit("alert", {
        text: `Regional Solar Grid expanded by +${SOLAR_EXPAND_KW} kW (now ${this.energyCapacity} kW base).`,
        tone: "good"
      });
      this.recomputeFlows(false);
      this.emitState();
      return true;
    }
    getSnapshot() {
      const districts = this.nodes.filter((n) => n.kind === "district");
      const districtsOnline = districts.filter((n) => !n.panicked).length;
      const aquiferPct = Number((this.aquifer / this.aquiferMax * 100).toFixed(1));
      const reservoirPct = Math.round(this.reservoir / this.reservoirMax * 100);
      const score = this.day * 10 + Math.round(aquiferPct * 12) + this.stats.auditsCompleted * 150 + this.stats.leaksRepaired * 40 + districtsOnline * 100;
      return {
        screen: this.screen,
        day: this.day,
        targetDays: TARGET_DAYS,
        endless: this.endless,
        season: this.getSeason(),
        weather: this.weather,
        weatherDaysLeft: this.weatherDaysLeft,
        speed: this.speed,
        budget: Math.round(this.budget),
        workforceTotal: this.getWorkforceTotal(),
        workforceAvailable: this.getWorkforceAvailable(),
        energyUsed: this.getEnergyUsed(),
        energyCapacity: this.getEffectiveEnergyCap(),
        aquifer: Math.round(this.aquifer),
        aquiferMax: Math.round(this.aquiferMax),
        aquiferPct,
        rechargeRate: this.rechargeRate,
        extractionRate: this.extractionRate,
        netAquiferRate: this.netAquiferRate,
        reservoir: Math.round(this.reservoir),
        reservoirMax: this.reservoirMax,
        reservoirPct,
        evaporationRate: this.evaporationRate,
        totalLeakLoss: this.totalLeakLoss,
        districtsOnline,
        districtsTotal: districts.length,
        selection: this.selection,
        nodes: this.nodes,
        pipes: this.pipes,
        stats: { ...this.stats },
        score,
        lossReason: this.lossReason
      };
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    audio;
    alertTimer = null;
    // Cached DOM refs
    topBar = document.getElementById("top-bar");
    midRow = document.getElementById("mid-row");
    titleOverlay = document.getElementById("title-overlay");
    endOverlay = document.getElementById("end-overlay");
    alertBanner = document.getElementById("alert-banner");
    hintPill = document.getElementById("hint-pill");
    hudDay = document.getElementById("hud-day");
    hudWeather = document.getElementById("hud-weather");
    hudBudget = document.getElementById("hud-budget");
    hudWorkforce = document.getElementById("hud-workforce");
    hudEnergy = document.getElementById("hud-energy");
    aquiferFill = document.getElementById("aquifer-fill");
    hudAquiferPct = document.getElementById("hud-aquifer-pct");
    hudNetBadge = document.getElementById("hud-net-badge");
    hudRecharge = document.getElementById("hud-recharge");
    hudExtract = document.getElementById("hud-extract");
    hudResPct = document.getElementById("hud-res-pct");
    hudResBar = document.getElementById("hud-res-bar");
    hudDistrictsOk = document.getElementById("hud-districts-ok");
    hudLeaksLoss = document.getElementById("hud-leaks-loss");
    inspectorCard = document.getElementById("inspector-card");
    inspType = document.getElementById("insp-type");
    inspTitle = document.getElementById("insp-title");
    inspStatus = document.getElementById("insp-status");
    inspMetrics = document.getElementById("insp-metrics");
    inspNote = document.getElementById("insp-note");
    inspActions = document.getElementById("insp-actions");
    btnStart = document.getElementById("btn-start");
    btnPause = document.getElementById("btn-pause");
    btn1x = document.getElementById("btn-1x");
    btn2x = document.getElementById("btn-2x");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    btnCloseInsp = document.getElementById("insp-close");
    btnEndless = document.getElementById("btn-endless");
    btnPlayAgain = document.getElementById("btn-play-again");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endDesc = document.getElementById("end-desc");
    endStats = document.getElementById("end-stats");
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindControls();
      this.sim.on("state", (snap) => this.render(snap));
      this.sim.on("alert", (payload) => this.showAlert(payload.text, payload.tone));
      this.sim.on("sfx", (name) => {
        switch (name) {
          case "click":
            this.audio.playClick();
            break;
          case "repair":
            this.audio.playRepair();
            break;
          case "upgrade":
            this.audio.playUpgrade();
            break;
          case "audit":
            this.audio.playAudit();
            break;
          case "desal":
            this.audio.playDesal();
            break;
          case "alert":
            this.audio.playAlert();
            break;
          case "victory":
            this.audio.playVictory();
            break;
          case "gameover":
            this.audio.playGameOver();
            break;
        }
      });
      this.updateMuteLabel();
      this.render(this.sim.getSnapshot());
    }
    bindControls() {
      const startAction = () => {
        this.audio.unlockAndStartBgm();
        this.sim.start();
      };
      this.btnStart.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) startAction();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.togglePause();
      });
      this.btn1x.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setSpeed(1);
      });
      this.btn2x.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setSpeed(2);
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.reset("playing");
        this.showAlert("Watershed simulation restarted.", "");
      });
      this.btnCloseInsp.addEventListener("click", () => this.sim.select(null));
      this.btnEndless.addEventListener("click", () => this.sim.continueEndless());
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.reset("playing");
      });
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.classList.toggle("active", muted);
    }
    showAlert(text, tone) {
      this.alertBanner.textContent = text;
      this.alertBanner.className = `alert-banner ${tone}`.trim();
      this.alertBanner.classList.remove("hidden");
      if (this.alertTimer !== null) {
        window.clearTimeout(this.alertTimer);
      }
      this.alertTimer = window.setTimeout(() => {
        this.alertBanner.classList.add("hidden");
        this.alertTimer = null;
      }, 4600);
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isEnd = snap.screen === "victory" || snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.midRow.classList.toggle("hidden", isTitle);
      this.endOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        this.renderEndModal(snap);
      }
      if (isTitle) return;
      const seasonShort = snap.season.slice(0, 3).toUpperCase();
      const goalStr = snap.endless ? "ENDLESS" : `/ ${snap.targetDays}`;
      this.hudDay.textContent = `Day ${snap.day} ${goalStr} \xB7 ${seasonShort}`;
      const wp = WEATHER_CONFIG[snap.weather];
      this.hudWeather.textContent = `${wp.label} (${snap.weatherDaysLeft}d)`;
      this.hudWeather.className = `weather-badge ${snap.weather === "normal" ? "" : snap.weather}`.trim();
      this.hudBudget.textContent = `$${snap.budget}`;
      this.hudBudget.className = `stat-val ${snap.budget < 120 ? "warn" : ""}`.trim();
      this.hudWorkforce.textContent = `${snap.workforceAvailable} / ${snap.workforceTotal}`;
      this.hudWorkforce.className = `stat-val ${snap.workforceTotal < 10 ? "danger" : ""}`.trim();
      this.hudEnergy.textContent = `${snap.energyUsed} / ${snap.energyCapacity} kW`;
      this.hudEnergy.className = `stat-val ${snap.energyUsed >= snap.energyCapacity ? "warn" : ""}`.trim();
      this.btnPause.classList.toggle("active", snap.speed === 0);
      this.btn1x.classList.toggle("active", snap.speed === 1);
      this.btn2x.classList.toggle("active", snap.speed === 2);
      this.aquiferFill.style.height = `${Math.max(2, Math.min(100, snap.aquiferPct))}%`;
      this.aquiferFill.classList.toggle("critical", snap.aquiferPct < 25);
      this.hudAquiferPct.textContent = `${snap.aquiferPct.toFixed(1)}%`;
      const netPrefix = snap.netAquiferRate >= 0 ? "+" : "";
      this.hudNetBadge.textContent = `${netPrefix}${snap.netAquiferRate} ML/d`;
      this.hudNetBadge.style.color = snap.netAquiferRate >= 0 ? "#138A63" : "#C9302C";
      this.hudRecharge.textContent = `+${snap.rechargeRate} ML/d`;
      this.hudExtract.textContent = `-${snap.extractionRate} ML/d`;
      this.hudResPct.textContent = `${snap.reservoirPct}% (-${snap.evaporationRate} evap)`;
      this.hudResBar.style.width = `${Math.max(0, Math.min(100, snap.reservoirPct))}%`;
      this.hudResBar.className = `bar-fill ${snap.reservoirPct < 20 ? "danger" : snap.reservoirPct < 45 ? "warn" : ""}`.trim();
      this.hudDistrictsOk.textContent = `Districts Online: ${snap.districtsOnline}/${snap.districtsTotal}`;
      this.hudLeaksLoss.textContent = `Leaks: ${snap.totalLeakLoss.toFixed(1)} ML/d`;
      if (!snap.selection) {
        this.inspectorCard.classList.add("hidden");
        this.hintPill.classList.remove("hidden");
      } else {
        this.inspectorCard.classList.remove("hidden");
        this.hintPill.classList.add("hidden");
        if (snap.selection.kind === "node") {
          const node = snap.nodes.find((n) => n.id === snap.selection?.id);
          if (node) this.renderNodeInspector(node, snap);
        } else {
          const pipe = snap.pipes.find((p) => p.id === snap.selection?.id);
          if (pipe) this.renderPipeInspector(pipe, snap);
        }
      }
    }
    renderNodeInspector(node, snap) {
      this.inspTitle.textContent = node.name;
      this.inspActions.innerHTML = "";
      if (node.kind === "district") {
        this.inspType.textContent = "URBAN DISTRICT";
        const status = node.panicked ? "DAY ZERO PANIC" : node.supplyRatio < 0.6 ? "WATER STRESS" : "STABLE";
        this.inspStatus.textContent = status;
        this.inspStatus.className = `insp-status ${node.panicked ? "danger" : node.supplyRatio < 0.6 ? "warn" : "good"}`;
        const reclaimPct = Math.round((GRAYWATER_RECLAIM[node.graywaterLevel] ?? 0) * 100);
        const dailyTax = Math.round(node.population * node.taxPerPop * (node.panicked ? 0.35 : 0.5 + 0.5 * node.supplyRatio));
        this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Water Supply</div><div class="m-val">${Math.round(node.supplyRatio * 100)}%</div></div>
        <div class="metric-cell"><div class="m-lbl">Pipe Health</div><div class="m-val">${Math.round(node.pipeHealth)}%</div></div>
        <div class="metric-cell"><div class="m-lbl">Workforce / Tax</div><div class="m-val">${Math.round(node.population)} \xB7 $${dailyTax}/d</div></div>
        <div class="metric-cell"><div class="m-lbl">Graywater Loop</div><div class="m-val">Lv.${node.graywaterLevel} (${reclaimPct}%)</div></div>
      `;
        this.inspNote.className = `insp-note ${node.panicked ? "danger" : ""}`.trim();
        this.inspNote.textContent = node.panicked ? "Public panic! Citizens are leaving and abandoned mains are cracking nearby pipes. Repair mains and restore supply immediately." : "Graywater recycling reclaims household water before it leaves the district, permanently lowering aquifer draw.";
        const needsRepair = node.pipeHealth < 98;
        this.addActionBtn(
          needsRepair ? "Repair District Mains" : "District Mains Intact",
          needsRepair ? `$${DISTRICT_REPAIR_COST} \xB7 1 Crew` : "100%",
          "amber",
          !needsRepair || snap.budget < DISTRICT_REPAIR_COST || snap.workforceAvailable < 1,
          () => this.sim.repairDistrictMains(node.id)
        );
        if (node.graywaterLevel < 3) {
          const nextLv = node.graywaterLevel + 1;
          const cost = GRAYWATER_COSTS[nextLv] ?? 440;
          const nextPct = Math.round((GRAYWATER_RECLAIM[nextLv] ?? 0) * 100);
          this.addActionBtn(
            node.graywaterLevel === 0 ? `Build Graywater Plant (${nextPct}%)` : `Upgrade Graywater Lv.${nextLv} (${nextPct}%)`,
            `$${cost}`,
            "",
            snap.budget < cost,
            () => this.sim.upgradeGraywater(node.id)
          );
        } else {
          this.addActionBtn("Graywater Recycling Maxed", "55% Reclaim", "emerald", true, () => {
          });
        }
      } else if (node.kind === "agri") {
        this.inspType.textContent = "AGRICULTURAL / GOODS ZONE";
        const status = !node.audited ? "UNAUDITED" : node.efficient ? "WATER-WISE" : "HIGH VIRTUAL WATER";
        this.inspStatus.textContent = status;
        this.inspStatus.className = `insp-status ${!node.audited ? "warn" : node.efficient ? "good" : "danger"}`;
        const waterVal = !node.audited ? "??? (Hidden)" : `${node.efficient ? node.efficientWater : node.hiddenVirtualWater} ML/d`;
        const revVal = `$${node.efficient ? node.efficientRevenue : node.exportRevenue}/d`;
        this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Virtual Water</div><div class="m-val">${waterVal}</div></div>
        <div class="metric-cell"><div class="m-lbl">Export Revenue</div><div class="m-val">${revVal}</div></div>
        <div class="metric-cell" style="grid-column:span 2"><div class="m-lbl">Current Production</div><div class="m-val">${node.audited ? node.efficient ? node.efficientLabel : node.cropLabel : "Export Commodity (Audit Required)"}</div></div>
      `;
        this.inspNote.className = `insp-note ${node.audited && !node.efficient ? "danger" : ""}`.trim();
        this.inspNote.textContent = !node.audited ? 'Export crops and textiles often embed massive hidden "virtual water" pumped straight from underground aquifers. Audit to reveal true usage.' : !node.efficient ? `Switching to ${node.efficientLabel} cuts aquifer draw from ${node.hiddenVirtualWater} to ${node.efficientWater} ML/d (-${node.hiddenVirtualWater - node.efficientWater} ML/d), trading $${node.exportRevenue - node.efficientRevenue}/d in export tax.` : `Water-efficient ${node.efficientLabel} is actively preserving ${node.hiddenVirtualWater - node.efficientWater} ML/day of aquifer water.`;
        if (!node.audited) {
          this.addActionBtn(
            "Run Virtual Water Audit",
            `$${AUDIT_COST} \xB7 1 Crew`,
            "amber",
            snap.budget < AUDIT_COST || snap.workforceAvailable < 1,
            () => this.sim.auditAgriZone(node.id)
          );
        } else if (!node.efficient) {
          this.addActionBtn(
            `Switch to ${node.efficientLabel}`,
            `$${SWITCH_CROP_COST}`,
            "emerald",
            snap.budget < SWITCH_CROP_COST,
            () => this.sim.switchAgriEfficient(node.id)
          );
        } else {
          this.addActionBtn("Water-Wise Yield Active", "Optimized", "emerald", true, () => {
          });
        }
      } else if (node.kind === "desal") {
        this.inspType.textContent = "COASTAL SOLAR DESALINATION";
        const status = node.desalLevel === 0 ? "UNBUILT SITE" : node.desalActive ? "ONLINE" : "STANDBY";
        this.inspStatus.textContent = status;
        this.inspStatus.className = `insp-status ${node.desalActive ? "good" : ""}`;
        const outMl = node.desalLevel * node.desalOutputPerLevel;
        const kwUse = node.desalLevel * node.desalEnergyPerLevel;
        this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Freshwater Output</div><div class="m-val">+${outMl} ML/d</div></div>
        <div class="metric-cell"><div class="m-lbl">Power Draw</div><div class="m-val">${kwUse} kW</div></div>
        <div class="metric-cell"><div class="m-lbl">Plant Tier</div><div class="m-val">Lv.${node.desalLevel} / 2</div></div>
        <div class="metric-cell"><div class="m-lbl">Grid Free</div><div class="m-val">${Math.max(0, snap.energyCapacity - snap.energyUsed)} kW</div></div>
      `;
        this.inspNote.className = "insp-note";
        this.inspNote.textContent = "Solar desalination converts seawater into freshwater without draining the aquifer, but is strictly capped by your regional solar kW budget.";
        if (node.desalLevel > 0) {
          this.addActionBtn(
            node.desalActive ? "Pause Desalination Unit" : `Activate Desalination (${kwUse} kW)`,
            node.desalActive ? "Turn OFF" : "Turn ON",
            node.desalActive ? "secondary" : "emerald",
            false,
            () => this.sim.toggleDesal(node.id)
          );
        }
        if (node.desalLevel < 2) {
          const nextLv = node.desalLevel + 1;
          const cost = DESAL_BUILD_COSTS[nextLv] ?? 360;
          this.addActionBtn(
            node.desalLevel === 0 ? "Build Solar Desalination" : "Upgrade to Tier 2 (+16 ML/d)",
            `$${cost}`,
            "",
            snap.budget < cost,
            () => this.sim.buildOrUpgradeDesal(node.id)
          );
        }
        this.addActionBtn(
          `Expand Solar Grid (+${SOLAR_EXPAND_KW} kW)`,
          `$${SOLAR_EXPAND_COST}`,
          "secondary",
          snap.budget < SOLAR_EXPAND_COST,
          () => this.sim.expandSolarGrid()
        );
      } else if (node.kind === "reservoir") {
        this.inspType.textContent = "SURFACE RESERVOIR & DAM";
        this.inspStatus.textContent = snap.reservoirPct < 25 ? "LOW STORAGE" : "SUPPLYING";
        this.inspStatus.className = `insp-status ${snap.reservoirPct < 25 ? "warn" : "good"}`;
        this.inspMetrics.innerHTML = `
        <div class="metric-cell"><div class="m-lbl">Storage Level</div><div class="m-val">${snap.reservoirPct}% (${snap.reservoir} ML)</div></div>
        <div class="metric-cell"><div class="m-lbl">Evaporation</div><div class="m-val">-${snap.evaporationRate} ML/d</div></div>
      `;
        this.inspNote.className = "insp-note";
        this.inspNote.textContent = "Surface reservoirs buffer the underground aquifer, but lose water rapidly to surface evaporation during Dry Spells and Heatwaves.";
        this.addActionBtn(
          `Expand Regional Solar Grid (+${SOLAR_EXPAND_KW} kW)`,
          `$${SOLAR_EXPAND_COST}`,
          "secondary",
          snap.budget < SOLAR_EXPAND_COST,
          () => this.sim.expandSolarGrid()
        );
      }
    }
    renderPipeInspector(pipe, snap) {
      const a = snap.nodes.find((n) => n.id === pipe.from);
      const b = snap.nodes.find((n) => n.id === pipe.to);
      this.inspType.textContent = "WATER MAIN SEGMENT";
      this.inspTitle.textContent = `${a?.name ?? pipe.from} \u2192 ${b?.name ?? pipe.to}`;
      const isRepairing = pipe.repairingTimer > 0;
      const status = isRepairing ? "REPAIRING..." : pipe.health < 45 ? "SEVERE LEAK" : pipe.health < 75 ? "LEAKING" : "INTACT";
      this.inspStatus.textContent = status;
      this.inspStatus.className = `insp-status ${isRepairing ? "good" : pipe.health < 45 ? "danger" : pipe.health < 75 ? "warn" : "good"}`;
      this.inspMetrics.innerHTML = `
      <div class="metric-cell"><div class="m-lbl">Pipe Integrity</div><div class="m-val">${Math.round(pipe.health)}%</div></div>
      <div class="metric-cell"><div class="m-lbl">Water Loss</div><div class="m-val">-${pipe.leakRate.toFixed(1)} ML/d</div></div>
    `;
      this.inspNote.className = `insp-note ${pipe.health < 45 ? "danger" : ""}`.trim();
      this.inspNote.textContent = "Old water mains crack faster under heatwave thermal stress and when connected districts fall into Day Zero panic. Patch leaks early to save aquifer reserves.";
      this.inspActions.innerHTML = "";
      const needsRepair = pipe.health < 98 && !isRepairing;
      this.addActionBtn(
        isRepairing ? "Repair Crew On Site..." : needsRepair ? "Dispatch Pipe Repair Crew" : "Pipe Segment Intact",
        needsRepair ? `$${PIPE_REPAIR_COST} \xB7 2 Crew` : isRepairing ? "Working" : "100%",
        "amber",
        !needsRepair || snap.budget < PIPE_REPAIR_COST || snap.workforceAvailable < 2,
        () => this.sim.repairPipe(pipe.id)
      );
    }
    addActionBtn(label, costText, variant, disabled, onClick) {
      const btn = document.createElement("button");
      btn.className = `action-btn ${variant}`.trim();
      btn.disabled = disabled;
      btn.innerHTML = `<span>${label}</span><span class="action-cost">${costText}</span>`;
      btn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        onClick();
      });
      this.inspActions.appendChild(btn);
    }
    renderEndModal(snap) {
      const won = snap.screen === "victory";
      this.endKicker.textContent = won ? "4-Season Watershed Milestone" : "Regional Hydrological Collapse";
      this.endTitle.textContent = won ? "DAY ZERO AVERTED" : "DAY ZERO REACHED";
      this.endDesc.textContent = won ? `You guided the watershed through all ${snap.targetDays} days across four seasons while sustaining the ancient underground aquifer at ${snap.aquiferPct.toFixed(1)}%.` : snap.lossReason;
      this.endStats.innerHTML = `
      <div class="metric-cell"><div class="m-lbl">Days Survived</div><div class="m-val">${snap.day}</div></div>
      <div class="metric-cell"><div class="m-lbl">Final Aquifer</div><div class="m-val">${snap.aquiferPct.toFixed(1)}%</div></div>
      <div class="metric-cell"><div class="m-lbl">Virtual Water Saved</div><div class="m-val">${snap.stats.virtualWaterSavedTotal} ML</div></div>
      <div class="metric-cell"><div class="m-lbl">Leaks Repaired</div><div class="m-val">${snap.stats.leaksRepaired}</div></div>
    `;
      this.btnEndless.classList.toggle("hidden", !won);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new WatershedSim();
    const audio = new AudioController();
    void audio.init();
    const hud = new HudController(sim, audio);
    const btnStart = document.getElementById("btn-start");
    if (btnStart) btnStart.disabled = true;
    const mapScene = new MapScene(sim, () => {
      if (btnStart) btnStart.disabled = false;
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0D3550",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [mapScene]
    });
    window.setTimeout(() => {
      if (btnStart && btnStart.disabled) btnStart.disabled = false;
    }, 500);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        sim.start();
        return;
      }
      if (sim.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.togglePause();
      } else if (e.key === "1") {
        sim.setSpeed(1);
      } else if (e.key === "2") {
        sim.setSpeed(2);
      } else if (e.key === "Escape") {
        sim.select(null);
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
        hud.updateMuteLabel();
      } else if (e.key.toLowerCase() === "r" && sim.selection) {
        if (sim.selection.kind === "pipe") {
          sim.repairPipe(sim.selection.id);
        } else {
          sim.repairDistrictMains(sim.selection.id);
        }
      }
    });
    const buildPublicState = () => {
      const snap = sim.getSnapshot();
      const mappedScreen = snap.screen === "victory" ? "gameover" : snap.screen;
      return {
        screen: mappedScreen,
        rawScreen: snap.screen,
        score: snap.score,
        lives: snap.districtsOnline,
        day: snap.day,
        budget: snap.budget,
        aquiferPct: snap.aquiferPct,
        reservoirPct: snap.reservoirPct,
        weather: snap.weather,
        districtsOnline: snap.districtsOnline,
        player: { x: 640, y: 360 }
      };
    };
    window.game = {
      get state() {
        return buildPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setSpeed(0);
      },
      resume() {
        sim.setSpeed(1);
      },
      start() {
        sim.start();
      },
      restart() {
        sim.reset("playing");
      },
      selectNode(id) {
        sim.select(id ? { kind: "node", id } : null);
      },
      getSnapshot() {
        return sim.getSnapshot();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUVOMmVXUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFwU2NlbmUudHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW0udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTWFwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXBTY2VuZSc7XG5pbXBvcnQgeyBXYXRlcnNoZWRTaW0gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBmb250cyBhcmUgcmVhZHkgYmVmb3JlIFBoYXNlciByZW5kZXJzIGNhbnZhcyBsYWJlbHNcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IFdhdGVyc2hlZFNpbSgpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCBhdWRpbyk7XG5cbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBpZiAoYnRuU3RhcnQpIGJ0blN0YXJ0LmRpc2FibGVkID0gdHJ1ZTtcblxuICBjb25zdCBtYXBTY2VuZSA9IG5ldyBNYXBTY2VuZShzaW0sICgpID0+IHtcbiAgICBpZiAoYnRuU3RhcnQpIGJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMEQzNTUwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gRmFsbGJhY2sgdW5sb2NrIGluIGNhc2UgY3JlYXRlIGZpcmVkIGJlZm9yZSBsaXN0ZW5lclxuICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgaWYgKGJ0blN0YXJ0ICYmIGJ0blN0YXJ0LmRpc2FibGVkKSBidG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICB9LCA1MDApO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgxKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIHNpbS5zZXRTcGVlZCgyKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgc2ltLnNlbGVjdChudWxsKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgaHVkLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3InICYmIHNpbS5zZWxlY3Rpb24pIHtcbiAgICAgIGlmIChzaW0uc2VsZWN0aW9uLmtpbmQgPT09ICdwaXBlJykge1xuICAgICAgICBzaW0ucmVwYWlyUGlwZShzaW0uc2VsZWN0aW9uLmlkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNpbS5yZXBhaXJEaXN0cmljdE1haW5zKHNpbS5zZWxlY3Rpb24uaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlIG9uIHdpbmRvdy5nYW1lXG4gIGNvbnN0IGJ1aWxkUHVibGljU3RhdGUgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IG1hcHBlZFNjcmVlbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogc25hcC5zY3JlZW47XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogbWFwcGVkU2NyZWVuLFxuICAgICAgcmF3U2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgIHNjb3JlOiBzbmFwLnNjb3JlLFxuICAgICAgbGl2ZXM6IHNuYXAuZGlzdHJpY3RzT25saW5lLFxuICAgICAgZGF5OiBzbmFwLmRheSxcbiAgICAgIGJ1ZGdldDogc25hcC5idWRnZXQsXG4gICAgICBhcXVpZmVyUGN0OiBzbmFwLmFxdWlmZXJQY3QsXG4gICAgICByZXNlcnZvaXJQY3Q6IHNuYXAucmVzZXJ2b2lyUGN0LFxuICAgICAgd2VhdGhlcjogc25hcC53ZWF0aGVyLFxuICAgICAgZGlzdHJpY3RzT25saW5lOiBzbmFwLmRpc3RyaWN0c09ubGluZSxcbiAgICAgIHBsYXllcjogeyB4OiA2NDAsIHk6IDM2MCB9LFxuICAgIH07XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGJ1aWxkUHVibGljU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjEpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFNwZWVkKDEpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIHNlbGVjdE5vZGUoaWQ6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIHNpbS5zZWxlY3QoaWQgPyB7IGtpbmQ6ICdub2RlJywgaWQgfSA6IG51bGwpO1xuICAgIH0sXG4gICAgZ2V0U25hcHNob3QoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhcXVpZmVyX2RheV96ZXJvX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fd2F0ZXJzaGVkLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICByZXBhaXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JlcGFpci53YXYnLFxuICAgICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgICAgIGF1ZGl0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hdWRpdC53YXYnLFxuICAgICAgICBkZXNhbDogJ2Fzc2V0cy9hdWRpby9zZnhfZGVzYWwud2F2JyxcbiAgICAgICAgYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsXG4gICAgICAgIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2JyxcbiAgICAgICAgZ2FtZW92ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpbiBoZWFkbGVzcyBvciByZXN0cmljdGVkIGF1ZGlvIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlSZXBhaXIoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncmVwYWlyJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlVcGdyYWRlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VwZ3JhZGUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHBsYXlBdWRpdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdhdWRpdCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcGxheURlc2FsKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2Rlc2FsJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwbGF5QWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYWxlcnQnLCB7IHZvbHVtZTogMC44NSwgbWluR2FwTXM6IDQwMCB9KTtcbiAgfVxuXG4gIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdnYW1lb3ZlcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgV09STERfSEVJR0hULCBXT1JMRF9XSURUSCB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgdHlwZSB7IFdhdGVyc2hlZFNpbSB9IGZyb20gJy4uL3NpbSc7XG5pbXBvcnQgdHlwZSB7IE1hcE5vZGUsIFBpcGVFZGdlLCBTaW1TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIE5vZGVWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByZWN5Y2xlQmFkZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbmFtZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBXYXRlcnNoZWRTaW07XG4gIHByaXZhdGUgb25TY2VuZVJlYWR5PzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGlwZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlYXRoZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgTm9kZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBmbG93UGhhc2UgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRUb2FzdD86IChwYXlsb2FkOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihzaW0/OiBXYXRlcnNoZWRTaW0sIG9uUmVhZHk/OiAoKSA9PiB2b2lkKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNYXBTY2VuZScgfSk7XG4gICAgaWYgKHNpbSkgdGhpcy5zaW0gPSBzaW07XG4gICAgaWYgKG9uUmVhZHkpIHRoaXMub25TY2VuZVJlYWR5ID0gb25SZWFkeTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgc2ltPzogV2F0ZXJzaGVkU2ltOyBvblJlYWR5PzogKCkgPT4gdm9pZCB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LnNpbSkgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICBpZiAoZGF0YT8ub25SZWFkeSkgdGhpcy5vblNjZW5lUmVhZHkgPSBkYXRhLm9uUmVhZHk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJzaGVkX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvd2F0ZXJzaGVkX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc3RyaWN0X3VyYmFuJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc3RyaWN0X3VyYmFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnem9uZV9hZ3JpJywgJ2Fzc2V0cy9zcHJpdGVzL3pvbmVfYWdyaS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jlc2Vydm9pcicsICdhc3NldHMvc3ByaXRlcy9yZXNlcnZvaXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNhbF9wbGFudCcsICdhc3NldHMvc3ByaXRlcy9kZXNhbF9wbGFudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlY3ljbGluZ19wbGFudCcsICdhc3NldHMvc3ByaXRlcy9yZWN5Y2xpbmdfcGxhbnQucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuZmxvd1BoYXNlID0gMDtcblxuICAgIC8vIE1hcCBiYWNrZ3JvdW5kIGNvdmVyaW5nIGxvZ2ljYWwgMTI4MHg3MjAgd29ybGQgY2xlYW5seSB3aXRoIGdlbmVyb3VzIGJsZWVkIGZvciBhbGwgYXNwZWN0IHJhdGlvc1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjUsICd3YXRlcnNoZWRfbWFwJyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERpc3BsYXlTaXplKDE2NDAsIDg2MCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGJsdWVwcmludCBjb29yZGluYXRlIGZyYW1lIGxpbmVzXG4gICAgY29uc3QgZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgZ3JpZEdmeC5saW5lU3R5bGUoMSwgMHgwYjNjNWQsIDAuMDgpO1xuICAgIGZvciAobGV0IHggPSA4MDsgeCA8IFdPUkxEX1dJRFRIOyB4ICs9IDgwKSB7XG4gICAgICBncmlkR2Z4LmxpbmVCZXR3ZWVuKHgsIDAsIHgsIFdPUkxEX0hFSUdIVCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSA4MDsgeSA8IFdPUkxEX0hFSUdIVDsgeSArPSA4MCkge1xuICAgICAgZ3JpZEdmeC5saW5lQmV0d2VlbigwLCB5LCBXT1JMRF9XSURUSCwgeSk7XG4gICAgfVxuXG4gICAgdGhpcy5waXBlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmZsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMud2VhdGhlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gQnVpbGQgbm9kZSBjb250YWluZXJzXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHNuYXAubm9kZXMpIHtcbiAgICAgIHRoaXMuY3JlYXRlTm9kZVZpc3VhbChub2RlKTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHBvaW50ZXIgY2xpY2sgZm9yIHNlbGVjdGluZyBwaXBlcyBvciBkZXNlbGVjdGluZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBjdXJyZW50bHlPdmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmxlbmd0aCA+IDApIHJldHVybjtcblxuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3QgaGl0UGlwZSA9IHRoaXMuZmluZE5lYXJlc3RQaXBlKHdvcmxkUHQueCwgd29ybGRQdC55LCAyNik7XG4gICAgICBpZiAoaGl0UGlwZSkge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3QoeyBraW5kOiAncGlwZScsIGlkOiBoaXRQaXBlLmlkIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0KG51bGwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ib3VuZFRvYXN0ID0gKHBheWxvYWQpID0+IHRoaXMuc3Bhd25GbG9hdGluZ1RvYXN0KHBheWxvYWQueCwgcGF5bG9hZC55LCBwYXlsb2FkLnRleHQsIHBheWxvYWQuY29sb3IpO1xuICAgIHRoaXMuc2ltLm9uKCd0b2FzdCcsIHRoaXMuYm91bmRUb2FzdCk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHRoaXMuYXBwbHlDYW1lcmFMYXlvdXQoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgIHRoaXMuYXBwbHlDYW1lcmFMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgICAgaWYgKHRoaXMuYm91bmRUb2FzdCkgdGhpcy5zaW0ub2ZmKCd0b2FzdCcsIHRoaXMuYm91bmRUb2FzdCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uU2NlbmVSZWFkeT8uKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU5vZGVWaXN1YWwobm9kZTogTWFwTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihub2RlLngsIG5vZGUueSkuc2V0RGVwdGgoMTIpO1xuXG4gICAgY29uc3QgcmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29udGFpbmVyLmFkZChyaW5nR2Z4KTtcblxuICAgIGNvbnN0IHRleEtleSA9XG4gICAgICBub2RlLmtpbmQgPT09ICdkaXN0cmljdCdcbiAgICAgICAgPyAnZGlzdHJpY3RfdXJiYW4nXG4gICAgICAgIDogbm9kZS5raW5kID09PSAnYWdyaSdcbiAgICAgICAgPyAnem9uZV9hZ3JpJ1xuICAgICAgICA6IG5vZGUua2luZCA9PT0gJ3Jlc2Vydm9pcidcbiAgICAgICAgPyAncmVzZXJ2b2lyJ1xuICAgICAgICA6ICdkZXNhbF9wbGFudCc7XG5cbiAgICBjb25zdCBzcHJpdGVTaXplID0gbm9kZS5raW5kID09PSAnZGlzdHJpY3QnID8gOTIgOiBub2RlLmtpbmQgPT09ICdyZXNlcnZvaXInID8gOTYgOiA4NjtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXhLZXkpO1xuICAgIHNwcml0ZS5zZXREaXNwbGF5U2l6ZShzcHJpdGVTaXplLCBzcHJpdGVTaXplKTtcbiAgICBjb250YWluZXIuYWRkKHNwcml0ZSk7XG5cbiAgICBsZXQgcmVjeWNsZUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCB1bmRlZmluZWQ7XG4gICAgaWYgKG5vZGUua2luZCA9PT0gJ2Rpc3RyaWN0Jykge1xuICAgICAgcmVjeWNsZUJhZGdlID0gdGhpcy5hZGQuaW1hZ2UoMzQsIC0yNiwgJ3JlY3ljbGluZ19wbGFudCcpO1xuICAgICAgcmVjeWNsZUJhZGdlLnNldERpc3BsYXlTaXplKDM4LCAyOCk7XG4gICAgICByZWN5Y2xlQmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb250YWluZXIuYWRkKHJlY3ljbGVCYWRnZSk7XG4gICAgfVxuXG4gICAgY29uc3QgbmFtZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb250YWluZXIuYWRkKG5hbWVCZyk7XG5cbiAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1Miwgbm9kZS5uYW1lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzEwMkEzRScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb250YWluZXIuYWRkKG5hbWVUZXh0KTtcblxuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5tYXgoODIsIG5hbWVUZXh0LndpZHRoICsgMTYpO1xuICAgIG5hbWVCZy5maWxsU3R5bGUoMHhmYmY2ZWMsIDAuOTIpO1xuICAgIG5hbWVCZy5saW5lU3R5bGUoMS41LCAweDBiM2M1ZCwgMC44NSk7XG4gICAgbmFtZUJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgKiAwLjUsIDQxLCBwaWxsVywgMjIsIDUpO1xuICAgIG5hbWVCZy5zdHJva2VSb3VuZGVkUmVjdCgtcGlsbFcgKiAwLjUsIDQxLCBwaWxsVywgMjIsIDUpO1xuXG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC01MiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBCM0M1RCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnRhaW5lci5hZGQoYmFkZ2VUZXh0KTtcblxuICAgIC8vIEludGVyYWN0aXZlIGhpdCBhcmVhXG4gICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxMDgsIDEwOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdCh7IGtpbmQ6ICdub2RlJywgaWQ6IG5vZGUuaWQgfSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLmFkZChoaXRab25lKTtcblxuICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGUuaWQsIHtcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIHJlY3ljbGVCYWRnZSxcbiAgICAgIHJpbmdHZngsXG4gICAgICBuYW1lQmcsXG4gICAgICBuYW1lVGV4dCxcbiAgICAgIGJhZGdlVGV4dCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlDYW1lcmFMYXlvdXQodmlld1c6IG51bWJlciwgdmlld0g6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtIHx8IHZpZXdXIDw9IDAgfHwgdmlld0ggPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gRml0IHRoZSBsb2dpY2FsIDEyODB4NzIwIHdhdGVyc2hlZCBjbGVhbmx5IHNvIGFsbCBub2RlcyBzdGF5IHZpc2libGUgYXJvdW5kIEhVRCBtYXJnaW5zXG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHZpZXdXIC8gV09STERfV0lEVEgsIHZpZXdIIC8gV09STERfSEVJR0hUKTtcbiAgICBjYW0uc2V0Wm9vbShNYXRoLm1heCgwLjQ1LCB6b29tKSk7XG4gICAgLy8gU2hpZnQgY2FtZXJhIHNsaWdodGx5IGxlZnQgc28gdGhlIHdhdGVyc2hlZCBjZW50ZXJzIG5pY2VseSBiZXR3ZWVuIGxlZnQgQXF1aWZlciBHYXVnZSBhbmQgcmlnaHQgc2lkZVxuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XSURUSCAqIDAuNSAtIDI0LCBXT1JMRF9IRUlHSFQgKiAwLjUgKyA4KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/ICh0aGlzLnNpbS5zcGVlZCA9PT0gMCA/IDAuMTUgOiB0aGlzLnNpbS5zcGVlZCkgOiAwLjQ1O1xuICAgIHRoaXMuZmxvd1BoYXNlID0gKHRoaXMuZmxvd1BoYXNlICsgZHQgKiAwLjQyICogc3BlZWRNdWx0KSAlIDE7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmRyYXdQaXBlcyhzbmFwKTtcbiAgICB0aGlzLnVwZGF0ZU5vZGVzKHNuYXApO1xuICAgIHRoaXMuZHJhd1dlYXRoZXJPdmVybGF5KHNuYXAsIF90aW1lICogMC4wMDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlwZXMoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnBpcGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZsb3dHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IG5vZGVNYXAgPSBuZXcgTWFwKHNuYXAubm9kZXMubWFwKChuKSA9PiBbbi5pZCwgbl0pKTtcbiAgICBjb25zdCBzZWxQaXBlSWQgPSBzbmFwLnNlbGVjdGlvbj8ua2luZCA9PT0gJ3BpcGUnID8gc25hcC5zZWxlY3Rpb24uaWQgOiBudWxsO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHNuYXAucGlwZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBub2RlTWFwLmdldChwLmZyb20pO1xuICAgICAgY29uc3QgYiA9IG5vZGVNYXAuZ2V0KHAudG8pO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHAuaWQgPT09IHNlbFBpcGVJZDtcbiAgICAgIGNvbnN0IGlzTGVha3kgPSBwLmhlYWx0aCA8IDcyO1xuICAgICAgY29uc3QgaXNDcml0aWNhbCA9IHAuaGVhbHRoIDwgNDI7XG5cbiAgICAgIC8vIE91dGVyIHBpcGUgY2FzaW5nXG4gICAgICB0aGlzLnBpcGVHZngubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAxMiA6IDksIGlzU2VsZWN0ZWQgPyAweDVlZTFmMCA6IDB4MGIzYzVkLCBpc1NlbGVjdGVkID8gMC45NSA6IDAuNzgpO1xuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVCZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSk7XG5cbiAgICAgIC8vIElubmVyIHBpcGUgY29yZSBjb2xvclxuICAgICAgY29uc3QgY29yZUNvbG9yID1cbiAgICAgICAgcC5yZXBhaXJpbmdUaW1lciA+IDBcbiAgICAgICAgICA/IDB4MTlhMjc2XG4gICAgICAgICAgOiBpc0NyaXRpY2FsXG4gICAgICAgICAgPyAweGM5MzAyY1xuICAgICAgICAgIDogaXNMZWFreVxuICAgICAgICAgID8gMHhkOTc3MDZcbiAgICAgICAgICA6IDB4MWU5NGNmO1xuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSg1LCBjb3JlQ29sb3IsIDAuOTUpO1xuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVCZXR3ZWVuKGEueCwgYS55LCBiLngsIGIueSk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHdhdGVyIGZsb3cgcHVsc2VzIGFsb25nIHRoZSBwaXBlXG4gICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcihkaXN0IC8gNTIpKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gKGkgLyBjb3VudCArIHRoaXMuZmxvd1BoYXNlKSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gYS54ICsgZHggKiB0O1xuICAgICAgICBjb25zdCBweSA9IGEueSArIGR5ICogdDtcbiAgICAgICAgdGhpcy5mbG93R2Z4LmZpbGxTdHlsZShpc0NyaXRpY2FsID8gMHhmZmQwY2MgOiAweDljZjNmZiwgMC45NSk7XG4gICAgICAgIHRoaXMuZmxvd0dmeC5maWxsQ2lyY2xlKHB4LCBweSwgaXNTZWxlY3RlZCA/IDMuOCA6IDIuOCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1pZHBvaW50IGxlYWsgc3ByYXkgaW5kaWNhdG9yIG9yIHJlcGFpciBiYWRnZVxuICAgICAgY29uc3QgbXggPSAoYS54ICsgYi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgICBpZiAocC5yZXBhaXJpbmdUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5mbG93R2Z4LmZpbGxTdHlsZSgweDEzOGE2MywgMC45NSk7XG4gICAgICAgIHRoaXMuZmxvd0dmeC5maWxsQ2lyY2xlKG14LCBteSwgOSk7XG4gICAgICAgIHRoaXMuZmxvd0dmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgICB0aGlzLmZsb3dHZnguc3Ryb2tlQ2lyY2xlKG14LCBteSwgOSk7XG4gICAgICB9IGVsc2UgaWYgKGlzTGVha3kpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSA3ICsgTWF0aC5zaW4odGhpcy5mbG93UGhhc2UgKiBNYXRoLlBJICogNikgKiAzLjU7XG4gICAgICAgIHRoaXMuZmxvd0dmeC5saW5lU3R5bGUoMi4yLCBpc0NyaXRpY2FsID8gMHhjOTMwMmMgOiAweGQ5NzcwNiwgMC45KTtcbiAgICAgICAgdGhpcy5mbG93R2Z4LnN0cm9rZUNpcmNsZShteCwgbXksIHB1bHNlKTtcbiAgICAgICAgdGhpcy5mbG93R2Z4LmZpbGxTdHlsZShpc0NyaXRpY2FsID8gMHhjOTMwMmMgOiAweGQ5NzcwNiwgMC45Mik7XG4gICAgICAgIHRoaXMuZmxvd0dmeC5maWxsQ2lyY2xlKG14LCBteSwgNC41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU5vZGVzKHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3Qgc2VsTm9kZUlkID0gc25hcC5zZWxlY3Rpb24/LmtpbmQgPT09ICdub2RlJyA/IHNuYXAuc2VsZWN0aW9uLmlkIDogbnVsbDtcblxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiBzbmFwLm5vZGVzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldChub2RlLmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcblxuICAgICAgdmlzLnJpbmdHZnguY2xlYXIoKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBub2RlLmlkID09PSBzZWxOb2RlSWQ7XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHZpcy5yaW5nR2Z4LmxpbmVTdHlsZSg0LCAweDVlZTFmMCwgMC45NSk7XG4gICAgICAgIHZpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCA1Nik7XG4gICAgICAgIHZpcy5yaW5nR2Z4LmxpbmVTdHlsZSgyLCAweDBiM2M1ZCwgMC45KTtcbiAgICAgICAgdmlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIDYwKTtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUua2luZCA9PT0gJ2Rpc3RyaWN0Jykge1xuICAgICAgICBpZiAodmlzLnJlY3ljbGVCYWRnZSkge1xuICAgICAgICAgIHZpcy5yZWN5Y2xlQmFkZ2Uuc2V0VmlzaWJsZShub2RlLmdyYXl3YXRlckxldmVsID4gMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTdXBwbHkgcHJvZ3Jlc3MgcmluZyBhcm91bmQgZGlzdHJpY3RcbiAgICAgICAgY29uc3QgcmluZ0NvbG9yID0gbm9kZS5wYW5pY2tlZFxuICAgICAgICAgID8gMHhjOTMwMmNcbiAgICAgICAgICA6IG5vZGUuc3VwcGx5UmF0aW8gPCAwLjU1XG4gICAgICAgICAgPyAweGQ5NzcwNlxuICAgICAgICAgIDogMHgyNGE5ZTE7XG4gICAgICAgIHZpcy5yaW5nR2Z4LmxpbmVTdHlsZSg1LCAweDBiM2M1ZCwgMC4yNSk7XG4gICAgICAgIHZpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCA0OSk7XG4gICAgICAgIHZpcy5yaW5nR2Z4LmxpbmVTdHlsZSg1LCByaW5nQ29sb3IsIDAuOTUpO1xuICAgICAgICB2aXMucmluZ0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdmlzLnJpbmdHZnguYXJjKFxuICAgICAgICAgIDAsXG4gICAgICAgICAgMCxcbiAgICAgICAgICA0OSxcbiAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBNYXRoLm1heCgwLjA1LCBub2RlLnN1cHBseVJhdGlvKSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgICB2aXMucmluZ0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgaWYgKG5vZGUucGFuaWNrZWQpIHtcbiAgICAgICAgICB2aXMuYmFkZ2VUZXh0LnNldFRleHQoJ0RBWSBaRVJPIScpO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjQzkzMDJDJywgY29sb3I6ICcjRkZGRkZGJyB9KTtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldFRpbnQoMHhkOGE4YTApO1xuICAgICAgICB9IGVsc2UgaWYgKG5vZGUucGlwZUhlYWx0aCA8IDYyKSB7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRUZXh0KGBMRUFLICR7TWF0aC5yb3VuZChub2RlLnBpcGVIZWFsdGgpfSVgKTtcbiAgICAgICAgICB2aXMuYmFkZ2VUZXh0LnNldFN0eWxlKHsgYmFja2dyb3VuZENvbG9yOiAnI0Q5NzcwNicsIGNvbG9yOiAnI0ZGRkZGRicgfSk7XG4gICAgICAgICAgdmlzLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBndyA9IG5vZGUuZ3JheXdhdGVyTGV2ZWwgPiAwID8gYCBcdTAwQjcgR1cke25vZGUuZ3JheXdhdGVyTGV2ZWx9YCA6ICcnO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKG5vZGUuc3VwcGx5UmF0aW8gKiAxMDApfSUke2d3fWApO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjMEIzQzVEJywgY29sb3I6ICcjRUFGN0ZEJyB9KTtcbiAgICAgICAgICB2aXMuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2FncmknKSB7XG4gICAgICAgIGlmICghbm9kZS5hdWRpdGVkKSB7XG4gICAgICAgICAgdmlzLnJpbmdHZngubGluZVN0eWxlKDMsIDB4ZDk3NzA2LCAwLjg1KTtcbiAgICAgICAgICB2aXMucmluZ0dmeC5zdHJva2VDaXJjbGUoMCwgMCwgNDgpO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0VGV4dCgnPyBBVURJVCcpO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjRDk3NzA2JywgY29sb3I6ICcjRkZGRkZGJyB9KTtcbiAgICAgICAgfSBlbHNlIGlmICghbm9kZS5lZmZpY2llbnQpIHtcbiAgICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoMywgMHhjOTMwMmMsIDAuODUpO1xuICAgICAgICAgIHZpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCA0OCk7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRUZXh0KGAtJHtub2RlLmhpZGRlblZpcnR1YWxXYXRlcn0gTUwvZGApO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjQzkzMDJDJywgY29sb3I6ICcjRkZGRkZGJyB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoMywgMHgxMzhhNjMsIDAuOSk7XG4gICAgICAgICAgdmlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIDQ4KTtcbiAgICAgICAgICB2aXMuYmFkZ2VUZXh0LnNldFRleHQoYEVDTyAtJHtub2RlLmVmZmljaWVudFdhdGVyfSBNTGApO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjMTM4QTYzJywgY29sb3I6ICcjRkZGRkZGJyB9KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChub2RlLmtpbmQgPT09ICdyZXNlcnZvaXInKSB7XG4gICAgICAgIHZpcy5yaW5nR2Z4LmxpbmVTdHlsZSg0LCAweDI0YTllMSwgMC44KTtcbiAgICAgICAgdmlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIDUwKTtcbiAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRUZXh0KGBSRVMgJHtzbmFwLnJlc2Vydm9pclBjdH0lYCk7XG4gICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoe1xuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogc25hcC5yZXNlcnZvaXJQY3QgPCAzMCA/ICcjRDk3NzA2JyA6ICcjMEIzQzVEJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAnZGVzYWwnKSB7XG4gICAgICAgIGlmIChub2RlLmRlc2FsTGV2ZWwgPT09IDApIHtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldEFscGhhKDAuNTUpO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0VGV4dCgnQlVJTEQgU0lURScpO1xuICAgICAgICAgIHZpcy5iYWRnZVRleHQuc2V0U3R5bGUoeyBiYWNrZ3JvdW5kQ29sb3I6ICcjNEE2Mzc1JywgY29sb3I6ICcjRkZGRkZGJyB9KTtcbiAgICAgICAgfSBlbHNlIGlmIChub2RlLmRlc2FsQWN0aXZlKSB7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoNCwgMHg1ZWUxZjAsIDAuOTUpO1xuICAgICAgICAgIHZpcy5yaW5nR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCA0OCk7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRUZXh0KGArJHtub2RlLmRlc2FsTGV2ZWwgKiBub2RlLmRlc2FsT3V0cHV0UGVyTGV2ZWx9IE1MIE9OYCk7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRTdHlsZSh7IGJhY2tncm91bmRDb2xvcjogJyMxMzhBNjMnLCBjb2xvcjogJyNGRkZGRkYnIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0QWxwaGEoMC44OCk7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRUZXh0KGBMVi4ke25vZGUuZGVzYWxMZXZlbH0gT0ZGYCk7XG4gICAgICAgICAgdmlzLmJhZGdlVGV4dC5zZXRTdHlsZSh7IGJhY2tncm91bmRDb2xvcjogJyM0QTYzNzUnLCBjb2xvcjogJyNGRkZGRkYnIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VhdGhlck92ZXJsYXkoc25hcDogU2ltU25hcHNob3QsIHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2VhdGhlckdmeC5jbGVhcigpO1xuICAgIGlmIChzbmFwLndlYXRoZXIgPT09ICdoZWF0d2F2ZScpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4wOCArIE1hdGguc2luKHQgKiAzLjUpICogMC4wMztcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHhlODVkMDQsIGFscGhhKTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsUmVjdCgtMjAwLCAtMTAwLCBXT1JMRF9XSURUSCArIDQwMCwgV09STERfSEVJR0hUICsgMjAwKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAud2VhdGhlciA9PT0gJ2RyeScpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHhkOTc3MDYsIDAuMDUpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxSZWN0KC0yMDAsIC0xMDAsIFdPUkxEX1dJRFRIICsgNDAwLCBXT1JMRF9IRUlHSFQgKyAyMDApO1xuICAgIH0gZWxzZSBpZiAoc25hcC53ZWF0aGVyID09PSAncmFpbicpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lU3R5bGUoMS41LCAweDVlZTFmMCwgMC4zNSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSAoKGkgKiA5NyArIHQgKiAyNDApICUgKFdPUkxEX1dJRFRIICsgMTIwKSkgLSA2MDtcbiAgICAgICAgY29uc3QgcnkgPSAoKGkgKiA2MSArIHQgKiA0MjApICUgKFdPUkxEX0hFSUdIVCArIDEyMCkpIC0gNjA7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lQmV0d2VlbihyeCwgcnksIHJ4IC0gOCwgcnkgKyAxOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdFBpcGUod3g6IG51bWJlciwgd3k6IG51bWJlciwgbWF4RGlzdDogbnVtYmVyKTogUGlwZUVkZ2UgfCBudWxsIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBub2RlTWFwID0gbmV3IE1hcChzbmFwLm5vZGVzLm1hcCgobikgPT4gW24uaWQsIG5dKSk7XG4gICAgbGV0IGJlc3Q6IFBpcGVFZGdlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gbWF4RGlzdDtcblxuICAgIGZvciAoY29uc3QgcCBvZiBzbmFwLnBpcGVzKSB7XG4gICAgICBjb25zdCBhID0gbm9kZU1hcC5nZXQocC5mcm9tKTtcbiAgICAgIGNvbnN0IGIgPSBub2RlTWFwLmdldChwLnRvKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICBjb25zdCBkID0gcG9pbnRUb1NlZ21lbnREaXN0KHd4LCB3eSwgYS54LCBhLnksIGIueCwgYi55KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gcDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUb2FzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiBjb2xvcixcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0MCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGJsLFxuICAgICAgeTogeSAtIDM2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTM1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxibC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcG9pbnRUb1NlZ21lbnREaXN0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIHgxOiBudW1iZXIsIHkxOiBudW1iZXIsIHgyOiBudW1iZXIsIHkyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBkeCA9IHgyIC0geDE7XG4gIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgY29uc3QgbGVuU3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgaWYgKGxlblNxID09PSAwKSByZXR1cm4gTWF0aC5oeXBvdChweCAtIHgxLCBweSAtIHkxKTtcbiAgbGV0IHQgPSAoKHB4IC0geDEpICogZHggKyAocHkgLSB5MSkgKiBkeSkgLyBsZW5TcTtcbiAgdCA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDAuODgsIHQpKTsgLy8ga2VlcCBlbmRwb2ludHMgcmVzZXJ2ZWQgZm9yIG5vZGUgY2xpY2tzXG4gIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKHgxICsgdCAqIGR4KSwgcHkgLSAoeTEgKyB0ICogZHkpKTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IE1hcE5vZGUsIFBpcGVFZGdlLCBXZWF0aGVyVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcblxuZXhwb3J0IGNvbnN0IFRBUkdFVF9EQVlTID0gMTIwO1xuZXhwb3J0IGNvbnN0IFNFQ09ORFNfUEVSX0RBWSA9IDIuNjtcblxuZXhwb3J0IGNvbnN0IFNUQVJUSU5HX0JVREdFVCA9IDg1MDtcbmV4cG9ydCBjb25zdCBTVEFSVElOR19BUVVJRkVSID0gNzIwO1xuZXhwb3J0IGNvbnN0IEFRVUlGRVJfTUFYID0gMTAwMDtcbmV4cG9ydCBjb25zdCBTVEFSVElOR19SRVNFUlZPSVIgPSAzOTA7XG5leHBvcnQgY29uc3QgUkVTRVJWT0lSX01BWCA9IDUwMDtcbmV4cG9ydCBjb25zdCBTVEFSVElOR19FTkVSR1lfQ0FQID0gNjA7IC8vIGtXXG5cbmV4cG9ydCBjb25zdCBHUkFZV0FURVJfUkVDTEFJTSA9IFswLCAwLjIyLCAwLjQwLCAwLjU1XTtcbmV4cG9ydCBjb25zdCBHUkFZV0FURVJfQ09TVFMgPSBbMCwgMjIwLCAzMjAsIDQ0MF07XG5cbmV4cG9ydCBjb25zdCBERVNBTF9CVUlMRF9DT1NUUyA9IFswLCAyNjAsIDM2MF07XG5leHBvcnQgY29uc3QgU09MQVJfRVhQQU5EX0NPU1QgPSAyNDA7XG5leHBvcnQgY29uc3QgU09MQVJfRVhQQU5EX0tXID0gMzA7XG5cbmV4cG9ydCBjb25zdCBBVURJVF9DT1NUID0gMTIwO1xuZXhwb3J0IGNvbnN0IFNXSVRDSF9DUk9QX0NPU1QgPSAxNjA7XG5leHBvcnQgY29uc3QgUElQRV9SRVBBSVJfQ09TVCA9IDY1O1xuZXhwb3J0IGNvbnN0IERJU1RSSUNUX1JFUEFJUl9DT1NUID0gOTA7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2VhdGhlclBhcmFtcyB7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGRlbWFuZE11bHQ6IG51bWJlcjtcbiAgZXZhcFJhdGU6IG51bWJlcjsgLy8gTUwvZGF5XG4gIHJlY2hhcmdlUmF0ZTogbnVtYmVyOyAvLyBNTC9kYXlcbiAgcGlwZVdlYXJNdWx0OiBudW1iZXI7XG4gIHNvbGFyTXVsdDogbnVtYmVyO1xuICByZXNlcnZvaXJJbmZsb3c6IG51bWJlcjsgLy8gTUwvZGF5XG4gIGJhbm5lckNsYXNzOiAnZ29vZCcgfCAnd2FybicgfCAnZGFuZ2VyJyB8ICcnO1xuICBzdW1tYXJ5OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBXRUFUSEVSX0NPTkZJRzogUmVjb3JkPFdlYXRoZXJUeXBlLCBXZWF0aGVyUGFyYW1zPiA9IHtcbiAgbm9ybWFsOiB7XG4gICAgbGFiZWw6ICdOT1JNQUwnLFxuICAgIGRlbWFuZE11bHQ6IDEuMCxcbiAgICBldmFwUmF0ZTogNSxcbiAgICByZWNoYXJnZVJhdGU6IDE1LFxuICAgIHBpcGVXZWFyTXVsdDogMS4wLFxuICAgIHNvbGFyTXVsdDogMS4wLFxuICAgIHJlc2Vydm9pckluZmxvdzogMTIsXG4gICAgYmFubmVyQ2xhc3M6ICcnLFxuICAgIHN1bW1hcnk6ICdTZWFzb25hbCB3YXRlcnNoZWQgZmxvdyBpcyBzdGVhZHkuJyxcbiAgfSxcbiAgcmFpbjoge1xuICAgIGxhYmVsOiAnU0VBU09OQUwgUkFJTicsXG4gICAgZGVtYW5kTXVsdDogMC44NSxcbiAgICBldmFwUmF0ZTogMixcbiAgICByZWNoYXJnZVJhdGU6IDI2LFxuICAgIHBpcGVXZWFyTXVsdDogMC43LFxuICAgIHNvbGFyTXVsdDogMC43NSxcbiAgICByZXNlcnZvaXJJbmZsb3c6IDI4LFxuICAgIGJhbm5lckNsYXNzOiAnZ29vZCcsXG4gICAgc3VtbWFyeTogJ1JhaW5mYWxsIHJlZmlsbHMgdGhlIHJlc2Vydm9pciBhbmQgcmVjaGFyZ2VzIHRoZSBhcXVpZmVyLiBTb2xhciBvdXRwdXQgLTI1JS4nLFxuICB9LFxuICBkcnk6IHtcbiAgICBsYWJlbDogJ0RSWSBTUEVMTCcsXG4gICAgZGVtYW5kTXVsdDogMS4yMixcbiAgICBldmFwUmF0ZTogMTIsXG4gICAgcmVjaGFyZ2VSYXRlOiA1LFxuICAgIHBpcGVXZWFyTXVsdDogMS41LFxuICAgIHNvbGFyTXVsdDogMS4xNSxcbiAgICByZXNlcnZvaXJJbmZsb3c6IDMsXG4gICAgYmFubmVyQ2xhc3M6ICd3YXJuJyxcbiAgICBzdW1tYXJ5OiAnQXF1aWZlciByZWNoYXJnZSBkcm9wcyBzaGFycGx5LCBkZW1hbmQgcmlzZXMgKzIyJSwgcmVzZXJ2b2lyIGV2YXBvcmF0aW9uIGRvdWJsZXMuJyxcbiAgfSxcbiAgaGVhdHdhdmU6IHtcbiAgICBsYWJlbDogJ0hFQVRXQVZFJyxcbiAgICBkZW1hbmRNdWx0OiAxLjQ1LFxuICAgIGV2YXBSYXRlOiAyMixcbiAgICByZWNoYXJnZVJhdGU6IDIsXG4gICAgcGlwZVdlYXJNdWx0OiAyLjYsXG4gICAgc29sYXJNdWx0OiAxLjEsXG4gICAgcmVzZXJ2b2lySW5mbG93OiAwLFxuICAgIGJhbm5lckNsYXNzOiAnZGFuZ2VyJyxcbiAgICBzdW1tYXJ5OiAnRXh0cmVtZSB0aGVybWFsIHN0cmVzcyEgRGVtYW5kICs0NSUsIHJhcGlkIGV2YXBvcmF0aW9uLCBvbGQgbWFpbnMgY3JhY2tpbmcgZmFzdCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxOb2RlcygpOiBNYXBOb2RlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAncmVzX25vcnRoJyxcbiAgICAgIG5hbWU6ICdIaWdobGFuZCBSZXNlcnZvaXInLFxuICAgICAga2luZDogJ3Jlc2Vydm9pcicsXG4gICAgICB4OiA3MjUsXG4gICAgICB5OiAxOTUsXG4gICAgICBwb3B1bGF0aW9uOiAwLFxuICAgICAgbWF4UG9wdWxhdGlvbjogMCxcbiAgICAgIGJhc2VEZW1hbmQ6IDAsXG4gICAgICBzdXBwbHlSYXRpbzogMSxcbiAgICAgIHBpcGVIZWFsdGg6IDEwMCxcbiAgICAgIGdyYXl3YXRlckxldmVsOiAwLFxuICAgICAgZHJ5RGF5czogMCxcbiAgICAgIHBhbmlja2VkOiBmYWxzZSxcbiAgICAgIHRheFBlclBvcDogMCxcbiAgICAgIGF1ZGl0ZWQ6IHRydWUsXG4gICAgICBlZmZpY2llbnQ6IHRydWUsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDAsXG4gICAgICBlZmZpY2llbnRXYXRlcjogMCxcbiAgICAgIGV4cG9ydFJldmVudWU6IDAsXG4gICAgICBlZmZpY2llbnRSZXZlbnVlOiAwLFxuICAgICAgY3JvcExhYmVsOiAnJyxcbiAgICAgIGVmZmljaWVudExhYmVsOiAnJyxcbiAgICAgIGRlc2FsTGV2ZWw6IDAsXG4gICAgICBkZXNhbEFjdGl2ZTogZmFsc2UsXG4gICAgICBkZXNhbE91dHB1dFBlckxldmVsOiAwLFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnZGlzdF9tZXNhJyxcbiAgICAgIG5hbWU6ICdNZXNhIEhlaWdodHMnLFxuICAgICAga2luZDogJ2Rpc3RyaWN0JyxcbiAgICAgIHg6IDQ3NSxcbiAgICAgIHk6IDIwNSxcbiAgICAgIHBvcHVsYXRpb246IDQsXG4gICAgICBtYXhQb3B1bGF0aW9uOiA0LFxuICAgICAgYmFzZURlbWFuZDogMTAsXG4gICAgICBzdXBwbHlSYXRpbzogMSxcbiAgICAgIHBpcGVIZWFsdGg6IDg2LFxuICAgICAgZ3JheXdhdGVyTGV2ZWw6IDAsXG4gICAgICBkcnlEYXlzOiAwLFxuICAgICAgcGFuaWNrZWQ6IGZhbHNlLFxuICAgICAgdGF4UGVyUG9wOiAxNCxcbiAgICAgIGF1ZGl0ZWQ6IHRydWUsXG4gICAgICBlZmZpY2llbnQ6IGZhbHNlLFxuICAgICAgaGlkZGVuVmlydHVhbFdhdGVyOiAwLFxuICAgICAgZWZmaWNpZW50V2F0ZXI6IDAsXG4gICAgICBleHBvcnRSZXZlbnVlOiAwLFxuICAgICAgZWZmaWNpZW50UmV2ZW51ZTogMCxcbiAgICAgIGNyb3BMYWJlbDogJycsXG4gICAgICBlZmZpY2llbnRMYWJlbDogJycsXG4gICAgICBkZXNhbExldmVsOiAwLFxuICAgICAgZGVzYWxBY3RpdmU6IGZhbHNlLFxuICAgICAgZGVzYWxPdXRwdXRQZXJMZXZlbDogMCxcbiAgICAgIGRlc2FsRW5lcmd5UGVyTGV2ZWw6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Rpc3RfaGFyYm9yJyxcbiAgICAgIG5hbWU6ICdIYXJib3IgV2FyZCcsXG4gICAgICBraW5kOiAnZGlzdHJpY3QnLFxuICAgICAgeDogNDMwLFxuICAgICAgeTogNDEwLFxuICAgICAgcG9wdWxhdGlvbjogNCxcbiAgICAgIG1heFBvcHVsYXRpb246IDQsXG4gICAgICBiYXNlRGVtYW5kOiAxMSxcbiAgICAgIHN1cHBseVJhdGlvOiAxLFxuICAgICAgcGlwZUhlYWx0aDogODIsXG4gICAgICBncmF5d2F0ZXJMZXZlbDogMCxcbiAgICAgIGRyeURheXM6IDAsXG4gICAgICBwYW5pY2tlZDogZmFsc2UsXG4gICAgICB0YXhQZXJQb3A6IDE1LFxuICAgICAgYXVkaXRlZDogdHJ1ZSxcbiAgICAgIGVmZmljaWVudDogZmFsc2UsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDAsXG4gICAgICBlZmZpY2llbnRXYXRlcjogMCxcbiAgICAgIGV4cG9ydFJldmVudWU6IDAsXG4gICAgICBlZmZpY2llbnRSZXZlbnVlOiAwLFxuICAgICAgY3JvcExhYmVsOiAnJyxcbiAgICAgIGVmZmljaWVudExhYmVsOiAnJyxcbiAgICAgIGRlc2FsTGV2ZWw6IDAsXG4gICAgICBkZXNhbEFjdGl2ZTogZmFsc2UsXG4gICAgICBkZXNhbE91dHB1dFBlckxldmVsOiAwLFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnZGlzdF9jZW50cmFsJyxcbiAgICAgIG5hbWU6ICdPbGQgUXVhcnRlcicsXG4gICAgICBraW5kOiAnZGlzdHJpY3QnLFxuICAgICAgeDogNjg1LFxuICAgICAgeTogMzgwLFxuICAgICAgcG9wdWxhdGlvbjogNSxcbiAgICAgIG1heFBvcHVsYXRpb246IDUsXG4gICAgICBiYXNlRGVtYW5kOiAxMyxcbiAgICAgIHN1cHBseVJhdGlvOiAxLFxuICAgICAgcGlwZUhlYWx0aDogNzYsXG4gICAgICBncmF5d2F0ZXJMZXZlbDogMCxcbiAgICAgIGRyeURheXM6IDAsXG4gICAgICBwYW5pY2tlZDogZmFsc2UsXG4gICAgICB0YXhQZXJQb3A6IDE2LFxuICAgICAgYXVkaXRlZDogdHJ1ZSxcbiAgICAgIGVmZmljaWVudDogZmFsc2UsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDAsXG4gICAgICBlZmZpY2llbnRXYXRlcjogMCxcbiAgICAgIGV4cG9ydFJldmVudWU6IDAsXG4gICAgICBlZmZpY2llbnRSZXZlbnVlOiAwLFxuICAgICAgY3JvcExhYmVsOiAnJyxcbiAgICAgIGVmZmljaWVudExhYmVsOiAnJyxcbiAgICAgIGRlc2FsTGV2ZWw6IDAsXG4gICAgICBkZXNhbEFjdGl2ZTogZmFsc2UsXG4gICAgICBkZXNhbE91dHB1dFBlckxldmVsOiAwLFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnZGlzdF9lYXN0JyxcbiAgICAgIG5hbWU6ICdTdW5iZWx0IFBsYXphJyxcbiAgICAgIGtpbmQ6ICdkaXN0cmljdCcsXG4gICAgICB4OiA5NDUsXG4gICAgICB5OiAzNjUsXG4gICAgICBwb3B1bGF0aW9uOiAzLFxuICAgICAgbWF4UG9wdWxhdGlvbjogMyxcbiAgICAgIGJhc2VEZW1hbmQ6IDksXG4gICAgICBzdXBwbHlSYXRpbzogMSxcbiAgICAgIHBpcGVIZWFsdGg6IDg0LFxuICAgICAgZ3JheXdhdGVyTGV2ZWw6IDAsXG4gICAgICBkcnlEYXlzOiAwLFxuICAgICAgcGFuaWNrZWQ6IGZhbHNlLFxuICAgICAgdGF4UGVyUG9wOiAxNSxcbiAgICAgIGF1ZGl0ZWQ6IHRydWUsXG4gICAgICBlZmZpY2llbnQ6IGZhbHNlLFxuICAgICAgaGlkZGVuVmlydHVhbFdhdGVyOiAwLFxuICAgICAgZWZmaWNpZW50V2F0ZXI6IDAsXG4gICAgICBleHBvcnRSZXZlbnVlOiAwLFxuICAgICAgZWZmaWNpZW50UmV2ZW51ZTogMCxcbiAgICAgIGNyb3BMYWJlbDogJycsXG4gICAgICBlZmZpY2llbnRMYWJlbDogJycsXG4gICAgICBkZXNhbExldmVsOiAwLFxuICAgICAgZGVzYWxBY3RpdmU6IGZhbHNlLFxuICAgICAgZGVzYWxPdXRwdXRQZXJMZXZlbDogMCxcbiAgICAgIGRlc2FsRW5lcmd5UGVyTGV2ZWw6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2FncmlfdmFsbGV5JyxcbiAgICAgIG5hbWU6ICdSaXZlciBWYWxsZXkgRmFybXMnLFxuICAgICAga2luZDogJ2FncmknLFxuICAgICAgeDogNzQ1LFxuICAgICAgeTogNTU1LFxuICAgICAgcG9wdWxhdGlvbjogMCxcbiAgICAgIG1heFBvcHVsYXRpb246IDAsXG4gICAgICBiYXNlRGVtYW5kOiAwLFxuICAgICAgc3VwcGx5UmF0aW86IDEsXG4gICAgICBwaXBlSGVhbHRoOiAxMDAsXG4gICAgICBncmF5d2F0ZXJMZXZlbDogMCxcbiAgICAgIGRyeURheXM6IDAsXG4gICAgICBwYW5pY2tlZDogZmFsc2UsXG4gICAgICB0YXhQZXJQb3A6IDAsXG4gICAgICBhdWRpdGVkOiBmYWxzZSxcbiAgICAgIGVmZmljaWVudDogZmFsc2UsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDI0LFxuICAgICAgZWZmaWNpZW50V2F0ZXI6IDcsXG4gICAgICBleHBvcnRSZXZlbnVlOiA0NCxcbiAgICAgIGVmZmljaWVudFJldmVudWU6IDMwLFxuICAgICAgY3JvcExhYmVsOiAnRmxvb2QtSXJyaWdhdGVkIEFsZmFsZmEnLFxuICAgICAgZWZmaWNpZW50TGFiZWw6ICdEcmlwLUlycmlnYXRlZCBNaWxsZXQnLFxuICAgICAgZGVzYWxMZXZlbDogMCxcbiAgICAgIGRlc2FsQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRlc2FsT3V0cHV0UGVyTGV2ZWw6IDAsXG4gICAgICBkZXNhbEVuZXJneVBlckxldmVsOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdhZ3JpX29yY2hhcmQnLFxuICAgICAgbmFtZTogJ1RlcnJhY2UgT3JjaGFyZHMnLFxuICAgICAga2luZDogJ2FncmknLFxuICAgICAgeDogOTcwLFxuICAgICAgeTogMTkwLFxuICAgICAgcG9wdWxhdGlvbjogMCxcbiAgICAgIG1heFBvcHVsYXRpb246IDAsXG4gICAgICBiYXNlRGVtYW5kOiAwLFxuICAgICAgc3VwcGx5UmF0aW86IDEsXG4gICAgICBwaXBlSGVhbHRoOiAxMDAsXG4gICAgICBncmF5d2F0ZXJMZXZlbDogMCxcbiAgICAgIGRyeURheXM6IDAsXG4gICAgICBwYW5pY2tlZDogZmFsc2UsXG4gICAgICB0YXhQZXJQb3A6IDAsXG4gICAgICBhdWRpdGVkOiBmYWxzZSxcbiAgICAgIGVmZmljaWVudDogZmFsc2UsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDIxLFxuICAgICAgZWZmaWNpZW50V2F0ZXI6IDYsXG4gICAgICBleHBvcnRSZXZlbnVlOiA0MCxcbiAgICAgIGVmZmljaWVudFJldmVudWU6IDI4LFxuICAgICAgY3JvcExhYmVsOiAnRXhwb3J0IE51dCBHcm92ZXMnLFxuICAgICAgZWZmaWNpZW50TGFiZWw6ICdBcmlkIE9saXZlICYgRmlnJyxcbiAgICAgIGRlc2FsTGV2ZWw6IDAsXG4gICAgICBkZXNhbEFjdGl2ZTogZmFsc2UsXG4gICAgICBkZXNhbE91dHB1dFBlckxldmVsOiAwLFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnYWdyaV90ZXh0aWxlJyxcbiAgICAgIG5hbWU6ICdNaWxsd29ya3MgRGVwb3QnLFxuICAgICAga2luZDogJ2FncmknLFxuICAgICAgeDogOTk1LFxuICAgICAgeTogNTQ1LFxuICAgICAgcG9wdWxhdGlvbjogMCxcbiAgICAgIG1heFBvcHVsYXRpb246IDAsXG4gICAgICBiYXNlRGVtYW5kOiAwLFxuICAgICAgc3VwcGx5UmF0aW86IDEsXG4gICAgICBwaXBlSGVhbHRoOiAxMDAsXG4gICAgICBncmF5d2F0ZXJMZXZlbDogMCxcbiAgICAgIGRyeURheXM6IDAsXG4gICAgICBwYW5pY2tlZDogZmFsc2UsXG4gICAgICB0YXhQZXJQb3A6IDAsXG4gICAgICBhdWRpdGVkOiBmYWxzZSxcbiAgICAgIGVmZmljaWVudDogZmFsc2UsXG4gICAgICBoaWRkZW5WaXJ0dWFsV2F0ZXI6IDE5LFxuICAgICAgZWZmaWNpZW50V2F0ZXI6IDYsXG4gICAgICBleHBvcnRSZXZlbnVlOiAzOCxcbiAgICAgIGVmZmljaWVudFJldmVudWU6IDI3LFxuICAgICAgY3JvcExhYmVsOiAnV2V0LUR5ZSBFeHBvcnQgVGV4dGlsZXMnLFxuICAgICAgZWZmaWNpZW50TGFiZWw6ICdEcnktV2VhdmUgR29vZHMnLFxuICAgICAgZGVzYWxMZXZlbDogMCxcbiAgICAgIGRlc2FsQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRlc2FsT3V0cHV0UGVyTGV2ZWw6IDAsXG4gICAgICBkZXNhbEVuZXJneVBlckxldmVsOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdkZXNhbF93ZXN0JyxcbiAgICAgIG5hbWU6ICdXZXN0IENhcGUgRGVzYWwnLFxuICAgICAga2luZDogJ2Rlc2FsJyxcbiAgICAgIHg6IDI4NSxcbiAgICAgIHk6IDI2NSxcbiAgICAgIHBvcHVsYXRpb246IDAsXG4gICAgICBtYXhQb3B1bGF0aW9uOiAwLFxuICAgICAgYmFzZURlbWFuZDogMCxcbiAgICAgIHN1cHBseVJhdGlvOiAxLFxuICAgICAgcGlwZUhlYWx0aDogMTAwLFxuICAgICAgZ3JheXdhdGVyTGV2ZWw6IDAsXG4gICAgICBkcnlEYXlzOiAwLFxuICAgICAgcGFuaWNrZWQ6IGZhbHNlLFxuICAgICAgdGF4UGVyUG9wOiAwLFxuICAgICAgYXVkaXRlZDogdHJ1ZSxcbiAgICAgIGVmZmljaWVudDogdHJ1ZSxcbiAgICAgIGhpZGRlblZpcnR1YWxXYXRlcjogMCxcbiAgICAgIGVmZmljaWVudFdhdGVyOiAwLFxuICAgICAgZXhwb3J0UmV2ZW51ZTogMCxcbiAgICAgIGVmZmljaWVudFJldmVudWU6IDAsXG4gICAgICBjcm9wTGFiZWw6ICcnLFxuICAgICAgZWZmaWNpZW50TGFiZWw6ICcnLFxuICAgICAgZGVzYWxMZXZlbDogMSxcbiAgICAgIGRlc2FsQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRlc2FsT3V0cHV0UGVyTGV2ZWw6IDE2LFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMzAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Rlc2FsX3NvdXRoJyxcbiAgICAgIG5hbWU6ICdTb3V0aCBCYXkgRGVzYWwnLFxuICAgICAga2luZDogJ2Rlc2FsJyxcbiAgICAgIHg6IDM3NSxcbiAgICAgIHk6IDU2NSxcbiAgICAgIHBvcHVsYXRpb246IDAsXG4gICAgICBtYXhQb3B1bGF0aW9uOiAwLFxuICAgICAgYmFzZURlbWFuZDogMCxcbiAgICAgIHN1cHBseVJhdGlvOiAxLFxuICAgICAgcGlwZUhlYWx0aDogMTAwLFxuICAgICAgZ3JheXdhdGVyTGV2ZWw6IDAsXG4gICAgICBkcnlEYXlzOiAwLFxuICAgICAgcGFuaWNrZWQ6IGZhbHNlLFxuICAgICAgdGF4UGVyUG9wOiAwLFxuICAgICAgYXVkaXRlZDogdHJ1ZSxcbiAgICAgIGVmZmljaWVudDogdHJ1ZSxcbiAgICAgIGhpZGRlblZpcnR1YWxXYXRlcjogMCxcbiAgICAgIGVmZmljaWVudFdhdGVyOiAwLFxuICAgICAgZXhwb3J0UmV2ZW51ZTogMCxcbiAgICAgIGVmZmljaWVudFJldmVudWU6IDAsXG4gICAgICBjcm9wTGFiZWw6ICcnLFxuICAgICAgZWZmaWNpZW50TGFiZWw6ICcnLFxuICAgICAgZGVzYWxMZXZlbDogMCxcbiAgICAgIGRlc2FsQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRlc2FsT3V0cHV0UGVyTGV2ZWw6IDE2LFxuICAgICAgZGVzYWxFbmVyZ3lQZXJMZXZlbDogMzAsXG4gICAgfSxcbiAgXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQaXBlcygpOiBQaXBlRWRnZVtdIHtcbiAgcmV0dXJuIFtcbiAgICB7IGlkOiAncF9yZXNfbWVzYScsIGZyb206ICdyZXNfbm9ydGgnLCB0bzogJ2Rpc3RfbWVzYScsIGhlYWx0aDogODgsIGZsb3dSYXRlOiAxMCwgbGVha1JhdGU6IDAsIHJlcGFpcmluZ1RpbWVyOiAwIH0sXG4gICAgeyBpZDogJ3BfcmVzX2NlbnRyYWwnLCBmcm9tOiAncmVzX25vcnRoJywgdG86ICdkaXN0X2NlbnRyYWwnLCBoZWFsdGg6IDgwLCBmbG93UmF0ZTogMTQsIGxlYWtSYXRlOiAwLCByZXBhaXJpbmdUaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdwX3Jlc19vcmNoYXJkJywgZnJvbTogJ3Jlc19ub3J0aCcsIHRvOiAnYWdyaV9vcmNoYXJkJywgaGVhbHRoOiA5MCwgZmxvd1JhdGU6IDgsIGxlYWtSYXRlOiAwLCByZXBhaXJpbmdUaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdwX2Rlc2Fsd19tZXNhJywgZnJvbTogJ2Rlc2FsX3dlc3QnLCB0bzogJ2Rpc3RfbWVzYScsIGhlYWx0aDogOTQsIGZsb3dSYXRlOiA2LCBsZWFrUmF0ZTogMCwgcmVwYWlyaW5nVGltZXI6IDAgfSxcbiAgICB7IGlkOiAncF9kZXNhbHdfaGFyYm9yJywgZnJvbTogJ2Rlc2FsX3dlc3QnLCB0bzogJ2Rpc3RfaGFyYm9yJywgaGVhbHRoOiA4NSwgZmxvd1JhdGU6IDksIGxlYWtSYXRlOiAwLCByZXBhaXJpbmdUaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdwX2Rlc2Fsc19oYXJib3InLCBmcm9tOiAnZGVzYWxfc291dGgnLCB0bzogJ2Rpc3RfaGFyYm9yJywgaGVhbHRoOiA5MiwgZmxvd1JhdGU6IDYsIGxlYWtSYXRlOiAwLCByZXBhaXJpbmdUaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdwX2hhcmJvcl9jZW50cmFsJywgZnJvbTogJ2Rpc3RfaGFyYm9yJywgdG86ICdkaXN0X2NlbnRyYWwnLCBoZWFsdGg6IDc0LCBmbG93UmF0ZTogMTAsIGxlYWtSYXRlOiAwLCByZXBhaXJpbmdUaW1lcjogMCB9LFxuICAgIHsgaWQ6ICdwX2NlbnRyYWxfZWFzdCcsIGZyb206ICdkaXN0X2NlbnRyYWwnLCB0bzogJ2Rpc3RfZWFzdCcsIGhlYWx0aDogNzksIGZsb3dSYXRlOiAxMSwgbGVha1JhdGU6IDAsIHJlcGFpcmluZ1RpbWVyOiAwIH0sXG4gICAgeyBpZDogJ3BfY2VudHJhbF92YWxsZXknLCBmcm9tOiAnZGlzdF9jZW50cmFsJywgdG86ICdhZ3JpX3ZhbGxleScsIGhlYWx0aDogODQsIGZsb3dSYXRlOiA5LCBsZWFrUmF0ZTogMCwgcmVwYWlyaW5nVGltZXI6IDAgfSxcbiAgICB7IGlkOiAncF9lYXN0X3RleHRpbGUnLCBmcm9tOiAnZGlzdF9lYXN0JywgdG86ICdhZ3JpX3RleHRpbGUnLCBoZWFsdGg6IDg2LCBmbG93UmF0ZTogOCwgbGVha1JhdGU6IDAsIHJlcGFpcmluZ1RpbWVyOiAwIH0sXG4gIF07XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFRVUlGRVJfTUFYLFxuICBBVURJVF9DT1NULFxuICBjcmVhdGVJbml0aWFsTm9kZXMsXG4gIGNyZWF0ZUluaXRpYWxQaXBlcyxcbiAgREVTQUxfQlVJTERfQ09TVFMsXG4gIERJU1RSSUNUX1JFUEFJUl9DT1NULFxuICBHUkFZV0FURVJfQ09TVFMsXG4gIEdSQVlXQVRFUl9SRUNMQUlNLFxuICBQSVBFX1JFUEFJUl9DT1NULFxuICBSRVNFUlZPSVJfTUFYLFxuICBTRUNPTkRTX1BFUl9EQVksXG4gIFNPTEFSX0VYUEFORF9DT1NULFxuICBTT0xBUl9FWFBBTkRfS1csXG4gIFNUQVJUSU5HX0FRVUlGRVIsXG4gIFNUQVJUSU5HX0JVREdFVCxcbiAgU1RBUlRJTkdfRU5FUkdZX0NBUCxcbiAgU1RBUlRJTkdfUkVTRVJWT0lSLFxuICBTV0lUQ0hfQ1JPUF9DT1NULFxuICBUQVJHRVRfREFZUyxcbiAgV0VBVEhFUl9DT05GSUcsXG59IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHtcbiAgTWFwTm9kZSxcbiAgUGlwZUVkZ2UsXG4gIFNjcmVlblN0YXRlLFxuICBTZWFzb25OYW1lLFxuICBTZWxlY3Rpb25SZWYsXG4gIFNpbVNuYXBzaG90LFxuICBTaW1TdGF0cyxcbiAgV2VhdGhlclR5cGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50cyB7XG4gIHN0YXRlOiAoc25hcDogU2ltU25hcHNob3QpID0+IHZvaWQ7XG4gIGFsZXJ0OiAocGF5bG9hZDogeyB0ZXh0OiBzdHJpbmc7IHRvbmU6ICdnb29kJyB8ICd3YXJuJyB8ICdkYW5nZXInIHwgJycgfSkgPT4gdm9pZDtcbiAgdG9hc3Q6IChwYXlsb2FkOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB0ZXh0OiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfSkgPT4gdm9pZDtcbiAgc2Z4OiAobmFtZTogJ2NsaWNrJyB8ICdyZXBhaXInIHwgJ3VwZ3JhZGUnIHwgJ2F1ZGl0JyB8ICdkZXNhbCcgfCAnYWxlcnQnIHwgJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJykgPT4gdm9pZDtcbn1cblxuY29uc3QgU0VBU09OUzogU2Vhc29uTmFtZVtdID0gWydTcHJpbmcnLCAnU3VtbWVyJywgJ0F1dHVtbicsICdXaW50ZXInXTtcblxuZXhwb3J0IGNsYXNzIFdhdGVyc2hlZFNpbSBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIGRheSA9IDE7XG4gIGRheUNsb2NrID0gMDtcbiAgZW5kbGVzcyA9IGZhbHNlO1xuICBzcGVlZDogMCB8IDEgfCAyID0gMTtcblxuICB3ZWF0aGVyOiBXZWF0aGVyVHlwZSA9ICdub3JtYWwnO1xuICB3ZWF0aGVyRGF5c0xlZnQgPSAxMDtcblxuICBidWRnZXQgPSBTVEFSVElOR19CVURHRVQ7XG4gIGVuZXJneUNhcGFjaXR5ID0gU1RBUlRJTkdfRU5FUkdZX0NBUDtcblxuICAvLyBBcXVpZmVyIHN0b3JlZCBpbiBzY2FsZWQgdW5pdHMgKDIyMDAgTUwgZWZmZWN0aXZlIGNhcGFjaXR5IHNvIDcyJSA9IDE1ODQgTUwpXG4gIGFxdWlmZXJNYXggPSBBUVVJRkVSX01BWCAqIDIuMjtcbiAgYXF1aWZlciA9IFNUQVJUSU5HX0FRVUlGRVIgKiAyLjI7XG5cbiAgcmVzZXJ2b2lyTWF4ID0gUkVTRVJWT0lSX01BWDtcbiAgcmVzZXJ2b2lyID0gU1RBUlRJTkdfUkVTRVJWT0lSO1xuXG4gIHJlY2hhcmdlUmF0ZSA9IDE1O1xuICBleHRyYWN0aW9uUmF0ZSA9IDA7XG4gIG5ldEFxdWlmZXJSYXRlID0gMDtcbiAgZXZhcG9yYXRpb25SYXRlID0gNTtcbiAgdG90YWxMZWFrTG9zcyA9IDA7XG5cbiAgbm9kZXM6IE1hcE5vZGVbXSA9IFtdO1xuICBwaXBlczogUGlwZUVkZ2VbXSA9IFtdO1xuICBzZWxlY3Rpb246IFNlbGVjdGlvblJlZiA9IG51bGw7XG4gIGxvc3NSZWFzb24gPSAnJztcblxuICBzdGF0czogU2ltU3RhdHMgPSB7XG4gICAgbGVha3NSZXBhaXJlZDogMCxcbiAgICBhdWRpdHNDb21wbGV0ZWQ6IDAsXG4gICAgdmlydHVhbFdhdGVyU2F2ZWRUb3RhbDogMCxcbiAgICBncmF5d2F0ZXJSZWNsYWltZWRUb3RhbDogMCxcbiAgICBkZXNhbFByb2R1Y2VkVG90YWw6IDAsXG4gICAgZGF5WmVyb0V2ZW50czogMCxcbiAgfTtcblxuICBwcml2YXRlIGFjdGl2ZVJlcGFpcldvcmtlcnMgPSAwO1xuICBwcml2YXRlIHdlYXRoZXJDeWNsZUlkeCA9IDA7XG4gIHByaXZhdGUgbG93QXF1aWZlcldhcm5lZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHJlc2V0KG5leHRTY3JlZW46IFNjcmVlblN0YXRlID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBuZXh0U2NyZWVuO1xuICAgIHRoaXMuZGF5ID0gMTtcbiAgICB0aGlzLmRheUNsb2NrID0gMDtcbiAgICB0aGlzLmVuZGxlc3MgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLndlYXRoZXIgPSAnbm9ybWFsJztcbiAgICB0aGlzLndlYXRoZXJEYXlzTGVmdCA9IDk7XG4gICAgdGhpcy53ZWF0aGVyQ3ljbGVJZHggPSAwO1xuICAgIHRoaXMubG93QXF1aWZlcldhcm5lZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgPSBTVEFSVElOR19CVURHRVQ7XG4gICAgdGhpcy5lbmVyZ3lDYXBhY2l0eSA9IFNUQVJUSU5HX0VORVJHWV9DQVA7XG4gICAgdGhpcy5hcXVpZmVyTWF4ID0gQVFVSUZFUl9NQVggKiAyLjI7XG4gICAgdGhpcy5hcXVpZmVyID0gU1RBUlRJTkdfQVFVSUZFUiAqIDIuMjtcbiAgICB0aGlzLnJlc2Vydm9pck1heCA9IFJFU0VSVk9JUl9NQVg7XG4gICAgdGhpcy5yZXNlcnZvaXIgPSBTVEFSVElOR19SRVNFUlZPSVI7XG5cbiAgICB0aGlzLm5vZGVzID0gY3JlYXRlSW5pdGlhbE5vZGVzKCk7XG4gICAgdGhpcy5waXBlcyA9IGNyZWF0ZUluaXRpYWxQaXBlcygpO1xuICAgIHRoaXMuc2VsZWN0aW9uID0gbnVsbDtcbiAgICB0aGlzLmxvc3NSZWFzb24gPSAnJztcbiAgICB0aGlzLmFjdGl2ZVJlcGFpcldvcmtlcnMgPSAwO1xuXG4gICAgdGhpcy5zdGF0cyA9IHtcbiAgICAgIGxlYWtzUmVwYWlyZWQ6IDAsXG4gICAgICBhdWRpdHNDb21wbGV0ZWQ6IDAsXG4gICAgICB2aXJ0dWFsV2F0ZXJTYXZlZFRvdGFsOiAwLFxuICAgICAgZ3JheXdhdGVyUmVjbGFpbWVkVG90YWw6IDAsXG4gICAgICBkZXNhbFByb2R1Y2VkVG90YWw6IDAsXG4gICAgICBkYXlaZXJvRXZlbnRzOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLnJlY29tcHV0ZUZsb3dzKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgc3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgIHRleHQ6ICdXZWxjb21lLCBQbGFubmVyLiBBdWRpdCBhZ3JpY3VsdHVyYWwgem9uZXMgdG8gdW5jb3ZlciBoaWRkZW4gdmlydHVhbCB3YXRlciEnLFxuICAgICAgICB0b25lOiAnJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuZW5kbGVzcyA9IHRydWU7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc3BlZWQgPSAxO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgIHRleHQ6ICdFbmRsZXNzIE1vZGUgYWN0aXZlIFx1MjAxNCBrZWVwIHRoZSB3YXRlcnNoZWQgcmVzaWxpZW50IGluZGVmaW5pdGVseS4nLFxuICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgc2V0U3BlZWQobmV4dDogMCB8IDEgfCAyKTogdm9pZCB7XG4gICAgdGhpcy5zcGVlZCA9IG5leHQ7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNwZWVkID0gdGhpcy5zcGVlZCA9PT0gMCA/IDEgOiAwO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHNlbGVjdChyZWY6IFNlbGVjdGlvblJlZik6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0aW9uID0gcmVmO1xuICAgIGlmIChyZWYpIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIGdldE5vZGUoaWQ6IHN0cmluZyk6IE1hcE5vZGUgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGlkKTtcbiAgfVxuXG4gIGdldFBpcGUoaWQ6IHN0cmluZyk6IFBpcGVFZGdlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5waXBlcy5maW5kKChwKSA9PiBwLmlkID09PSBpZCk7XG4gIH1cblxuICBnZXRTZWFzb24oKTogU2Vhc29uTmFtZSB7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5mbG9vcigoKHRoaXMuZGF5IC0gMSkgJSAxMjApIC8gMzApO1xuICAgIHJldHVybiBTRUFTT05TW2lkeF0gPz8gJ1NwcmluZyc7XG4gIH1cblxuICBnZXRXb3JrZm9yY2VUb3RhbCgpOiBudW1iZXIge1xuICAgIGxldCBzdW0gPSAwO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobi5raW5kID09PSAnZGlzdHJpY3QnKSBzdW0gKz0gTWF0aC5yb3VuZChuLnBvcHVsYXRpb24pO1xuICAgIH1cbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgc3VtKTtcbiAgfVxuXG4gIGdldFdvcmtmb3JjZUF2YWlsYWJsZSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0aGlzLmdldFdvcmtmb3JjZVRvdGFsKCkgLSB0aGlzLmFjdGl2ZVJlcGFpcldvcmtlcnMpO1xuICB9XG5cbiAgZ2V0RW5lcmd5VXNlZCgpOiBudW1iZXIge1xuICAgIGxldCB1c2VkID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCA9PT0gJ2Rlc2FsJyAmJiBuLmRlc2FsQWN0aXZlICYmIG4uZGVzYWxMZXZlbCA+IDApIHtcbiAgICAgICAgdXNlZCArPSBuLmRlc2FsTGV2ZWwgKiBuLmRlc2FsRW5lcmd5UGVyTGV2ZWw7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB1c2VkO1xuICB9XG5cbiAgZ2V0RWZmZWN0aXZlRW5lcmd5Q2FwKCk6IG51bWJlciB7XG4gICAgY29uc3Qgd3AgPSBXRUFUSEVSX0NPTkZJR1t0aGlzLndlYXRoZXJdO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHRoaXMuZW5lcmd5Q2FwYWNpdHkgKiB3cC5zb2xhck11bHQpO1xuICB9XG5cbiAgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3BlZWQgPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHNjYWxlZER0ID0gTWF0aC5taW4oZHRTZWNvbmRzLCAwLjI1KSAqIHRoaXMuc3BlZWQ7XG5cbiAgICAvLyBBZHZhbmNlIGFjdGl2ZSBwaXBlIHJlcGFpciB0aW1lcnNcbiAgICBsZXQgYnVzeSA9IDA7XG4gICAgbGV0IHBpcGVDaGFuZ2VkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGlwZXMpIHtcbiAgICAgIGlmIChwLnJlcGFpcmluZ1RpbWVyID4gMCkge1xuICAgICAgICBwLnJlcGFpcmluZ1RpbWVyID0gTWF0aC5tYXgoMCwgcC5yZXBhaXJpbmdUaW1lciAtIHNjYWxlZER0KTtcbiAgICAgICAgaWYgKHAucmVwYWlyaW5nVGltZXIgPT09IDApIHtcbiAgICAgICAgICBwLmhlYWx0aCA9IDEwMDtcbiAgICAgICAgICB0aGlzLnN0YXRzLmxlYWtzUmVwYWlyZWQgKz0gMTtcbiAgICAgICAgICBwaXBlQ2hhbmdlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShwLmZyb20pO1xuICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLmdldE5vZGUocC50byk7XG4gICAgICAgICAgaWYgKGEgJiYgYikge1xuICAgICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgICAgICAgeDogKGEueCArIGIueCkgKiAwLjUsXG4gICAgICAgICAgICAgIHk6IChhLnkgKyBiLnkpICogMC41LFxuICAgICAgICAgICAgICB0ZXh0OiAnTWFpbiBTZWFsZWQhJyxcbiAgICAgICAgICAgICAgY29sb3I6ICcjMTM4QTYzJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBidXN5ICs9IDI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5hY3RpdmVSZXBhaXJXb3JrZXJzID0gYnVzeTtcblxuICAgIHRoaXMuZGF5Q2xvY2sgKz0gc2NhbGVkRHQ7XG4gICAgbGV0IHRpY2tlZCA9IGZhbHNlO1xuICAgIHdoaWxlICh0aGlzLmRheUNsb2NrID49IFNFQ09ORFNfUEVSX0RBWSkge1xuICAgICAgdGhpcy5kYXlDbG9jayAtPSBTRUNPTkRTX1BFUl9EQVk7XG4gICAgICB0aGlzLmFkdmFuY2VPbmVEYXkoKTtcbiAgICAgIHRpY2tlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgYnJlYWs7XG4gICAgfVxuXG4gICAgaWYgKHRpY2tlZCB8fCBwaXBlQ2hhbmdlZCkge1xuICAgICAgdGhpcy5yZWNvbXB1dGVGbG93cyhmYWxzZSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZU9uZURheSgpOiB2b2lkIHtcbiAgICB0aGlzLmRheSArPSAxO1xuXG4gICAgLy8gV2VhdGhlciB0cmFuc2l0aW9uc1xuICAgIHRoaXMud2VhdGhlckRheXNMZWZ0IC09IDE7XG4gICAgaWYgKHRoaXMud2VhdGhlckRheXNMZWZ0IDw9IDApIHtcbiAgICAgIHRoaXMucm9sbE5leHRXZWF0aGVyKCk7XG4gICAgfVxuXG4gICAgY29uc3Qgd3AgPSBXRUFUSEVSX0NPTkZJR1t0aGlzLndlYXRoZXJdO1xuXG4gICAgLy8gRW5mb3JjZSBzb2xhciBlbmVyZ3kgY2FwIGlmIHJhaW4gbG93ZXJlZCBzb2xhciBvdXRwdXRcbiAgICBjb25zdCBlZmZDYXAgPSB0aGlzLmdldEVmZmVjdGl2ZUVuZXJneUNhcCgpO1xuICAgIHdoaWxlICh0aGlzLmdldEVuZXJneVVzZWQoKSA+IGVmZkNhcCkge1xuICAgICAgY29uc3QgYWN0aXZlRGVzYWwgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4ua2luZCA9PT0gJ2Rlc2FsJyAmJiBuLmRlc2FsQWN0aXZlKTtcbiAgICAgIGlmICghYWN0aXZlRGVzYWwpIGJyZWFrO1xuICAgICAgYWN0aXZlRGVzYWwuZGVzYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgIHRleHQ6IGAke2FjdGl2ZURlc2FsLm5hbWV9IHBhdXNlZCBcdTIwMTQgc29sYXIgb3V0cHV0IGRpcHBlZCBiZWxvdyAke2FjdGl2ZURlc2FsLmRlc2FsTGV2ZWwgKiBhY3RpdmVEZXNhbC5kZXNhbEVuZXJneVBlckxldmVsfSBrVy5gLFxuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWdyYWRlIHBpcGVzICYgZGlzdHJpY3QgbWFpbnMgKGFjY2VsZXJhdGVkIGJ5IGhlYXR3YXZlcyBhbmQgYWRqYWNlbnQgRGF5IFplcm8gcGFuaWMpXG4gICAgY29uc3QgcGFuaWNrZWRJZHMgPSBuZXcgU2V0KFxuICAgICAgdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gJ2Rpc3RyaWN0JyAmJiBuLnBhbmlja2VkKS5tYXAoKG4pID0+IG4uaWQpXG4gICAgKTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBpcGVzKSB7XG4gICAgICBpZiAocC5yZXBhaXJpbmdUaW1lciA+IDApIGNvbnRpbnVlO1xuICAgICAgbGV0IHdlYXIgPSAwLjc1ICogd3AucGlwZVdlYXJNdWx0O1xuICAgICAgaWYgKHBhbmlja2VkSWRzLmhhcyhwLmZyb20pIHx8IHBhbmlja2VkSWRzLmhhcyhwLnRvKSkge1xuICAgICAgICB3ZWFyICs9IDMuMjsgLy8gQWJhbmRvbmVkIHBpcGVzIGNyYWNrIGFuZCBhY2NlbGVyYXRlIG5lYXJieSBsZWFrcyFcbiAgICAgIH1cbiAgICAgIHAuaGVhbHRoID0gTWF0aC5tYXgoOCwgcC5oZWFsdGggLSB3ZWFyKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCAhPT0gJ2Rpc3RyaWN0JykgY29udGludWU7XG4gICAgICBsZXQgd2VhciA9IDAuNTUgKiB3cC5waXBlV2Vhck11bHQ7XG4gICAgICBpZiAobi5wYW5pY2tlZCkgd2VhciArPSAyLjI7XG4gICAgICAvLyBBZGphY2VudCBwYW5pY2tlZCBkaXN0cmljdCBjYXNjYWRlXG4gICAgICBjb25zdCBoYXNQYW5pY2tlZE5laWdoYm9yID0gdGhpcy5waXBlcy5zb21lKFxuICAgICAgICAocCkgPT5cbiAgICAgICAgICAocC5mcm9tID09PSBuLmlkICYmIHBhbmlja2VkSWRzLmhhcyhwLnRvKSkgfHxcbiAgICAgICAgICAocC50byA9PT0gbi5pZCAmJiBwYW5pY2tlZElkcy5oYXMocC5mcm9tKSlcbiAgICAgICk7XG4gICAgICBpZiAoaGFzUGFuaWNrZWROZWlnaGJvcikgd2VhciArPSAxLjQ7XG4gICAgICBuLnBpcGVIZWFsdGggPSBNYXRoLm1heCgxMCwgbi5waXBlSGVhbHRoIC0gd2Vhcik7XG4gICAgfVxuXG4gICAgLy8gMi4gQ29tcHV0ZSB3YXRlciBidWRnZXRzIGFuZCBhcHBseSBkYWlseSBhcXVpZmVyL3Jlc2Vydm9pciBjaGFuZ2VzXG4gICAgdGhpcy5yZWNvbXB1dGVGbG93cyh0cnVlKTtcblxuICAgIC8vIDMuIERpc3RyaWN0IHN1cHBseSwgRGF5IFplcm8gcGFuaWMgY2FzY2FkZSwgJiB0YXggcmV2ZW51ZVxuICAgIGxldCBkYWlseVJldmVudWUgPSAwO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobi5raW5kID09PSAnZGlzdHJpY3QnKSB7XG4gICAgICAgIGlmIChuLnN1cHBseVJhdGlvIDw9IDAuMTIpIHtcbiAgICAgICAgICBuLmRyeURheXMgKz0gMTtcbiAgICAgICAgICBpZiAoIW4ucGFuaWNrZWQgJiYgbi5kcnlEYXlzID49IDMpIHtcbiAgICAgICAgICAgIG4ucGFuaWNrZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5zdGF0cy5kYXlaZXJvRXZlbnRzICs9IDE7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICAgICAgdGV4dDogYERBWSBaRVJPIGluICR7bi5uYW1lfSEgQ2l0aXplbnMgYXJlIGZsZWVpbmcgYW5kIGFiYW5kb25lZCBtYWlucyBhcmUgY3JhY2tpbmchYCxcbiAgICAgICAgICAgICAgdG9uZTogJ2RhbmdlcicsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgICAgIHg6IG4ueCxcbiAgICAgICAgICAgICAgeTogbi55IC0gMjQsXG4gICAgICAgICAgICAgIHRleHQ6ICdEQVkgWkVSTyBQQU5JQyEnLFxuICAgICAgICAgICAgICBjb2xvcjogJyNDOTMwMkMnLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKG4uc3VwcGx5UmF0aW8gPj0gMC42NSkge1xuICAgICAgICAgIG4uZHJ5RGF5cyA9IE1hdGgubWF4KDAsIG4uZHJ5RGF5cyAtIDEpO1xuICAgICAgICAgIGlmIChuLnBhbmlja2VkICYmIG4uZHJ5RGF5cyA9PT0gMCAmJiBuLnBpcGVIZWFsdGggPj0gNjApIHtcbiAgICAgICAgICAgIG4ucGFuaWNrZWQgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgICAgIHRleHQ6IGAke24ubmFtZX0gc3RhYmlsaXplZCEgV2F0ZXIgcHJlc3N1cmUgcmVzdG9yZWQgYW5kIGNpdGl6ZW5zIGFyZSByZXR1cm5pbmcuYCxcbiAgICAgICAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKG4ucGFuaWNrZWQpIHtcbiAgICAgICAgICBuLnBvcHVsYXRpb24gPSBNYXRoLm1heCgxLCBuLnBvcHVsYXRpb24gLSAwLjE4KTtcbiAgICAgICAgICBkYWlseVJldmVudWUgKz0gTWF0aC5yb3VuZChuLnBvcHVsYXRpb24gKiBuLnRheFBlclBvcCAqIDAuMTgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEdlbnRsZSByZWNvdmVyeSB3aGVuIHdlbGwtc3VwcGxpZWRcbiAgICAgICAgICBpZiAobi5zdXBwbHlSYXRpbyA+PSAwLjg1ICYmIG4ucG9wdWxhdGlvbiA8IG4ubWF4UG9wdWxhdGlvbikge1xuICAgICAgICAgICAgbi5wb3B1bGF0aW9uID0gTWF0aC5taW4obi5tYXhQb3B1bGF0aW9uLCBuLnBvcHVsYXRpb24gKyAwLjA4KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZGFpbHlSZXZlbnVlICs9IE1hdGgucm91bmQobi5wb3B1bGF0aW9uICogbi50YXhQZXJQb3AgKiAoMC4yNSArIDAuMjUgKiBuLnN1cHBseVJhdGlvKSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobi5raW5kID09PSAnYWdyaScpIHtcbiAgICAgICAgZGFpbHlSZXZlbnVlICs9IE1hdGgucm91bmQoKG4uZWZmaWNpZW50ID8gbi5lZmZpY2llbnRSZXZlbnVlIDogbi5leHBvcnRSZXZlbnVlKSAqIDAuNDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE9wZXJhdGluZyBjb3N0IGZvciBhY3RpdmUgZGVzYWwgcGxhbnRzXG4gICAgbGV0IGRlc2FsVXBrZWVwID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCA9PT0gJ2Rlc2FsJyAmJiBuLmRlc2FsQWN0aXZlICYmIG4uZGVzYWxMZXZlbCA+IDApIHtcbiAgICAgICAgZGVzYWxVcGtlZXAgKz0gbi5kZXNhbExldmVsICogMTI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5idWRnZXQgPSBNYXRoLm1heCgwLCB0aGlzLmJ1ZGdldCArIGRhaWx5UmV2ZW51ZSAtIGRlc2FsVXBrZWVwKTtcblxuICAgIC8vIDQuIExvdyBhcXVpZmVyIHdhcm5pbmdcbiAgICBjb25zdCBhcVBjdCA9ICh0aGlzLmFxdWlmZXIgLyB0aGlzLmFxdWlmZXJNYXgpICogMTAwO1xuICAgIGlmIChhcVBjdCA8PSAyNSAmJiAhdGhpcy5sb3dBcXVpZmVyV2FybmVkKSB7XG4gICAgICB0aGlzLmxvd0FxdWlmZXJXYXJuZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgIHRleHQ6ICdDUklUSUNBTDogVW5kZXJncm91bmQgYXF1aWZlciBiZWxvdyAyNSUhIEN1dCB2aXJ0dWFsIHdhdGVyIG9yIGFjdGl2YXRlIGRlc2FsaW5hdGlvbiEnLFxuICAgICAgICB0b25lOiAnZGFuZ2VyJyxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoYXFQY3QgPiAzNSkge1xuICAgICAgdGhpcy5sb3dBcXVpZmVyV2FybmVkID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gNS4gQ2hlY2sgTG9zcyAvIFZpY3RvcnkgY29uZGl0aW9uc1xuICAgIGNvbnN0IGRpc3RyaWN0cyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdkaXN0cmljdCcpO1xuICAgIGNvbnN0IG9ubGluZUNvdW50ID0gZGlzdHJpY3RzLmZpbHRlcigobikgPT4gIW4ucGFuaWNrZWQpLmxlbmd0aDtcblxuICAgIGlmICh0aGlzLmFxdWlmZXIgPD0gMCkge1xuICAgICAgdGhpcy5hcXVpZmVyID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMubG9zc1JlYXNvbiA9ICdUaGUgYW5jaWVudCB1bmRlcmdyb3VuZCBhcXVpZmVyIHdhcyBjb21wbGV0ZWx5IGRlcGxldGVkLiBSZWdpb25hbCBEYXkgWmVybyBoYXMgYXJyaXZlZC4nO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZ2FtZW92ZXInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAob25saW5lQ291bnQgPT09IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMubG9zc1JlYXNvbiA9ICdBbGwgZm91ciB1cmJhbiBkaXN0cmljdHMgY29sbGFwc2VkIGludG8gRGF5IFplcm8gYWJhbmRvbm1lbnQuJztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2dhbWVvdmVyJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmVuZGxlc3MgJiYgdGhpcy5kYXkgPj0gVEFSR0VUX0RBWVMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAndmljdG9yeScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcm9sbE5leHRXZWF0aGVyKCk6IHZvaWQge1xuICAgIC8vIERldGVybWluaXN0aWMtZmVlbGluZyBkcmFtYXRpYyBoeWRyb2xvZ2ljYWwgY3ljbGUgYWNyb3NzIHNlYXNvbnNcbiAgICBjb25zdCBzZWFzb24gPSB0aGlzLmdldFNlYXNvbigpO1xuICAgIGNvbnN0IHBhdHRlcm46IFdlYXRoZXJUeXBlW10gPVxuICAgICAgc2Vhc29uID09PSAnU3VtbWVyJ1xuICAgICAgICA/IFsnZHJ5JywgJ2hlYXR3YXZlJywgJ25vcm1hbCcsICdoZWF0d2F2ZSddXG4gICAgICAgIDogc2Vhc29uID09PSAnV2ludGVyJ1xuICAgICAgICA/IFsnbm9ybWFsJywgJ3JhaW4nLCAnZHJ5JywgJ25vcm1hbCddXG4gICAgICAgIDogWydkcnknLCAnbm9ybWFsJywgJ2hlYXR3YXZlJywgJ3JhaW4nXTtcblxuICAgIHRoaXMud2VhdGhlciA9IHBhdHRlcm5bdGhpcy53ZWF0aGVyQ3ljbGVJZHggJSBwYXR0ZXJuLmxlbmd0aF0gPz8gJ25vcm1hbCc7XG4gICAgdGhpcy53ZWF0aGVyQ3ljbGVJZHggKz0gMTtcblxuICAgIHRoaXMud2VhdGhlckRheXNMZWZ0ID1cbiAgICAgIHRoaXMud2VhdGhlciA9PT0gJ2hlYXR3YXZlJyA/IDYgOiB0aGlzLndlYXRoZXIgPT09ICdyYWluJyA/IDYgOiB0aGlzLndlYXRoZXIgPT09ICdkcnknID8gOCA6IDk7XG5cbiAgICBjb25zdCB3cCA9IFdFQVRIRVJfQ09ORklHW3RoaXMud2VhdGhlcl07XG4gICAgaWYgKHRoaXMud2VhdGhlciA9PT0gJ2hlYXR3YXZlJyB8fCB0aGlzLndlYXRoZXIgPT09ICdkcnknKSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdhbGVydCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy53ZWF0aGVyID09PSAncmFpbicpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgIHRleHQ6IGAke3dwLmxhYmVsfTogJHt3cC5zdW1tYXJ5fWAsXG4gICAgICB0b25lOiB3cC5iYW5uZXJDbGFzcyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlRmxvd3MoYXBwbHlEYWlseURlbHRhOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgd3AgPSBXRUFUSEVSX0NPTkZJR1t0aGlzLndlYXRoZXJdO1xuXG4gICAgLy8gQ2FsY3VsYXRlIHBpcGUgbGVhayBsb3NzZXNcbiAgICBsZXQgbGVha1RvdGFsID0gMDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5waXBlcykge1xuICAgICAgY29uc3QgZGFtYWdlID0gTWF0aC5tYXgoMCwgMTAwIC0gcC5oZWFsdGgpO1xuICAgICAgcC5sZWFrUmF0ZSA9IGRhbWFnZSA+IDEyID8gTnVtYmVyKCgoZGFtYWdlIC0gMTIpICogMC4wOTUpLnRvRml4ZWQoMSkpIDogMDtcbiAgICAgIGxlYWtUb3RhbCArPSBwLmxlYWtSYXRlO1xuICAgIH1cblxuICAgIC8vIENhbGN1bGF0ZSB1cmJhbiBuZXQgZGVtYW5kICsgZ3JheXdhdGVyIHNhdmluZ3NcbiAgICBsZXQgdXJiYW5EZW1hbmRUb3RhbCA9IDA7XG4gICAgbGV0IGdyYXl3YXRlclNhdmVkVG9kYXkgPSAwO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobi5raW5kICE9PSAnZGlzdHJpY3QnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBvcEZhY3RvciA9IE1hdGgubWF4KDAuMzUsIG4ucG9wdWxhdGlvbiAvIG4ubWF4UG9wdWxhdGlvbik7XG4gICAgICBjb25zdCBncm9zcyA9IG4uYmFzZURlbWFuZCAqIHBvcEZhY3RvciAqIHdwLmRlbWFuZE11bHQ7XG4gICAgICBjb25zdCByZWNsYWltRnJhYyA9IEdSQVlXQVRFUl9SRUNMQUlNW24uZ3JheXdhdGVyTGV2ZWxdID8/IDA7XG4gICAgICBjb25zdCBzYXZlZCA9IGdyb3NzICogcmVjbGFpbUZyYWM7XG4gICAgICBncmF5d2F0ZXJTYXZlZFRvZGF5ICs9IHNhdmVkO1xuICAgICAgY29uc3QgbG9jYWxMZWFrID0gbi5waXBlSGVhbHRoIDwgODUgPyAoODUgLSBuLnBpcGVIZWFsdGgpICogMC4wOSA6IDA7XG4gICAgICBsZWFrVG90YWwgKz0gbG9jYWxMZWFrO1xuICAgICAgdXJiYW5EZW1hbmRUb3RhbCArPSBNYXRoLm1heCgxLCBncm9zcyAtIHNhdmVkKTtcbiAgICB9XG5cbiAgICAvLyBDYWxjdWxhdGUgYWdyaWN1bHR1cmFsL2dvb2RzIHZpcnR1YWwgd2F0ZXIgZGVtYW5kXG4gICAgbGV0IGFncmlEZW1hbmRUb3RhbCA9IDA7XG4gICAgbGV0IHZpcnR1YWxTYXZlZFRvZGF5ID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKG4ua2luZCAhPT0gJ2FncmknKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRyYXcgPSAobi5lZmZpY2llbnQgPyBuLmVmZmljaWVudFdhdGVyIDogbi5oaWRkZW5WaXJ0dWFsV2F0ZXIpICogKDAuODUgKyAwLjE1ICogd3AuZGVtYW5kTXVsdCk7XG4gICAgICBhZ3JpRGVtYW5kVG90YWwgKz0gZHJhdztcbiAgICAgIGlmIChuLmVmZmljaWVudCkge1xuICAgICAgICB2aXJ0dWFsU2F2ZWRUb2RheSArPSBuLmhpZGRlblZpcnR1YWxXYXRlciAtIG4uZWZmaWNpZW50V2F0ZXI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU29sYXIgRGVzYWxpbmF0aW9uIHN1cHBseVxuICAgIGxldCBkZXNhbFN1cHBseSA9IDA7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChuLmtpbmQgPT09ICdkZXNhbCcgJiYgbi5kZXNhbEFjdGl2ZSAmJiBuLmRlc2FsTGV2ZWwgPiAwKSB7XG4gICAgICAgIGRlc2FsU3VwcGx5ICs9IG4uZGVzYWxMZXZlbCAqIG4uZGVzYWxPdXRwdXRQZXJMZXZlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbE5lZWQgPSB1cmJhbkRlbWFuZFRvdGFsICsgYWdyaURlbWFuZFRvdGFsICsgbGVha1RvdGFsO1xuXG4gICAgLy8gU3VyZmFjZSByZXNlcnZvaXIgc3VwcGxpZXMgdXAgdG8gMzUlIG9mIHJlbWFpbmluZyBuZWVkIHdoaWxlIHdhdGVyIGlzIGF2YWlsYWJsZVxuICAgIGNvbnN0IG5lZWRBZnRlckRlc2FsID0gTWF0aC5tYXgoMCwgdG90YWxOZWVkIC0gZGVzYWxTdXBwbHkpO1xuICAgIGNvbnN0IG1heFJlc0RyYXcgPSBNYXRoLm1pbih0aGlzLnJlc2Vydm9pciwgTWF0aC5taW4oMzQsIG5lZWRBZnRlckRlc2FsICogMC40MikpO1xuICAgIGNvbnN0IGFxdWlmZXJEcmF3ID0gTWF0aC5tYXgoMCwgbmVlZEFmdGVyRGVzYWwgLSBtYXhSZXNEcmF3KTtcblxuICAgIHRoaXMucmVjaGFyZ2VSYXRlID0gd3AucmVjaGFyZ2VSYXRlO1xuICAgIHRoaXMuZXh0cmFjdGlvblJhdGUgPSBNYXRoLnJvdW5kKGFxdWlmZXJEcmF3KTtcbiAgICB0aGlzLm5ldEFxdWlmZXJSYXRlID0gTWF0aC5yb3VuZCh0aGlzLnJlY2hhcmdlUmF0ZSAtIGFxdWlmZXJEcmF3KTtcbiAgICB0aGlzLmV2YXBvcmF0aW9uUmF0ZSA9IHdwLmV2YXBSYXRlO1xuICAgIHRoaXMudG90YWxMZWFrTG9zcyA9IE51bWJlcihsZWFrVG90YWwudG9GaXhlZCgxKSk7XG5cbiAgICAvLyBVcGRhdGUgdmlzdWFsIGZsb3cgcmF0ZXMgb24gcGlwZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5waXBlcykge1xuICAgICAgcC5mbG93UmF0ZSA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoMTIgKiAocC5oZWFsdGggLyAxMDApKSk7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBwZXItZGlzdHJpY3Qgc3VwcGx5IHJhdGlvIGJhc2VkIG9uIHJlZ2lvbmFsIHdhdGVyIGF2YWlsYWJpbGl0eSAmIGxvY2FsIHBpcGUgaGVhbHRoXG4gICAgY29uc3QgcmVnaW9uYWxSYXRpbyA9XG4gICAgICB0aGlzLmFxdWlmZXIgPiAxOCA/IDEgOiBNYXRoLm1heCgwLCAoZGVzYWxTdXBwbHkgKyBtYXhSZXNEcmF3ICsgdGhpcy5hcXVpZmVyKSAvIE1hdGgubWF4KDEsIHRvdGFsTmVlZCkpO1xuXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChuLmtpbmQgIT09ICdkaXN0cmljdCcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY29ublBpcGVzID0gdGhpcy5waXBlcy5maWx0ZXIoKHApID0+IHAuZnJvbSA9PT0gbi5pZCB8fCBwLnRvID09PSBuLmlkKTtcbiAgICAgIGNvbnN0IGF2Z0Nvbm5IZWFsdGggPVxuICAgICAgICBjb25uUGlwZXMubGVuZ3RoID4gMFxuICAgICAgICAgID8gY29ublBpcGVzLnJlZHVjZSgoYWNjLCBwKSA9PiBhY2MgKyBwLmhlYWx0aCwgMCkgLyBjb25uUGlwZXMubGVuZ3RoXG4gICAgICAgICAgOiAxMDA7XG4gICAgICBjb25zdCBwaXBlRWZmaWNpZW5jeSA9IE1hdGgubWluKDEsICgobi5waXBlSGVhbHRoICogMC42NSArIGF2Z0Nvbm5IZWFsdGggKiAwLjM1KSAtIDE4KSAvIDU1KTtcbiAgICAgIG4uc3VwcGx5UmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCByZWdpb25hbFJhdGlvICogTWF0aC5tYXgoMCwgcGlwZUVmZmljaWVuY3kpKSk7XG4gICAgfVxuXG4gICAgaWYgKGFwcGx5RGFpbHlEZWx0YSkge1xuICAgICAgLy8gVXBkYXRlIHN1cmZhY2UgcmVzZXJ2b2lyXG4gICAgICB0aGlzLnJlc2Vydm9pciA9IE1hdGgubWF4KFxuICAgICAgICAwLFxuICAgICAgICBNYXRoLm1pbih0aGlzLnJlc2Vydm9pck1heCwgdGhpcy5yZXNlcnZvaXIgKyB3cC5yZXNlcnZvaXJJbmZsb3cgLSB3cC5ldmFwUmF0ZSAtIG1heFJlc0RyYXcpXG4gICAgICApO1xuXG4gICAgICAvLyBVcGRhdGUgdW5kZXJncm91bmQgYXF1aWZlclxuICAgICAgdGhpcy5hcXVpZmVyID0gTWF0aC5tYXgoXG4gICAgICAgIDAsXG4gICAgICAgIE1hdGgubWluKHRoaXMuYXF1aWZlck1heCwgdGhpcy5hcXVpZmVyICsgdGhpcy5yZWNoYXJnZVJhdGUgLSBhcXVpZmVyRHJhdylcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuc3RhdHMudmlydHVhbFdhdGVyU2F2ZWRUb3RhbCArPSBNYXRoLnJvdW5kKHZpcnR1YWxTYXZlZFRvZGF5KTtcbiAgICAgIHRoaXMuc3RhdHMuZ3JheXdhdGVyUmVjbGFpbWVkVG90YWwgKz0gTWF0aC5yb3VuZChncmF5d2F0ZXJTYXZlZFRvZGF5KTtcbiAgICAgIHRoaXMuc3RhdHMuZGVzYWxQcm9kdWNlZFRvdGFsICs9IE1hdGgucm91bmQoZGVzYWxTdXBwbHkpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBQbGF5ZXIgQWN0aW9ucyAtLS1cblxuICByZXBhaXJQaXBlKHBpcGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcCA9IHRoaXMuZ2V0UGlwZShwaXBlSWQpO1xuICAgIGlmICghcCB8fCBwLmhlYWx0aCA+PSA5OCB8fCBwLnJlcGFpcmluZ1RpbWVyID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IFBJUEVfUkVQQUlSX0NPU1QgfHwgdGhpcy5nZXRXb3JrZm9yY2VBdmFpbGFibGUoKSA8IDIpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYnVkZ2V0IC09IFBJUEVfUkVQQUlSX0NPU1Q7XG4gICAgcC5yZXBhaXJpbmdUaW1lciA9IDIuMDtcbiAgICB0aGlzLmFjdGl2ZVJlcGFpcldvcmtlcnMgKz0gMjtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdyZXBhaXInKTtcbiAgICBjb25zdCBhID0gdGhpcy5nZXROb2RlKHAuZnJvbSk7XG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShwLnRvKTtcbiAgICBpZiAoYSAmJiBiKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICB4OiAoYS54ICsgYi54KSAqIDAuNSxcbiAgICAgICAgeTogKGEueSArIGIueSkgKiAwLjUsXG4gICAgICAgIHRleHQ6ICdDcmV3IERpc3BhdGNoZWQnLFxuICAgICAgICBjb2xvcjogJyMxNjc5QUInLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlRmxvd3MoZmFsc2UpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICByZXBhaXJEaXN0cmljdE1haW5zKG5vZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZShub2RlSWQpO1xuICAgIGlmICghbiB8fCBuLmtpbmQgIT09ICdkaXN0cmljdCcgfHwgbi5waXBlSGVhbHRoID49IDk4KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYnVkZ2V0IDwgRElTVFJJQ1RfUkVQQUlSX0NPU1QgfHwgdGhpcy5nZXRXb3JrZm9yY2VBdmFpbGFibGUoKSA8IDEpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYnVkZ2V0IC09IERJU1RSSUNUX1JFUEFJUl9DT1NUO1xuICAgIG4ucGlwZUhlYWx0aCA9IDEwMDtcbiAgICB0aGlzLnN0YXRzLmxlYWtzUmVwYWlyZWQgKz0gMTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdyZXBhaXInKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgeyB4OiBuLngsIHk6IG4ueSAtIDI2LCB0ZXh0OiAnTWFpbnMgUmVwYWlyZWQhJywgY29sb3I6ICcjMTM4QTYzJyB9KTtcbiAgICB0aGlzLnJlY29tcHV0ZUZsb3dzKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdXBncmFkZUdyYXl3YXRlcihub2RlSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG4gPSB0aGlzLmdldE5vZGUobm9kZUlkKTtcbiAgICBpZiAoIW4gfHwgbi5raW5kICE9PSAnZGlzdHJpY3QnIHx8IG4uZ3JheXdhdGVyTGV2ZWwgPj0gMykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBHUkFZV0FURVJfQ09TVFNbbi5ncmF5d2F0ZXJMZXZlbCArIDFdID8/IDk5OTk7XG4gICAgaWYgKHRoaXMuYnVkZ2V0IDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gY29zdDtcbiAgICBuLmdyYXl3YXRlckxldmVsICs9IDE7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCgoR1JBWVdBVEVSX1JFQ0xBSU1bbi5ncmF5d2F0ZXJMZXZlbF0gPz8gMCkgKiAxMDApO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgeDogbi54LFxuICAgICAgeTogbi55IC0gMjgsXG4gICAgICB0ZXh0OiBgR3JheXdhdGVyIEx2LiR7bi5ncmF5d2F0ZXJMZXZlbH0gKCR7cGN0fSUpYCxcbiAgICAgIGNvbG9yOiAnIzE2NzlBQicsXG4gICAgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVGbG93cyhmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGF1ZGl0QWdyaVpvbmUobm9kZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBuID0gdGhpcy5nZXROb2RlKG5vZGVJZCk7XG4gICAgaWYgKCFuIHx8IG4ua2luZCAhPT0gJ2FncmknIHx8IG4uYXVkaXRlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJ1ZGdldCA8IEFVRElUX0NPU1QgfHwgdGhpcy5nZXRXb3JrZm9yY2VBdmFpbGFibGUoKSA8IDEpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYnVkZ2V0IC09IEFVRElUX0NPU1Q7XG4gICAgbi5hdWRpdGVkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRzLmF1ZGl0c0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2F1ZGl0Jyk7XG4gICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgIHRleHQ6IGBBVURJVCBSRVZFQUw6ICR7bi5uYW1lfSAoJHtuLmNyb3BMYWJlbH0pIGRyYWlucyAke24uaGlkZGVuVmlydHVhbFdhdGVyfSBNTC9kIG9mIGhpZGRlbiB2aXJ0dWFsIHdhdGVyIWAsXG4gICAgICB0b25lOiAnd2FybicsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHg6IG4ueCxcbiAgICAgIHk6IG4ueSAtIDI4LFxuICAgICAgdGV4dDogYFJldmVhbGVkOiAke24uaGlkZGVuVmlydHVhbFdhdGVyfSBNTC9kIWAsXG4gICAgICBjb2xvcjogJyNEOTc3MDYnLFxuICAgIH0pO1xuICAgIHRoaXMucmVjb21wdXRlRmxvd3MoZmFsc2UpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBzd2l0Y2hBZ3JpRWZmaWNpZW50KG5vZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZShub2RlSWQpO1xuICAgIGlmICghbiB8fCBuLmtpbmQgIT09ICdhZ3JpJyB8fCAhbi5hdWRpdGVkIHx8IG4uZWZmaWNpZW50KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYnVkZ2V0IDwgU1dJVENIX0NST1BfQ09TVCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWRnZXQgLT0gU1dJVENIX0NST1BfQ09TVDtcbiAgICBuLmVmZmljaWVudCA9IHRydWU7XG4gICAgY29uc3Qgc2F2ZWQgPSBuLmhpZGRlblZpcnR1YWxXYXRlciAtIG4uZWZmaWNpZW50V2F0ZXI7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAndXBncmFkZScpO1xuICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICB0ZXh0OiBgJHtuLm5hbWV9IGNvbnZlcnRlZCB0byAke24uZWZmaWNpZW50TGFiZWx9IFx1MjAxNCBzYXZpbmcgJHtzYXZlZH0gTUwvZGF5IWAsXG4gICAgICB0b25lOiAnZ29vZCcsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHg6IG4ueCxcbiAgICAgIHk6IG4ueSAtIDI4LFxuICAgICAgdGV4dDogYC0ke3NhdmVkfSBNTC9kIFNhdmVkIWAsXG4gICAgICBjb2xvcjogJyMxMzhBNjMnLFxuICAgIH0pO1xuICAgIHRoaXMucmVjb21wdXRlRmxvd3MoZmFsc2UpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBidWlsZE9yVXBncmFkZURlc2FsKG5vZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbiA9IHRoaXMuZ2V0Tm9kZShub2RlSWQpO1xuICAgIGlmICghbiB8fCBuLmtpbmQgIT09ICdkZXNhbCcgfHwgbi5kZXNhbExldmVsID49IDIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gREVTQUxfQlVJTERfQ09TVFNbbi5kZXNhbExldmVsICsgMV0gPz8gOTk5OTtcbiAgICBpZiAodGhpcy5idWRnZXQgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmJ1ZGdldCAtPSBjb3N0O1xuICAgIG4uZGVzYWxMZXZlbCArPSAxO1xuICAgIC8vIEF1dG8tYWN0aXZhdGUgaWYgZW5lcmd5IGJ1ZGdldCBhbGxvd3NcbiAgICBjb25zdCBhZGRlZEt3ID0gbi5kZXNhbEVuZXJneVBlckxldmVsO1xuICAgIGlmICghbi5kZXNhbEFjdGl2ZSAmJiB0aGlzLmdldEVuZXJneVVzZWQoKSArIG4uZGVzYWxMZXZlbCAqIGFkZGVkS3cgPD0gdGhpcy5nZXRFZmZlY3RpdmVFbmVyZ3lDYXAoKSkge1xuICAgICAgbi5kZXNhbEFjdGl2ZSA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChuLmRlc2FsQWN0aXZlICYmIHRoaXMuZ2V0RW5lcmd5VXNlZCgpID4gdGhpcy5nZXRFZmZlY3RpdmVFbmVyZ3lDYXAoKSkge1xuICAgICAgbi5kZXNhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Rlc2FsJyk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgIHg6IG4ueCxcbiAgICAgIHk6IG4ueSAtIDI4LFxuICAgICAgdGV4dDogYERlc2FsaW5hdGlvbiBMdi4ke24uZGVzYWxMZXZlbH1gLFxuICAgICAgY29sb3I6ICcjMTY3OUFCJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlY29tcHV0ZUZsb3dzKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdG9nZ2xlRGVzYWwobm9kZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBuID0gdGhpcy5nZXROb2RlKG5vZGVJZCk7XG4gICAgaWYgKCFuIHx8IG4ua2luZCAhPT0gJ2Rlc2FsJyB8fCBuLmRlc2FsTGV2ZWwgPT09IDApIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIW4uZGVzYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IG5lZWRlZCA9IG4uZGVzYWxMZXZlbCAqIG4uZGVzYWxFbmVyZ3lQZXJMZXZlbDtcbiAgICAgIGlmICh0aGlzLmdldEVuZXJneVVzZWQoKSArIG5lZWRlZCA+IHRoaXMuZ2V0RWZmZWN0aXZlRW5lcmd5Q2FwKCkpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnYWxlcnQnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICB0ZXh0OiBgSW5zdWZmaWNpZW50IFNvbGFyIEVuZXJneSEgTmVlZCAke25lZWRlZH0ga1cgZnJlZSAoZXhwYW5kIFNvbGFyIEdyaWQgb3IgcGF1c2UgYW5vdGhlciB1bml0KS5gLFxuICAgICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIG4uZGVzYWxBY3RpdmUgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBuLmRlc2FsQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Rlc2FsJyk7XG4gICAgdGhpcy5yZWNvbXB1dGVGbG93cyhmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGV4cGFuZFNvbGFyR3JpZCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5idWRnZXQgPCBTT0xBUl9FWFBBTkRfQ09TVCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuYnVkZ2V0IC09IFNPTEFSX0VYUEFORF9DT1NUO1xuICAgIHRoaXMuZW5lcmd5Q2FwYWNpdHkgKz0gU09MQVJfRVhQQU5EX0tXO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXQoJ2FsZXJ0Jywge1xuICAgICAgdGV4dDogYFJlZ2lvbmFsIFNvbGFyIEdyaWQgZXhwYW5kZWQgYnkgKyR7U09MQVJfRVhQQU5EX0tXfSBrVyAobm93ICR7dGhpcy5lbmVyZ3lDYXBhY2l0eX0ga1cgYmFzZSkuYCxcbiAgICAgIHRvbmU6ICdnb29kJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlY29tcHV0ZUZsb3dzKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIGNvbnN0IGRpc3RyaWN0cyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdkaXN0cmljdCcpO1xuICAgIGNvbnN0IGRpc3RyaWN0c09ubGluZSA9IGRpc3RyaWN0cy5maWx0ZXIoKG4pID0+ICFuLnBhbmlja2VkKS5sZW5ndGg7XG4gICAgY29uc3QgYXF1aWZlclBjdCA9IE51bWJlcigoKHRoaXMuYXF1aWZlciAvIHRoaXMuYXF1aWZlck1heCkgKiAxMDApLnRvRml4ZWQoMSkpO1xuICAgIGNvbnN0IHJlc2Vydm9pclBjdCA9IE1hdGgucm91bmQoKHRoaXMucmVzZXJ2b2lyIC8gdGhpcy5yZXNlcnZvaXJNYXgpICogMTAwKTtcbiAgICBjb25zdCBzY29yZSA9XG4gICAgICB0aGlzLmRheSAqIDEwICtcbiAgICAgIE1hdGgucm91bmQoYXF1aWZlclBjdCAqIDEyKSArXG4gICAgICB0aGlzLnN0YXRzLmF1ZGl0c0NvbXBsZXRlZCAqIDE1MCArXG4gICAgICB0aGlzLnN0YXRzLmxlYWtzUmVwYWlyZWQgKiA0MCArXG4gICAgICBkaXN0cmljdHNPbmxpbmUgKiAxMDA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIGRheTogdGhpcy5kYXksXG4gICAgICB0YXJnZXREYXlzOiBUQVJHRVRfREFZUyxcbiAgICAgIGVuZGxlc3M6IHRoaXMuZW5kbGVzcyxcbiAgICAgIHNlYXNvbjogdGhpcy5nZXRTZWFzb24oKSxcbiAgICAgIHdlYXRoZXI6IHRoaXMud2VhdGhlcixcbiAgICAgIHdlYXRoZXJEYXlzTGVmdDogdGhpcy53ZWF0aGVyRGF5c0xlZnQsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIGJ1ZGdldDogTWF0aC5yb3VuZCh0aGlzLmJ1ZGdldCksXG4gICAgICB3b3JrZm9yY2VUb3RhbDogdGhpcy5nZXRXb3JrZm9yY2VUb3RhbCgpLFxuICAgICAgd29ya2ZvcmNlQXZhaWxhYmxlOiB0aGlzLmdldFdvcmtmb3JjZUF2YWlsYWJsZSgpLFxuICAgICAgZW5lcmd5VXNlZDogdGhpcy5nZXRFbmVyZ3lVc2VkKCksXG4gICAgICBlbmVyZ3lDYXBhY2l0eTogdGhpcy5nZXRFZmZlY3RpdmVFbmVyZ3lDYXAoKSxcbiAgICAgIGFxdWlmZXI6IE1hdGgucm91bmQodGhpcy5hcXVpZmVyKSxcbiAgICAgIGFxdWlmZXJNYXg6IE1hdGgucm91bmQodGhpcy5hcXVpZmVyTWF4KSxcbiAgICAgIGFxdWlmZXJQY3QsXG4gICAgICByZWNoYXJnZVJhdGU6IHRoaXMucmVjaGFyZ2VSYXRlLFxuICAgICAgZXh0cmFjdGlvblJhdGU6IHRoaXMuZXh0cmFjdGlvblJhdGUsXG4gICAgICBuZXRBcXVpZmVyUmF0ZTogdGhpcy5uZXRBcXVpZmVyUmF0ZSxcbiAgICAgIHJlc2Vydm9pcjogTWF0aC5yb3VuZCh0aGlzLnJlc2Vydm9pciksXG4gICAgICByZXNlcnZvaXJNYXg6IHRoaXMucmVzZXJ2b2lyTWF4LFxuICAgICAgcmVzZXJ2b2lyUGN0LFxuICAgICAgZXZhcG9yYXRpb25SYXRlOiB0aGlzLmV2YXBvcmF0aW9uUmF0ZSxcbiAgICAgIHRvdGFsTGVha0xvc3M6IHRoaXMudG90YWxMZWFrTG9zcyxcbiAgICAgIGRpc3RyaWN0c09ubGluZSxcbiAgICAgIGRpc3RyaWN0c1RvdGFsOiBkaXN0cmljdHMubGVuZ3RoLFxuICAgICAgc2VsZWN0aW9uOiB0aGlzLnNlbGVjdGlvbixcbiAgICAgIG5vZGVzOiB0aGlzLm5vZGVzLFxuICAgICAgcGlwZXM6IHRoaXMucGlwZXMsXG4gICAgICBzdGF0czogeyAuLi50aGlzLnN0YXRzIH0sXG4gICAgICBzY29yZSxcbiAgICAgIGxvc3NSZWFzb246IHRoaXMubG9zc1JlYXNvbixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBVURJVF9DT1NULFxuICBERVNBTF9CVUlMRF9DT1NUUyxcbiAgRElTVFJJQ1RfUkVQQUlSX0NPU1QsXG4gIEdSQVlXQVRFUl9DT1NUUyxcbiAgR1JBWVdBVEVSX1JFQ0xBSU0sXG4gIFBJUEVfUkVQQUlSX0NPU1QsXG4gIFNPTEFSX0VYUEFORF9DT1NULFxuICBTT0xBUl9FWFBBTkRfS1csXG4gIFNXSVRDSF9DUk9QX0NPU1QsXG4gIFdFQVRIRVJfQ09ORklHLFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFdhdGVyc2hlZFNpbSB9IGZyb20gJy4uL3NpbSc7XG5pbXBvcnQgdHlwZSB7IE1hcE5vZGUsIFBpcGVFZGdlLCBTaW1TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogV2F0ZXJzaGVkU2ltO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgYWxlcnRUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZzXG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgbWlkUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pZC1yb3cnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gIHByaXZhdGUgaGludFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1waWxsJykhO1xuXG4gIHByaXZhdGUgaHVkRGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kYXknKSE7XG4gIHByaXZhdGUgaHVkV2VhdGhlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2VhdGhlcicpITtcbiAgcHJpdmF0ZSBodWRCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJ1ZGdldCcpITtcbiAgcHJpdmF0ZSBodWRXb3JrZm9yY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdvcmtmb3JjZScpITtcbiAgcHJpdmF0ZSBodWRFbmVyZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVuZXJneScpITtcblxuICBwcml2YXRlIGFxdWlmZXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FxdWlmZXItZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRBcXVpZmVyUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcXVpZmVyLXBjdCcpITtcbiAgcHJpdmF0ZSBodWROZXRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbmV0LWJhZGdlJykhO1xuICBwcml2YXRlIGh1ZFJlY2hhcmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZWNoYXJnZScpITtcbiAgcHJpdmF0ZSBodWRFeHRyYWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1leHRyYWN0JykhO1xuICBwcml2YXRlIGh1ZFJlc1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVzLXBjdCcpITtcbiAgcHJpdmF0ZSBodWRSZXNCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcy1iYXInKSE7XG4gIHByaXZhdGUgaHVkRGlzdHJpY3RzT2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpc3RyaWN0cy1vaycpITtcbiAgcHJpdmF0ZSBodWRMZWFrc0xvc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxlYWtzLWxvc3MnKSE7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0b3JDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1jYXJkJykhO1xuICBwcml2YXRlIGluc3BUeXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtdHlwZScpITtcbiAgcHJpdmF0ZSBpbnNwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC10aXRsZScpITtcbiAgcHJpdmF0ZSBpbnNwU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3Atc3RhdHVzJykhO1xuICBwcml2YXRlIGluc3BNZXRyaWNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtbWV0cmljcycpITtcbiAgcHJpdmF0ZSBpbnNwTm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLW5vdGUnKSE7XG4gIHByaXZhdGUgaW5zcEFjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1hY3Rpb25zJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuMXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLTF4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuMnggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLTJ4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZUluc3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVuZGxlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZGxlc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVuZEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmREZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1kZXNjJykhO1xuICBwcml2YXRlIGVuZFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0cycpITtcblxuICBjb25zdHJ1Y3RvcihzaW06IFdhdGVyc2hlZFNpbSwgYXVkaW86IEF1ZGlvQ29udHJvbGxlcikge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMuc2ltLm9uKCdhbGVydCcsIChwYXlsb2FkKSA9PiB0aGlzLnNob3dBbGVydChwYXlsb2FkLnRleHQsIHBheWxvYWQudG9uZSkpO1xuICAgIHRoaXMuc2ltLm9uKCdzZngnLCAobmFtZSkgPT4ge1xuICAgICAgc3dpdGNoIChuYW1lKSB7XG4gICAgICAgIGNhc2UgJ2NsaWNrJzogdGhpcy5hdWRpby5wbGF5Q2xpY2soKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3JlcGFpcic6IHRoaXMuYXVkaW8ucGxheVJlcGFpcigpOyBicmVhaztcbiAgICAgICAgY2FzZSAndXBncmFkZSc6IHRoaXMuYXVkaW8ucGxheVVwZ3JhZGUoKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2F1ZGl0JzogdGhpcy5hdWRpby5wbGF5QXVkaXQoKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2Rlc2FsJzogdGhpcy5hdWRpby5wbGF5RGVzYWwoKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2FsZXJ0JzogdGhpcy5hdWRpby5wbGF5QWxlcnQoKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3ZpY3RvcnknOiB0aGlzLmF1ZGlvLnBsYXlWaWN0b3J5KCk7IGJyZWFrO1xuICAgICAgICBjYXNlICdnYW1lb3Zlcic6IHRoaXMuYXVkaW8ucGxheUdhbWVPdmVyKCk7IGJyZWFrO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc3RhcnQoKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG5cbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wIHRvIHN0YXJ0IG9uIG1vYmlsZS9kZXNrdG9wXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkgc3RhcnRBY3Rpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuMXguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zZXRTcGVlZCgxKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bjJ4LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc2V0U3BlZWQoMik7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnJlc2V0KCdwbGF5aW5nJyk7XG4gICAgICB0aGlzLnNob3dBbGVydCgnV2F0ZXJzaGVkIHNpbXVsYXRpb24gcmVzdGFydGVkLicsICcnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNsb3NlSW5zcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNlbGVjdChudWxsKSk7XG4gICAgdGhpcy5idG5FbmRsZXNzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zaW0uY29udGludWVFbmRsZXNzKCkpO1xuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0FsZXJ0KHRleHQ6IHN0cmluZywgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2RhbmdlcicgfCAnJyk6IHZvaWQge1xuICAgIHRoaXMuYWxlcnRCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NOYW1lID0gYGFsZXJ0LWJhbm5lciAke3RvbmV9YC50cmltKCk7XG4gICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5hbGVydFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5hbGVydFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWxlcnRUaW1lciA9IG51bGw7XG4gICAgfSwgNDYwMCk7XG4gIH1cblxuICByZW5kZXIoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNFbmQgPSBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMubWlkUm93LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuXG4gICAgaWYgKGlzRW5kKSB7XG4gICAgICB0aGlzLnJlbmRlckVuZE1vZGFsKHNuYXApO1xuICAgIH1cbiAgICBpZiAoaXNUaXRsZSkgcmV0dXJuO1xuXG4gICAgLy8gVG9wIGJhciBzdGF0c1xuICAgIGNvbnN0IHNlYXNvblNob3J0ID0gc25hcC5zZWFzb24uc2xpY2UoMCwgMykudG9VcHBlckNhc2UoKTtcbiAgICBjb25zdCBnb2FsU3RyID0gc25hcC5lbmRsZXNzID8gJ0VORExFU1MnIDogYC8gJHtzbmFwLnRhcmdldERheXN9YDtcbiAgICB0aGlzLmh1ZERheS50ZXh0Q29udGVudCA9IGBEYXkgJHtzbmFwLmRheX0gJHtnb2FsU3RyfSBcdTAwQjcgJHtzZWFzb25TaG9ydH1gO1xuXG4gICAgY29uc3Qgd3AgPSBXRUFUSEVSX0NPTkZJR1tzbmFwLndlYXRoZXJdO1xuICAgIHRoaXMuaHVkV2VhdGhlci50ZXh0Q29udGVudCA9IGAke3dwLmxhYmVsfSAoJHtzbmFwLndlYXRoZXJEYXlzTGVmdH1kKWA7XG4gICAgdGhpcy5odWRXZWF0aGVyLmNsYXNzTmFtZSA9IGB3ZWF0aGVyLWJhZGdlICR7c25hcC53ZWF0aGVyID09PSAnbm9ybWFsJyA/ICcnIDogc25hcC53ZWF0aGVyfWAudHJpbSgpO1xuXG4gICAgdGhpcy5odWRCdWRnZXQudGV4dENvbnRlbnQgPSBgJCR7c25hcC5idWRnZXR9YDtcbiAgICB0aGlzLmh1ZEJ1ZGdldC5jbGFzc05hbWUgPSBgc3RhdC12YWwgJHtzbmFwLmJ1ZGdldCA8IDEyMCA/ICd3YXJuJyA6ICcnfWAudHJpbSgpO1xuXG4gICAgdGhpcy5odWRXb3JrZm9yY2UudGV4dENvbnRlbnQgPSBgJHtzbmFwLndvcmtmb3JjZUF2YWlsYWJsZX0gLyAke3NuYXAud29ya2ZvcmNlVG90YWx9YDtcbiAgICB0aGlzLmh1ZFdvcmtmb3JjZS5jbGFzc05hbWUgPSBgc3RhdC12YWwgJHtzbmFwLndvcmtmb3JjZVRvdGFsIDwgMTAgPyAnZGFuZ2VyJyA6ICcnfWAudHJpbSgpO1xuXG4gICAgdGhpcy5odWRFbmVyZ3kudGV4dENvbnRlbnQgPSBgJHtzbmFwLmVuZXJneVVzZWR9IC8gJHtzbmFwLmVuZXJneUNhcGFjaXR5fSBrV2A7XG4gICAgdGhpcy5odWRFbmVyZ3kuY2xhc3NOYW1lID0gYHN0YXQtdmFsICR7c25hcC5lbmVyZ3lVc2VkID49IHNuYXAuZW5lcmd5Q2FwYWNpdHkgPyAnd2FybicgOiAnJ31gLnRyaW0oKTtcblxuICAgIC8vIFNwZWVkIGJ1dHRvbnNcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc3BlZWQgPT09IDApO1xuICAgIHRoaXMuYnRuMXguY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gMSk7XG4gICAgdGhpcy5idG4yeC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAyKTtcblxuICAgIC8vIEFxdWlmZXIgJiBSZXNlcnZvaXIgSHlkcm9sb2dpY2FsIFBhbmVsXG4gICAgdGhpcy5hcXVpZmVyRmlsbC5zdHlsZS5oZWlnaHQgPSBgJHtNYXRoLm1heCgyLCBNYXRoLm1pbigxMDAsIHNuYXAuYXF1aWZlclBjdCkpfSVgO1xuICAgIHRoaXMuYXF1aWZlckZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnY3JpdGljYWwnLCBzbmFwLmFxdWlmZXJQY3QgPCAyNSk7XG4gICAgdGhpcy5odWRBcXVpZmVyUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5hcXVpZmVyUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICBjb25zdCBuZXRQcmVmaXggPSBzbmFwLm5ldEFxdWlmZXJSYXRlID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLmh1ZE5ldEJhZGdlLnRleHRDb250ZW50ID0gYCR7bmV0UHJlZml4fSR7c25hcC5uZXRBcXVpZmVyUmF0ZX0gTUwvZGA7XG4gICAgdGhpcy5odWROZXRCYWRnZS5zdHlsZS5jb2xvciA9IHNuYXAubmV0QXF1aWZlclJhdGUgPj0gMCA/ICcjMTM4QTYzJyA6ICcjQzkzMDJDJztcblxuICAgIHRoaXMuaHVkUmVjaGFyZ2UudGV4dENvbnRlbnQgPSBgKyR7c25hcC5yZWNoYXJnZVJhdGV9IE1ML2RgO1xuICAgIHRoaXMuaHVkRXh0cmFjdC50ZXh0Q29udGVudCA9IGAtJHtzbmFwLmV4dHJhY3Rpb25SYXRlfSBNTC9kYDtcblxuICAgIHRoaXMuaHVkUmVzUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5yZXNlcnZvaXJQY3R9JSAoLSR7c25hcC5ldmFwb3JhdGlvblJhdGV9IGV2YXApYDtcbiAgICB0aGlzLmh1ZFJlc0Jhci5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc25hcC5yZXNlcnZvaXJQY3QpKX0lYDtcbiAgICB0aGlzLmh1ZFJlc0Jhci5jbGFzc05hbWUgPSBgYmFyLWZpbGwgJHtzbmFwLnJlc2Vydm9pclBjdCA8IDIwID8gJ2RhbmdlcicgOiBzbmFwLnJlc2Vydm9pclBjdCA8IDQ1ID8gJ3dhcm4nIDogJyd9YC50cmltKCk7XG5cbiAgICB0aGlzLmh1ZERpc3RyaWN0c09rLnRleHRDb250ZW50ID0gYERpc3RyaWN0cyBPbmxpbmU6ICR7c25hcC5kaXN0cmljdHNPbmxpbmV9LyR7c25hcC5kaXN0cmljdHNUb3RhbH1gO1xuICAgIHRoaXMuaHVkTGVha3NMb3NzLnRleHRDb250ZW50ID0gYExlYWtzOiAke3NuYXAudG90YWxMZWFrTG9zcy50b0ZpeGVkKDEpfSBNTC9kYDtcblxuICAgIC8vIFNlbGVjdGlvbiBJbnNwZWN0b3IgdnMgYm90dG9tIGhpbnRcbiAgICBpZiAoIXNuYXAuc2VsZWN0aW9uKSB7XG4gICAgICB0aGlzLmluc3BlY3RvckNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhpbnRQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmluc3BlY3RvckNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhpbnRQaWxsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHNuYXAuc2VsZWN0aW9uLmtpbmQgPT09ICdub2RlJykge1xuICAgICAgICBjb25zdCBub2RlID0gc25hcC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBzbmFwLnNlbGVjdGlvbj8uaWQpO1xuICAgICAgICBpZiAobm9kZSkgdGhpcy5yZW5kZXJOb2RlSW5zcGVjdG9yKG5vZGUsIHNuYXApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcGlwZSA9IHNuYXAucGlwZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gc25hcC5zZWxlY3Rpb24/LmlkKTtcbiAgICAgICAgaWYgKHBpcGUpIHRoaXMucmVuZGVyUGlwZUluc3BlY3RvcihwaXBlLCBzbmFwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck5vZGVJbnNwZWN0b3Iobm9kZTogTWFwTm9kZSwgc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmluc3BUaXRsZS50ZXh0Q29udGVudCA9IG5vZGUubmFtZTtcbiAgICB0aGlzLmluc3BBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKG5vZGUua2luZCA9PT0gJ2Rpc3RyaWN0Jykge1xuICAgICAgdGhpcy5pbnNwVHlwZS50ZXh0Q29udGVudCA9ICdVUkJBTiBESVNUUklDVCc7XG4gICAgICBjb25zdCBzdGF0dXMgPSBub2RlLnBhbmlja2VkID8gJ0RBWSBaRVJPIFBBTklDJyA6IG5vZGUuc3VwcGx5UmF0aW8gPCAwLjYgPyAnV0FURVIgU1RSRVNTJyA6ICdTVEFCTEUnO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLnRleHRDb250ZW50ID0gc3RhdHVzO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLmNsYXNzTmFtZSA9IGBpbnNwLXN0YXR1cyAke25vZGUucGFuaWNrZWQgPyAnZGFuZ2VyJyA6IG5vZGUuc3VwcGx5UmF0aW8gPCAwLjYgPyAnd2FybicgOiAnZ29vZCd9YDtcblxuICAgICAgY29uc3QgcmVjbGFpbVBjdCA9IE1hdGgucm91bmQoKEdSQVlXQVRFUl9SRUNMQUlNW25vZGUuZ3JheXdhdGVyTGV2ZWxdID8/IDApICogMTAwKTtcbiAgICAgIGNvbnN0IGRhaWx5VGF4ID0gTWF0aC5yb3VuZChub2RlLnBvcHVsYXRpb24gKiBub2RlLnRheFBlclBvcCAqIChub2RlLnBhbmlja2VkID8gMC4zNSA6IDAuNSArIDAuNSAqIG5vZGUuc3VwcGx5UmF0aW8pKTtcblxuICAgICAgdGhpcy5pbnNwTWV0cmljcy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2VsbFwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPldhdGVyIFN1cHBseTwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiPiR7TWF0aC5yb3VuZChub2RlLnN1cHBseVJhdGlvICogMTAwKX0lPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2VsbFwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPlBpcGUgSGVhbHRoPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHtNYXRoLnJvdW5kKG5vZGUucGlwZUhlYWx0aCl9JTwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5Xb3JrZm9yY2UgLyBUYXg8L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4ke01hdGgucm91bmQobm9kZS5wb3B1bGF0aW9uKX0gXHUwMEI3ICQke2RhaWx5VGF4fS9kPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2VsbFwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPkdyYXl3YXRlciBMb29wPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+THYuJHtub2RlLmdyYXl3YXRlckxldmVsfSAoJHtyZWNsYWltUGN0fSUpPC9kaXY+PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLmluc3BOb3RlLmNsYXNzTmFtZSA9IGBpbnNwLW5vdGUgJHtub2RlLnBhbmlja2VkID8gJ2RhbmdlcicgOiAnJ31gLnRyaW0oKTtcbiAgICAgIHRoaXMuaW5zcE5vdGUudGV4dENvbnRlbnQgPSBub2RlLnBhbmlja2VkXG4gICAgICAgID8gJ1B1YmxpYyBwYW5pYyEgQ2l0aXplbnMgYXJlIGxlYXZpbmcgYW5kIGFiYW5kb25lZCBtYWlucyBhcmUgY3JhY2tpbmcgbmVhcmJ5IHBpcGVzLiBSZXBhaXIgbWFpbnMgYW5kIHJlc3RvcmUgc3VwcGx5IGltbWVkaWF0ZWx5LidcbiAgICAgICAgOiAnR3JheXdhdGVyIHJlY3ljbGluZyByZWNsYWltcyBob3VzZWhvbGQgd2F0ZXIgYmVmb3JlIGl0IGxlYXZlcyB0aGUgZGlzdHJpY3QsIHBlcm1hbmVudGx5IGxvd2VyaW5nIGFxdWlmZXIgZHJhdy4nO1xuXG4gICAgICAvLyBSZXBhaXIgbWFpbnMgYnV0dG9uXG4gICAgICBjb25zdCBuZWVkc1JlcGFpciA9IG5vZGUucGlwZUhlYWx0aCA8IDk4O1xuICAgICAgdGhpcy5hZGRBY3Rpb25CdG4oXG4gICAgICAgIG5lZWRzUmVwYWlyID8gJ1JlcGFpciBEaXN0cmljdCBNYWlucycgOiAnRGlzdHJpY3QgTWFpbnMgSW50YWN0JyxcbiAgICAgICAgbmVlZHNSZXBhaXIgPyBgJCR7RElTVFJJQ1RfUkVQQUlSX0NPU1R9IFx1MDBCNyAxIENyZXdgIDogJzEwMCUnLFxuICAgICAgICAnYW1iZXInLFxuICAgICAgICAhbmVlZHNSZXBhaXIgfHwgc25hcC5idWRnZXQgPCBESVNUUklDVF9SRVBBSVJfQ09TVCB8fCBzbmFwLndvcmtmb3JjZUF2YWlsYWJsZSA8IDEsXG4gICAgICAgICgpID0+IHRoaXMuc2ltLnJlcGFpckRpc3RyaWN0TWFpbnMobm9kZS5pZClcbiAgICAgICk7XG5cbiAgICAgIC8vIEdyYXl3YXRlciBidXR0b25cbiAgICAgIGlmIChub2RlLmdyYXl3YXRlckxldmVsIDwgMykge1xuICAgICAgICBjb25zdCBuZXh0THYgPSBub2RlLmdyYXl3YXRlckxldmVsICsgMTtcbiAgICAgICAgY29uc3QgY29zdCA9IEdSQVlXQVRFUl9DT1NUU1tuZXh0THZdID8/IDQ0MDtcbiAgICAgICAgY29uc3QgbmV4dFBjdCA9IE1hdGgucm91bmQoKEdSQVlXQVRFUl9SRUNMQUlNW25leHRMdl0gPz8gMCkgKiAxMDApO1xuICAgICAgICB0aGlzLmFkZEFjdGlvbkJ0bihcbiAgICAgICAgICBub2RlLmdyYXl3YXRlckxldmVsID09PSAwID8gYEJ1aWxkIEdyYXl3YXRlciBQbGFudCAoJHtuZXh0UGN0fSUpYCA6IGBVcGdyYWRlIEdyYXl3YXRlciBMdi4ke25leHRMdn0gKCR7bmV4dFBjdH0lKWAsXG4gICAgICAgICAgYCQke2Nvc3R9YCxcbiAgICAgICAgICAnJyxcbiAgICAgICAgICBzbmFwLmJ1ZGdldCA8IGNvc3QsXG4gICAgICAgICAgKCkgPT4gdGhpcy5zaW0udXBncmFkZUdyYXl3YXRlcihub2RlLmlkKVxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hZGRBY3Rpb25CdG4oJ0dyYXl3YXRlciBSZWN5Y2xpbmcgTWF4ZWQnLCAnNTUlIFJlY2xhaW0nLCAnZW1lcmFsZCcsIHRydWUsICgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2FncmknKSB7XG4gICAgICB0aGlzLmluc3BUeXBlLnRleHRDb250ZW50ID0gJ0FHUklDVUxUVVJBTCAvIEdPT0RTIFpPTkUnO1xuICAgICAgY29uc3Qgc3RhdHVzID0gIW5vZGUuYXVkaXRlZCA/ICdVTkFVRElURUQnIDogbm9kZS5lZmZpY2llbnQgPyAnV0FURVItV0lTRScgOiAnSElHSCBWSVJUVUFMIFdBVEVSJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy50ZXh0Q29udGVudCA9IHN0YXR1cztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy5jbGFzc05hbWUgPSBgaW5zcC1zdGF0dXMgJHshbm9kZS5hdWRpdGVkID8gJ3dhcm4nIDogbm9kZS5lZmZpY2llbnQgPyAnZ29vZCcgOiAnZGFuZ2VyJ31gO1xuXG4gICAgICBjb25zdCB3YXRlclZhbCA9ICFub2RlLmF1ZGl0ZWQgPyAnPz8/IChIaWRkZW4pJyA6IGAke25vZGUuZWZmaWNpZW50ID8gbm9kZS5lZmZpY2llbnRXYXRlciA6IG5vZGUuaGlkZGVuVmlydHVhbFdhdGVyfSBNTC9kYDtcbiAgICAgIGNvbnN0IHJldlZhbCA9IGAkJHtub2RlLmVmZmljaWVudCA/IG5vZGUuZWZmaWNpZW50UmV2ZW51ZSA6IG5vZGUuZXhwb3J0UmV2ZW51ZX0vZGA7XG5cbiAgICAgIHRoaXMuaW5zcE1ldHJpY3MuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5WaXJ0dWFsIFdhdGVyPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHt3YXRlclZhbH08L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PGRpdiBjbGFzcz1cIm0tbGJsXCI+RXhwb3J0IFJldmVudWU8L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4ke3JldlZhbH08L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCIgc3R5bGU9XCJncmlkLWNvbHVtbjpzcGFuIDJcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5DdXJyZW50IFByb2R1Y3Rpb248L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4ke25vZGUuYXVkaXRlZCA/IChub2RlLmVmZmljaWVudCA/IG5vZGUuZWZmaWNpZW50TGFiZWwgOiBub2RlLmNyb3BMYWJlbCkgOiAnRXhwb3J0IENvbW1vZGl0eSAoQXVkaXQgUmVxdWlyZWQpJ308L2Rpdj48L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIHRoaXMuaW5zcE5vdGUuY2xhc3NOYW1lID0gYGluc3Atbm90ZSAke25vZGUuYXVkaXRlZCAmJiAhbm9kZS5lZmZpY2llbnQgPyAnZGFuZ2VyJyA6ICcnfWAudHJpbSgpO1xuICAgICAgdGhpcy5pbnNwTm90ZS50ZXh0Q29udGVudCA9ICFub2RlLmF1ZGl0ZWRcbiAgICAgICAgPyAnRXhwb3J0IGNyb3BzIGFuZCB0ZXh0aWxlcyBvZnRlbiBlbWJlZCBtYXNzaXZlIGhpZGRlbiBcInZpcnR1YWwgd2F0ZXJcIiBwdW1wZWQgc3RyYWlnaHQgZnJvbSB1bmRlcmdyb3VuZCBhcXVpZmVycy4gQXVkaXQgdG8gcmV2ZWFsIHRydWUgdXNhZ2UuJ1xuICAgICAgICA6ICFub2RlLmVmZmljaWVudFxuICAgICAgICA/IGBTd2l0Y2hpbmcgdG8gJHtub2RlLmVmZmljaWVudExhYmVsfSBjdXRzIGFxdWlmZXIgZHJhdyBmcm9tICR7bm9kZS5oaWRkZW5WaXJ0dWFsV2F0ZXJ9IHRvICR7bm9kZS5lZmZpY2llbnRXYXRlcn0gTUwvZCAoLSR7bm9kZS5oaWRkZW5WaXJ0dWFsV2F0ZXIgLSBub2RlLmVmZmljaWVudFdhdGVyfSBNTC9kKSwgdHJhZGluZyAkJHtub2RlLmV4cG9ydFJldmVudWUgLSBub2RlLmVmZmljaWVudFJldmVudWV9L2QgaW4gZXhwb3J0IHRheC5gXG4gICAgICAgIDogYFdhdGVyLWVmZmljaWVudCAke25vZGUuZWZmaWNpZW50TGFiZWx9IGlzIGFjdGl2ZWx5IHByZXNlcnZpbmcgJHtub2RlLmhpZGRlblZpcnR1YWxXYXRlciAtIG5vZGUuZWZmaWNpZW50V2F0ZXJ9IE1ML2RheSBvZiBhcXVpZmVyIHdhdGVyLmA7XG5cbiAgICAgIGlmICghbm9kZS5hdWRpdGVkKSB7XG4gICAgICAgIHRoaXMuYWRkQWN0aW9uQnRuKFxuICAgICAgICAgICdSdW4gVmlydHVhbCBXYXRlciBBdWRpdCcsXG4gICAgICAgICAgYCQke0FVRElUX0NPU1R9IFx1MDBCNyAxIENyZXdgLFxuICAgICAgICAgICdhbWJlcicsXG4gICAgICAgICAgc25hcC5idWRnZXQgPCBBVURJVF9DT1NUIHx8IHNuYXAud29ya2ZvcmNlQXZhaWxhYmxlIDwgMSxcbiAgICAgICAgICAoKSA9PiB0aGlzLnNpbS5hdWRpdEFncmlab25lKG5vZGUuaWQpXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKCFub2RlLmVmZmljaWVudCkge1xuICAgICAgICB0aGlzLmFkZEFjdGlvbkJ0bihcbiAgICAgICAgICBgU3dpdGNoIHRvICR7bm9kZS5lZmZpY2llbnRMYWJlbH1gLFxuICAgICAgICAgIGAkJHtTV0lUQ0hfQ1JPUF9DT1NUfWAsXG4gICAgICAgICAgJ2VtZXJhbGQnLFxuICAgICAgICAgIHNuYXAuYnVkZ2V0IDwgU1dJVENIX0NST1BfQ09TVCxcbiAgICAgICAgICAoKSA9PiB0aGlzLnNpbS5zd2l0Y2hBZ3JpRWZmaWNpZW50KG5vZGUuaWQpXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFkZEFjdGlvbkJ0bignV2F0ZXItV2lzZSBZaWVsZCBBY3RpdmUnLCAnT3B0aW1pemVkJywgJ2VtZXJhbGQnLCB0cnVlLCAoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChub2RlLmtpbmQgPT09ICdkZXNhbCcpIHtcbiAgICAgIHRoaXMuaW5zcFR5cGUudGV4dENvbnRlbnQgPSAnQ09BU1RBTCBTT0xBUiBERVNBTElOQVRJT04nO1xuICAgICAgY29uc3Qgc3RhdHVzID0gbm9kZS5kZXNhbExldmVsID09PSAwID8gJ1VOQlVJTFQgU0lURScgOiBub2RlLmRlc2FsQWN0aXZlID8gJ09OTElORScgOiAnU1RBTkRCWSc7XG4gICAgICB0aGlzLmluc3BTdGF0dXMudGV4dENvbnRlbnQgPSBzdGF0dXM7XG4gICAgICB0aGlzLmluc3BTdGF0dXMuY2xhc3NOYW1lID0gYGluc3Atc3RhdHVzICR7bm9kZS5kZXNhbEFjdGl2ZSA/ICdnb29kJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IG91dE1sID0gbm9kZS5kZXNhbExldmVsICogbm9kZS5kZXNhbE91dHB1dFBlckxldmVsO1xuICAgICAgY29uc3Qga3dVc2UgPSBub2RlLmRlc2FsTGV2ZWwgKiBub2RlLmRlc2FsRW5lcmd5UGVyTGV2ZWw7XG5cbiAgICAgIHRoaXMuaW5zcE1ldHJpY3MuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5GcmVzaHdhdGVyIE91dHB1dDwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiPiske291dE1sfSBNTC9kPC9kaXY+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2VsbFwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPlBvd2VyIERyYXc8L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4ke2t3VXNlfSBrVzwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5QbGFudCBUaWVyPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+THYuJHtub2RlLmRlc2FsTGV2ZWx9IC8gMjwvZGl2PjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5HcmlkIEZyZWU8L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4ke01hdGgubWF4KDAsIHNuYXAuZW5lcmd5Q2FwYWNpdHkgLSBzbmFwLmVuZXJneVVzZWQpfSBrVzwvZGl2PjwvZGl2PlxuICAgICAgYDtcblxuICAgICAgdGhpcy5pbnNwTm90ZS5jbGFzc05hbWUgPSAnaW5zcC1ub3RlJztcbiAgICAgIHRoaXMuaW5zcE5vdGUudGV4dENvbnRlbnQgPVxuICAgICAgICAnU29sYXIgZGVzYWxpbmF0aW9uIGNvbnZlcnRzIHNlYXdhdGVyIGludG8gZnJlc2h3YXRlciB3aXRob3V0IGRyYWluaW5nIHRoZSBhcXVpZmVyLCBidXQgaXMgc3RyaWN0bHkgY2FwcGVkIGJ5IHlvdXIgcmVnaW9uYWwgc29sYXIga1cgYnVkZ2V0Lic7XG5cbiAgICAgIGlmIChub2RlLmRlc2FsTGV2ZWwgPiAwKSB7XG4gICAgICAgIHRoaXMuYWRkQWN0aW9uQnRuKFxuICAgICAgICAgIG5vZGUuZGVzYWxBY3RpdmUgPyAnUGF1c2UgRGVzYWxpbmF0aW9uIFVuaXQnIDogYEFjdGl2YXRlIERlc2FsaW5hdGlvbiAoJHtrd1VzZX0ga1cpYCxcbiAgICAgICAgICBub2RlLmRlc2FsQWN0aXZlID8gJ1R1cm4gT0ZGJyA6ICdUdXJuIE9OJyxcbiAgICAgICAgICBub2RlLmRlc2FsQWN0aXZlID8gJ3NlY29uZGFyeScgOiAnZW1lcmFsZCcsXG4gICAgICAgICAgZmFsc2UsXG4gICAgICAgICAgKCkgPT4gdGhpcy5zaW0udG9nZ2xlRGVzYWwobm9kZS5pZClcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUuZGVzYWxMZXZlbCA8IDIpIHtcbiAgICAgICAgY29uc3QgbmV4dEx2ID0gbm9kZS5kZXNhbExldmVsICsgMTtcbiAgICAgICAgY29uc3QgY29zdCA9IERFU0FMX0JVSUxEX0NPU1RTW25leHRMdl0gPz8gMzYwO1xuICAgICAgICB0aGlzLmFkZEFjdGlvbkJ0bihcbiAgICAgICAgICBub2RlLmRlc2FsTGV2ZWwgPT09IDAgPyAnQnVpbGQgU29sYXIgRGVzYWxpbmF0aW9uJyA6ICdVcGdyYWRlIHRvIFRpZXIgMiAoKzE2IE1ML2QpJyxcbiAgICAgICAgICBgJCR7Y29zdH1gLFxuICAgICAgICAgICcnLFxuICAgICAgICAgIHNuYXAuYnVkZ2V0IDwgY29zdCxcbiAgICAgICAgICAoKSA9PiB0aGlzLnNpbS5idWlsZE9yVXBncmFkZURlc2FsKG5vZGUuaWQpXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYWRkQWN0aW9uQnRuKFxuICAgICAgICBgRXhwYW5kIFNvbGFyIEdyaWQgKCske1NPTEFSX0VYUEFORF9LV30ga1cpYCxcbiAgICAgICAgYCQke1NPTEFSX0VYUEFORF9DT1NUfWAsXG4gICAgICAgICdzZWNvbmRhcnknLFxuICAgICAgICBzbmFwLmJ1ZGdldCA8IFNPTEFSX0VYUEFORF9DT1NULFxuICAgICAgICAoKSA9PiB0aGlzLnNpbS5leHBhbmRTb2xhckdyaWQoKVxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ3Jlc2Vydm9pcicpIHtcbiAgICAgIHRoaXMuaW5zcFR5cGUudGV4dENvbnRlbnQgPSAnU1VSRkFDRSBSRVNFUlZPSVIgJiBEQU0nO1xuICAgICAgdGhpcy5pbnNwU3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5yZXNlcnZvaXJQY3QgPCAyNSA/ICdMT1cgU1RPUkFHRScgOiAnU1VQUExZSU5HJztcbiAgICAgIHRoaXMuaW5zcFN0YXR1cy5jbGFzc05hbWUgPSBgaW5zcC1zdGF0dXMgJHtzbmFwLnJlc2Vydm9pclBjdCA8IDI1ID8gJ3dhcm4nIDogJ2dvb2QnfWA7XG5cbiAgICAgIHRoaXMuaW5zcE1ldHJpY3MuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5TdG9yYWdlIExldmVsPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHtzbmFwLnJlc2Vydm9pclBjdH0lICgke3NuYXAucmVzZXJ2b2lyfSBNTCk8L2Rpdj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PGRpdiBjbGFzcz1cIm0tbGJsXCI+RXZhcG9yYXRpb248L2Rpdj48ZGl2IGNsYXNzPVwibS12YWxcIj4tJHtzbmFwLmV2YXBvcmF0aW9uUmF0ZX0gTUwvZDwvZGl2PjwvZGl2PlxuICAgICAgYDtcblxuICAgICAgdGhpcy5pbnNwTm90ZS5jbGFzc05hbWUgPSAnaW5zcC1ub3RlJztcbiAgICAgIHRoaXMuaW5zcE5vdGUudGV4dENvbnRlbnQgPVxuICAgICAgICAnU3VyZmFjZSByZXNlcnZvaXJzIGJ1ZmZlciB0aGUgdW5kZXJncm91bmQgYXF1aWZlciwgYnV0IGxvc2Ugd2F0ZXIgcmFwaWRseSB0byBzdXJmYWNlIGV2YXBvcmF0aW9uIGR1cmluZyBEcnkgU3BlbGxzIGFuZCBIZWF0d2F2ZXMuJztcblxuICAgICAgdGhpcy5hZGRBY3Rpb25CdG4oXG4gICAgICAgIGBFeHBhbmQgUmVnaW9uYWwgU29sYXIgR3JpZCAoKyR7U09MQVJfRVhQQU5EX0tXfSBrVylgLFxuICAgICAgICBgJCR7U09MQVJfRVhQQU5EX0NPU1R9YCxcbiAgICAgICAgJ3NlY29uZGFyeScsXG4gICAgICAgIHNuYXAuYnVkZ2V0IDwgU09MQVJfRVhQQU5EX0NPU1QsXG4gICAgICAgICgpID0+IHRoaXMuc2ltLmV4cGFuZFNvbGFyR3JpZCgpXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGlwZUluc3BlY3RvcihwaXBlOiBQaXBlRWRnZSwgc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gc25hcC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBwaXBlLmZyb20pO1xuICAgIGNvbnN0IGIgPSBzbmFwLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IHBpcGUudG8pO1xuICAgIHRoaXMuaW5zcFR5cGUudGV4dENvbnRlbnQgPSAnV0FURVIgTUFJTiBTRUdNRU5UJztcbiAgICB0aGlzLmluc3BUaXRsZS50ZXh0Q29udGVudCA9IGAke2E/Lm5hbWUgPz8gcGlwZS5mcm9tfSBcdTIxOTIgJHtiPy5uYW1lID8/IHBpcGUudG99YDtcblxuICAgIGNvbnN0IGlzUmVwYWlyaW5nID0gcGlwZS5yZXBhaXJpbmdUaW1lciA+IDA7XG4gICAgY29uc3Qgc3RhdHVzID0gaXNSZXBhaXJpbmcgPyAnUkVQQUlSSU5HLi4uJyA6IHBpcGUuaGVhbHRoIDwgNDUgPyAnU0VWRVJFIExFQUsnIDogcGlwZS5oZWFsdGggPCA3NSA/ICdMRUFLSU5HJyA6ICdJTlRBQ1QnO1xuICAgIHRoaXMuaW5zcFN0YXR1cy50ZXh0Q29udGVudCA9IHN0YXR1cztcbiAgICB0aGlzLmluc3BTdGF0dXMuY2xhc3NOYW1lID0gYGluc3Atc3RhdHVzICR7aXNSZXBhaXJpbmcgPyAnZ29vZCcgOiBwaXBlLmhlYWx0aCA8IDQ1ID8gJ2RhbmdlcicgOiBwaXBlLmhlYWx0aCA8IDc1ID8gJ3dhcm4nIDogJ2dvb2QnfWA7XG5cbiAgICB0aGlzLmluc3BNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2VsbFwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPlBpcGUgSW50ZWdyaXR5PC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHtNYXRoLnJvdW5kKHBpcGUuaGVhbHRoKX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5XYXRlciBMb3NzPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+LSR7cGlwZS5sZWFrUmF0ZS50b0ZpeGVkKDEpfSBNTC9kPC9kaXY+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuaW5zcE5vdGUuY2xhc3NOYW1lID0gYGluc3Atbm90ZSAke3BpcGUuaGVhbHRoIDwgNDUgPyAnZGFuZ2VyJyA6ICcnfWAudHJpbSgpO1xuICAgIHRoaXMuaW5zcE5vdGUudGV4dENvbnRlbnQgPVxuICAgICAgJ09sZCB3YXRlciBtYWlucyBjcmFjayBmYXN0ZXIgdW5kZXIgaGVhdHdhdmUgdGhlcm1hbCBzdHJlc3MgYW5kIHdoZW4gY29ubmVjdGVkIGRpc3RyaWN0cyBmYWxsIGludG8gRGF5IFplcm8gcGFuaWMuIFBhdGNoIGxlYWtzIGVhcmx5IHRvIHNhdmUgYXF1aWZlciByZXNlcnZlcy4nO1xuXG4gICAgdGhpcy5pbnNwQWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBuZWVkc1JlcGFpciA9IHBpcGUuaGVhbHRoIDwgOTggJiYgIWlzUmVwYWlyaW5nO1xuICAgIHRoaXMuYWRkQWN0aW9uQnRuKFxuICAgICAgaXNSZXBhaXJpbmcgPyAnUmVwYWlyIENyZXcgT24gU2l0ZS4uLicgOiBuZWVkc1JlcGFpciA/ICdEaXNwYXRjaCBQaXBlIFJlcGFpciBDcmV3JyA6ICdQaXBlIFNlZ21lbnQgSW50YWN0JyxcbiAgICAgIG5lZWRzUmVwYWlyID8gYCQke1BJUEVfUkVQQUlSX0NPU1R9IFx1MDBCNyAyIENyZXdgIDogaXNSZXBhaXJpbmcgPyAnV29ya2luZycgOiAnMTAwJScsXG4gICAgICAnYW1iZXInLFxuICAgICAgIW5lZWRzUmVwYWlyIHx8IHNuYXAuYnVkZ2V0IDwgUElQRV9SRVBBSVJfQ09TVCB8fCBzbmFwLndvcmtmb3JjZUF2YWlsYWJsZSA8IDIsXG4gICAgICAoKSA9PiB0aGlzLnNpbS5yZXBhaXJQaXBlKHBpcGUuaWQpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkQWN0aW9uQnRuKFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgY29zdFRleHQ6IHN0cmluZyxcbiAgICB2YXJpYW50OiAnJyB8ICdzZWNvbmRhcnknIHwgJ2FtYmVyJyB8ICdlbWVyYWxkJyxcbiAgICBkaXNhYmxlZDogYm9vbGVhbixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJ0bi5jbGFzc05hbWUgPSBgYWN0aW9uLWJ0biAke3ZhcmlhbnR9YC50cmltKCk7XG4gICAgYnRuLmRpc2FibGVkID0gZGlzYWJsZWQ7XG4gICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke2xhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cImFjdGlvbi1jb3N0XCI+JHtjb3N0VGV4dH08L3NwYW4+YDtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnNwQWN0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmRNb2RhbChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHdvbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSB3b24gPyAnNC1TZWFzb24gV2F0ZXJzaGVkIE1pbGVzdG9uZScgOiAnUmVnaW9uYWwgSHlkcm9sb2dpY2FsIENvbGxhcHNlJztcbiAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gd29uID8gJ0RBWSBaRVJPIEFWRVJURUQnIDogJ0RBWSBaRVJPIFJFQUNIRUQnO1xuICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9IHdvblxuICAgICAgPyBgWW91IGd1aWRlZCB0aGUgd2F0ZXJzaGVkIHRocm91Z2ggYWxsICR7c25hcC50YXJnZXREYXlzfSBkYXlzIGFjcm9zcyBmb3VyIHNlYXNvbnMgd2hpbGUgc3VzdGFpbmluZyB0aGUgYW5jaWVudCB1bmRlcmdyb3VuZCBhcXVpZmVyIGF0ICR7c25hcC5hcXVpZmVyUGN0LnRvRml4ZWQoMSl9JS5gXG4gICAgICA6IHNuYXAubG9zc1JlYXNvbjtcblxuICAgIHRoaXMuZW5kU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jZWxsXCI+PGRpdiBjbGFzcz1cIm0tbGJsXCI+RGF5cyBTdXJ2aXZlZDwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiPiR7c25hcC5kYXl9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5GaW5hbCBBcXVpZmVyPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHtzbmFwLmFxdWlmZXJQY3QudG9GaXhlZCgxKX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5WaXJ0dWFsIFdhdGVyIFNhdmVkPC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCI+JHtzbmFwLnN0YXRzLnZpcnR1YWxXYXRlclNhdmVkVG90YWx9IE1MPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNlbGxcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5MZWFrcyBSZXBhaXJlZDwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiPiR7c25hcC5zdGF0cy5sZWFrc1JlcGFpcmVkfTwvZGl2PjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmJ0bkVuZGxlc3MuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXdvbik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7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V0FBVyxFQUFFLElBQUksWUFBWSxNQUFNLE9BQU8sSUFBSSxXQUFXO0FBQ3ZELFlBQUksSUFBSSxVQUFVLFNBQVMsUUFBUTtBQUNqQyxjQUFJLFdBQVcsSUFBSSxVQUFVLEVBQUU7QUFBQSxRQUNqQyxPQUFPO0FBQ0wsY0FBSSxvQkFBb0IsSUFBSSxVQUFVLEVBQUU7QUFBQSxRQUMxQztBQUFBLE1BQ0Y7QUFBQSxJQUNGLENBQUM7QUFHRCxVQUFNLG1CQUFtQixNQUFNO0FBQzdCLFlBQU0sT0FBTyxJQUFJLFlBQVk7QUFDN0IsWUFBTSxlQUFlLEtBQUssV0FBVyxZQUFZLGFBQWEsS0FBSztBQUNuRSxhQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixXQUFXLEtBQUs7QUFBQSxRQUNoQixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osS0FBSyxLQUFLO0FBQUEsUUFDVixRQUFRLEtBQUs7QUFBQSxRQUNiLFlBQVksS0FBSztBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLFFBQ25CLFNBQVMsS0FBSztBQUFBLFFBQ2QsaUJBQWlCLEtBQUs7QUFBQSxRQUN0QixRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUI7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsR0FBRyxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUyxDQUFDO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLE1BQU07QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxNQUFNLFNBQVM7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsV0FBVyxJQUFtQjtBQUM1QixZQUFJLE9BQU8sS0FBSyxFQUFFLE1BQU0sUUFBUSxHQUFHLElBQUksSUFBSTtBQUFBLE1BQzdDO0FBQUEsTUFDQSxjQUFjO0FBQ1osZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
