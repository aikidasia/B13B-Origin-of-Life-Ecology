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

  // src/geoData.ts
  var LAND_POLYGONS = [
    {
      id: "north-america",
      name: "North America",
      points: [
        [-105, 76],
        [-84, 74],
        [-74, 70],
        [-64, 65],
        [-61, 60],
        [-55, 53],
        [-53, 47],
        [-60, 45],
        [-66, 44],
        [-70, 42],
        [-74, 40],
        [-76, 35],
        [-81, 31],
        [-80, 25],
        [-82, 26],
        [-84, 30],
        [-90, 29],
        [-97, 26],
        [-96, 19],
        [-90, 21],
        [-87, 21],
        [-88, 16],
        [-83, 15],
        [-83, 9],
        [-78, 8],
        [-105, 8],
        [-105, 76]
      ]
    },
    {
      id: "cuba",
      name: "Cuba",
      points: [
        [-84.5, 22],
        [-80, 23.2],
        [-74.5, 20.4],
        [-77.5, 19.8],
        [-82.5, 21.5],
        [-84.5, 22]
      ]
    },
    {
      id: "south-america",
      name: "South America",
      points: [
        [-78, 9],
        [-72, 11.5],
        [-63, 10.5],
        [-58, 7],
        [-51, 2],
        [-48, -1],
        [-41, -3],
        [-35, -6],
        [-35, -10],
        [-38, -14],
        [-40, -21],
        [-44, -23],
        [-49, -28],
        [-54, -34],
        [-82, -34],
        [-82, 4],
        [-78, 9]
      ]
    },
    {
      id: "greenland",
      name: "Greenland",
      isGreenland: true,
      points: [
        [-44, 60],
        [-37, 65],
        [-26, 70],
        [-19, 75],
        [-21, 80],
        [-42, 82],
        [-56, 78],
        [-59, 73],
        [-54, 67],
        [-51, 62],
        [-44, 60]
      ]
    },
    {
      id: "iceland",
      name: "Iceland",
      isNorthEurope: true,
      points: [
        [-24, 65.5],
        [-19, 66.2],
        [-14, 65.4],
        [-15, 63.8],
        [-21, 63.6],
        [-24, 65.5]
      ]
    },
    {
      id: "uk-ireland",
      name: "British Isles",
      isNorthEurope: true,
      points: [
        [-6.5, 58.6],
        [-2.5, 58.5],
        [-1.5, 55.2],
        [1.6, 52.6],
        [1.2, 51.1],
        [-5.5, 50.1],
        [-5.2, 52.5],
        [-3.8, 54.4],
        [-6.5, 58.6]
      ]
    },
    {
      id: "ireland",
      name: "Ireland",
      isNorthEurope: true,
      points: [
        [-10.2, 54.2],
        [-6.2, 55.2],
        [-6, 52.2],
        [-9.8, 51.6],
        [-10.2, 54.2]
      ]
    },
    {
      id: "europe",
      name: "Europe",
      isNorthEurope: true,
      points: [
        [-9.2, 37],
        [-9.4, 43.2],
        [-1.8, 43.4],
        [-4.5, 48.4],
        [1.8, 51],
        [5.5, 53.3],
        [8.5, 54],
        [8.2, 57.2],
        [10.8, 57.7],
        [11, 55],
        [14.2, 54],
        [18.8, 54.6],
        [21, 56.8],
        [24.5, 59.5],
        [29.5, 60.2],
        [21.5, 63.5],
        [25, 65.8],
        [20.5, 63.5],
        [17.8, 59.5],
        [16, 56.2],
        [12.5, 56],
        [10.6, 59.2],
        [5.2, 59],
        [5, 62.2],
        [10.5, 64.8],
        [15, 68.5],
        [25.5, 71.2],
        [32, 69.8],
        [68, 68],
        [68, 36],
        [26, 38],
        [18.5, 40.2],
        [12.5, 42],
        [8.5, 44.3],
        [3.2, 42.8],
        [-0.5, 38.2],
        [-5.5, 36.1],
        [-9.2, 37]
      ]
    },
    {
      id: "africa",
      name: "Africa",
      isSahel: true,
      points: [
        [-6, 35.8],
        [2.5, 36.8],
        [10.5, 37.2],
        [11.5, 33.2],
        [20, 32],
        [32.5, 31.2],
        [68, 28],
        [68, -34],
        [18, -34],
        [14, -22],
        [12.2, -13],
        [9.2, -2],
        [9.5, 4],
        [2.5, 6.3],
        [-7.5, 4.5],
        [-13.5, 9.5],
        [-17.4, 14.8],
        [-16.2, 21],
        [-13.5, 27.5],
        [-9.8, 31],
        [-6, 35.8]
      ]
    }
  ];
  var MID_ATLANTIC_RIDGE = [
    [-21, 64],
    [-28, 56],
    [-32, 48],
    [-29, 39],
    [-36, 30],
    [-45, 21],
    [-44, 11],
    [-32, 2],
    [-16, -4],
    [-13, -15],
    [-14, -26]
  ];
  var SURFACE_WARM_PRIMARY = [
    [-52, 4],
    [-63, 12],
    [-74, 18.5],
    [-79.2, 24.5],
    [-78.2, 29],
    [-74.5, 34.8],
    [-66, 38.8],
    [-53, 42.5],
    [-40, 47],
    [-27, 52.5],
    [-15, 57.5],
    [-6, 62.5],
    [1, 67.5],
    [-4, 71],
    [-9, 69.5]
  ];
  var SURFACE_WARM_GYRE = [
    [-53, 42.5],
    [-38, 41],
    [-26, 35.5],
    [-21, 26.5],
    [-26, 17.5],
    [-38, 13],
    [-52, 13.5],
    [-63, 16.5]
  ];
  var SURFACE_WARM_IRMINGER = [
    [-27, 52.5],
    [-26, 59.5],
    [-33, 62.5],
    [-44, 59],
    [-51, 57.5]
  ];
  var DEEP_RETURN_PRIMARY = [
    [-9, 69.5],
    [-19, 66.8],
    [-31, 62],
    [-42, 57.5],
    [-49, 51.5],
    [-48, 44],
    [-56, 37.5],
    [-68, 32.5],
    [-71, 25],
    [-64, 18],
    [-52, 11.5],
    [-42, 4],
    [-34, -3.5],
    [-32, -13],
    [-36, -24]
  ];
  var DEEP_RETURN_LABRADOR = [
    [-51, 57.5],
    [-53, 52],
    [-48, 44]
  ];
  var SINK_ZONES = [
    { id: "gin-sink", name: "GIN Seas Sink", lon: -8.5, lat: 69.2, radiusDeg: 5.5, primary: true },
    { id: "labrador-sink", name: "Labrador Sink", lon: -50.5, lat: 57.5, radiusDeg: 3.6, primary: false }
  ];
  var REGION_STATIONS = [
    { id: "gin-seas", name: "GIN Seas Downwelling", lon: -8.5, lat: 69.2, coordsLabel: "69\xB0N 9\xB0W" },
    { id: "north-europe", name: "Northern Europe", lon: 5, lat: 57.5, coordsLabel: "58\xB0N 5\xB0E" },
    { id: "gulf-stream", name: "Gulf Stream Core", lon: -65, lat: 38.5, coordsLabel: "39\xB0N 65\xB0W" },
    { id: "itcz-sahel", name: "ITCZ / Sahel Belt", lon: -14, lat: 10.5, coordsLabel: "11\xB0N 14\xB0W" }
  ];

  // src/renderer.ts
  function sampleSpline(points, samplesPerSeg = 14) {
    if (points.length < 2) return points;
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < samplesPerSeg; s++) {
        const t = s / samplesPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const lon = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const lat = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([lon, lat]);
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }
  var OceanMapRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    consoleReservedRight = 300;
    time = 0;
    // Pre-sampled smooth current splines in lon/lat
    surfacePaths;
    deepPaths;
    ridgePath;
    // Particles
    surfaceParticles = [];
    deepParticles = [];
    ripples = [];
    frostCrystals = [];
    hoveredStationId = null;
    // Map geographic bounds
    minLon = -96;
    maxLon = 36;
    minLat = -24;
    maxLat = 78;
    constructor(canvas2) {
      this.canvas = canvas2;
      const ctx = canvas2.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.surfacePaths = [
        sampleSpline(SURFACE_WARM_PRIMARY, 16),
        sampleSpline(SURFACE_WARM_GYRE, 14),
        sampleSpline(SURFACE_WARM_IRMINGER, 14)
      ];
      this.deepPaths = [
        sampleSpline(DEEP_RETURN_PRIMARY, 16),
        sampleSpline(DEEP_RETURN_LABRADOR, 14)
      ];
      this.ridgePath = sampleSpline(MID_ATLANTIC_RIDGE, 10);
      this.initParticles();
      this.initFrostCrystals();
      this.resize();
    }
    initParticles() {
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 145; i++) {
        const pathIndex = i < 95 ? 0 : i < 125 ? 1 : 2;
        this.surfaceParticles.push({
          t: rand(),
          speedMul: 0.78 + rand() * 0.45,
          lateralOffset: (rand() - 0.5) * 16,
          size: 1.8 + rand() * 2.2,
          pathIndex
        });
      }
      for (let i = 0; i < 115; i++) {
        const pathIndex = i < 92 ? 0 : 1;
        this.deepParticles.push({
          t: rand(),
          speedMul: 0.72 + rand() * 0.42,
          lateralOffset: (rand() - 0.5) * 14,
          size: 1.6 + rand() * 2,
          pathIndex
        });
      }
    }
    initFrostCrystals() {
      let seed = 9001;
      const rand = () => {
        seed = seed * 48271 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 42; i++) {
        const lon = -26 + rand() * 54;
        const lat = 48 + rand() * 24;
        this.frostCrystals.push({
          lon,
          lat,
          radius: 9 + rand() * 17,
          rot: rand() * Math.PI,
          threshold: rand() * 0.75
        });
      }
    }
    setConsoleReservedRight(px) {
      this.consoleReservedRight = px;
    }
    setHoveredStation(id) {
      this.hoveredStationId = id;
    }
    spawnRipple(lon, lat) {
      this.ripples.push({ lon, lat, age: 0, maxAge: 1.8 });
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    /** Project [lon, lat] into canvas CSS pixel coordinates with Mercator-like aesthetic compression */
    project(lon, lat) {
      const padLeft = 18;
      const padRight = this.consoleReservedRight > 0 ? this.consoleReservedRight + 16 : 18;
      const padTop = 64;
      const padBottom = 18;
      const availW = Math.max(220, this.width - padLeft - padRight);
      const availH = Math.max(180, this.height - padTop - padBottom);
      const normX = (lon - this.minLon) / (this.maxLon - this.minLon);
      const latToY = (deg) => Math.sin(deg * Math.PI / 180) * 0.55 + deg / 90 * 0.45;
      const yMin = latToY(this.minLat);
      const yMax = latToY(this.maxLat);
      const normY = 1 - (latToY(lat) - yMin) / (yMax - yMin);
      return {
        x: padLeft + normX * availW,
        y: padTop + normY * availH
      };
    }
    hitTestMap(clientX, clientY) {
      for (const st of REGION_STATIONS) {
        const p = this.project(st.lon, st.lat);
        const dist = Math.hypot(clientX - p.x, clientY - p.y);
        if (dist <= 26) {
          return { stationId: st.id, isSink: st.id === "gin-seas" };
        }
      }
      const sink = SINK_ZONES[0];
      const sp = this.project(sink.lon, sink.lat);
      if (Math.hypot(clientX - sp.x, clientY - sp.y) <= 46) {
        return { stationId: "gin-seas", isSink: true };
      }
      return {};
    }
    render(dt, state, controls) {
      const speedMul = state.screen === "playing" ? Math.max(0.15, controls.timeSpeed) : 1;
      this.time += dt * speedMul;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawOceanBackdrop(ctx, state);
      this.drawGraticuleAndBathymetry(ctx);
      this.drawLandmasses(ctx, state);
      this.drawSahelDrought(ctx, state);
      this.drawGlacialMeltPlume(ctx, controls);
      this.drawDeepReturnStreams(ctx, dt * speedMul, state);
      this.drawSurfaceWarmStreams(ctx, dt * speedMul, state, controls);
      this.drawDownwellingSinks(ctx, state);
      this.drawWeatherAndRainfall(ctx, state);
      this.drawFreezeOverlay(ctx, state);
      this.drawRipples(ctx, dt);
      this.drawRegionStations(ctx, state);
      ctx.restore();
    }
    drawOceanBackdrop(ctx, state) {
      const grad = ctx.createRadialGradient(
        this.width * 0.42,
        this.height * 0.46,
        40,
        this.width * 0.45,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85
      );
      grad.addColorStop(0, "#071b33");
      grad.addColorStop(0.55, "#041022");
      grad.addColorStop(1, "#020711");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (state.freezeLevel > 0.05) {
        const fGrad = ctx.createRadialGradient(
          this.width * 0.52,
          this.height * 0.25,
          20,
          this.width * 0.52,
          this.height * 0.28,
          this.width * 0.48
        );
        fGrad.addColorStop(0, `rgba(165, 243, 252, ${0.18 * state.freezeLevel})`);
        fGrad.addColorStop(1, "rgba(165, 243, 252, 0)");
        ctx.fillStyle = fGrad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    drawGraticuleAndBathymetry(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (let lon = -80; lon <= 20; lon += 20) {
        const top = this.project(lon, this.maxLat);
        const bot = this.project(lon, this.minLat);
        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bot.x, bot.y);
        ctx.stroke();
      }
      for (let lat = -15; lat <= 75; lat += 15) {
        const left = this.project(this.minLon, lat);
        const right = this.project(this.maxLon, lat);
        ctx.save();
        if (lat === 0) {
          ctx.strokeStyle = "rgba(45, 212, 191, 0.22)";
          ctx.setLineDash([6, 6]);
        }
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "rgba(134, 168, 201, 0.45)";
        ctx.font = '10px "Space Mono", monospace';
        const label = lat === 0 ? "EQ" : lat > 0 ? `${lat}\xB0N` : `${Math.abs(lat)}\xB0S`;
        ctx.fillText(label, left.x + 4, left.y - 4);
      }
      ctx.beginPath();
      this.ridgePath.forEach((pt, idx) => {
        const p = this.project(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawLandmasses(ctx, state) {
      ctx.save();
      for (const poly of LAND_POLYGONS) {
        ctx.beginPath();
        poly.points.forEach((pt, idx) => {
          const p = this.project(pt[0], pt[1]);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        if (poly.isGreenland) {
          ctx.fillStyle = "#18324a";
          ctx.strokeStyle = "rgba(165, 243, 252, 0.65)";
        } else if (poly.isNorthEurope && state.freezeLevel > 0.05) {
          const f = state.freezeLevel;
          const r = Math.round(14 + f * 30);
          const g = Math.round(30 + f * 65);
          const b = Math.round(48 + f * 82);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.strokeStyle = `rgba(165, 243, 252, ${0.42 + f * 0.5})`;
        } else {
          ctx.fillStyle = "#0d1f35";
          ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
        }
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(134, 168, 201, 0.36)";
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      const labels = [
        ["NORTH AMERICA", -78, 46],
        ["GREENLAND", -41, 72],
        ["EUROPE", 14, 52],
        ["AFRICA", 8, 22],
        ["SOUTH AMERICA", -58, -10],
        ["NORTH ATLANTIC", -36, 33]
      ];
      for (const [text, lon, lat] of labels) {
        const p = this.project(lon, lat);
        ctx.fillText(text, p.x, p.y);
      }
      ctx.restore();
    }
    drawSahelDrought(ctx, state) {
      if (state.sahelRainPct >= 82) return;
      const droughtIntensity = Math.min(1, (82 - state.sahelRainPct) / 42);
      const center = this.project(-4, 14.5);
      const rx = 86;
      const ry = 30;
      ctx.save();
      const grad = ctx.createRadialGradient(center.x, center.y, 8, center.x, center.y, rx);
      grad.addColorStop(0, `rgba(245, 158, 11, ${0.38 * droughtIntensity})`);
      grad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (droughtIntensity > 0.25) {
        ctx.fillStyle = `rgba(251, 191, 36, ${0.75 * droughtIntensity})`;
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("SAHEL DRYING", center.x, center.y + 3);
      }
      ctx.restore();
    }
    drawGlacialMeltPlume(ctx, controls) {
      const meltRatio = controls.iceMelt / 0.5;
      if (meltRatio < 0.04) return;
      const origin = this.project(-30, 66);
      const maxR = 24 + meltRatio * 125;
      ctx.save();
      const grad = ctx.createRadialGradient(origin.x, origin.y, 4, origin.x, origin.y, maxR);
      grad.addColorStop(0, `rgba(165, 243, 252, ${0.42 * meltRatio})`);
      grad.addColorStop(0.55, `rgba(103, 232, 249, ${0.2 * meltRatio})`);
      grad.addColorStop(1, "rgba(103, 232, 249, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(165, 243, 252, ${0.35 * meltRatio})`;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const phase = (this.time * 0.45 + i * 0.33) % 1;
        const r = 16 + phase * maxR * 0.92;
        ctx.globalAlpha = (1 - phase) * meltRatio * 0.65;
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, r, -0.35, 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDeepReturnStreams(ctx, dt, state) {
      const flowNorm = Math.max(0.06, state.amocSv / 18.2);
      const alpha = Math.min(1, 0.25 + flowNorm * 0.72);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let pIdx = 0; pIdx < this.deepPaths.length; pIdx++) {
        const path = this.deepPaths[pIdx];
        const isPrimary = pIdx === 0;
        const baseW = (isPrimary ? 11 : 6.5) * (0.45 + flowNorm * 0.65);
        ctx.beginPath();
        path.forEach((pt, idx) => {
          const p = this.project(pt[0], pt[1]);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = `rgba(37, 99, 235, ${0.22 * alpha})`;
        ctx.lineWidth = baseW * 2.1;
        ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.52 * alpha})`;
        ctx.lineWidth = baseW * 0.7;
        ctx.setLineDash([12, 8]);
        ctx.lineDashOffset = -this.time * 32 * flowNorm;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalCompositeOperation = "lighter";
      for (const part of this.deepParticles) {
        part.t = (part.t + dt * (0.045 + flowNorm * 0.14) * part.speedMul) % 1;
        const path = this.deepPaths[part.pathIndex];
        const { pos, dir } = this.samplePathScreen(path, part.t);
        const nx = -dir.y;
        const ny = dir.x;
        const px = pos.x + nx * part.lateralOffset * 0.65;
        const py = pos.y + ny * part.lateralOffset * 0.65;
        const tailLen = (6 + flowNorm * 12) * part.speedMul;
        ctx.strokeStyle = `rgba(96, 165, 250, ${0.35 + 0.55 * alpha})`;
        ctx.lineWidth = part.size;
        ctx.beginPath();
        ctx.moveTo(px - dir.x * tailLen, py - dir.y * tailLen);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSurfaceWarmStreams(ctx, dt, state, controls) {
      const flowNorm = Math.max(0.05, state.amocSv / 18.2);
      const windBoost = 0.72 + controls.surfaceWinds * 0.28;
      const intensity = Math.min(1.15, flowNorm * windBoost);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let pIdx = 0; pIdx < this.surfacePaths.length; pIdx++) {
        const path = this.surfacePaths[pIdx];
        const isPrimary = pIdx === 0;
        const baseW = (isPrimary ? 12.5 : 6.5) * (0.38 + flowNorm * 0.72);
        const glowColor = flowNorm > 0.35 ? `rgba(255, 59, 92, ${0.18 + 0.22 * flowNorm})` : `rgba(180, 83, 120, ${0.14 + 0.16 * flowNorm})`;
        const coreColor = flowNorm > 0.35 ? `rgba(255, 110, 84, ${0.42 + 0.48 * flowNorm})` : `rgba(217, 119, 130, ${0.28 + 0.3 * flowNorm})`;
        ctx.beginPath();
        path.forEach((pt, idx) => {
          const p = this.project(pt[0], pt[1]);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = baseW * 2.3;
        ctx.stroke();
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = baseW * 0.62;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      for (const part of this.surfaceParticles) {
        part.t = (part.t + dt * (0.04 + intensity * 0.17) * part.speedMul) % 1;
        const path = this.surfacePaths[part.pathIndex];
        const { pos, dir } = this.samplePathScreen(path, part.t);
        const nx = -dir.y;
        const ny = dir.x;
        const px = pos.x + nx * part.lateralOffset * 0.65;
        const py = pos.y + ny * part.lateralOffset * 0.65;
        const tailLen = (7 + intensity * 16) * part.speedMul;
        const warmMix = 1 - part.t;
        const r = 255;
        const g = Math.round(62 + warmMix * 125 * Math.min(1, flowNorm + 0.2));
        const b = Math.round(70 + (1 - warmMix) * 75);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.32 + 0.62 * Math.min(1, flowNorm + 0.15)})`;
        ctx.lineWidth = part.size;
        ctx.beginPath();
        ctx.moveTo(px - dir.x * tailLen, py - dir.y * tailLen);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDownwellingSinks(ctx, state) {
      const flowNorm = Math.max(0.05, state.amocSv / 18.2);
      ctx.save();
      for (const sink of SINK_ZONES) {
        const p = this.project(sink.lon, sink.lat);
        const baseR = (sink.primary ? 28 : 17) * (0.45 + flowNorm * 0.65 + state.pulseBoost * 0.35);
        const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, baseR * 1.45);
        if (state.status === "collapsed") {
          grad.addColorStop(0, "rgba(165, 243, 252, 0.45)");
          grad.addColorStop(0.5, "rgba(56, 189, 248, 0.15)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        } else {
          grad.addColorStop(0, "rgba(37, 99, 235, 0.85)");
          grad.addColorStop(0.45, "rgba(56, 189, 248, 0.45)");
          grad.addColorStop(0.75, "rgba(255, 77, 109, 0.22)");
          grad.addColorStop(1, "rgba(37, 99, 235, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, baseR * 1.45, 0, Math.PI * 2);
        ctx.fill();
        const ringCount = sink.primary ? 3 : 2;
        for (let i = 0; i < ringCount; i++) {
          const phase = (this.time * (0.45 + flowNorm * 0.85) + i / ringCount) % 1;
          const r = baseR * (1.18 - phase * 0.92);
          ctx.strokeStyle = phase < 0.45 ? `rgba(255, 95, 118, ${(1 - phase) * 0.65 * flowNorm})` : `rgba(56, 189, 248, ${phase * 0.85})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(2, r), 0, Math.PI * 2);
          ctx.stroke();
        }
        const spin = this.time * (0.8 + flowNorm * 2.4);
        ctx.strokeStyle = state.status === "collapsed" ? "rgba(165, 243, 252, 0.5)" : "rgba(125, 211, 252, 0.8)";
        ctx.lineWidth = 1.6;
        for (let a = 0; a < 3; a++) {
          const startA = spin + a * Math.PI * 2 / 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, baseR * 0.55, startA, startA + 0.9);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawWeatherAndRainfall(ctx, state) {
      ctx.save();
      const leftPt = this.project(-52, state.itczLatDeg);
      const rightPt = this.project(-8, state.itczLatDeg + 1.5);
      const midX = (leftPt.x + rightPt.x) * 0.5;
      const midY = (leftPt.y + rightPt.y) * 0.5;
      ctx.beginPath();
      ctx.moveTo(leftPt.x, leftPt.y);
      ctx.quadraticCurveTo(midX, midY - 10, rightPt.x, rightPt.y);
      ctx.strokeStyle = "rgba(45, 212, 191, 0.24)";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.strokeStyle = "rgba(45, 212, 191, 0.72)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = this.time * 18;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(94, 234, 212, 0.55)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        const frac = i / 15;
        const rx = leftPt.x + (rightPt.x - leftPt.x) * frac;
        const ry = leftPt.y + (rightPt.y - leftPt.y) * frac - 6 + Math.sin(frac * Math.PI) * -5;
        const dropPhase = (this.time * 1.9 + i * 0.27) % 1;
        const dy = dropPhase * 14;
        ctx.beginPath();
        ctx.moveTo(rx - 2, ry + dy - 5);
        ctx.lineTo(rx + 2, ry + dy + 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(94, 234, 212, 0.85)";
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      const latLabel = state.itczLatDeg >= 0 ? `${state.itczLatDeg.toFixed(1)}\xB0N` : `${Math.abs(state.itczLatDeg).toFixed(1)}\xB0S`;
      ctx.fillText(`ITCZ RAIN BELT (${latLabel})`, midX, midY - 16);
      if (state.europeRainIntensity > 0.35 && state.freezeLevel < 0.7) {
        const stormAlpha = Math.min(0.65, (state.europeRainIntensity - 0.25) * (1 - state.freezeLevel * 0.7));
        const p1 = this.project(-28, 50);
        const p2 = this.project(-4, 56);
        const p3 = this.project(14, 60);
        ctx.strokeStyle = `rgba(186, 230, 253, ${stormAlpha * 0.55})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 7]);
        ctx.lineDashOffset = -this.time * 26;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(p2.x, p2.y - 12, p3.x, p3.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    drawFreezeOverlay(ctx, state) {
      if (state.freezeLevel <= 0.04) return;
      const f = state.freezeLevel;
      ctx.save();
      const center = this.project(2, 60);
      const rx = (55 + f * 155) * (this.width / 1280);
      const ry = (38 + f * 105) * (this.height / 720);
      const grad = ctx.createRadialGradient(center.x, center.y, 12, center.x, center.y, Math.max(rx, ry));
      grad.addColorStop(0, `rgba(186, 246, 255, ${0.34 * f})`);
      grad.addColorStop(0.6, `rgba(103, 232, 249, ${0.18 * f})`);
      grad.addColorStop(1, "rgba(103, 232, 249, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, rx, ry, -0.15, 0, Math.PI * 2);
      ctx.fill();
      for (const c of this.frostCrystals) {
        if (f < c.threshold) continue;
        const localAlpha = Math.min(1, (f - c.threshold) / 0.25);
        const p = this.project(c.lon, c.lat);
        const r = c.radius * (0.6 + 0.4 * localAlpha);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(c.rot + Math.sin(this.time * 0.6 + c.lon) * 0.05);
        ctx.strokeStyle = `rgba(207, 250, 254, ${0.55 * localAlpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = k * Math.PI / 3;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = k * Math.PI / 3;
          const hx = Math.cos(ang) * r * 0.5;
          const hy = Math.sin(ang) * r * 0.5;
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      if (f > 0.55) {
        const lblPt = this.project(4, 62);
        ctx.fillStyle = `rgba(224, 249, 255, ${0.95 * f})`;
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("ARCTIC FREEZE ZONE", lblPt.x, lblPt.y);
      }
      ctx.restore();
    }
    drawRipples(ctx, dt) {
      if (this.ripples.length === 0) return;
      ctx.save();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.age += dt;
        if (rp.age >= rp.maxAge) {
          this.ripples.splice(i, 1);
          continue;
        }
        const prog = rp.age / rp.maxAge;
        const p = this.project(rp.lon, rp.lat);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - prog) * 0.9})`;
        ctx.lineWidth = 2.5 * (1 - prog * 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12 + prog * 95, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRegionStations(ctx, state) {
      ctx.save();
      for (const st of REGION_STATIONS) {
        const p = this.project(st.lon, st.lat);
        const isSelected = state.selectedRegionId === st.id;
        const isHovered = this.hoveredStationId === st.id;
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2 + st.lon);
        ctx.strokeStyle = isSelected ? "#ffffff" : isHovered ? "rgba(165, 243, 252, 0.9)" : "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = isSelected ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (isSelected ? 10 : 7) + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isSelected ? "#38bdf8" : "#e2f1ff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSelected ? 4.2 : 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "left";
        const tag = st.id === "gin-seas" ? "SINK PUMP" : st.id === "north-europe" ? "N. EUROPE" : st.id === "gulf-stream" ? "GULF STREAM" : "ITCZ / SAHEL";
        const tw = ctx.measureText(tag).width + 10;
        const bx = p.x + 12;
        const by = p.y - 9;
        ctx.fillStyle = isSelected ? "rgba(14, 42, 76, 0.92)" : "rgba(5, 14, 28, 0.78)";
        ctx.strokeStyle = isSelected ? "rgba(56, 189, 248, 0.85)" : "rgba(56, 189, 248, 0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 17, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isSelected ? "#ffffff" : "#bae6fd";
        ctx.fillText(tag, bx + 5, by + 12);
      }
      ctx.restore();
    }
    samplePathScreen(path, t) {
      const fIdx = t * (path.length - 1);
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(path.length - 1, i0 + 1);
      const frac = fIdx - i0;
      const lon = path[i0][0] + (path[i1][0] - path[i0][0]) * frac;
      const lat = path[i0][1] + (path[i1][1] - path[i0][1]) * frac;
      const pos = this.project(lon, lat);
      const nextIdx = Math.min(path.length - 1, i0 + 1);
      const prevIdx = Math.max(0, nextIdx - 1);
      const pA = this.project(path[prevIdx][0], path[prevIdx][1]);
      const pB = this.project(path[nextIdx][0], path[nextIdx][1]);
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const len = Math.hypot(dx, dy) || 1;
      return { pos, dir: { x: dx / len, y: dy / len } };
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var BASELINE_CONTROLS = {
    polarSalinity: 35.2,
    iceMelt: 0.06,
    surfaceWinds: 1,
    timeSpeed: 1
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }
  var AmocSimulation = class extends eventemitter3_default {
    controls = { ...BASELINE_CONTROLS };
    state;
    alertTimer = 0;
    challengeSurgeTimer = 0;
    constructor() {
      super();
      this.state = this.createInitialState("sandbox");
    }
    createInitialState(mode) {
      return {
        screen: "title",
        mode,
        status: "nominal",
        amocSv: 18.2,
        effectiveSalinity: 34.95,
        polarDensity: 1027.65,
        europeTempC: 9.5,
        itczLatDeg: 7.5,
        sahelRainPct: 100,
        europeRainIntensity: 0.95,
        freezeLevel: 0,
        stabilityPct: 76,
        pulseBoost: 0,
        pulseCooldown: 0,
        simYears: 0,
        challengeTargetYears: 30,
        score: 0,
        collapseCount: 0,
        alertType: "none",
        alertMessage: "",
        selectedRegionId: "gin-seas"
      };
    }
    start(mode) {
      this.controls = { ...BASELINE_CONTROLS };
      this.state = this.createInitialState(mode);
      this.state.screen = "playing";
      this.alertTimer = 0;
      this.challengeSurgeTimer = 0;
    }
    resetToBaseline() {
      const screen = this.state.screen;
      const mode = this.state.mode;
      const selected = this.state.selectedRegionId;
      this.controls = { ...BASELINE_CONTROLS };
      this.state = this.createInitialState(mode);
      this.state.screen = screen;
      this.state.selectedRegionId = selected;
      this.alertTimer = 0;
      this.challengeSurgeTimer = 0;
    }
    setMode(mode) {
      this.state.mode = mode;
      if (mode === "challenge") {
        this.resetToBaseline();
        this.state.mode = "challenge";
        this.state.alertType = "warning";
        this.state.alertMessage = "MELTDOWN PROTOCOL ACTIVE \u2014 Counter Greenland melt surges to keep AMOC > 5 Sv";
        this.alertTimer = 5.5;
      } else {
        this.state.alertType = "none";
        this.state.alertMessage = "";
      }
    }
    setControls(partial) {
      if (partial.polarSalinity !== void 0) {
        this.controls.polarSalinity = clamp(partial.polarSalinity, 31, 37);
      }
      if (partial.iceMelt !== void 0) {
        this.controls.iceMelt = clamp(partial.iceMelt, 0, 0.5);
      }
      if (partial.surfaceWinds !== void 0) {
        this.controls.surfaceWinds = clamp(partial.surfaceWinds, 0.4, 1.8);
      }
      if (partial.timeSpeed !== void 0) {
        this.controls.timeSpeed = clamp(partial.timeSpeed, 0, 2);
      }
    }
    triggerSalinityPulse() {
      if (this.state.pulseCooldown > 0) return false;
      this.state.pulseBoost = 1;
      this.state.pulseCooldown = 6;
      this.emit("pulse");
      return true;
    }
    selectRegion(id) {
      this.state.selectedRegionId = id;
    }
    step(rawDt) {
      const dt = Math.min(rawDt, 0.1);
      const speed = this.state.screen === "playing" ? this.controls.timeSpeed : 1;
      const simDt = dt * speed;
      if (simDt <= 0) return;
      if (this.state.pulseBoost > 0) {
        this.state.pulseBoost = Math.max(0, this.state.pulseBoost - simDt * 0.28);
      }
      if (this.state.pulseCooldown > 0) {
        this.state.pulseCooldown = Math.max(0, this.state.pulseCooldown - simDt);
      }
      if (this.state.screen === "playing" && this.state.mode === "challenge") {
        this.state.simYears += simDt / 3;
        this.challengeSurgeTimer += simDt;
        const wave = 0.5 + 0.5 * Math.sin(this.state.simYears * 0.65);
        const forcingRate = (85e-4 + 0.011 * wave) * simDt;
        this.controls.iceMelt = clamp(this.controls.iceMelt + forcingRate, 0, 0.5);
        if (wave > 0.72) {
          this.controls.polarSalinity = clamp(this.controls.polarSalinity - 0.035 * simDt, 31, 37);
        }
        if (this.state.status === "nominal") {
          this.state.score += Math.round(simDt * 42);
        } else if (this.state.status === "weakening") {
          this.state.score += Math.round(simDt * 16);
        } else {
          this.state.score = Math.max(0, this.state.score - Math.round(simDt * 18));
        }
        if (this.state.simYears >= this.state.challengeTargetYears) {
          this.state.simYears = this.state.challengeTargetYears;
          this.state.screen = "gameover";
          this.emit("challengeComplete", this.state.score, this.state.amocSv, this.state.collapseCount);
          return;
        }
      } else if (this.state.screen === "playing") {
        this.state.simYears += simDt / 3;
      }
      const freshwaterDilution = this.controls.iceMelt * 7.2;
      const saltAdvectionFeedback = (this.state.amocSv - 14) / 18 * 0.65;
      const pulseSalinity = this.state.pulseBoost * 1.35;
      const targetSalinity = clamp(
        this.controls.polarSalinity - freshwaterDilution + saltAdvectionFeedback + pulseSalinity,
        29.2,
        38
      );
      this.state.effectiveSalinity = lerp(this.state.effectiveSalinity, targetSalinity, simDt * 1.4);
      const targetDensity = 1024 + (this.state.effectiveSalinity - 30.5) * 0.82;
      this.state.polarDensity = lerp(this.state.polarDensity, targetDensity, simDt * 1.5);
      const densityExcess = Math.max(0, this.state.polarDensity - 1026.05);
      const pumpEfficiency = densityExcess > 0.35 ? 1 : Math.pow(densityExcess / 0.35, 1.8);
      const overturningSv = densityExcess * 10.05 * pumpEfficiency;
      const windAssistSv = (this.controls.surfaceWinds - 0.4) * 3.7 * (0.35 + 0.65 * pumpEfficiency);
      const targetAmoc = clamp(overturningSv + windAssistSv + this.state.pulseBoost * 2.4, 0.8, 24);
      const responseRate = targetAmoc < this.state.amocSv ? 0.95 : 0.78;
      this.state.amocSv = lerp(this.state.amocSv, targetAmoc, simDt * responseRate);
      const prevStatus = this.state.status;
      let nextStatus = prevStatus;
      if (prevStatus === "collapsed") {
        if (this.state.amocSv >= 6.4) {
          nextStatus = this.state.amocSv >= 10.5 ? "nominal" : "weakening";
        }
      } else {
        if (this.state.amocSv < 5) {
          nextStatus = "collapsed";
        } else if (this.state.amocSv < 10.2) {
          nextStatus = "weakening";
        } else {
          nextStatus = "nominal";
        }
      }
      if (nextStatus !== prevStatus) {
        this.state.status = nextStatus;
        if (nextStatus === "collapsed") {
          this.state.collapseCount += 1;
          this.state.alertType = "freeze";
          this.state.alertMessage = "SUDDEN FREEZE EVENT \u2014 AMOC collapsed (< 5 Sv). Raise Polar Salinity or cut Ice-Melt to restart pump!";
          this.alertTimer = 0;
        } else if (prevStatus === "collapsed") {
          this.state.alertType = "restored";
          this.state.alertMessage = "CONVEYOR RESTORED \u2014 Subpolar downwelling resumed; Northern Europe thawing.";
          this.alertTimer = 4.5;
        } else if (nextStatus === "weakening") {
          this.state.alertType = "warning";
          this.state.alertMessage = "WARNING \u2014 Thermohaline sink pump weakening toward 5.0 Sv tipping point.";
          this.alertTimer = 4.5;
        } else {
          this.state.alertType = "none";
          this.state.alertMessage = "";
        }
        this.emit("statusChange", nextStatus, prevStatus);
      } else if (this.alertTimer > 0) {
        this.alertTimer -= simDt;
        if (this.alertTimer <= 0 && this.state.status !== "collapsed") {
          this.state.alertType = "none";
          this.state.alertMessage = "";
        }
      }
      const amocNorm = clamp(this.state.amocSv / 18.2, 0, 1.25);
      const targetEuropeTemp = clamp(-6.8 + amocNorm * 16.3 + (this.controls.surfaceWinds - 1) * 1.1, -7.5, 13);
      this.state.europeTempC = lerp(this.state.europeTempC, targetEuropeTemp, simDt * 0.85);
      const targetItczLat = clamp(-2.4 + amocNorm * 9.9, -3, 9.5);
      this.state.itczLatDeg = lerp(this.state.itczLatDeg, targetItczLat, simDt * 0.9);
      const targetSahelRain = clamp(36 + amocNorm * 64, 34, 115);
      this.state.sahelRainPct = lerp(this.state.sahelRainPct, targetSahelRain, simDt * 0.9);
      const targetEuroRain = clamp(0.2 + amocNorm * 0.78 * (0.7 + 0.3 * this.controls.surfaceWinds), 0.15, 1.35);
      this.state.europeRainIntensity = lerp(this.state.europeRainIntensity, targetEuroRain, simDt * 1);
      const targetFreeze = this.state.status === "collapsed" ? clamp(1 - this.state.amocSv / 5.2 * 0.25, 0.65, 1) : this.state.amocSv < 7.5 ? clamp((7.5 - this.state.amocSv) / 3.5, 0, 0.35) : 0;
      this.state.freezeLevel = lerp(this.state.freezeLevel, targetFreeze, simDt * 0.95);
      this.state.stabilityPct = clamp(this.state.amocSv / 21 * 100, 0, 100);
    }
    getRegionProbeCopy(regionId) {
      const s = this.state;
      switch (regionId) {
        case "north-europe": {
          const tempStr = `${s.europeTempC >= 0 ? "+" : ""}${s.europeTempC.toFixed(1)}\xB0C`;
          const weather = s.freezeLevel > 0.55 ? "Severe Arctic freeze! Sea ice expanding across UK & Scandinavia." : s.amocSv < 10 ? "Cooling rapidly as North Atlantic heat transport falters." : "Mild maritime climate sustained by warm Atlantic storm tracks.";
          return {
            title: "Northern Europe",
            coords: "58\xB0N 5\xB0E",
            body: `Mean Temp: ${tempStr} | Storm Track: ${Math.round(s.europeRainIntensity * 100)}%. ${weather}`
          };
        }
        case "gulf-stream": {
          const speedKts = (1.1 + s.amocSv / 18.2 * 2.9 * (0.7 + 0.3 * this.controls.surfaceWinds)).toFixed(1);
          return {
            title: "Gulf Stream Core",
            coords: "39\xB0N 65\xB0W",
            body: `Surface Flow: ${speedKts} kt | Transport: ${s.amocSv.toFixed(1)} Sv. Carries warm, salty tropical water northeastward.`
          };
        }
        case "itcz-sahel": {
          const latStr = s.itczLatDeg >= 0 ? `${s.itczLatDeg.toFixed(1)}\xB0N` : `${Math.abs(s.itczLatDeg).toFixed(1)}\xB0S`;
          const shiftNote = s.sahelRainPct < 70 ? "Rain belt displaced south \u2014 severe Sahel drought & NE Brazil flooding." : "Tropical rain belt aligned with West African monsoon.";
          return {
            title: "ITCZ / Sahel Belt",
            coords: "11\xB0N 14\xB0W",
            body: `Rain Belt: ${latStr} | Sahel Rain: ${Math.round(s.sahelRainPct)}%. ${shiftNote}`
          };
        }
        case "gin-seas":
        default: {
          const sinkState = s.status === "collapsed" ? "SINK STALLED \u2014 Fresh meltwater cap blocks deep convection." : s.status === "weakening" ? "Downwelling slowing \u2014 freshwater dilution reducing density." : "Strong dense-water plunge driving abyssal return flow.";
          return {
            title: "GIN Seas Downwelling",
            coords: "69\xB0N 9\xB0W",
            body: `Salinity: ${s.effectiveSalinity.toFixed(1)} PSU | Density: ${s.polarDensity.toFixed(1)} kg/m\xB3. ${sinkState}`
          };
        }
      }
    }
  };

  // src/ui.ts
  var HudController = class {
    callbacks;
    selectedTitleMode = "sandbox";
    consoleOpen = true;
    // DOM refs
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    controlConsole = document.getElementById("control-console");
    valAmoc = document.getElementById("val-amoc");
    valStatus = document.getElementById("val-status");
    valTemp = document.getElementById("val-temp");
    valDensity = document.getElementById("val-density");
    barTipping = document.getElementById("bar-tipping");
    cardChallenge = document.getElementById("card-challenge");
    lblChallenge = document.getElementById("lbl-challenge");
    valScore = document.getElementById("val-score");
    alertBanner = document.getElementById("alert-banner");
    probeName = document.getElementById("probe-name");
    probeCoords = document.getElementById("probe-coords");
    probeBody = document.getElementById("probe-body");
    consoleModeBadge = document.getElementById("console-mode-badge");
    sliderSalinity = document.getElementById("slider-salinity");
    sliderMelt = document.getElementById("slider-melt");
    sliderWind = document.getElementById("slider-wind");
    readoutSalinity = document.getElementById("readout-salinity");
    readoutMelt = document.getElementById("readout-melt");
    readoutWind = document.getElementById("readout-wind");
    btnMute = document.getElementById("btn-mute");
    btnMode = document.getElementById("btn-mode");
    btnDock = document.getElementById("btn-dock");
    btnPulse = document.getElementById("btn-pulse");
    btnReset = document.getElementById("btn-reset");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed2 = document.getElementById("btn-speed-2");
    presetRow = document.getElementById("preset-row");
    btnPresetMelt = document.getElementById("btn-preset-melt");
    btnPresetFreeze = document.getElementById("btn-preset-freeze");
    valItcz = document.getElementById("val-itcz");
    valSahel = document.getElementById("val-sahel");
    pickSandbox = document.getElementById("pick-sandbox");
    pickChallenge = document.getElementById("pick-challenge");
    btnStart = document.getElementById("btn-start");
    summaryTitle = document.getElementById("summary-title");
    summaryDesc = document.getElementById("summary-desc");
    summaryScore = document.getElementById("summary-score");
    summaryAmoc = document.getElementById("summary-amoc");
    btnReplay = document.getElementById("btn-replay");
    btnToSandbox = document.getElementById("btn-to-sandbox");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      this.pickSandbox.addEventListener("click", () => {
        this.selectedTitleMode = "sandbox";
        this.pickSandbox.classList.add("selected");
        this.pickChallenge.classList.remove("selected");
      });
      this.pickChallenge.addEventListener("click", () => {
        this.selectedTitleMode = "challenge";
        this.pickChallenge.classList.add("selected");
        this.pickSandbox.classList.remove("selected");
      });
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStart(this.selectedTitleMode);
      });
      this.sliderSalinity.addEventListener("input", () => {
        this.callbacks.onControlChange({ polarSalinity: parseFloat(this.sliderSalinity.value) }, true);
      });
      this.sliderMelt.addEventListener("input", () => {
        this.callbacks.onControlChange({ iceMelt: parseFloat(this.sliderMelt.value) }, true);
      });
      this.sliderWind.addEventListener("input", () => {
        this.callbacks.onControlChange({ surfaceWinds: parseFloat(this.sliderWind.value) }, true);
      });
      this.btnPulse.addEventListener("click", () => this.callbacks.onPulse());
      this.btnReset.addEventListener("click", () => this.callbacks.onReset());
      this.btnPause.addEventListener("click", () => this.callbacks.onControlChange({ timeSpeed: 0 }));
      this.btnSpeed1.addEventListener("click", () => this.callbacks.onControlChange({ timeSpeed: 1 }));
      this.btnSpeed2.addEventListener("click", () => this.callbacks.onControlChange({ timeSpeed: 2 }));
      this.btnPresetMelt.addEventListener("click", () => {
        this.callbacks.onControlChange({ polarSalinity: 34.4, iceMelt: 0.24, surfaceWinds: 0.95 });
      });
      this.btnPresetFreeze.addEventListener("click", () => {
        this.callbacks.onControlChange({ polarSalinity: 32.8, iceMelt: 0.44, surfaceWinds: 0.7 });
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
        this.btnMute.classList.toggle("active", !muted);
      });
      this.btnMode.addEventListener("click", () => {
        const next = this.btnMode.dataset.mode === "challenge" ? "sandbox" : "challenge";
        this.callbacks.onSwitchMode(next);
      });
      this.btnDock.addEventListener("click", () => {
        this.setConsoleOpen(!this.consoleOpen);
      });
      this.btnReplay.addEventListener("click", () => {
        this.summaryOverlay.classList.remove("visible");
        this.callbacks.onStart("challenge");
      });
      this.btnToSandbox.addEventListener("click", () => {
        this.summaryOverlay.classList.remove("visible");
        this.callbacks.onStart("sandbox");
      });
    }
    setConsoleOpen(open) {
      this.consoleOpen = open;
      this.controlConsole.classList.toggle("collapsed", !open);
      this.btnDock.classList.toggle("active", open);
      this.callbacks.onConsoleToggle(open);
    }
    isConsoleOpen() {
      return this.consoleOpen;
    }
    showGameplay(isMobileCompact) {
      this.titleOverlay.classList.add("hud-hidden");
      this.summaryOverlay.classList.remove("visible");
      this.hudRoot.classList.remove("hud-hidden");
      this.setConsoleOpen(!isMobileCompact || window.innerWidth >= 780);
    }
    showSummary(score, amocSv, collapses) {
      this.summaryOverlay.classList.add("visible");
      this.summaryScore.textContent = `${score}`;
      this.summaryAmoc.textContent = `${amocSv.toFixed(1)} Sv`;
      if (collapses === 0 && amocSv >= 10) {
        this.summaryTitle.textContent = "CONVEYOR STABILIZED";
        this.summaryDesc.textContent = "Outstanding oceanography! You prevented AMOC collapse and kept Northern Europe temperate through all 30 years of glacial melt surges.";
      } else if (amocSv >= 6.5) {
        this.summaryTitle.textContent = "PUMP RECOVERED";
        this.summaryDesc.textContent = `The conveyor endured ${collapses} freeze disruption(s), but your interventions restored deep-water sinking before the decade closed.`;
      } else {
        this.summaryTitle.textContent = "NORTH ATLANTIC FREEZE";
        this.summaryDesc.textContent = "Freshwater dilution stalled the thermohaline sink pump. Boost Polar Salinity and curb Glacial Ice-Melt earlier next run.";
      }
    }
    sync(state, controls) {
      this.valAmoc.textContent = `${state.amocSv.toFixed(1)} Sv`;
      this.valStatus.textContent = state.status === "nominal" ? "Nominal" : state.status === "weakening" ? "Weakening" : "Collapsed";
      this.valStatus.className = `status-pill ${state.status === "nominal" ? "" : state.status}`;
      const tempPrefix = state.europeTempC >= 0 ? "+" : "";
      this.valTemp.textContent = `${tempPrefix}${state.europeTempC.toFixed(1)}\xB0C`;
      this.valTemp.style.color = state.europeTempC <= 1 ? "#a5f3fc" : state.europeTempC < 6 ? "#ff9f43" : "#e2f1ff";
      this.valDensity.textContent = `${state.polarDensity.toFixed(1)}`;
      this.barTipping.style.width = `${Math.round(state.stabilityPct)}%`;
      const isChallenge = state.mode === "challenge";
      this.cardChallenge.style.display = isChallenge ? "flex" : "none";
      this.lblChallenge.textContent = `Yr ${Math.min(state.challengeTargetYears, Math.floor(state.simYears) + 1)} / ${state.challengeTargetYears}`;
      this.valScore.textContent = `${state.score}`;
      this.btnMode.dataset.mode = state.mode;
      this.btnMode.textContent = isChallenge ? "CHALLENGE" : "SANDBOX";
      this.consoleModeBadge.textContent = isChallenge ? "MELTDOWN" : "FREE LAB";
      this.presetRow.style.display = isChallenge ? "none" : "flex";
      if (document.activeElement !== this.sliderSalinity) {
        this.sliderSalinity.value = controls.polarSalinity.toFixed(1);
      }
      if (document.activeElement !== this.sliderMelt) {
        this.sliderMelt.value = controls.iceMelt.toFixed(2);
      }
      if (document.activeElement !== this.sliderWind) {
        this.sliderWind.value = controls.surfaceWinds.toFixed(2);
      }
      this.readoutSalinity.textContent = `${controls.polarSalinity.toFixed(1)} PSU`;
      this.readoutMelt.textContent = `${controls.iceMelt.toFixed(2)} Sv`;
      this.readoutWind.textContent = `${controls.surfaceWinds.toFixed(2)}\xD7`;
      this.btnPause.classList.toggle("active", controls.timeSpeed === 0);
      this.btnSpeed1.classList.toggle("active", controls.timeSpeed === 1);
      this.btnSpeed2.classList.toggle("active", controls.timeSpeed === 2);
      if (state.pulseCooldown > 0.1) {
        this.btnPulse.disabled = true;
        this.btnPulse.textContent = `Pulse (${Math.ceil(state.pulseCooldown)}s)`;
      } else {
        this.btnPulse.disabled = false;
        this.btnPulse.textContent = "Salinity Pulse";
      }
      const latStr = state.itczLatDeg >= 0 ? `${state.itczLatDeg.toFixed(1)}\xB0N` : `${Math.abs(state.itczLatDeg).toFixed(1)}\xB0S`;
      const itczTag = state.itczLatDeg < 3 ? "South" : "Normal";
      this.valItcz.textContent = `${latStr} \xB7 ${itczTag}`;
      this.valSahel.textContent = `${Math.round(state.sahelRainPct)}%`;
      this.valSahel.style.color = state.sahelRainPct < 70 ? "#ff9f43" : "#2dd4bf";
      if (state.alertType === "none" || !state.alertMessage) {
        this.alertBanner.className = "";
        this.alertBanner.textContent = "";
      } else {
        this.alertBanner.className = `visible ${state.alertType}`;
        this.alertBanner.textContent = state.alertMessage;
      }
      const probe = this.callbacks.getProbeCopy(state.selectedRegionId);
      this.probeName.textContent = probe.title;
      this.probeCoords.textContent = probe.coords;
      this.probeBody.textContent = probe.body;
    }
  };

  // src/main.ts
  var canvas = document.getElementById("game-canvas");
  var sim = new AmocSimulation();
  var renderer = new OceanMapRenderer(canvas);
  var audio = createAudio({
    bgmVolume: 0.38,
    sfxVolume: 0.65,
    muteStorageKey: "abyssal_heat_pump_muted",
    defaultSfxMinGapMs: 70
  });
  var audioReady = false;
  var bgmStarted = false;
  async function ensureAudioUnlocked() {
    await audio.unlock();
    if (!audioReady) {
      audioReady = true;
      await audio.load({
        bgm: "assets/audio/abyssal_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        slider: "assets/audio/sfx_slider.wav",
        pulse: "assets/audio/sfx_pulse.wav",
        warning: "assets/audio/sfx_warning.wav",
        freeze: "assets/audio/sfx_freeze.wav",
        restore: "assets/audio/sfx_restore.wav"
      });
    }
    if (!bgmStarted && !audio.isMuted()) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
    }
  }
  function updateReservedConsoleSpace() {
    const open = hud.isConsoleOpen() && sim.state.screen === "playing";
    if (!open) {
      renderer.setConsoleReservedRight(0);
    } else {
      renderer.setConsoleReservedRight(window.innerWidth <= 900 ? 252 : 300);
    }
  }
  var hud = new HudController({
    onStart: (mode) => {
      void ensureAudioUnlocked().then(() => audio.playSfx("click", { volume: 0.55 }));
      startSimulation(mode);
    },
    onControlChange: (partial, fromSlider) => {
      sim.setControls(partial);
      if (audioReady) {
        if (fromSlider) {
          audio.playSfx("slider", { volume: 0.35, jitter: 0.08, minGapMs: 95 });
        } else {
          audio.playSfx("click", { volume: 0.45 });
        }
      }
      hud.sync(sim.state, sim.controls);
    },
    onPulse: () => {
      if (sim.triggerSalinityPulse()) {
        renderer.spawnRipple(-8.5, 69.2);
        if (audioReady) audio.playSfx("pulse", { volume: 0.72 });
        navigator.vibrate?.(15);
      }
    },
    onReset: () => {
      sim.resetToBaseline();
      if (audioReady) audio.playSfx("click", { volume: 0.55 });
      hud.sync(sim.state, sim.controls);
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      if (!muted && !bgmStarted && audioReady) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
      return muted;
    },
    onSwitchMode: (mode) => {
      sim.setMode(mode);
      if (audioReady) audio.playSfx("click", { volume: 0.5 });
      hud.sync(sim.state, sim.controls);
    },
    onConsoleToggle: () => {
      updateReservedConsoleSpace();
    },
    getProbeCopy: (regionId) => sim.getRegionProbeCopy(regionId)
  });
  function startSimulation(mode = "sandbox") {
    sim.start(mode);
    hud.showGameplay(window.innerWidth <= 900 || window.innerHeight <= 500);
    updateReservedConsoleSpace();
    hud.sync(sim.state, sim.controls);
  }
  sim.on("statusChange", (status, prev) => {
    if (!audioReady) return;
    if (status === "collapsed") {
      audio.playSfx("freeze", { volume: 0.85 });
      navigator.vibrate?.(35);
    } else if (prev === "collapsed") {
      audio.playSfx("restore", { volume: 0.75 });
    } else if (status === "weakening") {
      audio.playSfx("warning", { volume: 0.65 });
    }
  });
  sim.on("challengeComplete", (score, amocSv, collapses) => {
    if (audioReady) {
      audio.playSfx(amocSv >= 6.5 ? "restore" : "freeze", { volume: 0.75 });
    }
    hud.showSummary(score, amocSv, collapses);
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (sim.state.screen !== "playing") return;
    void ensureAudioUnlocked();
    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTestMap(e.clientX - rect.left, e.clientY - rect.top);
    if (hit.stationId) {
      sim.selectRegion(hit.stationId);
      if (hit.isSink && sim.triggerSalinityPulse()) {
        renderer.spawnRipple(-8.5, 69.2);
        if (audioReady) audio.playSfx("pulse", { volume: 0.72 });
        navigator.vibrate?.(15);
      } else if (audioReady) {
        audio.playSfx("click", { volume: 0.4 });
      }
      hud.sync(sim.state, sim.controls);
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (sim.state.screen !== "playing") return;
    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTestMap(e.clientX - rect.left, e.clientY - rect.top);
    renderer.setHoveredStation(hit.stationId ?? null);
    canvas.style.cursor = hit.stationId ? "pointer" : "crosshair";
  });
  window.addEventListener("keydown", (e) => {
    if (sim.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      void ensureAudioUnlocked();
      startSimulation("sandbox");
      return;
    }
    if (sim.state.screen !== "playing") return;
    if (e.key === " ") {
      e.preventDefault();
      if (sim.triggerSalinityPulse()) {
        renderer.spawnRipple(-8.5, 69.2);
        if (audioReady) audio.playSfx("pulse", { volume: 0.72 });
      }
    } else if (e.key === "r" || e.key === "R") {
      sim.resetToBaseline();
    } else if (e.key === "p" || e.key === "P") {
      sim.setControls({ timeSpeed: sim.controls.timeSpeed === 0 ? 1 : 0 });
    } else if (e.key === "ArrowUp") {
      sim.setControls({ polarSalinity: sim.controls.polarSalinity + 0.2 });
    } else if (e.key === "ArrowDown") {
      sim.setControls({ polarSalinity: sim.controls.polarSalinity - 0.2 });
    } else if (e.key === "ArrowRight") {
      sim.setControls({ iceMelt: sim.controls.iceMelt + 0.02 });
    } else if (e.key === "ArrowLeft") {
      sim.setControls({ iceMelt: sim.controls.iceMelt - 0.02 });
    }
  });
  var prevGamepadA = false;
  function pollGamepad(dt) {
    if (sim.state.screen !== "playing" || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const axX = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
    const axY = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
    if (axX !== 0 || axY !== 0) {
      sim.setControls({
        iceMelt: sim.controls.iceMelt + axX * 0.16 * dt,
        polarSalinity: sim.controls.polarSalinity - axY * 1.4 * dt
      });
    }
    const btnA = Boolean(pad.buttons[0]?.pressed);
    if (btnA && !prevGamepadA) {
      if (sim.triggerSalinityPulse()) {
        renderer.spawnRipple(-8.5, 69.2);
        if (audioReady) audio.playSfx("pulse", { volume: 0.72 });
      }
    }
    prevGamepadA = btnA;
  }
  function handleResize() {
    renderer.resize();
    updateReservedConsoleSpace();
  }
  window.addEventListener("resize", handleResize);
  function syncWindowHandle() {
    if (!window.game) return;
    const s = sim.state;
    window.game.state = {
      screen: s.screen,
      mode: s.mode,
      score: s.score,
      lives: Math.max(0, 3 - s.collapseCount),
      player: { x: -8.5, y: 69.2 },
      amocSv: Number(s.amocSv.toFixed(2)),
      europeTempC: Number(s.europeTempC.toFixed(2)),
      polarDensity: Number(s.polarDensity.toFixed(2)),
      freezeLevel: Number(s.freezeLevel.toFixed(2)),
      status: s.status,
      simYears: Number(s.simYears.toFixed(2)),
      controls: { ...sim.controls }
    };
  }
  window.game = {
    state: {
      screen: "title",
      mode: "sandbox",
      score: 0,
      lives: 3,
      player: { x: -8.5, y: 69.2 },
      amocSv: 18.2,
      europeTempC: 9.5,
      polarDensity: 1027.65,
      freezeLevel: 0,
      status: "nominal",
      simYears: 0,
      controls: { ...sim.controls }
    },
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      hud.sync(sim.state, sim.controls);
      renderer.render(stepDt, sim.state, sim.controls);
      syncWindowHandle();
    },
    pause() {
      sim.setControls({ timeSpeed: 0 });
      hud.sync(sim.state, sim.controls);
      syncWindowHandle();
    },
    resume() {
      sim.setControls({ timeSpeed: 1 });
      hud.sync(sim.state, sim.controls);
      syncWindowHandle();
    },
    start(mode = "sandbox") {
      startSimulation(mode);
      syncWindowHandle();
    },
    setControls(partial) {
      sim.setControls(partial);
      hud.sync(sim.state, sim.controls);
      syncWindowHandle();
    },
    triggerPulse() {
      if (sim.triggerSalinityPulse()) {
        renderer.spawnRipple(-8.5, 69.2);
      }
      hud.sync(sim.state, sim.controls);
      syncWindowHandle();
    }
  };
  var lastTime = performance.now();
  var uiAccum = 0;
  function loop(now) {
    const dt = Math.min(0.1, Math.max(1e-3, (now - lastTime) / 1e3));
    lastTime = now;
    pollGamepad(dt);
    sim.step(dt);
    renderer.render(dt, sim.state, sim.controls);
    uiAccum += dt;
    if (uiAccum >= 0.08) {
      uiAccum = 0;
      hud.sync(sim.state, sim.controls);
      syncWindowHandle();
    }
    requestAnimationFrame(loop);
  }
  Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 600))
  ]).finally(() => {
    handleResize();
    hud.sync(sim.state, sim.controls);
    syncWindowHandle();
    requestAnimationFrame(loop);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZ2VvRGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgUmVnaW9uU3RhdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgdHlwZSBMb25MYXQgPSBbbnVtYmVyLCBudW1iZXJdO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhbmRQb2x5Z29uIHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBwb2ludHM6IExvbkxhdFtdO1xuICBpc05vcnRoRXVyb3BlPzogYm9vbGVhbjtcbiAgaXNHcmVlbmxhbmQ/OiBib29sZWFuO1xuICBpc1NhaGVsPzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBBdGxhbnRpYy1jZW50ZXJlZCB2ZWN0b3IgY29hc3RsaW5lcyBpbiBbbG9uZ2l0dWRlLCBsYXRpdHVkZV0gZGVncmVlcy5cbiAqIFZpZXdwb3J0IGNvdmVycyByb3VnaGx5IGxvbiBbLTk2LCArMzhdLCBsYXQgWy0yNCwgKzc4XS5cbiAqL1xuZXhwb3J0IGNvbnN0IExBTkRfUE9MWUdPTlM6IExhbmRQb2x5Z29uW10gPSBbXG4gIHtcbiAgICBpZDogJ25vcnRoLWFtZXJpY2EnLFxuICAgIG5hbWU6ICdOb3J0aCBBbWVyaWNhJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIFstMTA1LCA3Nl0sIFstODQsIDc0XSwgWy03NCwgNzBdLCBbLTY0LCA2NV0sIFstNjEsIDYwXSwgWy01NSwgNTNdLFxuICAgICAgWy01MywgNDddLCBbLTYwLCA0NV0sIFstNjYsIDQ0XSwgWy03MCwgNDJdLCBbLTc0LCA0MF0sIFstNzYsIDM1XSxcbiAgICAgIFstODEsIDMxXSwgWy04MCwgMjVdLCBbLTgyLCAyNl0sIFstODQsIDMwXSwgWy05MCwgMjldLCBbLTk3LCAyNl0sXG4gICAgICBbLTk2LCAxOV0sIFstOTAsIDIxXSwgWy04NywgMjFdLCBbLTg4LCAxNl0sIFstODMsIDE1XSwgWy04MywgOV0sXG4gICAgICBbLTc4LCA4XSwgWy0xMDUsIDhdLCBbLTEwNSwgNzZdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N1YmEnLFxuICAgIG5hbWU6ICdDdWJhJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIFstODQuNSwgMjJdLCBbLTgwLCAyMy4yXSwgWy03NC41LCAyMC40XSwgWy03Ny41LCAxOS44XSwgWy04Mi41LCAyMS41XSwgWy04NC41LCAyMl0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc291dGgtYW1lcmljYScsXG4gICAgbmFtZTogJ1NvdXRoIEFtZXJpY2EnLFxuICAgIHBvaW50czogW1xuICAgICAgWy03OCwgOV0sIFstNzIsIDExLjVdLCBbLTYzLCAxMC41XSwgWy01OCwgN10sIFstNTEsIDJdLCBbLTQ4LCAtMV0sXG4gICAgICBbLTQxLCAtM10sIFstMzUsIC02XSwgWy0zNSwgLTEwXSwgWy0zOCwgLTE0XSwgWy00MCwgLTIxXSwgWy00NCwgLTIzXSxcbiAgICAgIFstNDksIC0yOF0sIFstNTQsIC0zNF0sIFstODIsIC0zNF0sIFstODIsIDRdLCBbLTc4LCA5XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdncmVlbmxhbmQnLFxuICAgIG5hbWU6ICdHcmVlbmxhbmQnLFxuICAgIGlzR3JlZW5sYW5kOiB0cnVlLFxuICAgIHBvaW50czogW1xuICAgICAgWy00NCwgNjBdLCBbLTM3LCA2NV0sIFstMjYsIDcwXSwgWy0xOSwgNzVdLCBbLTIxLCA4MF0sIFstNDIsIDgyXSxcbiAgICAgIFstNTYsIDc4XSwgWy01OSwgNzNdLCBbLTU0LCA2N10sIFstNTEsIDYyXSwgWy00NCwgNjBdLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljZWxhbmQnLFxuICAgIG5hbWU6ICdJY2VsYW5kJyxcbiAgICBpc05vcnRoRXVyb3BlOiB0cnVlLFxuICAgIHBvaW50czogW1xuICAgICAgWy0yNCwgNjUuNV0sIFstMTksIDY2LjJdLCBbLTE0LCA2NS40XSwgWy0xNSwgNjMuOF0sIFstMjEsIDYzLjZdLCBbLTI0LCA2NS41XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1ay1pcmVsYW5kJyxcbiAgICBuYW1lOiAnQnJpdGlzaCBJc2xlcycsXG4gICAgaXNOb3J0aEV1cm9wZTogdHJ1ZSxcbiAgICBwb2ludHM6IFtcbiAgICAgIFstNi41LCA1OC42XSwgWy0yLjUsIDU4LjVdLCBbLTEuNSwgNTUuMl0sIFsxLjYsIDUyLjZdLCBbMS4yLCA1MS4xXSxcbiAgICAgIFstNS41LCA1MC4xXSwgWy01LjIsIDUyLjVdLCBbLTMuOCwgNTQuNF0sIFstNi41LCA1OC42XSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpcmVsYW5kJyxcbiAgICBuYW1lOiAnSXJlbGFuZCcsXG4gICAgaXNOb3J0aEV1cm9wZTogdHJ1ZSxcbiAgICBwb2ludHM6IFtcbiAgICAgIFstMTAuMiwgNTQuMl0sIFstNi4yLCA1NS4yXSwgWy02LjAsIDUyLjJdLCBbLTkuOCwgNTEuNl0sIFstMTAuMiwgNTQuMl0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXVyb3BlJyxcbiAgICBuYW1lOiAnRXVyb3BlJyxcbiAgICBpc05vcnRoRXVyb3BlOiB0cnVlLFxuICAgIHBvaW50czogW1xuICAgICAgWy05LjIsIDM3LjBdLCBbLTkuNCwgNDMuMl0sIFstMS44LCA0My40XSwgWy00LjUsIDQ4LjRdLCBbMS44LCA1MS4wXSxcbiAgICAgIFs1LjUsIDUzLjNdLCBbOC41LCA1NC4wXSwgWzguMiwgNTcuMl0sIFsxMC44LCA1Ny43XSwgWzExLjAsIDU1LjBdLFxuICAgICAgWzE0LjIsIDU0LjBdLCBbMTguOCwgNTQuNl0sIFsyMS4wLCA1Ni44XSwgWzI0LjUsIDU5LjVdLCBbMjkuNSwgNjAuMl0sXG4gICAgICBbMjEuNSwgNjMuNV0sIFsyNS4wLCA2NS44XSwgWzIwLjUsIDYzLjVdLCBbMTcuOCwgNTkuNV0sIFsxNi4wLCA1Ni4yXSxcbiAgICAgIFsxMi41LCA1Ni4wXSwgWzEwLjYsIDU5LjJdLCBbNS4yLCA1OS4wXSwgWzUuMCwgNjIuMl0sIFsxMC41LCA2NC44XSxcbiAgICAgIFsxNS4wLCA2OC41XSwgWzI1LjUsIDcxLjJdLCBbMzIuMCwgNjkuOF0sIFs2OC4wLCA2OC4wXSwgWzY4LjAsIDM2LjBdLFxuICAgICAgWzI2LjAsIDM4LjBdLCBbMTguNSwgNDAuMl0sIFsxMi41LCA0Mi4wXSwgWzguNSwgNDQuM10sIFszLjIsIDQyLjhdLFxuICAgICAgWy0wLjUsIDM4LjJdLCBbLTUuNSwgMzYuMV0sIFstOS4yLCAzNy4wXSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZnJpY2EnLFxuICAgIG5hbWU6ICdBZnJpY2EnLFxuICAgIGlzU2FoZWw6IHRydWUsXG4gICAgcG9pbnRzOiBbXG4gICAgICBbLTYuMCwgMzUuOF0sIFsyLjUsIDM2LjhdLCBbMTAuNSwgMzcuMl0sIFsxMS41LCAzMy4yXSwgWzIwLjAsIDMyLjBdLFxuICAgICAgWzMyLjUsIDMxLjJdLCBbNjguMCwgMjguMF0sIFs2OC4wLCAtMzQuMF0sIFsxOC4wLCAtMzQuMF0sIFsxNC4wLCAtMjIuMF0sXG4gICAgICBbMTIuMiwgLTEzLjBdLCBbOS4yLCAtMi4wXSwgWzkuNSwgNC4wXSwgWzIuNSwgNi4zXSwgWy03LjUsIDQuNV0sXG4gICAgICBbLTEzLjUsIDkuNV0sIFstMTcuNCwgMTQuOF0sIFstMTYuMiwgMjEuMF0sIFstMTMuNSwgMjcuNV0sIFstOS44LCAzMS4wXSxcbiAgICAgIFstNi4wLCAzNS44XSxcbiAgICBdLFxuICB9LFxuXTtcblxuLyoqIE1pZC1BdGxhbnRpYyBSaWRnZSBiYXRoeW1ldHJpYyB2ZWN0b3Igc3BpbmUgKi9cbmV4cG9ydCBjb25zdCBNSURfQVRMQU5USUNfUklER0U6IExvbkxhdFtdID0gW1xuICBbLTIxLCA2NF0sIFstMjgsIDU2XSwgWy0zMiwgNDhdLCBbLTI5LCAzOV0sIFstMzYsIDMwXSxcbiAgWy00NSwgMjFdLCBbLTQ0LCAxMV0sIFstMzIsIDJdLCBbLTE2LCAtNF0sIFstMTMsIC0xNV0sIFstMTQsIC0yNl0sXG5dO1xuXG4vKipcbiAqIFByaW1hcnkgd2FybSBzdXJmYWNlIGN1cnJlbnQ6IEZsb3JpZGEgQ3VycmVudCAtPiBHdWxmIFN0cmVhbSAtPiBOb3J0aCBBdGxhbnRpYyBEcmlmdCAtPiBOb3J3ZWdpYW4gQ3VycmVudCAtPiBHSU4gU2VhcyBTaW5rXG4gKi9cbmV4cG9ydCBjb25zdCBTVVJGQUNFX1dBUk1fUFJJTUFSWTogTG9uTGF0W10gPSBbXG4gIFstNTIsIDRdLCBbLTYzLCAxMl0sIFstNzQsIDE4LjVdLCBbLTc5LjIsIDI0LjVdLCBbLTc4LjIsIDI5LjBdLFxuICBbLTc0LjUsIDM0LjhdLCBbLTY2LCAzOC44XSwgWy01MywgNDIuNV0sIFstNDAsIDQ3LjBdLCBbLTI3LCA1Mi41XSxcbiAgWy0xNSwgNTcuNV0sIFstNiwgNjIuNV0sIFsxLCA2Ny41XSwgWy00LCA3MS4wXSwgWy05LCA2OS41XSxcbl07XG5cbi8qKlxuICogU2Vjb25kYXJ5IHdhcm0gc3VyZmFjZSBicmFuY2g6IElybWluZ2VyIGJyYW5jaCB0b3dhcmQgSWNlbGFuZC9MYWJyYWRvciArIFN1YnRyb3BpY2FsIEF6b3JlcyByZXR1cm5cbiAqL1xuZXhwb3J0IGNvbnN0IFNVUkZBQ0VfV0FSTV9HWVJFOiBMb25MYXRbXSA9IFtcbiAgWy01MywgNDIuNV0sIFstMzgsIDQxLjBdLCBbLTI2LCAzNS41XSwgWy0yMSwgMjYuNV0sIFstMjYsIDE3LjVdLFxuICBbLTM4LCAxMy4wXSwgWy01MiwgMTMuNV0sIFstNjMsIDE2LjVdLFxuXTtcblxuZXhwb3J0IGNvbnN0IFNVUkZBQ0VfV0FSTV9JUk1JTkdFUjogTG9uTGF0W10gPSBbXG4gIFstMjcsIDUyLjVdLCBbLTI2LCA1OS41XSwgWy0zMywgNjIuNV0sIFstNDQsIDU5LjBdLCBbLTUxLCA1Ny41XSxcbl07XG5cbi8qKlxuICogUHJpbWFyeSBkZWVwLXJldHVybiBhYnlzc2FsIGN1cnJlbnQ6IEdJTiBTZWFzIERvd253ZWxsaW5nIC0+IERlbm1hcmsgU3RyYWl0IC0+IERlZXAgV2VzdGVybiBCb3VuZGFyeSBDdXJyZW50IChEV0JDKVxuICovXG5leHBvcnQgY29uc3QgREVFUF9SRVRVUk5fUFJJTUFSWTogTG9uTGF0W10gPSBbXG4gIFstOSwgNjkuNV0sIFstMTksIDY2LjhdLCBbLTMxLCA2Mi4wXSwgWy00MiwgNTcuNV0sIFstNDksIDUxLjVdLFxuICBbLTQ4LCA0NC4wXSwgWy01NiwgMzcuNV0sIFstNjgsIDMyLjVdLCBbLTcxLCAyNS4wXSwgWy02NCwgMTguMF0sXG4gIFstNTIsIDExLjVdLCBbLTQyLCA0LjBdLCBbLTM0LCAtMy41XSwgWy0zMiwgLTEzLjBdLCBbLTM2LCAtMjQuMF0sXG5dO1xuXG4vKipcbiAqIFNlY29uZGFyeSBkZWVwLXJldHVybiBicmFuY2ggZnJvbSBMYWJyYWRvciBTZWEgc2lua1xuICovXG5leHBvcnQgY29uc3QgREVFUF9SRVRVUk5fTEFCUkFET1I6IExvbkxhdFtdID0gW1xuICBbLTUxLCA1Ny41XSwgWy01MywgNTIuMF0sIFstNDgsIDQ0LjBdLFxuXTtcblxuLyoqIFByaW1hcnkgYW5kIHNlY29uZGFyeSBkb3dud2VsbGluZyBzaW5rIGNvb3JkaW5hdGVzICovXG5leHBvcnQgY29uc3QgU0lOS19aT05FUyA9IFtcbiAgeyBpZDogJ2dpbi1zaW5rJywgbmFtZTogJ0dJTiBTZWFzIFNpbmsnLCBsb246IC04LjUsIGxhdDogNjkuMiwgcmFkaXVzRGVnOiA1LjUsIHByaW1hcnk6IHRydWUgfSxcbiAgeyBpZDogJ2xhYnJhZG9yLXNpbmsnLCBuYW1lOiAnTGFicmFkb3IgU2luaycsIGxvbjogLTUwLjUsIGxhdDogNTcuNSwgcmFkaXVzRGVnOiAzLjYsIHByaW1hcnk6IGZhbHNlIH0sXG5dO1xuXG4vKiogSW50ZXJhY3RpdmUgdGVsZW1ldHJ5IGJlYWNvbnMgb24gdGhlIG1hcCAqL1xuZXhwb3J0IGNvbnN0IFJFR0lPTl9TVEFUSU9OUzogUmVnaW9uU3RhdGlvbltdID0gW1xuICB7IGlkOiAnZ2luLXNlYXMnLCBuYW1lOiAnR0lOIFNlYXMgRG93bndlbGxpbmcnLCBsb246IC04LjUsIGxhdDogNjkuMiwgY29vcmRzTGFiZWw6ICc2OVx1MDBCME4gOVx1MDBCMFcnIH0sXG4gIHsgaWQ6ICdub3J0aC1ldXJvcGUnLCBuYW1lOiAnTm9ydGhlcm4gRXVyb3BlJywgbG9uOiA1LjAsIGxhdDogNTcuNSwgY29vcmRzTGFiZWw6ICc1OFx1MDBCME4gNVx1MDBCMEUnIH0sXG4gIHsgaWQ6ICdndWxmLXN0cmVhbScsIG5hbWU6ICdHdWxmIFN0cmVhbSBDb3JlJywgbG9uOiAtNjUuMCwgbGF0OiAzOC41LCBjb29yZHNMYWJlbDogJzM5XHUwMEIwTiA2NVx1MDBCMFcnIH0sXG4gIHsgaWQ6ICdpdGN6LXNhaGVsJywgbmFtZTogJ0lUQ1ogLyBTYWhlbCBCZWx0JywgbG9uOiAtMTQuMCwgbGF0OiAxMC41LCBjb29yZHNMYWJlbDogJzExXHUwMEIwTiAxNFx1MDBCMFcnIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIERFRVBfUkVUVVJOX0xBQlJBRE9SLFxuICBERUVQX1JFVFVSTl9QUklNQVJZLFxuICBMQU5EX1BPTFlHT05TLFxuICBMb25MYXQsXG4gIE1JRF9BVExBTlRJQ19SSURHRSxcbiAgUkVHSU9OX1NUQVRJT05TLFxuICBTSU5LX1pPTkVTLFxuICBTVVJGQUNFX1dBUk1fR1lSRSxcbiAgU1VSRkFDRV9XQVJNX0lSTUlOR0VSLFxuICBTVVJGQUNFX1dBUk1fUFJJTUFSWSxcbn0gZnJvbSAnLi9nZW9EYXRhJztcbmltcG9ydCB7IFNpbUNvbnRyb2xzLCBTaW1TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVmVjMiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvd1BhcnRpY2xlIHtcbiAgdDogbnVtYmVyO1xuICBzcGVlZE11bDogbnVtYmVyO1xuICBsYXRlcmFsT2Zmc2V0OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgcGF0aEluZGV4OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSaXBwbGVXYXZlIHtcbiAgbG9uOiBudW1iZXI7XG4gIGxhdDogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgbWF4QWdlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGcm9zdENyeXN0YWwge1xuICBsb246IG51bWJlcjtcbiAgbGF0OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdGhyZXNob2xkOiBudW1iZXI7XG59XG5cbi8qKiBTYW1wbGUgYSBzbW9vdGggQ2F0bXVsbC1Sb20gc3BsaW5lIGluIFtsb24sIGxhdF0gc3BhY2UgKi9cbmZ1bmN0aW9uIHNhbXBsZVNwbGluZShwb2ludHM6IExvbkxhdFtdLCBzYW1wbGVzUGVyU2VnID0gMTQpOiBMb25MYXRbXSB7XG4gIGlmIChwb2ludHMubGVuZ3RoIDwgMikgcmV0dXJuIHBvaW50cztcbiAgY29uc3Qgb3V0OiBMb25MYXRbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBvaW50cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBwMCA9IHBvaW50c1tNYXRoLm1heCgwLCBpIC0gMSldO1xuICAgIGNvbnN0IHAxID0gcG9pbnRzW2ldO1xuICAgIGNvbnN0IHAyID0gcG9pbnRzW2kgKyAxXTtcbiAgICBjb25zdCBwMyA9IHBvaW50c1tNYXRoLm1pbihwb2ludHMubGVuZ3RoIC0gMSwgaSArIDIpXTtcbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IHNhbXBsZXNQZXJTZWc7IHMrKykge1xuICAgICAgY29uc3QgdCA9IHMgLyBzYW1wbGVzUGVyU2VnO1xuICAgICAgY29uc3QgdDIgPSB0ICogdDtcbiAgICAgIGNvbnN0IHQzID0gdDIgKiB0O1xuICAgICAgY29uc3QgbG9uID1cbiAgICAgICAgMC41ICpcbiAgICAgICAgKDIgKiBwMVswXSArXG4gICAgICAgICAgKC1wMFswXSArIHAyWzBdKSAqIHQgK1xuICAgICAgICAgICgyICogcDBbMF0gLSA1ICogcDFbMF0gKyA0ICogcDJbMF0gLSBwM1swXSkgKiB0MiArXG4gICAgICAgICAgKC1wMFswXSArIDMgKiBwMVswXSAtIDMgKiBwMlswXSArIHAzWzBdKSAqIHQzKTtcbiAgICAgIGNvbnN0IGxhdCA9XG4gICAgICAgIDAuNSAqXG4gICAgICAgICgyICogcDFbMV0gK1xuICAgICAgICAgICgtcDBbMV0gKyBwMlsxXSkgKiB0ICtcbiAgICAgICAgICAoMiAqIHAwWzFdIC0gNSAqIHAxWzFdICsgNCAqIHAyWzFdIC0gcDNbMV0pICogdDIgK1xuICAgICAgICAgICgtcDBbMV0gKyAzICogcDFbMV0gLSAzICogcDJbMV0gKyBwM1sxXSkgKiB0Myk7XG4gICAgICBvdXQucHVzaChbbG9uLCBsYXRdKTtcbiAgICB9XG4gIH1cbiAgb3V0LnB1c2gocG9pbnRzW3BvaW50cy5sZW5ndGggLSAxXSk7XG4gIHJldHVybiBvdXQ7XG59XG5cbmV4cG9ydCBjbGFzcyBPY2Vhbk1hcFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBjb25zb2xlUmVzZXJ2ZWRSaWdodCA9IDMwMDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICAvLyBQcmUtc2FtcGxlZCBzbW9vdGggY3VycmVudCBzcGxpbmVzIGluIGxvbi9sYXRcbiAgcHJpdmF0ZSBzdXJmYWNlUGF0aHM6IExvbkxhdFtdW107XG4gIHByaXZhdGUgZGVlcFBhdGhzOiBMb25MYXRbXVtdO1xuICBwcml2YXRlIHJpZGdlUGF0aDogTG9uTGF0W107XG5cbiAgLy8gUGFydGljbGVzXG4gIHByaXZhdGUgc3VyZmFjZVBhcnRpY2xlczogRmxvd1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWVwUGFydGljbGVzOiBGbG93UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZVdhdmVbXSA9IFtdO1xuICBwcml2YXRlIGZyb3N0Q3J5c3RhbHM6IEZyb3N0Q3J5c3RhbFtdID0gW107XG4gIHByaXZhdGUgaG92ZXJlZFN0YXRpb25JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gTWFwIGdlb2dyYXBoaWMgYm91bmRzXG4gIHByaXZhdGUgcmVhZG9ubHkgbWluTG9uID0gLTk2O1xuICBwcml2YXRlIHJlYWRvbmx5IG1heExvbiA9IDM2O1xuICBwcml2YXRlIHJlYWRvbmx5IG1pbkxhdCA9IC0yNDtcbiAgcHJpdmF0ZSByZWFkb25seSBtYXhMYXQgPSA3ODtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLnN1cmZhY2VQYXRocyA9IFtcbiAgICAgIHNhbXBsZVNwbGluZShTVVJGQUNFX1dBUk1fUFJJTUFSWSwgMTYpLFxuICAgICAgc2FtcGxlU3BsaW5lKFNVUkZBQ0VfV0FSTV9HWVJFLCAxNCksXG4gICAgICBzYW1wbGVTcGxpbmUoU1VSRkFDRV9XQVJNX0lSTUlOR0VSLCAxNCksXG4gICAgXTtcbiAgICB0aGlzLmRlZXBQYXRocyA9IFtcbiAgICAgIHNhbXBsZVNwbGluZShERUVQX1JFVFVSTl9QUklNQVJZLCAxNiksXG4gICAgICBzYW1wbGVTcGxpbmUoREVFUF9SRVRVUk5fTEFCUkFET1IsIDE0KSxcbiAgICBdO1xuICAgIHRoaXMucmlkZ2VQYXRoID0gc2FtcGxlU3BsaW5lKE1JRF9BVExBTlRJQ19SSURHRSwgMTApO1xuXG4gICAgdGhpcy5pbml0UGFydGljbGVzKCk7XG4gICAgdGhpcy5pbml0RnJvc3RDcnlzdGFscygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBzZWVkZWQgUFJORyBzbyB2aXN1YWxzIGFyZSByaWNoIGFuZCBjb25zaXN0ZW50XG4gICAgbGV0IHNlZWQgPSAxMzM3O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG5cbiAgICAvLyAxNDUgd2FybSBzdXJmYWNlIGN1cnJlbnQgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDU7IGkrKykge1xuICAgICAgY29uc3QgcGF0aEluZGV4ID0gaSA8IDk1ID8gMCA6IGkgPCAxMjUgPyAxIDogMjtcbiAgICAgIHRoaXMuc3VyZmFjZVBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgdDogcmFuZCgpLFxuICAgICAgICBzcGVlZE11bDogMC43OCArIHJhbmQoKSAqIDAuNDUsXG4gICAgICAgIGxhdGVyYWxPZmZzZXQ6IChyYW5kKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHNpemU6IDEuOCArIHJhbmQoKSAqIDIuMixcbiAgICAgICAgcGF0aEluZGV4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMTE1IGRlZXAgc2FwcGhpcmUgcmV0dXJuIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTE1OyBpKyspIHtcbiAgICAgIGNvbnN0IHBhdGhJbmRleCA9IGkgPCA5MiA/IDAgOiAxO1xuICAgICAgdGhpcy5kZWVwUGFydGljbGVzLnB1c2goe1xuICAgICAgICB0OiByYW5kKCksXG4gICAgICAgIHNwZWVkTXVsOiAwLjcyICsgcmFuZCgpICogMC40MixcbiAgICAgICAgbGF0ZXJhbE9mZnNldDogKHJhbmQoKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgc2l6ZTogMS42ICsgcmFuZCgpICogMi4wLFxuICAgICAgICBwYXRoSW5kZXgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRGcm9zdENyeXN0YWxzKCk6IHZvaWQge1xuICAgIGxldCBzZWVkID0gOTAwMTtcbiAgICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgICAgc2VlZCA9IChzZWVkICogNDgyNzEpICUgMjE0NzQ4MzY0NztcbiAgICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgICB9O1xuICAgIC8vIFNwcmVhZCBjcnlzdGFscyBvdmVyIE5vcnRoZXJuIEV1cm9wZSwgVUssIEljZWxhbmQsIE5vcnRoIEF0bGFudGljXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBsb24gPSAtMjYgKyByYW5kKCkgKiA1NDtcbiAgICAgIGNvbnN0IGxhdCA9IDQ4ICsgcmFuZCgpICogMjQ7XG4gICAgICB0aGlzLmZyb3N0Q3J5c3RhbHMucHVzaCh7XG4gICAgICAgIGxvbixcbiAgICAgICAgbGF0LFxuICAgICAgICByYWRpdXM6IDkgKyByYW5kKCkgKiAxNyxcbiAgICAgICAgcm90OiByYW5kKCkgKiBNYXRoLlBJLFxuICAgICAgICB0aHJlc2hvbGQ6IHJhbmQoKSAqIDAuNzUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Q29uc29sZVJlc2VydmVkUmlnaHQocHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY29uc29sZVJlc2VydmVkUmlnaHQgPSBweDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIb3ZlcmVkU3RhdGlvbihpZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuaG92ZXJlZFN0YXRpb25JZCA9IGlkO1xuICB9XG5cbiAgcHVibGljIHNwYXduUmlwcGxlKGxvbjogbnVtYmVyLCBsYXQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgbG9uLCBsYXQsIGFnZTogMCwgbWF4QWdlOiAxLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICAvKiogUHJvamVjdCBbbG9uLCBsYXRdIGludG8gY2FudmFzIENTUyBwaXhlbCBjb29yZGluYXRlcyB3aXRoIE1lcmNhdG9yLWxpa2UgYWVzdGhldGljIGNvbXByZXNzaW9uICovXG4gIHB1YmxpYyBwcm9qZWN0KGxvbjogbnVtYmVyLCBsYXQ6IG51bWJlcik6IFZlYzIge1xuICAgIGNvbnN0IHBhZExlZnQgPSAxODtcbiAgICBjb25zdCBwYWRSaWdodCA9IHRoaXMuY29uc29sZVJlc2VydmVkUmlnaHQgPiAwID8gdGhpcy5jb25zb2xlUmVzZXJ2ZWRSaWdodCArIDE2IDogMTg7XG4gICAgY29uc3QgcGFkVG9wID0gNjQ7XG4gICAgY29uc3QgcGFkQm90dG9tID0gMTg7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHRoaXMud2lkdGggLSBwYWRMZWZ0IC0gcGFkUmlnaHQpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgdGhpcy5oZWlnaHQgLSBwYWRUb3AgLSBwYWRCb3R0b20pO1xuXG4gICAgY29uc3Qgbm9ybVggPSAobG9uIC0gdGhpcy5taW5Mb24pIC8gKHRoaXMubWF4TG9uIC0gdGhpcy5taW5Mb24pO1xuICAgIC8vIEdlbnRsZSBub24tbGluZWFyIGxhdGl0dWRlIHNjYWxpbmcgZm9yIHNsZWVrIGNhcnRvZ3JhcGhpYyBBdGxhbnRpYyBsb29rXG4gICAgY29uc3QgbGF0VG9ZID0gKGRlZzogbnVtYmVyKSA9PiBNYXRoLnNpbigoZGVnICogTWF0aC5QSSkgLyAxODApICogMC41NSArIChkZWcgLyA5MCkgKiAwLjQ1O1xuICAgIGNvbnN0IHlNaW4gPSBsYXRUb1kodGhpcy5taW5MYXQpO1xuICAgIGNvbnN0IHlNYXggPSBsYXRUb1kodGhpcy5tYXhMYXQpO1xuICAgIGNvbnN0IG5vcm1ZID0gMSAtIChsYXRUb1kobGF0KSAtIHlNaW4pIC8gKHlNYXggLSB5TWluKTtcblxuICAgIHJldHVybiB7XG4gICAgICB4OiBwYWRMZWZ0ICsgbm9ybVggKiBhdmFpbFcsXG4gICAgICB5OiBwYWRUb3AgKyBub3JtWSAqIGF2YWlsSCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGhpdFRlc3RNYXAoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHN0YXRpb25JZD86IHN0cmluZzsgaXNTaW5rPzogYm9vbGVhbiB9IHtcbiAgICAvLyBDaGVjayBzdGF0aW9ucyBmaXJzdFxuICAgIGZvciAoY29uc3Qgc3Qgb2YgUkVHSU9OX1NUQVRJT05TKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KHN0Lmxvbiwgc3QubGF0KTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGNsaWVudFggLSBwLngsIGNsaWVudFkgLSBwLnkpO1xuICAgICAgaWYgKGRpc3QgPD0gMjYpIHtcbiAgICAgICAgcmV0dXJuIHsgc3RhdGlvbklkOiBzdC5pZCwgaXNTaW5rOiBzdC5pZCA9PT0gJ2dpbi1zZWFzJyB9O1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBDaGVjayBHSU4gU2VhcyBkb3dud2VsbGluZyB6b25lXG4gICAgY29uc3Qgc2luayA9IFNJTktfWk9ORVNbMF07XG4gICAgY29uc3Qgc3AgPSB0aGlzLnByb2plY3Qoc2luay5sb24sIHNpbmsubGF0KTtcbiAgICBpZiAoTWF0aC5oeXBvdChjbGllbnRYIC0gc3AueCwgY2xpZW50WSAtIHNwLnkpIDw9IDQ2KSB7XG4gICAgICByZXR1cm4geyBzdGF0aW9uSWQ6ICdnaW4tc2VhcycsIGlzU2luazogdHJ1ZSB9O1xuICAgIH1cbiAgICByZXR1cm4ge307XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGR0OiBudW1iZXIsIHN0YXRlOiBTaW1TdGF0ZSwgY29udHJvbHM6IFNpbUNvbnRyb2xzKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlZWRNdWwgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IE1hdGgubWF4KDAuMTUsIGNvbnRyb2xzLnRpbWVTcGVlZCkgOiAxO1xuICAgIHRoaXMudGltZSArPSBkdCAqIHNwZWVkTXVsO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd09jZWFuQmFja2Ryb3AoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3R3JhdGljdWxlQW5kQmF0aHltZXRyeShjdHgpO1xuICAgIHRoaXMuZHJhd0xhbmRtYXNzZXMoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3U2FoZWxEcm91Z2h0KGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0dsYWNpYWxNZWx0UGx1bWUoY3R4LCBjb250cm9scyk7XG4gICAgdGhpcy5kcmF3RGVlcFJldHVyblN0cmVhbXMoY3R4LCBkdCAqIHNwZWVkTXVsLCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3U3VyZmFjZVdhcm1TdHJlYW1zKGN0eCwgZHQgKiBzcGVlZE11bCwgc3RhdGUsIGNvbnRyb2xzKTtcbiAgICB0aGlzLmRyYXdEb3dud2VsbGluZ1NpbmtzKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd1dlYXRoZXJBbmRSYWluZmFsbChjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdGcmVlemVPdmVybGF5KGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd1JpcHBsZXMoY3R4LCBkdCk7XG4gICAgdGhpcy5kcmF3UmVnaW9uU3RhdGlvbnMoY3R4LCBzdGF0ZSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T2NlYW5CYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjQyLFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ2LFxuICAgICAgNDAsXG4gICAgICB0aGlzLndpZHRoICogMC40NSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC44NVxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNzFiMzMnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA0MTAyMicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDIwNzExJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBjb2xkIGN5YW4gYXRtb3NwaGVyZSB3YXNoIGR1cmluZyBTdWRkZW4gRnJlZXplIEV2ZW50XG4gICAgaWYgKHN0YXRlLmZyZWV6ZUxldmVsID4gMC4wNSkge1xuICAgICAgY29uc3QgZkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUyLFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuMjUsXG4gICAgICAgIDIwLFxuICAgICAgICB0aGlzLndpZHRoICogMC41MixcbiAgICAgICAgdGhpcy5oZWlnaHQgKiAwLjI4LFxuICAgICAgICB0aGlzLndpZHRoICogMC40OFxuICAgICAgKTtcbiAgICAgIGZHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxNjUsIDI0MywgMjUyLCAkezAuMTggKiBzdGF0ZS5mcmVlemVMZXZlbH0pYCk7XG4gICAgICBmR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTY1LCAyNDMsIDI1MiwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JhdGljdWxlQW5kQmF0aHltZXRyeShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG5cbiAgICAvLyBMb25naXR1ZGUgbGluZXMgZXZlcnkgMjBcdTAwQjBcbiAgICBmb3IgKGxldCBsb24gPSAtODA7IGxvbiA8PSAyMDsgbG9uICs9IDIwKSB7XG4gICAgICBjb25zdCB0b3AgPSB0aGlzLnByb2plY3QobG9uLCB0aGlzLm1heExhdCk7XG4gICAgICBjb25zdCBib3QgPSB0aGlzLnByb2plY3QobG9uLCB0aGlzLm1pbkxhdCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRvcC54LCB0b3AueSk7XG4gICAgICBjdHgubGluZVRvKGJvdC54LCBib3QueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gTGF0aXR1ZGUgbGluZXMgZXZlcnkgMTVcdTAwQjAgKHdpdGggZXF1YXRvciBkYXNoZWQpXG4gICAgZm9yIChsZXQgbGF0ID0gLTE1OyBsYXQgPD0gNzU7IGxhdCArPSAxNSkge1xuICAgICAgY29uc3QgbGVmdCA9IHRoaXMucHJvamVjdCh0aGlzLm1pbkxvbiwgbGF0KTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5wcm9qZWN0KHRoaXMubWF4TG9uLCBsYXQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGlmIChsYXQgPT09IDApIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDUsIDIxMiwgMTkxLCAwLjIyKSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgICAgfVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhsZWZ0LngsIGxlZnQueSk7XG4gICAgICBjdHgubGluZVRvKHJpZ2h0LngsIHJpZ2h0LnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gU3VidGxlIGxhdGl0dWRlIGxhYmVsIG9uIGxlZnQgZWRnZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzNCwgMTY4LCAyMDEsIDAuNDUpJztcbiAgICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCBsYWJlbCA9IGxhdCA9PT0gMCA/ICdFUScgOiBsYXQgPiAwID8gYCR7bGF0fVx1MDBCME5gIDogYCR7TWF0aC5hYnMobGF0KX1cdTAwQjBTYDtcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbGVmdC54ICsgNCwgbGVmdC55IC0gNCk7XG4gICAgfVxuXG4gICAgLy8gTWlkLUF0bGFudGljIFJpZGdlIGJhdGh5bWV0cmljIHZlY3RvciBzcGluZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnJpZGdlUGF0aC5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KHB0WzBdLCBwdFsxXSk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgY3R4LnNldExpbmVEYXNoKFsxMCwgOF0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYW5kbWFzc2VzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcG9seSBvZiBMQU5EX1BPTFlHT05TKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBwb2x5LnBvaW50cy5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnByb2plY3QocHRbMF0sIHB0WzFdKTtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgICB9KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgLy8gRHluYW1pYyBsYW5kbWFzcyBmaWxsOiBHcmVlbmxhbmQgaXMgaWN5IHNsYXRlOyBOb3J0aGVybiBFdXJvcGUgc2hpZnRzIHRvd2FyZCBmcm9zdCBibHVlIGR1cmluZyBmcmVlemVcbiAgICAgIGlmIChwb2x5LmlzR3JlZW5sYW5kKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzE4MzI0YSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2NSwgMjQzLCAyNTIsIDAuNjUpJztcbiAgICAgIH0gZWxzZSBpZiAocG9seS5pc05vcnRoRXVyb3BlICYmIHN0YXRlLmZyZWV6ZUxldmVsID4gMC4wNSkge1xuICAgICAgICBjb25zdCBmID0gc3RhdGUuZnJlZXplTGV2ZWw7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLnJvdW5kKDE0ICsgZiAqIDMwKTtcbiAgICAgICAgY29uc3QgZyA9IE1hdGgucm91bmQoMzAgKyBmICogNjUpO1xuICAgICAgICBjb25zdCBiID0gTWF0aC5yb3VuZCg0OCArIGYgKiA4Mik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiKCR7cn0sICR7Z30sICR7Yn0pYDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTY1LCAyNDMsIDI1MiwgJHswLjQyICsgZiAqIDAuNX0pYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBkMWYzNSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40MiknO1xuICAgICAgfVxuXG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gU3VidGxlIG91dGVyIGNvYXN0YWwgc2hlbGYgZ2xvd1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDbGVhbiBnZW9ncmFwaGljIHJlZ2lvbiB3YXRlcm1hcmtzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEzNCwgMTY4LCAyMDEsIDAuMzYpJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY29uc3QgbGFiZWxzOiBBcnJheTxbc3RyaW5nLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgWydOT1JUSCBBTUVSSUNBJywgLTc4LCA0Nl0sXG4gICAgICBbJ0dSRUVOTEFORCcsIC00MSwgNzJdLFxuICAgICAgWydFVVJPUEUnLCAxNCwgNTJdLFxuICAgICAgWydBRlJJQ0EnLCA4LCAyMl0sXG4gICAgICBbJ1NPVVRIIEFNRVJJQ0EnLCAtNTgsIC0xMF0sXG4gICAgICBbJ05PUlRIIEFUTEFOVElDJywgLTM2LCAzM10sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFt0ZXh0LCBsb24sIGxhdF0gb2YgbGFiZWxzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KGxvbiwgbGF0KTtcbiAgICAgIGN0eC5maWxsVGV4dCh0ZXh0LCBwLngsIHAueSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTYWhlbERyb3VnaHQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICAgIGlmIChzdGF0ZS5zYWhlbFJhaW5QY3QgPj0gODIpIHJldHVybjtcbiAgICBjb25zdCBkcm91Z2h0SW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgKDgyIC0gc3RhdGUuc2FoZWxSYWluUGN0KSAvIDQyKTtcbiAgICBjb25zdCBjZW50ZXIgPSB0aGlzLnByb2plY3QoLTQsIDE0LjUpO1xuICAgIGNvbnN0IHJ4ID0gODY7XG4gICAgY29uc3QgcnkgPSAzMDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjZW50ZXIueCwgY2VudGVyLnksIDgsIGNlbnRlci54LCBjZW50ZXIueSwgcngpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0NSwgMTU4LCAxMSwgJHswLjM4ICogZHJvdWdodEludGVuc2l0eX0pYCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjZW50ZXIueCwgY2VudGVyLnksIHJ4LCByeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBpZiAoZHJvdWdodEludGVuc2l0eSA+IDAuMjUpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTEsIDE5MSwgMzYsICR7MC43NSAqIGRyb3VnaHRJbnRlbnNpdHl9KWA7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnU0FIRUwgRFJZSU5HJywgY2VudGVyLngsIGNlbnRlci55ICsgMyk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHbGFjaWFsTWVsdFBsdW1lKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjb250cm9sczogU2ltQ29udHJvbHMpOiB2b2lkIHtcbiAgICBjb25zdCBtZWx0UmF0aW8gPSBjb250cm9scy5pY2VNZWx0IC8gMC41O1xuICAgIGlmIChtZWx0UmF0aW8gPCAwLjA0KSByZXR1cm47XG5cbiAgICBjb25zdCBvcmlnaW4gPSB0aGlzLnByb2plY3QoLTMwLCA2Nik7XG4gICAgY29uc3QgbWF4UiA9IDI0ICsgbWVsdFJhdGlvICogMTI1O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KG9yaWdpbi54LCBvcmlnaW4ueSwgNCwgb3JpZ2luLngsIG9yaWdpbi55LCBtYXhSKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxNjUsIDI0MywgMjUyLCAkezAuNDIgKiBtZWx0UmF0aW99KWApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDEwMywgMjMyLCAyNDksICR7MC4yICogbWVsdFJhdGlvfSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMDMsIDIzMiwgMjQ5LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKG9yaWdpbi54LCBvcmlnaW4ueSwgbWF4UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBbmltYXRlZCBmcmVzaHdhdGVyIGZpbGFtZW50IGFyY3MgZHJpZnRpbmcgaW50byB0aGUgR0lOIFNlYXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxNjUsIDI0MywgMjUyLCAkezAuMzUgKiBtZWx0UmF0aW99KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcGhhc2UgPSAoKHRoaXMudGltZSAqIDAuNDUgKyBpICogMC4zMykgJSAxKTtcbiAgICAgIGNvbnN0IHIgPSAxNiArIHBoYXNlICogbWF4UiAqIDAuOTI7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAoMSAtIHBoYXNlKSAqIG1lbHRSYXRpbyAqIDAuNjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG9yaWdpbi54LCBvcmlnaW4ueSwgciwgLTAuMzUsIDEuMzUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGVlcFJldHVyblN0cmVhbXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGR0OiBudW1iZXIsIHN0YXRlOiBTaW1TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGZsb3dOb3JtID0gTWF0aC5tYXgoMC4wNiwgc3RhdGUuYW1vY1N2IC8gMTguMik7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCAwLjI1ICsgZmxvd05vcm0gKiAwLjcyKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICAvLyBHbG93aW5nIHNhcHBoaXJlIGRlZXAtcmV0dXJuIHJpYmJvbnNcbiAgICBmb3IgKGxldCBwSWR4ID0gMDsgcElkeCA8IHRoaXMuZGVlcFBhdGhzLmxlbmd0aDsgcElkeCsrKSB7XG4gICAgICBjb25zdCBwYXRoID0gdGhpcy5kZWVwUGF0aHNbcElkeF07XG4gICAgICBjb25zdCBpc1ByaW1hcnkgPSBwSWR4ID09PSAwO1xuICAgICAgY29uc3QgYmFzZVcgPSAoaXNQcmltYXJ5ID8gMTEgOiA2LjUpICogKDAuNDUgKyBmbG93Tm9ybSAqIDAuNjUpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBwYXRoLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChwdFswXSwgcHRbMV0pO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHAueCwgcC55KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHAueCwgcC55KTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBPdXRlciBhYnlzc2FsIGdsb3dcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDM3LCA5OSwgMjM1LCAkezAuMjIgKiBhbHBoYX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBiYXNlVyAqIDIuMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ29yZSBzYXBwaGlyZSB2ZWN0b3IgcmliYm9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1NiwgMTg5LCAyNDgsICR7MC41MiAqIGFscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGJhc2VXICogMC43O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsxMiwgOF0pO1xuICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMudGltZSAqIDMyICogZmxvd05vcm07XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIGFieXNzYWwgcGFydGljbGVzIGZsb3dpbmcgc291dGh3YXJkXG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcbiAgICBmb3IgKGNvbnN0IHBhcnQgb2YgdGhpcy5kZWVwUGFydGljbGVzKSB7XG4gICAgICBwYXJ0LnQgPSAocGFydC50ICsgZHQgKiAoMC4wNDUgKyBmbG93Tm9ybSAqIDAuMTQpICogcGFydC5zcGVlZE11bCkgJSAxO1xuICAgICAgY29uc3QgcGF0aCA9IHRoaXMuZGVlcFBhdGhzW3BhcnQucGF0aEluZGV4XTtcbiAgICAgIGNvbnN0IHsgcG9zLCBkaXIgfSA9IHRoaXMuc2FtcGxlUGF0aFNjcmVlbihwYXRoLCBwYXJ0LnQpO1xuICAgICAgY29uc3QgbnggPSAtZGlyLnk7XG4gICAgICBjb25zdCBueSA9IGRpci54O1xuICAgICAgY29uc3QgcHggPSBwb3MueCArIG54ICogcGFydC5sYXRlcmFsT2Zmc2V0ICogMC42NTtcbiAgICAgIGNvbnN0IHB5ID0gcG9zLnkgKyBueSAqIHBhcnQubGF0ZXJhbE9mZnNldCAqIDAuNjU7XG5cbiAgICAgIGNvbnN0IHRhaWxMZW4gPSAoNiArIGZsb3dOb3JtICogMTIpICogcGFydC5zcGVlZE11bDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDk2LCAxNjUsIDI1MCwgJHswLjM1ICsgMC41NSAqIGFscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHBhcnQuc2l6ZTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHggLSBkaXIueCAqIHRhaWxMZW4sIHB5IC0gZGlyLnkgKiB0YWlsTGVuKTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1cmZhY2VXYXJtU3RyZWFtcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBkdDogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBjb250cm9sczogU2ltQ29udHJvbHNcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZmxvd05vcm0gPSBNYXRoLm1heCgwLjA1LCBzdGF0ZS5hbW9jU3YgLyAxOC4yKTtcbiAgICBjb25zdCB3aW5kQm9vc3QgPSAwLjcyICsgY29udHJvbHMuc3VyZmFjZVdpbmRzICogMC4yODtcbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLm1pbigxLjE1LCBmbG93Tm9ybSAqIHdpbmRCb29zdCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgZm9yIChsZXQgcElkeCA9IDA7IHBJZHggPCB0aGlzLnN1cmZhY2VQYXRocy5sZW5ndGg7IHBJZHgrKykge1xuICAgICAgY29uc3QgcGF0aCA9IHRoaXMuc3VyZmFjZVBhdGhzW3BJZHhdO1xuICAgICAgY29uc3QgaXNQcmltYXJ5ID0gcElkeCA9PT0gMDtcbiAgICAgIGNvbnN0IGJhc2VXID0gKGlzUHJpbWFyeSA/IDEyLjUgOiA2LjUpICogKDAuMzggKyBmbG93Tm9ybSAqIDAuNzIpO1xuXG4gICAgICAvLyBDb2xvciBzaGlmdHMgZnJvbSBibGF6aW5nIGNyaW1zb24vYW1iZXIgKGhlYWx0aHkpIHRvIGRpbSBtdXRlZCB2aW9sZXQtYW1iZXIgKHN0YWxsZWQpXG4gICAgICBjb25zdCBnbG93Q29sb3IgPVxuICAgICAgICBmbG93Tm9ybSA+IDAuMzVcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgNTksIDkyLCAkezAuMTggKyAwLjIyICogZmxvd05vcm19KWBcbiAgICAgICAgICA6IGByZ2JhKDE4MCwgODMsIDEyMCwgJHswLjE0ICsgMC4xNiAqIGZsb3dOb3JtfSlgO1xuICAgICAgY29uc3QgY29yZUNvbG9yID1cbiAgICAgICAgZmxvd05vcm0gPiAwLjM1XG4gICAgICAgICAgPyBgcmdiYSgyNTUsIDExMCwgODQsICR7MC40MiArIDAuNDggKiBmbG93Tm9ybX0pYFxuICAgICAgICAgIDogYHJnYmEoMjE3LCAxMTksIDEzMCwgJHswLjI4ICsgMC4zICogZmxvd05vcm19KWA7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIHBhdGguZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KHB0WzBdLCBwdFsxXSk7XG4gICAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocC54LCBwLnkpO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIE91dGVyIGNyaW1zb24gYmxvb21cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdsb3dDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBiYXNlVyAqIDIuMztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQnJpZ2h0IHdhcm0gY29yZSByaWJib25cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvcmVDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBiYXNlVyAqIDAuNjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyBzdXJmYWNlIGZsb3cgc3RyZWFrc1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBwYXJ0IG9mIHRoaXMuc3VyZmFjZVBhcnRpY2xlcykge1xuICAgICAgcGFydC50ID0gKHBhcnQudCArIGR0ICogKDAuMDQgKyBpbnRlbnNpdHkgKiAwLjE3KSAqIHBhcnQuc3BlZWRNdWwpICUgMTtcbiAgICAgIGNvbnN0IHBhdGggPSB0aGlzLnN1cmZhY2VQYXRoc1twYXJ0LnBhdGhJbmRleF07XG4gICAgICBjb25zdCB7IHBvcywgZGlyIH0gPSB0aGlzLnNhbXBsZVBhdGhTY3JlZW4ocGF0aCwgcGFydC50KTtcbiAgICAgIGNvbnN0IG54ID0gLWRpci55O1xuICAgICAgY29uc3QgbnkgPSBkaXIueDtcbiAgICAgIGNvbnN0IHB4ID0gcG9zLnggKyBueCAqIHBhcnQubGF0ZXJhbE9mZnNldCAqIDAuNjU7XG4gICAgICBjb25zdCBweSA9IHBvcy55ICsgbnkgKiBwYXJ0LmxhdGVyYWxPZmZzZXQgKiAwLjY1O1xuXG4gICAgICBjb25zdCB0YWlsTGVuID0gKDcgKyBpbnRlbnNpdHkgKiAxNikgKiBwYXJ0LnNwZWVkTXVsO1xuICAgICAgLy8gV2FybSBhbWJlciBhdCB0cm9waWNzIGNvb2xpbmcgdG93YXJkIGNyaW1zb24tcm9zZSBuZWFyIHN1YnBvbGFyIHNpbmtcbiAgICAgIGNvbnN0IHdhcm1NaXggPSAxIC0gcGFydC50O1xuICAgICAgY29uc3QgciA9IDI1NTtcbiAgICAgIGNvbnN0IGcgPSBNYXRoLnJvdW5kKDYyICsgd2FybU1peCAqIDEyNSAqIE1hdGgubWluKDEsIGZsb3dOb3JtICsgMC4yKSk7XG4gICAgICBjb25zdCBiID0gTWF0aC5yb3VuZCg3MCArICgxIC0gd2FybU1peCkgKiA3NSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke3J9LCAke2d9LCAke2J9LCAkezAuMzIgKyAwLjYyICogTWF0aC5taW4oMSwgZmxvd05vcm0gKyAwLjE1KX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBwYXJ0LnNpemU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4IC0gZGlyLnggKiB0YWlsTGVuLCBweSAtIGRpci55ICogdGFpbExlbik7XG4gICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb3dud2VsbGluZ1NpbmtzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBmbG93Tm9ybSA9IE1hdGgubWF4KDAuMDUsIHN0YXRlLmFtb2NTdiAvIDE4LjIpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHNpbmsgb2YgU0lOS19aT05FUykge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChzaW5rLmxvbiwgc2luay5sYXQpO1xuICAgICAgY29uc3QgYmFzZVIgPSAoc2luay5wcmltYXJ5ID8gMjggOiAxNykgKiAoMC40NSArIGZsb3dOb3JtICogMC42NSArIHN0YXRlLnB1bHNlQm9vc3QgKiAwLjM1KTtcblxuICAgICAgLy8gQWJ5c3NhbCBwbHVuZ2UgaGFsb1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwLngsIHAueSwgMiwgcC54LCBwLnksIGJhc2VSICogMS40NSk7XG4gICAgICBpZiAoc3RhdGUuc3RhdHVzID09PSAnY29sbGFwc2VkJykge1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNjUsIDI0MywgMjUyLCAwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMzcsIDk5LCAyMzUsIDAuODUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43NSwgJ3JnYmEoMjU1LCA3NywgMTA5LCAwLjIyKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzNywgOTksIDIzNSwgMCknKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgYmFzZVIgKiAxLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBQdWxzaW5nIGlud2FyZC1jb250cmFjdGluZyBkZXB0aCByaW5ncyAodmlzdWFsaXppbmcgc2lua2luZyB3YXRlciEpXG4gICAgICBjb25zdCByaW5nQ291bnQgPSBzaW5rLnByaW1hcnkgPyAzIDogMjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmluZ0NvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAoKHRoaXMudGltZSAqICgwLjQ1ICsgZmxvd05vcm0gKiAwLjg1KSArIGkgLyByaW5nQ291bnQpICUgMSk7XG4gICAgICAgIGNvbnN0IHIgPSBiYXNlUiAqICgxLjE4IC0gcGhhc2UgKiAwLjkyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgICBwaGFzZSA8IDAuNDVcbiAgICAgICAgICAgID8gYHJnYmEoMjU1LCA5NSwgMTE4LCAkeygxIC0gcGhhc2UpICogMC42NSAqIGZsb3dOb3JtfSlgXG4gICAgICAgICAgICA6IGByZ2JhKDU2LCAxODksIDI0OCwgJHtwaGFzZSAqIDAuODV9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgTWF0aC5tYXgoMiwgciksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTcGlyYWxpbmcgdmVjdG9yIGFyY3NcbiAgICAgIGNvbnN0IHNwaW4gPSB0aGlzLnRpbWUgKiAoMC44ICsgZmxvd05vcm0gKiAyLjQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuc3RhdHVzID09PSAnY29sbGFwc2VkJyA/ICdyZ2JhKDE2NSwgMjQzLCAyNTIsIDAuNSknIDogJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC44KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgZm9yIChsZXQgYSA9IDA7IGEgPCAzOyBhKyspIHtcbiAgICAgICAgY29uc3Qgc3RhcnRBID0gc3BpbiArIChhICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCBiYXNlUiAqIDAuNTUsIHN0YXJ0QSwgc3RhcnRBICsgMC45KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VhdGhlckFuZFJhaW5mYWxsKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gMS4gSVRDWiBUcm9waWNhbCBSYWluIEJlbHQgc3Bhbm5pbmcgZXF1YXRvcmlhbCBBdGxhbnRpY1xuICAgIGNvbnN0IGxlZnRQdCA9IHRoaXMucHJvamVjdCgtNTIsIHN0YXRlLml0Y3pMYXREZWcpO1xuICAgIGNvbnN0IHJpZ2h0UHQgPSB0aGlzLnByb2plY3QoLTgsIHN0YXRlLml0Y3pMYXREZWcgKyAxLjUpO1xuICAgIGNvbnN0IG1pZFggPSAobGVmdFB0LnggKyByaWdodFB0LngpICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSAobGVmdFB0LnkgKyByaWdodFB0LnkpICogMC41O1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdFB0LngsIGxlZnRQdC55KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhtaWRYLCBtaWRZIC0gMTAsIHJpZ2h0UHQueCwgcmlnaHRQdC55KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0NSwgMjEyLCAxOTEsIDAuMjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjI7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC43MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IHRoaXMudGltZSAqIDE4O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQW5pbWF0ZWQgZGlhZ29uYWwgcmFpbiBzdHJlYWtzIGluc2lkZSB0aGUgSVRDWiBiYW5kXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTQsIDIzNCwgMjEyLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBpIC8gMTU7XG4gICAgICBjb25zdCByeCA9IGxlZnRQdC54ICsgKHJpZ2h0UHQueCAtIGxlZnRQdC54KSAqIGZyYWM7XG4gICAgICBjb25zdCByeSA9IGxlZnRQdC55ICsgKHJpZ2h0UHQueSAtIGxlZnRQdC55KSAqIGZyYWMgLSA2ICsgTWF0aC5zaW4oZnJhYyAqIE1hdGguUEkpICogLTU7XG4gICAgICBjb25zdCBkcm9wUGhhc2UgPSAodGhpcy50aW1lICogMS45ICsgaSAqIDAuMjcpICUgMTtcbiAgICAgIGNvbnN0IGR5ID0gZHJvcFBoYXNlICogMTQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHJ4IC0gMiwgcnkgKyBkeSAtIDUpO1xuICAgICAgY3R4LmxpbmVUbyhyeCArIDIsIHJ5ICsgZHkgKyAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBJVENaIGxhYmVsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDk0LCAyMzQsIDIxMiwgMC44NSknO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjb25zdCBsYXRMYWJlbCA9IHN0YXRlLml0Y3pMYXREZWcgPj0gMCA/IGAke3N0YXRlLml0Y3pMYXREZWcudG9GaXhlZCgxKX1cdTAwQjBOYCA6IGAke01hdGguYWJzKHN0YXRlLml0Y3pMYXREZWcpLnRvRml4ZWQoMSl9XHUwMEIwU2A7XG4gICAgY3R4LmZpbGxUZXh0KGBJVENaIFJBSU4gQkVMVCAoJHtsYXRMYWJlbH0pYCwgbWlkWCwgbWlkWSAtIDE2KTtcblxuICAgIC8vIDIuIEV1cm9wZWFuIEF0bGFudGljIFN0b3JtIFRyYWNrICh2aXNpYmxlIHdoZW4gQU1PQyBpcyBkZWxpdmVyaW5nIHdhcm0gbW9pc3R1cmUpXG4gICAgaWYgKHN0YXRlLmV1cm9wZVJhaW5JbnRlbnNpdHkgPiAwLjM1ICYmIHN0YXRlLmZyZWV6ZUxldmVsIDwgMC43KSB7XG4gICAgICBjb25zdCBzdG9ybUFscGhhID0gTWF0aC5taW4oMC42NSwgKHN0YXRlLmV1cm9wZVJhaW5JbnRlbnNpdHkgLSAwLjI1KSAqICgxIC0gc3RhdGUuZnJlZXplTGV2ZWwgKiAwLjcpKTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5wcm9qZWN0KC0yOCwgNTApO1xuICAgICAgY29uc3QgcDIgPSB0aGlzLnByb2plY3QoLTQsIDU2KTtcbiAgICAgIGNvbnN0IHAzID0gdGhpcy5wcm9qZWN0KDE0LCA2MCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODYsIDIzMCwgMjUzLCAke3N0b3JtQWxwaGEgKiAwLjU1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDddKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLnRpbWUgKiAyNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhwMi54LCBwMi55IC0gMTIsIHAzLngsIHAzLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJlZXplT3ZlcmxheShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHN0YXRlLmZyZWV6ZUxldmVsIDw9IDAuMDQpIHJldHVybjtcbiAgICBjb25zdCBmID0gc3RhdGUuZnJlZXplTGV2ZWw7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFRyYW5zbHVjZW50IHNlYS1pY2UgLyBmcm9zdCBzaGVldCBleHBhbmRpbmcgZnJvbSBJY2VsYW5kIGFjcm9zcyBVSyAmIFNjYW5kaW5hdmlhXG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5wcm9qZWN0KDIsIDYwKTtcbiAgICBjb25zdCByeCA9ICg1NSArIGYgKiAxNTUpICogKHRoaXMud2lkdGggLyAxMjgwKTtcbiAgICBjb25zdCByeSA9ICgzOCArIGYgKiAxMDUpICogKHRoaXMuaGVpZ2h0IC8gNzIwKTtcblxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY2VudGVyLngsIGNlbnRlci55LCAxMiwgY2VudGVyLngsIGNlbnRlci55LCBNYXRoLm1heChyeCwgcnkpKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxODYsIDI0NiwgMjU1LCAkezAuMzQgKiBmfSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjYsIGByZ2JhKDEwMywgMjMyLCAyNDksICR7MC4xOCAqIGZ9KWApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwMywgMjMyLCAyNDksIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGNlbnRlci54LCBjZW50ZXIueSwgcngsIHJ5LCAtMC4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcnlzdGFsbGluZSBoZXgtZnJvc3QgdmVjdG9yIG5vZGVzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuZnJvc3RDcnlzdGFscykge1xuICAgICAgaWYgKGYgPCBjLnRocmVzaG9sZCkgY29udGludWU7XG4gICAgICBjb25zdCBsb2NhbEFscGhhID0gTWF0aC5taW4oMSwgKGYgLSBjLnRocmVzaG9sZCkgLyAwLjI1KTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnByb2plY3QoYy5sb24sIGMubGF0KTtcbiAgICAgIGNvbnN0IHIgPSBjLnJhZGl1cyAqICgwLjYgKyAwLjQgKiBsb2NhbEFscGhhKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuICAgICAgY3R4LnJvdGF0ZShjLnJvdCArIE1hdGguc2luKHRoaXMudGltZSAqIDAuNiArIGMubG9uKSAqIDAuMDUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjA3LCAyNTAsIDI1NCwgJHswLjU1ICogbG9jYWxBbHBoYX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG5cbiAgICAgIC8vIERyYXcgY3Jpc3AgNi1wb2ludCB2ZWN0b3IgaWNlIGNyeXN0YWxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNjsgaysrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChrICogTWF0aC5QSSkgLyAzO1xuICAgICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgICBjdHgubGluZVRvKE1hdGguY29zKGFuZykgKiByLCBNYXRoLnNpbihhbmcpICogcik7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGhleGFnb24gcmluZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA2OyBrKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGsgKiBNYXRoLlBJKSAvIDM7XG4gICAgICAgIGNvbnN0IGh4ID0gTWF0aC5jb3MoYW5nKSAqIHIgKiAwLjU7XG4gICAgICAgIGNvbnN0IGh5ID0gTWF0aC5zaW4oYW5nKSAqIHIgKiAwLjU7XG4gICAgICAgIGlmIChrID09PSAwKSBjdHgubW92ZVRvKGh4LCBoeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhoeCwgaHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBpZiAoZiA+IDAuNTUpIHtcbiAgICAgIGNvbnN0IGxibFB0ID0gdGhpcy5wcm9qZWN0KDQsIDYyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMjQsIDI0OSwgMjU1LCAkezAuOTUgKiBmfSlgO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ0FSQ1RJQyBGUkVFWkUgWk9ORScsIGxibFB0LngsIGxibFB0LnkpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaXBwbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmlwcGxlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJwID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgcnAuYWdlICs9IGR0O1xuICAgICAgaWYgKHJwLmFnZSA+PSBycC5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBwcm9nID0gcnAuYWdlIC8gcnAubWF4QWdlO1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJvamVjdChycC5sb24sIHJwLmxhdCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg1NiwgMTg5LCAyNDgsICR7KDEgLSBwcm9nKSAqIDAuOX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjUgKiAoMSAtIHByb2cgKiAwLjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgMTIgKyBwcm9nICogOTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlZ2lvblN0YXRpb25zKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgUkVHSU9OX1NUQVRJT05TKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0KHN0Lmxvbiwgc3QubGF0KTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGF0ZS5zZWxlY3RlZFJlZ2lvbklkID09PSBzdC5pZDtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFN0YXRpb25JZCA9PT0gc3QuaWQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDMuMiArIHN0Lmxvbik7XG5cbiAgICAgIC8vIE91dGVyIHJpbmdcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWRcbiAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgOiBpc0hvdmVyZWRcbiAgICAgICAgICA/ICdyZ2JhKDE2NSwgMjQzLCAyNTIsIDAuOSknXG4gICAgICAgICAgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi4yIDogMS40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgKGlzU2VsZWN0ZWQgPyAxMCA6IDcpICsgcHVsc2UgKiAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ29yZSBiZWFjb24gZG90XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZCA/ICcjMzhiZGY4JyA6ICcjZTJmMWZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIGlzU2VsZWN0ZWQgPyA0LjIgOiAzLjAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENvbXBhY3QgdGFnXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjb25zdCB0YWcgPSBzdC5pZCA9PT0gJ2dpbi1zZWFzJyA/ICdTSU5LIFBVTVAnIDogc3QuaWQgPT09ICdub3J0aC1ldXJvcGUnID8gJ04uIEVVUk9QRScgOiBzdC5pZCA9PT0gJ2d1bGYtc3RyZWFtJyA/ICdHVUxGIFNUUkVBTScgOiAnSVRDWiAvIFNBSEVMJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRhZykud2lkdGggKyAxMDtcbiAgICAgIGNvbnN0IGJ4ID0gcC54ICsgMTI7XG4gICAgICBjb25zdCBieSA9IHAueSAtIDk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkID8gJ3JnYmEoMTQsIDQyLCA3NiwgMC45MiknIDogJ3JnYmEoNSwgMTQsIDI4LCAwLjc4KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjg1KScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMyknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgdHcsIDE3LCA0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmZmZmZmYnIDogJyNiYWU2ZmQnO1xuICAgICAgY3R4LmZpbGxUZXh0KHRhZywgYnggKyA1LCBieSArIDEyKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUGF0aFNjcmVlbihwYXRoOiBMb25MYXRbXSwgdDogbnVtYmVyKTogeyBwb3M6IFZlYzI7IGRpcjogVmVjMiB9IHtcbiAgICBjb25zdCBmSWR4ID0gdCAqIChwYXRoLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGkwID0gTWF0aC5mbG9vcihmSWR4KTtcbiAgICBjb25zdCBpMSA9IE1hdGgubWluKHBhdGgubGVuZ3RoIC0gMSwgaTAgKyAxKTtcbiAgICBjb25zdCBmcmFjID0gZklkeCAtIGkwO1xuXG4gICAgY29uc3QgbG9uID0gcGF0aFtpMF1bMF0gKyAocGF0aFtpMV1bMF0gLSBwYXRoW2kwXVswXSkgKiBmcmFjO1xuICAgIGNvbnN0IGxhdCA9IHBhdGhbaTBdWzFdICsgKHBhdGhbaTFdWzFdIC0gcGF0aFtpMF1bMV0pICogZnJhYztcbiAgICBjb25zdCBwb3MgPSB0aGlzLnByb2plY3QobG9uLCBsYXQpO1xuXG4gICAgY29uc3QgbmV4dElkeCA9IE1hdGgubWluKHBhdGgubGVuZ3RoIC0gMSwgaTAgKyAxKTtcbiAgICBjb25zdCBwcmV2SWR4ID0gTWF0aC5tYXgoMCwgbmV4dElkeCAtIDEpO1xuICAgIGNvbnN0IHBBID0gdGhpcy5wcm9qZWN0KHBhdGhbcHJldklkeF1bMF0sIHBhdGhbcHJldklkeF1bMV0pO1xuICAgIGNvbnN0IHBCID0gdGhpcy5wcm9qZWN0KHBhdGhbbmV4dElkeF1bMF0sIHBhdGhbbmV4dElkeF1bMV0pO1xuICAgIGNvbnN0IGR4ID0gcEIueCAtIHBBLng7XG4gICAgY29uc3QgZHkgPSBwQi55IC0gcEEueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICByZXR1cm4geyBwb3MsIGRpcjogeyB4OiBkeCAvIGxlbiwgeTogZHkgLyBsZW4gfSB9O1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEFtb2NTdGF0dXMsIEdhbWVNb2RlLCBTaW1Db250cm9scywgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0dXNDaGFuZ2U6IChzdGF0dXM6IEFtb2NTdGF0dXMsIHByZXY6IEFtb2NTdGF0dXMpID0+IHZvaWQ7XG4gIHB1bHNlOiAoKSA9PiB2b2lkO1xuICBjaGFsbGVuZ2VDb21wbGV0ZTogKHNjb3JlOiBudW1iZXIsIGFtb2NTdjogbnVtYmVyLCBjb2xsYXBzZXM6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IEJBU0VMSU5FX0NPTlRST0xTOiBTaW1Db250cm9scyA9IHtcbiAgcG9sYXJTYWxpbml0eTogMzUuMixcbiAgaWNlTWVsdDogMC4wNixcbiAgc3VyZmFjZVdpbmRzOiAxLjAsXG4gIHRpbWVTcGVlZDogMSxcbn07XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIGxlcnAoYTogbnVtYmVyLCBiOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBhICsgKGIgLSBhKSAqIGNsYW1wKHQsIDAsIDEpO1xufVxuXG5leHBvcnQgY2xhc3MgQW1vY1NpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBjb250cm9sczogU2ltQ29udHJvbHMgPSB7IC4uLkJBU0VMSU5FX0NPTlRST0xTIH07XG4gIHB1YmxpYyBzdGF0ZTogU2ltU3RhdGU7XG5cbiAgcHJpdmF0ZSBhbGVydFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjaGFsbGVuZ2VTdXJnZVRpbWVyID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgnc2FuZGJveCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUobW9kZTogR2FtZU1vZGUpOiBTaW1TdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIG1vZGUsXG4gICAgICBzdGF0dXM6ICdub21pbmFsJyxcbiAgICAgIGFtb2NTdjogMTguMixcbiAgICAgIGVmZmVjdGl2ZVNhbGluaXR5OiAzNC45NSxcbiAgICAgIHBvbGFyRGVuc2l0eTogMTAyNy42NSxcbiAgICAgIGV1cm9wZVRlbXBDOiA5LjUsXG4gICAgICBpdGN6TGF0RGVnOiA3LjUsXG4gICAgICBzYWhlbFJhaW5QY3Q6IDEwMCxcbiAgICAgIGV1cm9wZVJhaW5JbnRlbnNpdHk6IDAuOTUsXG4gICAgICBmcmVlemVMZXZlbDogMCxcbiAgICAgIHN0YWJpbGl0eVBjdDogNzYsXG4gICAgICBwdWxzZUJvb3N0OiAwLFxuICAgICAgcHVsc2VDb29sZG93bjogMCxcbiAgICAgIHNpbVllYXJzOiAwLFxuICAgICAgY2hhbGxlbmdlVGFyZ2V0WWVhcnM6IDMwLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBjb2xsYXBzZUNvdW50OiAwLFxuICAgICAgYWxlcnRUeXBlOiAnbm9uZScsXG4gICAgICBhbGVydE1lc3NhZ2U6ICcnLFxuICAgICAgc2VsZWN0ZWRSZWdpb25JZDogJ2dpbi1zZWFzJyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0KG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9scyA9IHsgLi4uQkFTRUxJTkVfQ09OVFJPTFMgfTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUobW9kZSk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLmNoYWxsZW5nZVN1cmdlVGltZXIgPSAwO1xuICB9XG5cbiAgcHVibGljIHJlc2V0VG9CYXNlbGluZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY3JlZW4gPSB0aGlzLnN0YXRlLnNjcmVlbjtcbiAgICBjb25zdCBtb2RlID0gdGhpcy5zdGF0ZS5tb2RlO1xuICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zdGF0ZS5zZWxlY3RlZFJlZ2lvbklkO1xuICAgIHRoaXMuY29udHJvbHMgPSB7IC4uLkJBU0VMSU5FX0NPTlRST0xTIH07XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKG1vZGUpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRSZWdpb25JZCA9IHNlbGVjdGVkO1xuICAgIHRoaXMuYWxlcnRUaW1lciA9IDA7XG4gICAgdGhpcy5jaGFsbGVuZ2VTdXJnZVRpbWVyID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5tb2RlID0gbW9kZTtcbiAgICBpZiAobW9kZSA9PT0gJ2NoYWxsZW5nZScpIHtcbiAgICAgIHRoaXMucmVzZXRUb0Jhc2VsaW5lKCk7XG4gICAgICB0aGlzLnN0YXRlLm1vZGUgPSAnY2hhbGxlbmdlJztcbiAgICAgIHRoaXMuc3RhdGUuYWxlcnRUeXBlID0gJ3dhcm5pbmcnO1xuICAgICAgdGhpcy5zdGF0ZS5hbGVydE1lc3NhZ2UgPSAnTUVMVERPV04gUFJPVE9DT0wgQUNUSVZFIFx1MjAxNCBDb3VudGVyIEdyZWVubGFuZCBtZWx0IHN1cmdlcyB0byBrZWVwIEFNT0MgPiA1IFN2JztcbiAgICAgIHRoaXMuYWxlcnRUaW1lciA9IDUuNTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5hbGVydFR5cGUgPSAnbm9uZSc7XG4gICAgICB0aGlzLnN0YXRlLmFsZXJ0TWVzc2FnZSA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250cm9scyhwYXJ0aWFsOiBQYXJ0aWFsPFNpbUNvbnRyb2xzPik6IHZvaWQge1xuICAgIGlmIChwYXJ0aWFsLnBvbGFyU2FsaW5pdHkgIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5jb250cm9scy5wb2xhclNhbGluaXR5ID0gY2xhbXAocGFydGlhbC5wb2xhclNhbGluaXR5LCAzMS4wLCAzNy4wKTtcbiAgICB9XG4gICAgaWYgKHBhcnRpYWwuaWNlTWVsdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLmNvbnRyb2xzLmljZU1lbHQgPSBjbGFtcChwYXJ0aWFsLmljZU1lbHQsIDAuMCwgMC41KTtcbiAgICB9XG4gICAgaWYgKHBhcnRpYWwuc3VyZmFjZVdpbmRzICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMuY29udHJvbHMuc3VyZmFjZVdpbmRzID0gY2xhbXAocGFydGlhbC5zdXJmYWNlV2luZHMsIDAuNCwgMS44KTtcbiAgICB9XG4gICAgaWYgKHBhcnRpYWwudGltZVNwZWVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMuY29udHJvbHMudGltZVNwZWVkID0gY2xhbXAocGFydGlhbC50aW1lU3BlZWQsIDAsIDIpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2FsaW5pdHlQdWxzZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wdWxzZUNvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuc3RhdGUucHVsc2VCb29zdCA9IDEuMDtcbiAgICB0aGlzLnN0YXRlLnB1bHNlQ29vbGRvd24gPSA2LjA7XG4gICAgdGhpcy5lbWl0KCdwdWxzZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFJlZ2lvbihpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFJlZ2lvbklkID0gaWQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4xKTtcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgPyB0aGlzLmNvbnRyb2xzLnRpbWVTcGVlZCA6IDE7XG4gICAgY29uc3Qgc2ltRHQgPSBkdCAqIHNwZWVkO1xuXG4gICAgaWYgKHNpbUR0IDw9IDApIHJldHVybjtcblxuICAgIC8vIERlY2F5IHB1bHNlIGJvb3N0ICYgY29vbGRvd25cbiAgICBpZiAodGhpcy5zdGF0ZS5wdWxzZUJvb3N0ID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5wdWxzZUJvb3N0ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5wdWxzZUJvb3N0IC0gc2ltRHQgKiAwLjI4KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUucHVsc2VDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUucHVsc2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUucHVsc2VDb29sZG93biAtIHNpbUR0KTtcbiAgICB9XG5cbiAgICAvLyBDaGFsbGVuZ2UgTW9kZTogZHluYW1pYyBHcmVlbmxhbmQgbWVsdHdhdGVyIHN1cmdlcyAmIHdpbmQgc2hpZnRzXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zdGF0ZS5tb2RlID09PSAnY2hhbGxlbmdlJykge1xuICAgICAgdGhpcy5zdGF0ZS5zaW1ZZWFycyArPSBzaW1EdCAvIDMuMDsgLy8gMyBzZWNvbmRzIHBlciBzaW11bGF0ZWQgeWVhciBhdCAxeCAtPiA5MHMgcnVuXG4gICAgICB0aGlzLmNoYWxsZW5nZVN1cmdlVGltZXIgKz0gc2ltRHQ7XG5cbiAgICAgIC8vIFByb2dyZXNzaXZlIG1lbHQgZm9yY2luZzogbnVkZ2VzIGljZU1lbHQgdXB3YXJkIGluIGNsaW1hdGUgd2F2ZXNcbiAgICAgIGNvbnN0IHdhdmUgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnN0YXRlLnNpbVllYXJzICogMC42NSk7XG4gICAgICBjb25zdCBmb3JjaW5nUmF0ZSA9ICgwLjAwODUgKyAwLjAxMSAqIHdhdmUpICogc2ltRHQ7XG4gICAgICB0aGlzLmNvbnRyb2xzLmljZU1lbHQgPSBjbGFtcCh0aGlzLmNvbnRyb2xzLmljZU1lbHQgKyBmb3JjaW5nUmF0ZSwgMC4wLCAwLjUpO1xuXG4gICAgICAvLyBTdWJ0bGUgcG9sYXIgc2FsaW5pdHkgZHJpZnQgZHVyaW5nIHBlYWsgbWVsdFxuICAgICAgaWYgKHdhdmUgPiAwLjcyKSB7XG4gICAgICAgIHRoaXMuY29udHJvbHMucG9sYXJTYWxpbml0eSA9IGNsYW1wKHRoaXMuY29udHJvbHMucG9sYXJTYWxpbml0eSAtIDAuMDM1ICogc2ltRHQsIDMxLjAsIDM3LjApO1xuICAgICAgfVxuXG4gICAgICAvLyBBY2N1bXVsYXRlIHN0YWJpbGl0eSBzY29yZVxuICAgICAgaWYgKHRoaXMuc3RhdGUuc3RhdHVzID09PSAnbm9taW5hbCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBNYXRoLnJvdW5kKHNpbUR0ICogNDIpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnN0YXR1cyA9PT0gJ3dlYWtlbmluZycpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBNYXRoLnJvdW5kKHNpbUR0ICogMTYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuc2NvcmUgLSBNYXRoLnJvdW5kKHNpbUR0ICogMTgpKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2ltWWVhcnMgPj0gdGhpcy5zdGF0ZS5jaGFsbGVuZ2VUYXJnZXRZZWFycykge1xuICAgICAgICB0aGlzLnN0YXRlLnNpbVllYXJzID0gdGhpcy5zdGF0ZS5jaGFsbGVuZ2VUYXJnZXRZZWFycztcbiAgICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmVtaXQoJ2NoYWxsZW5nZUNvbXBsZXRlJywgdGhpcy5zdGF0ZS5zY29yZSwgdGhpcy5zdGF0ZS5hbW9jU3YsIHRoaXMuc3RhdGUuY29sbGFwc2VDb3VudCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2ltWWVhcnMgKz0gc2ltRHQgLyAzLjA7XG4gICAgfVxuXG4gICAgLy8gMS4gRWZmZWN0aXZlIHBvbGFyIHNhbGluaXR5IChiYXNlIHNhbGluaXR5IC0gZnJlc2h3YXRlciBtZWx0IGRpbHV0aW9uICsgc2FsdC1hZHZlY3Rpb24gZmVlZGJhY2sgKyBwdWxzZSlcbiAgICBjb25zdCBmcmVzaHdhdGVyRGlsdXRpb24gPSB0aGlzLmNvbnRyb2xzLmljZU1lbHQgKiA3LjI7XG4gICAgY29uc3Qgc2FsdEFkdmVjdGlvbkZlZWRiYWNrID0gKCh0aGlzLnN0YXRlLmFtb2NTdiAtIDE0LjApIC8gMTguMCkgKiAwLjY1O1xuICAgIGNvbnN0IHB1bHNlU2FsaW5pdHkgPSB0aGlzLnN0YXRlLnB1bHNlQm9vc3QgKiAxLjM1O1xuICAgIGNvbnN0IHRhcmdldFNhbGluaXR5ID0gY2xhbXAoXG4gICAgICB0aGlzLmNvbnRyb2xzLnBvbGFyU2FsaW5pdHkgLSBmcmVzaHdhdGVyRGlsdXRpb24gKyBzYWx0QWR2ZWN0aW9uRmVlZGJhY2sgKyBwdWxzZVNhbGluaXR5LFxuICAgICAgMjkuMixcbiAgICAgIDM4LjBcbiAgICApO1xuICAgIHRoaXMuc3RhdGUuZWZmZWN0aXZlU2FsaW5pdHkgPSBsZXJwKHRoaXMuc3RhdGUuZWZmZWN0aXZlU2FsaW5pdHksIHRhcmdldFNhbGluaXR5LCBzaW1EdCAqIDEuNCk7XG5cbiAgICAvLyAyLiBTdWJwb2xhciBzZWF3YXRlciBkZW5zaXR5IChrZy9tXjMpXG4gICAgY29uc3QgdGFyZ2V0RGVuc2l0eSA9IDEwMjQuMCArICh0aGlzLnN0YXRlLmVmZmVjdGl2ZVNhbGluaXR5IC0gMzAuNSkgKiAwLjgyO1xuICAgIHRoaXMuc3RhdGUucG9sYXJEZW5zaXR5ID0gbGVycCh0aGlzLnN0YXRlLnBvbGFyRGVuc2l0eSwgdGFyZ2V0RGVuc2l0eSwgc2ltRHQgKiAxLjUpO1xuXG4gICAgLy8gMy4gVGhlcm1vaGFsaW5lIG92ZXJ0dXJuaW5nIHRhcmdldCAoU3YpIHdpdGggcmVhbGlzdGljIG5vbmxpbmVhciB0aXBwaW5nIHBvaW50XG4gICAgY29uc3QgZGVuc2l0eUV4Y2VzcyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUucG9sYXJEZW5zaXR5IC0gMTAyNi4wNSk7XG4gICAgLy8gTm9ubGluZWFyIHB1bXAgZWZmaWNpZW5jeTogZHJvcHMgc3RlZXBseSBuZWFyIGNyaXRpY2FsIGRlbnNpdHkgdGhyZXNob2xkXG4gICAgY29uc3QgcHVtcEVmZmljaWVuY3kgPSBkZW5zaXR5RXhjZXNzID4gMC4zNSA/IDEuMCA6IE1hdGgucG93KGRlbnNpdHlFeGNlc3MgLyAwLjM1LCAxLjgpO1xuICAgIGNvbnN0IG92ZXJ0dXJuaW5nU3YgPSBkZW5zaXR5RXhjZXNzICogMTAuMDUgKiBwdW1wRWZmaWNpZW5jeTtcbiAgICBjb25zdCB3aW5kQXNzaXN0U3YgPSAodGhpcy5jb250cm9scy5zdXJmYWNlV2luZHMgLSAwLjQpICogMy43ICogKDAuMzUgKyAwLjY1ICogcHVtcEVmZmljaWVuY3kpO1xuICAgIGNvbnN0IHRhcmdldEFtb2MgPSBjbGFtcChvdmVydHVybmluZ1N2ICsgd2luZEFzc2lzdFN2ICsgdGhpcy5zdGF0ZS5wdWxzZUJvb3N0ICogMi40LCAwLjgsIDI0LjApO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSB5ZXQgd2VpZ2h0eSBpbmVydGlhXG4gICAgY29uc3QgcmVzcG9uc2VSYXRlID0gdGFyZ2V0QW1vYyA8IHRoaXMuc3RhdGUuYW1vY1N2ID8gMC45NSA6IDAuNzg7XG4gICAgdGhpcy5zdGF0ZS5hbW9jU3YgPSBsZXJwKHRoaXMuc3RhdGUuYW1vY1N2LCB0YXJnZXRBbW9jLCBzaW1EdCAqIHJlc3BvbnNlUmF0ZSk7XG5cbiAgICAvLyA0LiBTdGF0dXMgdHJhbnNpdGlvbnMgd2l0aCBoeXN0ZXJlc2lzIChjb2xsYXBzZSA8IDUuMCBTdiwgcmVjb3ZlciA+IDYuMiBTdilcbiAgICBjb25zdCBwcmV2U3RhdHVzID0gdGhpcy5zdGF0ZS5zdGF0dXM7XG4gICAgbGV0IG5leHRTdGF0dXM6IEFtb2NTdGF0dXMgPSBwcmV2U3RhdHVzO1xuXG4gICAgaWYgKHByZXZTdGF0dXMgPT09ICdjb2xsYXBzZWQnKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5hbW9jU3YgPj0gNi40KSB7XG4gICAgICAgIG5leHRTdGF0dXMgPSB0aGlzLnN0YXRlLmFtb2NTdiA+PSAxMC41ID8gJ25vbWluYWwnIDogJ3dlYWtlbmluZyc7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmFtb2NTdiA8IDUuMCkge1xuICAgICAgICBuZXh0U3RhdHVzID0gJ2NvbGxhcHNlZCc7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuYW1vY1N2IDwgMTAuMikge1xuICAgICAgICBuZXh0U3RhdHVzID0gJ3dlYWtlbmluZyc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0U3RhdHVzID0gJ25vbWluYWwnO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChuZXh0U3RhdHVzICE9PSBwcmV2U3RhdHVzKSB7XG4gICAgICB0aGlzLnN0YXRlLnN0YXR1cyA9IG5leHRTdGF0dXM7XG4gICAgICBpZiAobmV4dFN0YXR1cyA9PT0gJ2NvbGxhcHNlZCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jb2xsYXBzZUNvdW50ICs9IDE7XG4gICAgICAgIHRoaXMuc3RhdGUuYWxlcnRUeXBlID0gJ2ZyZWV6ZSc7XG4gICAgICAgIHRoaXMuc3RhdGUuYWxlcnRNZXNzYWdlID1cbiAgICAgICAgICAnU1VEREVOIEZSRUVaRSBFVkVOVCBcdTIwMTQgQU1PQyBjb2xsYXBzZWQgKDwgNSBTdikuIFJhaXNlIFBvbGFyIFNhbGluaXR5IG9yIGN1dCBJY2UtTWVsdCB0byByZXN0YXJ0IHB1bXAhJztcbiAgICAgICAgdGhpcy5hbGVydFRpbWVyID0gMDsgLy8gcGVyc2lzdGVudCB3aGlsZSBjb2xsYXBzZWRcbiAgICAgIH0gZWxzZSBpZiAocHJldlN0YXR1cyA9PT0gJ2NvbGxhcHNlZCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5hbGVydFR5cGUgPSAncmVzdG9yZWQnO1xuICAgICAgICB0aGlzLnN0YXRlLmFsZXJ0TWVzc2FnZSA9ICdDT05WRVlPUiBSRVNUT1JFRCBcdTIwMTQgU3VicG9sYXIgZG93bndlbGxpbmcgcmVzdW1lZDsgTm9ydGhlcm4gRXVyb3BlIHRoYXdpbmcuJztcbiAgICAgICAgdGhpcy5hbGVydFRpbWVyID0gNC41O1xuICAgICAgfSBlbHNlIGlmIChuZXh0U3RhdHVzID09PSAnd2Vha2VuaW5nJykge1xuICAgICAgICB0aGlzLnN0YXRlLmFsZXJ0VHlwZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdGhpcy5zdGF0ZS5hbGVydE1lc3NhZ2UgPSAnV0FSTklORyBcdTIwMTQgVGhlcm1vaGFsaW5lIHNpbmsgcHVtcCB3ZWFrZW5pbmcgdG93YXJkIDUuMCBTdiB0aXBwaW5nIHBvaW50Lic7XG4gICAgICAgIHRoaXMuYWxlcnRUaW1lciA9IDQuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUuYWxlcnRUeXBlID0gJ25vbmUnO1xuICAgICAgICB0aGlzLnN0YXRlLmFsZXJ0TWVzc2FnZSA9ICcnO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzdGF0dXNDaGFuZ2UnLCBuZXh0U3RhdHVzLCBwcmV2U3RhdHVzKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWxlcnRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYWxlcnRUaW1lciAtPSBzaW1EdDtcbiAgICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgPD0gMCAmJiB0aGlzLnN0YXRlLnN0YXR1cyAhPT0gJ2NvbGxhcHNlZCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5hbGVydFR5cGUgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMuc3RhdGUuYWxlcnRNZXNzYWdlID0gJyc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUmVnaW9uYWwgY2xpbWF0ZSAmIHdlYXRoZXIgc2hpZnRzXG4gICAgY29uc3QgYW1vY05vcm0gPSBjbGFtcCh0aGlzLnN0YXRlLmFtb2NTdiAvIDE4LjIsIDAsIDEuMjUpO1xuICAgIGNvbnN0IHRhcmdldEV1cm9wZVRlbXAgPSBjbGFtcCgtNi44ICsgYW1vY05vcm0gKiAxNi4zICsgKHRoaXMuY29udHJvbHMuc3VyZmFjZVdpbmRzIC0gMS4wKSAqIDEuMSwgLTcuNSwgMTMuMCk7XG4gICAgdGhpcy5zdGF0ZS5ldXJvcGVUZW1wQyA9IGxlcnAodGhpcy5zdGF0ZS5ldXJvcGVUZW1wQywgdGFyZ2V0RXVyb3BlVGVtcCwgc2ltRHQgKiAwLjg1KTtcblxuICAgIGNvbnN0IHRhcmdldEl0Y3pMYXQgPSBjbGFtcCgtMi40ICsgYW1vY05vcm0gKiA5LjksIC0zLjAsIDkuNSk7XG4gICAgdGhpcy5zdGF0ZS5pdGN6TGF0RGVnID0gbGVycCh0aGlzLnN0YXRlLml0Y3pMYXREZWcsIHRhcmdldEl0Y3pMYXQsIHNpbUR0ICogMC45KTtcblxuICAgIGNvbnN0IHRhcmdldFNhaGVsUmFpbiA9IGNsYW1wKDM2ICsgYW1vY05vcm0gKiA2NCwgMzQsIDExNSk7XG4gICAgdGhpcy5zdGF0ZS5zYWhlbFJhaW5QY3QgPSBsZXJwKHRoaXMuc3RhdGUuc2FoZWxSYWluUGN0LCB0YXJnZXRTYWhlbFJhaW4sIHNpbUR0ICogMC45KTtcblxuICAgIGNvbnN0IHRhcmdldEV1cm9SYWluID0gY2xhbXAoMC4yICsgYW1vY05vcm0gKiAwLjc4ICogKDAuNyArIDAuMyAqIHRoaXMuY29udHJvbHMuc3VyZmFjZVdpbmRzKSwgMC4xNSwgMS4zNSk7XG4gICAgdGhpcy5zdGF0ZS5ldXJvcGVSYWluSW50ZW5zaXR5ID0gbGVycCh0aGlzLnN0YXRlLmV1cm9wZVJhaW5JbnRlbnNpdHksIHRhcmdldEV1cm9SYWluLCBzaW1EdCAqIDEuMCk7XG5cbiAgICAvLyBTdWRkZW4gZnJlZXplIHZpc3VhbCBjb3ZlcmFnZVxuICAgIGNvbnN0IHRhcmdldEZyZWV6ZSA9XG4gICAgICB0aGlzLnN0YXRlLnN0YXR1cyA9PT0gJ2NvbGxhcHNlZCdcbiAgICAgICAgPyBjbGFtcCgxLjAgLSAodGhpcy5zdGF0ZS5hbW9jU3YgLyA1LjIpICogMC4yNSwgMC42NSwgMS4wKVxuICAgICAgICA6IHRoaXMuc3RhdGUuYW1vY1N2IDwgNy41XG4gICAgICAgICAgPyBjbGFtcCgoNy41IC0gdGhpcy5zdGF0ZS5hbW9jU3YpIC8gMy41LCAwLCAwLjM1KVxuICAgICAgICAgIDogMDtcbiAgICB0aGlzLnN0YXRlLmZyZWV6ZUxldmVsID0gbGVycCh0aGlzLnN0YXRlLmZyZWV6ZUxldmVsLCB0YXJnZXRGcmVlemUsIHNpbUR0ICogMC45NSk7XG5cbiAgICB0aGlzLnN0YXRlLnN0YWJpbGl0eVBjdCA9IGNsYW1wKCh0aGlzLnN0YXRlLmFtb2NTdiAvIDIxLjApICogMTAwLCAwLCAxMDApO1xuICB9XG5cbiAgcHVibGljIGdldFJlZ2lvblByb2JlQ29weShyZWdpb25JZDogc3RyaW5nKTogeyB0aXRsZTogc3RyaW5nOyBjb29yZHM6IHN0cmluZzsgYm9keTogc3RyaW5nIH0ge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHN3aXRjaCAocmVnaW9uSWQpIHtcbiAgICAgIGNhc2UgJ25vcnRoLWV1cm9wZSc6IHtcbiAgICAgICAgY29uc3QgdGVtcFN0ciA9IGAke3MuZXVyb3BlVGVtcEMgPj0gMCA/ICcrJyA6ICcnfSR7cy5ldXJvcGVUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgICAgICBjb25zdCB3ZWF0aGVyID1cbiAgICAgICAgICBzLmZyZWV6ZUxldmVsID4gMC41NVxuICAgICAgICAgICAgPyAnU2V2ZXJlIEFyY3RpYyBmcmVlemUhIFNlYSBpY2UgZXhwYW5kaW5nIGFjcm9zcyBVSyAmIFNjYW5kaW5hdmlhLidcbiAgICAgICAgICAgIDogcy5hbW9jU3YgPCAxMFxuICAgICAgICAgICAgICA/ICdDb29saW5nIHJhcGlkbHkgYXMgTm9ydGggQXRsYW50aWMgaGVhdCB0cmFuc3BvcnQgZmFsdGVycy4nXG4gICAgICAgICAgICAgIDogJ01pbGQgbWFyaXRpbWUgY2xpbWF0ZSBzdXN0YWluZWQgYnkgd2FybSBBdGxhbnRpYyBzdG9ybSB0cmFja3MuJztcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB0aXRsZTogJ05vcnRoZXJuIEV1cm9wZScsXG4gICAgICAgICAgY29vcmRzOiAnNThcdTAwQjBOIDVcdTAwQjBFJyxcbiAgICAgICAgICBib2R5OiBgTWVhbiBUZW1wOiAke3RlbXBTdHJ9IHwgU3Rvcm0gVHJhY2s6ICR7TWF0aC5yb3VuZChzLmV1cm9wZVJhaW5JbnRlbnNpdHkgKiAxMDApfSUuICR7d2VhdGhlcn1gLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgY2FzZSAnZ3VsZi1zdHJlYW0nOiB7XG4gICAgICAgIGNvbnN0IHNwZWVkS3RzID0gKDEuMSArIChzLmFtb2NTdiAvIDE4LjIpICogMi45ICogKDAuNyArIDAuMyAqIHRoaXMuY29udHJvbHMuc3VyZmFjZVdpbmRzKSkudG9GaXhlZCgxKTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB0aXRsZTogJ0d1bGYgU3RyZWFtIENvcmUnLFxuICAgICAgICAgIGNvb3JkczogJzM5XHUwMEIwTiA2NVx1MDBCMFcnLFxuICAgICAgICAgIGJvZHk6IGBTdXJmYWNlIEZsb3c6ICR7c3BlZWRLdHN9IGt0IHwgVHJhbnNwb3J0OiAke3MuYW1vY1N2LnRvRml4ZWQoMSl9IFN2LiBDYXJyaWVzIHdhcm0sIHNhbHR5IHRyb3BpY2FsIHdhdGVyIG5vcnRoZWFzdHdhcmQuYCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2l0Y3otc2FoZWwnOiB7XG4gICAgICAgIGNvbnN0IGxhdFN0ciA9IHMuaXRjekxhdERlZyA+PSAwID8gYCR7cy5pdGN6TGF0RGVnLnRvRml4ZWQoMSl9XHUwMEIwTmAgOiBgJHtNYXRoLmFicyhzLml0Y3pMYXREZWcpLnRvRml4ZWQoMSl9XHUwMEIwU2A7XG4gICAgICAgIGNvbnN0IHNoaWZ0Tm90ZSA9XG4gICAgICAgICAgcy5zYWhlbFJhaW5QY3QgPCA3MFxuICAgICAgICAgICAgPyAnUmFpbiBiZWx0IGRpc3BsYWNlZCBzb3V0aCBcdTIwMTQgc2V2ZXJlIFNhaGVsIGRyb3VnaHQgJiBORSBCcmF6aWwgZmxvb2RpbmcuJ1xuICAgICAgICAgICAgOiAnVHJvcGljYWwgcmFpbiBiZWx0IGFsaWduZWQgd2l0aCBXZXN0IEFmcmljYW4gbW9uc29vbi4nO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnSVRDWiAvIFNhaGVsIEJlbHQnLFxuICAgICAgICAgIGNvb3JkczogJzExXHUwMEIwTiAxNFx1MDBCMFcnLFxuICAgICAgICAgIGJvZHk6IGBSYWluIEJlbHQ6ICR7bGF0U3RyfSB8IFNhaGVsIFJhaW46ICR7TWF0aC5yb3VuZChzLnNhaGVsUmFpblBjdCl9JS4gJHtzaGlmdE5vdGV9YCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2dpbi1zZWFzJzpcbiAgICAgIGRlZmF1bHQ6IHtcbiAgICAgICAgY29uc3Qgc2lua1N0YXRlID1cbiAgICAgICAgICBzLnN0YXR1cyA9PT0gJ2NvbGxhcHNlZCdcbiAgICAgICAgICAgID8gJ1NJTksgU1RBTExFRCBcdTIwMTQgRnJlc2ggbWVsdHdhdGVyIGNhcCBibG9ja3MgZGVlcCBjb252ZWN0aW9uLidcbiAgICAgICAgICAgIDogcy5zdGF0dXMgPT09ICd3ZWFrZW5pbmcnXG4gICAgICAgICAgICAgID8gJ0Rvd253ZWxsaW5nIHNsb3dpbmcgXHUyMDE0IGZyZXNod2F0ZXIgZGlsdXRpb24gcmVkdWNpbmcgZGVuc2l0eS4nXG4gICAgICAgICAgICAgIDogJ1N0cm9uZyBkZW5zZS13YXRlciBwbHVuZ2UgZHJpdmluZyBhYnlzc2FsIHJldHVybiBmbG93Lic7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdGl0bGU6ICdHSU4gU2VhcyBEb3dud2VsbGluZycsXG4gICAgICAgICAgY29vcmRzOiAnNjlcdTAwQjBOIDlcdTAwQjBXJyxcbiAgICAgICAgICBib2R5OiBgU2FsaW5pdHk6ICR7cy5lZmZlY3RpdmVTYWxpbml0eS50b0ZpeGVkKDEpfSBQU1UgfCBEZW5zaXR5OiAke3MucG9sYXJEZW5zaXR5LnRvRml4ZWQoMSl9IGtnL21cdTAwQjMuICR7c2lua1N0YXRlfWAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgR2FtZU1vZGUsIFNpbUNvbnRyb2xzLCBTaW1TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKG1vZGU6IEdhbWVNb2RlKSA9PiB2b2lkO1xuICBvbkNvbnRyb2xDaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPFNpbUNvbnRyb2xzPiwgZnJvbVNsaWRlcj86IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uUHVsc2U6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Td2l0Y2hNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHZvaWQ7XG4gIG9uQ29uc29sZVRvZ2dsZTogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIGdldFByb2JlQ29weTogKHJlZ2lvbklkOiBzdHJpbmcpID0+IHsgdGl0bGU6IHN0cmluZzsgY29vcmRzOiBzdHJpbmc7IGJvZHk6IHN0cmluZyB9O1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVaUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzZWxlY3RlZFRpdGxlTW9kZTogR2FtZU1vZGUgPSAnc2FuZGJveCc7XG4gIHByaXZhdGUgY29uc29sZU9wZW4gPSB0cnVlO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbENvbnNvbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1jb25zb2xlJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxBbW9jID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbW9jJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zdGF0dXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10ZW1wJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsRGVuc2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZGVuc2l0eScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhclRpcHBpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXRpcHBpbmcnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkQ2hhbGxlbmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtY2hhbGxlbmdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGJsQ2hhbGxlbmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1jaGFsbGVuZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGFsZXJ0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb2JlTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9iZS1uYW1lJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvYmVDb29yZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvYmUtY29vcmRzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvYmVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb2JlLWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlTW9kZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtbW9kZS1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyU2FsaW5pdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXNhbGluaXR5JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJNZWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1tZWx0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJXaW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci13aW5kJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0U2FsaW5pdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1zYWxpbml0eScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRNZWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtbWVsdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRXaW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtd2luZCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kb2NrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUHVsc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB1bHNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0xJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZC0yJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlc2V0Um93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXNldC1yb3cnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QcmVzZXRNZWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcmVzZXQtbWVsdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blByZXNldEZyZWV6ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHJlc2V0LWZyZWV6ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsSXRjeiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaXRjeicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFNhaGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zYWhlbCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGlja1NhbmRib3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGljay1zYW5kYm94JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGlja0NoYWxsZW5nZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWNrLWNoYWxsZW5nZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5RGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWRlc2MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlBbW9jID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYW1vYycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9TYW5kYm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10by1zYW5kYm94JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucGlja1NhbmRib3guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdGVkVGl0bGVNb2RlID0gJ3NhbmRib3gnO1xuICAgICAgdGhpcy5waWNrU2FuZGJveC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgdGhpcy5waWNrQ2hhbGxlbmdlLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBpY2tDaGFsbGVuZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdGVkVGl0bGVNb2RlID0gJ2NoYWxsZW5nZSc7XG4gICAgICB0aGlzLnBpY2tDaGFsbGVuZ2UuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIHRoaXMucGlja1NhbmRib3guY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJTYWxpbml0eS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29udHJvbENoYW5nZSh7IHBvbGFyU2FsaW5pdHk6IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJTYWxpbml0eS52YWx1ZSkgfSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlck1lbHQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbnRyb2xDaGFuZ2UoeyBpY2VNZWx0OiBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyTWVsdC52YWx1ZSkgfSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlcldpbmQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbnRyb2xDaGFuZ2UoeyBzdXJmYWNlV2luZHM6IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJXaW5kLnZhbHVlKSB9LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUHVsc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblB1bHNlKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc2V0KCkpO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ29udHJvbENoYW5nZSh7IHRpbWVTcGVlZDogMCB9KSk7XG4gICAgdGhpcy5idG5TcGVlZDEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkNvbnRyb2xDaGFuZ2UoeyB0aW1lU3BlZWQ6IDEgfSkpO1xuICAgIHRoaXMuYnRuU3BlZWQyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Db250cm9sQ2hhbmdlKHsgdGltZVNwZWVkOiAyIH0pKTtcblxuICAgIHRoaXMuYnRuUHJlc2V0TWVsdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29udHJvbENoYW5nZSh7IHBvbGFyU2FsaW5pdHk6IDM0LjQsIGljZU1lbHQ6IDAuMjQsIHN1cmZhY2VXaW5kczogMC45NSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUHJlc2V0RnJlZXplLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db250cm9sQ2hhbmdlKHsgcG9sYXJTYWxpbml0eTogMzIuOCwgaWNlTWVsdDogMC40NCwgc3VyZmFjZVdpbmRzOiAwLjcgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Nb2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dDogR2FtZU1vZGUgPSB0aGlzLmJ0bk1vZGUuZGF0YXNldC5tb2RlID09PSAnY2hhbGxlbmdlJyA/ICdzYW5kYm94JyA6ICdjaGFsbGVuZ2UnO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Td2l0Y2hNb2RlKG5leHQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Eb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRDb25zb2xlT3BlbighdGhpcy5jb25zb2xlT3Blbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgnY2hhbGxlbmdlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvU2FuZGJveC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgnc2FuZGJveCcpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldENvbnNvbGVPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvbnNvbGVPcGVuID0gb3BlbjtcbiAgICB0aGlzLmNvbnRyb2xDb25zb2xlLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsICFvcGVuKTtcbiAgICB0aGlzLmJ0bkRvY2suY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb3Blbik7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Db25zb2xlVG9nZ2xlKG9wZW4pO1xuICB9XG5cbiAgcHVibGljIGlzQ29uc29sZU9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY29uc29sZU9wZW47XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KGlzTW9iaWxlQ29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuc2V0Q29uc29sZU9wZW4oIWlzTW9iaWxlQ29tcGFjdCB8fCB3aW5kb3cuaW5uZXJXaWR0aCA+PSA3ODApO1xuICB9XG5cbiAgcHVibGljIHNob3dTdW1tYXJ5KHNjb3JlOiBudW1iZXIsIGFtb2NTdjogbnVtYmVyLCBjb2xsYXBzZXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuc3VtbWFyeVNjb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgICB0aGlzLnN1bW1hcnlBbW9jLnRleHRDb250ZW50ID0gYCR7YW1vY1N2LnRvRml4ZWQoMSl9IFN2YDtcbiAgICBpZiAoY29sbGFwc2VzID09PSAwICYmIGFtb2NTdiA+PSAxMCkge1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnQ09OVkVZT1IgU1RBQklMSVpFRCc7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ091dHN0YW5kaW5nIG9jZWFub2dyYXBoeSEgWW91IHByZXZlbnRlZCBBTU9DIGNvbGxhcHNlIGFuZCBrZXB0IE5vcnRoZXJuIEV1cm9wZSB0ZW1wZXJhdGUgdGhyb3VnaCBhbGwgMzAgeWVhcnMgb2YgZ2xhY2lhbCBtZWx0IHN1cmdlcy4nO1xuICAgIH0gZWxzZSBpZiAoYW1vY1N2ID49IDYuNSkge1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnUFVNUCBSRUNPVkVSRUQnO1xuICAgICAgdGhpcy5zdW1tYXJ5RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgIGBUaGUgY29udmV5b3IgZW5kdXJlZCAke2NvbGxhcHNlc30gZnJlZXplIGRpc3J1cHRpb24ocyksIGJ1dCB5b3VyIGludGVydmVudGlvbnMgcmVzdG9yZWQgZGVlcC13YXRlciBzaW5raW5nIGJlZm9yZSB0aGUgZGVjYWRlIGNsb3NlZC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9ICdOT1JUSCBBVExBTlRJQyBGUkVFWkUnO1xuICAgICAgdGhpcy5zdW1tYXJ5RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdGcmVzaHdhdGVyIGRpbHV0aW9uIHN0YWxsZWQgdGhlIHRoZXJtb2hhbGluZSBzaW5rIHB1bXAuIEJvb3N0IFBvbGFyIFNhbGluaXR5IGFuZCBjdXJiIEdsYWNpYWwgSWNlLU1lbHQgZWFybGllciBuZXh0IHJ1bi4nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBTaW1TdGF0ZSwgY29udHJvbHM6IFNpbUNvbnRyb2xzKTogdm9pZCB7XG4gICAgLy8gVG9wIHRlbGVtZXRyeVxuICAgIHRoaXMudmFsQW1vYy50ZXh0Q29udGVudCA9IGAke3N0YXRlLmFtb2NTdi50b0ZpeGVkKDEpfSBTdmA7XG4gICAgdGhpcy52YWxTdGF0dXMudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdGUuc3RhdHVzID09PSAnbm9taW5hbCcgPyAnTm9taW5hbCcgOiBzdGF0ZS5zdGF0dXMgPT09ICd3ZWFrZW5pbmcnID8gJ1dlYWtlbmluZycgOiAnQ29sbGFwc2VkJztcbiAgICB0aGlzLnZhbFN0YXR1cy5jbGFzc05hbWUgPSBgc3RhdHVzLXBpbGwgJHtzdGF0ZS5zdGF0dXMgPT09ICdub21pbmFsJyA/ICcnIDogc3RhdGUuc3RhdHVzfWA7XG5cbiAgICBjb25zdCB0ZW1wUHJlZml4ID0gc3RhdGUuZXVyb3BlVGVtcEMgPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudmFsVGVtcC50ZXh0Q29udGVudCA9IGAke3RlbXBQcmVmaXh9JHtzdGF0ZS5ldXJvcGVUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIHRoaXMudmFsVGVtcC5zdHlsZS5jb2xvciA9XG4gICAgICBzdGF0ZS5ldXJvcGVUZW1wQyA8PSAxLjAgPyAnI2E1ZjNmYycgOiBzdGF0ZS5ldXJvcGVUZW1wQyA8IDYuMCA/ICcjZmY5ZjQzJyA6ICcjZTJmMWZmJztcblxuICAgIHRoaXMudmFsRGVuc2l0eS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnBvbGFyRGVuc2l0eS50b0ZpeGVkKDEpfWA7XG4gICAgdGhpcy5iYXJUaXBwaW5nLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5zdGFiaWxpdHlQY3QpfSVgO1xuXG4gICAgLy8gQ2hhbGxlbmdlIGNhcmQgJiBtb2RlIGJhZGdlXG4gICAgY29uc3QgaXNDaGFsbGVuZ2UgPSBzdGF0ZS5tb2RlID09PSAnY2hhbGxlbmdlJztcbiAgICB0aGlzLmNhcmRDaGFsbGVuZ2Uuc3R5bGUuZGlzcGxheSA9IGlzQ2hhbGxlbmdlID8gJ2ZsZXgnIDogJ25vbmUnO1xuICAgIHRoaXMubGJsQ2hhbGxlbmdlLnRleHRDb250ZW50ID0gYFlyICR7TWF0aC5taW4oc3RhdGUuY2hhbGxlbmdlVGFyZ2V0WWVhcnMsIE1hdGguZmxvb3Ioc3RhdGUuc2ltWWVhcnMpICsgMSl9IC8gJHtzdGF0ZS5jaGFsbGVuZ2VUYXJnZXRZZWFyc31gO1xuICAgIHRoaXMudmFsU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZX1gO1xuXG4gICAgdGhpcy5idG5Nb2RlLmRhdGFzZXQubW9kZSA9IHN0YXRlLm1vZGU7XG4gICAgdGhpcy5idG5Nb2RlLnRleHRDb250ZW50ID0gaXNDaGFsbGVuZ2UgPyAnQ0hBTExFTkdFJyA6ICdTQU5EQk9YJztcbiAgICB0aGlzLmNvbnNvbGVNb2RlQmFkZ2UudGV4dENvbnRlbnQgPSBpc0NoYWxsZW5nZSA/ICdNRUxURE9XTicgOiAnRlJFRSBMQUInO1xuICAgIHRoaXMucHJlc2V0Um93LnN0eWxlLmRpc3BsYXkgPSBpc0NoYWxsZW5nZSA/ICdub25lJyA6ICdmbGV4JztcblxuICAgIC8vIFNsaWRlcnMgJiByZWFkb3V0cyAoc3luYyBwcm9ncmFtbWF0aWNhbGx5IHdoZW4gQ2hhbGxlbmdlIG1vZGUgb3IgUmVzZXQgbW9kaWZpZXMgdGhlbSlcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJTYWxpbml0eSkge1xuICAgICAgdGhpcy5zbGlkZXJTYWxpbml0eS52YWx1ZSA9IGNvbnRyb2xzLnBvbGFyU2FsaW5pdHkudG9GaXhlZCgxKTtcbiAgICB9XG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVyTWVsdCkge1xuICAgICAgdGhpcy5zbGlkZXJNZWx0LnZhbHVlID0gY29udHJvbHMuaWNlTWVsdC50b0ZpeGVkKDIpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJXaW5kKSB7XG4gICAgICB0aGlzLnNsaWRlcldpbmQudmFsdWUgPSBjb250cm9scy5zdXJmYWNlV2luZHMudG9GaXhlZCgyKTtcbiAgICB9XG4gICAgdGhpcy5yZWFkb3V0U2FsaW5pdHkudGV4dENvbnRlbnQgPSBgJHtjb250cm9scy5wb2xhclNhbGluaXR5LnRvRml4ZWQoMSl9IFBTVWA7XG4gICAgdGhpcy5yZWFkb3V0TWVsdC50ZXh0Q29udGVudCA9IGAke2NvbnRyb2xzLmljZU1lbHQudG9GaXhlZCgyKX0gU3ZgO1xuICAgIHRoaXMucmVhZG91dFdpbmQudGV4dENvbnRlbnQgPSBgJHtjb250cm9scy5zdXJmYWNlV2luZHMudG9GaXhlZCgyKX1cdTAwRDdgO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIHRoaXMuYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgY29udHJvbHMudGltZVNwZWVkID09PSAwKTtcbiAgICB0aGlzLmJ0blNwZWVkMS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBjb250cm9scy50aW1lU3BlZWQgPT09IDEpO1xuICAgIHRoaXMuYnRuU3BlZWQyLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGNvbnRyb2xzLnRpbWVTcGVlZCA9PT0gMik7XG5cbiAgICAvLyBQdWxzZSBidXR0b24gY29vbGRvd25cbiAgICBpZiAoc3RhdGUucHVsc2VDb29sZG93biA+IDAuMSkge1xuICAgICAgdGhpcy5idG5QdWxzZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0blB1bHNlLnRleHRDb250ZW50ID0gYFB1bHNlICgke01hdGguY2VpbChzdGF0ZS5wdWxzZUNvb2xkb3duKX1zKWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuUHVsc2UuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuUHVsc2UudGV4dENvbnRlbnQgPSAnU2FsaW5pdHkgUHVsc2UnO1xuICAgIH1cblxuICAgIC8vIENsaW1hdGUgZ3JpZFxuICAgIGNvbnN0IGxhdFN0ciA9XG4gICAgICBzdGF0ZS5pdGN6TGF0RGVnID49IDAgPyBgJHtzdGF0ZS5pdGN6TGF0RGVnLnRvRml4ZWQoMSl9XHUwMEIwTmAgOiBgJHtNYXRoLmFicyhzdGF0ZS5pdGN6TGF0RGVnKS50b0ZpeGVkKDEpfVx1MDBCMFNgO1xuICAgIGNvbnN0IGl0Y3pUYWcgPSBzdGF0ZS5pdGN6TGF0RGVnIDwgMy4wID8gJ1NvdXRoJyA6ICdOb3JtYWwnO1xuICAgIHRoaXMudmFsSXRjei50ZXh0Q29udGVudCA9IGAke2xhdFN0cn0gXHUwMEI3ICR7aXRjelRhZ31gO1xuICAgIHRoaXMudmFsU2FoZWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLnNhaGVsUmFpblBjdCl9JWA7XG4gICAgdGhpcy52YWxTYWhlbC5zdHlsZS5jb2xvciA9IHN0YXRlLnNhaGVsUmFpblBjdCA8IDcwID8gJyNmZjlmNDMnIDogJyMyZGQ0YmYnO1xuXG4gICAgLy8gQWxlcnQgYmFubmVyXG4gICAgaWYgKHN0YXRlLmFsZXJ0VHlwZSA9PT0gJ25vbmUnIHx8ICFzdGF0ZS5hbGVydE1lc3NhZ2UpIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NOYW1lID0gJyc7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gJyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NOYW1lID0gYHZpc2libGUgJHtzdGF0ZS5hbGVydFR5cGV9YDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIudGV4dENvbnRlbnQgPSBzdGF0ZS5hbGVydE1lc3NhZ2U7XG4gICAgfVxuXG4gICAgLy8gUmVnaW9uIHByb2JlXG4gICAgY29uc3QgcHJvYmUgPSB0aGlzLmNhbGxiYWNrcy5nZXRQcm9iZUNvcHkoc3RhdGUuc2VsZWN0ZWRSZWdpb25JZCk7XG4gICAgdGhpcy5wcm9iZU5hbWUudGV4dENvbnRlbnQgPSBwcm9iZS50aXRsZTtcbiAgICB0aGlzLnByb2JlQ29vcmRzLnRleHRDb250ZW50ID0gcHJvYmUuY29vcmRzO1xuICAgIHRoaXMucHJvYmVCb2R5LnRleHRDb250ZW50ID0gcHJvYmUuYm9keTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBPY2Vhbk1hcFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBBbW9jU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHYW1lTW9kZSwgU2ltQ29udHJvbHMgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcblxuY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBzaW0gPSBuZXcgQW1vY1NpbXVsYXRpb24oKTtcbmNvbnN0IHJlbmRlcmVyID0gbmV3IE9jZWFuTWFwUmVuZGVyZXIoY2FudmFzKTtcbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzgsXG4gIHNmeFZvbHVtZTogMC42NSxcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdhYnlzc2FsX2hlYXRfcHVtcF9tdXRlZCcsXG4gIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG59KTtcblxubGV0IGF1ZGlvUmVhZHkgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmFzeW5jIGZ1bmN0aW9uIGVuc3VyZUF1ZGlvVW5sb2NrZWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWF1ZGlvUmVhZHkpIHtcbiAgICBhdWRpb1JlYWR5ID0gdHJ1ZTtcbiAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hYnlzc2FsX2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBzbGlkZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlci53YXYnLFxuICAgICAgcHVsc2U6ICdhc3NldHMvYXVkaW8vc2Z4X3B1bHNlLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicsXG4gICAgICBmcmVlemU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZyZWV6ZS53YXYnLFxuICAgICAgcmVzdG9yZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVzdG9yZS53YXYnLFxuICAgIH0pO1xuICB9XG4gIGlmICghYmdtU3RhcnRlZCAmJiAhYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogMTIwMCB9KTtcbiAgfVxufVxuXG5mdW5jdGlvbiB1cGRhdGVSZXNlcnZlZENvbnNvbGVTcGFjZSgpOiB2b2lkIHtcbiAgY29uc3Qgb3BlbiA9IGh1ZC5pc0NvbnNvbGVPcGVuKCkgJiYgc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICBpZiAoIW9wZW4pIHtcbiAgICByZW5kZXJlci5zZXRDb25zb2xlUmVzZXJ2ZWRSaWdodCgwKTtcbiAgfSBlbHNlIHtcbiAgICByZW5kZXJlci5zZXRDb25zb2xlUmVzZXJ2ZWRSaWdodCh3aW5kb3cuaW5uZXJXaWR0aCA8PSA5MDAgPyAyNTIgOiAzMDApO1xuICB9XG59XG5cbmNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgb25TdGFydDogKG1vZGU6IEdhbWVNb2RlKSA9PiB7XG4gICAgdm9pZCBlbnN1cmVBdWRpb1VubG9ja2VkKCkudGhlbigoKSA9PiBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1IH0pKTtcbiAgICBzdGFydFNpbXVsYXRpb24obW9kZSk7XG4gIH0sXG4gIG9uQ29udHJvbENoYW5nZTogKHBhcnRpYWw6IFBhcnRpYWw8U2ltQ29udHJvbHM+LCBmcm9tU2xpZGVyPzogYm9vbGVhbikgPT4ge1xuICAgIHNpbS5zZXRDb250cm9scyhwYXJ0aWFsKTtcbiAgICBpZiAoYXVkaW9SZWFkeSkge1xuICAgICAgaWYgKGZyb21TbGlkZXIpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnc2xpZGVyJywgeyB2b2x1bWU6IDAuMzUsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDk1IH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICB9LFxuICBvblB1bHNlOiAoKSA9PiB7XG4gICAgaWYgKHNpbS50cmlnZ2VyU2FsaW5pdHlQdWxzZSgpKSB7XG4gICAgICByZW5kZXJlci5zcGF3blJpcHBsZSgtOC41LCA2OS4yKTtcbiAgICAgIGlmIChhdWRpb1JlYWR5KSBhdWRpby5wbGF5U2Z4KCdwdWxzZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gICAgfVxuICB9LFxuICBvblJlc2V0OiAoKSA9PiB7XG4gICAgc2ltLnJlc2V0VG9CYXNlbGluZSgpO1xuICAgIGlmIChhdWRpb1JlYWR5KSBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIGh1ZC5zeW5jKHNpbS5zdGF0ZSwgc2ltLmNvbnRyb2xzKTtcbiAgfSxcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhYmdtU3RhcnRlZCAmJiBhdWRpb1JlYWR5KSB7XG4gICAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9LFxuICBvblN3aXRjaE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgIHNpbS5zZXRNb2RlKG1vZGUpO1xuICAgIGlmIChhdWRpb1JlYWR5KSBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICB9LFxuICBvbkNvbnNvbGVUb2dnbGU6ICgpID0+IHtcbiAgICB1cGRhdGVSZXNlcnZlZENvbnNvbGVTcGFjZSgpO1xuICB9LFxuICBnZXRQcm9iZUNvcHk6IChyZWdpb25JZDogc3RyaW5nKSA9PiBzaW0uZ2V0UmVnaW9uUHJvYmVDb3B5KHJlZ2lvbklkKSxcbn0pO1xuXG5mdW5jdGlvbiBzdGFydFNpbXVsYXRpb24obW9kZTogR2FtZU1vZGUgPSAnc2FuZGJveCcpOiB2b2lkIHtcbiAgc2ltLnN0YXJ0KG1vZGUpO1xuICBodWQuc2hvd0dhbWVwbGF5KHdpbmRvdy5pbm5lcldpZHRoIDw9IDkwMCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgPD0gNTAwKTtcbiAgdXBkYXRlUmVzZXJ2ZWRDb25zb2xlU3BhY2UoKTtcbiAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xufVxuXG4vLyBTaW11bGF0aW9uIGF1ZGlvICYgbW9kYWwgZXZlbnRzXG5zaW0ub24oJ3N0YXR1c0NoYW5nZScsIChzdGF0dXMsIHByZXYpID0+IHtcbiAgaWYgKCFhdWRpb1JlYWR5KSByZXR1cm47XG4gIGlmIChzdGF0dXMgPT09ICdjb2xsYXBzZWQnKSB7XG4gICAgYXVkaW8ucGxheVNmeCgnZnJlZXplJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigzNSk7XG4gIH0gZWxzZSBpZiAocHJldiA9PT0gJ2NvbGxhcHNlZCcpIHtcbiAgICBhdWRpby5wbGF5U2Z4KCdyZXN0b3JlJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH0gZWxzZSBpZiAoc3RhdHVzID09PSAnd2Vha2VuaW5nJykge1xuICAgIGF1ZGlvLnBsYXlTZngoJ3dhcm5pbmcnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgfVxufSk7XG5cbnNpbS5vbignY2hhbGxlbmdlQ29tcGxldGUnLCAoc2NvcmUsIGFtb2NTdiwgY29sbGFwc2VzKSA9PiB7XG4gIGlmIChhdWRpb1JlYWR5KSB7XG4gICAgYXVkaW8ucGxheVNmeChhbW9jU3YgPj0gNi41ID8gJ3Jlc3RvcmUnIDogJ2ZyZWV6ZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG4gIGh1ZC5zaG93U3VtbWFyeShzY29yZSwgYW1vY1N2LCBjb2xsYXBzZXMpO1xufSk7XG5cbi8vIERpcmVjdCBtYXAgY2FudmFzIGludGVyYWN0aW9uIChzZWxlY3QgdGVsZW1ldHJ5IGJlYWNvbnMgb3IgcHVsc2UgR0lOIFNlYXMgZG93bndlbGxpbmcpXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICBpZiAoc2ltLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gIHZvaWQgZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0TWFwKGUuY2xpZW50WCAtIHJlY3QubGVmdCwgZS5jbGllbnRZIC0gcmVjdC50b3ApO1xuICBpZiAoaGl0LnN0YXRpb25JZCkge1xuICAgIHNpbS5zZWxlY3RSZWdpb24oaGl0LnN0YXRpb25JZCk7XG4gICAgaWYgKGhpdC5pc1NpbmsgJiYgc2ltLnRyaWdnZXJTYWxpbml0eVB1bHNlKCkpIHtcbiAgICAgIHJlbmRlcmVyLnNwYXduUmlwcGxlKC04LjUsIDY5LjIpO1xuICAgICAgaWYgKGF1ZGlvUmVhZHkpIGF1ZGlvLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICB9IGVsc2UgaWYgKGF1ZGlvUmVhZHkpIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICB9XG4gICAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICB9XG59KTtcblxuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0TWFwKGUuY2xpZW50WCAtIHJlY3QubGVmdCwgZS5jbGllbnRZIC0gcmVjdC50b3ApO1xuICByZW5kZXJlci5zZXRIb3ZlcmVkU3RhdGlvbihoaXQuc3RhdGlvbklkID8/IG51bGwpO1xuICBjYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0LnN0YXRpb25JZCA/ICdwb2ludGVyJyA6ICdjcm9zc2hhaXInO1xufSk7XG5cbi8vIEtleWJvYXJkIHNob3J0Y3V0cyAoU3BhY2U6IHB1bHNlL3N0YXJ0LCBSOiByZXNldCwgUDogcGF1c2UsIDEvMjogc3BlZWQsIE06IG11dGUpXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB2b2lkIGVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICBzdGFydFNpbXVsYXRpb24oJ3NhbmRib3gnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAoc2ltLnRyaWdnZXJTYWxpbml0eVB1bHNlKCkpIHtcbiAgICAgIHJlbmRlcmVyLnNwYXduUmlwcGxlKC04LjUsIDY5LjIpO1xuICAgICAgaWYgKGF1ZGlvUmVhZHkpIGF1ZGlvLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgfVxuICB9IGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgIHNpbS5yZXNldFRvQmFzZWxpbmUoKTtcbiAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3AnIHx8IGUua2V5ID09PSAnUCcpIHtcbiAgICBzaW0uc2V0Q29udHJvbHMoeyB0aW1lU3BlZWQ6IHNpbS5jb250cm9scy50aW1lU3BlZWQgPT09IDAgPyAxIDogMCB9KTtcbiAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgc2ltLnNldENvbnRyb2xzKHsgcG9sYXJTYWxpbml0eTogc2ltLmNvbnRyb2xzLnBvbGFyU2FsaW5pdHkgKyAwLjIgfSk7XG4gIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgc2ltLnNldENvbnRyb2xzKHsgcG9sYXJTYWxpbml0eTogc2ltLmNvbnRyb2xzLnBvbGFyU2FsaW5pdHkgLSAwLjIgfSk7XG4gIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgIHNpbS5zZXRDb250cm9scyh7IGljZU1lbHQ6IHNpbS5jb250cm9scy5pY2VNZWx0ICsgMC4wMiB9KTtcbiAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICBzaW0uc2V0Q29udHJvbHMoeyBpY2VNZWx0OiBzaW0uY29udHJvbHMuaWNlTWVsdCAtIDAuMDIgfSk7XG4gIH1cbn0pO1xuXG4vLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgKGxlZnQgc3RpY2sgYWRqdXN0cyBTYWxpbml0eSAmIEljZS1NZWx0LCBBIGJ1dHRvbiBmaXJlcyBTYWxpbml0eSBQdWxzZSlcbmxldCBwcmV2R2FtZXBhZEEgPSBmYWxzZTtcbmZ1bmN0aW9uIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gIGNvbnN0IGF4WCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yID8gcGFkLmF4ZXNbMF0gOiAwO1xuICBjb25zdCBheFkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMiA/IHBhZC5heGVzWzFdIDogMDtcbiAgaWYgKGF4WCAhPT0gMCB8fCBheFkgIT09IDApIHtcbiAgICBzaW0uc2V0Q29udHJvbHMoe1xuICAgICAgaWNlTWVsdDogc2ltLmNvbnRyb2xzLmljZU1lbHQgKyBheFggKiAwLjE2ICogZHQsXG4gICAgICBwb2xhclNhbGluaXR5OiBzaW0uY29udHJvbHMucG9sYXJTYWxpbml0eSAtIGF4WSAqIDEuNCAqIGR0LFxuICAgIH0pO1xuICB9XG4gIGNvbnN0IGJ0bkEgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgaWYgKGJ0bkEgJiYgIXByZXZHYW1lcGFkQSkge1xuICAgIGlmIChzaW0udHJpZ2dlclNhbGluaXR5UHVsc2UoKSkge1xuICAgICAgcmVuZGVyZXIuc3Bhd25SaXBwbGUoLTguNSwgNjkuMik7XG4gICAgICBpZiAoYXVkaW9SZWFkeSkgYXVkaW8ucGxheVNmeCgncHVsc2UnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICB9XG4gIH1cbiAgcHJldkdhbWVwYWRBID0gYnRuQTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICByZW5kZXJlci5yZXNpemUoKTtcbiAgdXBkYXRlUmVzZXJ2ZWRDb25zb2xlU3BhY2UoKTtcbn1cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuXG4vLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGluc3BlY3Rpb24gJiBwbGF5dGVzdGluZ1xuZnVuY3Rpb24gc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICBjb25zdCBzID0gc2ltLnN0YXRlO1xuICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgIG1vZGU6IHMubW9kZSxcbiAgICBzY29yZTogcy5zY29yZSxcbiAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHMuY29sbGFwc2VDb3VudCksXG4gICAgcGxheWVyOiB7IHg6IC04LjUsIHk6IDY5LjIgfSxcbiAgICBhbW9jU3Y6IE51bWJlcihzLmFtb2NTdi50b0ZpeGVkKDIpKSxcbiAgICBldXJvcGVUZW1wQzogTnVtYmVyKHMuZXVyb3BlVGVtcEMudG9GaXhlZCgyKSksXG4gICAgcG9sYXJEZW5zaXR5OiBOdW1iZXIocy5wb2xhckRlbnNpdHkudG9GaXhlZCgyKSksXG4gICAgZnJlZXplTGV2ZWw6IE51bWJlcihzLmZyZWV6ZUxldmVsLnRvRml4ZWQoMikpLFxuICAgIHN0YXR1czogcy5zdGF0dXMsXG4gICAgc2ltWWVhcnM6IE51bWJlcihzLnNpbVllYXJzLnRvRml4ZWQoMikpLFxuICAgIGNvbnRyb2xzOiB7IC4uLnNpbS5jb250cm9scyB9LFxuICB9O1xufVxuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgbW9kZTogJ3NhbmRib3gnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIHBsYXllcjogeyB4OiAtOC41LCB5OiA2OS4yIH0sXG4gICAgYW1vY1N2OiAxOC4yLFxuICAgIGV1cm9wZVRlbXBDOiA5LjUsXG4gICAgcG9sYXJEZW5zaXR5OiAxMDI3LjY1LFxuICAgIGZyZWV6ZUxldmVsOiAwLFxuICAgIHN0YXR1czogJ25vbWluYWwnLFxuICAgIHNpbVllYXJzOiAwLFxuICAgIGNvbnRyb2xzOiB7IC4uLnNpbS5jb250cm9scyB9LFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBzaW0uc3RlcChzdGVwRHQpO1xuICAgIH1cbiAgICBodWQuc3luYyhzaW0uc3RhdGUsIHNpbS5jb250cm9scyk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHN0ZXBEdCwgc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgc2ltLnNldENvbnRyb2xzKHsgdGltZVNwZWVkOiAwIH0pO1xuICAgIGh1ZC5zeW5jKHNpbS5zdGF0ZSwgc2ltLmNvbnRyb2xzKTtcbiAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBzaW0uc2V0Q29udHJvbHMoeyB0aW1lU3BlZWQ6IDEgfSk7XG4gICAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfSxcbiAgc3RhcnQobW9kZTogR2FtZU1vZGUgPSAnc2FuZGJveCcpIHtcbiAgICBzdGFydFNpbXVsYXRpb24obW9kZSk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9LFxuICBzZXRDb250cm9scyhwYXJ0aWFsOiBQYXJ0aWFsPFNpbUNvbnRyb2xzPikge1xuICAgIHNpbS5zZXRDb250cm9scyhwYXJ0aWFsKTtcbiAgICBodWQuc3luYyhzaW0uc3RhdGUsIHNpbS5jb250cm9scyk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9LFxuICB0cmlnZ2VyUHVsc2UoKSB7XG4gICAgaWYgKHNpbS50cmlnZ2VyU2FsaW5pdHlQdWxzZSgpKSB7XG4gICAgICByZW5kZXJlci5zcGF3blJpcHBsZSgtOC41LCA2OS4yKTtcbiAgICB9XG4gICAgaHVkLnN5bmMoc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfSxcbn07XG5cbi8vIE1haW4gYW5pbWF0aW9uIGxvb3BcbmxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xubGV0IHVpQWNjdW0gPSAwO1xuXG5mdW5jdGlvbiBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgbGFzdFRpbWUgPSBub3c7XG5cbiAgcG9sbEdhbWVwYWQoZHQpO1xuICBzaW0uc3RlcChkdCk7XG4gIHJlbmRlcmVyLnJlbmRlcihkdCwgc2ltLnN0YXRlLCBzaW0uY29udHJvbHMpO1xuXG4gIHVpQWNjdW0gKz0gZHQ7XG4gIGlmICh1aUFjY3VtID49IDAuMDgpIHtcbiAgICB1aUFjY3VtID0gMDtcbiAgICBodWQuc3luYyhzaW0uc3RhdGUsIHNpbS5jb250cm9scyk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG4vLyBTdGFydCBsb29wIGFmdGVyIGZvbnRzIGFyZSByZWFkeSAod2l0aCBmYXN0IGZhbGxiYWNrKVxuUHJvbWlzZS5yYWNlKFtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuXSkuZmluYWxseSgoKSA9PiB7XG4gIGhhbmRsZVJlc2l6ZSgpO1xuICBodWQuc3luYyhzaW0uc3RhdGUsIHNpbS5jb250cm9scyk7XG4gIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxVQUFVLElBQUksT0FBTztBQUFBLFlBQzFELFFBQU8sUUFBUSxRQUFRLEdBQUc7QUFBQSxNQUNqQztBQVNBLGVBQVNBLGdCQUFlO0FBQ3RCLGFBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsYUFBYSxTQUFTLGFBQWE7QUFDeEQsWUFBSSxRQUFRLENBQUMsR0FDVCxRQUNBO0FBRUosWUFBSSxLQUFLLGlCQUFpQixFQUFHLFFBQU87QUFFcEMsYUFBSyxRQUFTLFNBQVMsS0FBSyxTQUFVO0FBQ3BDLGNBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxFQUFHLE9BQU0sS0FBSyxTQUFTLEtBQUssTUFBTSxDQUFDLElBQUksSUFBSTtBQUFBLFFBQ3RFO0FBRUEsWUFBSSxPQUFPLHVCQUF1QjtBQUNoQyxpQkFBTyxNQUFNLE9BQU8sT0FBTyxzQkFBc0IsTUFBTSxDQUFDO0FBQUEsUUFDMUQ7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxZQUFZLFNBQVMsVUFBVSxPQUFPO0FBQzNELFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxXQUFXLEtBQUssUUFBUSxHQUFHO0FBRS9CLFlBQUksQ0FBQyxTQUFVLFFBQU8sQ0FBQztBQUN2QixZQUFJLFNBQVMsR0FBSSxRQUFPLENBQUMsU0FBUyxFQUFFO0FBRXBDLGlCQUFTLElBQUksR0FBRyxJQUFJLFNBQVMsUUFBUSxLQUFLLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDbEUsYUFBRyxDQUFDLElBQUksU0FBUyxDQUFDLEVBQUU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGdCQUFnQixTQUFTLGNBQWMsT0FBTztBQUNuRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLENBQUMsVUFBVyxRQUFPO0FBQ3ZCLFlBQUksVUFBVSxHQUFJLFFBQU87QUFDekIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFDckUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFFL0IsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHLEdBQzVCLE1BQU0sVUFBVSxRQUNoQixNQUNBO0FBRUosWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FBSSxVQUFVLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxJQUFJLFFBQVcsSUFBSTtBQUU1RSxrQkFBUSxLQUFLO0FBQUEsWUFDWCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxPQUFPLEdBQUc7QUFBQSxZQUNyRCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLEVBQUUsR0FBRztBQUFBLFlBQ3pELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUM3RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNqRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ3JFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxVQUMzRTtBQUVBLGVBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQ2xELGlCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLFVBQzNCO0FBRUEsb0JBQVUsR0FBRyxNQUFNLFVBQVUsU0FBUyxJQUFJO0FBQUEsUUFDNUMsT0FBTztBQUNMLGNBQUksU0FBUyxVQUFVLFFBQ25CO0FBRUosZUFBSyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUs7QUFDM0IsZ0JBQUksVUFBVSxDQUFDLEVBQUUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLENBQUMsRUFBRSxJQUFJLFFBQVcsSUFBSTtBQUVsRixvQkFBUSxLQUFLO0FBQUEsY0FDWCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQUc7QUFBQSxjQUNwRCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFBRztBQUFBLGNBQ3hELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUM1RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUNoRTtBQUNFLG9CQUFJLENBQUMsS0FBTSxNQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUM3RCx1QkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxnQkFDM0I7QUFFQSwwQkFBVSxDQUFDLEVBQUUsR0FBRyxNQUFNLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSTtBQUFBLFlBQ3BEO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxLQUFLLFNBQVMsR0FBRyxPQUFPLElBQUksU0FBUztBQUMxRCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxLQUFLO0FBQUEsTUFDcEQ7QUFXQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLFNBQVM7QUFDOUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLE1BQ25EO0FBWUEsTUFBQUEsY0FBYSxVQUFVLGlCQUFpQixTQUFTLGVBQWUsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN4RixZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUMvQixZQUFJLENBQUMsSUFBSTtBQUNQLHFCQUFXLE1BQU0sR0FBRztBQUNwQixpQkFBTztBQUFBLFFBQ1Q7QUFFQSxZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FDRSxVQUFVLE9BQU8sT0FDaEIsQ0FBQyxRQUFRLFVBQVUsVUFDbkIsQ0FBQyxXQUFXLFVBQVUsWUFBWSxVQUNuQztBQUNBLHVCQUFXLE1BQU0sR0FBRztBQUFBLFVBQ3RCO0FBQUEsUUFDRixPQUFPO0FBQ0wsbUJBQVMsSUFBSSxHQUFHLFNBQVMsQ0FBQyxHQUFHLFNBQVMsVUFBVSxRQUFRLElBQUksUUFBUSxLQUFLO0FBQ3ZFLGdCQUNFLFVBQVUsQ0FBQyxFQUFFLE9BQU8sTUFDbkIsUUFBUSxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQ3RCLFdBQVcsVUFBVSxDQUFDLEVBQUUsWUFBWSxTQUNyQztBQUNBLHFCQUFPLEtBQUssVUFBVSxDQUFDLENBQUM7QUFBQSxZQUMxQjtBQUFBLFVBQ0Y7QUFLQSxjQUFJLE9BQU8sT0FBUSxNQUFLLFFBQVEsR0FBRyxJQUFJLE9BQU8sV0FBVyxJQUFJLE9BQU8sQ0FBQyxJQUFJO0FBQUEsY0FDcEUsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUMzQjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLHFCQUFxQixTQUFTLG1CQUFtQixPQUFPO0FBQzdFLFlBQUk7QUFFSixZQUFJLE9BQU87QUFDVCxnQkFBTSxTQUFTLFNBQVMsUUFBUTtBQUNoQyxjQUFJLEtBQUssUUFBUSxHQUFHLEVBQUcsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUM3QyxPQUFPO0FBQ0wsZUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBS0EsTUFBQUEsY0FBYSxVQUFVLE1BQU1BLGNBQWEsVUFBVTtBQUNwRCxNQUFBQSxjQUFhLFVBQVUsY0FBY0EsY0FBYSxVQUFVO0FBSzVELE1BQUFBLGNBQWEsV0FBVztBQUt4QixNQUFBQSxjQUFhLGVBQWVBO0FBSzVCLFVBQUksZ0JBQWdCLE9BQU8sUUFBUTtBQUNqQyxlQUFPLFVBQVVBO0FBQUEsTUFDbkI7QUFBQTtBQUFBOzs7QUNuUkEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7OztBQ3hGQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMzYU8sTUFBTSxnQkFBK0I7QUFBQSxJQUMxQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sQ0FBQyxNQUFNLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQ2hFLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUMvRCxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFDL0QsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssQ0FBQztBQUFBLFFBQzlELENBQUMsS0FBSyxDQUFDO0FBQUEsUUFBRyxDQUFDLE1BQU0sQ0FBQztBQUFBLFFBQUcsQ0FBQyxNQUFNLEVBQUU7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixDQUFDLE9BQU8sRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLElBQUk7QUFBQSxRQUFHLENBQUMsT0FBTyxJQUFJO0FBQUEsUUFBRyxDQUFDLE9BQU8sSUFBSTtBQUFBLFFBQUcsQ0FBQyxPQUFPLElBQUk7QUFBQSxRQUFHLENBQUMsT0FBTyxFQUFFO0FBQUEsTUFDbkY7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sQ0FBQyxLQUFLLENBQUM7QUFBQSxRQUFHLENBQUMsS0FBSyxJQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssSUFBSTtBQUFBLFFBQUcsQ0FBQyxLQUFLLENBQUM7QUFBQSxRQUFHLENBQUMsS0FBSyxDQUFDO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQ2hFLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUFHLENBQUMsS0FBSyxHQUFHO0FBQUEsUUFBRyxDQUFDLEtBQUssR0FBRztBQUFBLFFBQUcsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUNuRSxDQUFDLEtBQUssR0FBRztBQUFBLFFBQUcsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUFHLENBQUMsS0FBSyxHQUFHO0FBQUEsUUFBRyxDQUFDLEtBQUssQ0FBQztBQUFBLFFBQUcsQ0FBQyxLQUFLLENBQUM7QUFBQSxNQUN2RDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixRQUFRO0FBQUEsUUFDTixDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFDL0QsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBRTtBQUFBLFFBQUcsQ0FBQyxLQUFLLEVBQUU7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFFO0FBQUEsTUFDdEQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLFFBQ04sQ0FBQyxLQUFLLElBQUk7QUFBQSxRQUFHLENBQUMsS0FBSyxJQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssSUFBSTtBQUFBLFFBQUcsQ0FBQyxLQUFLLElBQUk7QUFBQSxRQUFHLENBQUMsS0FBSyxJQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssSUFBSTtBQUFBLE1BQzdFO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxRQUNOLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLE1BQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsS0FBSyxJQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssSUFBSTtBQUFBLFFBQ2pFLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLE1BQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsTUFDdkQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLFFBQ04sQ0FBQyxPQUFPLElBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsT0FBTyxJQUFJO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLFFBQ04sQ0FBQyxNQUFNLEVBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLE1BQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFJO0FBQUEsUUFDbEUsQ0FBQyxLQUFLLElBQUk7QUFBQSxRQUFHLENBQUMsS0FBSyxFQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsSUFBTSxFQUFJO0FBQUEsUUFDaEUsQ0FBQyxNQUFNLEVBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFDbkUsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsSUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLE1BQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxNQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsSUFBTSxJQUFJO0FBQUEsUUFDbkUsQ0FBQyxNQUFNLEVBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLEtBQUssRUFBSTtBQUFBLFFBQUcsQ0FBQyxHQUFLLElBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFDakUsQ0FBQyxJQUFNLElBQUk7QUFBQSxRQUFHLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFBRyxDQUFDLElBQU0sSUFBSTtBQUFBLFFBQUcsQ0FBQyxJQUFNLEVBQUk7QUFBQSxRQUFHLENBQUMsSUFBTSxFQUFJO0FBQUEsUUFDbkUsQ0FBQyxJQUFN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
