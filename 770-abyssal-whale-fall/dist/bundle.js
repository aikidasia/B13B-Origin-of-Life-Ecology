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

  // ../tmp/pf-build-phaser-shim-YkmZiQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YkmZiQ/phaser-global-shim.cjs"(exports, module) {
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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    muteStorageKey: "abyssal_whale_fall_muted",
    defaultSfxMinGapMs: 60
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudioAssets() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/abyss_bgm.mp3",
      deploy: "assets/audio/deploy.wav",
      bloom: "assets/audio/bloom.wav",
      mat_spread: "assets/audio/mat_spread.wav",
      sonar_deter: "assets/audio/sonar_deter.wav",
      stage_shift: "assets/audio/stage_shift.wav",
      shark_alert: "assets/audio/shark_alert.wav",
      ui_click: "assets/audio/ui_click.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 900 });
    }
  }
  function playSfx(key, opts) {
    audio.playSfx(key, opts);
  }
  function toggleAudioMute() {
    audio.unlock();
    return audio.toggleMute();
  }
  function isAudioMuted() {
    return audio.isMuted();
  }

  // src/scenes/AbyssScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var WORLD_WIDTH = 2200;
  var WORLD_HEIGHT = 900;
  var SEAFLOOR_Y = 690;
  var WHALE_X = 1100;
  var WHALE_Y = SEAFLOOR_Y + 12;
  var WHALE_SPAN_HALF = 285;
  var MAX_YEAR = 50;
  var STAGES = {
    1: {
      id: 1,
      roman: "I",
      name: "Mobile Scavengers",
      shortName: "I. Mobile Scavengers",
      startYear: 0,
      endYear: 2,
      yearsPerSec: 0.085,
      whaleFrame: 0,
      accentColor: "#58e1eb",
      bannerDesc: "Deploy hagfish to strip soft tissue efficiently. Click patrolling sleeper sharks or pulse sonar to redirect them.",
      tools: ["hagfish", "deter"]
    },
    2: {
      id: 2,
      roman: "II",
      name: "Enrichment Opportunists",
      shortName: "II. Enrichment Opportunists",
      startYear: 2,
      endYear: 10,
      yearsPerSec: 0.25,
      whaleFrame: 1,
      accentColor: "#f7b955",
      bannerDesc: "Seed Osedax bone-eating worms along the exposed skeleton, then trigger Osedax Bloom to unlock hidden marrow lipids.",
      tools: ["osedax", "bloom", "deter"]
    },
    3: {
      id: 3,
      roman: "III",
      name: "Sulfophilic Bacteria Mats",
      shortName: "III. Sulfophilic Mats",
      startYear: 10,
      endYear: 30,
      yearsPerSec: 0.52,
      whaleFrame: 2,
      accentColor: "#48e5a7",
      bannerDesc: "Spread glowing bacterial mats across the seafloor sediment to generate hydrogen sulfide and fuel chemosynthetic tubeworms.",
      tools: ["mat", "tubeworm", "bloom"]
    },
    4: {
      id: 4,
      roman: "IV",
      name: "Bare-Bone Reef",
      shortName: "IV. Bare-Bone Reef",
      startYear: 30,
      endYear: 50,
      yearsPerSec: 0.56,
      whaleFrame: 3,
      accentColor: "#b497ff",
      bannerDesc: "Anchor cold-water corals, glass sponges, and crinoids along the weathered skeleton to lock in 50-year carbon sequestration.",
      tools: ["coral", "current", "tubeworm"]
    }
  };
  var TOOLS = {
    hagfish: {
      id: "hagfish",
      label: "Deploy Hagfish",
      shortDesc: "Strips soft tissue into lipids & carbon",
      costType: "flesh",
      costAmount: 10,
      cooldownSec: 0.25,
      hotkey: "1",
      placement: "carcass"
    },
    deter: {
      id: "deter",
      label: "Sonar Deterrent",
      shortDesc: "Redirects sleeper sharks away from scavengers",
      costType: "free",
      costAmount: 0,
      cooldownSec: 2.5,
      hotkey: "2",
      placement: "shark_or_any"
    },
    osedax: {
      id: "osedax",
      label: "Seed Osedax",
      shortDesc: "Bone-eating worms colonize exposed skeleton",
      costType: "lipids",
      costAmount: 10,
      cooldownSec: 0.25,
      hotkey: "1",
      placement: "carcass"
    },
    bloom: {
      id: "bloom",
      label: "Osedax Bloom",
      shortDesc: "Dissolves deep bone minerals for lipid surge",
      costType: "lipids",
      costAmount: 12,
      cooldownSec: 4.5,
      hotkey: "2",
      placement: "global"
    },
    mat: {
      id: "mat",
      label: "Expand Bacterial Mat",
      shortDesc: "Spreads microbial mat to produce sulfides",
      costType: "lipids",
      costAmount: 12,
      cooldownSec: 0.25,
      hotkey: "1",
      placement: "sediment"
    },
    tubeworm: {
      id: "tubeworm",
      label: "Seed Tubeworms",
      shortDesc: "Chemosynthetic plumes thrive on sulfide mats",
      costType: "sulfides",
      costAmount: 12,
      cooldownSec: 0.25,
      hotkey: "2",
      placement: "sediment"
    },
    coral: {
      id: "coral",
      label: "Seed Bone Reef",
      shortDesc: "Corals, sponges & crinoids lock long-term carbon",
      costType: "sulfides",
      costAmount: 12,
      cooldownSec: 0.25,
      hotkey: "1",
      placement: "carcass"
    },
    current: {
      id: "current",
      label: "Abyssal Current",
      shortDesc: "Nourishes reef filter-feeders for bonus carbon",
      costType: "free",
      costAmount: 0,
      cooldownSec: 4.5,
      hotkey: "2",
      placement: "global"
    }
  };
  function getStageForYear(year) {
    if (year < 2) return 1;
    if (year < 10) return 2;
    if (year < 30) return 3;
    return 4;
  }
  function yearToTimelinePercent(year) {
    const y = Math.max(0, Math.min(MAX_YEAR, year));
    if (y <= 2) return y / 2 * 12;
    if (y <= 10) return 12 + (y - 2) / 8 * 22;
    if (y <= 30) return 34 + (y - 10) / 20 * 36;
    return 70 + (y - 30) / 20 * 30;
  }

  // src/scenes/AbyssScene.ts
  var AbyssScene = class extends import_phaser.default.Scene {
    sim;
    onSceneReady;
    bgTile;
    raysGfx;
    seafloorGfx;
    matsGfx;
    fxGfx;
    snowGfx;
    whaleSprite;
    whaleGlowSprite;
    hagfishSprites = /* @__PURE__ */ new Map();
    sharkSprites = /* @__PURE__ */ new Map();
    osedaxSprites = /* @__PURE__ */ new Map();
    tubewormSprites = /* @__PURE__ */ new Map();
    coralSprites = /* @__PURE__ */ new Map();
    ripples = [];
    labels = [];
    snow = [];
    elapsed = 0;
    hudSyncTimer = 0;
    bloomFlash = 0;
    currentWaveAlpha = 0;
    // Camera panning state
    cameraTargetX = WHALE_X;
    isPointerDown = false;
    isDragging = false;
    dragStartX = 0;
    dragStartCamX = WHALE_X;
    cursors;
    keyA;
    keyD;
    boundResizeHandler;
    boundSimHandlers = [];
    constructor() {
      super({ key: "AbyssScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.onSceneReady = data.onReady;
      this.hagfishSprites.clear();
      this.sharkSprites.clear();
      this.osedaxSprites.clear();
      this.tubewormSprites.clear();
      this.coralSprites.clear();
      this.ripples = [];
      this.labels = [];
      this.elapsed = 0;
      this.hudSyncTimer = 0;
      this.bloomFlash = 0;
      this.currentWaveAlpha = 0;
      this.cameraTargetX = WHALE_X;
      this.isPointerDown = false;
      this.isDragging = false;
      this.dragStartX = 0;
      this.dragStartCamX = WHALE_X;
    }
    preload() {
      this.load.image("abyss_bg", "assets/backgrounds/abyss_bg.png");
      this.load.spritesheet("whale_stages", "assets/sprites/whale_stages.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("hagfish", "assets/sprites/hagfish.png");
      this.load.image("sleeper_shark", "assets/sprites/sleeper_shark.png");
      this.load.image("osedax_cluster", "assets/sprites/osedax_cluster.png");
      this.load.image("tubeworm_cluster", "assets/sprites/tubeworm_cluster.png");
      this.load.image("coral_reef_cluster", "assets/sprites/coral_reef_cluster.png");
    }
    create() {
      this.ensureProceduralTextures();
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.bgTile = this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "abyss_bg").setOrigin(0, 0);
      this.bgTile.setDepth(0);
      this.raysGfx = this.add.graphics().setDepth(2);
      this.seafloorGfx = this.add.graphics().setDepth(5);
      this.matsGfx = this.add.graphics().setDepth(7);
      this.whaleGlowSprite = this.add.image(WHALE_X, WHALE_Y - 52, "soft_glow").setScale(5.6, 2.2).setTint(2660792).setAlpha(0.24).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(8);
      this.whaleSprite = this.add.sprite(WHALE_X, WHALE_Y, "whale_stages", 0).setOrigin(0.5, 0.9).setScale(1.38).setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(26);
      this.snowGfx = this.add.graphics().setDepth(30);
      this.initMarineSnow();
      this.setupInput();
      this.bindSimEvents();
      this.updateLayout();
      this.boundResizeHandler = () => this.updateLayout();
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
        for (const h of this.boundSimHandlers) {
          this.sim.off(h.event, h.fn);
        }
        this.boundSimHandlers = [];
      });
      this.onSceneReady?.();
    }
    ensureProceduralTextures() {
      if (!this.textures.exists("soft_glow")) {
        const tex = this.textures.createCanvas("soft_glow", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.35, "rgba(255,255,255,0.42)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
        }
      }
    }
    initMarineSnow() {
      this.snow = [];
      for (let i = 0; i < 110; i++) {
        this.snow.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * (SEAFLOOR_Y + 80),
          r: 0.9 + Math.random() * 1.9,
          speedY: 7 + Math.random() * 14,
          driftPhase: Math.random() * Math.PI * 2,
          alpha: 0.18 + Math.random() * 0.42
        });
      }
    }
    updateLayout() {
      const w = Math.max(320, this.scale.width);
      const h = Math.max(240, this.scale.height);
      const cam = this.cameras.main;
      cam.setViewport(0, 0, w, h);
      const zoomY = h / 780;
      const zoomX = w / 1500;
      const zoom = import_phaser.default.Math.Clamp(Math.max(zoomY, zoomX * 0.85), 0.52, 1.35);
      cam.setZoom(zoom);
      const viewW = w / zoom;
      const minScrollX = 0;
      const maxScrollX = Math.max(0, WORLD_WIDTH - viewW);
      const desiredScrollX = import_phaser.default.Math.Clamp(this.cameraTargetX - viewW * 0.5, minScrollX, maxScrollX);
      const viewH = h / zoom;
      const desiredScrollY = import_phaser.default.Math.Clamp(SEAFLOOR_Y + 210 - viewH, 0, Math.max(0, WORLD_HEIGHT - viewH));
      cam.setScroll(desiredScrollX, desiredScrollY);
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        this.isPointerDown = true;
        this.isDragging = false;
        this.dragStartX = pointer.x;
        this.dragStartCamX = this.cameraTargetX;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown || !pointer.isDown) return;
        const dx = pointer.x - this.dragStartX;
        if (Math.abs(dx) > 10) {
          this.isDragging = true;
        }
        if (this.isDragging) {
          const zoom = this.cameras.main.zoom || 1;
          this.cameraTargetX = import_phaser.default.Math.Clamp(
            this.dragStartCamX - dx / zoom,
            360,
            WORLD_WIDTH - 360
          );
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isPointerDown) return;
        const wasDragging = this.isDragging;
        this.isPointerDown = false;
        this.isDragging = false;
        if (!wasDragging && this.sim.screen === "playing") {
          const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          this.sim.triggerActionAt(worldPt.x, worldPt.y);
        }
      });
      this.input.on("wheel", (_pointer, _objs, deltaX, deltaY) => {
        if (this.sim.screen !== "playing") return;
        const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
        this.cameraTargetX = import_phaser.default.Math.Clamp(this.cameraTargetX + delta * 0.65, 360, WORLD_WIDTH - 360);
      });
    }
    bindSimEvents() {
      const onStageChange = (stageId) => {
        const def = STAGES[stageId];
        if (this.whaleSprite) {
          this.whaleSprite.setFrame(def.whaleFrame);
          this.tweens.add({
            targets: this.whaleGlowSprite,
            alpha: { from: 0.72, to: 0.24 },
            duration: 1200,
            ease: "Sine.easeOut"
          });
        }
        const colorMap = {
          1: 5825003,
          2: 16234837,
          3: 4777383,
          4: 11835391
        };
        this.whaleGlowSprite?.setTint(colorMap[stageId]);
        this.ripples.push({
          x: WHALE_X,
          y: WHALE_Y - 60,
          radius: 30,
          maxRadius: 340,
          color: colorMap[stageId],
          alpha: 0.75
        });
      };
      const onRipple = (ev) => {
        this.ripples.push({
          x: ev.x,
          y: ev.y,
          radius: 12,
          maxRadius: ev.maxRadius,
          color: ev.color,
          alpha: 0.85
        });
      };
      const onFeedback = (ev) => {
        const txt = this.add.text(ev.x, ev.y, ev.text, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "18px",
          color: ev.color,
          stroke: "#040b18",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(35);
        this.labels.push({ textObj: txt, vy: -34, life: 1.45, maxLife: 1.45 });
      };
      const onBloomPulse = () => {
        this.bloomFlash = 1;
      };
      const onCurrentWave = () => {
        this.currentWaveAlpha = 1;
      };
      this.sim.on("stage-change", onStageChange);
      this.sim.on("ripple", onRipple);
      this.sim.on("feedback", onFeedback);
      this.sim.on("bloom-pulse", onBloomPulse);
      this.sim.on("current-wave", onCurrentWave);
      this.boundSimHandlers.push(
        { event: "stage-change", fn: onStageChange },
        { event: "ripple", fn: onRipple },
        { event: "feedback", fn: onFeedback },
        { event: "bloom-pulse", fn: onBloomPulse },
        { event: "current-wave", fn: onCurrentWave }
      );
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.elapsed += dt;
      this.sim.step(dt);
      this.handleCameraPan(dt);
      const expectedFrame = STAGES[this.sim.stage].whaleFrame;
      if (this.whaleSprite.frame.name !== String(expectedFrame)) {
        this.whaleSprite.setFrame(expectedFrame);
      }
      this.syncSprites(dt);
      this.drawTwilightRays();
      this.drawSeafloorAndMats();
      this.drawFxAndRipples(dt);
      this.drawMarineSnow(dt);
      this.updateLabels(dt);
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.085) {
        this.hudSyncTimer = 0;
        this.sim.emit("state", this.sim.getSnapshot());
      }
    }
    handleCameraPan(dt) {
      let panDir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) panDir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) panDir += 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (pad && Math.abs(pad.axes[0] || 0) > 0.2) {
            panDir += pad.axes[0];
          }
        }
      }
      if (Math.abs(panDir) > 0.01) {
        this.cameraTargetX = import_phaser.default.Math.Clamp(this.cameraTargetX + panDir * 420 * dt, 360, WORLD_WIDTH - 360);
      }
      const cam = this.cameras.main;
      const viewW = cam.width / cam.zoom;
      const maxScrollX = Math.max(0, WORLD_WIDTH - viewW);
      const targetScroll = import_phaser.default.Math.Clamp(this.cameraTargetX - viewW * 0.5, 0, maxScrollX);
      cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, targetScroll, Math.min(1, dt * 8));
      this.sim.cameraX = cam.scrollX + viewW * 0.5;
    }
    syncSprites(dt) {
      const activeHagIds = /* @__PURE__ */ new Set();
      for (const h of this.sim.hagfish) {
        activeHagIds.add(h.id);
        let sp = this.hagfishSprites.get(h.id);
        if (!sp) {
          sp = this.add.image(h.x, h.y, "hagfish").setScale(0.24).setDepth(18);
          this.hagfishSprites.set(h.id, sp);
        }
        sp.setPosition(h.x, h.y + Math.sin(h.phase) * 3.5);
        sp.setFlipX(!h.facingRight);
        sp.setRotation(Math.sin(h.phase * 1.1) * 0.08);
        if (h.disruptedTimer > 0) {
          sp.setTint(16234837);
        } else {
          sp.clearTint();
        }
      }
      for (const [id, sp] of this.hagfishSprites) {
        if (!activeHagIds.has(id)) {
          sp.destroy();
          this.hagfishSprites.delete(id);
        }
      }
      const activeSharkIds = /* @__PURE__ */ new Set();
      for (const s of this.sim.sharks) {
        activeSharkIds.add(s.id);
        let sp = this.sharkSprites.get(s.id);
        if (!sp) {
          sp = this.add.image(s.x, s.y, "sleeper_shark").setScale(0.62).setDepth(21);
          this.sharkSprites.set(s.id, sp);
        }
        sp.setPosition(s.x, s.y);
        sp.setFlipX(!s.facingRight);
        sp.setRotation(Math.sin(s.phase) * 0.035);
        sp.setAlpha(s.deterred ? 0.65 : 0.96);
      }
      for (const [id, sp] of this.sharkSprites) {
        if (!activeSharkIds.has(id)) {
          sp.destroy();
          this.sharkSprites.delete(id);
        }
      }
      const activeOsedaxIds = /* @__PURE__ */ new Set();
      for (const o of this.sim.osedax) {
        activeOsedaxIds.add(o.id);
        let sp = this.osedaxSprites.get(o.id);
        if (!sp) {
          sp = this.add.image(o.x, o.y, "osedax_cluster").setOrigin(0.5, 0.85).setScale(0.32).setDepth(14);
          this.osedaxSprites.set(o.id, sp);
        }
        const pulse = 1 + o.bloomGlow * 0.16;
        sp.setPosition(o.x, o.y);
        sp.setScale(0.32 * pulse);
        sp.setRotation(Math.sin(o.phase) * 0.07);
      }
      for (const [id, sp] of this.osedaxSprites) {
        if (!activeOsedaxIds.has(id)) {
          sp.destroy();
          this.osedaxSprites.delete(id);
        }
      }
      const activeTubeIds = /* @__PURE__ */ new Set();
      for (const t of this.sim.tubeworms) {
        activeTubeIds.add(t.id);
        let sp = this.tubewormSprites.get(t.id);
        if (!sp) {
          sp = this.add.image(t.x, t.y, "tubeworm_cluster").setOrigin(0.5, 0.92).setScale(0.38).setDepth(15);
          this.tubewormSprites.set(t.id, sp);
        }
        sp.setPosition(t.x, t.y);
        sp.setScale(t.onMat ? 0.41 : 0.34);
        sp.setRotation(Math.sin(t.phase) * 0.045);
      }
      for (const [id, sp] of this.tubewormSprites) {
        if (!activeTubeIds.has(id)) {
          sp.destroy();
          this.tubewormSprites.delete(id);
        }
      }
      const activeCoralIds = /* @__PURE__ */ new Set();
      for (const c of this.sim.corals) {
        activeCoralIds.add(c.id);
        let sp = this.coralSprites.get(c.id);
        if (!sp) {
          sp = this.add.image(c.x, c.y, "coral_reef_cluster").setOrigin(0.5, 0.9).setScale(0.38 * c.scale).setDepth(16);
          this.coralSprites.set(c.id, sp);
        }
        sp.setPosition(c.x, c.y);
        sp.setRotation(Math.sin(c.phase) * 0.035);
      }
      for (const [id, sp] of this.coralSprites) {
        if (!activeCoralIds.has(id)) {
          sp.destroy();
          this.coralSprites.delete(id);
        }
      }
      if (this.bloomFlash > 0) this.bloomFlash = Math.max(0, this.bloomFlash - dt * 1.4);
      if (this.currentWaveAlpha > 0) this.currentWaveAlpha = Math.max(0, this.currentWaveAlpha - dt * 0.65);
    }
    drawTwilightRays() {
      this.raysGfx.clear();
      for (let i = 0; i < 6; i++) {
        const baseX = 280 + i * 330 + Math.sin(this.elapsed * 0.25 + i * 1.3) * 45;
        const topW = 90 + i % 2 * 40;
        const botW = 240 + i % 3 * 50;
        const alpha = 0.035 + 0.018 * Math.sin(this.elapsed * 0.4 + i);
        this.raysGfx.fillStyle(5825003, alpha);
        this.raysGfx.beginPath();
        this.raysGfx.moveTo(baseX - topW * 0.5, 0);
        this.raysGfx.lineTo(baseX + topW * 0.5, 0);
        this.raysGfx.lineTo(baseX + botW * 0.5 + 80, SEAFLOOR_Y + 40);
        this.raysGfx.lineTo(baseX - botW * 0.5 + 80, SEAFLOOR_Y + 40);
        this.raysGfx.closePath();
        this.raysGfx.fillPath();
      }
    }
    drawSeafloorAndMats() {
      this.seafloorGfx.clear();
      this.seafloorGfx.fillStyle(595499, 0.92);
      this.seafloorGfx.beginPath();
      this.seafloorGfx.moveTo(0, WORLD_HEIGHT);
      this.seafloorGfx.lineTo(0, SEAFLOOR_Y + 6);
      for (let x = 0; x <= WORLD_WIDTH; x += 80) {
        const mound = Math.exp(-Math.pow((x - WHALE_X) / 420, 2)) * 16;
        const wave = Math.sin(x * 8e-3) * 6;
        this.seafloorGfx.lineTo(x, SEAFLOOR_Y + wave - mound);
      }
      this.seafloorGfx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
      this.seafloorGfx.closePath();
      this.seafloorGfx.fillPath();
      const enrichAlpha = Math.min(0.26, 0.06 + this.sim.carbonSequestered * 6e-3);
      this.seafloorGfx.fillStyle(2672567, enrichAlpha);
      this.seafloorGfx.fillEllipse(WHALE_X, SEAFLOOR_Y + 12, 740, 56);
      this.matsGfx.clear();
      for (const m of this.sim.mats) {
        const pulse = 1 + Math.sin(m.phase) * 0.06;
        const rx = m.radius * pulse;
        const ry = Math.max(18, m.radius * 0.24 * pulse);
        this.matsGfx.fillStyle(2611359, 0.16);
        this.matsGfx.fillEllipse(m.x, m.y, rx * 2.25, ry * 2.3);
        this.matsGfx.fillStyle(4777383, 0.34);
        this.matsGfx.fillEllipse(m.x, m.y, rx * 1.65, ry * 1.45);
        this.matsGfx.fillStyle(8978416, 0.45);
        this.matsGfx.fillEllipse(m.x, m.y - 2, rx * 0.9, ry * 0.6);
      }
    }
    drawFxAndRipples(dt) {
      this.fxGfx.clear();
      for (const s of this.sim.sharks) {
        if (!s.deterred) {
          const pulse = 0.22 + 0.12 * Math.sin(this.elapsed * 5);
          this.fxGfx.lineStyle(2, 16234837, pulse);
          this.fxGfx.strokeCircle(s.x, s.y, 130);
          this.fxGfx.lineStyle(1.5, 15890809, pulse * 0.7);
          this.fxGfx.strokeCircle(s.x, s.y, 175);
        }
      }
      if (this.bloomFlash > 0.01) {
        for (const o of this.sim.osedax) {
          this.fxGfx.fillStyle(4777383, this.bloomFlash * 0.38);
          this.fxGfx.fillCircle(o.x, o.y, 44 * (1.2 - this.bloomFlash * 0.3));
        }
      }
      if (this.currentWaveAlpha > 0.01) {
        this.fxGfx.lineStyle(3, 11835391, this.currentWaveAlpha * 0.45);
        for (let i = 0; i < 5; i++) {
          const y = SEAFLOOR_Y - 190 + i * 42;
          this.fxGfx.beginPath();
          for (let x = 220; x <= WORLD_WIDTH - 220; x += 60) {
            const wy = y + Math.sin(x * 0.012 - this.elapsed * 5 + i) * 14;
            if (x === 220) this.fxGfx.moveTo(x, wy);
            else this.fxGfx.lineTo(x, wy);
          }
          this.fxGfx.strokePath();
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 40 * dt;
        r.alpha -= dt * 0.9;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
        } else {
          this.fxGfx.lineStyle(2.5, r.color, r.alpha);
          this.fxGfx.strokeCircle(r.x, r.y, r.radius);
        }
      }
    }
    drawMarineSnow(dt) {
      this.snowGfx.clear();
      for (const p of this.snow) {
        p.y += p.speedY * dt;
        p.x += Math.sin(this.elapsed * 0.6 + p.driftPhase) * 6 * dt;
        if (p.y > SEAFLOOR_Y + 60) {
          p.y = -10;
          p.x = Math.random() * WORLD_WIDTH;
        }
        this.snowGfx.fillStyle(13167871, p.alpha);
        this.snowGfx.fillCircle(p.x, p.y, p.r);
      }
    }
    updateLabels(dt) {
      for (let i = this.labels.length - 1; i >= 0; i--) {
        const l = this.labels[i];
        l.life -= dt;
        l.textObj.y += l.vy * dt;
        l.textObj.setAlpha(Math.max(0, l.life / l.maxLife));
        if (l.life <= 0) {
          l.textObj.destroy();
          this.labels.splice(i, 1);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var EcosystemSim = class extends eventemitter3_default {
    screen = "title";
    year = 0;
    stage = 1;
    speed = 1;
    paused = false;
    selectedTool = "hagfish";
    carbonSequestered = 0;
    ecosystemHealth = 86;
    nutrients = {
      flesh: 100,
      lipids: 28,
      sulfides: 10
    };
    cooldowns = {
      hagfish: 0,
      deter: 0,
      osedax: 0,
      bloom: 0,
      mat: 0,
      tubeworm: 0,
      coral: 0,
      current: 0
    };
    hagfish = [];
    sharks = [];
    osedax = [];
    mats = [];
    tubeworms = [];
    corals = [];
    sharksDeterred = 0;
    bloomsTriggered = 0;
    currentsTriggered = 0;
    cameraX = WHALE_X;
    nextId = 1;
    sharkSpawnTimer = 4.2;
    disruptionAccum = 0;
    currentBoostTimer = 0;
    stageReports = /* @__PURE__ */ new Map();
    rngState = 133742;
    constructor() {
      super();
      this.seedAmbientTitleScene();
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    seedAmbientTitleScene() {
      this.hagfish = [];
      this.sharks = [];
      this.osedax = [];
      this.mats = [];
      this.tubeworms = [];
      this.corals = [];
      for (let i = 0; i < 3; i++) {
        this.spawnHagfish(WHALE_X - 180 + i * 170, WHALE_Y - 60 - i * 18);
      }
    }
    resetForRun() {
      this.rngState = 133742;
      this.nextId = 1;
      this.screen = "playing";
      this.year = 0;
      this.stage = 1;
      this.speed = 1;
      this.paused = false;
      this.selectedTool = "hagfish";
      this.carbonSequestered = 0.6;
      this.ecosystemHealth = 88;
      this.nutrients = { flesh: 100, lipids: 28, sulfides: 10 };
      for (const key of Object.keys(this.cooldowns)) {
        this.cooldowns[key] = 0;
      }
      this.hagfish = [];
      this.sharks = [];
      this.osedax = [];
      this.mats = [];
      this.tubeworms = [];
      this.corals = [];
      this.sharksDeterred = 0;
      this.bloomsTriggered = 0;
      this.currentsTriggered = 0;
      this.sharkSpawnTimer = 4;
      this.disruptionAccum = 0;
      this.currentBoostTimer = 0;
      this.stageReports.clear();
      this.spawnHagfish(WHALE_X - 140, WHALE_Y - 58);
      this.spawnHagfish(WHALE_X + 120, WHALE_Y - 72);
      this.emit("stage-change", 1);
      this.emit("state", this.getSnapshot());
    }
    setPaused(p) {
      if (this.screen !== "playing") return;
      this.paused = p;
      this.emit("state", this.getSnapshot());
    }
    setSpeed(s) {
      this.speed = s;
      if (this.paused && this.screen === "playing") {
        this.paused = false;
      }
      this.emit("state", this.getSnapshot());
    }
    selectTool(tool) {
      this.selectedTool = tool;
      this.emit("state", this.getSnapshot());
    }
    canAfford(toolId) {
      const def = TOOLS[toolId];
      if (this.cooldowns[toolId] > 0.01) return false;
      if (def.costType === "free") return true;
      return this.nutrients[def.costType] >= def.costAmount;
    }
    spendCost(toolId) {
      const def = TOOLS[toolId];
      if (!this.canAfford(toolId)) return false;
      if (def.costType !== "free") {
        this.nutrients[def.costType] = Math.max(0, this.nutrients[def.costType] - def.costAmount);
      }
      this.cooldowns[toolId] = def.cooldownSec;
      return true;
    }
    triggerGlobalTool(toolId) {
      if (this.screen !== "playing") return false;
      if (toolId === "bloom") {
        return this.triggerOsedaxBloom();
      }
      if (toolId === "current") {
        return this.triggerAbyssalCurrent();
      }
      if (toolId === "deter") {
        const activeShark = this.sharks.find((s) => !s.deterred);
        const tx = activeShark ? activeShark.x : WHALE_X;
        const ty = activeShark ? activeShark.y : WHALE_Y - 120;
        return this.triggerSonarDeterrent(tx, ty);
      }
      return false;
    }
    triggerActionAt(worldX, worldY) {
      if (this.screen !== "playing") return false;
      const clickedShark = this.sharks.find(
        (s) => !s.deterred && Math.hypot(s.x - worldX, s.y - worldY) < 120
      );
      if (clickedShark && this.cooldowns.deter <= 0.01) {
        return this.triggerSonarDeterrent(clickedShark.x, clickedShark.y);
      }
      const tool = this.selectedTool;
      switch (tool) {
        case "hagfish":
          return this.deployHagfishAt(worldX, worldY);
        case "deter":
          return this.triggerSonarDeterrent(worldX, worldY);
        case "osedax":
          return this.deployOsedaxAt(worldX, worldY);
        case "bloom":
          return this.triggerOsedaxBloom();
        case "mat":
          return this.deployMatAt(worldX);
        case "tubeworm":
          return this.deployTubewormAt(worldX);
        case "coral":
          return this.deployCoralAt(worldX, worldY);
        case "current":
          return this.triggerAbyssalCurrent();
      }
    }
    spawnHagfish(x, y) {
      const cx = Math.max(WHALE_X - 380, Math.min(WHALE_X + 380, x));
      const cy = Math.max(WHALE_Y - 210, Math.min(SEAFLOOR_Y - 18, y));
      this.hagfish.push({
        id: this.nextId++,
        x: cx,
        y: cy,
        targetX: WHALE_X + (this.rand() - 0.5) * 440,
        targetY: WHALE_Y - 45 - this.rand() * 85,
        vx: (this.rand() - 0.5) * 40,
        vy: 0,
        facingRight: this.rand() > 0.5,
        disruptedTimer: 0,
        phase: this.rand() * Math.PI * 2
      });
    }
    deployHagfishAt(worldX, worldY) {
      if (this.hagfish.length >= 14) {
        this.emit("feedback", { x: worldX, y: worldY - 24, text: "Scavenger capacity reached", color: "#9bc3da" });
        return false;
      }
      if (!this.spendCost("hagfish")) {
        this.emit("feedback", { x: worldX, y: worldY - 24, text: "Need 10 Flesh", color: "#f28a8a" });
        return false;
      }
      this.spawnHagfish(worldX, worldY);
      this.carbonSequestered += 0.35;
      this.emit("ripple", { x: worldX, y: worldY, color: 5825003, maxRadius: 72 });
      this.emit("feedback", { x: worldX, y: worldY - 30, text: "+Hagfish", color: "#58e1eb" });
      this.emit("sfx", "deploy");
      this.emit("state", this.getSnapshot());
      return true;
    }
    triggerSonarDeterrent(worldX, worldY) {
      if (!this.spendCost("deter")) {
        this.emit("feedback", { x: worldX, y: worldY - 24, text: "Sonar recharging...", color: "#9bc3da" });
        return false;
      }
      this.emit("ripple", { x: worldX, y: worldY, color: 5825003, maxRadius: 280 });
      this.emit("sfx", "sonar_deter");
      let deterredCount = 0;
      for (const shark of this.sharks) {
        if (!shark.deterred && Math.hypot(shark.x - worldX, shark.y - worldY) < 380) {
          shark.deterred = true;
          shark.deterTimer = 6;
          const goRight = shark.x >= WHALE_X;
          shark.facingRight = goRight;
          shark.vx = goRight ? 165 : -165;
          deterredCount++;
        }
      }
      if (deterredCount > 0) {
        this.sharksDeterred += deterredCount;
        const bonusCarbon = 0.85 * deterredCount;
        this.carbonSequestered += bonusCarbon;
        this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 4 * deterredCount);
        this.emit("feedback", {
          x: worldX,
          y: worldY - 36,
          text: `Shark Redirected! +${bonusCarbon.toFixed(1)}t C`,
          color: "#48e5a7"
        });
      } else {
        this.emit("feedback", { x: worldX, y: worldY - 30, text: "Sonar Pulse", color: "#58e1eb" });
      }
      this.emit("state", this.getSnapshot());
      return true;
    }
    deployOsedaxAt(worldX, worldY) {
      if (this.osedax.length >= 12) {
        this.emit("feedback", { x: worldX, y: worldY - 24, text: "Bones fully colonized", color: "#f7b955" });
        return false;
      }
      if (!this.spendCost("osedax")) {
        this.emit("feedback", { x: worldX, y: worldY - 24, text: "Need 10 Lipids", color: "#f7b955" });
        return false;
      }
      const clampedX = Math.max(WHALE_X - WHALE_SPAN_HALF + 25, Math.min(WHALE_X + WHALE_SPAN_HALF - 25, worldX));
      const norm = (clampedX - WHALE_X) / WHALE_SPAN_HALF;
      const archY = SEAFLOOR_Y - 48 - (1 - norm * norm) * 62 + (this.rand() - 0.5) * 20;
      this.osedax.push({
        id: this.nextId++,
        x: clampedX,
        y: archY,
        bloomGlow: 1,
        phase: this.rand() * Math.PI * 2
      });
      this.carbonSequestered += 0.45;
      this.emit("ripple", { x: clampedX, y: archY, color: 16234837, maxRadius: 80 });
      this.emit("feedback", { x: clampedX, y: archY - 36, text: "+Osedax Colony", color: "#f7b955" });
      this.emit("sfx", "deploy");
      this.emit("state", this.getSnapshot());
      return true;
    }
    triggerOsedaxBloom() {
      if (this.osedax.length === 0) {
        this.emit("feedback", { x: WHALE_X, y: WHALE_Y - 120, text: "Seed Osedax worms first!", color: "#f7b955" });
        return false;
      }
      if (!this.spendCost("bloom")) {
        this.emit("feedback", { x: WHALE_X, y: WHALE_Y - 120, text: "Bloom recharging or low Lipids", color: "#f7b955" });
        return false;
      }
      this.bloomsTriggered++;
      const lipidYield = 14 + this.osedax.length * 4.5;
      const carbonYield = 0.65 + this.osedax.length * 0.22;
      this.nutrients.lipids = Math.min(180, this.nutrients.lipids + lipidYield);
      this.carbonSequestered += carbonYield;
      this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 3);
      for (const o of this.osedax) {
        o.bloomGlow = 1.6;
        this.emit("ripple", { x: o.x, y: o.y, color: 4777383, maxRadius: 95 });
      }
      this.emit("bloom-pulse", { count: this.osedax.length });
      this.emit("feedback", {
        x: WHALE_X,
        y: WHALE_Y - 155,
        text: `Osedax Bloom! +${Math.round(lipidYield)} Lipids, +${carbonYield.toFixed(1)}t C`,
        color: "#48e5a7"
      });
      this.emit("sfx", "bloom");
      this.emit("state", this.getSnapshot());
      return true;
    }
    deployMatAt(worldX) {
      if (this.mats.length >= 10) {
        this.emit("feedback", { x: worldX, y: SEAFLOOR_Y - 30, text: "Seafloor mats at max spread", color: "#48e5a7" });
        return false;
      }
      if (!this.spendCost("mat")) {
        this.emit("feedback", { x: worldX, y: SEAFLOOR_Y - 30, text: "Need 12 Lipids", color: "#f7b955" });
        return false;
      }
      const clampedX = Math.max(260, Math.min(WORLD_WIDTH - 260, worldX));
      this.mats.push({
        id: this.nextId++,
        x: clampedX,
        y: SEAFLOOR_Y + 6 + (this.rand() - 0.5) * 14,
        radius: 46,
        maxRadius: 118 + this.rand() * 34,
        phase: this.rand() * Math.PI * 2
      });
      this.carbonSequestered += 0.55;
      this.emit("ripple", { x: clampedX, y: SEAFLOOR_Y, color: 4777383, maxRadius: 115 });
      this.emit("feedback", { x: clampedX, y: SEAFLOOR_Y - 38, text: "Bacterial Mat Expanding", color: "#48e5a7" });
      this.emit("sfx", "mat_spread");
      this.emit("state", this.getSnapshot());
      return true;
    }
    deployTubewormAt(worldX) {
      if (this.tubeworms.length >= 14) {
        this.emit("feedback", { x: worldX, y: SEAFLOOR_Y - 40, text: "Tubeworm fields full", color: "#58e1eb" });
        return false;
      }
      if (!this.spendCost("tubeworm")) {
        this.emit("feedback", { x: worldX, y: SEAFLOOR_Y - 40, text: "Need 12 Sulfides", color: "#48e5a7" });
        return false;
      }
      const clampedX = Math.max(260, Math.min(WORLD_WIDTH - 260, worldX));
      const onMat = this.mats.some((m) => Math.abs(m.x - clampedX) <= m.radius + 25);
      this.tubeworms.push({
        id: this.nextId++,
        x: clampedX,
        y: SEAFLOOR_Y + 4 + (this.rand() - 0.5) * 12,
        onMat,
        phase: this.rand() * Math.PI * 2
      });
      const bonus = onMat ? 0.85 : 0.45;
      this.carbonSequestered += bonus;
      this.emit("ripple", { x: clampedX, y: SEAFLOOR_Y - 12, color: 5825003, maxRadius: 85 });
      this.emit("feedback", {
        x: clampedX,
        y: SEAFLOOR_Y - 52,
        text: onMat ? "+Tubeworms (Mat Synergy!)" : "+Tubeworms",
        color: onMat ? "#48e5a7" : "#58e1eb"
      });
      this.emit("sfx", "deploy");
      this.emit("state", this.getSnapshot());
      return true;
    }
    deployCoralAt(worldX, worldY) {
      if (this.corals.length >= 14) {
        this.emit("feedback", { x: worldX, y: worldY - 30, text: "Bare-bone reef thriving at max", color: "#b497ff" });
        return false;
      }
      if (!this.spendCost("coral")) {
        this.emit("feedback", { x: worldX, y: worldY - 30, text: "Need 12 Sulfides", color: "#48e5a7" });
        return false;
      }
      const clampedX = Math.max(320, Math.min(WORLD_WIDTH - 320, worldX));
      const nearWhale = Math.abs(clampedX - WHALE_X) <= WHALE_SPAN_HALF + 15;
      let anchorY = SEAFLOOR_Y + 2;
      if (nearWhale) {
        const norm = (clampedX - WHALE_X) / (WHALE_SPAN_HALF + 15);
        anchorY = SEAFLOOR_Y - 34 - (1 - norm * norm) * 60 + (this.rand() - 0.5) * 18;
      }
      this.corals.push({
        id: this.nextId++,
        x: clampedX,
        y: anchorY,
        scale: 0.82 + this.rand() * 0.34,
        phase: this.rand() * Math.PI * 2
      });
      this.carbonSequestered += 1.05;
      this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 2);
      this.emit("ripple", { x: clampedX, y: anchorY, color: 11835391, maxRadius: 96 });
      this.emit("feedback", { x: clampedX, y: anchorY - 48, text: "+Reef Coral (+1.1t C)", color: "#b497ff" });
      this.emit("sfx", "deploy");
      this.emit("state", this.getSnapshot());
      return true;
    }
    triggerAbyssalCurrent() {
      if (!this.spendCost("current")) {
        this.emit("feedback", { x: WHALE_X, y: WHALE_Y - 120, text: "Current recharging...", color: "#9bc3da" });
        return false;
      }
      this.currentsTriggered++;
      this.currentBoostTimer = 6;
      const sulfideBoost = 10 + this.mats.length * 1.5;
      const carbonBonus = 0.7 + this.corals.length * 0.25 + this.tubeworms.length * 0.1;
      this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + sulfideBoost);
      this.carbonSequestered += carbonBonus;
      this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 3);
      this.emit("current-wave");
      this.emit("feedback", {
        x: WHALE_X,
        y: WHALE_Y - 155,
        text: `Abyssal Current! +${carbonBonus.toFixed(1)}t C`,
        color: "#b497ff"
      });
      this.emit("sfx", "bloom");
      this.emit("state", this.getSnapshot());
      return true;
    }
    step(realDt) {
      const dt = Math.min(0.1, Math.max(0, realDt));
      if (this.screen === "title") {
        this.updateHagfish(dt);
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const simDt = dt * this.speed;
      const cdDt = dt * (1 + (this.speed - 1) * 0.55);
      for (const key of Object.keys(this.cooldowns)) {
        if (this.cooldowns[key] > 0) {
          this.cooldowns[key] = Math.max(0, this.cooldowns[key] - cdDt);
        }
      }
      if (this.currentBoostTimer > 0) {
        this.currentBoostTimer = Math.max(0, this.currentBoostTimer - simDt);
      }
      const stageDef = STAGES[this.stage];
      const prevStage = this.stage;
      this.year = Math.min(MAX_YEAR, this.year + stageDef.yearsPerSec * simDt);
      const nextStage = getStageForYear(this.year);
      if (nextStage !== prevStage) {
        this.recordStageReport(prevStage);
        this.stage = nextStage;
        this.onEnterStage(nextStage);
      }
      this.updateSharks(simDt);
      this.updateHagfish(simDt);
      this.updateOsedax(simDt);
      this.updateMats(simDt);
      this.updateTubeworms(simDt);
      this.updateCorals(simDt);
      this.updateHealth(simDt);
      if (this.year >= MAX_YEAR) {
        this.recordStageReport(4);
        this.screen = "gameover";
        this.emit("sfx", "stage_shift");
        this.emit("gameover", this.getSnapshot());
        this.emit("state", this.getSnapshot());
      }
    }
    onEnterStage(stageId) {
      const def = STAGES[stageId];
      this.selectedTool = def.tools[0];
      if (stageId === 2) {
        this.nutrients.lipids = Math.min(180, this.nutrients.lipids + 22);
        if (this.osedax.length === 0) {
          this.osedax.push({ id: this.nextId++, x: WHALE_X - 40, y: SEAFLOOR_Y - 102, bloomGlow: 1.2, phase: 0 });
        }
      } else if (stageId === 3) {
        this.nutrients.lipids = Math.min(180, this.nutrients.lipids + 18);
        this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + 18);
        if (this.mats.length === 0) {
          this.mats.push({ id: this.nextId++, x: WHALE_X + 180, y: SEAFLOOR_Y + 6, radius: 55, maxRadius: 125, phase: 0 });
        }
      } else if (stageId === 4) {
        this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + 24);
        if (this.corals.length === 0) {
          this.corals.push({ id: this.nextId++, x: WHALE_X - 85, y: SEAFLOOR_Y - 88, scale: 0.95, phase: 0 });
        }
      }
      this.emit("stage-change", stageId);
      this.emit("sfx", "stage_shift");
      this.emit("state", this.getSnapshot());
    }
    updateSharks(simDt) {
      if (this.stage === 1 || this.stage === 2 && this.year < 5.5) {
        this.sharkSpawnTimer -= simDt;
        if (this.sharkSpawnTimer <= 0 && this.sharks.length < 2) {
          this.sharkSpawnTimer = this.stage === 1 ? 8.5 : 13.5;
          const fromLeft = this.rand() > 0.5;
          const shark = {
            id: this.nextId++,
            x: fromLeft ? 180 : WORLD_WIDTH - 180,
            y: SEAFLOOR_Y - 160 - this.rand() * 110,
            vx: fromLeft ? 74 : -74,
            facingRight: fromLeft,
            deterred: false,
            deterTimer: 0,
            phase: this.rand() * Math.PI * 2
          };
          this.sharks.push(shark);
          this.emit("shark-spawn", { id: shark.id });
          this.emit("sfx", "shark_alert");
        }
      }
      for (let i = this.sharks.length - 1; i >= 0; i--) {
        const s = this.sharks[i];
        s.phase += simDt * 2.2;
        s.x += s.vx * simDt;
        s.y += Math.sin(s.phase) * 10 * simDt;
        if (s.deterred) {
          s.deterTimer -= simDt;
        } else {
          for (const h of this.hagfish) {
            if (Math.hypot(h.x - s.x, h.y - s.y) < 220) {
              h.disruptedTimer = 2;
              this.disruptionAccum += simDt * 0.5;
            }
          }
        }
        if (s.x < -180 || s.x > WORLD_WIDTH + 180) {
          this.sharks.splice(i, 1);
        }
      }
    }
    updateHagfish(simDt) {
      let activeFeeders = 0;
      for (let i = this.hagfish.length - 1; i >= 0; i--) {
        const h = this.hagfish[i];
        h.phase += simDt * 3.8;
        if (this.stage >= 3) {
          const leaveDir = h.id % 2 === 0 ? 1 : -1;
          h.vx += leaveDir * 85 * simDt;
          h.vy -= 14 * simDt;
          h.x += h.vx * simDt;
          h.y += h.vy * simDt;
          h.facingRight = leaveDir > 0;
          if (h.x < -80 || h.x > WORLD_WIDTH + 80) {
            this.hagfish.splice(i, 1);
          }
          continue;
        }
        if (h.disruptedTimer > 0) {
          h.disruptedTimer = Math.max(0, h.disruptedTimer - simDt);
          const fleeDir = h.x < WHALE_X ? -1 : 1;
          h.vx += fleeDir * 95 * simDt;
          h.vy -= 28 * simDt;
        } else {
          const dx = h.targetX - h.x;
          const dy = h.targetY - h.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 28) {
            h.targetX = WHALE_X + (this.rand() - 0.5) * (WHALE_SPAN_HALF * 1.75);
            h.targetY = SEAFLOOR_Y - 38 - this.rand() * 110;
          } else {
            h.vx += dx / dist * 68 * simDt;
            h.vy += dy / dist * 52 * simDt;
          }
          activeFeeders++;
        }
        h.vx *= Math.pow(0.28, simDt);
        h.vy *= Math.pow(0.28, simDt);
        h.x = Math.max(240, Math.min(WORLD_WIDTH - 240, h.x + h.vx * simDt));
        h.y = Math.max(260, Math.min(SEAFLOOR_Y - 18, h.y + h.vy * simDt));
        if (Math.abs(h.vx) > 4) {
          h.facingRight = h.vx > 0;
        }
      }
      if (this.stage <= 2 && activeFeeders > 0) {
        const rate = this.stage === 1 ? 1 : 0.35;
        const fleshUsed = Math.min(this.nutrients.flesh, activeFeeders * 0.42 * rate * simDt);
        if (this.stage === 1 && this.nutrients.flesh < 55) {
          this.nutrients.flesh += 1.4 * simDt;
        }
        this.nutrients.flesh = Math.max(0, this.nutrients.flesh - fleshUsed * 0.3);
        this.nutrients.lipids = Math.min(180, this.nutrients.lipids + activeFeeders * 0.55 * rate * simDt);
        this.carbonSequestered += activeFeeders * 0.048 * rate * simDt;
      }
    }
    updateOsedax(simDt) {
      for (const o of this.osedax) {
        o.phase += simDt * 2.1;
        if (o.bloomGlow > 0) {
          o.bloomGlow = Math.max(0, o.bloomGlow - simDt * 0.65);
        }
      }
      if (this.osedax.length > 0 && this.stage >= 2 && this.stage <= 3) {
        const stageFactor = this.stage === 2 ? 1 : 0.5;
        this.nutrients.lipids = Math.min(180, this.nutrients.lipids + this.osedax.length * 0.62 * stageFactor * simDt);
        this.carbonSequestered += this.osedax.length * 0.045 * stageFactor * simDt;
      }
    }
    updateMats(simDt) {
      let totalCoverage = 0;
      for (const m of this.mats) {
        m.phase += simDt * 1.6;
        if (m.radius < m.maxRadius) {
          m.radius = Math.min(m.maxRadius, m.radius + 7.5 * simDt);
        }
        totalCoverage += m.radius / 110;
      }
      if (totalCoverage > 0 && this.stage >= 3) {
        const stageFactor = this.stage === 3 ? 1 : 0.65;
        this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + totalCoverage * 0.85 * stageFactor * simDt);
        this.carbonSequestered += totalCoverage * 0.052 * stageFactor * simDt;
      }
    }
    updateTubeworms(simDt) {
      let synergyPower = 0;
      for (const t of this.tubeworms) {
        t.phase += simDt * 2.4;
        if (!t.onMat && this.mats.some((m) => Math.abs(m.x - t.x) <= m.radius + 25)) {
          t.onMat = true;
        }
        synergyPower += t.onMat ? 1.45 : 0.75;
      }
      if (synergyPower > 0 && this.stage >= 3) {
        const boost = this.currentBoostTimer > 0 ? 1.4 : 1;
        this.carbonSequestered += synergyPower * 0.068 * boost * simDt;
      }
    }
    updateCorals(simDt) {
      for (const c of this.corals) {
        c.phase += simDt * 1.5;
      }
      if (this.corals.length > 0 && this.stage === 4) {
        const boost = this.currentBoostTimer > 0 ? 1.55 : 1;
        this.carbonSequestered += this.corals.length * 0.095 * boost * simDt;
      }
    }
    updateHealth(simDt) {
      let targetHealth = 72;
      if (this.stage === 1) {
        targetHealth = 68 + Math.min(26, this.hagfish.length * 4.5) + Math.min(12, this.sharksDeterred * 6);
      } else if (this.stage === 2) {
        targetHealth = 68 + Math.min(24, this.osedax.length * 4) + Math.min(12, this.bloomsTriggered * 6);
      } else if (this.stage === 3) {
        targetHealth = 68 + Math.min(18, this.mats.length * 3.5) + Math.min(18, this.tubeworms.length * 3);
      } else {
        targetHealth = 70 + Math.min(24, this.corals.length * 3.5) + Math.min(10, this.currentsTriggered * 4);
      }
      const activeDisrupted = this.hagfish.filter((h) => h.disruptedTimer > 0).length;
      targetHealth = Math.max(40, Math.min(100, targetHealth - activeDisrupted * 4));
      this.ecosystemHealth += (targetHealth - this.ecosystemHealth) * Math.min(1, simDt * 0.9);
    }
    rateScore(score) {
      if (score >= 78) return "Thriving";
      if (score >= 48) return "Balanced";
      return "Sparse";
    }
    recordStageReport(stageId) {
      if (this.stageReports.has(stageId)) return;
      let score = 50;
      let detail = "";
      if (stageId === 1) {
        score = Math.min(100, Math.round(35 + this.hagfish.length * 9 + this.sharksDeterred * 14 - Math.min(20, this.disruptionAccum * 2)));
        detail = `${this.hagfish.length} hagfish deployed \u2022 ${this.sharksDeterred} sharks redirected`;
      } else if (stageId === 2) {
        score = Math.min(100, Math.round(30 + this.osedax.length * 10 + this.bloomsTriggered * 16));
        detail = `${this.osedax.length} Osedax colonies \u2022 ${this.bloomsTriggered} bone blooms`;
      } else if (stageId === 3) {
        const matSynergy = this.tubeworms.filter((t) => t.onMat).length;
        score = Math.min(100, Math.round(28 + this.mats.length * 9 + this.tubeworms.length * 7 + matSynergy * 4));
        detail = `${this.mats.length} bacterial mats \u2022 ${this.tubeworms.length} tubeworm clusters`;
      } else {
        score = Math.min(100, Math.round(30 + this.corals.length * 9 + this.currentsTriggered * 10));
        detail = `${this.corals.length} reef clusters \u2022 ${this.currentsTriggered} abyssal currents`;
      }
      this.stageReports.set(stageId, {
        stageId,
        name: STAGES[stageId].shortName,
        rating: this.rateScore(score),
        score: Math.max(20, score),
        detail
      });
    }
    getReports() {
      const out = [];
      for (const id of [1, 2, 3, 4]) {
        const existing = this.stageReports.get(id);
        if (existing) {
          out.push(existing);
        } else {
          out.push({
            stageId: id,
            name: STAGES[id].shortName,
            rating: "Balanced",
            score: 60,
            detail: "In progress"
          });
        }
      }
      return out;
    }
    getSnapshot() {
      const totalScore = Math.round(this.carbonSequestered * 100 + this.ecosystemHealth * 5);
      return {
        screen: this.screen,
        year: Number(this.year.toFixed(2)),
        stage: this.stage,
        speed: this.speed,
        paused: this.paused,
        selectedTool: this.selectedTool,
        carbonSequestered: Number(this.carbonSequestered.toFixed(2)),
        ecosystemHealth: Math.round(this.ecosystemHealth),
        score: totalScore,
        lives: Math.max(1, Math.round(this.ecosystemHealth / 20)),
        nutrients: {
          flesh: Math.round(this.nutrients.flesh),
          lipids: Math.round(this.nutrients.lipids),
          sulfides: Math.round(this.nutrients.sulfides)
        },
        cooldowns: { ...this.cooldowns },
        counts: {
          hagfish: this.hagfish.length,
          sharksActive: this.sharks.filter((s) => !s.deterred).length,
          sharksDeterred: this.sharksDeterred,
          osedax: this.osedax.length,
          blooms: this.bloomsTriggered,
          mats: this.mats.length,
          tubeworms: this.tubeworms.length,
          corals: this.corals.length
        },
        player: {
          cameraX: Math.round(this.cameraX),
          selectedTool: this.selectedTool
        },
        reports: this.getReports()
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    topHud = document.getElementById("top-hud");
    bottomHud = document.getElementById("bottom-hud");
    titleOverlay = document.getElementById("title-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    stageBanner = document.getElementById("stage-banner");
    stageBannerTitle = document.getElementById("stage-banner-title");
    stageBannerDesc = document.getElementById("stage-banner-desc");
    yearText = document.getElementById("year-text");
    stagePill = document.getElementById("stage-pill");
    timelineFill = document.getElementById("timeline-fill");
    timelinePlayhead = document.getElementById("timeline-playhead");
    carbonText = document.getElementById("carbon-text");
    valFlesh = document.getElementById("val-flesh");
    valLipids = document.getElementById("val-lipids");
    valSulfides = document.getElementById("val-sulfides");
    valHealth = document.getElementById("val-health");
    actionBar = document.getElementById("action-bar");
    actionHint = document.getElementById("action-hint");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    speedButtons = [
      document.getElementById("btn-1x"),
      document.getElementById("btn-2x"),
      document.getElementById("btn-4x")
    ];
    summaryGrade = document.getElementById("summary-grade");
    summaryCarbon = document.getElementById("summary-carbon");
    summarySubstat = document.getElementById("summary-substat");
    summaryStages = document.getElementById("summary-stages");
    renderedStageTools = null;
    bannerTimeout = null;
    isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    constructor(sim) {
      this.sim = sim;
      this.bindControls();
      this.bindSimEvents();
      this.updateMuteButton();
      this.updateHintCopy();
    }
    markReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Begin Observation";
    }
    updateHintCopy() {
      this.actionHint.textContent = this.isTouch ? "Tap seafloor or carcass to deploy \u2022 Drag horizontally to pan" : "Click seafloor or carcass to deploy \u2022 Drag or A/D to pan \u2022 Keys 1\u20133 select tools";
    }
    bindControls() {
      const startAction = () => {
        if (this.btnStart.disabled) return;
        unlockAndStartBgm();
        playSfx("ui_click");
        this.startGame();
      };
      this.btnStart.addEventListener("click", startAction);
      this.btnRestart.addEventListener("click", () => {
        unlockAndStartBgm();
        playSfx("ui_click");
        this.startGame();
      });
      this.btnPause.addEventListener("click", () => {
        unlockAndStartBgm();
        playSfx("ui_click");
        this.sim.setPaused(!this.sim.paused);
      });
      for (const btn of this.speedButtons) {
        btn.addEventListener("click", () => {
          unlockAndStartBgm();
          playSfx("ui_click");
          const speed = Number(btn.dataset.speed);
          this.sim.setSpeed(speed);
        });
      }
      this.btnMute.addEventListener("click", () => {
        toggleAudioMute();
        this.updateMuteButton();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          if (!this.btnStart.disabled) {
            e.preventDefault();
            startAction();
          }
          return;
        }
        if (this.sim.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.setPaused(!this.sim.paused);
        } else if (e.code === "KeyM") {
          toggleAudioMute();
          this.updateMuteButton();
        } else if (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3") {
          const idx = Number(e.code.replace("Digit", "")) - 1;
          const tools = STAGES[this.sim.stage].tools;
          if (tools[idx]) {
            this.handleToolClick(tools[idx]);
          }
        }
      });
    }
    bindSimEvents() {
      this.sim.on("state", (snap) => this.renderState(snap));
      this.sim.on("stage-change", (stageId) => this.showStageBanner(stageId));
      this.sim.on("sfx", (key) => playSfx(key));
      this.sim.on("gameover", (snap) => this.showSummary(snap));
    }
    startGame() {
      this.titleOverlay.classList.add("hud-hidden");
      this.summaryOverlay.classList.add("hud-hidden");
      this.topHud.classList.remove("hud-hidden");
      this.bottomHud.classList.remove("hud-hidden");
      this.renderedStageTools = null;
      this.sim.resetForRun();
    }
    updateMuteButton() {
      const muted = isAudioMuted();
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.classList.toggle("active", muted);
    }
    showStageBanner(stageId) {
      const def = STAGES[stageId];
      this.stageBannerTitle.textContent = `Stage ${def.roman}: ${def.name} (Years ${def.startYear}\u2013${def.endYear})`;
      this.stageBannerDesc.textContent = def.bannerDesc;
      this.stageBanner.classList.add("visible");
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.stageBanner.classList.remove("visible");
      }, 5200);
    }
    handleToolClick(toolId) {
      unlockAndStartBgm();
      playSfx("ui_click");
      const def = TOOLS[toolId];
      if (def.placement === "global") {
        this.sim.selectTool(toolId);
        this.sim.triggerGlobalTool(toolId);
        return;
      }
      if (toolId === "deter" && this.sim.sharks.some((s) => !s.deterred)) {
        this.sim.selectTool(toolId);
        this.sim.triggerGlobalTool("deter");
        return;
      }
      this.sim.selectTool(toolId);
    }
    rebuildActionBar(stageId) {
      this.renderedStageTools = stageId;
      const tools = STAGES[stageId].tools;
      this.actionBar.innerHTML = "";
      for (const toolId of tools) {
        const def = TOOLS[toolId];
        const btn = document.createElement("button");
        btn.className = "tool-btn";
        btn.dataset.tool = toolId;
        const costText = def.costType === "free" ? "Free" : `${def.costAmount} ${def.costType.charAt(0).toUpperCase() + def.costType.slice(1)}`;
        btn.innerHTML = `
        <div class="tool-top">
          <span class="tool-title">${def.label}</span>
          <span class="tool-cost ${def.costType === "free" ? "free" : ""}" data-cost-badge>${costText}</span>
        </div>
        <div class="tool-desc">${def.shortDesc}</div>
      `;
        btn.addEventListener("click", () => this.handleToolClick(toolId));
        this.actionBar.appendChild(btn);
      }
    }
    renderState(snap) {
      if (snap.screen === "playing") {
        this.titleOverlay.classList.add("hud-hidden");
        this.summaryOverlay.classList.add("hud-hidden");
        this.topHud.classList.remove("hud-hidden");
        this.bottomHud.classList.remove("hud-hidden");
      }
      this.yearText.textContent = `Year ${snap.year.toFixed(1)} / 50`;
      const def = STAGES[snap.stage];
      this.stagePill.textContent = def.shortName;
      const pct = yearToTimelinePercent(snap.year);
      this.timelineFill.style.width = `${pct.toFixed(2)}%`;
      this.timelinePlayhead.style.left = `${pct.toFixed(2)}%`;
      for (let i = 1; i <= 4; i++) {
        const seg = document.getElementById(`seg-${i}`);
        const lbl = document.getElementById(`lbl-${i}`);
        seg?.classList.toggle("active", i === snap.stage);
        seg?.classList.toggle("done", i < snap.stage);
        lbl?.classList.toggle("current", i === snap.stage);
      }
      this.btnPause.textContent = snap.paused ? "\u25B6" : "\u23F8";
      this.btnPause.classList.toggle("active", snap.paused);
      for (const btn of this.speedButtons) {
        const s = Number(btn.dataset.speed);
        btn.classList.toggle("active", !snap.paused && snap.speed === s);
      }
      this.carbonText.textContent = `${snap.carbonSequestered.toFixed(1)} t`;
      this.valFlesh.textContent = String(snap.nutrients.flesh);
      this.valLipids.textContent = String(snap.nutrients.lipids);
      this.valSulfides.textContent = String(snap.nutrients.sulfides);
      this.valHealth.textContent = `${snap.ecosystemHealth}%`;
      if (this.renderedStageTools !== snap.stage) {
        this.rebuildActionBar(snap.stage);
      }
      const buttons = this.actionBar.querySelectorAll(".tool-btn");
      for (const btn of buttons) {
        const toolId = btn.dataset.tool;
        const toolDef = TOOLS[toolId];
        const cd = snap.cooldowns[toolId] || 0;
        const affordable = toolDef.costType === "free" || snap.nutrients[toolDef.costType] >= toolDef.costAmount;
        btn.classList.toggle("selected", snap.selectedTool === toolId);
        btn.disabled = cd > 0.05 || !affordable;
        const badge = btn.querySelector("[data-cost-badge]");
        if (badge) {
          if (cd > 0.05) {
            badge.textContent = `${cd.toFixed(1)}s`;
          } else if (toolDef.costType === "free") {
            badge.textContent = "Free";
          } else {
            badge.textContent = `${toolDef.costAmount} ${toolDef.costType.charAt(0).toUpperCase() + toolDef.costType.slice(1)}`;
          }
        }
      }
    }
    showSummary(snap) {
      this.stageBanner.classList.remove("visible");
      this.summaryOverlay.classList.remove("hud-hidden");
      const avgStageScore = snap.reports.reduce((acc, r) => acc + r.score, 0) / Math.max(1, snap.reports.length);
      const grade = snap.carbonSequestered >= 34 && avgStageScore >= 78 ? "S" : snap.carbonSequestered >= 24 && avgStageScore >= 62 ? "A" : snap.carbonSequestered >= 15 ? "B" : "C";
      const totalOrgs = snap.counts.hagfish + snap.counts.osedax + snap.counts.mats + snap.counts.tubeworms + snap.counts.corals;
      this.summaryGrade.textContent = grade;
      this.summaryCarbon.textContent = `${snap.carbonSequestered.toFixed(1)} tons CO\u2082e`;
      this.summarySubstat.textContent = `Ecosystem Health: ${snap.ecosystemHealth}% \u2022 ${totalOrgs} Colonies Established`;
      this.summaryStages.innerHTML = "";
      for (const r of snap.reports) {
        const card = document.createElement("div");
        card.className = "summary-stage-card";
        const ratingClass = `rating-${r.rating.toLowerCase()}`;
        card.innerHTML = `
        <div class="summary-stage-top">
          <span class="summary-stage-name">${r.name}</span>
          <span class="rating-chip ${ratingClass}">${r.rating}</span>
        </div>
        <div class="summary-stage-detail">${r.detail}</div>
      `;
        this.summaryStages.appendChild(card);
      }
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
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    void initAudioAssets();
    const sim = new EcosystemSim();
    const hud = new HudController(sim);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050a18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [AbyssScene]
    });
    game.scene.start("AbyssScene", {
      sim,
      onReady: () => {
        hud.markReady();
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            sim.setPaused(true);
          });
        }
      }
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          sim.step(step);
        }
        sim.emit("state", sim.getSnapshot());
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      setSpeed(s) {
        sim.setSpeed(s);
      },
      selectTool(tool) {
        sim.selectTool(tool);
      },
      startGame() {
        hud.startGame();
      },
      restartGame() {
        hud.startGame();
      },
      triggerActionAt(worldX, worldY) {
        return sim.triggerActionAt(worldX, worldY);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlrbVppUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQWJ5c3NTY2VuZS50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGluaXRBdWRpb0Fzc2V0cyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQWJ5c3NTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0FieXNzU2NlbmUnO1xuaW1wb3J0IHsgRWNvc3lzdGVtU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHZvaWQgaW5pdEF1ZGlvQXNzZXRzKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEVjb3N5c3RlbVNpbSgpO1xuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDUwYTE4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW0FieXNzU2NlbmVdLFxuICB9KTtcblxuICAvLyBTdGFydCBBYnlzc1NjZW5lIHdpdGggc2hhcmVkIHNpbXVsYXRpb24gaW5zdGFuY2VcbiAgZ2FtZS5zY2VuZS5zdGFydCgnQWJ5c3NTY2VuZScsIHtcbiAgICBzaW0sXG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgaHVkLm1hcmtSZWFkeSgpO1xuICAgICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXApO1xuICAgICAgfVxuICAgICAgc2ltLmVtaXQoJ3N0YXRlJywgc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzZXRTcGVlZChzOiAxIHwgMiB8IDQpIHtcbiAgICAgIHNpbS5zZXRTcGVlZChzKTtcbiAgICB9LFxuICAgIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKSB7XG4gICAgICBzaW0uc2VsZWN0VG9vbCh0b29sKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGh1ZC5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgdHJpZ2dlckFjdGlvbkF0KHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNpbS50cmlnZ2VyQWN0aW9uQXQod29ybGRYLCB3b3JsZFkpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgYmdtVm9sdW1lOiAwLjQyLFxuICBzZnhWb2x1bWU6IDAuNjUsXG4gIG11dGVTdG9yYWdlS2V5OiAnYWJ5c3NhbF93aGFsZV9mYWxsX211dGVkJyxcbiAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbn0pO1xuXG5sZXQgbG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaW5pdEF1ZGlvQXNzZXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAobG9hZGVkKSByZXR1cm47XG4gIGxvYWRlZCA9IHRydWU7XG4gIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hYnlzc19iZ20ubXAzJyxcbiAgICBkZXBsb3k6ICdhc3NldHMvYXVkaW8vZGVwbG95LndhdicsXG4gICAgYmxvb206ICdhc3NldHMvYXVkaW8vYmxvb20ud2F2JyxcbiAgICBtYXRfc3ByZWFkOiAnYXNzZXRzL2F1ZGlvL21hdF9zcHJlYWQud2F2JyxcbiAgICBzb25hcl9kZXRlcjogJ2Fzc2V0cy9hdWRpby9zb25hcl9kZXRlci53YXYnLFxuICAgIHN0YWdlX3NoaWZ0OiAnYXNzZXRzL2F1ZGlvL3N0YWdlX3NoaWZ0LndhdicsXG4gICAgc2hhcmtfYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2hhcmtfYWxlcnQud2F2JyxcbiAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogOTAwIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U2Z4KFxuICBrZXk6ICdkZXBsb3knIHwgJ2Jsb29tJyB8ICdtYXRfc3ByZWFkJyB8ICdzb25hcl9kZXRlcicgfCAnc3RhZ2Vfc2hpZnQnIHwgJ3NoYXJrX2FsZXJ0JyB8ICd1aV9jbGljaycsXG4gIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH1cbik6IHZvaWQge1xuICBhdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVBdWRpb011dGUoKTogYm9vbGVhbiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICByZXR1cm4gYXVkaW8udG9nZ2xlTXV0ZSgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBdWRpb011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNFQUZMT09SX1ksIFNUQUdFUywgV0hBTEVfWCwgV0hBTEVfWSwgV09STERfSEVJR0hULCBXT1JMRF9XSURUSCB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgdHlwZSB7IEVjb3N5c3RlbVNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTdGFnZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUmlwcGxlRngge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdMYWJlbCB7XG4gIHRleHRPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNub3dQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHNwZWVkWTogbnVtYmVyO1xuICBkcmlmdFBoYXNlOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBBYnlzc1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBFY29zeXN0ZW1TaW07XG4gIHByaXZhdGUgb25TY2VuZVJlYWR5PzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJheXNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2VhZmxvb3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbWF0c0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbm93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdoYWxlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSB3aGFsZUdsb3dTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBoYWdmaXNoU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgc2hhcmtTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBvc2VkYXhTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSB0dWJld29ybVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNvcmFsU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVGeFtdID0gW107XG4gIHByaXZhdGUgbGFiZWxzOiBGbG9hdGluZ0xhYmVsW10gPSBbXTtcbiAgcHJpdmF0ZSBzbm93OiBTbm93UGFydGljbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgaHVkU3luY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBibG9vbUZsYXNoID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50V2F2ZUFscGhhID0gMDtcblxuICAvLyBDYW1lcmEgcGFubmluZyBzdGF0ZVxuICBwcml2YXRlIGNhbWVyYVRhcmdldFggPSBXSEFMRV9YO1xuICBwcml2YXRlIGlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0Q2FtWCA9IFdIQUxFX1g7XG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleUE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kU2ltSGFuZGxlcnM6IEFycmF5PHsgZXZlbnQ6IHN0cmluZzsgZm46ICguLi5hcmdzOiBhbnlbXSkgPT4gdm9pZCB9PiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQWJ5c3NTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHsgc2ltOiBFY29zeXN0ZW1TaW07IG9uUmVhZHk/OiAoKSA9PiB2b2lkIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIHRoaXMub25TY2VuZVJlYWR5ID0gZGF0YS5vblJlYWR5O1xuICAgIHRoaXMuaGFnZmlzaFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNoYXJrU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMub3NlZGF4U3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMudHViZXdvcm1TcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5jb3JhbFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmxhYmVscyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5odWRTeW5jVGltZXIgPSAwO1xuICAgIHRoaXMuYmxvb21GbGFzaCA9IDA7XG4gICAgdGhpcy5jdXJyZW50V2F2ZUFscGhhID0gMDtcbiAgICB0aGlzLmNhbWVyYVRhcmdldFggPSBXSEFMRV9YO1xuICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnRDYW1YID0gV0hBTEVfWDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhYnlzc19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYWJ5c3NfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd3aGFsZV9zdGFnZXMnLCAnYXNzZXRzL3Nwcml0ZXMvd2hhbGVfc3RhZ2VzLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYWdmaXNoJywgJ2Fzc2V0cy9zcHJpdGVzL2hhZ2Zpc2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbGVlcGVyX3NoYXJrJywgJ2Fzc2V0cy9zcHJpdGVzL3NsZWVwZXJfc2hhcmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvc2VkYXhfY2x1c3RlcicsICdhc3NldHMvc3ByaXRlcy9vc2VkYXhfY2x1c3Rlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3R1YmV3b3JtX2NsdXN0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvdHViZXdvcm1fY2x1c3Rlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvcmFsX3JlZWZfY2x1c3RlcicsICdhc3NldHMvc3ByaXRlcy9jb3JhbF9yZWVmX2NsdXN0ZXIucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbnN1cmVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcblxuICAgIC8vIFNlYW1sZXNzIGhvcml6b250YWxseS10aWxpbmcgdHdpbGlnaHQtYWJ5c3MgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hULCAnYWJ5c3NfYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTb2Z0IHR3aWxpZ2h0IHZvbHVtZXRyaWMgcmF5c1xuICAgIHRoaXMucmF5c0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBTZWFmbG9vciBzaWx0IG1vdW5kICYgYmlvbHVtaW5lc2NlbnQgc2VkaW1lbnQgZW5yaWNobWVudCBsYXllclxuICAgIHRoaXMuc2VhZmxvb3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gTWljcm9iaWFsIGJhY3RlcmlhbCBtYXRzIGxheWVyIChiZW5lYXRoIHR1YmV3b3JtcyAmIHdoYWxlIHJpbSlcbiAgICB0aGlzLm1hdHNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gU3VidGxlIGx1bWlub3VzIGF1cmEgYmVoaW5kIHRoZSB3aGFsZSBjYXJjYXNzXG4gICAgdGhpcy53aGFsZUdsb3dTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKFdIQUxFX1gsIFdIQUxFX1kgLSA1MiwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0U2NhbGUoNS42LCAyLjIpXG4gICAgICAuc2V0VGludCgweDI4OTliOClcbiAgICAgIC5zZXRBbHBoYSgwLjI0KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA0MC10b24gV2hhbGUgQ2FyY2FzcyAoZnJhbWVzIDAuLjMgbWF0Y2hpbmcgRWNvbG9naWNhbCBTdWNjZXNzaW9uIFN0YWdlcyBJLi5JVilcbiAgICB0aGlzLndoYWxlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoV0hBTEVfWCwgV0hBTEVfWSwgJ3doYWxlX3N0YWdlcycsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC45KVxuICAgICAgLnNldFNjYWxlKDEuMzgpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gRlggbGF5ZXIgZm9yIHNvbmFyIHJpcHBsZXMsIHNoYXJrIGRpc3J1cHRpb24gaGFsb3MsIGJsb29tIHZlaW5zLCBjdXJyZW50IHN0cmVhbXNcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNik7XG5cbiAgICAvLyBHZW50bGUgYWJ5c3NhbCBtYXJpbmUgc25vd1xuICAgIHRoaXMuc25vd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaW5pdE1hcmluZVNub3coKTtcblxuICAgIC8vIElucHV0IHNldHVwOiBkcmFnIHRvIHBhbiwgY2xpY2svdGFwIHRvIGRlcGxveSBvciBkZXRlclxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5iaW5kU2ltRXZlbnRzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMudXBkYXRlTGF5b3V0KCk7XG4gICAgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLnVwZGF0ZUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5ib3VuZFNpbUhhbmRsZXJzKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZihoLmV2ZW50IGFzIGFueSwgaC5mbiBhcyBhbnkpO1xuICAgICAgfVxuICAgICAgdGhpcy5ib3VuZFNpbUhhbmRsZXJzID0gW107XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uU2NlbmVSZWFkeT8uKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVByb2NlZHVyYWxUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2dsb3cnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NvZnRfZ2xvdycsIDEyOCwgMTI4KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCg2NCwgNjQsIDIsIDY0LCA2NCwgNjQpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSgyNTUsMjU1LDI1NSwwLjQyKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDEyOCwgMTI4KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRNYXJpbmVTbm93KCk6IHZvaWQge1xuICAgIHRoaXMuc25vdyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIHRoaXMuc25vdy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIFdPUkxEX1dJRFRILFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogKFNFQUZMT09SX1kgKyA4MCksXG4gICAgICAgIHI6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAxLjksXG4gICAgICAgIHNwZWVkWTogNyArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgZHJpZnRQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBhbHBoYTogMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjQyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgdGhpcy5zY2FsZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zZXRWaWV3cG9ydCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFpvb20gc28gdGhlIHZlcnRpY2FsIHdvcmxkICh+NzgwcHggb2Ygd2F0ZXIgKyBzZWFmbG9vcikgZml0cyBjb21mb3J0YWJseSBvbiBkZXNrdG9wLCBlZGl0b3IgcGFuZSwgYW5kIHBob25lc1xuICAgIGNvbnN0IHpvb21ZID0gaCAvIDc4MDtcbiAgICBjb25zdCB6b29tWCA9IHcgLyAxNTAwO1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1heCh6b29tWSwgem9vbVggKiAwLjg1KSwgMC41MiwgMS4zNSk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG5cbiAgICBjb25zdCB2aWV3VyA9IHcgLyB6b29tO1xuICAgIGNvbnN0IG1pblNjcm9sbFggPSAwO1xuICAgIGNvbnN0IG1heFNjcm9sbFggPSBNYXRoLm1heCgwLCBXT1JMRF9XSURUSCAtIHZpZXdXKTtcbiAgICBjb25zdCBkZXNpcmVkU2Nyb2xsWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2FtZXJhVGFyZ2V0WCAtIHZpZXdXICogMC41LCBtaW5TY3JvbGxYLCBtYXhTY3JvbGxYKTtcbiAgICBjb25zdCB2aWV3SCA9IGggLyB6b29tO1xuICAgIGNvbnN0IGRlc2lyZWRTY3JvbGxZID0gUGhhc2VyLk1hdGguQ2xhbXAoU0VBRkxPT1JfWSArIDIxMCAtIHZpZXdILCAwLCBNYXRoLm1heCgwLCBXT1JMRF9IRUlHSFQgLSB2aWV3SCkpO1xuICAgIGNhbS5zZXRTY3JvbGwoZGVzaXJlZFNjcm9sbFgsIGRlc2lyZWRTY3JvbGxZKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleUEgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRDYW1YID0gdGhpcy5jYW1lcmFUYXJnZXRYO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BvaW50ZXJEb3duIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpID4gMTApIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgY29uc3Qgem9vbSA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb20gfHwgMTtcbiAgICAgICAgdGhpcy5jYW1lcmFUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgICAgdGhpcy5kcmFnU3RhcnRDYW1YIC0gZHggLyB6b29tLFxuICAgICAgICAgIDM2MCxcbiAgICAgICAgICBXT1JMRF9XSURUSCAtIDM2MFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQb2ludGVyRG93bikgcmV0dXJuO1xuICAgICAgY29uc3Qgd2FzRHJhZ2dpbmcgPSB0aGlzLmlzRHJhZ2dpbmc7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgaWYgKCF3YXNEcmFnZ2luZyAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJBY3Rpb25BdCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCd3aGVlbCcsIChfcG9pbnRlcjogYW55LCBfb2JqczogYW55LCBkZWx0YVg6IG51bWJlciwgZGVsdGFZOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZGVsdGEgPSBNYXRoLmFicyhkZWx0YVgpID4gTWF0aC5hYnMoZGVsdGFZKSA/IGRlbHRhWCA6IGRlbHRhWTtcbiAgICAgIHRoaXMuY2FtZXJhVGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2FtZXJhVGFyZ2V0WCArIGRlbHRhICogMC42NSwgMzYwLCBXT1JMRF9XSURUSCAtIDM2MCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgb25TdGFnZUNoYW5nZSA9IChzdGFnZUlkOiBTdGFnZUlkKSA9PiB7XG4gICAgICBjb25zdCBkZWYgPSBTVEFHRVNbc3RhZ2VJZF07XG4gICAgICBpZiAodGhpcy53aGFsZVNwcml0ZSkge1xuICAgICAgICB0aGlzLndoYWxlU3ByaXRlLnNldEZyYW1lKGRlZi53aGFsZUZyYW1lKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLndoYWxlR2xvd1Nwcml0ZSxcbiAgICAgICAgICBhbHBoYTogeyBmcm9tOiAwLjcyLCB0bzogMC4yNCB9LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAwLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNvbG9yTWFwOiBSZWNvcmQ8U3RhZ2VJZCwgbnVtYmVyPiA9IHtcbiAgICAgICAgMTogMHg1OGUxZWIsXG4gICAgICAgIDI6IDB4ZjdiOTU1LFxuICAgICAgICAzOiAweDQ4ZTVhNyxcbiAgICAgICAgNDogMHhiNDk3ZmYsXG4gICAgICB9O1xuICAgICAgdGhpcy53aGFsZUdsb3dTcHJpdGU/LnNldFRpbnQoY29sb3JNYXBbc3RhZ2VJZF0pO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiBXSEFMRV9YLFxuICAgICAgICB5OiBXSEFMRV9ZIC0gNjAsXG4gICAgICAgIHJhZGl1czogMzAsXG4gICAgICAgIG1heFJhZGl1czogMzQwLFxuICAgICAgICBjb2xvcjogY29sb3JNYXBbc3RhZ2VJZF0sXG4gICAgICAgIGFscGhhOiAwLjc1LFxuICAgICAgfSk7XG4gICAgfTtcblxuICAgIGNvbnN0IG9uUmlwcGxlID0gKGV2OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBjb2xvcjogbnVtYmVyOyBtYXhSYWRpdXM6IG51bWJlciB9KSA9PiB7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IGV2LngsXG4gICAgICAgIHk6IGV2LnksXG4gICAgICAgIHJhZGl1czogMTIsXG4gICAgICAgIG1heFJhZGl1czogZXYubWF4UmFkaXVzLFxuICAgICAgICBjb2xvcjogZXYuY29sb3IsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgfSk7XG4gICAgfTtcblxuICAgIGNvbnN0IG9uRmVlZGJhY2sgPSAoZXY6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9KSA9PiB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChldi54LCBldi55LCBldi50ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiBldi5jb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjMDQwYjE4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMzUpO1xuICAgICAgdGhpcy5sYWJlbHMucHVzaCh7IHRleHRPYmo6IHR4dCwgdnk6IC0zNCwgbGlmZTogMS40NSwgbWF4TGlmZTogMS40NSB9KTtcbiAgICB9O1xuXG4gICAgY29uc3Qgb25CbG9vbVB1bHNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5ibG9vbUZsYXNoID0gMS4wO1xuICAgIH07XG5cbiAgICBjb25zdCBvbkN1cnJlbnRXYXZlID0gKCkgPT4ge1xuICAgICAgdGhpcy5jdXJyZW50V2F2ZUFscGhhID0gMS4wO1xuICAgIH07XG5cbiAgICB0aGlzLnNpbS5vbignc3RhZ2UtY2hhbmdlJywgb25TdGFnZUNoYW5nZSk7XG4gICAgdGhpcy5zaW0ub24oJ3JpcHBsZScsIG9uUmlwcGxlKTtcbiAgICB0aGlzLnNpbS5vbignZmVlZGJhY2snLCBvbkZlZWRiYWNrKTtcbiAgICB0aGlzLnNpbS5vbignYmxvb20tcHVsc2UnLCBvbkJsb29tUHVsc2UpO1xuICAgIHRoaXMuc2ltLm9uKCdjdXJyZW50LXdhdmUnLCBvbkN1cnJlbnRXYXZlKTtcblxuICAgIHRoaXMuYm91bmRTaW1IYW5kbGVycy5wdXNoKFxuICAgICAgeyBldmVudDogJ3N0YWdlLWNoYW5nZScsIGZuOiBvblN0YWdlQ2hhbmdlIH0sXG4gICAgICB7IGV2ZW50OiAncmlwcGxlJywgZm46IG9uUmlwcGxlIH0sXG4gICAgICB7IGV2ZW50OiAnZmVlZGJhY2snLCBmbjogb25GZWVkYmFjayB9LFxuICAgICAgeyBldmVudDogJ2Jsb29tLXB1bHNlJywgZm46IG9uQmxvb21QdWxzZSB9LFxuICAgICAgeyBldmVudDogJ2N1cnJlbnQtd2F2ZScsIGZuOiBvbkN1cnJlbnRXYXZlIH1cbiAgICApO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFN0ZXAgZWNvbG9naWNhbCBzaW11bGF0aW9uXG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG5cbiAgICAvLyBLZXlib2FyZCAmIGhhcmR3YXJlIGdhbWVwYWQgaG9yaXpvbnRhbCBwYW5uaW5nXG4gICAgdGhpcy5oYW5kbGVDYW1lcmFQYW4oZHQpO1xuXG4gICAgLy8gU3luYyB3aGFsZSBmcmFtZSBpbiBjYXNlIHNpbShzZWNvbmRzKSBqdW1wZWQgc3RhZ2VzXG4gICAgY29uc3QgZXhwZWN0ZWRGcmFtZSA9IFNUQUdFU1t0aGlzLnNpbS5zdGFnZV0ud2hhbGVGcmFtZTtcbiAgICBpZiAodGhpcy53aGFsZVNwcml0ZS5mcmFtZS5uYW1lICE9PSBTdHJpbmcoZXhwZWN0ZWRGcmFtZSkpIHtcbiAgICAgIHRoaXMud2hhbGVTcHJpdGUuc2V0RnJhbWUoZXhwZWN0ZWRGcmFtZSk7XG4gICAgfVxuXG4gICAgLy8gU3luYyBhbGwgb3JnYW5pc20gc3ByaXRlc1xuICAgIHRoaXMuc3luY1Nwcml0ZXMoZHQpO1xuXG4gICAgLy8gUmVkcmF3IGR5bmFtaWMgdHdpbGlnaHQgbGF5ZXJzXG4gICAgdGhpcy5kcmF3VHdpbGlnaHRSYXlzKCk7XG4gICAgdGhpcy5kcmF3U2VhZmxvb3JBbmRNYXRzKCk7XG4gICAgdGhpcy5kcmF3RnhBbmRSaXBwbGVzKGR0KTtcbiAgICB0aGlzLmRyYXdNYXJpbmVTbm93KGR0KTtcbiAgICB0aGlzLnVwZGF0ZUxhYmVscyhkdCk7XG5cbiAgICAvLyBQZXJpb2RpY2FsbHkgcHVzaCBmcmVzaCBIVUQgdGVsZW1ldHJ5ICh+MTIgSHopXG4gICAgdGhpcy5odWRTeW5jVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkU3luY1RpbWVyID49IDAuMDg1KSB7XG4gICAgICB0aGlzLmh1ZFN5bmNUaW1lciA9IDA7XG4gICAgICB0aGlzLnNpbS5lbWl0KCdzdGF0ZScsIHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2FtZXJhUGFuKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgcGFuRGlyID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bikgcGFuRGlyIC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5RD8uaXNEb3duKSBwYW5EaXIgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmIChwYWRzKSB7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmIChwYWQgJiYgTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiAwLjIpIHtcbiAgICAgICAgICBwYW5EaXIgKz0gcGFkLmF4ZXNbMF07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoTWF0aC5hYnMocGFuRGlyKSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuY2FtZXJhVGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2FtZXJhVGFyZ2V0WCArIHBhbkRpciAqIDQyMCAqIGR0LCAzNjAsIFdPUkxEX1dJRFRIIC0gMzYwKTtcbiAgICB9XG5cbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCB2aWV3VyA9IGNhbS53aWR0aCAvIGNhbS56b29tO1xuICAgIGNvbnN0IG1heFNjcm9sbFggPSBNYXRoLm1heCgwLCBXT1JMRF9XSURUSCAtIHZpZXdXKTtcbiAgICBjb25zdCB0YXJnZXRTY3JvbGwgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhbWVyYVRhcmdldFggLSB2aWV3VyAqIDAuNSwgMCwgbWF4U2Nyb2xsWCk7XG4gICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFgsIHRhcmdldFNjcm9sbCwgTWF0aC5taW4oMSwgZHQgKiA4KSk7XG4gICAgdGhpcy5zaW0uY2FtZXJhWCA9IGNhbS5zY3JvbGxYICsgdmlld1cgKiAwLjU7XG4gIH1cblxuICBwcml2YXRlIHN5bmNTcHJpdGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBIYWdmaXNoXG4gICAgY29uc3QgYWN0aXZlSGFnSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuc2ltLmhhZ2Zpc2gpIHtcbiAgICAgIGFjdGl2ZUhhZ0lkcy5hZGQoaC5pZCk7XG4gICAgICBsZXQgc3AgPSB0aGlzLmhhZ2Zpc2hTcHJpdGVzLmdldChoLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShoLngsIGgueSwgJ2hhZ2Zpc2gnKS5zZXRTY2FsZSgwLjI0KS5zZXREZXB0aCgxOCk7XG4gICAgICAgIHRoaXMuaGFnZmlzaFNwcml0ZXMuc2V0KGguaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIHNwLnNldFBvc2l0aW9uKGgueCwgaC55ICsgTWF0aC5zaW4oaC5waGFzZSkgKiAzLjUpO1xuICAgICAgc3Auc2V0RmxpcFgoIWguZmFjaW5nUmlnaHQpO1xuICAgICAgc3Auc2V0Um90YXRpb24oTWF0aC5zaW4oaC5waGFzZSAqIDEuMSkgKiAwLjA4KTtcbiAgICAgIGlmIChoLmRpc3J1cHRlZFRpbWVyID4gMCkge1xuICAgICAgICBzcC5zZXRUaW50KDB4ZjdiOTU1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwLmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMuaGFnZmlzaFNwcml0ZXMpIHtcbiAgICAgIGlmICghYWN0aXZlSGFnSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmhhZ2Zpc2hTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU2xlZXBlciBTaGFya3NcbiAgICBjb25zdCBhY3RpdmVTaGFya0lkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNpbS5zaGFya3MpIHtcbiAgICAgIGFjdGl2ZVNoYXJrSWRzLmFkZChzLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMuc2hhcmtTcHJpdGVzLmdldChzLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShzLngsIHMueSwgJ3NsZWVwZXJfc2hhcmsnKS5zZXRTY2FsZSgwLjYyKS5zZXREZXB0aCgyMSk7XG4gICAgICAgIHRoaXMuc2hhcmtTcHJpdGVzLnNldChzLmlkLCBzcCk7XG4gICAgICB9XG4gICAgICBzcC5zZXRQb3NpdGlvbihzLngsIHMueSk7XG4gICAgICBzcC5zZXRGbGlwWCghcy5mYWNpbmdSaWdodCk7XG4gICAgICBzcC5zZXRSb3RhdGlvbihNYXRoLnNpbihzLnBoYXNlKSAqIDAuMDM1KTtcbiAgICAgIHNwLnNldEFscGhhKHMuZGV0ZXJyZWQgPyAwLjY1IDogMC45Nik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2lkLCBzcF0gb2YgdGhpcy5zaGFya1Nwcml0ZXMpIHtcbiAgICAgIGlmICghYWN0aXZlU2hhcmtJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2hhcmtTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gT3NlZGF4IFdvcm0gQ2x1c3RlcnNcbiAgICBjb25zdCBhY3RpdmVPc2VkYXhJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IG8gb2YgdGhpcy5zaW0ub3NlZGF4KSB7XG4gICAgICBhY3RpdmVPc2VkYXhJZHMuYWRkKG8uaWQpO1xuICAgICAgbGV0IHNwID0gdGhpcy5vc2VkYXhTcHJpdGVzLmdldChvLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShvLngsIG8ueSwgJ29zZWRheF9jbHVzdGVyJykuc2V0T3JpZ2luKDAuNSwgMC44NSkuc2V0U2NhbGUoMC4zMikuc2V0RGVwdGgoMTQpO1xuICAgICAgICB0aGlzLm9zZWRheFNwcml0ZXMuc2V0KG8uaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIG8uYmxvb21HbG93ICogMC4xNjtcbiAgICAgIHNwLnNldFBvc2l0aW9uKG8ueCwgby55KTtcbiAgICAgIHNwLnNldFNjYWxlKDAuMzIgKiBwdWxzZSk7XG4gICAgICBzcC5zZXRSb3RhdGlvbihNYXRoLnNpbihvLnBoYXNlKSAqIDAuMDcpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMub3NlZGF4U3ByaXRlcykge1xuICAgICAgaWYgKCFhY3RpdmVPc2VkYXhJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMub3NlZGF4U3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFR1YmV3b3JtIENsdXN0ZXJzXG4gICAgY29uc3QgYWN0aXZlVHViZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnNpbS50dWJld29ybXMpIHtcbiAgICAgIGFjdGl2ZVR1YmVJZHMuYWRkKHQuaWQpO1xuICAgICAgbGV0IHNwID0gdGhpcy50dWJld29ybVNwcml0ZXMuZ2V0KHQuaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBzcCA9IHRoaXMuYWRkLmltYWdlKHQueCwgdC55LCAndHViZXdvcm1fY2x1c3RlcicpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldFNjYWxlKDAuMzgpLnNldERlcHRoKDE1KTtcbiAgICAgICAgdGhpcy50dWJld29ybVNwcml0ZXMuc2V0KHQuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIHNwLnNldFBvc2l0aW9uKHQueCwgdC55KTtcbiAgICAgIHNwLnNldFNjYWxlKHQub25NYXQgPyAwLjQxIDogMC4zNCk7XG4gICAgICBzcC5zZXRSb3RhdGlvbihNYXRoLnNpbih0LnBoYXNlKSAqIDAuMDQ1KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLnR1YmV3b3JtU3ByaXRlcykge1xuICAgICAgaWYgKCFhY3RpdmVUdWJlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnR1YmV3b3JtU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIENvbGQtV2F0ZXIgUmVlZiBDb3JhbHMgLyBTcG9uZ2VzIC8gQ3Jpbm9pZHNcbiAgICBjb25zdCBhY3RpdmVDb3JhbElkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jb3JhbHMpIHtcbiAgICAgIGFjdGl2ZUNvcmFsSWRzLmFkZChjLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMuY29yYWxTcHJpdGVzLmdldChjLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShjLngsIGMueSwgJ2NvcmFsX3JlZWZfY2x1c3RlcicpLnNldE9yaWdpbigwLjUsIDAuOSkuc2V0U2NhbGUoMC4zOCAqIGMuc2NhbGUpLnNldERlcHRoKDE2KTtcbiAgICAgICAgdGhpcy5jb3JhbFNwcml0ZXMuc2V0KGMuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIHNwLnNldFBvc2l0aW9uKGMueCwgYy55KTtcbiAgICAgIHNwLnNldFJvdGF0aW9uKE1hdGguc2luKGMucGhhc2UpICogMC4wMzUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMuY29yYWxTcHJpdGVzKSB7XG4gICAgICBpZiAoIWFjdGl2ZUNvcmFsSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNvcmFsU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmJsb29tRmxhc2ggPiAwKSB0aGlzLmJsb29tRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmJsb29tRmxhc2ggLSBkdCAqIDEuNCk7XG4gICAgaWYgKHRoaXMuY3VycmVudFdhdmVBbHBoYSA+IDApIHRoaXMuY3VycmVudFdhdmVBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuY3VycmVudFdhdmVBbHBoYSAtIGR0ICogMC42NSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUd2lsaWdodFJheXMoKTogdm9pZCB7XG4gICAgdGhpcy5yYXlzR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGJhc2VYID0gMjgwICsgaSAqIDMzMCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuMjUgKyBpICogMS4zKSAqIDQ1O1xuICAgICAgY29uc3QgdG9wVyA9IDkwICsgKGkgJSAyKSAqIDQwO1xuICAgICAgY29uc3QgYm90VyA9IDI0MCArIChpICUgMykgKiA1MDtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4wMzUgKyAwLjAxOCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNCArIGkpO1xuICAgICAgdGhpcy5yYXlzR2Z4LmZpbGxTdHlsZSgweDU4ZTFlYiwgYWxwaGEpO1xuICAgICAgdGhpcy5yYXlzR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5yYXlzR2Z4Lm1vdmVUbyhiYXNlWCAtIHRvcFcgKiAwLjUsIDApO1xuICAgICAgdGhpcy5yYXlzR2Z4LmxpbmVUbyhiYXNlWCArIHRvcFcgKiAwLjUsIDApO1xuICAgICAgdGhpcy5yYXlzR2Z4LmxpbmVUbyhiYXNlWCArIGJvdFcgKiAwLjUgKyA4MCwgU0VBRkxPT1JfWSArIDQwKTtcbiAgICAgIHRoaXMucmF5c0dmeC5saW5lVG8oYmFzZVggLSBib3RXICogMC41ICsgODAsIFNFQUZMT09SX1kgKyA0MCk7XG4gICAgICB0aGlzLnJheXNHZnguY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLnJheXNHZnguZmlsbFBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWFmbG9vckFuZE1hdHMoKTogdm9pZCB7XG4gICAgdGhpcy5zZWFmbG9vckdmeC5jbGVhcigpO1xuICAgIC8vIFN1YnRsZSBkYXJrIGFieXNzYWwgc2lsdCBjb250b3VyIGFsb25nIHRoZSBzZWFmbG9vclxuICAgIHRoaXMuc2VhZmxvb3JHZnguZmlsbFN0eWxlKDB4MDkxNjJiLCAwLjkyKTtcbiAgICB0aGlzLnNlYWZsb29yR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuc2VhZmxvb3JHZngubW92ZVRvKDAsIFdPUkxEX0hFSUdIVCk7XG4gICAgdGhpcy5zZWFmbG9vckdmeC5saW5lVG8oMCwgU0VBRkxPT1JfWSArIDYpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IFdPUkxEX1dJRFRIOyB4ICs9IDgwKSB7XG4gICAgICBjb25zdCBtb3VuZCA9IE1hdGguZXhwKC1NYXRoLnBvdygoeCAtIFdIQUxFX1gpIC8gNDIwLCAyKSkgKiAxNjtcbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih4ICogMC4wMDgpICogNjtcbiAgICAgIHRoaXMuc2VhZmxvb3JHZngubGluZVRvKHgsIFNFQUZMT09SX1kgKyB3YXZlIC0gbW91bmQpO1xuICAgIH1cbiAgICB0aGlzLnNlYWZsb29yR2Z4LmxpbmVUbyhXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcbiAgICB0aGlzLnNlYWZsb29yR2Z4LmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuc2VhZmxvb3JHZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIFNvZnQgYmlvbHVtaW5lc2NlbnQgc2VkaW1lbnQgZW5yaWNobWVudCBoYWxvIGFyb3VuZCB3aGFsZVxuICAgIGNvbnN0IGVucmljaEFscGhhID0gTWF0aC5taW4oMC4yNiwgMC4wNiArIHRoaXMuc2ltLmNhcmJvblNlcXVlc3RlcmVkICogMC4wMDYpO1xuICAgIHRoaXMuc2VhZmxvb3JHZnguZmlsbFN0eWxlKDB4MjhjN2I3LCBlbnJpY2hBbHBoYSk7XG4gICAgdGhpcy5zZWFmbG9vckdmeC5maWxsRWxsaXBzZShXSEFMRV9YLCBTRUFGTE9PUl9ZICsgMTIsIDc0MCwgNTYpO1xuXG4gICAgLy8gRHJhdyBleHBhbmRpbmcgc3VsZm9waGlsaWMgYmFjdGVyaWFsIG1hdHNcbiAgICB0aGlzLm1hdHNHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zaW0ubWF0cykge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4obS5waGFzZSkgKiAwLjA2O1xuICAgICAgY29uc3QgcnggPSBtLnJhZGl1cyAqIHB1bHNlO1xuICAgICAgY29uc3QgcnkgPSBNYXRoLm1heCgxOCwgbS5yYWRpdXMgKiAwLjI0ICogcHVsc2UpO1xuICAgICAgLy8gT3V0ZXIgc29mdCBlbWVyYWxkIGdsb3dcbiAgICAgIHRoaXMubWF0c0dmeC5maWxsU3R5bGUoMHgyN2Q4OWYsIDAuMTYpO1xuICAgICAgdGhpcy5tYXRzR2Z4LmZpbGxFbGxpcHNlKG0ueCwgbS55LCByeCAqIDIuMjUsIHJ5ICogMi4zKTtcbiAgICAgIC8vIENvcmUgZ2xvd2luZyBtaWNyb2JpYWwgbWF0XG4gICAgICB0aGlzLm1hdHNHZnguZmlsbFN0eWxlKDB4NDhlNWE3LCAwLjM0KTtcbiAgICAgIHRoaXMubWF0c0dmeC5maWxsRWxsaXBzZShtLngsIG0ueSwgcnggKiAxLjY1LCByeSAqIDEuNDUpO1xuICAgICAgLy8gSW5uZXIgYmlvbHVtaW5lc2NlbnQgY3lhbiBmaWxhbWVudCBoaWdobGlnaHRcbiAgICAgIHRoaXMubWF0c0dmeC5maWxsU3R5bGUoMHg4OGZmZjAsIDAuNDUpO1xuICAgICAgdGhpcy5tYXRzR2Z4LmZpbGxFbGxpcHNlKG0ueCwgbS55IC0gMiwgcnggKiAwLjksIHJ5ICogMC42KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGeEFuZFJpcHBsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIFNsZWVwZXIgc2hhcmsgZGlzcnVwdGlvbiB3YXJuaW5nIHJpbmdcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaW0uc2hhcmtzKSB7XG4gICAgICBpZiAoIXMuZGV0ZXJyZWQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjIyICsgMC4xMiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweGY3Yjk1NSwgcHVsc2UpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShzLngsIHMueSwgMTMwKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMS41LCAweGYyNzk3OSwgcHVsc2UgKiAwLjcpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShzLngsIHMueSwgMTc1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPc2VkYXggQmxvb20gcmFkaWFudCBtaW5lcmFsIHZlaW5zXG4gICAgaWYgKHRoaXMuYmxvb21GbGFzaCA+IDAuMDEpIHtcbiAgICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLnNpbS5vc2VkYXgpIHtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHg0OGU1YTcsIHRoaXMuYmxvb21GbGFzaCAqIDAuMzgpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoby54LCBvLnksIDQ0ICogKDEuMiAtIHRoaXMuYmxvb21GbGFzaCAqIDAuMykpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFieXNzYWwgY3VycmVudCBsdW1pbm91cyBmbG93IHJpYmJvbnNcbiAgICBpZiAodGhpcy5jdXJyZW50V2F2ZUFscGhhID4gMC4wMSkge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHhiNDk3ZmYsIHRoaXMuY3VycmVudFdhdmVBbHBoYSAqIDAuNDUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgICAgY29uc3QgeSA9IFNFQUZMT09SX1kgLSAxOTAgKyBpICogNDI7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IHggPSAyMjA7IHggPD0gV09STERfV0lEVEggLSAyMjA7IHggKz0gNjApIHtcbiAgICAgICAgICBjb25zdCB3eSA9IHkgKyBNYXRoLnNpbih4ICogMC4wMTIgLSB0aGlzLmVsYXBzZWQgKiA1ICsgaSkgKiAxNDtcbiAgICAgICAgICBpZiAoeCA9PT0gMjIwKSB0aGlzLmZ4R2Z4Lm1vdmVUbyh4LCB3eSk7XG4gICAgICAgICAgZWxzZSB0aGlzLmZ4R2Z4LmxpbmVUbyh4LCB3eSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRXhwYW5kaW5nIHNvbmFyIC8gZGVwbG95IHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpICsgNDAgKiBkdDtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAwLjk7XG4gICAgICBpZiAoci5hbHBoYSA8PSAwLjAyIHx8IHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIHIuY29sb3IsIHIuYWxwaGEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd01hcmluZVNub3coZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc25vd0dmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNub3cpIHtcbiAgICAgIHAueSArPSBwLnNwZWVkWSAqIGR0O1xuICAgICAgcC54ICs9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNiArIHAuZHJpZnRQaGFzZSkgKiA2ICogZHQ7XG4gICAgICBpZiAocC55ID4gU0VBRkxPT1JfWSArIDYwKSB7XG4gICAgICAgIHAueSA9IC0xMDtcbiAgICAgICAgcC54ID0gTWF0aC5yYW5kb20oKSAqIFdPUkxEX1dJRFRIO1xuICAgICAgfVxuICAgICAgdGhpcy5zbm93R2Z4LmZpbGxTdHlsZSgweGM4ZWNmZiwgcC5hbHBoYSk7XG4gICAgICB0aGlzLnNub3dHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxhYmVscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubGFiZWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBsID0gdGhpcy5sYWJlbHNbaV07XG4gICAgICBsLmxpZmUgLT0gZHQ7XG4gICAgICBsLnRleHRPYmoueSArPSBsLnZ5ICogZHQ7XG4gICAgICBsLnRleHRPYmouc2V0QWxwaGEoTWF0aC5tYXgoMCwgbC5saWZlIC8gbC5tYXhMaWZlKSk7XG4gICAgICBpZiAobC5saWZlIDw9IDApIHtcbiAgICAgICAgbC50ZXh0T2JqLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5sYWJlbHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU3RhZ2VEZWZpbml0aW9uLCBTdGFnZUlkLCBUb29sRGVmaW5pdGlvbiwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDIyMDA7XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gOTAwO1xuZXhwb3J0IGNvbnN0IFNFQUZMT09SX1kgPSA2OTA7XG5leHBvcnQgY29uc3QgV0hBTEVfWCA9IDExMDA7XG5leHBvcnQgY29uc3QgV0hBTEVfWSA9IFNFQUZMT09SX1kgKyAxMjtcbmV4cG9ydCBjb25zdCBXSEFMRV9TUEFOX0hBTEYgPSAyODU7XG5leHBvcnQgY29uc3QgTUFYX1lFQVIgPSA1MDtcblxuZXhwb3J0IGNvbnN0IFNUQUdFUzogUmVjb3JkPFN0YWdlSWQsIFN0YWdlRGVmaW5pdGlvbj4gPSB7XG4gIDE6IHtcbiAgICBpZDogMSxcbiAgICByb21hbjogJ0knLFxuICAgIG5hbWU6ICdNb2JpbGUgU2NhdmVuZ2VycycsXG4gICAgc2hvcnROYW1lOiAnSS4gTW9iaWxlIFNjYXZlbmdlcnMnLFxuICAgIHN0YXJ0WWVhcjogMCxcbiAgICBlbmRZZWFyOiAyLFxuICAgIHllYXJzUGVyU2VjOiAwLjA4NSxcbiAgICB3aGFsZUZyYW1lOiAwLFxuICAgIGFjY2VudENvbG9yOiAnIzU4ZTFlYicsXG4gICAgYmFubmVyRGVzYzogJ0RlcGxveSBoYWdmaXNoIHRvIHN0cmlwIHNvZnQgdGlzc3VlIGVmZmljaWVudGx5LiBDbGljayBwYXRyb2xsaW5nIHNsZWVwZXIgc2hhcmtzIG9yIHB1bHNlIHNvbmFyIHRvIHJlZGlyZWN0IHRoZW0uJyxcbiAgICB0b29sczogWydoYWdmaXNoJywgJ2RldGVyJ10sXG4gIH0sXG4gIDI6IHtcbiAgICBpZDogMixcbiAgICByb21hbjogJ0lJJyxcbiAgICBuYW1lOiAnRW5yaWNobWVudCBPcHBvcnR1bmlzdHMnLFxuICAgIHNob3J0TmFtZTogJ0lJLiBFbnJpY2htZW50IE9wcG9ydHVuaXN0cycsXG4gICAgc3RhcnRZZWFyOiAyLFxuICAgIGVuZFllYXI6IDEwLFxuICAgIHllYXJzUGVyU2VjOiAwLjI1LFxuICAgIHdoYWxlRnJhbWU6IDEsXG4gICAgYWNjZW50Q29sb3I6ICcjZjdiOTU1JyxcbiAgICBiYW5uZXJEZXNjOiAnU2VlZCBPc2VkYXggYm9uZS1lYXRpbmcgd29ybXMgYWxvbmcgdGhlIGV4cG9zZWQgc2tlbGV0b24sIHRoZW4gdHJpZ2dlciBPc2VkYXggQmxvb20gdG8gdW5sb2NrIGhpZGRlbiBtYXJyb3cgbGlwaWRzLicsXG4gICAgdG9vbHM6IFsnb3NlZGF4JywgJ2Jsb29tJywgJ2RldGVyJ10sXG4gIH0sXG4gIDM6IHtcbiAgICBpZDogMyxcbiAgICByb21hbjogJ0lJSScsXG4gICAgbmFtZTogJ1N1bGZvcGhpbGljIEJhY3RlcmlhIE1hdHMnLFxuICAgIHNob3J0TmFtZTogJ0lJSS4gU3VsZm9waGlsaWMgTWF0cycsXG4gICAgc3RhcnRZZWFyOiAxMCxcbiAgICBlbmRZZWFyOiAzMCxcbiAgICB5ZWFyc1BlclNlYzogMC41MixcbiAgICB3aGFsZUZyYW1lOiAyLFxuICAgIGFjY2VudENvbG9yOiAnIzQ4ZTVhNycsXG4gICAgYmFubmVyRGVzYzogJ1NwcmVhZCBnbG93aW5nIGJhY3RlcmlhbCBtYXRzIGFjcm9zcyB0aGUgc2VhZmxvb3Igc2VkaW1lbnQgdG8gZ2VuZXJhdGUgaHlkcm9nZW4gc3VsZmlkZSBhbmQgZnVlbCBjaGVtb3N5bnRoZXRpYyB0dWJld29ybXMuJyxcbiAgICB0b29sczogWydtYXQnLCAndHViZXdvcm0nLCAnYmxvb20nXSxcbiAgfSxcbiAgNDoge1xuICAgIGlkOiA0LFxuICAgIHJvbWFuOiAnSVYnLFxuICAgIG5hbWU6ICdCYXJlLUJvbmUgUmVlZicsXG4gICAgc2hvcnROYW1lOiAnSVYuIEJhcmUtQm9uZSBSZWVmJyxcbiAgICBzdGFydFllYXI6IDMwLFxuICAgIGVuZFllYXI6IDUwLFxuICAgIHllYXJzUGVyU2VjOiAwLjU2LFxuICAgIHdoYWxlRnJhbWU6IDMsXG4gICAgYWNjZW50Q29sb3I6ICcjYjQ5N2ZmJyxcbiAgICBiYW5uZXJEZXNjOiAnQW5jaG9yIGNvbGQtd2F0ZXIgY29yYWxzLCBnbGFzcyBzcG9uZ2VzLCBhbmQgY3Jpbm9pZHMgYWxvbmcgdGhlIHdlYXRoZXJlZCBza2VsZXRvbiB0byBsb2NrIGluIDUwLXllYXIgY2FyYm9uIHNlcXVlc3RyYXRpb24uJyxcbiAgICB0b29sczogWydjb3JhbCcsICdjdXJyZW50JywgJ3R1YmV3b3JtJ10sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVE9PTFM6IFJlY29yZDxUb29sSWQsIFRvb2xEZWZpbml0aW9uPiA9IHtcbiAgaGFnZmlzaDoge1xuICAgIGlkOiAnaGFnZmlzaCcsXG4gICAgbGFiZWw6ICdEZXBsb3kgSGFnZmlzaCcsXG4gICAgc2hvcnREZXNjOiAnU3RyaXBzIHNvZnQgdGlzc3VlIGludG8gbGlwaWRzICYgY2FyYm9uJyxcbiAgICBjb3N0VHlwZTogJ2ZsZXNoJyxcbiAgICBjb3N0QW1vdW50OiAxMCxcbiAgICBjb29sZG93blNlYzogMC4yNSxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBwbGFjZW1lbnQ6ICdjYXJjYXNzJyxcbiAgfSxcbiAgZGV0ZXI6IHtcbiAgICBpZDogJ2RldGVyJyxcbiAgICBsYWJlbDogJ1NvbmFyIERldGVycmVudCcsXG4gICAgc2hvcnREZXNjOiAnUmVkaXJlY3RzIHNsZWVwZXIgc2hhcmtzIGF3YXkgZnJvbSBzY2F2ZW5nZXJzJyxcbiAgICBjb3N0VHlwZTogJ2ZyZWUnLFxuICAgIGNvc3RBbW91bnQ6IDAsXG4gICAgY29vbGRvd25TZWM6IDIuNSxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBwbGFjZW1lbnQ6ICdzaGFya19vcl9hbnknLFxuICB9LFxuICBvc2VkYXg6IHtcbiAgICBpZDogJ29zZWRheCcsXG4gICAgbGFiZWw6ICdTZWVkIE9zZWRheCcsXG4gICAgc2hvcnREZXNjOiAnQm9uZS1lYXRpbmcgd29ybXMgY29sb25pemUgZXhwb3NlZCBza2VsZXRvbicsXG4gICAgY29zdFR5cGU6ICdsaXBpZHMnLFxuICAgIGNvc3RBbW91bnQ6IDEwLFxuICAgIGNvb2xkb3duU2VjOiAwLjI1LFxuICAgIGhvdGtleTogJzEnLFxuICAgIHBsYWNlbWVudDogJ2NhcmNhc3MnLFxuICB9LFxuICBibG9vbToge1xuICAgIGlkOiAnYmxvb20nLFxuICAgIGxhYmVsOiAnT3NlZGF4IEJsb29tJyxcbiAgICBzaG9ydERlc2M6ICdEaXNzb2x2ZXMgZGVlcCBib25lIG1pbmVyYWxzIGZvciBsaXBpZCBzdXJnZScsXG4gICAgY29zdFR5cGU6ICdsaXBpZHMnLFxuICAgIGNvc3RBbW91bnQ6IDEyLFxuICAgIGNvb2xkb3duU2VjOiA0LjUsXG4gICAgaG90a2V5OiAnMicsXG4gICAgcGxhY2VtZW50OiAnZ2xvYmFsJyxcbiAgfSxcbiAgbWF0OiB7XG4gICAgaWQ6ICdtYXQnLFxuICAgIGxhYmVsOiAnRXhwYW5kIEJhY3RlcmlhbCBNYXQnLFxuICAgIHNob3J0RGVzYzogJ1NwcmVhZHMgbWljcm9iaWFsIG1hdCB0byBwcm9kdWNlIHN1bGZpZGVzJyxcbiAgICBjb3N0VHlwZTogJ2xpcGlkcycsXG4gICAgY29zdEFtb3VudDogMTIsXG4gICAgY29vbGRvd25TZWM6IDAuMjUsXG4gICAgaG90a2V5OiAnMScsXG4gICAgcGxhY2VtZW50OiAnc2VkaW1lbnQnLFxuICB9LFxuICB0dWJld29ybToge1xuICAgIGlkOiAndHViZXdvcm0nLFxuICAgIGxhYmVsOiAnU2VlZCBUdWJld29ybXMnLFxuICAgIHNob3J0RGVzYzogJ0NoZW1vc3ludGhldGljIHBsdW1lcyB0aHJpdmUgb24gc3VsZmlkZSBtYXRzJyxcbiAgICBjb3N0VHlwZTogJ3N1bGZpZGVzJyxcbiAgICBjb3N0QW1vdW50OiAxMixcbiAgICBjb29sZG93blNlYzogMC4yNSxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBwbGFjZW1lbnQ6ICdzZWRpbWVudCcsXG4gIH0sXG4gIGNvcmFsOiB7XG4gICAgaWQ6ICdjb3JhbCcsXG4gICAgbGFiZWw6ICdTZWVkIEJvbmUgUmVlZicsXG4gICAgc2hvcnREZXNjOiAnQ29yYWxzLCBzcG9uZ2VzICYgY3Jpbm9pZHMgbG9jayBsb25nLXRlcm0gY2FyYm9uJyxcbiAgICBjb3N0VHlwZTogJ3N1bGZpZGVzJyxcbiAgICBjb3N0QW1vdW50OiAxMixcbiAgICBjb29sZG93blNlYzogMC4yNSxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBwbGFjZW1lbnQ6ICdjYXJjYXNzJyxcbiAgfSxcbiAgY3VycmVudDoge1xuICAgIGlkOiAnY3VycmVudCcsXG4gICAgbGFiZWw6ICdBYnlzc2FsIEN1cnJlbnQnLFxuICAgIHNob3J0RGVzYzogJ05vdXJpc2hlcyByZWVmIGZpbHRlci1mZWVkZXJzIGZvciBib251cyBjYXJib24nLFxuICAgIGNvc3RUeXBlOiAnZnJlZScsXG4gICAgY29zdEFtb3VudDogMCxcbiAgICBjb29sZG93blNlYzogNC41LFxuICAgIGhvdGtleTogJzInLFxuICAgIHBsYWNlbWVudDogJ2dsb2JhbCcsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3RhZ2VGb3JZZWFyKHllYXI6IG51bWJlcik6IFN0YWdlSWQge1xuICBpZiAoeWVhciA8IDIpIHJldHVybiAxO1xuICBpZiAoeWVhciA8IDEwKSByZXR1cm4gMjtcbiAgaWYgKHllYXIgPCAzMCkgcmV0dXJuIDM7XG4gIHJldHVybiA0O1xufVxuXG4vKiogTWFwcyBzaW11bGF0ZWQgeWVhciBbMC4uNTBdIG9udG8gdGhlIHZpc3VhbCA0LXNlZ21lbnQgdGltZWxpbmUgcGVyY2VudGFnZSBbMC4uMTAwXSAqL1xuZXhwb3J0IGZ1bmN0aW9uIHllYXJUb1RpbWVsaW5lUGVyY2VudCh5ZWFyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUFYX1lFQVIsIHllYXIpKTtcbiAgLy8gU2VnbWVudCB3aWR0aHMgbWF0Y2ggQ1NTOiAxMiUsIDIyJSwgMzYlLCAzMCVcbiAgaWYgKHkgPD0gMikgcmV0dXJuICh5IC8gMikgKiAxMjtcbiAgaWYgKHkgPD0gMTApIHJldHVybiAxMiArICgoeSAtIDIpIC8gOCkgKiAyMjtcbiAgaWYgKHkgPD0gMzApIHJldHVybiAzNCArICgoeSAtIDEwKSAvIDIwKSAqIDM2O1xuICByZXR1cm4gNzAgKyAoKHkgLSAzMCkgLyAyMCkgKiAzMDtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgTUFYX1lFQVIsXG4gIFNFQUZMT09SX1ksXG4gIFNUQUdFUyxcbiAgVE9PTFMsXG4gIFdIQUxFX1NQQU5fSEFMRixcbiAgV0hBTEVfWCxcbiAgV0hBTEVfWSxcbiAgV09STERfV0lEVEgsXG4gIGdldFN0YWdlRm9yWWVhcixcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHR5cGUge1xuICBDb3JhbEVudGl0eSxcbiAgR2FtZVNuYXBzaG90LFxuICBIYWdmaXNoRW50aXR5LFxuICBNYXRFbnRpdHksXG4gIE9zZWRheEVudGl0eSxcbiAgUmF0aW5nTGFiZWwsXG4gIFNjcmVlbk1vZGUsXG4gIFNoYXJrRW50aXR5LFxuICBTdGFnZUlkLFxuICBTdGFnZVJlcG9ydCxcbiAgVG9vbElkLFxuICBUdWJld29ybUVudGl0eSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc3RhdGU6IChzbmFwc2hvdDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xuICAnc3RhZ2UtY2hhbmdlJzogKHN0YWdlSWQ6IFN0YWdlSWQpID0+IHZvaWQ7XG4gIGZlZWRiYWNrOiAoZXY6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9KSA9PiB2b2lkO1xuICByaXBwbGU6IChldjogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgY29sb3I6IG51bWJlcjsgbWF4UmFkaXVzOiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgJ2Jsb29tLXB1bHNlJzogKGV2OiB7IGNvdW50OiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgJ2N1cnJlbnQtd2F2ZSc6ICgpID0+IHZvaWQ7XG4gICdzaGFyay1zcGF3bic6IChldjogeyBpZDogbnVtYmVyIH0pID0+IHZvaWQ7XG4gIHNmeDogKGtleTogJ2RlcGxveScgfCAnYmxvb20nIHwgJ21hdF9zcHJlYWQnIHwgJ3NvbmFyX2RldGVyJyB8ICdzdGFnZV9zaGlmdCcgfCAnc2hhcmtfYWxlcnQnIHwgJ3VpX2NsaWNrJykgPT4gdm9pZDtcbiAgZ2FtZW92ZXI6IChzbmFwc2hvdDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRWNvc3lzdGVtU2ltIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICB5ZWFyID0gMDtcbiAgc3RhZ2U6IFN0YWdlSWQgPSAxO1xuICBzcGVlZDogMSB8IDIgfCA0ID0gMTtcbiAgcGF1c2VkID0gZmFsc2U7XG4gIHNlbGVjdGVkVG9vbDogVG9vbElkID0gJ2hhZ2Zpc2gnO1xuXG4gIGNhcmJvblNlcXVlc3RlcmVkID0gMDtcbiAgZWNvc3lzdGVtSGVhbHRoID0gODY7XG5cbiAgbnV0cmllbnRzID0ge1xuICAgIGZsZXNoOiAxMDAsXG4gICAgbGlwaWRzOiAyOCxcbiAgICBzdWxmaWRlczogMTAsXG4gIH07XG5cbiAgY29vbGRvd25zOiBSZWNvcmQ8VG9vbElkLCBudW1iZXI+ID0ge1xuICAgIGhhZ2Zpc2g6IDAsXG4gICAgZGV0ZXI6IDAsXG4gICAgb3NlZGF4OiAwLFxuICAgIGJsb29tOiAwLFxuICAgIG1hdDogMCxcbiAgICB0dWJld29ybTogMCxcbiAgICBjb3JhbDogMCxcbiAgICBjdXJyZW50OiAwLFxuICB9O1xuXG4gIGhhZ2Zpc2g6IEhhZ2Zpc2hFbnRpdHlbXSA9IFtdO1xuICBzaGFya3M6IFNoYXJrRW50aXR5W10gPSBbXTtcbiAgb3NlZGF4OiBPc2VkYXhFbnRpdHlbXSA9IFtdO1xuICBtYXRzOiBNYXRFbnRpdHlbXSA9IFtdO1xuICB0dWJld29ybXM6IFR1YmV3b3JtRW50aXR5W10gPSBbXTtcbiAgY29yYWxzOiBDb3JhbEVudGl0eVtdID0gW107XG5cbiAgc2hhcmtzRGV0ZXJyZWQgPSAwO1xuICBibG9vbXNUcmlnZ2VyZWQgPSAwO1xuICBjdXJyZW50c1RyaWdnZXJlZCA9IDA7XG4gIGNhbWVyYVggPSBXSEFMRV9YO1xuXG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSBzaGFya1NwYXduVGltZXIgPSA0LjI7XG4gIHByaXZhdGUgZGlzcnVwdGlvbkFjY3VtID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50Qm9vc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhZ2VSZXBvcnRzID0gbmV3IE1hcDxTdGFnZUlkLCBTdGFnZVJlcG9ydD4oKTtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc0MjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuc2VlZEFtYmllbnRUaXRsZVNjZW5lKCk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIExDRyBmb3IgcHJlZGljdGFibGUgc2ltKHNlY29uZHMpXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiB0aGlzLnJuZ1N0YXRlIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEFtYmllbnRUaXRsZVNjZW5lKCk6IHZvaWQge1xuICAgIHRoaXMuaGFnZmlzaCA9IFtdO1xuICAgIHRoaXMuc2hhcmtzID0gW107XG4gICAgdGhpcy5vc2VkYXggPSBbXTtcbiAgICB0aGlzLm1hdHMgPSBbXTtcbiAgICB0aGlzLnR1YmV3b3JtcyA9IFtdO1xuICAgIHRoaXMuY29yYWxzID0gW107XG4gICAgLy8gUG9wdWxhdGUgMyBnZW50bGUgaGFnZmlzaCBzd2ltbWluZyBhcm91bmQgdGhlIG5ld2x5IGZhbGxlbiB3aGFsZSBmb3IgdGhlIGxpdmUgdGl0bGUgYmFja2Ryb3BcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bkhhZ2Zpc2goV0hBTEVfWCAtIDE4MCArIGkgKiAxNzAsIFdIQUxFX1kgLSA2MCAtIGkgKiAxOCk7XG4gICAgfVxuICB9XG5cbiAgcmVzZXRGb3JSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc0MjtcbiAgICB0aGlzLm5leHRJZCA9IDE7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy55ZWFyID0gMDtcbiAgICB0aGlzLnN0YWdlID0gMTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ2hhZ2Zpc2gnO1xuXG4gICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCA9IDAuNjtcbiAgICB0aGlzLmVjb3N5c3RlbUhlYWx0aCA9IDg4O1xuICAgIHRoaXMubnV0cmllbnRzID0geyBmbGVzaDogMTAwLCBsaXBpZHM6IDI4LCBzdWxmaWRlczogMTAgfTtcblxuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKHRoaXMuY29vbGRvd25zKSBhcyBUb29sSWRbXSkge1xuICAgICAgdGhpcy5jb29sZG93bnNba2V5XSA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5oYWdmaXNoID0gW107XG4gICAgdGhpcy5zaGFya3MgPSBbXTtcbiAgICB0aGlzLm9zZWRheCA9IFtdO1xuICAgIHRoaXMubWF0cyA9IFtdO1xuICAgIHRoaXMudHViZXdvcm1zID0gW107XG4gICAgdGhpcy5jb3JhbHMgPSBbXTtcbiAgICB0aGlzLnNoYXJrc0RldGVycmVkID0gMDtcbiAgICB0aGlzLmJsb29tc1RyaWdnZXJlZCA9IDA7XG4gICAgdGhpcy5jdXJyZW50c1RyaWdnZXJlZCA9IDA7XG4gICAgdGhpcy5zaGFya1NwYXduVGltZXIgPSA0LjA7XG4gICAgdGhpcy5kaXNydXB0aW9uQWNjdW0gPSAwO1xuICAgIHRoaXMuY3VycmVudEJvb3N0VGltZXIgPSAwO1xuICAgIHRoaXMuc3RhZ2VSZXBvcnRzLmNsZWFyKCk7XG5cbiAgICAvLyBUd28gcGlvbmVlciBoYWdmaXNoIGFycml2ZSBpbW1lZGlhdGVseVxuICAgIHRoaXMuc3Bhd25IYWdmaXNoKFdIQUxFX1ggLSAxNDAsIFdIQUxFX1kgLSA1OCk7XG4gICAgdGhpcy5zcGF3bkhhZ2Zpc2goV0hBTEVfWCArIDEyMCwgV0hBTEVfWSAtIDcyKTtcblxuICAgIHRoaXMuZW1pdCgnc3RhZ2UtY2hhbmdlJywgMSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgc2V0U3BlZWQoczogMSB8IDIgfCA0KTogdm9pZCB7XG4gICAgdGhpcy5zcGVlZCA9IHM7XG4gICAgaWYgKHRoaXMucGF1c2VkICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgc2VsZWN0VG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9IHRvb2w7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBjYW5BZmZvcmQodG9vbElkOiBUb29sSWQpOiBib29sZWFuIHtcbiAgICBjb25zdCBkZWYgPSBUT09MU1t0b29sSWRdO1xuICAgIGlmICh0aGlzLmNvb2xkb3duc1t0b29sSWRdID4gMC4wMSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChkZWYuY29zdFR5cGUgPT09ICdmcmVlJykgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIHRoaXMubnV0cmllbnRzW2RlZi5jb3N0VHlwZV0gPj0gZGVmLmNvc3RBbW91bnQ7XG4gIH1cblxuICBwcml2YXRlIHNwZW5kQ29zdCh0b29sSWQ6IFRvb2xJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRlZiA9IFRPT0xTW3Rvb2xJZF07XG4gICAgaWYgKCF0aGlzLmNhbkFmZm9yZCh0b29sSWQpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGRlZi5jb3N0VHlwZSAhPT0gJ2ZyZWUnKSB7XG4gICAgICB0aGlzLm51dHJpZW50c1tkZWYuY29zdFR5cGVdID0gTWF0aC5tYXgoMCwgdGhpcy5udXRyaWVudHNbZGVmLmNvc3RUeXBlXSAtIGRlZi5jb3N0QW1vdW50KTtcbiAgICB9XG4gICAgdGhpcy5jb29sZG93bnNbdG9vbElkXSA9IGRlZi5jb29sZG93blNlYztcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHRyaWdnZXJHbG9iYWxUb29sKHRvb2xJZDogVG9vbElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodG9vbElkID09PSAnYmxvb20nKSB7XG4gICAgICByZXR1cm4gdGhpcy50cmlnZ2VyT3NlZGF4Qmxvb20oKTtcbiAgICB9XG4gICAgaWYgKHRvb2xJZCA9PT0gJ2N1cnJlbnQnKSB7XG4gICAgICByZXR1cm4gdGhpcy50cmlnZ2VyQWJ5c3NhbEN1cnJlbnQoKTtcbiAgICB9XG4gICAgaWYgKHRvb2xJZCA9PT0gJ2RldGVyJykge1xuICAgICAgLy8gRmluZCBuZWFyZXN0IGFjdGl2ZSBzaGFyayBvciBwdWxzZSBhdCB3aGFsZSBjZW50ZXJcbiAgICAgIGNvbnN0IGFjdGl2ZVNoYXJrID0gdGhpcy5zaGFya3MuZmluZCgocykgPT4gIXMuZGV0ZXJyZWQpO1xuICAgICAgY29uc3QgdHggPSBhY3RpdmVTaGFyayA/IGFjdGl2ZVNoYXJrLnggOiBXSEFMRV9YO1xuICAgICAgY29uc3QgdHkgPSBhY3RpdmVTaGFyayA/IGFjdGl2ZVNoYXJrLnkgOiBXSEFMRV9ZIC0gMTIwO1xuICAgICAgcmV0dXJuIHRoaXMudHJpZ2dlclNvbmFyRGV0ZXJyZW50KHR4LCB0eSk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHRyaWdnZXJBY3Rpb25BdCh3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gQ2xpY2tpbmcgZGlyZWN0bHkgb24gYW4gYWN0aXZlIFNsZWVwZXIgU2hhcmsgYWx3YXlzIGRldGVycyBpdCBpZiBjb29sZG93biBpcyByZWFkeVxuICAgIGNvbnN0IGNsaWNrZWRTaGFyayA9IHRoaXMuc2hhcmtzLmZpbmQoXG4gICAgICAocykgPT4gIXMuZGV0ZXJyZWQgJiYgTWF0aC5oeXBvdChzLnggLSB3b3JsZFgsIHMueSAtIHdvcmxkWSkgPCAxMjBcbiAgICApO1xuICAgIGlmIChjbGlja2VkU2hhcmsgJiYgdGhpcy5jb29sZG93bnMuZGV0ZXIgPD0gMC4wMSkge1xuICAgICAgcmV0dXJuIHRoaXMudHJpZ2dlclNvbmFyRGV0ZXJyZW50KGNsaWNrZWRTaGFyay54LCBjbGlja2VkU2hhcmsueSk7XG4gICAgfVxuXG4gICAgY29uc3QgdG9vbCA9IHRoaXMuc2VsZWN0ZWRUb29sO1xuICAgIHN3aXRjaCAodG9vbCkge1xuICAgICAgY2FzZSAnaGFnZmlzaCc6XG4gICAgICAgIHJldHVybiB0aGlzLmRlcGxveUhhZ2Zpc2hBdCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgICBjYXNlICdkZXRlcic6XG4gICAgICAgIHJldHVybiB0aGlzLnRyaWdnZXJTb25hckRldGVycmVudCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgICBjYXNlICdvc2VkYXgnOlxuICAgICAgICByZXR1cm4gdGhpcy5kZXBsb3lPc2VkYXhBdCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgICBjYXNlICdibG9vbSc6XG4gICAgICAgIHJldHVybiB0aGlzLnRyaWdnZXJPc2VkYXhCbG9vbSgpO1xuICAgICAgY2FzZSAnbWF0JzpcbiAgICAgICAgcmV0dXJuIHRoaXMuZGVwbG95TWF0QXQod29ybGRYKTtcbiAgICAgIGNhc2UgJ3R1YmV3b3JtJzpcbiAgICAgICAgcmV0dXJuIHRoaXMuZGVwbG95VHViZXdvcm1BdCh3b3JsZFgpO1xuICAgICAgY2FzZSAnY29yYWwnOlxuICAgICAgICByZXR1cm4gdGhpcy5kZXBsb3lDb3JhbEF0KHdvcmxkWCwgd29ybGRZKTtcbiAgICAgIGNhc2UgJ2N1cnJlbnQnOlxuICAgICAgICByZXR1cm4gdGhpcy50cmlnZ2VyQWJ5c3NhbEN1cnJlbnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSGFnZmlzaCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gTWF0aC5tYXgoV0hBTEVfWCAtIDM4MCwgTWF0aC5taW4oV0hBTEVfWCArIDM4MCwgeCkpO1xuICAgIGNvbnN0IGN5ID0gTWF0aC5tYXgoV0hBTEVfWSAtIDIxMCwgTWF0aC5taW4oU0VBRkxPT1JfWSAtIDE4LCB5KSk7XG4gICAgdGhpcy5oYWdmaXNoLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4OiBjeCxcbiAgICAgIHk6IGN5LFxuICAgICAgdGFyZ2V0WDogV0hBTEVfWCArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiA0NDAsXG4gICAgICB0YXJnZXRZOiBXSEFMRV9ZIC0gNDUgLSB0aGlzLnJhbmQoKSAqIDg1LFxuICAgICAgdng6ICh0aGlzLnJhbmQoKSAtIDAuNSkgKiA0MCxcbiAgICAgIHZ5OiAwLFxuICAgICAgZmFjaW5nUmlnaHQ6IHRoaXMucmFuZCgpID4gMC41LFxuICAgICAgZGlzcnVwdGVkVGltZXI6IDAsXG4gICAgICBwaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZGVwbG95SGFnZmlzaEF0KHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmhhZ2Zpc2gubGVuZ3RoID49IDE0KSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiB3b3JsZFgsIHk6IHdvcmxkWSAtIDI0LCB0ZXh0OiAnU2NhdmVuZ2VyIGNhcGFjaXR5IHJlYWNoZWQnLCBjb2xvcjogJyM5YmMzZGEnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3BlbmRDb3N0KCdoYWdmaXNoJykpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogd29ybGRZIC0gMjQsIHRleHQ6ICdOZWVkIDEwIEZsZXNoJywgY29sb3I6ICcjZjI4YThhJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkhhZ2Zpc2god29ybGRYLCB3b3JsZFkpO1xuICAgIHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQgKz0gMC4zNTtcbiAgICB0aGlzLmVtaXQoJ3JpcHBsZScsIHsgeDogd29ybGRYLCB5OiB3b3JsZFksIGNvbG9yOiAweDU4ZTFlYiwgbWF4UmFkaXVzOiA3MiB9KTtcbiAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiB3b3JsZFgsIHk6IHdvcmxkWSAtIDMwLCB0ZXh0OiAnK0hhZ2Zpc2gnLCBjb2xvcjogJyM1OGUxZWInIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2RlcGxveScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU29uYXJEZXRlcnJlbnQod29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnNwZW5kQ29zdCgnZGV0ZXInKSkge1xuICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHsgeDogd29ybGRYLCB5OiB3b3JsZFkgLSAyNCwgdGV4dDogJ1NvbmFyIHJlY2hhcmdpbmcuLi4nLCBjb2xvcjogJyM5YmMzZGEnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3JpcHBsZScsIHsgeDogd29ybGRYLCB5OiB3b3JsZFksIGNvbG9yOiAweDU4ZTFlYiwgbWF4UmFkaXVzOiAyODAgfSk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc29uYXJfZGV0ZXInKTtcblxuICAgIGxldCBkZXRlcnJlZENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHNoYXJrIG9mIHRoaXMuc2hhcmtzKSB7XG4gICAgICBpZiAoIXNoYXJrLmRldGVycmVkICYmIE1hdGguaHlwb3Qoc2hhcmsueCAtIHdvcmxkWCwgc2hhcmsueSAtIHdvcmxkWSkgPCAzODApIHtcbiAgICAgICAgc2hhcmsuZGV0ZXJyZWQgPSB0cnVlO1xuICAgICAgICBzaGFyay5kZXRlclRpbWVyID0gNi4wO1xuICAgICAgICAvLyBUdXJuIGF3YXkgZnJvbSB0aGUgd2hhbGUgY2VudGVyXG4gICAgICAgIGNvbnN0IGdvUmlnaHQgPSBzaGFyay54ID49IFdIQUxFX1g7XG4gICAgICAgIHNoYXJrLmZhY2luZ1JpZ2h0ID0gZ29SaWdodDtcbiAgICAgICAgc2hhcmsudnggPSBnb1JpZ2h0ID8gMTY1IDogLTE2NTtcbiAgICAgICAgZGV0ZXJyZWRDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkZXRlcnJlZENvdW50ID4gMCkge1xuICAgICAgdGhpcy5zaGFya3NEZXRlcnJlZCArPSBkZXRlcnJlZENvdW50O1xuICAgICAgY29uc3QgYm9udXNDYXJib24gPSAwLjg1ICogZGV0ZXJyZWRDb3VudDtcbiAgICAgIHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQgKz0gYm9udXNDYXJib247XG4gICAgICB0aGlzLmVjb3N5c3RlbUhlYWx0aCA9IE1hdGgubWluKDEwMCwgdGhpcy5lY29zeXN0ZW1IZWFsdGggKyA0ICogZGV0ZXJyZWRDb3VudCk7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgICB4OiB3b3JsZFgsXG4gICAgICAgIHk6IHdvcmxkWSAtIDM2LFxuICAgICAgICB0ZXh0OiBgU2hhcmsgUmVkaXJlY3RlZCEgKyR7Ym9udXNDYXJib24udG9GaXhlZCgxKX10IENgLFxuICAgICAgICBjb2xvcjogJyM0OGU1YTcnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogd29ybGRZIC0gMzAsIHRleHQ6ICdTb25hciBQdWxzZScsIGNvbG9yOiAnIzU4ZTFlYicgfSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBsb3lPc2VkYXhBdCh3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5vc2VkYXgubGVuZ3RoID49IDEyKSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiB3b3JsZFgsIHk6IHdvcmxkWSAtIDI0LCB0ZXh0OiAnQm9uZXMgZnVsbHkgY29sb25pemVkJywgY29sb3I6ICcjZjdiOTU1JyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNwZW5kQ29zdCgnb3NlZGF4JykpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogd29ybGRZIC0gMjQsIHRleHQ6ICdOZWVkIDEwIExpcGlkcycsIGNvbG9yOiAnI2Y3Yjk1NScgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgoV0hBTEVfWCAtIFdIQUxFX1NQQU5fSEFMRiArIDI1LCBNYXRoLm1pbihXSEFMRV9YICsgV0hBTEVfU1BBTl9IQUxGIC0gMjUsIHdvcmxkWCkpO1xuICAgIC8vIEFuY2hvciBvcmdhbmljYWxseSBhbG9uZyB0aGUgY3VydmVkIHdoYWxlIHNwaW5lL3JpYiBwcm9maWxlXG4gICAgY29uc3Qgbm9ybSA9IChjbGFtcGVkWCAtIFdIQUxFX1gpIC8gV0hBTEVfU1BBTl9IQUxGO1xuICAgIGNvbnN0IGFyY2hZID0gU0VBRkxPT1JfWSAtIDQ4IC0gKDEgLSBub3JtICogbm9ybSkgKiA2MiArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAyMDtcbiAgICB0aGlzLm9zZWRheC5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgeDogY2xhbXBlZFgsXG4gICAgICB5OiBhcmNoWSxcbiAgICAgIGJsb29tR2xvdzogMS4wLFxuICAgICAgcGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCArPSAwLjQ1O1xuICAgIHRoaXMuZW1pdCgncmlwcGxlJywgeyB4OiBjbGFtcGVkWCwgeTogYXJjaFksIGNvbG9yOiAweGY3Yjk1NSwgbWF4UmFkaXVzOiA4MCB9KTtcbiAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiBjbGFtcGVkWCwgeTogYXJjaFkgLSAzNiwgdGV4dDogJytPc2VkYXggQ29sb255JywgY29sb3I6ICcjZjdiOTU1JyB9KTtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdkZXBsb3knKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck9zZWRheEJsb29tKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm9zZWRheC5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IFdIQUxFX1gsIHk6IFdIQUxFX1kgLSAxMjAsIHRleHQ6ICdTZWVkIE9zZWRheCB3b3JtcyBmaXJzdCEnLCBjb2xvcjogJyNmN2I5NTUnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3BlbmRDb3N0KCdibG9vbScpKSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiBXSEFMRV9YLCB5OiBXSEFMRV9ZIC0gMTIwLCB0ZXh0OiAnQmxvb20gcmVjaGFyZ2luZyBvciBsb3cgTGlwaWRzJywgY29sb3I6ICcjZjdiOTU1JyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5ibG9vbXNUcmlnZ2VyZWQrKztcbiAgICBjb25zdCBsaXBpZFlpZWxkID0gMTQgKyB0aGlzLm9zZWRheC5sZW5ndGggKiA0LjU7XG4gICAgY29uc3QgY2FyYm9uWWllbGQgPSAwLjY1ICsgdGhpcy5vc2VkYXgubGVuZ3RoICogMC4yMjtcbiAgICB0aGlzLm51dHJpZW50cy5saXBpZHMgPSBNYXRoLm1pbigxODAsIHRoaXMubnV0cmllbnRzLmxpcGlkcyArIGxpcGlkWWllbGQpO1xuICAgIHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQgKz0gY2FyYm9uWWllbGQ7XG4gICAgdGhpcy5lY29zeXN0ZW1IZWFsdGggPSBNYXRoLm1pbigxMDAsIHRoaXMuZWNvc3lzdGVtSGVhbHRoICsgMyk7XG5cbiAgICBmb3IgKGNvbnN0IG8gb2YgdGhpcy5vc2VkYXgpIHtcbiAgICAgIG8uYmxvb21HbG93ID0gMS42O1xuICAgICAgdGhpcy5lbWl0KCdyaXBwbGUnLCB7IHg6IG8ueCwgeTogby55LCBjb2xvcjogMHg0OGU1YTcsIG1heFJhZGl1czogOTUgfSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnYmxvb20tcHVsc2UnLCB7IGNvdW50OiB0aGlzLm9zZWRheC5sZW5ndGggfSk7XG4gICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHtcbiAgICAgIHg6IFdIQUxFX1gsXG4gICAgICB5OiBXSEFMRV9ZIC0gMTU1LFxuICAgICAgdGV4dDogYE9zZWRheCBCbG9vbSEgKyR7TWF0aC5yb3VuZChsaXBpZFlpZWxkKX0gTGlwaWRzLCArJHtjYXJib25ZaWVsZC50b0ZpeGVkKDEpfXQgQ2AsXG4gICAgICBjb2xvcjogJyM0OGU1YTcnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Jsb29tJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGRlcGxveU1hdEF0KHdvcmxkWDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMubWF0cy5sZW5ndGggPj0gMTApIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogU0VBRkxPT1JfWSAtIDMwLCB0ZXh0OiAnU2VhZmxvb3IgbWF0cyBhdCBtYXggc3ByZWFkJywgY29sb3I6ICcjNDhlNWE3JyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnNwZW5kQ29zdCgnbWF0JykpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogU0VBRkxPT1JfWSAtIDMwLCB0ZXh0OiAnTmVlZCAxMiBMaXBpZHMnLCBjb2xvcjogJyNmN2I5NTUnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KDI2MCwgTWF0aC5taW4oV09STERfV0lEVEggLSAyNjAsIHdvcmxkWCkpO1xuICAgIHRoaXMubWF0cy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgeDogY2xhbXBlZFgsXG4gICAgICB5OiBTRUFGTE9PUl9ZICsgNiArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAxNCxcbiAgICAgIHJhZGl1czogNDYsXG4gICAgICBtYXhSYWRpdXM6IDExOCArIHRoaXMucmFuZCgpICogMzQsXG4gICAgICBwaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgICB0aGlzLmNhcmJvblNlcXVlc3RlcmVkICs9IDAuNTU7XG4gICAgdGhpcy5lbWl0KCdyaXBwbGUnLCB7IHg6IGNsYW1wZWRYLCB5OiBTRUFGTE9PUl9ZLCBjb2xvcjogMHg0OGU1YTcsIG1heFJhZGl1czogMTE1IH0pO1xuICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IGNsYW1wZWRYLCB5OiBTRUFGTE9PUl9ZIC0gMzgsIHRleHQ6ICdCYWN0ZXJpYWwgTWF0IEV4cGFuZGluZycsIGNvbG9yOiAnIzQ4ZTVhNycgfSk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnbWF0X3NwcmVhZCcpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBsb3lUdWJld29ybUF0KHdvcmxkWDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudHViZXdvcm1zLmxlbmd0aCA+PSAxNCkge1xuICAgICAgdGhpcy5lbWl0KCdmZWVkYmFjaycsIHsgeDogd29ybGRYLCB5OiBTRUFGTE9PUl9ZIC0gNDAsIHRleHQ6ICdUdWJld29ybSBmaWVsZHMgZnVsbCcsIGNvbG9yOiAnIzU4ZTFlYicgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5zcGVuZENvc3QoJ3R1YmV3b3JtJykpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogU0VBRkxPT1JfWSAtIDQwLCB0ZXh0OiAnTmVlZCAxMiBTdWxmaWRlcycsIGNvbG9yOiAnIzQ4ZTVhNycgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgoMjYwLCBNYXRoLm1pbihXT1JMRF9XSURUSCAtIDI2MCwgd29ybGRYKSk7XG4gICAgY29uc3Qgb25NYXQgPSB0aGlzLm1hdHMuc29tZSgobSkgPT4gTWF0aC5hYnMobS54IC0gY2xhbXBlZFgpIDw9IG0ucmFkaXVzICsgMjUpO1xuICAgIHRoaXMudHViZXdvcm1zLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4OiBjbGFtcGVkWCxcbiAgICAgIHk6IFNFQUZMT09SX1kgKyA0ICsgKHRoaXMucmFuZCgpIC0gMC41KSAqIDEyLFxuICAgICAgb25NYXQsXG4gICAgICBwaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgICBjb25zdCBib251cyA9IG9uTWF0ID8gMC44NSA6IDAuNDU7XG4gICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCArPSBib251cztcbiAgICB0aGlzLmVtaXQoJ3JpcHBsZScsIHsgeDogY2xhbXBlZFgsIHk6IFNFQUZMT09SX1kgLSAxMiwgY29sb3I6IDB4NThlMWViLCBtYXhSYWRpdXM6IDg1IH0pO1xuICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7XG4gICAgICB4OiBjbGFtcGVkWCxcbiAgICAgIHk6IFNFQUZMT09SX1kgLSA1MixcbiAgICAgIHRleHQ6IG9uTWF0ID8gJytUdWJld29ybXMgKE1hdCBTeW5lcmd5ISknIDogJytUdWJld29ybXMnLFxuICAgICAgY29sb3I6IG9uTWF0ID8gJyM0OGU1YTcnIDogJyM1OGUxZWInLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2RlcGxveScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBsb3lDb3JhbEF0KHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmNvcmFscy5sZW5ndGggPj0gMTQpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IHdvcmxkWCwgeTogd29ybGRZIC0gMzAsIHRleHQ6ICdCYXJlLWJvbmUgcmVlZiB0aHJpdmluZyBhdCBtYXgnLCBjb2xvcjogJyNiNDk3ZmYnIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3BlbmRDb3N0KCdjb3JhbCcpKSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiB3b3JsZFgsIHk6IHdvcmxkWSAtIDMwLCB0ZXh0OiAnTmVlZCAxMiBTdWxmaWRlcycsIGNvbG9yOiAnIzQ4ZTVhNycgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgoMzIwLCBNYXRoLm1pbihXT1JMRF9XSURUSCAtIDMyMCwgd29ybGRYKSk7XG4gICAgY29uc3QgbmVhcldoYWxlID0gTWF0aC5hYnMoY2xhbXBlZFggLSBXSEFMRV9YKSA8PSBXSEFMRV9TUEFOX0hBTEYgKyAxNTtcbiAgICBsZXQgYW5jaG9yWSA9IFNFQUZMT09SX1kgKyAyO1xuICAgIGlmIChuZWFyV2hhbGUpIHtcbiAgICAgIGNvbnN0IG5vcm0gPSAoY2xhbXBlZFggLSBXSEFMRV9YKSAvIChXSEFMRV9TUEFOX0hBTEYgKyAxNSk7XG4gICAgICBhbmNob3JZID0gU0VBRkxPT1JfWSAtIDM0IC0gKDEgLSBub3JtICogbm9ybSkgKiA2MCArICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAxODtcbiAgICB9XG4gICAgdGhpcy5jb3JhbHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHg6IGNsYW1wZWRYLFxuICAgICAgeTogYW5jaG9yWSxcbiAgICAgIHNjYWxlOiAwLjgyICsgdGhpcy5yYW5kKCkgKiAwLjM0LFxuICAgICAgcGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCArPSAxLjA1O1xuICAgIHRoaXMuZWNvc3lzdGVtSGVhbHRoID0gTWF0aC5taW4oMTAwLCB0aGlzLmVjb3N5c3RlbUhlYWx0aCArIDIpO1xuICAgIHRoaXMuZW1pdCgncmlwcGxlJywgeyB4OiBjbGFtcGVkWCwgeTogYW5jaG9yWSwgY29sb3I6IDB4YjQ5N2ZmLCBtYXhSYWRpdXM6IDk2IH0pO1xuICAgIHRoaXMuZW1pdCgnZmVlZGJhY2snLCB7IHg6IGNsYW1wZWRYLCB5OiBhbmNob3JZIC0gNDgsIHRleHQ6ICcrUmVlZiBDb3JhbCAoKzEuMXQgQyknLCBjb2xvcjogJyNiNDk3ZmYnIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2RlcGxveScpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQWJ5c3NhbEN1cnJlbnQoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnNwZW5kQ29zdCgnY3VycmVudCcpKSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywgeyB4OiBXSEFMRV9YLCB5OiBXSEFMRV9ZIC0gMTIwLCB0ZXh0OiAnQ3VycmVudCByZWNoYXJnaW5nLi4uJywgY29sb3I6ICcjOWJjM2RhJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50c1RyaWdnZXJlZCsrO1xuICAgIHRoaXMuY3VycmVudEJvb3N0VGltZXIgPSA2LjA7XG4gICAgY29uc3Qgc3VsZmlkZUJvb3N0ID0gMTAgKyB0aGlzLm1hdHMubGVuZ3RoICogMS41O1xuICAgIGNvbnN0IGNhcmJvbkJvbnVzID0gMC43ICsgdGhpcy5jb3JhbHMubGVuZ3RoICogMC4yNSArIHRoaXMudHViZXdvcm1zLmxlbmd0aCAqIDAuMTtcbiAgICB0aGlzLm51dHJpZW50cy5zdWxmaWRlcyA9IE1hdGgubWluKDE4MCwgdGhpcy5udXRyaWVudHMuc3VsZmlkZXMgKyBzdWxmaWRlQm9vc3QpO1xuICAgIHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQgKz0gY2FyYm9uQm9udXM7XG4gICAgdGhpcy5lY29zeXN0ZW1IZWFsdGggPSBNYXRoLm1pbigxMDAsIHRoaXMuZWNvc3lzdGVtSGVhbHRoICsgMyk7XG4gICAgdGhpcy5lbWl0KCdjdXJyZW50LXdhdmUnKTtcbiAgICB0aGlzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgeDogV0hBTEVfWCxcbiAgICAgIHk6IFdIQUxFX1kgLSAxNTUsXG4gICAgICB0ZXh0OiBgQWJ5c3NhbCBDdXJyZW50ISArJHtjYXJib25Cb251cy50b0ZpeGVkKDEpfXQgQ2AsXG4gICAgICBjb2xvcjogJyNiNDk3ZmYnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Jsb29tJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBzdGVwKHJlYWxEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIHJlYWxEdCkpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGlkbGUgc3dpbW1pbmcgb24gdGl0bGUgYmFja2Ryb3BcbiAgICAgIHRoaXMudXBkYXRlSGFnZmlzaChkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBzaW1EdCA9IGR0ICogdGhpcy5zcGVlZDtcblxuICAgIC8vIENvb2xkb3ducyB0aWNrIGluIHNpbSB0aW1lIChzbGlnaHRseSBzb2Z0ZW5lZCBhdCA0eCBzbyBhYmlsaXRpZXMgZmVlbCByZXNwb25zaXZlKVxuICAgIGNvbnN0IGNkRHQgPSBkdCAqICgxICsgKHRoaXMuc3BlZWQgLSAxKSAqIDAuNTUpO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKHRoaXMuY29vbGRvd25zKSBhcyBUb29sSWRbXSkge1xuICAgICAgaWYgKHRoaXMuY29vbGRvd25zW2tleV0gPiAwKSB7XG4gICAgICAgIHRoaXMuY29vbGRvd25zW2tleV0gPSBNYXRoLm1heCgwLCB0aGlzLmNvb2xkb3duc1trZXldIC0gY2REdCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN1cnJlbnRCb29zdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jdXJyZW50Qm9vc3RUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY3VycmVudEJvb3N0VGltZXIgLSBzaW1EdCk7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0ZWQgeWVhcnNcbiAgICBjb25zdCBzdGFnZURlZiA9IFNUQUdFU1t0aGlzLnN0YWdlXTtcbiAgICBjb25zdCBwcmV2U3RhZ2UgPSB0aGlzLnN0YWdlO1xuICAgIHRoaXMueWVhciA9IE1hdGgubWluKE1BWF9ZRUFSLCB0aGlzLnllYXIgKyBzdGFnZURlZi55ZWFyc1BlclNlYyAqIHNpbUR0KTtcbiAgICBjb25zdCBuZXh0U3RhZ2UgPSBnZXRTdGFnZUZvclllYXIodGhpcy55ZWFyKTtcblxuICAgIGlmIChuZXh0U3RhZ2UgIT09IHByZXZTdGFnZSkge1xuICAgICAgdGhpcy5yZWNvcmRTdGFnZVJlcG9ydChwcmV2U3RhZ2UpO1xuICAgICAgdGhpcy5zdGFnZSA9IG5leHRTdGFnZTtcbiAgICAgIHRoaXMub25FbnRlclN0YWdlKG5leHRTdGFnZSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVudGl0aWVzICYgbnV0cmllbnQgdHJhbnNmZXJcbiAgICB0aGlzLnVwZGF0ZVNoYXJrcyhzaW1EdCk7XG4gICAgdGhpcy51cGRhdGVIYWdmaXNoKHNpbUR0KTtcbiAgICB0aGlzLnVwZGF0ZU9zZWRheChzaW1EdCk7XG4gICAgdGhpcy51cGRhdGVNYXRzKHNpbUR0KTtcbiAgICB0aGlzLnVwZGF0ZVR1YmV3b3JtcyhzaW1EdCk7XG4gICAgdGhpcy51cGRhdGVDb3JhbHMoc2ltRHQpO1xuICAgIHRoaXMudXBkYXRlSGVhbHRoKHNpbUR0KTtcblxuICAgIGlmICh0aGlzLnllYXIgPj0gTUFYX1lFQVIpIHtcbiAgICAgIHRoaXMucmVjb3JkU3RhZ2VSZXBvcnQoNCk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdGFnZV9zaGlmdCcpO1xuICAgICAgdGhpcy5lbWl0KCdnYW1lb3ZlcicsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uRW50ZXJTdGFnZShzdGFnZUlkOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gU1RBR0VTW3N0YWdlSWRdO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gZGVmLnRvb2xzWzBdO1xuICAgIC8vIEVjb2xvZ2ljYWwgc3VjY2Vzc2lvbiBoYW5kb2ZmIGJvbnVzZXMgc28gdGhlIHBsYXllciBhbHdheXMgaGFzIHN0YXJ0ZXIgbnV0cmllbnRzIGZvciB0aGUgbmV3IHN0YWdlXG4gICAgaWYgKHN0YWdlSWQgPT09IDIpIHtcbiAgICAgIHRoaXMubnV0cmllbnRzLmxpcGlkcyA9IE1hdGgubWluKDE4MCwgdGhpcy5udXRyaWVudHMubGlwaWRzICsgMjIpO1xuICAgICAgLy8gU2VlZCAxIG5hdHVyYWwgcGlvbmVlciBPc2VkYXggY2x1c3RlclxuICAgICAgaWYgKHRoaXMub3NlZGF4Lmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLm9zZWRheC5wdXNoKHsgaWQ6IHRoaXMubmV4dElkKyssIHg6IFdIQUxFX1ggLSA0MCwgeTogU0VBRkxPT1JfWSAtIDEwMiwgYmxvb21HbG93OiAxLjIsIHBoYXNlOiAwIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhZ2VJZCA9PT0gMykge1xuICAgICAgdGhpcy5udXRyaWVudHMubGlwaWRzID0gTWF0aC5taW4oMTgwLCB0aGlzLm51dHJpZW50cy5saXBpZHMgKyAxOCk7XG4gICAgICB0aGlzLm51dHJpZW50cy5zdWxmaWRlcyA9IE1hdGgubWluKDE4MCwgdGhpcy5udXRyaWVudHMuc3VsZmlkZXMgKyAxOCk7XG4gICAgICBpZiAodGhpcy5tYXRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLm1hdHMucHVzaCh7IGlkOiB0aGlzLm5leHRJZCsrLCB4OiBXSEFMRV9YICsgMTgwLCB5OiBTRUFGTE9PUl9ZICsgNiwgcmFkaXVzOiA1NSwgbWF4UmFkaXVzOiAxMjUsIHBoYXNlOiAwIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhZ2VJZCA9PT0gNCkge1xuICAgICAgdGhpcy5udXRyaWVudHMuc3VsZmlkZXMgPSBNYXRoLm1pbigxODAsIHRoaXMubnV0cmllbnRzLnN1bGZpZGVzICsgMjQpO1xuICAgICAgaWYgKHRoaXMuY29yYWxzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLmNvcmFscy5wdXNoKHsgaWQ6IHRoaXMubmV4dElkKyssIHg6IFdIQUxFX1ggLSA4NSwgeTogU0VBRkxPT1JfWSAtIDg4LCBzY2FsZTogMC45NSwgcGhhc2U6IDAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhZ2UtY2hhbmdlJywgc3RhZ2VJZCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc3RhZ2Vfc2hpZnQnKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2hhcmtzKHNpbUR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTbGVlcGVyIHNoYXJrcyBwYXRyb2wgaW4gU3RhZ2UgMSBhbmQgb2NjYXNpb25hbGx5IGVhcmx5IFN0YWdlIDJcbiAgICBpZiAodGhpcy5zdGFnZSA9PT0gMSB8fCAodGhpcy5zdGFnZSA9PT0gMiAmJiB0aGlzLnllYXIgPCA1LjUpKSB7XG4gICAgICB0aGlzLnNoYXJrU3Bhd25UaW1lciAtPSBzaW1EdDtcbiAgICAgIGlmICh0aGlzLnNoYXJrU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuc2hhcmtzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgdGhpcy5zaGFya1NwYXduVGltZXIgPSB0aGlzLnN0YWdlID09PSAxID8gOC41IDogMTMuNTtcbiAgICAgICAgY29uc3QgZnJvbUxlZnQgPSB0aGlzLnJhbmQoKSA+IDAuNTtcbiAgICAgICAgY29uc3Qgc2hhcms6IFNoYXJrRW50aXR5ID0ge1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIHg6IGZyb21MZWZ0ID8gMTgwIDogV09STERfV0lEVEggLSAxODAsXG4gICAgICAgICAgeTogU0VBRkxPT1JfWSAtIDE2MCAtIHRoaXMucmFuZCgpICogMTEwLFxuICAgICAgICAgIHZ4OiBmcm9tTGVmdCA/IDc0IDogLTc0LFxuICAgICAgICAgIGZhY2luZ1JpZ2h0OiBmcm9tTGVmdCxcbiAgICAgICAgICBkZXRlcnJlZDogZmFsc2UsXG4gICAgICAgICAgZGV0ZXJUaW1lcjogMCxcbiAgICAgICAgICBwaGFzZTogdGhpcy5yYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5zaGFya3MucHVzaChzaGFyayk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2hhcmstc3Bhd24nLCB7IGlkOiBzaGFyay5pZCB9KTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAnc2hhcmtfYWxlcnQnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNoYXJrc1tpXTtcbiAgICAgIHMucGhhc2UgKz0gc2ltRHQgKiAyLjI7XG4gICAgICBzLnggKz0gcy52eCAqIHNpbUR0O1xuICAgICAgcy55ICs9IE1hdGguc2luKHMucGhhc2UpICogMTAgKiBzaW1EdDtcblxuICAgICAgaWYgKHMuZGV0ZXJyZWQpIHtcbiAgICAgICAgcy5kZXRlclRpbWVyIC09IHNpbUR0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUGF0cm9sIG5lYXIgdGhlIGNhcmNhc3M6IGRpc3J1cHQgbmVhcmJ5IGhhZ2Zpc2hcbiAgICAgICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaGFnZmlzaCkge1xuICAgICAgICAgIGlmIChNYXRoLmh5cG90KGgueCAtIHMueCwgaC55IC0gcy55KSA8IDIyMCkge1xuICAgICAgICAgICAgaC5kaXNydXB0ZWRUaW1lciA9IDIuMDtcbiAgICAgICAgICAgIHRoaXMuZGlzcnVwdGlvbkFjY3VtICs9IHNpbUR0ICogMC41O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocy54IDwgLTE4MCB8fCBzLnggPiBXT1JMRF9XSURUSCArIDE4MCkge1xuICAgICAgICB0aGlzLnNoYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIYWdmaXNoKHNpbUR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgYWN0aXZlRmVlZGVycyA9IDA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaGFnZmlzaC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgaCA9IHRoaXMuaGFnZmlzaFtpXTtcbiAgICAgIGgucGhhc2UgKz0gc2ltRHQgKiAzLjg7XG4gICAgICBpZiAodGhpcy5zdGFnZSA+PSAzKSB7XG4gICAgICAgIC8vIFNvZnQgdGlzc3VlIGlzIGdvbmU6IG1vYmlsZSBzY2F2ZW5nZXJzIHN3aW0gZ2VudGx5IG91dCBpbnRvIHRoZSBhYnlzc1xuICAgICAgICBjb25zdCBsZWF2ZURpciA9IGguaWQgJSAyID09PSAwID8gMSA6IC0xO1xuICAgICAgICBoLnZ4ICs9IGxlYXZlRGlyICogODUgKiBzaW1EdDtcbiAgICAgICAgaC52eSAtPSAxNCAqIHNpbUR0O1xuICAgICAgICBoLnggKz0gaC52eCAqIHNpbUR0O1xuICAgICAgICBoLnkgKz0gaC52eSAqIHNpbUR0O1xuICAgICAgICBoLmZhY2luZ1JpZ2h0ID0gbGVhdmVEaXIgPiAwO1xuICAgICAgICBpZiAoaC54IDwgLTgwIHx8IGgueCA+IFdPUkxEX1dJRFRIICsgODApIHtcbiAgICAgICAgICB0aGlzLmhhZ2Zpc2guc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoaC5kaXNydXB0ZWRUaW1lciA+IDApIHtcbiAgICAgICAgaC5kaXNydXB0ZWRUaW1lciA9IE1hdGgubWF4KDAsIGguZGlzcnVwdGVkVGltZXIgLSBzaW1EdCk7XG4gICAgICAgIC8vIFNjYXR0ZXIgYXdheSBmcm9tIGNhcmNhc3MgY2VudGVyIHNsaWdodGx5XG4gICAgICAgIGNvbnN0IGZsZWVEaXIgPSBoLnggPCBXSEFMRV9YID8gLTEgOiAxO1xuICAgICAgICBoLnZ4ICs9IGZsZWVEaXIgKiA5NSAqIHNpbUR0O1xuICAgICAgICBoLnZ5IC09IDI4ICogc2ltRHQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTd2ltIGdyYWNlZnVsbHkgdG93YXJkIGZlZWRpbmcgdGFyZ2V0IGFsb25nIHRoZSB3aGFsZSBjYXJjYXNzXG4gICAgICAgIGNvbnN0IGR4ID0gaC50YXJnZXRYIC0gaC54O1xuICAgICAgICBjb25zdCBkeSA9IGgudGFyZ2V0WSAtIGgueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCAyOCkge1xuICAgICAgICAgIGgudGFyZ2V0WCA9IFdIQUxFX1ggKyAodGhpcy5yYW5kKCkgLSAwLjUpICogKFdIQUxFX1NQQU5fSEFMRiAqIDEuNzUpO1xuICAgICAgICAgIGgudGFyZ2V0WSA9IFNFQUZMT09SX1kgLSAzOCAtIHRoaXMucmFuZCgpICogMTEwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGgudnggKz0gKGR4IC8gZGlzdCkgKiA2OCAqIHNpbUR0O1xuICAgICAgICAgIGgudnkgKz0gKGR5IC8gZGlzdCkgKiA1MiAqIHNpbUR0O1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZUZlZWRlcnMrKztcbiAgICAgIH1cblxuICAgICAgLy8gU21vb3RoIGRyYWdcbiAgICAgIGgudnggKj0gTWF0aC5wb3coMC4yOCwgc2ltRHQpO1xuICAgICAgaC52eSAqPSBNYXRoLnBvdygwLjI4LCBzaW1EdCk7XG4gICAgICBoLnggPSBNYXRoLm1heCgyNDAsIE1hdGgubWluKFdPUkxEX1dJRFRIIC0gMjQwLCBoLnggKyBoLnZ4ICogc2ltRHQpKTtcbiAgICAgIGgueSA9IE1hdGgubWF4KDI2MCwgTWF0aC5taW4oU0VBRkxPT1JfWSAtIDE4LCBoLnkgKyBoLnZ5ICogc2ltRHQpKTtcbiAgICAgIGlmIChNYXRoLmFicyhoLnZ4KSA+IDQpIHtcbiAgICAgICAgaC5mYWNpbmdSaWdodCA9IGgudnggPiAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE51dHJpZW50IGNvbnZlcnNpb24gZnJvbSBoYWdmaXNoIGluIFN0YWdlIDFcdTIwMTMyXG4gICAgaWYgKHRoaXMuc3RhZ2UgPD0gMiAmJiBhY3RpdmVGZWVkZXJzID4gMCkge1xuICAgICAgY29uc3QgcmF0ZSA9IHRoaXMuc3RhZ2UgPT09IDEgPyAxLjAgOiAwLjM1O1xuICAgICAgY29uc3QgZmxlc2hVc2VkID0gTWF0aC5taW4odGhpcy5udXRyaWVudHMuZmxlc2gsIGFjdGl2ZUZlZWRlcnMgKiAwLjQyICogcmF0ZSAqIHNpbUR0KTtcbiAgICAgIC8vIFNsaWdodCBnZW50bGUgcmVnZW5lcmF0aW9uIG9mIGF2YWlsYWJsZSBmbGVzaCByZXNlcnZlIGluIFN0YWdlIDEgc28gNDAtdG9uIHdoYWxlIHN1c3RhaW5zIGRlcGxveW1lbnRcbiAgICAgIGlmICh0aGlzLnN0YWdlID09PSAxICYmIHRoaXMubnV0cmllbnRzLmZsZXNoIDwgNTUpIHtcbiAgICAgICAgdGhpcy5udXRyaWVudHMuZmxlc2ggKz0gMS40ICogc2ltRHQ7XG4gICAgICB9XG4gICAgICB0aGlzLm51dHJpZW50cy5mbGVzaCA9IE1hdGgubWF4KDAsIHRoaXMubnV0cmllbnRzLmZsZXNoIC0gZmxlc2hVc2VkICogMC4zKTtcbiAgICAgIHRoaXMubnV0cmllbnRzLmxpcGlkcyA9IE1hdGgubWluKDE4MCwgdGhpcy5udXRyaWVudHMubGlwaWRzICsgYWN0aXZlRmVlZGVycyAqIDAuNTUgKiByYXRlICogc2ltRHQpO1xuICAgICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCArPSBhY3RpdmVGZWVkZXJzICogMC4wNDggKiByYXRlICogc2ltRHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPc2VkYXgoc2ltRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLm9zZWRheCkge1xuICAgICAgby5waGFzZSArPSBzaW1EdCAqIDIuMTtcbiAgICAgIGlmIChvLmJsb29tR2xvdyA+IDApIHtcbiAgICAgICAgby5ibG9vbUdsb3cgPSBNYXRoLm1heCgwLCBvLmJsb29tR2xvdyAtIHNpbUR0ICogMC42NSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLm9zZWRheC5sZW5ndGggPiAwICYmIHRoaXMuc3RhZ2UgPj0gMiAmJiB0aGlzLnN0YWdlIDw9IDMpIHtcbiAgICAgIGNvbnN0IHN0YWdlRmFjdG9yID0gdGhpcy5zdGFnZSA9PT0gMiA/IDEuMCA6IDAuNTtcbiAgICAgIHRoaXMubnV0cmllbnRzLmxpcGlkcyA9IE1hdGgubWluKDE4MCwgdGhpcy5udXRyaWVudHMubGlwaWRzICsgdGhpcy5vc2VkYXgubGVuZ3RoICogMC42MiAqIHN0YWdlRmFjdG9yICogc2ltRHQpO1xuICAgICAgdGhpcy5jYXJib25TZXF1ZXN0ZXJlZCArPSB0aGlzLm9zZWRheC5sZW5ndGggKiAwLjA0NSAqIHN0YWdlRmFjdG9yICogc2ltRHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNYXRzKHNpbUR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgdG90YWxDb3ZlcmFnZSA9IDA7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWF0cykge1xuICAgICAgbS5waGFzZSArPSBzaW1EdCAqIDEuNjtcbiAgICAgIGlmIChtLnJhZGl1cyA8IG0ubWF4UmFkaXVzKSB7XG4gICAgICAgIG0ucmFkaXVzID0gTWF0aC5taW4obS5tYXhSYWRpdXMsIG0ucmFkaXVzICsgNy41ICogc2ltRHQpO1xuICAgICAgfVxuICAgICAgdG90YWxDb3ZlcmFnZSArPSBtLnJhZGl1cyAvIDExMDtcbiAgICB9XG4gICAgaWYgKHRvdGFsQ292ZXJhZ2UgPiAwICYmIHRoaXMuc3RhZ2UgPj0gMykge1xuICAgICAgY29uc3Qgc3RhZ2VGYWN0b3IgPSB0aGlzLnN0YWdlID09PSAzID8gMS4wIDogMC42NTtcbiAgICAgIHRoaXMubnV0cmllbnRzLnN1bGZpZGVzID0gTWF0aC5taW4oMTgwLCB0aGlzLm51dHJpZW50cy5zdWxmaWRlcyArIHRvdGFsQ292ZXJhZ2UgKiAwLjg1ICogc3RhZ2VGYWN0b3IgKiBzaW1EdCk7XG4gICAgICB0aGlzLmNhcmJvblNlcXVlc3RlcmVkICs9IHRvdGFsQ292ZXJhZ2UgKiAwLjA1MiAqIHN0YWdlRmFjdG9yICogc2ltRHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdWJld29ybXMoc2ltRHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBzeW5lcmd5UG93ZXIgPSAwO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnR1YmV3b3Jtcykge1xuICAgICAgdC5waGFzZSArPSBzaW1EdCAqIDIuNDtcbiAgICAgIC8vIER5bmFtaWNhbGx5IGNoZWNrIGlmIGFuIGV4cGFuZGluZyBtYXQgcmVhY2hlZCB0aGlzIHR1YmV3b3JtXG4gICAgICBpZiAoIXQub25NYXQgJiYgdGhpcy5tYXRzLnNvbWUoKG0pID0+IE1hdGguYWJzKG0ueCAtIHQueCkgPD0gbS5yYWRpdXMgKyAyNSkpIHtcbiAgICAgICAgdC5vbk1hdCA9IHRydWU7XG4gICAgICB9XG4gICAgICBzeW5lcmd5UG93ZXIgKz0gdC5vbk1hdCA/IDEuNDUgOiAwLjc1O1xuICAgIH1cbiAgICBpZiAoc3luZXJneVBvd2VyID4gMCAmJiB0aGlzLnN0YWdlID49IDMpIHtcbiAgICAgIGNvbnN0IGJvb3N0ID0gdGhpcy5jdXJyZW50Qm9vc3RUaW1lciA+IDAgPyAxLjQgOiAxLjA7XG4gICAgICB0aGlzLmNhcmJvblNlcXVlc3RlcmVkICs9IHN5bmVyZ3lQb3dlciAqIDAuMDY4ICogYm9vc3QgKiBzaW1EdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvcmFscyhzaW1EdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29yYWxzKSB7XG4gICAgICBjLnBoYXNlICs9IHNpbUR0ICogMS41O1xuICAgIH1cbiAgICBpZiAodGhpcy5jb3JhbHMubGVuZ3RoID4gMCAmJiB0aGlzLnN0YWdlID09PSA0KSB7XG4gICAgICBjb25zdCBib29zdCA9IHRoaXMuY3VycmVudEJvb3N0VGltZXIgPiAwID8gMS41NSA6IDEuMDtcbiAgICAgIHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQgKz0gdGhpcy5jb3JhbHMubGVuZ3RoICogMC4wOTUgKiBib29zdCAqIHNpbUR0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGVhbHRoKHNpbUR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBHZW50bGUgZWNvbG9naWNhbCBoZWFsdGggYmFsYW5jZSBiYXNlZCBvbiBzdGFnZSBhY3Rpdml0eSB2cyBzaGFyayBkaXNydXB0aW9uXG4gICAgbGV0IHRhcmdldEhlYWx0aCA9IDcyO1xuICAgIGlmICh0aGlzLnN0YWdlID09PSAxKSB7XG4gICAgICB0YXJnZXRIZWFsdGggPSA2OCArIE1hdGgubWluKDI2LCB0aGlzLmhhZ2Zpc2gubGVuZ3RoICogNC41KSArIE1hdGgubWluKDEyLCB0aGlzLnNoYXJrc0RldGVycmVkICogNik7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0YWdlID09PSAyKSB7XG4gICAgICB0YXJnZXRIZWFsdGggPSA2OCArIE1hdGgubWluKDI0LCB0aGlzLm9zZWRheC5sZW5ndGggKiA0KSArIE1hdGgubWluKDEyLCB0aGlzLmJsb29tc1RyaWdnZXJlZCAqIDYpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGFnZSA9PT0gMykge1xuICAgICAgdGFyZ2V0SGVhbHRoID0gNjggKyBNYXRoLm1pbigxOCwgdGhpcy5tYXRzLmxlbmd0aCAqIDMuNSkgKyBNYXRoLm1pbigxOCwgdGhpcy50dWJld29ybXMubGVuZ3RoICogMyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRhcmdldEhlYWx0aCA9IDcwICsgTWF0aC5taW4oMjQsIHRoaXMuY29yYWxzLmxlbmd0aCAqIDMuNSkgKyBNYXRoLm1pbigxMCwgdGhpcy5jdXJyZW50c1RyaWdnZXJlZCAqIDQpO1xuICAgIH1cbiAgICBjb25zdCBhY3RpdmVEaXNydXB0ZWQgPSB0aGlzLmhhZ2Zpc2guZmlsdGVyKChoKSA9PiBoLmRpc3J1cHRlZFRpbWVyID4gMCkubGVuZ3RoO1xuICAgIHRhcmdldEhlYWx0aCA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbigxMDAsIHRhcmdldEhlYWx0aCAtIGFjdGl2ZURpc3J1cHRlZCAqIDQpKTtcbiAgICB0aGlzLmVjb3N5c3RlbUhlYWx0aCArPSAodGFyZ2V0SGVhbHRoIC0gdGhpcy5lY29zeXN0ZW1IZWFsdGgpICogTWF0aC5taW4oMSwgc2ltRHQgKiAwLjkpO1xuICB9XG5cbiAgcHJpdmF0ZSByYXRlU2NvcmUoc2NvcmU6IG51bWJlcik6IFJhdGluZ0xhYmVsIHtcbiAgICBpZiAoc2NvcmUgPj0gNzgpIHJldHVybiAnVGhyaXZpbmcnO1xuICAgIGlmIChzY29yZSA+PSA0OCkgcmV0dXJuICdCYWxhbmNlZCc7XG4gICAgcmV0dXJuICdTcGFyc2UnO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRTdGFnZVJlcG9ydChzdGFnZUlkOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhZ2VSZXBvcnRzLmhhcyhzdGFnZUlkKSkgcmV0dXJuO1xuICAgIGxldCBzY29yZSA9IDUwO1xuICAgIGxldCBkZXRhaWwgPSAnJztcbiAgICBpZiAoc3RhZ2VJZCA9PT0gMSkge1xuICAgICAgc2NvcmUgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoMzUgKyB0aGlzLmhhZ2Zpc2gubGVuZ3RoICogOSArIHRoaXMuc2hhcmtzRGV0ZXJyZWQgKiAxNCAtIE1hdGgubWluKDIwLCB0aGlzLmRpc3J1cHRpb25BY2N1bSAqIDIpKSk7XG4gICAgICBkZXRhaWwgPSBgJHt0aGlzLmhhZ2Zpc2gubGVuZ3RofSBoYWdmaXNoIGRlcGxveWVkIFx1MjAyMiAke3RoaXMuc2hhcmtzRGV0ZXJyZWR9IHNoYXJrcyByZWRpcmVjdGVkYDtcbiAgICB9IGVsc2UgaWYgKHN0YWdlSWQgPT09IDIpIHtcbiAgICAgIHNjb3JlID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKDMwICsgdGhpcy5vc2VkYXgubGVuZ3RoICogMTAgKyB0aGlzLmJsb29tc1RyaWdnZXJlZCAqIDE2KSk7XG4gICAgICBkZXRhaWwgPSBgJHt0aGlzLm9zZWRheC5sZW5ndGh9IE9zZWRheCBjb2xvbmllcyBcdTIwMjIgJHt0aGlzLmJsb29tc1RyaWdnZXJlZH0gYm9uZSBibG9vbXNgO1xuICAgIH0gZWxzZSBpZiAoc3RhZ2VJZCA9PT0gMykge1xuICAgICAgY29uc3QgbWF0U3luZXJneSA9IHRoaXMudHViZXdvcm1zLmZpbHRlcigodCkgPT4gdC5vbk1hdCkubGVuZ3RoO1xuICAgICAgc2NvcmUgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoMjggKyB0aGlzLm1hdHMubGVuZ3RoICogOSArIHRoaXMudHViZXdvcm1zLmxlbmd0aCAqIDcgKyBtYXRTeW5lcmd5ICogNCkpO1xuICAgICAgZGV0YWlsID0gYCR7dGhpcy5tYXRzLmxlbmd0aH0gYmFjdGVyaWFsIG1hdHMgXHUyMDIyICR7dGhpcy50dWJld29ybXMubGVuZ3RofSB0dWJld29ybSBjbHVzdGVyc2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNjb3JlID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKDMwICsgdGhpcy5jb3JhbHMubGVuZ3RoICogOSArIHRoaXMuY3VycmVudHNUcmlnZ2VyZWQgKiAxMCkpO1xuICAgICAgZGV0YWlsID0gYCR7dGhpcy5jb3JhbHMubGVuZ3RofSByZWVmIGNsdXN0ZXJzIFx1MjAyMiAke3RoaXMuY3VycmVudHNUcmlnZ2VyZWR9IGFieXNzYWwgY3VycmVudHNgO1xuICAgIH1cbiAgICB0aGlzLnN0YWdlUmVwb3J0cy5zZXQoc3RhZ2VJZCwge1xuICAgICAgc3RhZ2VJZCxcbiAgICAgIG5hbWU6IFNUQUdFU1tzdGFnZUlkXS5zaG9ydE5hbWUsXG4gICAgICByYXRpbmc6IHRoaXMucmF0ZVNjb3JlKHNjb3JlKSxcbiAgICAgIHNjb3JlOiBNYXRoLm1heCgyMCwgc2NvcmUpLFxuICAgICAgZGV0YWlsLFxuICAgIH0pO1xuICB9XG5cbiAgZ2V0UmVwb3J0cygpOiBTdGFnZVJlcG9ydFtdIHtcbiAgICBjb25zdCBvdXQ6IFN0YWdlUmVwb3J0W10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFsxLCAyLCAzLCA0XSBhcyBTdGFnZUlkW10pIHtcbiAgICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5zdGFnZVJlcG9ydHMuZ2V0KGlkKTtcbiAgICAgIGlmIChleGlzdGluZykge1xuICAgICAgICBvdXQucHVzaChleGlzdGluZyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBvdXQucHVzaCh7XG4gICAgICAgICAgc3RhZ2VJZDogaWQsXG4gICAgICAgICAgbmFtZTogU1RBR0VTW2lkXS5zaG9ydE5hbWUsXG4gICAgICAgICAgcmF0aW5nOiAnQmFsYW5jZWQnLFxuICAgICAgICAgIHNjb3JlOiA2MCxcbiAgICAgICAgICBkZXRhaWw6ICdJbiBwcm9ncmVzcycsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICBjb25zdCB0b3RhbFNjb3JlID0gTWF0aC5yb3VuZCh0aGlzLmNhcmJvblNlcXVlc3RlcmVkICogMTAwICsgdGhpcy5lY29zeXN0ZW1IZWFsdGggKiA1KTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHllYXI6IE51bWJlcih0aGlzLnllYXIudG9GaXhlZCgyKSksXG4gICAgICBzdGFnZTogdGhpcy5zdGFnZSxcbiAgICAgIHNwZWVkOiB0aGlzLnNwZWVkLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHNlbGVjdGVkVG9vbDogdGhpcy5zZWxlY3RlZFRvb2wsXG4gICAgICBjYXJib25TZXF1ZXN0ZXJlZDogTnVtYmVyKHRoaXMuY2FyYm9uU2VxdWVzdGVyZWQudG9GaXhlZCgyKSksXG4gICAgICBlY29zeXN0ZW1IZWFsdGg6IE1hdGgucm91bmQodGhpcy5lY29zeXN0ZW1IZWFsdGgpLFxuICAgICAgc2NvcmU6IHRvdGFsU2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh0aGlzLmVjb3N5c3RlbUhlYWx0aCAvIDIwKSksXG4gICAgICBudXRyaWVudHM6IHtcbiAgICAgICAgZmxlc2g6IE1hdGgucm91bmQodGhpcy5udXRyaWVudHMuZmxlc2gpLFxuICAgICAgICBsaXBpZHM6IE1hdGgucm91bmQodGhpcy5udXRyaWVudHMubGlwaWRzKSxcbiAgICAgICAgc3VsZmlkZXM6IE1hdGgucm91bmQodGhpcy5udXRyaWVudHMuc3VsZmlkZXMpLFxuICAgICAgfSxcbiAgICAgIGNvb2xkb3duczogeyAuLi50aGlzLmNvb2xkb3ducyB9LFxuICAgICAgY291bnRzOiB7XG4gICAgICAgIGhhZ2Zpc2g6IHRoaXMuaGFnZmlzaC5sZW5ndGgsXG4gICAgICAgIHNoYXJrc0FjdGl2ZTogdGhpcy5zaGFya3MuZmlsdGVyKChzKSA9PiAhcy5kZXRlcnJlZCkubGVuZ3RoLFxuICAgICAgICBzaGFya3NEZXRlcnJlZDogdGhpcy5zaGFya3NEZXRlcnJlZCxcbiAgICAgICAgb3NlZGF4OiB0aGlzLm9zZWRheC5sZW5ndGgsXG4gICAgICAgIGJsb29tczogdGhpcy5ibG9vbXNUcmlnZ2VyZWQsXG4gICAgICAgIG1hdHM6IHRoaXMubWF0cy5sZW5ndGgsXG4gICAgICAgIHR1YmV3b3JtczogdGhpcy50dWJld29ybXMubGVuZ3RoLFxuICAgICAgICBjb3JhbHM6IHRoaXMuY29yYWxzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgY2FtZXJhWDogTWF0aC5yb3VuZCh0aGlzLmNhbWVyYVgpLFxuICAgICAgICBzZWxlY3RlZFRvb2w6IHRoaXMuc2VsZWN0ZWRUb29sLFxuICAgICAgfSxcbiAgICAgIHJlcG9ydHM6IHRoaXMuZ2V0UmVwb3J0cygpLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTVEFHRVMsIFRPT0xTLCB5ZWFyVG9UaW1lbGluZVBlcmNlbnQgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgaXNBdWRpb011dGVkLCBwbGF5U2Z4LCB0b2dnbGVBdWRpb011dGUsIHVubG9ja0FuZFN0YXJ0QmdtIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBFY29zeXN0ZW1TaW0gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZVNuYXBzaG90LCBTdGFnZUlkLCBUb29sSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IEVjb3N5c3RlbVNpbTtcbiAgcHJpdmF0ZSB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgcHJpdmF0ZSBib3R0b21IdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWh1ZCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3RhZ2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtYmFubmVyJykhO1xuICBwcml2YXRlIHN0YWdlQmFubmVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtYmFubmVyLXRpdGxlJykhO1xuICBwcml2YXRlIHN0YWdlQmFubmVyRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1iYW5uZXItZGVzYycpITtcblxuICBwcml2YXRlIHllYXJUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3llYXItdGV4dCcpITtcbiAgcHJpdmF0ZSBzdGFnZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtcGlsbCcpITtcbiAgcHJpdmF0ZSB0aW1lbGluZUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZWxpbmUtZmlsbCcpITtcbiAgcHJpdmF0ZSB0aW1lbGluZVBsYXloZWFkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLXBsYXloZWFkJykhO1xuXG4gIHByaXZhdGUgY2FyYm9uVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJib24tdGV4dCcpITtcbiAgcHJpdmF0ZSB2YWxGbGVzaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZmxlc2gnKSE7XG4gIHByaXZhdGUgdmFsTGlwaWRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1saXBpZHMnKSE7XG4gIHByaXZhdGUgdmFsU3VsZmlkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN1bGZpZGVzJykhO1xuICBwcml2YXRlIHZhbEhlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGVhbHRoJykhO1xuXG4gIHByaXZhdGUgYWN0aW9uQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdGlvbi1iYXInKSE7XG4gIHByaXZhdGUgYWN0aW9uSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb24taGludCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tMXgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLTJ4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi00eCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICBdO1xuXG4gIHByaXZhdGUgc3VtbWFyeUdyYWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktZ3JhZGUnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUNhcmJvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWNhcmJvbicpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5U3Vic3RhdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YnN0YXQnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVN0YWdlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YWdlcycpITtcblxuICBwcml2YXRlIHJlbmRlcmVkU3RhZ2VUb29sczogU3RhZ2VJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJhbm5lclRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBFY29zeXN0ZW1TaW0pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMudXBkYXRlSGludENvcHkoKTtcbiAgfVxuXG4gIG1hcmtSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdCZWdpbiBPYnNlcnZhdGlvbic7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhpbnRDb3B5KCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aW9uSGludC50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaFxuICAgICAgPyAnVGFwIHNlYWZsb29yIG9yIGNhcmNhc3MgdG8gZGVwbG95IFx1MjAyMiBEcmFnIGhvcml6b250YWxseSB0byBwYW4nXG4gICAgICA6ICdDbGljayBzZWFmbG9vciBvciBjYXJjYXNzIHRvIGRlcGxveSBcdTIwMjIgRHJhZyBvciBBL0QgdG8gcGFuIFx1MjAyMiBLZXlzIDFcdTIwMTMzIHNlbGVjdCB0b29scyc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoIXRoaXMuc2ltLnBhdXNlZCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNwZWVkQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBwbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICBjb25zdCBzcGVlZCA9IE51bWJlcihidG4uZGF0YXNldC5zcGVlZCkgYXMgMSB8IDIgfCA0O1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZChzcGVlZCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0b2dnbGVBdWRpb011dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgaWYgKCF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoIXRoaXMuc2ltLnBhdXNlZCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRvZ2dsZUF1ZGlvTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQxJyB8fCBlLmNvZGUgPT09ICdEaWdpdDInIHx8IGUuY29kZSA9PT0gJ0RpZ2l0MycpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGUuY29kZS5yZXBsYWNlKCdEaWdpdCcsICcnKSkgLSAxO1xuICAgICAgICBjb25zdCB0b29scyA9IFNUQUdFU1t0aGlzLnNpbS5zdGFnZV0udG9vbHM7XG4gICAgICAgIGlmICh0b29sc1tpZHhdKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVUb29sQ2xpY2sodG9vbHNbaWR4XSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbignc3RhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXJTdGF0ZShzbmFwKSk7XG4gICAgdGhpcy5zaW0ub24oJ3N0YWdlLWNoYW5nZScsIChzdGFnZUlkKSA9PiB0aGlzLnNob3dTdGFnZUJhbm5lcihzdGFnZUlkKSk7XG4gICAgdGhpcy5zaW0ub24oJ3NmeCcsIChrZXkpID0+IHBsYXlTZngoa2V5KSk7XG4gICAgdGhpcy5zaW0ub24oJ2dhbWVvdmVyJywgKHNuYXApID0+IHRoaXMuc2hvd1N1bW1hcnkoc25hcCkpO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgdGhpcy5ib3R0b21IdWQuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyZWRTdGFnZVRvb2xzID0gbnVsbDtcbiAgICB0aGlzLnNpbS5yZXNldEZvclJ1bigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gaXNBdWRpb011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdGFnZUJhbm5lcihzdGFnZUlkOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gU1RBR0VTW3N0YWdlSWRdO1xuICAgIHRoaXMuc3RhZ2VCYW5uZXJUaXRsZS50ZXh0Q29udGVudCA9IGBTdGFnZSAke2RlZi5yb21hbn06ICR7ZGVmLm5hbWV9IChZZWFycyAke2RlZi5zdGFydFllYXJ9XHUyMDEzJHtkZWYuZW5kWWVhcn0pYDtcbiAgICB0aGlzLnN0YWdlQmFubmVyRGVzYy50ZXh0Q29udGVudCA9IGRlZi5iYW5uZXJEZXNjO1xuICAgIHRoaXMuc3RhZ2VCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLmJhbm5lclRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zdGFnZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgNTIwMCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRvb2xDbGljayh0b29sSWQ6IFRvb2xJZCk6IHZvaWQge1xuICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgcGxheVNmeCgndWlfY2xpY2snKTtcbiAgICBjb25zdCBkZWYgPSBUT09MU1t0b29sSWRdO1xuICAgIGlmIChkZWYucGxhY2VtZW50ID09PSAnZ2xvYmFsJykge1xuICAgICAgdGhpcy5zaW0uc2VsZWN0VG9vbCh0b29sSWQpO1xuICAgICAgdGhpcy5zaW0udHJpZ2dlckdsb2JhbFRvb2wodG9vbElkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRvb2xJZCA9PT0gJ2RldGVyJyAmJiB0aGlzLnNpbS5zaGFya3Muc29tZSgocykgPT4gIXMuZGV0ZXJyZWQpKSB7XG4gICAgICB0aGlzLnNpbS5zZWxlY3RUb29sKHRvb2xJZCk7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyR2xvYmFsVG9vbCgnZGV0ZXInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zaW0uc2VsZWN0VG9vbCh0b29sSWQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQWN0aW9uQmFyKHN0YWdlSWQ6IFN0YWdlSWQpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVkU3RhZ2VUb29scyA9IHN0YWdlSWQ7XG4gICAgY29uc3QgdG9vbHMgPSBTVEFHRVNbc3RhZ2VJZF0udG9vbHM7XG4gICAgdGhpcy5hY3Rpb25CYXIuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHRvb2xJZCBvZiB0b29scykge1xuICAgICAgY29uc3QgZGVmID0gVE9PTFNbdG9vbElkXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICd0b29sLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC50b29sID0gdG9vbElkO1xuXG4gICAgICBjb25zdCBjb3N0VGV4dCA9XG4gICAgICAgIGRlZi5jb3N0VHlwZSA9PT0gJ2ZyZWUnXG4gICAgICAgICAgPyAnRnJlZSdcbiAgICAgICAgICA6IGAke2RlZi5jb3N0QW1vdW50fSAke2RlZi5jb3N0VHlwZS5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIGRlZi5jb3N0VHlwZS5zbGljZSgxKX1gO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wtdGl0bGVcIj4ke2RlZi5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWNvc3QgJHtkZWYuY29zdFR5cGUgPT09ICdmcmVlJyA/ICdmcmVlJyA6ICcnfVwiIGRhdGEtY29zdC1iYWRnZT4ke2Nvc3RUZXh0fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b29sLWRlc2NcIj4ke2RlZi5zaG9ydERlc2N9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZVRvb2xDbGljayh0b29sSWQpKTtcbiAgICAgIHRoaXMuYWN0aW9uQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgICB0aGlzLmJvdHRvbUh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVGltZWxpbmUgcmVhZG91dFxuICAgIHRoaXMueWVhclRleHQudGV4dENvbnRlbnQgPSBgWWVhciAke3NuYXAueWVhci50b0ZpeGVkKDEpfSAvIDUwYDtcbiAgICBjb25zdCBkZWYgPSBTVEFHRVNbc25hcC5zdGFnZV07XG4gICAgdGhpcy5zdGFnZVBpbGwudGV4dENvbnRlbnQgPSBkZWYuc2hvcnROYW1lO1xuXG4gICAgY29uc3QgcGN0ID0geWVhclRvVGltZWxpbmVQZXJjZW50KHNuYXAueWVhcik7XG4gICAgdGhpcy50aW1lbGluZUZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgyKX0lYDtcbiAgICB0aGlzLnRpbWVsaW5lUGxheWhlYWQuc3R5bGUubGVmdCA9IGAke3BjdC50b0ZpeGVkKDIpfSVgO1xuXG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCBzZWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgc2VnLSR7aX1gKTtcbiAgICAgIGNvbnN0IGxibCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBsYmwtJHtpfWApO1xuICAgICAgc2VnPy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpID09PSBzbmFwLnN0YWdlKTtcbiAgICAgIHNlZz8uY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIGkgPCBzbmFwLnN0YWdlKTtcbiAgICAgIGxibD8uY2xhc3NMaXN0LnRvZ2dsZSgnY3VycmVudCcsIGkgPT09IHNuYXAuc3RhZ2UpO1xuICAgIH1cblxuICAgIC8vIFNwZWVkICYgcGF1c2Ugc3RhdGVzXG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHNuYXAucGF1c2VkID8gJ1x1MjVCNicgOiAnXHUyM0Y4JztcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAucGF1c2VkKTtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNwZWVkQnV0dG9ucykge1xuICAgICAgY29uc3QgcyA9IE51bWJlcihidG4uZGF0YXNldC5zcGVlZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXNuYXAucGF1c2VkICYmIHNuYXAuc3BlZWQgPT09IHMpO1xuICAgIH1cblxuICAgIC8vIFRlbGVtZXRyeVxuICAgIHRoaXMuY2FyYm9uVGV4dC50ZXh0Q29udGVudCA9IGAke3NuYXAuY2FyYm9uU2VxdWVzdGVyZWQudG9GaXhlZCgxKX0gdGA7XG4gICAgdGhpcy52YWxGbGVzaC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLm51dHJpZW50cy5mbGVzaCk7XG4gICAgdGhpcy52YWxMaXBpZHMudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5udXRyaWVudHMubGlwaWRzKTtcbiAgICB0aGlzLnZhbFN1bGZpZGVzLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAubnV0cmllbnRzLnN1bGZpZGVzKTtcbiAgICB0aGlzLnZhbEhlYWx0aC50ZXh0Q29udGVudCA9IGAke3NuYXAuZWNvc3lzdGVtSGVhbHRofSVgO1xuXG4gICAgLy8gQWN0aW9uIEJhclxuICAgIGlmICh0aGlzLnJlbmRlcmVkU3RhZ2VUb29scyAhPT0gc25hcC5zdGFnZSkge1xuICAgICAgdGhpcy5yZWJ1aWxkQWN0aW9uQmFyKHNuYXAuc3RhZ2UpO1xuICAgIH1cblxuICAgIGNvbnN0IGJ1dHRvbnMgPSB0aGlzLmFjdGlvbkJhci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJyk7XG4gICAgZm9yIChjb25zdCBidG4gb2YgYnV0dG9ucykge1xuICAgICAgY29uc3QgdG9vbElkID0gYnRuLmRhdGFzZXQudG9vbCBhcyBUb29sSWQ7XG4gICAgICBjb25zdCB0b29sRGVmID0gVE9PTFNbdG9vbElkXTtcbiAgICAgIGNvbnN0IGNkID0gc25hcC5jb29sZG93bnNbdG9vbElkXSB8fCAwO1xuICAgICAgY29uc3QgYWZmb3JkYWJsZSA9XG4gICAgICAgIHRvb2xEZWYuY29zdFR5cGUgPT09ICdmcmVlJyB8fCBzbmFwLm51dHJpZW50c1t0b29sRGVmLmNvc3RUeXBlXSA+PSB0b29sRGVmLmNvc3RBbW91bnQ7XG5cbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHNuYXAuc2VsZWN0ZWRUb29sID09PSB0b29sSWQpO1xuICAgICAgYnRuLmRpc2FibGVkID0gY2QgPiAwLjA1IHx8ICFhZmZvcmRhYmxlO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IGJ0bi5xdWVyeVNlbGVjdG9yKCdbZGF0YS1jb3N0LWJhZGdlXScpO1xuICAgICAgaWYgKGJhZGdlKSB7XG4gICAgICAgIGlmIChjZCA+IDAuMDUpIHtcbiAgICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke2NkLnRvRml4ZWQoMSl9c2A7XG4gICAgICAgIH0gZWxzZSBpZiAodG9vbERlZi5jb3N0VHlwZSA9PT0gJ2ZyZWUnKSB7XG4gICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnRnJlZSc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0b29sRGVmLmNvc3RBbW91bnR9ICR7dG9vbERlZi5jb3N0VHlwZS5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIHRvb2xEZWYuY29zdFR5cGUuc2xpY2UoMSl9YDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1N1bW1hcnkoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG5cbiAgICBjb25zdCBhdmdTdGFnZVNjb3JlID1cbiAgICAgIHNuYXAucmVwb3J0cy5yZWR1Y2UoKGFjYywgcikgPT4gYWNjICsgci5zY29yZSwgMCkgLyBNYXRoLm1heCgxLCBzbmFwLnJlcG9ydHMubGVuZ3RoKTtcbiAgICBjb25zdCBncmFkZSA9XG4gICAgICBzbmFwLmNhcmJvblNlcXVlc3RlcmVkID49IDM0ICYmIGF2Z1N0YWdlU2NvcmUgPj0gNzhcbiAgICAgICAgPyAnUydcbiAgICAgICAgOiBzbmFwLmNhcmJvblNlcXVlc3RlcmVkID49IDI0ICYmIGF2Z1N0YWdlU2NvcmUgPj0gNjJcbiAgICAgICAgICA/ICdBJ1xuICAgICAgICAgIDogc25hcC5jYXJib25TZXF1ZXN0ZXJlZCA+PSAxNVxuICAgICAgICAgICAgPyAnQidcbiAgICAgICAgICAgIDogJ0MnO1xuXG4gICAgY29uc3QgdG90YWxPcmdzID1cbiAgICAgIHNuYXAuY291bnRzLmhhZ2Zpc2ggKyBzbmFwLmNvdW50cy5vc2VkYXggKyBzbmFwLmNvdW50cy5tYXRzICsgc25hcC5jb3VudHMudHViZXdvcm1zICsgc25hcC5jb3VudHMuY29yYWxzO1xuXG4gICAgdGhpcy5zdW1tYXJ5R3JhZGUudGV4dENvbnRlbnQgPSBncmFkZTtcbiAgICB0aGlzLnN1bW1hcnlDYXJib24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmNhcmJvblNlcXVlc3RlcmVkLnRvRml4ZWQoMSl9IHRvbnMgQ09cdTIwODJlYDtcbiAgICB0aGlzLnN1bW1hcnlTdWJzdGF0LnRleHRDb250ZW50ID0gYEVjb3N5c3RlbSBIZWFsdGg6ICR7c25hcC5lY29zeXN0ZW1IZWFsdGh9JSBcdTIwMjIgJHt0b3RhbE9yZ3N9IENvbG9uaWVzIEVzdGFibGlzaGVkYDtcblxuICAgIHRoaXMuc3VtbWFyeVN0YWdlcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHIgb2Ygc25hcC5yZXBvcnRzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXN0YWdlLWNhcmQnO1xuICAgICAgY29uc3QgcmF0aW5nQ2xhc3MgPSBgcmF0aW5nLSR7ci5yYXRpbmcudG9Mb3dlckNhc2UoKX1gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YWdlLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3VtbWFyeS1zdGFnZS1uYW1lXCI+JHtyLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicmF0aW5nLWNoaXAgJHtyYXRpbmdDbGFzc31cIj4ke3IucmF0aW5nfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YWdlLWRldGFpbFwiPiR7ci5kZXRhaWx9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5zdW1tYXJ5U3RhZ2VzLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FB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QSxNQUNyQztBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxTQUFTLEdBQWM7QUFDckIsWUFBSSxTQUFTLENBQUM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVyxNQUFjO0FBQ3ZCLFlBQUksV0FBVyxJQUFJO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsY0FBYztBQUNaLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxnQkFBZ0IsUUFBZ0IsUUFBZ0I7QUFDOUMsZUFBTyxJQUFJLGdCQUFnQixRQUFRLE1BQU07QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJsb2FkZWQiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
