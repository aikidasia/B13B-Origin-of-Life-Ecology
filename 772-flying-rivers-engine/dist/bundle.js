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

  // ../tmp/pf-build-phaser-shim-Mw7goG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Mw7goG/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/bgm_biosphere.mp3",
    plant: "assets/audio/sfx_plant.wav",
    rain: "assets/audio/sfx_rain.wav",
    scan: "assets/audio/sfx_scan.wav",
    fire: "assets/audio/sfx_fire_alert.wav",
    tipping: "assets/audio/sfx_tipping_warn.wav",
    dust: "assets/audio/sfx_dust.wav",
    milestone: "assets/audio/sfx_milestone.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.68,
        muteStorageKey: "flying_rivers_mute_v1",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.72,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.05
      });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/hud.ts
  var HudController = class {
    sim;
    audio;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    valRecycling = document.getElementById("val-recycling");
    barRecycling = document.getElementById("bar-recycling");
    valStatus = document.getElementById("val-status");
    valFlux = document.getElementById("val-flux");
    valDeforest = document.getElementById("val-deforest");
    valCarbon = document.getElementById("val-carbon");
    valDust = document.getElementById("val-dust");
    lblSeason = document.getElementById("lbl-season");
    valScore = document.getElementById("val-score");
    valEnergy = document.getElementById("val-energy");
    barEnergy = document.getElementById("bar-energy");
    cdSeeding = document.getElementById("cd-seeding");
    cdSatellite = document.getElementById("cd-satellite");
    metaSatellite = document.getElementById("meta-satellite");
    alertBanner = document.getElementById("alert-banner");
    sectorTooltip = document.getElementById("sector-tooltip");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    goYears = document.getElementById("go-years");
    goScore = document.getElementById("go-score");
    goFires = document.getElementById("go-fires");
    goCorridors = document.getElementById("go-corridors");
    toolButtons = {
      corridor: document.getElementById("tool-corridor"),
      seeding: document.getElementById("tool-seeding"),
      satellite: document.getElementById("tool-satellite")
    };
    alertTimeout;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindControls();
      this.sim.on("stateChanged", (snap) => this.render(snap));
      this.sim.on("alert", (alert) => this.showAlert(alert));
      this.sim.on("sfx", (key) => this.audio.playSfx(key));
      this.render(this.sim.getSnapshot());
    }
    bindControls() {
      const startAction = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.sim.startGame();
      };
      this.btnStart.addEventListener("click", startAction);
      this.btnRestart.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          startAction();
        }
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.togglePause();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u2715" : "\u266A";
        this.btnMute.style.opacity = muted ? "0.6" : "1";
      });
      Object.keys(this.toolButtons).forEach((toolId) => {
        this.toolButtons[toolId].addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.sim.selectTool(toolId);
        });
      });
      const initialMuted = this.audio.isMuted();
      this.btnMute.textContent = initialMuted ? "\u2715" : "\u266A";
      this.btnMute.style.opacity = initialMuted ? "0.6" : "1";
    }
    showAlert(alert) {
      this.alertBanner.textContent = alert.text;
      this.alertBanner.className = `alert-banner visible ${alert.kind}`;
      if (this.alertTimeout) {
        window.clearTimeout(this.alertTimeout);
      }
      this.alertTimeout = window.setTimeout(() => {
        this.alertBanner.classList.remove("visible");
      }, Math.max(1800, alert.duration * 1e3));
    }
    updateHoveredSector(sector) {
      const snap = this.sim.getSnapshot();
      if (!sector || snap.screen !== "playing") {
        this.sectorTooltip.classList.remove("visible");
        return;
      }
      const fireTxt = sector.fire > 5 ? `<span style="color:#ff5a67">FIRESTORM ${Math.round(sector.fire)}%</span>` : snap.satelliteActiveTimer > 0 && sector.droughtRisk >= 42 ? `<span style="color:#ffb84d">DROUGHT RISK ${Math.round(sector.droughtRisk)}%</span>` : `<span style="color:#34e89e">BUFFER ${Math.round(sector.buffer)}%</span>`;
      this.sectorTooltip.innerHTML = `
      <div class="tt-title">${sector.name}</div>
      <div>CANOPY ${Math.round(sector.canopy)}% \xB7 MOISTURE ${Math.round(sector.moisture)}%</div>
      <div>${fireTxt}</div>
    `;
      this.sectorTooltip.classList.add("visible");
    }
    render(snap) {
      const isPlaying = snap.screen === "playing";
      const isTitle = snap.screen === "title";
      const isGameOver = snap.screen === "gameover";
      this.hudTop.classList.toggle("hud-hidden", !isPlaying);
      this.hudBottom.classList.toggle("hud-hidden", !isPlaying);
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.gameoverOverlay.classList.toggle("hidden", !isGameOver);
      if (isGameOver) {
        this.goYears.textContent = `${snap.yearsSustained.toFixed(1)} yrs`;
        this.goScore.textContent = `${snap.score.toLocaleString()}`;
        this.goFires.textContent = `${snap.firesDoused}`;
        this.goCorridors.textContent = `${snap.corridorsPlanted}`;
        this.sectorTooltip.classList.remove("visible");
        return;
      }
      if (!isPlaying) return;
      this.valRecycling.textContent = `${snap.moistureRecyclingPct}%`;
      this.barRecycling.style.width = `${snap.moistureRecyclingPct}%`;
      this.barRecycling.classList.remove("warn", "danger");
      this.valRecycling.classList.remove("cyan", "amber", "crimson");
      if (snap.inTippingDanger) {
        this.barRecycling.classList.add("danger");
        this.valRecycling.classList.add("crimson");
        this.valStatus.textContent = `STALLING (${snap.lives}%)`;
        this.valStatus.style.color = "#ff5a67";
      } else if (snap.moistureRecyclingPct < 60) {
        this.barRecycling.classList.add("warn");
        this.valRecycling.classList.add("amber");
        this.valStatus.textContent = "STRESSED";
        this.valStatus.style.color = "#ffb84d";
      } else {
        this.valRecycling.classList.add("cyan");
        this.valStatus.textContent = "ENGINE STABLE";
        this.valStatus.style.color = "#34e89e";
      }
      this.valFlux.textContent = `${snap.fluxBillionTons.toFixed(1)} Bt/d`;
      this.valDeforest.textContent = `${snap.deforestationPct.toFixed(1)}%`;
      this.valDeforest.classList.remove("emerald", "amber", "crimson");
      this.valDeforest.classList.add(
        snap.deforestationPct > 35 ? "crimson" : snap.deforestationPct > 22 ? "amber" : "emerald"
      );
      this.valCarbon.textContent = `${snap.carbonOutputMt} Mt`;
      this.valCarbon.classList.remove("amber", "crimson");
      if (snap.carbonOutputMt > 380) this.valCarbon.classList.add("crimson");
      else if (snap.carbonOutputMt > 240) this.valCarbon.classList.add("amber");
      if (snap.dust.active) {
        this.valDust.textContent = "ACTIVE +P";
      } else {
        this.valDust.textContent = `IN ${Math.max(1, Math.ceil(snap.dust.nextPulseIn))}s`;
      }
      this.lblSeason.textContent = `${snap.year} \xB7 ${snap.season}`;
      this.valScore.textContent = `${snap.score} PTS`;
      this.btnPause.textContent = snap.paused ? "\u25B6" : "II";
      this.valEnergy.textContent = `${snap.energy}`;
      this.barEnergy.style.width = `${snap.energy / snap.maxEnergy * 100}%`;
      Object.keys(this.toolButtons).forEach((t) => {
        const btn = this.toolButtons[t];
        btn.classList.toggle("active", snap.activeTool === t);
      });
      this.toolButtons.corridor.classList.toggle("disabled", snap.energy < 12);
      this.toolButtons.seeding.classList.toggle("disabled", snap.energy < 22 || snap.seedingCooldown > 0);
      this.toolButtons.satellite.classList.toggle("disabled", snap.energy < 15 || snap.satelliteCooldown > 0);
      const seedPct = snap.seedingMaxCooldown > 0 ? snap.seedingCooldown / snap.seedingMaxCooldown * 100 : 0;
      this.cdSeeding.style.width = `${seedPct}%`;
      const satPct = snap.satelliteMaxCooldown > 0 ? snap.satelliteCooldown / snap.satelliteMaxCooldown * 100 : 0;
      this.cdSatellite.style.width = `${satPct}%`;
      this.metaSatellite.textContent = snap.satelliteActiveTimer > 0 ? `ACTIVE ${snap.satelliteActiveTimer.toFixed(0)}s` : "15E \xB7 Predict risk";
    }
  };

  // src/scenes/BiosphereScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/mapData.ts
  var SECTOR_CONFIGS = [
    // --- Atlantic Gateway / Eastern & NE Amazon (Moisture Entry) ---
    { id: 0, name: "Guyana Shield", zone: "atlantic_gateway", u: 0.46, v: 0.22, inlandDepth: 0.1, initialCanopy: 92 },
    { id: 1, name: "Suriname Coast", zone: "atlantic_gateway", u: 0.52, v: 0.25, inlandDepth: 0.05, initialCanopy: 90 },
    { id: 2, name: "Amapa Delta", zone: "atlantic_gateway", u: 0.57, v: 0.3, inlandDepth: 0, initialCanopy: 88 },
    { id: 3, name: "Marajo Estuary", zone: "atlantic_gateway", u: 0.61, v: 0.38, inlandDepth: 0, initialCanopy: 84 },
    { id: 4, name: "Maranhao Coast", zone: "atlantic_gateway", u: 0.67, v: 0.43, inlandDepth: 0.08, initialCanopy: 72 },
    { id: 5, name: "Lower Para", zone: "atlantic_gateway", u: 0.56, v: 0.41, inlandDepth: 0.15, initialCanopy: 86 },
    // --- Central Amazon Core (Primary Evapotranspiration Engine) ---
    { id: 6, name: "Orinoco Divide", zone: "central_amazon", u: 0.39, v: 0.24, inlandDepth: 0.25, initialCanopy: 90 },
    { id: 7, name: "Upper Rio Negro", zone: "central_amazon", u: 0.34, v: 0.31, inlandDepth: 0.35, initialCanopy: 94 },
    { id: 8, name: "Roraima Canopy", zone: "central_amazon", u: 0.43, v: 0.31, inlandDepth: 0.25, initialCanopy: 92 },
    { id: 9, name: "Trombetas Basin", zone: "central_amazon", u: 0.5, v: 0.35, inlandDepth: 0.2, initialCanopy: 93 },
    { id: 10, name: "Central Solimoes", zone: "central_amazon", u: 0.38, v: 0.4, inlandDepth: 0.4, initialCanopy: 95 },
    { id: 11, name: "Manaus Confluence", zone: "central_amazon", u: 0.46, v: 0.43, inlandDepth: 0.32, initialCanopy: 92 },
    { id: 12, name: "Tapajos Heart", zone: "central_amazon", u: 0.52, v: 0.47, inlandDepth: 0.3, initialCanopy: 86 },
    { id: 13, name: "Xingu North", zone: "central_amazon", u: 0.58, v: 0.49, inlandDepth: 0.28, initialCanopy: 80 },
    { id: 14, name: "Purus Floodplain", zone: "central_amazon", u: 0.35, v: 0.49, inlandDepth: 0.48, initialCanopy: 94 },
    { id: 15, name: "Madeira Corridor", zone: "central_amazon", u: 0.43, v: 0.51, inlandDepth: 0.42, initialCanopy: 88 },
    { id: 16, name: "Jurua Canopy", zone: "central_amazon", u: 0.29, v: 0.44, inlandDepth: 0.55, initialCanopy: 95 },
    // --- Western Amazon & Andean Foothills (Moisture Deflection Wall) ---
    { id: 17, name: "Caqueta Foothills", zone: "andean_foothills", u: 0.29, v: 0.35, inlandDepth: 0.52, initialCanopy: 92 },
    { id: 18, name: "Napo Cloud Forest", zone: "andean_foothills", u: 0.24, v: 0.39, inlandDepth: 0.6, initialCanopy: 93 },
    { id: 19, name: "Ucayali Basin", zone: "andean_foothills", u: 0.26, v: 0.51, inlandDepth: 0.65, initialCanopy: 90 },
    { id: 20, name: "Madre de Dios", zone: "andean_foothills", u: 0.32, v: 0.58, inlandDepth: 0.68, initialCanopy: 88 },
    { id: 21, name: "Beni Yungas", zone: "andean_foothills", u: 0.38, v: 0.65, inlandDepth: 0.72, initialCanopy: 82 },
    // --- Southern Arc of Deforestation (High Firestorm & Clearing Frontline) ---
    { id: 22, name: "Rondonia Frontier", zone: "southern_arc", u: 0.41, v: 0.58, inlandDepth: 0.58, initialCanopy: 66 },
    { id: 23, name: "Juruena Arc", zone: "southern_arc", u: 0.49, v: 0.56, inlandDepth: 0.5, initialCanopy: 68 },
    { id: 24, name: "Upper Xingu Arc", zone: "southern_arc", u: 0.56, v: 0.58, inlandDepth: 0.46, initialCanopy: 64 },
    { id: 25, name: "Tocantins Edge", zone: "southern_arc", u: 0.63, v: 0.53, inlandDepth: 0.35, initialCanopy: 62 },
    { id: 26, name: "Mato Grosso North", zone: "southern_arc", u: 0.47, v: 0.64, inlandDepth: 0.62, initialCanopy: 60 },
    { id: 27, name: "Araguaia Corridor", zone: "southern_arc", u: 0.55, v: 0.66, inlandDepth: 0.56, initialCanopy: 58 },
    { id: 28, name: "Cerrado North", zone: "southern_arc", u: 0.63, v: 0.62, inlandDepth: 0.52, initialCanopy: 56 },
    { id: 29, name: "Caatinga Border", zone: "southern_arc", u: 0.71, v: 0.53, inlandDepth: 0.42, initialCanopy: 50 },
    // --- Inland & Southern Plains (Downstream Flying-River Rain Basin) ---
    { id: 30, name: "Santa Cruz Plains", zone: "inland_plains", u: 0.43, v: 0.73, inlandDepth: 0.8, initialCanopy: 68 },
    { id: 31, name: "Pantanal Wetlands", zone: "inland_plains", u: 0.51, v: 0.74, inlandDepth: 0.78, initialCanopy: 72 },
    { id: 32, name: "Goias Highlands", zone: "inland_plains", u: 0.6, v: 0.72, inlandDepth: 0.72, initialCanopy: 62 },
    { id: 33, name: "Gran Chaco North", zone: "inland_plains", u: 0.47, v: 0.83, inlandDepth: 0.9, initialCanopy: 60 },
    { id: 34, name: "Parana Basin", zone: "inland_plains", u: 0.57, v: 0.82, inlandDepth: 0.88, initialCanopy: 64 },
    { id: 35, name: "Sao Paulo Shield", zone: "inland_plains", u: 0.66, v: 0.77, inlandDepth: 0.84, initialCanopy: 58 }
  ];
  var FLYING_RIVER_PATHS = [
    {
      id: "northern_jet",
      widthFactor: 1,
      feederSectors: [1, 2, 8, 9, 7, 17, 18, 19, 20, 21, 30, 33],
      points: [
        { u: 0.96, v: 0.14 },
        { u: 0.76, v: 0.19 },
        { u: 0.56, v: 0.27 },
        { u: 0.42, v: 0.31 },
        { u: 0.29, v: 0.38 },
        { u: 0.27, v: 0.5 },
        { u: 0.35, v: 0.62 },
        { u: 0.43, v: 0.74 },
        { u: 0.49, v: 0.88 }
      ]
    },
    {
      id: "central_river",
      widthFactor: 1.25,
      feederSectors: [2, 3, 5, 11, 10, 14, 16, 19, 20, 22, 26, 31, 34],
      points: [
        { u: 0.98, v: 0.26 },
        { u: 0.78, v: 0.31 },
        { u: 0.6, v: 0.38 },
        { u: 0.46, v: 0.42 },
        { u: 0.34, v: 0.47 },
        { u: 0.33, v: 0.57 },
        { u: 0.43, v: 0.66 },
        { u: 0.53, v: 0.77 },
        { u: 0.59, v: 0.9 }
      ]
    },
    {
      id: "southern_branch",
      widthFactor: 0.88,
      feederSectors: [3, 4, 5, 12, 13, 15, 23, 24, 27, 32, 35],
      points: [
        { u: 0.96, v: 0.37 },
        { u: 0.76, v: 0.41 },
        { u: 0.6, v: 0.46 },
        { u: 0.49, v: 0.52 },
        { u: 0.45, v: 0.61 },
        { u: 0.55, v: 0.69 },
        { u: 0.64, v: 0.78 },
        { u: 0.69, v: 0.87 }
      ]
    }
  ];
  function buildSectorNeighbors(configs) {
    const map = /* @__PURE__ */ new Map();
    for (const a of configs) {
      const neighbors = [];
      for (const b of configs) {
        if (a.id === b.id) continue;
        const dx = (a.u - b.u) * 2;
        const dy = a.v - b.v;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.205) {
          neighbors.push(b.id);
        }
      }
      map.set(a.id, neighbors);
    }
    return map;
  }

  // src/scenes/BiosphereScene.ts
  var BiosphereScene = class extends import_phaser.default.Scene {
    sim;
    onHoverSector;
    onFirstGesture;
    bgImage;
    sectorGfx;
    riverGfx;
    fxGfx;
    uiGfx;
    zoneLabels = [];
    mapRect = { x: 0, y: 0, w: 1280, h: 720, hexRadius: 34 };
    riverCurves = [];
    animTime = 0;
    hoveredSectorId = null;
    isDraggingCorridor = false;
    lastPaintedSectorId = null;
    ripples = [];
    dustMotes = [];
    resizeHandler;
    sectorFxHandler;
    constructor() {
      super({ key: "BiosphereScene" });
    }
    bindContext(sim, onHoverSector, onFirstGesture) {
      this.sim = sim;
      this.onHoverSector = onHoverSector;
      this.onFirstGesture = onFirstGesture;
    }
    preload() {
      if (!this.textures.exists("south_america_sat")) {
        this.load.image("south_america_sat", "assets/backgrounds/south_america_sat.png");
      }
    }
    create() {
      this.animTime = 0;
      this.hoveredSectorId = null;
      this.isDraggingCorridor = false;
      this.lastPaintedSectorId = null;
      this.ripples = [];
      this.zoneLabels = [];
      this.dustMotes = Array.from({ length: 46 }, (_, i) => ({
        offsetT: i / 46 * 0.42,
        lateral: i * 37 % 100 / 100 - 0.5,
        size: 2.2 + i % 4 * 1.1,
        speed: 0.85 + i % 5 * 0.08
      }));
      this.bgImage = this.add.image(0, 0, "south_america_sat").setOrigin(0, 0).setDepth(0);
      this.sectorGfx = this.add.graphics().setDepth(2);
      this.riverGfx = this.add.graphics().setDepth(4);
      this.fxGfx = this.add.graphics().setDepth(6);
      this.uiGfx = this.add.graphics().setDepth(8);
      const labelDefs = [
        { text: "ATLANTIC TRADE WINDS", u: 0.78, v: 0.16, color: "#7be8ff" },
        { text: "AMAZON BASIN", u: 0.45, v: 0.39, color: "#a8ffd9" },
        { text: "ANDES BARRIER", u: 0.18, v: 0.55, color: "#d0e2f0" },
        { text: "SOUTHERN PLAINS", u: 0.56, v: 0.86, color: "#d8f0c8" }
      ];
      for (const def of labelDefs) {
        const t = this.add.text(0, 0, def.text, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: def.color,
          stroke: "#04121c",
          strokeThickness: 3
        }).setOrigin(0.5).setAlpha(0.76).setDepth(5).setData("u", def.u).setData("v", def.v);
        this.zoneLabels.push(t);
      }
      this.sectorFxHandler = ({ sectorId, kind }) => {
        const s = this.sim.sectors[sectorId];
        if (!s) return;
        if (kind === "plant") {
          this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 0.75, color: 3467422, maxRadius: 1.65 });
        } else if (kind === "rain") {
          this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 1.15, color: 3729663, maxRadius: 2.9 });
        } else if (kind === "fire") {
          this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 1.1, color: 16731482, maxRadius: 2.4 });
        }
      };
      this.sim.on("sectorFx", this.sectorFxHandler);
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.on("pointerdown", (pointer) => {
        this.onFirstGesture?.();
        const snap = this.sim.getSnapshot();
        if (snap.screen !== "playing" || snap.paused) return;
        const sector = this.pickSectorAt(pointer.x, pointer.y);
        if (snap.activeTool === "satellite") {
          this.sim.triggerSatellite();
          return;
        }
        if (sector) {
          this.sim.applyToolAtSector(sector.id);
          if (snap.activeTool === "corridor") {
            this.isDraggingCorridor = true;
            this.lastPaintedSectorId = sector.id;
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        const sector = this.pickSectorAt(pointer.x, pointer.y);
        const nextId = sector ? sector.id : null;
        if (nextId !== this.hoveredSectorId) {
          this.hoveredSectorId = nextId;
          this.onHoverSector?.(sector);
        }
        if (this.isDraggingCorridor && pointer.isDown && sector && sector.id !== this.lastPaintedSectorId) {
          const snap = this.sim.getSnapshot();
          if (snap.screen === "playing" && !snap.paused && snap.activeTool === "corridor") {
            this.sim.applyToolAtSector(sector.id, "corridor");
            this.lastPaintedSectorId = sector.id;
          }
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingCorridor = false;
        this.lastPaintedSectorId = null;
      });
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.sectorFxHandler) {
          this.sim.off("sectorFx", this.sectorFxHandler);
        }
      });
    }
    updateLayout(viewW, viewH) {
      const imgAspect = 2;
      const viewAspect = viewW / Math.max(1, viewH);
      let drawW;
      let drawH;
      if (viewAspect > imgAspect) {
        drawW = viewW;
        drawH = viewW / imgAspect;
      } else {
        drawH = viewH;
        drawW = viewH * imgAspect;
      }
      const offsetX = (viewW - drawW) * 0.5;
      const offsetY = (viewH - drawH) * 0.5;
      this.mapRect = {
        x: offsetX,
        y: offsetY,
        w: drawW,
        h: drawH,
        hexRadius: Math.max(18, Math.min(44, drawH * 0.044))
      };
      if (this.bgImage) {
        this.bgImage.setPosition(offsetX, offsetY).setDisplaySize(drawW, drawH);
      }
      this.riverCurves = FLYING_RIVER_PATHS.map((rp) => {
        const pts = rp.points.map((p) => new import_phaser.default.Math.Vector2(this.toScreenX(p.u), this.toScreenY(p.v)));
        return new import_phaser.default.Curves.Spline(pts);
      });
      for (const lbl of this.zoneLabels) {
        const u = lbl.getData("u");
        const v = lbl.getData("v");
        lbl.setPosition(this.toScreenX(u), this.toScreenY(v));
        lbl.setFontSize(viewW < 860 ? "9px" : "11px");
      }
    }
    toScreenX(u) {
      return this.mapRect.x + u * this.mapRect.w;
    }
    toScreenY(v) {
      return this.mapRect.y + v * this.mapRect.h;
    }
    pickSectorAt(px, py) {
      const r = this.mapRect.hexRadius * 1.12;
      let best = null;
      let bestDist = r;
      for (const s of this.sim.sectors) {
        const sx = this.toScreenX(s.u);
        const sy = this.toScreenY(s.v);
        const d = Math.hypot(px - sx, py - sy);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
      return best;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.animTime += dt;
      this.sim.step(dt);
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].maxAge) {
          this.ripples.splice(i, 1);
        }
      }
      this.renderSectors();
      this.renderFlyingRivers();
      this.renderEffects();
      this.renderCursorOverlay();
    }
    drawHex(gfx, cx, cy, r, fillColor, fillAlpha, strokeColor, strokeAlpha, strokeWidth = 1.5) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI / 3 * i - Math.PI / 6;
        pts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r));
      }
      if (fillAlpha > 0) {
        gfx.fillStyle(fillColor, fillAlpha);
        gfx.fillPoints(pts, true);
      }
      if (strokeAlpha > 0 && strokeWidth > 0) {
        gfx.lineStyle(strokeWidth, strokeColor, strokeAlpha);
        gfx.strokePoints(pts, true, true);
      }
    }
    renderSectors() {
      const g = this.sectorGfx;
      g.clear();
      const snap = this.sim.getSnapshot();
      const r = this.mapRect.hexRadius;
      const satActive = snap.satelliteActiveTimer > 0;
      for (const s of this.sim.sectors) {
        const cx = this.toScreenX(s.u);
        const cy = this.toScreenY(s.v);
        let fillColor = 1483610;
        let fillAlpha = 0.24;
        let strokeColor = 5436084;
        let strokeAlpha = 0.34;
        let strokeW = 1.4;
        if (s.fire > 5) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 11 + s.id);
          fillColor = pulse > 0.5 ? 16729382 : 14231096;
          fillAlpha = 0.42 + s.fire / 100 * 0.28;
          strokeColor = 16757575;
          strokeAlpha = 0.92;
          strokeW = 2.4;
        } else if (s.canopy < 35) {
          fillColor = 13208376;
          fillAlpha = 0.36;
          strokeColor = 15906130;
          strokeAlpha = 0.55;
        } else if (s.canopy < 62) {
          fillColor = 8300606;
          fillAlpha = 0.26;
          strokeColor = 13099118;
          strokeAlpha = 0.4;
        } else {
          fillColor = 1624435;
          fillAlpha = 0.16 + s.canopy / 100 * 0.14;
          strokeColor = 5173416;
          strokeAlpha = 0.32;
        }
        this.drawHex(g, cx, cy, r * 0.92, fillColor, fillAlpha, strokeColor, strokeAlpha, strokeW);
        if (s.buffer > 15) {
          const bufAlpha = Math.min(0.95, 0.35 + s.buffer / 100 * 0.6);
          this.drawHex(g, cx, cy, r * 0.78, 3467422, 0.08, 3467422, bufAlpha, 2.2);
        }
        if (s.phosphorus > 8) {
          const shimmer = 0.2 + 0.18 * Math.sin(this.animTime * 6 + s.id * 1.3);
          this.drawHex(g, cx, cy, r * 0.85, 16108646, shimmer * (s.phosphorus / 100), 16769674, 0.55, 1.5);
        }
        if (s.fire > 5) {
          const fScale = 0.35 + s.fire / 100 * 0.5;
          const flicker = Math.sin(this.animTime * 14 + s.id * 2.1) * 3;
          g.fillStyle(16739115, 0.85);
          g.fillCircle(cx, cy - 2 + flicker * 0.4, r * 0.34 * fScale);
          g.fillStyle(16769126, 0.92);
          g.fillCircle(cx + flicker * 0.3, cy - 4, r * 0.17 * fScale);
        }
        if (satActive && s.fire <= 0 && s.droughtRisk >= 42) {
          const danger = Math.min(1, (s.droughtRisk - 42) / 52);
          const pulse = 0.6 + 0.4 * Math.sin(this.animTime * 7 + s.id);
          const retColor = danger > 0.55 ? 16734823 : 16762967;
          g.lineStyle(2, retColor, 0.75 * pulse);
          g.strokeCircle(cx, cy, r * (0.64 + 0.12 * pulse));
          const tick = r * 0.32;
          g.lineBetween(cx - tick, cy, cx - tick * 0.45, cy);
          g.lineBetween(cx + tick * 0.45, cy, cx + tick, cy);
          g.lineBetween(cx, cy - tick, cx, cy - tick * 0.45);
          g.lineBetween(cx, cy + tick * 0.45, cx, cy + tick);
        }
      }
    }
    renderFlyingRivers() {
      const g = this.riverGfx;
      g.clear();
      const snap = this.sim.getSnapshot();
      const recyclingRatio = Math.max(0.08, snap.moistureRecyclingPct / 100);
      const inDanger = snap.inTippingDanger;
      const maxT = inDanger ? Math.max(0.32, 0.42 + snap.moistureRecyclingPct / snap.tippingThresholdPct * 0.42) : Math.min(1, 0.72 + recyclingRatio * 0.32);
      const baseColor = inDanger ? 16757611 : 3729663;
      const coreColor = inDanger ? 16770232 : 13106175;
      FLYING_RIVER_PATHS.forEach((rp, idx) => {
        const curve = this.riverCurves[idx];
        if (!curve) return;
        let feederAvg = 0;
        for (const sid of rp.feederSectors) {
          const s = this.sim.sectors[sid];
          if (s) feederAvg += (s.canopy * 0.6 + s.moisture * 0.4) / 100;
        }
        feederAvg = feederAvg / Math.max(1, rp.feederSectors.length);
        const strength = Math.max(0.18, Math.min(1.15, feederAvg * 0.75 + recyclingRatio * 0.45));
        const steps = 42;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps * maxT;
          pts.push(curve.getPoint(t));
        }
        const outerW = Math.max(4, this.mapRect.hexRadius * 0.62 * rp.widthFactor * strength);
        g.lineStyle(outerW, baseColor, 0.14 * strength);
        g.beginPath();
        pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
        g.strokePath();
        const midW = outerW * 0.44;
        g.lineStyle(midW, baseColor, 0.34 * strength);
        g.beginPath();
        pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
        g.strokePath();
        const dashCount = 9;
        const speed = 0.16 + strength * 0.14;
        for (let d = 0; d < dashCount; d++) {
          const headT = (this.animTime * speed + d / dashCount + idx * 0.13) % 1 * maxT;
          const tailT = Math.max(0, headT - 0.085);
          if (headT <= 0.02) continue;
          const p0 = curve.getPoint(tailT);
          const p1 = curve.getPoint((tailT + headT) * 0.5);
          const p2 = curve.getPoint(headT);
          const edgeFade = Math.sin(Math.min(1, headT / maxT) * Math.PI);
          g.lineStyle(Math.max(1.8, midW * 0.42), coreColor, 0.78 * edgeFade * strength);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.strokePath();
          g.fillStyle(16777215, 0.85 * edgeFade * strength);
          g.fillCircle(p2.x, p2.y, Math.max(2, midW * 0.25));
        }
        if (maxT > 0.76 && !inDanger) {
          const endPt = curve.getPoint(maxT * 0.95);
          const rainPulse = (this.animTime * 1.4 + idx * 0.37) % 1;
          g.lineStyle(1.6, 8319743, (1 - rainPulse) * 0.45 * strength);
          g.strokeCircle(endPt.x, endPt.y, 10 + rainPulse * this.mapRect.hexRadius * 1.4);
        }
      });
    }
    renderEffects() {
      const g = this.fxGfx;
      g.clear();
      const snap = this.sim.getSnapshot();
      const r = this.mapRect.hexRadius;
      if (snap.dust.active) {
        const prog = snap.dust.progress;
        const headU = 0.98 - prog * 0.62;
        const headV = 0.08 + prog * 0.36;
        for (const m of this.dustMotes) {
          const t = prog * m.speed - m.offsetT;
          if (t < 0 || t > 0.95) continue;
          const u = 1.02 - t * 0.68 + m.lateral * 0.09;
          const v = 0.05 + t * 0.44 + m.lateral * 0.14;
          const alpha = Math.sin(Math.min(1, t / 0.95) * Math.PI) * 0.78;
          const px = this.toScreenX(u);
          const py = this.toScreenY(v);
          g.fillStyle(16108646, alpha);
          g.fillCircle(px, py, m.size);
          g.fillStyle(16773299, alpha * 0.45);
          g.fillCircle(px + 6, py - 3, m.size * 1.8);
        }
        g.fillStyle(16108646, 0.11);
        g.fillCircle(this.toScreenX(headU), this.toScreenY(headV), r * 3.1);
      }
      for (const s of this.sim.sectors) {
        const cx = this.toScreenX(s.u);
        const cy = this.toScreenY(s.v);
        if (s.rainFxTimer > 0) {
          const a = Math.min(1, s.rainFxTimer * 0.65);
          g.fillStyle(3729663, 0.22 * a);
          g.fillCircle(cx, cy, r * 1.15);
          g.lineStyle(1.6, 13106175, 0.78 * a);
          for (let k = 0; k < 6; k++) {
            const dropPhase = (this.animTime * 4.5 + k * 0.19 + s.id) % 1;
            const dx = (k - 2.5) / 2.5 * r * 0.75;
            const dy = -r * 0.6 + dropPhase * r * 1.2;
            g.lineBetween(cx + dx, cy + dy, cx + dx - 3, cy + dy + 9);
          }
        }
        if (s.plantFxTimer > 0) {
          const t = 1 - s.plantFxTimer / 0.85;
          g.lineStyle(2.4, 3467422, (1 - t) * 0.85);
          g.strokeCircle(cx, cy, r * (0.4 + t * 0.95));
        }
      }
      for (const rp of this.ripples) {
        const t = rp.age / rp.maxAge;
        const cx = this.toScreenX(rp.u);
        const cy = this.toScreenY(rp.v);
        g.lineStyle(2.6 * (1 - t), rp.color, (1 - t) * 0.85);
        g.strokeCircle(cx, cy, r * (0.35 + t * rp.maxRadius));
      }
      if (snap.satelliteScanWave < 1) {
        const t = snap.satelliteScanWave;
        const cx = this.toScreenX(0.48);
        const cy = this.toScreenY(0.48);
        const maxR = Math.max(this.mapRect.w, this.mapRect.h) * 0.55;
        g.lineStyle(3, 3729663, (1 - t) * 0.85);
        g.strokeCircle(cx, cy, t * maxR);
        g.lineStyle(1.2, 16108646, (1 - t) * 0.55);
        g.strokeCircle(cx, cy, Math.max(0, t * maxR - 14));
      }
    }
    renderCursorOverlay() {
      const g = this.uiGfx;
      g.clear();
      const snap = this.sim.getSnapshot();
      if (snap.screen !== "playing" || snap.paused || this.hoveredSectorId === null) return;
      const s = this.sim.sectors[this.hoveredSectorId];
      if (!s) return;
      const cx = this.toScreenX(s.u);
      const cy = this.toScreenY(s.v);
      const r = this.mapRect.hexRadius;
      if (snap.activeTool === "corridor") {
        this.drawHex(g, cx, cy, r * 0.98, 3467422, 0.14, 7208894, 0.95, 2.4);
      } else if (snap.activeTool === "seeding") {
        g.lineStyle(2.2, 3729663, 0.85);
        g.strokeCircle(cx, cy, r * 2.15);
        this.drawHex(g, cx, cy, r * 0.98, 3729663, 0.16, 10482687, 0.95, 2.2);
      } else if (snap.activeTool === "satellite") {
        g.lineStyle(1.8, 16108646, 0.8);
        g.strokeCircle(cx, cy, r * 1.15);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var TIPPING_THRESHOLD = 45;
  var CORRIDOR_COST = 12;
  var SEEDING_COST = 22;
  var SATELLITE_COST = 15;
  var SEEDING_CD = 2.4;
  var SATELLITE_CD = 6;
  var SATELLITE_DURATION = 14;
  var SECONDS_PER_YEAR = 18;
  var BiosphereSimulation = class extends eventemitter3_default {
    sectors = [];
    screen = "title";
    paused = false;
    elapsedYears = 0;
    lastMilestoneYear = 0;
    score = 0;
    lives = 100;
    // Tipping stability (0..100)
    energy = 100;
    maxEnergy = 100;
    activeTool = "corridor";
    seedingCooldown = 0;
    satelliteCooldown = 0;
    satelliteActiveTimer = 0;
    satelliteScanWave = 1;
    fluxBillionTons = 19.2;
    peakFluxBillionTons = 19.2;
    moistureRecyclingPct = 82;
    deforestationPct = 14;
    carbonOutputMt = 120;
    firesDoused = 0;
    corridorsPlanted = 0;
    fireSpawnTimer = 5.5;
    tippingWarnCooldown = 0;
    dust = {
      active: false,
      progress: 0,
      nextPulseIn: 16
    };
    // Simple deterministic PRNG for reproducible sim(seconds)
    rngState = 133742;
    constructor() {
      super();
      this.initSectors();
      this.recomputeMetrics(0);
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    initSectors() {
      const neighborMap = buildSectorNeighbors(SECTOR_CONFIGS);
      this.sectors = SECTOR_CONFIGS.map((cfg) => ({
        ...cfg,
        neighbors: neighborMap.get(cfg.id) ?? [],
        canopy: cfg.initialCanopy,
        moisture: Math.min(100, cfg.initialCanopy * 0.92 + (1 - cfg.inlandDepth) * 14),
        buffer: cfg.zone === "central_amazon" ? 12 : 0,
        fire: 0,
        droughtRisk: cfg.zone === "southern_arc" ? 28 + cfg.id % 5 * 6 : 8,
        phosphorus: 0,
        rainFxTimer: 0,
        plantFxTimer: 0
      }));
    }
    startGame() {
      this.rngState = 133742;
      this.initSectors();
      this.screen = "playing";
      this.paused = false;
      this.elapsedYears = 0;
      this.lastMilestoneYear = 0;
      this.score = 0;
      this.lives = 100;
      this.energy = 100;
      this.activeTool = "corridor";
      this.seedingCooldown = 0;
      this.satelliteCooldown = 0;
      this.satelliteActiveTimer = 0;
      this.satelliteScanWave = 1;
      this.firesDoused = 0;
      this.corridorsPlanted = 0;
      this.fireSpawnTimer = 4.5;
      this.tippingWarnCooldown = 0;
      this.peakFluxBillionTons = 19.2;
      this.dust = {
        active: false,
        progress: 0,
        nextPulseIn: 15
      };
      this.recomputeMetrics(0);
      this.emit("alert", {
        text: "MODEL LIVE \xB7 SUSTAIN MOISTURE RECYCLING ABOVE 45%",
        kind: "info",
        duration: 4.5
      });
      this.emit("stateChanged", this.getSnapshot());
    }
    setPaused(p) {
      if (this.screen !== "playing") return;
      this.paused = p;
      this.emit("stateChanged", this.getSnapshot());
    }
    togglePause() {
      if (this.screen !== "playing") return false;
      this.paused = !this.paused;
      this.emit("sfx", "click");
      this.emit("stateChanged", this.getSnapshot());
      return this.paused;
    }
    selectTool(tool) {
      if (tool === "satellite" && this.screen === "playing" && !this.paused) {
        this.activeTool = tool;
        if (this.satelliteCooldown <= 0 && this.energy >= SATELLITE_COST) {
          this.triggerSatellite();
        } else {
          this.emit("sfx", "click");
          this.emit("stateChanged", this.getSnapshot());
        }
        return;
      }
      this.activeTool = tool;
      this.emit("sfx", "click");
      this.emit("stateChanged", this.getSnapshot());
    }
    triggerSatellite() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.satelliteCooldown > 0 || this.energy < SATELLITE_COST) return false;
      this.energy = Math.max(0, this.energy - SATELLITE_COST);
      this.satelliteCooldown = SATELLITE_CD;
      this.satelliteActiveTimer = SATELLITE_DURATION;
      this.satelliteScanWave = 0;
      const hotspots = this.sectors.filter((s) => s.fire <= 0 && s.droughtRisk >= 45).length;
      this.emit("sfx", "scan");
      this.emit("alert", {
        text: hotspots > 0 ? `ORBITAL SCAN: ${hotspots} DROUGHT HOTSPOT${hotspots > 1 ? "S" : ""} DETECTED (+35% TOOL BOOST)` : "ORBITAL SCAN ACTIVE \xB7 TELEMETRY LOCKED (+35% TOOL BOOST)",
        kind: "info",
        duration: 4
      });
      this.emit("stateChanged", this.getSnapshot());
      return true;
    }
    applyToolAtSector(sectorId, explicitTool) {
      if (this.screen !== "playing" || this.paused) return false;
      const tool = explicitTool ?? this.activeTool;
      const sector = this.sectors[sectorId];
      if (!sector) return false;
      const scanBoost = this.satelliteActiveTimer > 0 && sector.droughtRisk >= 42 ? 1.35 : 1;
      if (tool === "satellite") {
        return this.triggerSatellite();
      }
      if (tool === "corridor") {
        if (sector.canopy >= 96 && sector.buffer >= 88 && sector.fire <= 0) return false;
        if (this.energy < CORRIDOR_COST) return false;
        this.energy = Math.max(0, this.energy - CORRIDOR_COST);
        sector.buffer = Math.min(100, sector.buffer + 56 * scanBoost);
        sector.canopy = Math.min(100, sector.canopy + 26 * scanBoost);
        sector.moisture = Math.min(100, sector.moisture + 14 * scanBoost);
        sector.droughtRisk = Math.max(0, sector.droughtRisk - 28 * scanBoost);
        if (sector.fire > 0) {
          sector.fire = Math.max(0, sector.fire - 24);
        }
        sector.plantFxTimer = 0.85;
        this.corridorsPlanted += 1;
        this.score += Math.round(25 * scanBoost);
        this.emit("sfx", "plant");
        this.emit("sectorFx", { sectorId: sector.id, kind: "plant" });
        this.emit("stateChanged", this.getSnapshot());
        return true;
      }
      if (tool === "seeding") {
        if (this.seedingCooldown > 0 || this.energy < SEEDING_COST) return false;
        this.energy = Math.max(0, this.energy - SEEDING_COST);
        this.seedingCooldown = SEEDING_CD;
        let dousedAny = false;
        const targets = [sector, ...sector.neighbors.map((id) => this.sectors[id]).filter(Boolean)];
        targets.forEach((s, idx) => {
          const power = idx === 0 ? 1 : 0.68;
          const hadFire = s.fire > 5;
          s.fire = Math.max(0, s.fire - 95 * power * scanBoost);
          if (hadFire && s.fire <= 5) {
            s.fire = 0;
            this.firesDoused += 1;
            this.score += Math.round(90 * scanBoost);
            dousedAny = true;
          }
          s.moisture = Math.min(100, s.moisture + 46 * power * scanBoost);
          s.droughtRisk = Math.max(0, s.droughtRisk - 55 * power * scanBoost);
          s.canopy = Math.min(100, s.canopy + 8 * power);
          s.rainFxTimer = idx === 0 ? 2.6 : 1.9;
        });
        this.emit("sfx", "rain");
        this.emit("sectorFx", { sectorId: sector.id, kind: "rain" });
        if (dousedAny) {
          this.emit("alert", {
            text: `CLOUD-SEEDING RAINSTORM DOUSED FIRESTORM IN ${sector.name.toUpperCase()}`,
            kind: "info",
            duration: 3.2
          });
        }
        this.emit("stateChanged", this.getSnapshot());
        return true;
      }
      return false;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      if (clampedDt <= 0) return;
      if (this.screen === "title") {
        this.dust.nextPulseIn -= clampedDt;
        if (this.dust.nextPulseIn <= 0 && !this.dust.active) {
          this.dust.active = true;
          this.dust.progress = 0;
        }
        if (this.dust.active) {
          this.dust.progress += clampedDt * 0.11;
          if (this.dust.progress >= 1) {
            this.dust.active = false;
            this.dust.progress = 0;
            this.dust.nextPulseIn = 14;
          }
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      this.seedingCooldown = Math.max(0, this.seedingCooldown - clampedDt);
      this.satelliteCooldown = Math.max(0, this.satelliteCooldown - clampedDt);
      this.satelliteActiveTimer = Math.max(0, this.satelliteActiveTimer - clampedDt);
      if (this.satelliteScanWave < 1) {
        this.satelliteScanWave = Math.min(1, this.satelliteScanWave + clampedDt * 0.62);
      }
      this.tippingWarnCooldown = Math.max(0, this.tippingWarnCooldown - clampedDt);
      this.elapsedYears += clampedDt / SECONDS_PER_YEAR;
      const monthFrac = this.elapsedYears % 1 * 12;
      const isDrySeason = monthFrac >= 5 && monthFrac < 10;
      const difficulty = 1 + Math.min(2.2, this.elapsedYears * 0.085);
      const milestoneStep = Math.floor(this.elapsedYears / 5) * 5;
      if (milestoneStep >= 5 && milestoneStep > this.lastMilestoneYear) {
        this.lastMilestoneYear = milestoneStep;
        const isDecade = milestoneStep % 10 === 0;
        this.score += isDecade ? 600 : 300;
        this.energy = Math.min(this.maxEnergy, this.energy + 30);
        this.emit("sfx", "milestone");
        this.emit("alert", {
          text: isDecade ? `DECADE MILESTONE (${2025 + milestoneStep}) \xB7 FLYING RIVERS SUSTAINED (+600 PTS)` : `${milestoneStep}-YEAR MILESTONE \xB7 CANOPY ENGINE INTACT (+300 PTS)`,
          kind: "milestone",
          duration: 4.5
        });
      }
      if (!this.dust.active) {
        this.dust.nextPulseIn -= clampedDt;
        if (this.dust.nextPulseIn <= 0) {
          this.dust.active = true;
          this.dust.progress = 0;
          this.emit("sfx", "dust");
          this.emit("alert", {
            text: "SAHARAN DUST PLUME ARRIVING \xB7 PHOSPHORUS FERTILIZATION BOOST",
            kind: "dust",
            duration: 4.5
          });
        }
      } else {
        this.dust.progress += clampedDt * 0.115;
        const frontU = 0.92 - this.dust.progress * 0.72;
        for (const s of this.sectors) {
          if (Math.abs(s.u - frontU) < 0.14 && s.fire <= 15) {
            s.phosphorus = Math.min(100, s.phosphorus + clampedDt * 68);
          }
        }
        if (this.dust.progress >= 1) {
          this.dust.active = false;
          this.dust.progress = 0;
          this.dust.nextPulseIn = 22 + this.rand() * 5;
        }
      }
      const regenRate = 6.2 + this.moistureRecyclingPct / 100 * 4 + (this.dust.active ? 2.5 : 0);
      this.energy = Math.min(this.maxEnergy, this.energy + regenRate * clampedDt);
      let activeFires = 0;
      for (const s of this.sectors) {
        if (s.rainFxTimer > 0) s.rainFxTimer = Math.max(0, s.rainFxTimer - clampedDt);
        if (s.plantFxTimer > 0) s.plantFxTimer = Math.max(0, s.plantFxTimer - clampedDt);
        if (s.phosphorus > 0) s.phosphorus = Math.max(0, s.phosphorus - clampedDt * 6.5);
        const atlanticSupply = Math.max(0, 1 - s.inlandDepth * 1.15) * 95;
        let neighborMoisture = 0;
        let neighborCount = 0;
        for (const nid of s.neighbors) {
          const nb = this.sectors[nid];
          if (!nb) continue;
          const upstreamWeight = nb.u > s.u - 0.02 ? 1.35 : 0.7;
          neighborMoisture += nb.moisture * (0.45 + 0.55 * (nb.canopy / 100)) * upstreamWeight;
          neighborCount += upstreamWeight;
        }
        const avgNeighborMoisture = neighborCount > 0 ? neighborMoisture / neighborCount : 65;
        const evapBoost = s.canopy / 100 * 26 + s.buffer / 100 * 10 + s.phosphorus / 100 * 16;
        const dryPenalty = isDrySeason ? 12 * difficulty : 0;
        const firePenalty = s.fire / 100 * 45;
        const targetMoisture = Math.max(
          5,
          Math.min(100, Math.max(atlanticSupply, avgNeighborMoisture) * 0.76 + evapBoost - dryPenalty - firePenalty)
        );
        s.moisture += (targetMoisture - s.moisture) * Math.min(1, clampedDt * 0.9);
        const zonePressure = s.zone === "southern_arc" ? 1.65 : s.zone === "inland_plains" ? 0.95 : s.zone === "atlantic_gateway" ? 0.65 : 0.42;
        const bufferShield = 1 - s.buffer / 100 * 0.82;
        const clearingDrain = zonePressure * difficulty * bufferShield * (isDrySeason ? 1.25 : 0.78);
        const recovery = s.fire <= 0 ? (s.moisture > 58 ? (s.moisture - 58) * 0.045 : 0) + s.phosphorus / 100 * 3.8 : 0;
        const droughtDecay = s.moisture < 38 ? (38 - s.moisture) * 0.085 : 0;
        s.canopy = Math.max(0, Math.min(100, s.canopy + (recovery - clearingDrain - droughtDecay) * clampedDt));
        if (s.buffer > 0) {
          s.buffer = Math.max(0, s.buffer - (0.65 + (s.fire > 0 ? 4.5 : 0)) * clampedDt);
        }
        if (s.fire <= 0) {
          const riskGain = Math.max(0, 58 - s.moisture) * 0.22 * (isDrySeason ? 1.55 : 0.7) * difficulty * bufferShield + (s.zone === "southern_arc" ? 2.4 * difficulty * bufferShield : 0.5);
          const riskCool = s.moisture > 66 ? (s.moisture - 66) * 0.35 : 0;
          s.droughtRisk = Math.max(0, Math.min(100, s.droughtRisk + (riskGain - riskCool) * clampedDt));
        } else {
          activeFires += 1;
          s.canopy = Math.max(0, s.canopy - (6.8 + s.fire * 0.05) * clampedDt);
          s.moisture = Math.max(0, s.moisture - 8.5 * clampedDt);
          for (const nid of s.neighbors) {
            const nb = this.sectors[nid];
            if (!nb || nb.fire > 0) continue;
            const resist = 1 - nb.buffer / 100 * 0.88;
            if (nb.moisture < 68 && resist > 0.2) {
              nb.droughtRisk = Math.min(100, nb.droughtRisk + 7.5 * resist * (s.fire / 100) * clampedDt);
            }
          }
          const extinguishRate = s.canopy < 6 ? 12 : s.moisture > 72 ? 8 : 0.8;
          s.fire = Math.max(0, s.fire - extinguishRate * clampedDt);
        }
      }
      this.fireSpawnTimer -= clampedDt * (isDrySeason ? 1.35 : 0.85) * Math.min(1.8, difficulty);
      const maxConcurrentFires = Math.min(5, 2 + Math.floor(this.elapsedYears / 6));
      if (this.fireSpawnTimer <= 0 && activeFires < maxConcurrentFires) {
        const candidates = this.sectors.filter((s) => s.fire <= 0 && s.canopy > 14 && s.droughtRisk >= 48).sort((a, b) => b.droughtRisk - a.droughtRisk);
        if (candidates.length > 0) {
          const target = candidates[0];
          target.fire = 78 + this.rand() * 22;
          target.droughtRisk = 0;
          this.fireSpawnTimer = Math.max(4.5, 9.2 - this.elapsedYears * 0.25);
          this.emit("sfx", "fire");
          this.emit("sectorFx", { sectorId: target.id, kind: "fire" });
          this.emit("alert", {
            text: `MEGA FIRESTORM IGNITED IN ${target.name.toUpperCase()} \xB7 DEPLOY CLOUD-SEEDING!`,
            kind: "fire",
            duration: 4
          });
        } else {
          const frontier = this.sectors.filter((s) => s.fire <= 0 && s.zone === "southern_arc");
          if (frontier.length > 0) {
            const pick = frontier[Math.floor(this.rand() * frontier.length)];
            pick.droughtRisk = Math.min(95, pick.droughtRisk + 24);
          }
          this.fireSpawnTimer = 3.2;
        }
      }
      this.recomputeMetrics(clampedDt);
      if (this.moistureRecyclingPct >= TIPPING_THRESHOLD) {
        this.score += clampedDt * (6 + (this.moistureRecyclingPct - TIPPING_THRESHOLD) * 0.32);
        this.lives = Math.min(100, this.lives + clampedDt * 4.5);
      } else {
        const deficit = TIPPING_THRESHOLD - this.moistureRecyclingPct;
        this.lives = Math.max(0, this.lives - (5.5 + deficit * 0.45) * clampedDt);
        if (this.tippingWarnCooldown <= 0) {
          this.tippingWarnCooldown = 3.5;
          this.emit("sfx", "tipping");
          this.emit("alert", {
            text: "WARNING: BELOW 45% TIPPING THRESHOLD \xB7 FLYING RIVERS STALLING!",
            kind: "fire",
            duration: 3.2
          });
        }
        if (this.lives <= 0) {
          this.screen = "gameover";
          this.emit("sfx", "tipping");
          this.emit("stateChanged", this.getSnapshot());
          return;
        }
      }
      this.emit("stateChanged", this.getSnapshot());
    }
    recomputeMetrics(_dt) {
      let totalCanopy = 0;
      let totalMoisture = 0;
      let totalFire = 0;
      let totalPhosphorus = 0;
      let totalBuffer = 0;
      for (const s of this.sectors) {
        totalCanopy += s.canopy;
        totalMoisture += s.moisture;
        totalFire += s.fire;
        totalPhosphorus += s.phosphorus;
        totalBuffer += s.buffer;
      }
      const n = this.sectors.length || 1;
      const avgCanopy = totalCanopy / n;
      const avgMoisture = totalMoisture / n;
      const avgPhosphorus = totalPhosphorus / n;
      const avgBuffer = totalBuffer / n;
      const rawRecycling = avgCanopy * 0.52 + avgMoisture * 0.42 + avgBuffer * 0.08 + avgPhosphorus * 0.08 - totalFire / n * 0.45;
      this.moistureRecyclingPct = Math.max(0, Math.min(100, rawRecycling));
      this.fluxBillionTons = Math.max(
        0,
        this.moistureRecyclingPct / 100 * 23.2 + avgPhosphorus / 100 * 2.4
      );
      if (this.fluxBillionTons > this.peakFluxBillionTons) {
        this.peakFluxBillionTons = this.fluxBillionTons;
      }
      this.deforestationPct = Math.max(0, Math.min(100, 100 - avgCanopy));
      this.carbonOutputMt = Math.round(
        65 + this.deforestationPct * 4.2 + totalFire * 1.9
      );
    }
    getSnapshot() {
      const monthIndex = Math.floor(this.elapsedYears % 1 * 12);
      const season = monthIndex >= 5 && monthIndex < 10 ? "DRY" : "WET";
      const firestormCount = this.sectors.reduce((acc, s) => acc + (s.fire > 5 ? 1 : 0), 0);
      return {
        screen: this.screen,
        paused: this.paused,
        score: Math.floor(this.score),
        lives: Math.round(this.lives),
        year: 2025 + Math.floor(this.elapsedYears),
        yearsSustained: Number(this.elapsedYears.toFixed(1)),
        monthIndex,
        season,
        fluxBillionTons: Number(this.fluxBillionTons.toFixed(1)),
        peakFluxBillionTons: Number(this.peakFluxBillionTons.toFixed(1)),
        moistureRecyclingPct: Math.round(this.moistureRecyclingPct),
        tippingThresholdPct: TIPPING_THRESHOLD,
        deforestationPct: Number(this.deforestationPct.toFixed(1)),
        carbonOutputMt: this.carbonOutputMt,
        energy: Math.floor(this.energy),
        maxEnergy: this.maxEnergy,
        activeTool: this.activeTool,
        seedingCooldown: Number(this.seedingCooldown.toFixed(2)),
        seedingMaxCooldown: SEEDING_CD,
        satelliteCooldown: Number(this.satelliteCooldown.toFixed(2)),
        satelliteMaxCooldown: SATELLITE_CD,
        satelliteActiveTimer: Number(this.satelliteActiveTimer.toFixed(1)),
        satelliteScanWave: this.satelliteScanWave,
        firestormCount,
        firesDoused: this.firesDoused,
        corridorsPlanted: this.corridorsPlanted,
        dust: { ...this.dust },
        inTippingDanger: this.moistureRecyclingPct < TIPPING_THRESHOLD,
        player: {
          tool: this.activeTool,
          energy: Math.floor(this.energy)
        }
      };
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
    const audio = new GameAudio();
    void audio.preload();
    const sim = new BiosphereSimulation();
    const hud = new HudController(sim, audio);
    const scene = new BiosphereScene();
    scene.bindContext(
      sim,
      (sector) => hud.updateHoveredSector(sector),
      () => audio.unlockAndStartBgm()
    );
    const container = document.getElementById("game-container");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#06141e",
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
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (e.key === "1") {
        audio.unlockAndStartBgm();
        sim.selectTool("corridor");
      } else if (e.key === "2") {
        audio.unlockAndStartBgm();
        sim.selectTool("seeding");
      } else if (e.key === "3") {
        audio.unlockAndStartBgm();
        sim.selectTool("satellite");
      } else if (e.key === "p" || e.key === "P") {
        sim.togglePause();
      } else if (e.key === "m" || e.key === "M") {
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        const btnMute = document.getElementById("btn-mute");
        if (btnMute) {
          btnMute.textContent = muted ? "\u2715" : "\u266A";
          btnMute.style.opacity = muted ? "0.6" : "1";
        }
      } else if ((e.key === "Enter" || e.key === " ") && snap.screen !== "playing") {
        e.preventDefault();
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        sim.startGame();
      }
    });
    let lastGamepadButtons = [];
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed && !lastGamepadButtons[idx]);
        if (pressed(0) || pressed(9)) {
          const snap = sim.getSnapshot();
          if (snap.screen !== "playing") {
            audio.unlockAndStartBgm();
            sim.startGame();
          }
        }
        if (pressed(2)) sim.selectTool("corridor");
        if (pressed(1)) sim.selectTool("seeding");
        if (pressed(3)) sim.selectTool("satellite");
        lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
      }
      requestAnimationFrame(pollGamepad);
    };
    requestAnimationFrame(pollGamepad);
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      startGame() {
        sim.startGame();
      },
      restart() {
        sim.startGame();
      },
      selectTool(tool) {
        sim.selectTool(tool);
      },
      triggerSatellite() {
        return sim.triggerSatellite();
      },
      applyToolAtSector(sectorId, tool) {
        return sim.applyToolAtSector(sectorId, tool);
      },
      getSectors() {
        return sim.sectors;
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU13N2dvRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9odWQudHMiLCAiLi4vc3JjL3NjZW5lcy9CaW9zcGhlcmVTY2VuZS50cyIsICIuLi9zcmMvbWFwRGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBCaW9zcGhlcmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jpb3NwaGVyZVNjZW5lJztcbmltcG9ydCB7IEJpb3NwaGVyZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIGNyZWF0aW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBCaW9zcGhlcmVTaW11bGF0aW9uKCk7XG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuICBjb25zdCBzY2VuZSA9IG5ldyBCaW9zcGhlcmVTY2VuZSgpO1xuICBzY2VuZS5iaW5kQ29udGV4dChcbiAgICBzaW0sXG4gICAgKHNlY3RvcikgPT4gaHVkLnVwZGF0ZUhvdmVyZWRTZWN0b3Ioc2VjdG9yKSxcbiAgICAoKSA9PiBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpXG4gICk7XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykhO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjE0MWUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzOiAxLzIvMyB0b29scywgUCBwYXVzZSwgTSBtdXRlLCBFbnRlci9TcGFjZSB0byBzdGFydC9yZXN0YXJ0XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc2VsZWN0VG9vbCgnY29ycmlkb3InKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc2VsZWN0VG9vbCgnc2VlZGluZycpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJykge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zZWxlY3RUb29sKCdzYXRlbGxpdGUnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncCcgfHwgZS5rZXkgPT09ICdQJykge1xuICAgICAgc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGNvbnN0IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKTtcbiAgICAgIGlmIChidG5NdXRlKSB7XG4gICAgICAgIGJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2QSc7XG4gICAgICAgIGJ0bk11dGUuc3R5bGUub3BhY2l0eSA9IG11dGVkID8gJzAuNicgOiAnMSc7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBCYXNpYyBoYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgZm9yIHRvb2wgc3dpdGNoaW5nIC8gc3RhcnRcbiAgbGV0IGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG4gIGNvbnN0IHBvbGxHYW1lcGFkID0gKCkgPT4ge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkICYmICFsYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICBpZiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgICAgaWYgKHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHByZXNzZWQoMikpIHNpbS5zZWxlY3RUb29sKCdjb3JyaWRvcicpO1xuICAgICAgaWYgKHByZXNzZWQoMSkpIHNpbS5zZWxlY3RUb29sKCdzZWVkaW5nJyk7XG4gICAgICBpZiAocHJlc3NlZCgzKSkgc2ltLnNlbGVjdFRvb2woJ3NhdGVsbGl0ZScpO1xuICAgICAgbGFzdEdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIucHJlc3NlZCkpO1xuICAgIH1cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbEdhbWVwYWQpO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbEdhbWVwYWQpO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNpbS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCkge1xuICAgICAgc2ltLnNlbGVjdFRvb2wodG9vbCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyU2F0ZWxsaXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS50cmlnZ2VyU2F0ZWxsaXRlKCk7XG4gICAgfSxcbiAgICBhcHBseVRvb2xBdFNlY3RvcihzZWN0b3JJZDogbnVtYmVyLCB0b29sPzogVG9vbElkKSB7XG4gICAgICByZXR1cm4gc2ltLmFwcGx5VG9vbEF0U2VjdG9yKHNlY3RvcklkLCB0b29sKTtcbiAgICB9LFxuICAgIGdldFNlY3RvcnMoKSB7XG4gICAgICByZXR1cm4gc2ltLnNlY3RvcnM7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1MgPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmlvc3BoZXJlLm1wMycsXG4gIHBsYW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFudC53YXYnLFxuICByYWluOiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWluLndhdicsXG4gIHNjYW46ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW4ud2F2JyxcbiAgZmlyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmlyZV9hbGVydC53YXYnLFxuICB0aXBwaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF90aXBwaW5nX3dhcm4ud2F2JyxcbiAgZHVzdDogJ2Fzc2V0cy9hdWRpby9zZnhfZHVzdC53YXYnLFxuICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vc2Z4X21pbGVzdG9uZS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9IEV4Y2x1ZGU8a2V5b2YgdHlwZW9mIFRSQUNLUywgJ2JnbSc+O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjgsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2ZseWluZ19yaXZlcnNfbXV0ZV92MScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gcHJlbG9hZCBlcnJvcnMgb24gaGVhZGxlc3MvcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43MixcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQmlvc3BoZXJlU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBTZWN0b3JTdGF0ZSwgU2ltRXZlbnRBbGVydCwgU2ltU25hcHNob3QsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBCaW9zcGhlcmVTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcblxuICBwcml2YXRlIHZhbFJlY3ljbGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmVjeWNsaW5nJykhO1xuICBwcml2YXRlIGJhclJlY3ljbGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItcmVjeWNsaW5nJykhO1xuICBwcml2YXRlIHZhbFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtc3RhdHVzJykhO1xuICBwcml2YXRlIHZhbEZsdXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZsdXgnKSE7XG4gIHByaXZhdGUgdmFsRGVmb3Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRlZm9yZXN0JykhO1xuICBwcml2YXRlIHZhbENhcmJvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtY2FyYm9uJykhO1xuICBwcml2YXRlIHZhbER1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWR1c3QnKSE7XG4gIHByaXZhdGUgbGJsU2Vhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1zZWFzb24nKSE7XG4gIHByaXZhdGUgdmFsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgdmFsRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lbmVyZ3knKSE7XG4gIHByaXZhdGUgYmFyRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1lbmVyZ3knKSE7XG4gIHByaXZhdGUgY2RTZWVkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NkLXNlZWRpbmcnKSE7XG4gIHByaXZhdGUgY2RTYXRlbGxpdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2Qtc2F0ZWxsaXRlJykhO1xuICBwcml2YXRlIG1ldGFTYXRlbGxpdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0YS1zYXRlbGxpdGUnKSE7XG5cbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gIHByaXZhdGUgc2VjdG9yVG9vbHRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3ItdG9vbHRpcCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhO1xuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgZ29ZZWFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby15ZWFycycpITtcbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIGdvRmlyZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tZmlyZXMnKSE7XG4gIHByaXZhdGUgZ29Db3JyaWRvcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tY29ycmlkb3JzJykhO1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IFJlY29yZDxUb29sSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICBjb3JyaWRvcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtY29ycmlkb3InKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBzZWVkaW5nOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zZWVkaW5nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgc2F0ZWxsaXRlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zYXRlbGxpdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgfTtcblxuICBwcml2YXRlIGFsZXJ0VGltZW91dD86IG51bWJlcjtcblxuICBjb25zdHJ1Y3RvcihzaW06IEJpb3NwaGVyZVNpbXVsYXRpb24sIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMuc2ltLm9uKCdhbGVydCcsIChhbGVydCkgPT4gdGhpcy5zaG93QWxlcnQoYWxlcnQpKTtcbiAgICB0aGlzLnNpbS5vbignc2Z4JywgKGtleSkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KGtleSkpO1xuXG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0QWN0aW9uKTtcblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGhlIHRpdGxlIGJhY2tkcm9wIHRvIHN0YXJ0IHNlYW1sZXNzbHkgb24gbW9iaWxlXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICBzdGFydEFjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVBhdXNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNzE1JyA6ICdcdTI2NkEnO1xuICAgICAgdGhpcy5idG5NdXRlLnN0eWxlLm9wYWNpdHkgPSBtdXRlZCA/ICcwLjYnIDogJzEnO1xuICAgIH0pO1xuXG4gICAgKE9iamVjdC5rZXlzKHRoaXMudG9vbEJ1dHRvbnMpIGFzIFRvb2xJZFtdKS5mb3JFYWNoKCh0b29sSWQpID0+IHtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnNbdG9vbElkXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RUb29sKHRvb2xJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBpbml0aWFsIG11dGUgZ2x5cGhcbiAgICBjb25zdCBpbml0aWFsTXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBpbml0aWFsTXV0ZWQgPyAnXHUyNzE1JyA6ICdcdTI2NkEnO1xuICAgIHRoaXMuYnRuTXV0ZS5zdHlsZS5vcGFjaXR5ID0gaW5pdGlhbE11dGVkID8gJzAuNicgOiAnMSc7XG4gIH1cblxuICBwdWJsaWMgc2hvd0FsZXJ0KGFsZXJ0OiBTaW1FdmVudEFsZXJ0KTogdm9pZCB7XG4gICAgdGhpcy5hbGVydEJhbm5lci50ZXh0Q29udGVudCA9IGFsZXJ0LnRleHQ7XG4gICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc05hbWUgPSBgYWxlcnQtYmFubmVyIHZpc2libGUgJHthbGVydC5raW5kfWA7XG4gICAgaWYgKHRoaXMuYWxlcnRUaW1lb3V0KSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYWxlcnRUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy5hbGVydFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCBNYXRoLm1heCgxODAwLCBhbGVydC5kdXJhdGlvbiAqIDEwMDApKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIb3ZlcmVkU2VjdG9yKHNlY3RvcjogU2VjdG9yU3RhdGUgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKCFzZWN0b3IgfHwgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zZWN0b3JUb29sdGlwLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBmaXJlVHh0ID1cbiAgICAgIHNlY3Rvci5maXJlID4gNVxuICAgICAgICA/IGA8c3BhbiBzdHlsZT1cImNvbG9yOiNmZjVhNjdcIj5GSVJFU1RPUk0gJHtNYXRoLnJvdW5kKHNlY3Rvci5maXJlKX0lPC9zcGFuPmBcbiAgICAgICAgOiBzbmFwLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyID4gMCAmJiBzZWN0b3IuZHJvdWdodFJpc2sgPj0gNDJcbiAgICAgICAgPyBgPHNwYW4gc3R5bGU9XCJjb2xvcjojZmZiODRkXCI+RFJPVUdIVCBSSVNLICR7TWF0aC5yb3VuZChzZWN0b3IuZHJvdWdodFJpc2spfSU8L3NwYW4+YFxuICAgICAgICA6IGA8c3BhbiBzdHlsZT1cImNvbG9yOiMzNGU4OWVcIj5CVUZGRVIgJHtNYXRoLnJvdW5kKHNlY3Rvci5idWZmZXIpfSU8L3NwYW4+YDtcblxuICAgIHRoaXMuc2VjdG9yVG9vbHRpcC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHQtdGl0bGVcIj4ke3NlY3Rvci5uYW1lfTwvZGl2PlxuICAgICAgPGRpdj5DQU5PUFkgJHtNYXRoLnJvdW5kKHNlY3Rvci5jYW5vcHkpfSUgXHUwMEI3IE1PSVNUVVJFICR7TWF0aC5yb3VuZChzZWN0b3IubW9pc3R1cmUpfSU8L2Rpdj5cbiAgICAgIDxkaXY+JHtmaXJlVHh0fTwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5zZWN0b3JUb29sdGlwLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNHYW1lT3Zlcik7XG5cbiAgICBpZiAoaXNHYW1lT3Zlcikge1xuICAgICAgdGhpcy5nb1llYXJzLnRleHRDb250ZW50ID0gYCR7c25hcC55ZWFyc1N1c3RhaW5lZC50b0ZpeGVkKDEpfSB5cnNgO1xuICAgICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgICB0aGlzLmdvRmlyZXMudGV4dENvbnRlbnQgPSBgJHtzbmFwLmZpcmVzRG91c2VkfWA7XG4gICAgICB0aGlzLmdvQ29ycmlkb3JzLnRleHRDb250ZW50ID0gYCR7c25hcC5jb3JyaWRvcnNQbGFudGVkfWA7XG4gICAgICB0aGlzLnNlY3RvclRvb2x0aXAuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICAvLyBNb2lzdHVyZSBSZWN5Y2xpbmcgJSAmIFRpcHBpbmcgVGhyZXNob2xkXG4gICAgdGhpcy52YWxSZWN5Y2xpbmcudGV4dENvbnRlbnQgPSBgJHtzbmFwLm1vaXN0dXJlUmVjeWNsaW5nUGN0fSVgO1xuICAgIHRoaXMuYmFyUmVjeWNsaW5nLnN0eWxlLndpZHRoID0gYCR7c25hcC5tb2lzdHVyZVJlY3ljbGluZ1BjdH0lYDtcblxuICAgIHRoaXMuYmFyUmVjeWNsaW5nLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnZGFuZ2VyJyk7XG4gICAgdGhpcy52YWxSZWN5Y2xpbmcuY2xhc3NMaXN0LnJlbW92ZSgnY3lhbicsICdhbWJlcicsICdjcmltc29uJyk7XG5cbiAgICBpZiAoc25hcC5pblRpcHBpbmdEYW5nZXIpIHtcbiAgICAgIHRoaXMuYmFyUmVjeWNsaW5nLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgICAgdGhpcy52YWxSZWN5Y2xpbmcuY2xhc3NMaXN0LmFkZCgnY3JpbXNvbicpO1xuICAgICAgdGhpcy52YWxTdGF0dXMudGV4dENvbnRlbnQgPSBgU1RBTExJTkcgKCR7c25hcC5saXZlc30lKWA7XG4gICAgICB0aGlzLnZhbFN0YXR1cy5zdHlsZS5jb2xvciA9ICcjZmY1YTY3JztcbiAgICB9IGVsc2UgaWYgKHNuYXAubW9pc3R1cmVSZWN5Y2xpbmdQY3QgPCA2MCkge1xuICAgICAgdGhpcy5iYXJSZWN5Y2xpbmcuY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgICAgdGhpcy52YWxSZWN5Y2xpbmcuY2xhc3NMaXN0LmFkZCgnYW1iZXInKTtcbiAgICAgIHRoaXMudmFsU3RhdHVzLnRleHRDb250ZW50ID0gJ1NUUkVTU0VEJztcbiAgICAgIHRoaXMudmFsU3RhdHVzLnN0eWxlLmNvbG9yID0gJyNmZmI4NGQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZhbFJlY3ljbGluZy5jbGFzc0xpc3QuYWRkKCdjeWFuJyk7XG4gICAgICB0aGlzLnZhbFN0YXR1cy50ZXh0Q29udGVudCA9ICdFTkdJTkUgU1RBQkxFJztcbiAgICAgIHRoaXMudmFsU3RhdHVzLnN0eWxlLmNvbG9yID0gJyMzNGU4OWUnO1xuICAgIH1cblxuICAgIC8vIEV2YXBvdHJhbnNwaXJhdGlvbiBGbHV4XG4gICAgdGhpcy52YWxGbHV4LnRleHRDb250ZW50ID0gYCR7c25hcC5mbHV4QmlsbGlvblRvbnMudG9GaXhlZCgxKX0gQnQvZGA7XG5cbiAgICAvLyBEZWZvcmVzdGF0aW9uICVcbiAgICB0aGlzLnZhbERlZm9yZXN0LnRleHRDb250ZW50ID0gYCR7c25hcC5kZWZvcmVzdGF0aW9uUGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy52YWxEZWZvcmVzdC5jbGFzc0xpc3QucmVtb3ZlKCdlbWVyYWxkJywgJ2FtYmVyJywgJ2NyaW1zb24nKTtcbiAgICB0aGlzLnZhbERlZm9yZXN0LmNsYXNzTGlzdC5hZGQoXG4gICAgICBzbmFwLmRlZm9yZXN0YXRpb25QY3QgPiAzNSA/ICdjcmltc29uJyA6IHNuYXAuZGVmb3Jlc3RhdGlvblBjdCA+IDIyID8gJ2FtYmVyJyA6ICdlbWVyYWxkJ1xuICAgICk7XG5cbiAgICAvLyBDYXJib24gT3V0cHV0XG4gICAgdGhpcy52YWxDYXJib24udGV4dENvbnRlbnQgPSBgJHtzbmFwLmNhcmJvbk91dHB1dE10fSBNdGA7XG4gICAgdGhpcy52YWxDYXJib24uY2xhc3NMaXN0LnJlbW92ZSgnYW1iZXInLCAnY3JpbXNvbicpO1xuICAgIGlmIChzbmFwLmNhcmJvbk91dHB1dE10ID4gMzgwKSB0aGlzLnZhbENhcmJvbi5jbGFzc0xpc3QuYWRkKCdjcmltc29uJyk7XG4gICAgZWxzZSBpZiAoc25hcC5jYXJib25PdXRwdXRNdCA+IDI0MCkgdGhpcy52YWxDYXJib24uY2xhc3NMaXN0LmFkZCgnYW1iZXInKTtcblxuICAgIC8vIFNhaGFyYW4gRHVzdCBQdWxzZVxuICAgIGlmIChzbmFwLmR1c3QuYWN0aXZlKSB7XG4gICAgICB0aGlzLnZhbER1c3QudGV4dENvbnRlbnQgPSAnQUNUSVZFICtQJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52YWxEdXN0LnRleHRDb250ZW50ID0gYElOICR7TWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNuYXAuZHVzdC5uZXh0UHVsc2VJbikpfXNgO1xuICAgIH1cblxuICAgIC8vIFllYXIgLyBTZWFzb24gJiBTY29yZVxuICAgIHRoaXMubGJsU2Vhc29uLnRleHRDb250ZW50ID0gYCR7c25hcC55ZWFyfSBcdTAwQjcgJHtzbmFwLnNlYXNvbn1gO1xuICAgIHRoaXMudmFsU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfSBQVFNgO1xuXG4gICAgLy8gUGF1c2UgZ2x5cGhcbiAgICB0aGlzLmJ0blBhdXNlLnRleHRDb250ZW50ID0gc25hcC5wYXVzZWQgPyAnXHUyNUI2JyA6ICdJSSc7XG5cbiAgICAvLyBFbmVyZ3kgJiBUb29sIGJ1dHRvbnNcbiAgICB0aGlzLnZhbEVuZXJneS50ZXh0Q29udGVudCA9IGAke3NuYXAuZW5lcmd5fWA7XG4gICAgdGhpcy5iYXJFbmVyZ3kuc3R5bGUud2lkdGggPSBgJHsoc25hcC5lbmVyZ3kgLyBzbmFwLm1heEVuZXJneSkgKiAxMDB9JWA7XG5cbiAgICAoT2JqZWN0LmtleXModGhpcy50b29sQnV0dG9ucykgYXMgVG9vbElkW10pLmZvckVhY2goKHQpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMudG9vbEJ1dHRvbnNbdF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5hY3RpdmVUb29sID09PSB0KTtcbiAgICB9KTtcblxuICAgIHRoaXMudG9vbEJ1dHRvbnMuY29ycmlkb3IuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBzbmFwLmVuZXJneSA8IDEyKTtcbiAgICB0aGlzLnRvb2xCdXR0b25zLnNlZWRpbmcuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBzbmFwLmVuZXJneSA8IDIyIHx8IHNuYXAuc2VlZGluZ0Nvb2xkb3duID4gMCk7XG4gICAgdGhpcy50b29sQnV0dG9ucy5zYXRlbGxpdGUuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBzbmFwLmVuZXJneSA8IDE1IHx8IHNuYXAuc2F0ZWxsaXRlQ29vbGRvd24gPiAwKTtcblxuICAgIGNvbnN0IHNlZWRQY3QgPSBzbmFwLnNlZWRpbmdNYXhDb29sZG93biA+IDAgPyAoc25hcC5zZWVkaW5nQ29vbGRvd24gLyBzbmFwLnNlZWRpbmdNYXhDb29sZG93bikgKiAxMDAgOiAwO1xuICAgIHRoaXMuY2RTZWVkaW5nLnN0eWxlLndpZHRoID0gYCR7c2VlZFBjdH0lYDtcblxuICAgIGNvbnN0IHNhdFBjdCA9IHNuYXAuc2F0ZWxsaXRlTWF4Q29vbGRvd24gPiAwID8gKHNuYXAuc2F0ZWxsaXRlQ29vbGRvd24gLyBzbmFwLnNhdGVsbGl0ZU1heENvb2xkb3duKSAqIDEwMCA6IDA7XG4gICAgdGhpcy5jZFNhdGVsbGl0ZS5zdHlsZS53aWR0aCA9IGAke3NhdFBjdH0lYDtcblxuICAgIHRoaXMubWV0YVNhdGVsbGl0ZS50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyID4gMFxuICAgICAgICA/IGBBQ1RJVkUgJHtzbmFwLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyLnRvRml4ZWQoMCl9c2BcbiAgICAgICAgOiAnMTVFIFx1MDBCNyBQcmVkaWN0IHJpc2snO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRkxZSU5HX1JJVkVSX1BBVEhTIH0gZnJvbSAnLi4vbWFwRGF0YSc7XG5pbXBvcnQgdHlwZSB7IEJpb3NwaGVyZVNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgU2VjdG9yU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNYXBUcmFuc2Zvcm0ge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGhleFJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICBvZmZzZXRUOiBudW1iZXI7XG4gIGxhdGVyYWw6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmlwcGxlRngge1xuICB1OiBudW1iZXI7XG4gIHY6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEJpb3NwaGVyZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBCaW9zcGhlcmVTaW11bGF0aW9uO1xuICBwcml2YXRlIG9uSG92ZXJTZWN0b3I/OiAoc2VjdG9yOiBTZWN0b3JTdGF0ZSB8IG51bGwpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25GaXJzdEdlc3R1cmU/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzZWN0b3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcml2ZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdWlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgem9uZUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgbWFwUmVjdDogTWFwVHJhbnNmb3JtID0geyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MjAsIGhleFJhZGl1czogMzQgfTtcbiAgcHJpdmF0ZSByaXZlckN1cnZlczogUGhhc2VyLkN1cnZlcy5TcGxpbmVbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBob3ZlcmVkU2VjdG9ySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdDb3JyaWRvciA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQYWludGVkU2VjdG9ySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZUZ4W10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IER1c3RNb3RlW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgc2VjdG9yRnhIYW5kbGVyPzogKHBheWxvYWQ6IHsgc2VjdG9ySWQ6IG51bWJlcjsga2luZDogJ3BsYW50JyB8ICdyYWluJyB8ICdmaXJlJyB8ICdkdXN0JyB9KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQmlvc3BoZXJlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRDb250ZXh0KFxuICAgIHNpbTogQmlvc3BoZXJlU2ltdWxhdGlvbixcbiAgICBvbkhvdmVyU2VjdG9yOiAoc2VjdG9yOiBTZWN0b3JTdGF0ZSB8IG51bGwpID0+IHZvaWQsXG4gICAgb25GaXJzdEdlc3R1cmU6ICgpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5vbkhvdmVyU2VjdG9yID0gb25Ib3ZlclNlY3RvcjtcbiAgICB0aGlzLm9uRmlyc3RHZXN0dXJlID0gb25GaXJzdEdlc3R1cmU7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb3V0aF9hbWVyaWNhX3NhdCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvdXRoX2FtZXJpY2Ffc2F0JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zb3V0aF9hbWVyaWNhX3NhdC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYW5pbVRpbWUgPSAwO1xuICAgIHRoaXMuaG92ZXJlZFNlY3RvcklkID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmdDb3JyaWRvciA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFBhaW50ZWRTZWN0b3JJZCA9IG51bGw7XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy56b25lTGFiZWxzID0gW107XG5cbiAgICAvLyBTZWVkIGR1c3QgbW90ZXNcbiAgICB0aGlzLmR1c3RNb3RlcyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDQ2IH0sIChfLCBpKSA9PiAoe1xuICAgICAgb2Zmc2V0VDogKGkgLyA0NikgKiAwLjQyLFxuICAgICAgbGF0ZXJhbDogKChpICogMzcpICUgMTAwKSAvIDEwMCAtIDAuNSxcbiAgICAgIHNpemU6IDIuMiArIChpICUgNCkgKiAxLjEsXG4gICAgICBzcGVlZDogMC44NSArIChpICUgNSkgKiAwLjA4LFxuICAgIH0pKTtcblxuICAgIC8vIEJhY2tncm91bmQgc2F0ZWxsaXRlIG1hcFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzb3V0aF9hbWVyaWNhX3NhdCcpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIExheWVyZWQgdmVjdG9yIGdyYXBoaWNzXG4gICAgdGhpcy5zZWN0b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucml2ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMudWlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gU3VidGxlIGNhcnRvZ3JhcGhpYyByZWdpb24gbGFiZWxzIChjbGVhbiBkaWVnZXRpYyBzYXRlbGxpdGUgdHlwb2dyYXBoeSlcbiAgICBjb25zdCBsYWJlbERlZnMgPSBbXG4gICAgICB7IHRleHQ6ICdBVExBTlRJQyBUUkFERSBXSU5EUycsIHU6IDAuNzgsIHY6IDAuMTYsIGNvbG9yOiAnIzdiZThmZicgfSxcbiAgICAgIHsgdGV4dDogJ0FNQVpPTiBCQVNJTicsIHU6IDAuNDUsIHY6IDAuMzksIGNvbG9yOiAnI2E4ZmZkOScgfSxcbiAgICAgIHsgdGV4dDogJ0FOREVTIEJBUlJJRVInLCB1OiAwLjE4LCB2OiAwLjU1LCBjb2xvcjogJyNkMGUyZjAnIH0sXG4gICAgICB7IHRleHQ6ICdTT1VUSEVSTiBQTEFJTlMnLCB1OiAwLjU2LCB2OiAwLjg2LCBjb2xvcjogJyNkOGYwYzgnIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBsYWJlbERlZnMpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkZWYudGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogZGVmLmNvbG9yLFxuICAgICAgICAgIHN0cm9rZTogJyMwNDEyMWMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc2KVxuICAgICAgICAuc2V0RGVwdGgoNSlcbiAgICAgICAgLnNldERhdGEoJ3UnLCBkZWYudSlcbiAgICAgICAgLnNldERhdGEoJ3YnLCBkZWYudik7XG4gICAgICB0aGlzLnpvbmVMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICAvLyBMaXN0ZW4gdG8gc2ltdWxhdGlvbiBWRlggZXZlbnRzXG4gICAgdGhpcy5zZWN0b3JGeEhhbmRsZXIgPSAoeyBzZWN0b3JJZCwga2luZCB9KSA9PiB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaW0uc2VjdG9yc1tzZWN0b3JJZF07XG4gICAgICBpZiAoIXMpIHJldHVybjtcbiAgICAgIGlmIChraW5kID09PSAncGxhbnQnKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgdTogcy51LCB2OiBzLnYsIGFnZTogMCwgbWF4QWdlOiAwLjc1LCBjb2xvcjogMHgzNGU4OWUsIG1heFJhZGl1czogMS42NSB9KTtcbiAgICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3JhaW4nKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHsgdTogcy51LCB2OiBzLnYsIGFnZTogMCwgbWF4QWdlOiAxLjE1LCBjb2xvcjogMHgzOGU4ZmYsIG1heFJhZGl1czogMi45IH0pO1xuICAgICAgfSBlbHNlIGlmIChraW5kID09PSAnZmlyZScpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnB1c2goeyB1OiBzLnUsIHY6IHMudiwgYWdlOiAwLCBtYXhBZ2U6IDEuMSwgY29sb3I6IDB4ZmY0ZDVhLCBtYXhSYWRpdXM6IDIuNCB9KTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCdzZWN0b3JGeCcsIHRoaXMuc2VjdG9yRnhIYW5kbGVyKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gUG9pbnRlciAvIFRvdWNoIGNvbnRyb2xzIChkaXJlY3QgdGFwIG9yIGRyYWcgb24gbWFwIHNlY3RvcnMpXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMub25GaXJzdEdlc3R1cmU/LigpO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBzZWN0b3IgPSB0aGlzLnBpY2tTZWN0b3JBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoc25hcC5hY3RpdmVUb29sID09PSAnc2F0ZWxsaXRlJykge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyU2F0ZWxsaXRlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChzZWN0b3IpIHtcbiAgICAgICAgdGhpcy5zaW0uYXBwbHlUb29sQXRTZWN0b3Ioc2VjdG9yLmlkKTtcbiAgICAgICAgaWYgKHNuYXAuYWN0aXZlVG9vbCA9PT0gJ2NvcnJpZG9yJykge1xuICAgICAgICAgIHRoaXMuaXNEcmFnZ2luZ0NvcnJpZG9yID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmxhc3RQYWludGVkU2VjdG9ySWQgPSBzZWN0b3IuaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBjb25zdCBzZWN0b3IgPSB0aGlzLnBpY2tTZWN0b3JBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCBuZXh0SWQgPSBzZWN0b3IgPyBzZWN0b3IuaWQgOiBudWxsO1xuICAgICAgaWYgKG5leHRJZCAhPT0gdGhpcy5ob3ZlcmVkU2VjdG9ySWQpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkU2VjdG9ySWQgPSBuZXh0SWQ7XG4gICAgICAgIHRoaXMub25Ib3ZlclNlY3Rvcj8uKHNlY3Rvcik7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdDb3JyaWRvciAmJiBwb2ludGVyLmlzRG93biAmJiBzZWN0b3IgJiYgc2VjdG9yLmlkICE9PSB0aGlzLmxhc3RQYWludGVkU2VjdG9ySWQpIHtcbiAgICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzbmFwLnBhdXNlZCAmJiBzbmFwLmFjdGl2ZVRvb2wgPT09ICdjb3JyaWRvcicpIHtcbiAgICAgICAgICB0aGlzLnNpbS5hcHBseVRvb2xBdFNlY3RvcihzZWN0b3IuaWQsICdjb3JyaWRvcicpO1xuICAgICAgICAgIHRoaXMubGFzdFBhaW50ZWRTZWN0b3JJZCA9IHNlY3Rvci5pZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nQ29ycmlkb3IgPSBmYWxzZTtcbiAgICAgIHRoaXMubGFzdFBhaW50ZWRTZWN0b3JJZCA9IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2VjdG9yRnhIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZignc2VjdG9yRngnLCB0aGlzLnNlY3RvckZ4SGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaW1nQXNwZWN0ID0gMi4wOyAvLyAyMDQ4IC8gMTAyNFxuICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB2aWV3VyAvIE1hdGgubWF4KDEsIHZpZXdIKTtcblxuICAgIC8vIENvdmVyIHZpZXdwb3J0IHdoaWxlIGtlZXBpbmcgQW1hem9uIGJhc2luICh1PTAuMjIuLjAuNzgsIHY9MC4xOC4uMC45MCkgd2VsbCBmcmFtZWRcbiAgICBsZXQgZHJhd1c6IG51bWJlcjtcbiAgICBsZXQgZHJhd0g6IG51bWJlcjtcbiAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgZHJhd1cgPSB2aWV3VztcbiAgICAgIGRyYXdIID0gdmlld1cgLyBpbWdBc3BlY3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdIID0gdmlld0g7XG4gICAgICBkcmF3VyA9IHZpZXdIICogaW1nQXNwZWN0O1xuICAgIH1cblxuICAgIC8vIENlbnRlciBzbGlnaHRseSByaWdodC1vZi1jZW50ZXIgc28gU291dGggQW1lcmljYSAodT0wLjIyLi4wLjc4KSBzaXRzIGRlYWQtY2VudGVyXG4gICAgY29uc3Qgb2Zmc2V0WCA9ICh2aWV3VyAtIGRyYXdXKSAqIDAuNTtcbiAgICBjb25zdCBvZmZzZXRZID0gKHZpZXdIIC0gZHJhd0gpICogMC41O1xuXG4gICAgdGhpcy5tYXBSZWN0ID0ge1xuICAgICAgeDogb2Zmc2V0WCxcbiAgICAgIHk6IG9mZnNldFksXG4gICAgICB3OiBkcmF3VyxcbiAgICAgIGg6IGRyYXdILFxuICAgICAgaGV4UmFkaXVzOiBNYXRoLm1heCgxOCwgTWF0aC5taW4oNDQsIGRyYXdIICogMC4wNDQpKSxcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKG9mZnNldFgsIG9mZnNldFkpLnNldERpc3BsYXlTaXplKGRyYXdXLCBkcmF3SCk7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBmbHlpbmctcml2ZXIgc3BsaW5lcyBpbiBzY3JlZW4gcGl4ZWxzXG4gICAgdGhpcy5yaXZlckN1cnZlcyA9IEZMWUlOR19SSVZFUl9QQVRIUy5tYXAoKHJwKSA9PiB7XG4gICAgICBjb25zdCBwdHMgPSBycC5wb2ludHMubWFwKChwKSA9PiBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih0aGlzLnRvU2NyZWVuWChwLnUpLCB0aGlzLnRvU2NyZWVuWShwLnYpKSk7XG4gICAgICByZXR1cm4gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKHB0cyk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGNhcnRvZ3JhcGhpYyBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IGxibCBvZiB0aGlzLnpvbmVMYWJlbHMpIHtcbiAgICAgIGNvbnN0IHUgPSBsYmwuZ2V0RGF0YSgndScpIGFzIG51bWJlcjtcbiAgICAgIGNvbnN0IHYgPSBsYmwuZ2V0RGF0YSgndicpIGFzIG51bWJlcjtcbiAgICAgIGxibC5zZXRQb3NpdGlvbih0aGlzLnRvU2NyZWVuWCh1KSwgdGhpcy50b1NjcmVlblkodikpO1xuICAgICAgbGJsLnNldEZvbnRTaXplKHZpZXdXIDwgODYwID8gJzlweCcgOiAnMTFweCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9TY3JlZW5YKHU6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMubWFwUmVjdC54ICsgdSAqIHRoaXMubWFwUmVjdC53O1xuICB9XG5cbiAgcHJpdmF0ZSB0b1NjcmVlblkodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5tYXBSZWN0LnkgKyB2ICogdGhpcy5tYXBSZWN0Lmg7XG4gIH1cblxuICBwcml2YXRlIHBpY2tTZWN0b3JBdChweDogbnVtYmVyLCBweTogbnVtYmVyKTogU2VjdG9yU3RhdGUgfCBudWxsIHtcbiAgICBjb25zdCByID0gdGhpcy5tYXBSZWN0LmhleFJhZGl1cyAqIDEuMTI7XG4gICAgbGV0IGJlc3Q6IFNlY3RvclN0YXRlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gcjtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaW0uc2VjdG9ycykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnRvU2NyZWVuWChzLnUpO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLnRvU2NyZWVuWShzLnYpO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHggLSBzeCwgcHkgLSBzeSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IHM7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFVwZGF0ZSByaXBwbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5yaXBwbGVzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnJpcHBsZXNbaV0uYWdlID49IHRoaXMucmlwcGxlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclNlY3RvcnMoKTtcbiAgICB0aGlzLnJlbmRlckZseWluZ1JpdmVycygpO1xuICAgIHRoaXMucmVuZGVyRWZmZWN0cygpO1xuICAgIHRoaXMucmVuZGVyQ3Vyc29yT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGV4KFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgZmlsbEFscGhhOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IG51bWJlcixcbiAgICBzdHJva2VBbHBoYTogbnVtYmVyLFxuICAgIHN0cm9rZVdpZHRoID0gMS41XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJIC8gMykgKiBpIC0gTWF0aC5QSSAvIDY7XG4gICAgICBwdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCArIE1hdGguY29zKGFuZykgKiByLCBjeSArIE1hdGguc2luKGFuZykgKiByKSk7XG4gICAgfVxuICAgIGlmIChmaWxsQWxwaGEgPiAwKSB7XG4gICAgICBnZnguZmlsbFN0eWxlKGZpbGxDb2xvciwgZmlsbEFscGhhKTtcbiAgICAgIGdmeC5maWxsUG9pbnRzKHB0cywgdHJ1ZSk7XG4gICAgfVxuICAgIGlmIChzdHJva2VBbHBoYSA+IDAgJiYgc3Ryb2tlV2lkdGggPiAwKSB7XG4gICAgICBnZngubGluZVN0eWxlKHN0cm9rZVdpZHRoLCBzdHJva2VDb2xvciwgc3Ryb2tlQWxwaGEpO1xuICAgICAgZ2Z4LnN0cm9rZVBvaW50cyhwdHMsIHRydWUsIHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2VjdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zZWN0b3JHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgciA9IHRoaXMubWFwUmVjdC5oZXhSYWRpdXM7XG4gICAgY29uc3Qgc2F0QWN0aXZlID0gc25hcC5zYXRlbGxpdGVBY3RpdmVUaW1lciA+IDA7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaW0uc2VjdG9ycykge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLnRvU2NyZWVuWChzLnUpO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnRvU2NyZWVuWShzLnYpO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgc2VjdG9yIGZpbGwgJiBzdHJva2UgZnJvbSBjYW5vcHkgLyBzYXZhbm5pemF0aW9uIC8gZmlyZSBzdGF0ZVxuICAgICAgbGV0IGZpbGxDb2xvciA9IDB4MTZhMzVhO1xuICAgICAgbGV0IGZpbGxBbHBoYSA9IDAuMjQ7XG4gICAgICBsZXQgc3Ryb2tlQ29sb3IgPSAweDUyZjJiNDtcbiAgICAgIGxldCBzdHJva2VBbHBoYSA9IDAuMzQ7XG4gICAgICBsZXQgc3Ryb2tlVyA9IDEuNDtcblxuICAgICAgaWYgKHMuZmlyZSA+IDUpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTEgKyBzLmlkKTtcbiAgICAgICAgZmlsbENvbG9yID0gcHVsc2UgPiAwLjUgPyAweGZmNDUyNiA6IDB4ZDkyNjM4O1xuICAgICAgICBmaWxsQWxwaGEgPSAwLjQyICsgKHMuZmlyZSAvIDEwMCkgKiAwLjI4O1xuICAgICAgICBzdHJva2VDb2xvciA9IDB4ZmZiMzQ3O1xuICAgICAgICBzdHJva2VBbHBoYSA9IDAuOTI7XG4gICAgICAgIHN0cm9rZVcgPSAyLjQ7XG4gICAgICB9IGVsc2UgaWYgKHMuY2Fub3B5IDwgMzUpIHtcbiAgICAgICAgLy8gU2F2YW5uaXphdGlvbiAvIGRlZ3JhZGVkIGNvcnJpZG9yXG4gICAgICAgIGZpbGxDb2xvciA9IDB4Yzk4YjM4O1xuICAgICAgICBmaWxsQWxwaGEgPSAwLjM2O1xuICAgICAgICBzdHJva2VDb2xvciA9IDB4ZjJiNTUyO1xuICAgICAgICBzdHJva2VBbHBoYSA9IDAuNTU7XG4gICAgICB9IGVsc2UgaWYgKHMuY2Fub3B5IDwgNjIpIHtcbiAgICAgICAgLy8gU3RyZXNzZWQgdHJhbnNpdGlvbmFsIHdvb2RsYW5kXG4gICAgICAgIGZpbGxDb2xvciA9IDB4N2VhODNlO1xuICAgICAgICBmaWxsQWxwaGEgPSAwLjI2O1xuICAgICAgICBzdHJva2VDb2xvciA9IDB4YzdlMDZlO1xuICAgICAgICBzdHJva2VBbHBoYSA9IDAuNDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEx1c2ggZGVlcCByYWluZm9yZXN0XG4gICAgICAgIGZpbGxDb2xvciA9IDB4MThjOTczO1xuICAgICAgICBmaWxsQWxwaGEgPSAwLjE2ICsgKHMuY2Fub3B5IC8gMTAwKSAqIDAuMTQ7XG4gICAgICAgIHN0cm9rZUNvbG9yID0gMHg0ZWYwYTg7XG4gICAgICAgIHN0cm9rZUFscGhhID0gMC4zMjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmF3SGV4KGcsIGN4LCBjeSwgciAqIDAuOTIsIGZpbGxDb2xvciwgZmlsbEFscGhhLCBzdHJva2VDb2xvciwgc3Ryb2tlQWxwaGEsIHN0cm9rZVcpO1xuXG4gICAgICAvLyBCaW8tQ29ycmlkb3IgZmlyZS1yZXNpc3RhbnQgZW1lcmFsZCByaW5nXG4gICAgICBpZiAocy5idWZmZXIgPiAxNSkge1xuICAgICAgICBjb25zdCBidWZBbHBoYSA9IE1hdGgubWluKDAuOTUsIDAuMzUgKyAocy5idWZmZXIgLyAxMDApICogMC42KTtcbiAgICAgICAgdGhpcy5kcmF3SGV4KGcsIGN4LCBjeSwgciAqIDAuNzgsIDB4MzRlODllLCAwLjA4LCAweDM0ZTg5ZSwgYnVmQWxwaGEsIDIuMik7XG4gICAgICB9XG5cbiAgICAgIC8vIFNhaGFyYW4gRHVzdCBwaG9zcGhvcnVzIGdvbGRlbiBzaGltbWVyXG4gICAgICBpZiAocy5waG9zcGhvcnVzID4gOCkge1xuICAgICAgICBjb25zdCBzaGltbWVyID0gMC4yICsgMC4xOCAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA2ICsgcy5pZCAqIDEuMyk7XG4gICAgICAgIHRoaXMuZHJhd0hleChnLCBjeCwgY3ksIHIgKiAwLjg1LCAweGY1Y2M2Niwgc2hpbW1lciAqIChzLnBob3NwaG9ydXMgLyAxMDApLCAweGZmZTI4YSwgMC41NSwgMS41KTtcbiAgICAgIH1cblxuICAgICAgLy8gQWN0aXZlIE1lZ2EgRmlyZXN0b3JtIGFuaW1hdGVkIGZsYW1lIGNvcmUgJiBlbWJlcnNcbiAgICAgIGlmIChzLmZpcmUgPiA1KSB7XG4gICAgICAgIGNvbnN0IGZTY2FsZSA9IDAuMzUgKyAocy5maXJlIC8gMTAwKSAqIDAuNTtcbiAgICAgICAgY29uc3QgZmxpY2tlciA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxNCArIHMuaWQgKiAyLjEpICogMztcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZjZiMmIsIDAuODUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5IC0gMiArIGZsaWNrZXIgKiAwLjQsIHIgKiAwLjM0ICogZlNjYWxlKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmUwNjYsIDAuOTIpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoY3ggKyBmbGlja2VyICogMC4zLCBjeSAtIDQsIHIgKiAwLjE3ICogZlNjYWxlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2F0ZWxsaXRlIFRyYWNraW5nOiBoaWdobGlnaHQgdXBjb21pbmcgZHJvdWdodCBob3RzcG90cyAmIGltbWluZW50IGlnbml0aW9uIHJpc2shXG4gICAgICBpZiAoc2F0QWN0aXZlICYmIHMuZmlyZSA8PSAwICYmIHMuZHJvdWdodFJpc2sgPj0gNDIpIHtcbiAgICAgICAgY29uc3QgZGFuZ2VyID0gTWF0aC5taW4oMSwgKHMuZHJvdWdodFJpc2sgLSA0MikgLyA1Mik7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC42ICsgMC40ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDcgKyBzLmlkKTtcbiAgICAgICAgY29uc3QgcmV0Q29sb3IgPSBkYW5nZXIgPiAwLjU1ID8gMHhmZjVhNjcgOiAweGZmYzg1NztcbiAgICAgICAgZy5saW5lU3R5bGUoMi4wLCByZXRDb2xvciwgMC43NSAqIHB1bHNlKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogKDAuNjQgKyAwLjEyICogcHVsc2UpKTtcbiAgICAgICAgLy8gQ3Jvc3NoYWlyIHRpY2tzXG4gICAgICAgIGNvbnN0IHRpY2sgPSByICogMC4zMjtcbiAgICAgICAgZy5saW5lQmV0d2VlbihjeCAtIHRpY2ssIGN5LCBjeCAtIHRpY2sgKiAwLjQ1LCBjeSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oY3ggKyB0aWNrICogMC40NSwgY3ksIGN4ICsgdGljaywgY3kpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSAtIHRpY2ssIGN4LCBjeSAtIHRpY2sgKiAwLjQ1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihjeCwgY3kgKyB0aWNrICogMC40NSwgY3gsIGN5ICsgdGljayk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGbHlpbmdSaXZlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucml2ZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgcmVjeWNsaW5nUmF0aW8gPSBNYXRoLm1heCgwLjA4LCBzbmFwLm1vaXN0dXJlUmVjeWNsaW5nUGN0IC8gMTAwKTtcbiAgICBjb25zdCBpbkRhbmdlciA9IHNuYXAuaW5UaXBwaW5nRGFuZ2VyO1xuXG4gICAgLy8gUml2ZXJzIHN0YWxsIGFuZCBzaG9ydGVuIGlubGFuZCBhcyBtb2lzdHVyZSByZWN5Y2xpbmcgZHJvcHMgYmVsb3cgdGlwcGluZyB0aHJlc2hvbGQhXG4gICAgY29uc3QgbWF4VCA9IGluRGFuZ2VyXG4gICAgICA/IE1hdGgubWF4KDAuMzIsIDAuNDIgKyAoc25hcC5tb2lzdHVyZVJlY3ljbGluZ1BjdCAvIHNuYXAudGlwcGluZ1RocmVzaG9sZFBjdCkgKiAwLjQyKVxuICAgICAgOiBNYXRoLm1pbigxLjAsIDAuNzIgKyByZWN5Y2xpbmdSYXRpbyAqIDAuMzIpO1xuXG4gICAgY29uc3QgYmFzZUNvbG9yID0gaW5EYW5nZXIgPyAweGZmYjM2YiA6IDB4MzhlOGZmO1xuICAgIGNvbnN0IGNvcmVDb2xvciA9IGluRGFuZ2VyID8gMHhmZmU0YjggOiAweGM3ZmJmZjtcblxuICAgIEZMWUlOR19SSVZFUl9QQVRIUy5mb3JFYWNoKChycCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjdXJ2ZSA9IHRoaXMucml2ZXJDdXJ2ZXNbaWR4XTtcbiAgICAgIGlmICghY3VydmUpIHJldHVybjtcblxuICAgICAgLy8gTG9jYWwgaGVhbHRoIG9mIGZlZWRlciBzZWN0b3JzIGFsb25nIHRoaXMgcml2ZXIgYnJhbmNoXG4gICAgICBsZXQgZmVlZGVyQXZnID0gMDtcbiAgICAgIGZvciAoY29uc3Qgc2lkIG9mIHJwLmZlZWRlclNlY3RvcnMpIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc2ltLnNlY3RvcnNbc2lkXTtcbiAgICAgICAgaWYgKHMpIGZlZWRlckF2ZyArPSAocy5jYW5vcHkgKiAwLjYgKyBzLm1vaXN0dXJlICogMC40KSAvIDEwMDtcbiAgICAgIH1cbiAgICAgIGZlZWRlckF2ZyA9IGZlZWRlckF2ZyAvIE1hdGgubWF4KDEsIHJwLmZlZWRlclNlY3RvcnMubGVuZ3RoKTtcblxuICAgICAgY29uc3Qgc3RyZW5ndGggPSBNYXRoLm1heCgwLjE4LCBNYXRoLm1pbigxLjE1LCBmZWVkZXJBdmcgKiAwLjc1ICsgcmVjeWNsaW5nUmF0aW8gKiAwLjQ1KSk7XG4gICAgICBjb25zdCBzdGVwcyA9IDQyO1xuICAgICAgY29uc3QgcHRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IChpIC8gc3RlcHMpICogbWF4VDtcbiAgICAgICAgcHRzLnB1c2goY3VydmUuZ2V0UG9pbnQodCkpO1xuICAgICAgfVxuXG4gICAgICAvLyBTb2Z0IG91dGVyIGF0bW9zcGhlcmljIGN5YW4gZ2xvdyByaWJib25cbiAgICAgIGNvbnN0IG91dGVyVyA9IE1hdGgubWF4KDQsIHRoaXMubWFwUmVjdC5oZXhSYWRpdXMgKiAwLjYyICogcnAud2lkdGhGYWN0b3IgKiBzdHJlbmd0aCk7XG4gICAgICBnLmxpbmVTdHlsZShvdXRlclcsIGJhc2VDb2xvciwgMC4xNCAqIHN0cmVuZ3RoKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaSkgPT4gKGkgPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNaWQgbHVtaW5vdXMgbW9pc3R1cmUgc3RyZWFtXG4gICAgICBjb25zdCBtaWRXID0gb3V0ZXJXICogMC40NDtcbiAgICAgIGcubGluZVN0eWxlKG1pZFcsIGJhc2VDb2xvciwgMC4zNCAqIHN0cmVuZ3RoKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaSkgPT4gKGkgPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBmbG93aW5nIGN5YW4gc3RyZWFtIGRhc2hlcyAoY29udmV5cyBzd2VlcGluZyBBdGxhbnRpYyAtPiBBbmRlcyAtPiBQbGFpbnMgbW90aW9uISlcbiAgICAgIGNvbnN0IGRhc2hDb3VudCA9IDk7XG4gICAgICBjb25zdCBzcGVlZCA9IDAuMTYgKyBzdHJlbmd0aCAqIDAuMTQ7XG4gICAgICBmb3IgKGxldCBkID0gMDsgZCA8IGRhc2hDb3VudDsgZCsrKSB7XG4gICAgICAgIGNvbnN0IGhlYWRUID0gKCh0aGlzLmFuaW1UaW1lICogc3BlZWQgKyBkIC8gZGFzaENvdW50ICsgaWR4ICogMC4xMykgJSAxKSAqIG1heFQ7XG4gICAgICAgIGNvbnN0IHRhaWxUID0gTWF0aC5tYXgoMCwgaGVhZFQgLSAwLjA4NSk7XG4gICAgICAgIGlmIChoZWFkVCA8PSAwLjAyKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBwMCA9IGN1cnZlLmdldFBvaW50KHRhaWxUKTtcbiAgICAgICAgY29uc3QgcDEgPSBjdXJ2ZS5nZXRQb2ludCgodGFpbFQgKyBoZWFkVCkgKiAwLjUpO1xuICAgICAgICBjb25zdCBwMiA9IGN1cnZlLmdldFBvaW50KGhlYWRUKTtcblxuICAgICAgICBjb25zdCBlZGdlRmFkZSA9IE1hdGguc2luKE1hdGgubWluKDEsIGhlYWRUIC8gbWF4VCkgKiBNYXRoLlBJKTtcbiAgICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMS44LCBtaWRXICogMC40MiksIGNvcmVDb2xvciwgMC43OCAqIGVkZ2VGYWRlICogc3RyZW5ndGgpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgICAgZy5saW5lVG8ocDEueCwgcDEueSk7XG4gICAgICAgIGcubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBCcmlnaHQgbW9pc3R1cmUgZHJvcGxldCBoZWFkXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjg1ICogZWRnZUZhZGUgKiBzdHJlbmd0aCk7XG4gICAgICAgIGcuZmlsbENpcmNsZShwMi54LCBwMi55LCBNYXRoLm1heCgyLjAsIG1pZFcgKiAwLjI1KSk7XG4gICAgICB9XG5cbiAgICAgIC8vIElubGFuZCByYWluZmFsbCBzaGltbWVyIGF0IHRoZSBzb3V0aGVybiBwbGFpbnMgdGVybWludXMgd2hlbiByaXZlciBpcyByZWFjaGluZyBpbmxhbmRcbiAgICAgIGlmIChtYXhUID4gMC43NiAmJiAhaW5EYW5nZXIpIHtcbiAgICAgICAgY29uc3QgZW5kUHQgPSBjdXJ2ZS5nZXRQb2ludChtYXhUICogMC45NSk7XG4gICAgICAgIGNvbnN0IHJhaW5QdWxzZSA9ICh0aGlzLmFuaW1UaW1lICogMS40ICsgaWR4ICogMC4zNykgJSAxO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjYsIDB4N2VmMmZmLCAoMSAtIHJhaW5QdWxzZSkgKiAwLjQ1ICogc3RyZW5ndGgpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShlbmRQdC54LCBlbmRQdC55LCAxMCArIHJhaW5QdWxzZSAqIHRoaXMubWFwUmVjdC5oZXhSYWRpdXMgKiAxLjQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFZmZlY3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHIgPSB0aGlzLm1hcFJlY3QuaGV4UmFkaXVzO1xuXG4gICAgLy8gMS4gU2FoYXJhbiBEdXN0IFBob3NwaG9ydXMgRmVydGlsaXphdGlvbiBQbHVtZSAoTkUgQXRsYW50aWMgLT4gQW1hem9uKVxuICAgIGlmIChzbmFwLmR1c3QuYWN0aXZlKSB7XG4gICAgICBjb25zdCBwcm9nID0gc25hcC5kdXN0LnByb2dyZXNzO1xuICAgICAgY29uc3QgaGVhZFUgPSAwLjk4IC0gcHJvZyAqIDAuNjI7XG4gICAgICBjb25zdCBoZWFkViA9IDAuMDggKyBwcm9nICogMC4zNjtcblxuICAgICAgLy8gU29mdCBnb2xkZW4gZHVzdCBiYW5kXG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgICAgY29uc3QgdCA9IHByb2cgKiBtLnNwZWVkIC0gbS5vZmZzZXRUO1xuICAgICAgICBpZiAodCA8IDAgfHwgdCA+IDAuOTUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB1ID0gMS4wMiAtIHQgKiAwLjY4ICsgbS5sYXRlcmFsICogMC4wOTtcbiAgICAgICAgY29uc3QgdiA9IDAuMDUgKyB0ICogMC40NCArIG0ubGF0ZXJhbCAqIDAuMTQ7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oTWF0aC5taW4oMSwgdCAvIDAuOTUpICogTWF0aC5QSSkgKiAwLjc4O1xuICAgICAgICBjb25zdCBweCA9IHRoaXMudG9TY3JlZW5YKHUpO1xuICAgICAgICBjb25zdCBweSA9IHRoaXMudG9TY3JlZW5ZKHYpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGY1Y2M2NiwgYWxwaGEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCBtLnNpemUpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZjBiMywgYWxwaGEgKiAwLjQ1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4ICsgNiwgcHkgLSAzLCBtLnNpemUgKiAxLjgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTb2Z0IHRyYW5zbHVjZW50IGdvbGRlbiBmcm9udCBnbG93XG4gICAgICBnLmZpbGxTdHlsZSgweGY1Y2M2NiwgMC4xMSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy50b1NjcmVlblgoaGVhZFUpLCB0aGlzLnRvU2NyZWVuWShoZWFkViksIHIgKiAzLjEpO1xuICAgIH1cblxuICAgIC8vIDIuIExvY2FsIENsb3VkLVNlZWRpbmcgUmFpbnN0b3JtcyAmIFBsYW50IEdyb3d0aCBQdWxzZXNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaW0uc2VjdG9ycykge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLnRvU2NyZWVuWChzLnUpO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnRvU2NyZWVuWShzLnYpO1xuXG4gICAgICBpZiAocy5yYWluRnhUaW1lciA+IDApIHtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgubWluKDEsIHMucmFpbkZ4VGltZXIgKiAwLjY1KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHgzOGU4ZmYsIDAuMjIgKiBhKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDEuMTUpO1xuICAgICAgICAvLyBGYWxsaW5nIGRpYWdvbmFsIHJhaW4gc3RyZWFrc1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjYsIDB4YzdmYmZmLCAwLjc4ICogYSk7XG4gICAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNjsgaysrKSB7XG4gICAgICAgICAgY29uc3QgZHJvcFBoYXNlID0gKHRoaXMuYW5pbVRpbWUgKiA0LjUgKyBrICogMC4xOSArIHMuaWQpICUgMTtcbiAgICAgICAgICBjb25zdCBkeCA9ICgoayAtIDIuNSkgLyAyLjUpICogciAqIDAuNzU7XG4gICAgICAgICAgY29uc3QgZHkgPSAtciAqIDAuNiArIGRyb3BQaGFzZSAqIHIgKiAxLjI7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihjeCArIGR4LCBjeSArIGR5LCBjeCArIGR4IC0gMywgY3kgKyBkeSArIDkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzLnBsYW50RnhUaW1lciA+IDApIHtcbiAgICAgICAgY29uc3QgdCA9IDEgLSBzLnBsYW50RnhUaW1lciAvIDAuODU7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNCwgMHgzNGU4OWUsICgxIC0gdCkgKiAwLjg1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogKDAuNCArIHQgKiAwLjk1KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gRXhwYW5kaW5nIEFjdGlvbiBSaXBwbGVzXG4gICAgZm9yIChjb25zdCBycCBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBycC5hZ2UgLyBycC5tYXhBZ2U7XG4gICAgICBjb25zdCBjeCA9IHRoaXMudG9TY3JlZW5YKHJwLnUpO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnRvU2NyZWVuWShycC52KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNiAqICgxIC0gdCksIHJwLmNvbG9yLCAoMSAtIHQpICogMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKiAoMC4zNSArIHQgKiBycC5tYXhSYWRpdXMpKTtcbiAgICB9XG5cbiAgICAvLyA0LiBPcmJpdGFsIFNhdGVsbGl0ZSBTY2FuIFN3ZWVwIFJpbmdcbiAgICBpZiAoc25hcC5zYXRlbGxpdGVTY2FuV2F2ZSA8IDEpIHtcbiAgICAgIGNvbnN0IHQgPSBzbmFwLnNhdGVsbGl0ZVNjYW5XYXZlO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLnRvU2NyZWVuWCgwLjQ4KTtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy50b1NjcmVlblkoMC40OCk7XG4gICAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgodGhpcy5tYXBSZWN0LncsIHRoaXMubWFwUmVjdC5oKSAqIDAuNTU7XG4gICAgICBnLmxpbmVTdHlsZSgzLjAsIDB4MzhlOGZmLCAoMSAtIHQpICogMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHQgKiBtYXhSKTtcbiAgICAgIGcubGluZVN0eWxlKDEuMiwgMHhmNWNjNjYsICgxIC0gdCkgKiAwLjU1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgTWF0aC5tYXgoMCwgdCAqIG1heFIgLSAxNCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3Vyc29yT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy51aUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLnBhdXNlZCB8fCB0aGlzLmhvdmVyZWRTZWN0b3JJZCA9PT0gbnVsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnNlY3RvcnNbdGhpcy5ob3ZlcmVkU2VjdG9ySWRdO1xuICAgIGlmICghcykgcmV0dXJuO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnRvU2NyZWVuWChzLnUpO1xuICAgIGNvbnN0IGN5ID0gdGhpcy50b1NjcmVlblkocy52KTtcbiAgICBjb25zdCByID0gdGhpcy5tYXBSZWN0LmhleFJhZGl1cztcblxuICAgIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdjb3JyaWRvcicpIHtcbiAgICAgIHRoaXMuZHJhd0hleChnLCBjeCwgY3ksIHIgKiAwLjk4LCAweDM0ZTg5ZSwgMC4xNCwgMHg2ZGZmYmUsIDAuOTUsIDIuNCk7XG4gICAgfSBlbHNlIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdzZWVkaW5nJykge1xuICAgICAgLy8gU2hvdyBjbG91ZC1zZWVkaW5nIGJsYXN0IHJhZGl1cyBvdmVyIHRhcmdldCArIG5laWdoYm9yc1xuICAgICAgZy5saW5lU3R5bGUoMi4yLCAweDM4ZThmZiwgMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKiAyLjE1KTtcbiAgICAgIHRoaXMuZHJhd0hleChnLCBjeCwgY3ksIHIgKiAwLjk4LCAweDM4ZThmZiwgMC4xNiwgMHg5ZmYzZmYsIDAuOTUsIDIuMik7XG4gICAgfSBlbHNlIGlmIChzbmFwLmFjdGl2ZVRvb2wgPT09ICdzYXRlbGxpdGUnKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLjgsIDB4ZjVjYzY2LCAwLjgpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogMS4xNSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTZWN0b3JDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqXG4gKiAzNiBoZXgtYXJyYW5nZWQgY29udGluZW50YWwgc2VjdG9ycyBtYXBwZWQgZGlyZWN0bHkgb250b1xuICogYXNzZXRzL2JhY2tncm91bmRzL3NvdXRoX2FtZXJpY2Ffc2F0LnBuZyAoMjA0OHgxMDI0KS5cbiAqL1xuZXhwb3J0IGNvbnN0IFNFQ1RPUl9DT05GSUdTOiBTZWN0b3JDb25maWdbXSA9IFtcbiAgLy8gLS0tIEF0bGFudGljIEdhdGV3YXkgLyBFYXN0ZXJuICYgTkUgQW1hem9uIChNb2lzdHVyZSBFbnRyeSkgLS0tXG4gIHsgaWQ6IDAsIG5hbWU6ICdHdXlhbmEgU2hpZWxkJywgem9uZTogJ2F0bGFudGljX2dhdGV3YXknLCB1OiAwLjQ2LCB2OiAwLjIyLCBpbmxhbmREZXB0aDogMC4xLCBpbml0aWFsQ2Fub3B5OiA5MiB9LFxuICB7IGlkOiAxLCBuYW1lOiAnU3VyaW5hbWUgQ29hc3QnLCB6b25lOiAnYXRsYW50aWNfZ2F0ZXdheScsIHU6IDAuNTIsIHY6IDAuMjUsIGlubGFuZERlcHRoOiAwLjA1LCBpbml0aWFsQ2Fub3B5OiA5MCB9LFxuICB7IGlkOiAyLCBuYW1lOiAnQW1hcGEgRGVsdGEnLCB6b25lOiAnYXRsYW50aWNfZ2F0ZXdheScsIHU6IDAuNTcsIHY6IDAuMzAsIGlubGFuZERlcHRoOiAwLjAsIGluaXRpYWxDYW5vcHk6IDg4IH0sXG4gIHsgaWQ6IDMsIG5hbWU6ICdNYXJham8gRXN0dWFyeScsIHpvbmU6ICdhdGxhbnRpY19nYXRld2F5JywgdTogMC42MSwgdjogMC4zOCwgaW5sYW5kRGVwdGg6IDAuMCwgaW5pdGlhbENhbm9weTogODQgfSxcbiAgeyBpZDogNCwgbmFtZTogJ01hcmFuaGFvIENvYXN0Jywgem9uZTogJ2F0bGFudGljX2dhdGV3YXknLCB1OiAwLjY3LCB2OiAwLjQzLCBpbmxhbmREZXB0aDogMC4wOCwgaW5pdGlhbENhbm9weTogNzIgfSxcbiAgeyBpZDogNSwgbmFtZTogJ0xvd2VyIFBhcmEnLCB6b25lOiAnYXRsYW50aWNfZ2F0ZXdheScsIHU6IDAuNTYsIHY6IDAuNDEsIGlubGFuZERlcHRoOiAwLjE1LCBpbml0aWFsQ2Fub3B5OiA4NiB9LFxuXG4gIC8vIC0tLSBDZW50cmFsIEFtYXpvbiBDb3JlIChQcmltYXJ5IEV2YXBvdHJhbnNwaXJhdGlvbiBFbmdpbmUpIC0tLVxuICB7IGlkOiA2LCBuYW1lOiAnT3Jpbm9jbyBEaXZpZGUnLCB6b25lOiAnY2VudHJhbF9hbWF6b24nLCB1OiAwLjM5LCB2OiAwLjI0LCBpbmxhbmREZXB0aDogMC4yNSwgaW5pdGlhbENhbm9weTogOTAgfSxcbiAgeyBpZDogNywgbmFtZTogJ1VwcGVyIFJpbyBOZWdybycsIHpvbmU6ICdjZW50cmFsX2FtYXpvbicsIHU6IDAuMzQsIHY6IDAuMzEsIGlubGFuZERlcHRoOiAwLjM1LCBpbml0aWFsQ2Fub3B5OiA5NCB9LFxuICB7IGlkOiA4LCBuYW1lOiAnUm9yYWltYSBDYW5vcHknLCB6b25lOiAnY2VudHJhbF9hbWF6b24nLCB1OiAwLjQzLCB2OiAwLjMxLCBpbmxhbmREZXB0aDogMC4yNSwgaW5pdGlhbENhbm9weTogOTIgfSxcbiAgeyBpZDogOSwgbmFtZTogJ1Ryb21iZXRhcyBCYXNpbicsIHpvbmU6ICdjZW50cmFsX2FtYXpvbicsIHU6IDAuNTAsIHY6IDAuMzUsIGlubGFuZERlcHRoOiAwLjIsIGluaXRpYWxDYW5vcHk6IDkzIH0sXG4gIHsgaWQ6IDEwLCBuYW1lOiAnQ2VudHJhbCBTb2xpbW9lcycsIHpvbmU6ICdjZW50cmFsX2FtYXpvbicsIHU6IDAuMzgsIHY6IDAuNDAsIGlubGFuZERlcHRoOiAwLjQsIGluaXRpYWxDYW5vcHk6IDk1IH0sXG4gIHsgaWQ6IDExLCBuYW1lOiAnTWFuYXVzIENvbmZsdWVuY2UnLCB6b25lOiAnY2VudHJhbF9hbWF6b24nLCB1OiAwLjQ2LCB2OiAwLjQzLCBpbmxhbmREZXB0aDogMC4zMiwgaW5pdGlhbENhbm9weTogOTIgfSxcbiAgeyBpZDogMTIsIG5hbWU6ICdUYXBham9zIEhlYXJ0Jywgem9uZTogJ2NlbnRyYWxfYW1hem9uJywgdTogMC41MiwgdjogMC40NywgaW5sYW5kRGVwdGg6IDAuMywgaW5pdGlhbENhbm9weTogODYgfSxcbiAgeyBpZDogMTMsIG5hbWU6ICdYaW5ndSBOb3J0aCcsIHpvbmU6ICdjZW50cmFsX2FtYXpvbicsIHU6IDAuNTgsIHY6IDAuNDksIGlubGFuZERlcHRoOiAwLjI4LCBpbml0aWFsQ2Fub3B5OiA4MCB9LFxuICB7IGlkOiAxNCwgbmFtZTogJ1B1cnVzIEZsb29kcGxhaW4nLCB6b25lOiAnY2VudHJhbF9hbWF6b24nLCB1OiAwLjM1LCB2OiAwLjQ5LCBpbmxhbmREZXB0aDogMC40OCwgaW5pdGlhbENhbm9weTogOTQgfSxcbiAgeyBpZDogMTUsIG5hbWU6ICdNYWRlaXJhIENvcnJpZG9yJywgem9uZTogJ2NlbnRyYWxfYW1hem9uJywgdTogMC40MywgdjogMC41MSwgaW5sYW5kRGVwdGg6IDAuNDIsIGluaXRpYWxDYW5vcHk6IDg4IH0sXG4gIHsgaWQ6IDE2LCBuYW1lOiAnSnVydWEgQ2Fub3B5Jywgem9uZTogJ2NlbnRyYWxfYW1hem9uJywgdTogMC4yOSwgdjogMC40NCwgaW5sYW5kRGVwdGg6IDAuNTUsIGluaXRpYWxDYW5vcHk6IDk1IH0sXG5cbiAgLy8gLS0tIFdlc3Rlcm4gQW1hem9uICYgQW5kZWFuIEZvb3RoaWxscyAoTW9pc3R1cmUgRGVmbGVjdGlvbiBXYWxsKSAtLS1cbiAgeyBpZDogMTcsIG5hbWU6ICdDYXF1ZXRhIEZvb3RoaWxscycsIHpvbmU6ICdhbmRlYW5fZm9vdGhpbGxzJywgdTogMC4yOSwgdjogMC4zNSwgaW5sYW5kRGVwdGg6IDAuNTIsIGluaXRpYWxDYW5vcHk6IDkyIH0sXG4gIHsgaWQ6IDE4LCBuYW1lOiAnTmFwbyBDbG91ZCBGb3Jlc3QnLCB6b25lOiAnYW5kZWFuX2Zvb3RoaWxscycsIHU6IDAuMjQsIHY6IDAuMzksIGlubGFuZERlcHRoOiAwLjYsIGluaXRpYWxDYW5vcHk6IDkzIH0sXG4gIHsgaWQ6IDE5LCBuYW1lOiAnVWNheWFsaSBCYXNpbicsIHpvbmU6ICdhbmRlYW5fZm9vdGhpbGxzJywgdTogMC4yNiwgdjogMC41MSwgaW5sYW5kRGVwdGg6IDAuNjUsIGluaXRpYWxDYW5vcHk6IDkwIH0sXG4gIHsgaWQ6IDIwLCBuYW1lOiAnTWFkcmUgZGUgRGlvcycsIHpvbmU6ICdhbmRlYW5fZm9vdGhpbGxzJywgdTogMC4zMiwgdjogMC41OCwgaW5sYW5kRGVwdGg6IDAuNjgsIGluaXRpYWxDYW5vcHk6IDg4IH0sXG4gIHsgaWQ6IDIxLCBuYW1lOiAnQmVuaSBZdW5nYXMnLCB6b25lOiAnYW5kZWFuX2Zvb3RoaWxscycsIHU6IDAuMzgsIHY6IDAuNjUsIGlubGFuZERlcHRoOiAwLjcyLCBpbml0aWFsQ2Fub3B5OiA4MiB9LFxuXG4gIC8vIC0tLSBTb3V0aGVybiBBcmMgb2YgRGVmb3Jlc3RhdGlvbiAoSGlnaCBGaXJlc3Rvcm0gJiBDbGVhcmluZyBGcm9udGxpbmUpIC0tLVxuICB7IGlkOiAyMiwgbmFtZTogJ1JvbmRvbmlhIEZyb250aWVyJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNDEsIHY6IDAuNTgsIGlubGFuZERlcHRoOiAwLjU4LCBpbml0aWFsQ2Fub3B5OiA2NiB9LFxuICB7IGlkOiAyMywgbmFtZTogJ0p1cnVlbmEgQXJjJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNDksIHY6IDAuNTYsIGlubGFuZERlcHRoOiAwLjUsIGluaXRpYWxDYW5vcHk6IDY4IH0sXG4gIHsgaWQ6IDI0LCBuYW1lOiAnVXBwZXIgWGluZ3UgQXJjJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNTYsIHY6IDAuNTgsIGlubGFuZERlcHRoOiAwLjQ2LCBpbml0aWFsQ2Fub3B5OiA2NCB9LFxuICB7IGlkOiAyNSwgbmFtZTogJ1RvY2FudGlucyBFZGdlJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNjMsIHY6IDAuNTMsIGlubGFuZERlcHRoOiAwLjM1LCBpbml0aWFsQ2Fub3B5OiA2MiB9LFxuICB7IGlkOiAyNiwgbmFtZTogJ01hdG8gR3Jvc3NvIE5vcnRoJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNDcsIHY6IDAuNjQsIGlubGFuZERlcHRoOiAwLjYyLCBpbml0aWFsQ2Fub3B5OiA2MCB9LFxuICB7IGlkOiAyNywgbmFtZTogJ0FyYWd1YWlhIENvcnJpZG9yJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNTUsIHY6IDAuNjYsIGlubGFuZERlcHRoOiAwLjU2LCBpbml0aWFsQ2Fub3B5OiA1OCB9LFxuICB7IGlkOiAyOCwgbmFtZTogJ0NlcnJhZG8gTm9ydGgnLCB6b25lOiAnc291dGhlcm5fYXJjJywgdTogMC42MywgdjogMC42MiwgaW5sYW5kRGVwdGg6IDAuNTIsIGluaXRpYWxDYW5vcHk6IDU2IH0sXG4gIHsgaWQ6IDI5LCBuYW1lOiAnQ2FhdGluZ2EgQm9yZGVyJywgem9uZTogJ3NvdXRoZXJuX2FyYycsIHU6IDAuNzEsIHY6IDAuNTMsIGlubGFuZERlcHRoOiAwLjQyLCBpbml0aWFsQ2Fub3B5OiA1MCB9LFxuXG4gIC8vIC0tLSBJbmxhbmQgJiBTb3V0aGVybiBQbGFpbnMgKERvd25zdHJlYW0gRmx5aW5nLVJpdmVyIFJhaW4gQmFzaW4pIC0tLVxuICB7IGlkOiAzMCwgbmFtZTogJ1NhbnRhIENydXogUGxhaW5zJywgem9uZTogJ2lubGFuZF9wbGFpbnMnLCB1OiAwLjQzLCB2OiAwLjczLCBpbmxhbmREZXB0aDogMC44LCBpbml0aWFsQ2Fub3B5OiA2OCB9LFxuICB7IGlkOiAzMSwgbmFtZTogJ1BhbnRhbmFsIFdldGxhbmRzJywgem9uZTogJ2lubGFuZF9wbGFpbnMnLCB1OiAwLjUxLCB2OiAwLjc0LCBpbmxhbmREZXB0aDogMC43OCwgaW5pdGlhbENhbm9weTogNzIgfSxcbiAgeyBpZDogMzIsIG5hbWU6ICdHb2lhcyBIaWdobGFuZHMnLCB6b25lOiAnaW5sYW5kX3BsYWlucycsIHU6IDAuNjAsIHY6IDAuNzIsIGlubGFuZERlcHRoOiAwLjcyLCBpbml0aWFsQ2Fub3B5OiA2MiB9LFxuICB7IGlkOiAzMywgbmFtZTogJ0dyYW4gQ2hhY28gTm9ydGgnLCB6b25lOiAnaW5sYW5kX3BsYWlucycsIHU6IDAuNDcsIHY6IDAuODMsIGlubGFuZERlcHRoOiAwLjksIGluaXRpYWxDYW5vcHk6IDYwIH0sXG4gIHsgaWQ6IDM0LCBuYW1lOiAnUGFyYW5hIEJhc2luJywgem9uZTogJ2lubGFuZF9wbGFpbnMnLCB1OiAwLjU3LCB2OiAwLjgyLCBpbmxhbmREZXB0aDogMC44OCwgaW5pdGlhbENhbm9weTogNjQgfSxcbiAgeyBpZDogMzUsIG5hbWU6ICdTYW8gUGF1bG8gU2hpZWxkJywgem9uZTogJ2lubGFuZF9wbGFpbnMnLCB1OiAwLjY2LCB2OiAwLjc3LCBpbmxhbmREZXB0aDogMC44NCwgaW5pdGlhbENhbm9weTogNTggfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgUml2ZXJSaWJib25QYXRoIHtcbiAgaWQ6IHN0cmluZztcbiAgLyoqIENvbnRyb2wgcG9pbnRzIGluIG5vcm1hbGl6ZWQgbWFwIGNvb3JkcyAoMC4uMSwgMC4uMSkgKi9cbiAgcG9pbnRzOiBBcnJheTx7IHU6IG51bWJlcjsgdjogbnVtYmVyIH0+O1xuICAvKiogU2VjdG9yIElEcyB0aGF0IGZlZWQgdGhpcyBhdG1vc3BoZXJpYyByaXZlciAqL1xuICBmZWVkZXJTZWN0b3JzOiBudW1iZXJbXTtcbiAgd2lkdGhGYWN0b3I6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBUaHJlZSBtYWpvciBzd2VlcGluZyBhdG1vc3BoZXJpYyBcIkZseWluZyBSaXZlclwiIGNvcnJpZG9yczpcbiAqIEF0bGFudGljIFRyYWRlIFdpbmRzIC0+IEFtYXpvbiBFdmFwb3RyYW5zcGlyYXRpb24gUHVtcCAtPiBBbmRlcyBEZWZsZWN0aW9uIC0+IFNvdXRoZXJuIFBsYWlucyBSYWluXG4gKi9cbmV4cG9ydCBjb25zdCBGTFlJTkdfUklWRVJfUEFUSFM6IFJpdmVyUmliYm9uUGF0aFtdID0gW1xuICB7XG4gICAgaWQ6ICdub3J0aGVybl9qZXQnLFxuICAgIHdpZHRoRmFjdG9yOiAxLjAsXG4gICAgZmVlZGVyU2VjdG9yczogWzEsIDIsIDgsIDksIDcsIDE3LCAxOCwgMTksIDIwLCAyMSwgMzAsIDMzXSxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgdTogMC45NiwgdjogMC4xNCB9LFxuICAgICAgeyB1OiAwLjc2LCB2OiAwLjE5IH0sXG4gICAgICB7IHU6IDAuNTYsIHY6IDAuMjcgfSxcbiAgICAgIHsgdTogMC40MiwgdjogMC4zMSB9LFxuICAgICAgeyB1OiAwLjI5LCB2OiAwLjM4IH0sXG4gICAgICB7IHU6IDAuMjcsIHY6IDAuNTAgfSxcbiAgICAgIHsgdTogMC4zNSwgdjogMC42MiB9LFxuICAgICAgeyB1OiAwLjQzLCB2OiAwLjc0IH0sXG4gICAgICB7IHU6IDAuNDksIHY6IDAuODggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjZW50cmFsX3JpdmVyJyxcbiAgICB3aWR0aEZhY3RvcjogMS4yNSxcbiAgICBmZWVkZXJTZWN0b3JzOiBbMiwgMywgNSwgMTEsIDEwLCAxNCwgMTYsIDE5LCAyMCwgMjIsIDI2LCAzMSwgMzRdLFxuICAgIHBvaW50czogW1xuICAgICAgeyB1OiAwLjk4LCB2OiAwLjI2IH0sXG4gICAgICB7IHU6IDAuNzgsIHY6IDAuMzEgfSxcbiAgICAgIHsgdTogMC42MCwgdjogMC4zOCB9LFxuICAgICAgeyB1OiAwLjQ2LCB2OiAwLjQyIH0sXG4gICAgICB7IHU6IDAuMzQsIHY6IDAuNDcgfSxcbiAgICAgIHsgdTogMC4zMywgdjogMC41NyB9LFxuICAgICAgeyB1OiAwLjQzLCB2OiAwLjY2IH0sXG4gICAgICB7IHU6IDAuNTMsIHY6IDAuNzcgfSxcbiAgICAgIHsgdTogMC41OSwgdjogMC45MCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvdXRoZXJuX2JyYW5jaCcsXG4gICAgd2lkdGhGYWN0b3I6IDAuODgsXG4gICAgZmVlZGVyU2VjdG9yczogWzMsIDQsIDUsIDEyLCAxMywgMTUsIDIzLCAyNCwgMjcsIDMyLCAzNV0sXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHU6IDAuOTYsIHY6IDAuMzcgfSxcbiAgICAgIHsgdTogMC43NiwgdjogMC40MSB9LFxuICAgICAgeyB1OiAwLjYwLCB2OiAwLjQ2IH0sXG4gICAgICB7IHU6IDAuNDksIHY6IDAuNTIgfSxcbiAgICAgIHsgdTogMC40NSwgdjogMC42MSB9LFxuICAgICAgeyB1OiAwLjU1LCB2OiAwLjY5IH0sXG4gICAgICB7IHU6IDAuNjQsIHY6IDAuNzggfSxcbiAgICAgIHsgdTogMC42OSwgdjogMC44NyB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG4vKiogQ29tcHV0ZSBuZWlnaGJvciBsaXN0cyBiYXNlZCBvbiBub3JtYWxpemVkIEV1Y2xpZGVhbiBwcm94aW1pdHkgKGFjY291bnRpbmcgZm9yIDI6MSBhc3BlY3QgcmF0aW8pICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRTZWN0b3JOZWlnaGJvcnMoY29uZmlnczogU2VjdG9yQ29uZmlnW10pOiBNYXA8bnVtYmVyLCBudW1iZXJbXT4ge1xuICBjb25zdCBtYXAgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyW10+KCk7XG4gIGZvciAoY29uc3QgYSBvZiBjb25maWdzKSB7XG4gICAgY29uc3QgbmVpZ2hib3JzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgYiBvZiBjb25maWdzKSB7XG4gICAgICBpZiAoYS5pZCA9PT0gYi5pZCkgY29udGludWU7XG4gICAgICBjb25zdCBkeCA9IChhLnUgLSBiLnUpICogMi4wOyAvLyBhc3BlY3QgMjA0ODoxMDI0ID0gMjoxXG4gICAgICBjb25zdCBkeSA9IGEudiAtIGIudjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA8IDAuMjA1KSB7XG4gICAgICAgIG5laWdoYm9ycy5wdXNoKGIuaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICBtYXAuc2V0KGEuaWQsIG5laWdoYm9ycyk7XG4gIH1cbiAgcmV0dXJuIG1hcDtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgU0VDVE9SX0NPTkZJR1MsIGJ1aWxkU2VjdG9yTmVpZ2hib3JzIH0gZnJvbSAnLi9tYXBEYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgRHVzdFBsdW1lU3RhdGUsXG4gIFNjcmVlblN0YXRlLFxuICBTZWN0b3JTdGF0ZSxcbiAgU2ltRXZlbnRBbGVydCxcbiAgU2ltU25hcHNob3QsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgYWxlcnQ6IChhbGVydDogU2ltRXZlbnRBbGVydCkgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiAncGxhbnQnIHwgJ3JhaW4nIHwgJ3NjYW4nIHwgJ2ZpcmUnIHwgJ3RpcHBpbmcnIHwgJ2R1c3QnIHwgJ21pbGVzdG9uZScgfCAnY2xpY2snKSA9PiB2b2lkO1xuICBzZWN0b3JGeDogKHBheWxvYWQ6IHsgc2VjdG9ySWQ6IG51bWJlcjsga2luZDogJ3BsYW50JyB8ICdyYWluJyB8ICdmaXJlJyB8ICdkdXN0JyB9KSA9PiB2b2lkO1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogU2ltU25hcHNob3QpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFRJUFBJTkdfVEhSRVNIT0xEID0gNDU7XG5jb25zdCBDT1JSSURPUl9DT1NUID0gMTI7XG5jb25zdCBTRUVESU5HX0NPU1QgPSAyMjtcbmNvbnN0IFNBVEVMTElURV9DT1NUID0gMTU7XG5jb25zdCBTRUVESU5HX0NEID0gMi40O1xuY29uc3QgU0FURUxMSVRFX0NEID0gNi4wO1xuY29uc3QgU0FURUxMSVRFX0RVUkFUSU9OID0gMTQuMDtcbmNvbnN0IFNFQ09ORFNfUEVSX1lFQVIgPSAxOC4wOyAvLyAxOHMgcmVhbCB0aW1lID0gMSBlY29sb2dpY2FsIHllYXJcblxuZXhwb3J0IGNsYXNzIEJpb3NwaGVyZVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzZWN0b3JzOiBTZWN0b3JTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkWWVhcnMgPSAwO1xuICBwcml2YXRlIGxhc3RNaWxlc3RvbmVZZWFyID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAxMDA7IC8vIFRpcHBpbmcgc3RhYmlsaXR5ICgwLi4xMDApXG4gIHByaXZhdGUgZW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heEVuZXJneSA9IDEwMDtcblxuICBwcml2YXRlIGFjdGl2ZVRvb2w6IFRvb2xJZCA9ICdjb3JyaWRvcic7XG4gIHByaXZhdGUgc2VlZGluZ0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzYXRlbGxpdGVDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc2F0ZWxsaXRlQWN0aXZlVGltZXIgPSAwO1xuICBwcml2YXRlIHNhdGVsbGl0ZVNjYW5XYXZlID0gMTtcblxuICBwcml2YXRlIGZsdXhCaWxsaW9uVG9ucyA9IDE5LjI7XG4gIHByaXZhdGUgcGVha0ZsdXhCaWxsaW9uVG9ucyA9IDE5LjI7XG4gIHByaXZhdGUgbW9pc3R1cmVSZWN5Y2xpbmdQY3QgPSA4MjtcbiAgcHJpdmF0ZSBkZWZvcmVzdGF0aW9uUGN0ID0gMTQuMDtcbiAgcHJpdmF0ZSBjYXJib25PdXRwdXRNdCA9IDEyMDtcblxuICBwcml2YXRlIGZpcmVzRG91c2VkID0gMDtcbiAgcHJpdmF0ZSBjb3JyaWRvcnNQbGFudGVkID0gMDtcblxuICBwcml2YXRlIGZpcmVTcGF3blRpbWVyID0gNS41O1xuICBwcml2YXRlIHRpcHBpbmdXYXJuQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGR1c3Q6IER1c3RQbHVtZVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgcHJvZ3Jlc3M6IDAsXG4gICAgbmV4dFB1bHNlSW46IDE2LjAsXG4gIH07XG5cbiAgLy8gU2ltcGxlIGRldGVybWluaXN0aWMgUFJORyBmb3IgcmVwcm9kdWNpYmxlIHNpbShzZWNvbmRzKVxuICBwcml2YXRlIHJuZ1N0YXRlID0gMTMzNzQyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5pbml0U2VjdG9ycygpO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIGluaXRTZWN0b3JzKCk6IHZvaWQge1xuICAgIGNvbnN0IG5laWdoYm9yTWFwID0gYnVpbGRTZWN0b3JOZWlnaGJvcnMoU0VDVE9SX0NPTkZJR1MpO1xuICAgIHRoaXMuc2VjdG9ycyA9IFNFQ1RPUl9DT05GSUdTLm1hcCgoY2ZnKSA9PiAoe1xuICAgICAgLi4uY2ZnLFxuICAgICAgbmVpZ2hib3JzOiBuZWlnaGJvck1hcC5nZXQoY2ZnLmlkKSA/PyBbXSxcbiAgICAgIGNhbm9weTogY2ZnLmluaXRpYWxDYW5vcHksXG4gICAgICBtb2lzdHVyZTogTWF0aC5taW4oMTAwLCBjZmcuaW5pdGlhbENhbm9weSAqIDAuOTIgKyAoMSAtIGNmZy5pbmxhbmREZXB0aCkgKiAxNCksXG4gICAgICBidWZmZXI6IGNmZy56b25lID09PSAnY2VudHJhbF9hbWF6b24nID8gMTIgOiAwLFxuICAgICAgZmlyZTogMCxcbiAgICAgIGRyb3VnaHRSaXNrOiBjZmcuem9uZSA9PT0gJ3NvdXRoZXJuX2FyYycgPyAyOCArIChjZmcuaWQgJSA1KSAqIDYgOiA4LFxuICAgICAgcGhvc3Bob3J1czogMCxcbiAgICAgIHJhaW5GeFRpbWVyOiAwLFxuICAgICAgcGxhbnRGeFRpbWVyOiAwLFxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc0MjtcbiAgICB0aGlzLmluaXRTZWN0b3JzKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWRZZWFycyA9IDA7XG4gICAgdGhpcy5sYXN0TWlsZXN0b25lWWVhciA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDEwMDtcbiAgICB0aGlzLmVuZXJneSA9IDEwMDtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAnY29ycmlkb3InO1xuICAgIHRoaXMuc2VlZGluZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnNhdGVsbGl0ZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyID0gMDtcbiAgICB0aGlzLnNhdGVsbGl0ZVNjYW5XYXZlID0gMTtcbiAgICB0aGlzLmZpcmVzRG91c2VkID0gMDtcbiAgICB0aGlzLmNvcnJpZG9yc1BsYW50ZWQgPSAwO1xuICAgIHRoaXMuZmlyZVNwYXduVGltZXIgPSA0LjU7XG4gICAgdGhpcy50aXBwaW5nV2FybkNvb2xkb3duID0gMDtcbiAgICB0aGlzLnBlYWtGbHV4QmlsbGlvblRvbnMgPSAxOS4yO1xuICAgIHRoaXMuZHVzdCA9IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIG5leHRQdWxzZUluOiAxNS4wLFxuICAgIH07XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKDApO1xuICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICB0ZXh0OiAnTU9ERUwgTElWRSBcdTAwQjcgU1VTVEFJTiBNT0lTVFVSRSBSRUNZQ0xJTkcgQUJPVkUgNDUlJyxcbiAgICAgIGtpbmQ6ICdpbmZvJyxcbiAgICAgIGR1cmF0aW9uOiA0LjUsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBhdXNlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKTogdm9pZCB7XG4gICAgaWYgKHRvb2wgPT09ICdzYXRlbGxpdGUnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAvLyBQcmVzc2luZyAzIG9yIGNsaWNraW5nIFNhdC1UcmFjayBpbW1lZGlhdGVseSBmaXJlcyBhIHNhdGVsbGl0ZSBzY2FuIGlmIHJlYWR5IVxuICAgICAgdGhpcy5hY3RpdmVUb29sID0gdG9vbDtcbiAgICAgIGlmICh0aGlzLnNhdGVsbGl0ZUNvb2xkb3duIDw9IDAgJiYgdGhpcy5lbmVyZ3kgPj0gU0FURUxMSVRFX0NPU1QpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyU2F0ZWxsaXRlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRvb2w7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNhdGVsbGl0ZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnNhdGVsbGl0ZUNvb2xkb3duID4gMCB8fCB0aGlzLmVuZXJneSA8IFNBVEVMTElURV9DT1NUKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gU0FURUxMSVRFX0NPU1QpO1xuICAgIHRoaXMuc2F0ZWxsaXRlQ29vbGRvd24gPSBTQVRFTExJVEVfQ0Q7XG4gICAgdGhpcy5zYXRlbGxpdGVBY3RpdmVUaW1lciA9IFNBVEVMTElURV9EVVJBVElPTjtcbiAgICB0aGlzLnNhdGVsbGl0ZVNjYW5XYXZlID0gMDtcblxuICAgIC8vIENvdW50IGhpZ2gtcmlzayBkcm91Z2h0IGhvdHNwb3RzIHJldmVhbGVkXG4gICAgY29uc3QgaG90c3BvdHMgPSB0aGlzLnNlY3RvcnMuZmlsdGVyKChzKSA9PiBzLmZpcmUgPD0gMCAmJiBzLmRyb3VnaHRSaXNrID49IDQ1KS5sZW5ndGg7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnc2NhbicpO1xuICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICB0ZXh0OlxuICAgICAgICBob3RzcG90cyA+IDBcbiAgICAgICAgICA/IGBPUkJJVEFMIFNDQU46ICR7aG90c3BvdHN9IERST1VHSFQgSE9UU1BPVCR7aG90c3BvdHMgPiAxID8gJ1MnIDogJyd9IERFVEVDVEVEICgrMzUlIFRPT0wgQk9PU1QpYFxuICAgICAgICAgIDogJ09SQklUQUwgU0NBTiBBQ1RJVkUgXHUwMEI3IFRFTEVNRVRSWSBMT0NLRUQgKCszNSUgVE9PTCBCT09TVCknLFxuICAgICAga2luZDogJ2luZm8nLFxuICAgICAgZHVyYXRpb246IDQuMCxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlUb29sQXRTZWN0b3Ioc2VjdG9ySWQ6IG51bWJlciwgZXhwbGljaXRUb29sPzogVG9vbElkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0b29sID0gZXhwbGljaXRUb29sID8/IHRoaXMuYWN0aXZlVG9vbDtcbiAgICBjb25zdCBzZWN0b3IgPSB0aGlzLnNlY3RvcnNbc2VjdG9ySWRdO1xuICAgIGlmICghc2VjdG9yKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBzY2FuQm9vc3QgPSB0aGlzLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyID4gMCAmJiBzZWN0b3IuZHJvdWdodFJpc2sgPj0gNDIgPyAxLjM1IDogMS4wO1xuXG4gICAgaWYgKHRvb2wgPT09ICdzYXRlbGxpdGUnKSB7XG4gICAgICByZXR1cm4gdGhpcy50cmlnZ2VyU2F0ZWxsaXRlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdjb3JyaWRvcicpIHtcbiAgICAgIC8vIEF2b2lkIHdhc3RpbmcgZW5lcmd5IG9uIGFuIGFscmVhZHkgbWF4ZWQtb3V0IGx1c2ggYnVmZmVyZWQgc2VjdG9yXG4gICAgICBpZiAoc2VjdG9yLmNhbm9weSA+PSA5NiAmJiBzZWN0b3IuYnVmZmVyID49IDg4ICYmIHNlY3Rvci5maXJlIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICAgIGlmICh0aGlzLmVuZXJneSA8IENPUlJJRE9SX0NPU1QpIHJldHVybiBmYWxzZTtcblxuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIENPUlJJRE9SX0NPU1QpO1xuICAgICAgc2VjdG9yLmJ1ZmZlciA9IE1hdGgubWluKDEwMCwgc2VjdG9yLmJ1ZmZlciArIDU2ICogc2NhbkJvb3N0KTtcbiAgICAgIHNlY3Rvci5jYW5vcHkgPSBNYXRoLm1pbigxMDAsIHNlY3Rvci5jYW5vcHkgKyAyNiAqIHNjYW5Cb29zdCk7XG4gICAgICBzZWN0b3IubW9pc3R1cmUgPSBNYXRoLm1pbigxMDAsIHNlY3Rvci5tb2lzdHVyZSArIDE0ICogc2NhbkJvb3N0KTtcbiAgICAgIHNlY3Rvci5kcm91Z2h0UmlzayA9IE1hdGgubWF4KDAsIHNlY3Rvci5kcm91Z2h0UmlzayAtIDI4ICogc2NhbkJvb3N0KTtcbiAgICAgIGlmIChzZWN0b3IuZmlyZSA+IDApIHtcbiAgICAgICAgc2VjdG9yLmZpcmUgPSBNYXRoLm1heCgwLCBzZWN0b3IuZmlyZSAtIDI0KTtcbiAgICAgIH1cbiAgICAgIHNlY3Rvci5wbGFudEZ4VGltZXIgPSAwLjg1O1xuICAgICAgdGhpcy5jb3JyaWRvcnNQbGFudGVkICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQoMjUgKiBzY2FuQm9vc3QpO1xuXG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdwbGFudCcpO1xuICAgICAgdGhpcy5lbWl0KCdzZWN0b3JGeCcsIHsgc2VjdG9ySWQ6IHNlY3Rvci5pZCwga2luZDogJ3BsYW50JyB9KTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAnc2VlZGluZycpIHtcbiAgICAgIGlmICh0aGlzLnNlZWRpbmdDb29sZG93biA+IDAgfHwgdGhpcy5lbmVyZ3kgPCBTRUVESU5HX0NPU1QpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBTRUVESU5HX0NPU1QpO1xuICAgICAgdGhpcy5zZWVkaW5nQ29vbGRvd24gPSBTRUVESU5HX0NEO1xuXG4gICAgICBsZXQgZG91c2VkQW55ID0gZmFsc2U7XG4gICAgICBjb25zdCB0YXJnZXRzID0gW3NlY3RvciwgLi4uc2VjdG9yLm5laWdoYm9ycy5tYXAoKGlkKSA9PiB0aGlzLnNlY3RvcnNbaWRdKS5maWx0ZXIoQm9vbGVhbildO1xuICAgICAgdGFyZ2V0cy5mb3JFYWNoKChzLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcG93ZXIgPSBpZHggPT09IDAgPyAxLjAgOiAwLjY4O1xuICAgICAgICBjb25zdCBoYWRGaXJlID0gcy5maXJlID4gNTtcbiAgICAgICAgcy5maXJlID0gTWF0aC5tYXgoMCwgcy5maXJlIC0gOTUgKiBwb3dlciAqIHNjYW5Cb29zdCk7XG4gICAgICAgIGlmIChoYWRGaXJlICYmIHMuZmlyZSA8PSA1KSB7XG4gICAgICAgICAgcy5maXJlID0gMDtcbiAgICAgICAgICB0aGlzLmZpcmVzRG91c2VkICs9IDE7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKDkwICogc2NhbkJvb3N0KTtcbiAgICAgICAgICBkb3VzZWRBbnkgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIHMubW9pc3R1cmUgPSBNYXRoLm1pbigxMDAsIHMubW9pc3R1cmUgKyA0NiAqIHBvd2VyICogc2NhbkJvb3N0KTtcbiAgICAgICAgcy5kcm91Z2h0UmlzayA9IE1hdGgubWF4KDAsIHMuZHJvdWdodFJpc2sgLSA1NSAqIHBvd2VyICogc2NhbkJvb3N0KTtcbiAgICAgICAgcy5jYW5vcHkgPSBNYXRoLm1pbigxMDAsIHMuY2Fub3B5ICsgOCAqIHBvd2VyKTtcbiAgICAgICAgcy5yYWluRnhUaW1lciA9IGlkeCA9PT0gMCA/IDIuNiA6IDEuOTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsICdyYWluJyk7XG4gICAgICB0aGlzLmVtaXQoJ3NlY3RvckZ4JywgeyBzZWN0b3JJZDogc2VjdG9yLmlkLCBraW5kOiAncmFpbicgfSk7XG4gICAgICBpZiAoZG91c2VkQW55KSB7XG4gICAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgdGV4dDogYENMT1VELVNFRURJTkcgUkFJTlNUT1JNIERPVVNFRCBGSVJFU1RPUk0gSU4gJHtzZWN0b3IubmFtZS50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICAgICAga2luZDogJ2luZm8nLFxuICAgICAgICAgIGR1cmF0aW9uOiAzLjIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIGlmIChjbGFtcGVkRHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIGlkbGUgYW5pbWF0aW9uIHRpbWVycyBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHVzdC5uZXh0UHVsc2VJbiAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5kdXN0Lm5leHRQdWxzZUluIDw9IDAgJiYgIXRoaXMuZHVzdC5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5kdXN0LmFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZHVzdC5wcm9ncmVzcyA9IDA7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kdXN0LmFjdGl2ZSkge1xuICAgICAgICB0aGlzLmR1c3QucHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMC4xMTtcbiAgICAgICAgaWYgKHRoaXMuZHVzdC5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5kdXN0LmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZHVzdC5wcm9ncmVzcyA9IDA7XG4gICAgICAgICAgdGhpcy5kdXN0Lm5leHRQdWxzZUluID0gMTQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gQ29vbGRvd25zICYgdGltZXJzXG4gICAgdGhpcy5zZWVkaW5nQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNlZWRpbmdDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgdGhpcy5zYXRlbGxpdGVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc2F0ZWxsaXRlQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICAgIHRoaXMuc2F0ZWxsaXRlQWN0aXZlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICBpZiAodGhpcy5zYXRlbGxpdGVTY2FuV2F2ZSA8IDEpIHtcbiAgICAgIHRoaXMuc2F0ZWxsaXRlU2NhbldhdmUgPSBNYXRoLm1pbigxLCB0aGlzLnNhdGVsbGl0ZVNjYW5XYXZlICsgY2xhbXBlZER0ICogMC42Mik7XG4gICAgfVxuICAgIHRoaXMudGlwcGluZ1dhcm5Db29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMudGlwcGluZ1dhcm5Db29sZG93biAtIGNsYW1wZWREdCk7XG5cbiAgICAvLyBZZWFyICYgU2Vhc29uIHByb2dyZXNzaW9uXG4gICAgdGhpcy5lbGFwc2VkWWVhcnMgKz0gY2xhbXBlZER0IC8gU0VDT05EU19QRVJfWUVBUjtcbiAgICBjb25zdCBtb250aEZyYWMgPSAodGhpcy5lbGFwc2VkWWVhcnMgJSAxKSAqIDEyO1xuICAgIGNvbnN0IGlzRHJ5U2Vhc29uID0gbW9udGhGcmFjID49IDUgJiYgbW9udGhGcmFjIDwgMTA7IC8vIEp1bi1PY3QgZHJ5IHNlYXNvblxuXG4gICAgLy8gRXNjYWxhdGluZyBjbGltYXRlICYgZGVmb3Jlc3RhdGlvbiB3YXZlIHByZXNzdXJlIHdpdGggZGVjYWRlc1xuICAgIGNvbnN0IGRpZmZpY3VsdHkgPSAxICsgTWF0aC5taW4oMi4yLCB0aGlzLmVsYXBzZWRZZWFycyAqIDAuMDg1KTtcblxuICAgIC8vIDUtWWVhciAmIERlY2FkZSBNaWxlc3RvbmVzXG4gICAgY29uc3QgbWlsZXN0b25lU3RlcCA9IE1hdGguZmxvb3IodGhpcy5lbGFwc2VkWWVhcnMgLyA1KSAqIDU7XG4gICAgaWYgKG1pbGVzdG9uZVN0ZXAgPj0gNSAmJiBtaWxlc3RvbmVTdGVwID4gdGhpcy5sYXN0TWlsZXN0b25lWWVhcikge1xuICAgICAgdGhpcy5sYXN0TWlsZXN0b25lWWVhciA9IG1pbGVzdG9uZVN0ZXA7XG4gICAgICBjb25zdCBpc0RlY2FkZSA9IG1pbGVzdG9uZVN0ZXAgJSAxMCA9PT0gMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gaXNEZWNhZGUgPyA2MDAgOiAzMDA7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIDMwKTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ21pbGVzdG9uZScpO1xuICAgICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgdGV4dDogaXNEZWNhZGVcbiAgICAgICAgICA/IGBERUNBREUgTUlMRVNUT05FICgkezIwMjUgKyBtaWxlc3RvbmVTdGVwfSkgXHUwMEI3IEZMWUlORyBSSVZFUlMgU1VTVEFJTkVEICgrNjAwIFBUUylgXG4gICAgICAgICAgOiBgJHttaWxlc3RvbmVTdGVwfS1ZRUFSIE1JTEVTVE9ORSBcdTAwQjcgQ0FOT1BZIEVOR0lORSBJTlRBQ1QgKCszMDAgUFRTKWAsXG4gICAgICAgIGtpbmQ6ICdtaWxlc3RvbmUnLFxuICAgICAgICBkdXJhdGlvbjogNC41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2FoYXJhbiBEdXN0IFBob3NwaG9ydXMgRmVydGlsaXphdGlvbiBQdWxzZXNcbiAgICBpZiAoIXRoaXMuZHVzdC5hY3RpdmUpIHtcbiAgICAgIHRoaXMuZHVzdC5uZXh0UHVsc2VJbiAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5kdXN0Lm5leHRQdWxzZUluIDw9IDApIHtcbiAgICAgICAgdGhpcy5kdXN0LmFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZHVzdC5wcm9ncmVzcyA9IDA7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2R1c3QnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICB0ZXh0OiAnU0FIQVJBTiBEVVNUIFBMVU1FIEFSUklWSU5HIFx1MDBCNyBQSE9TUEhPUlVTIEZFUlRJTElaQVRJT04gQk9PU1QnLFxuICAgICAgICAgIGtpbmQ6ICdkdXN0JyxcbiAgICAgICAgICBkdXJhdGlvbjogNC41LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kdXN0LnByb2dyZXNzICs9IGNsYW1wZWREdCAqIDAuMTE1OyAvLyB+OC43IHNlY29uZHMgc3dlZXBcbiAgICAgIC8vIEFwcGx5IHBob3NwaG9ydXMgZmVydGlsaXphdGlvbiBhcyBwbHVtZSBzd2VlcHMgTkUgLT4gU1cgYWNyb3NzIHNlY3RvcnNcbiAgICAgIGNvbnN0IGZyb250VSA9IDAuOTIgLSB0aGlzLmR1c3QucHJvZ3Jlc3MgKiAwLjcyO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2VjdG9ycykge1xuICAgICAgICBpZiAoTWF0aC5hYnMocy51IC0gZnJvbnRVKSA8IDAuMTQgJiYgcy5maXJlIDw9IDE1KSB7XG4gICAgICAgICAgcy5waG9zcGhvcnVzID0gTWF0aC5taW4oMTAwLCBzLnBob3NwaG9ydXMgKyBjbGFtcGVkRHQgKiA2OCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmR1c3QucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmR1c3QuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHVzdC5wcm9ncmVzcyA9IDA7XG4gICAgICAgIHRoaXMuZHVzdC5uZXh0UHVsc2VJbiA9IDIyLjAgKyB0aGlzLnJhbmQoKSAqIDUuMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFbmVyZ3kgcmVnZW5lcmF0aW9uIChib29zdGVkIGJ5IGhlYWx0aHkgbW9pc3R1cmUgcmVjeWNsaW5nICYgZHVzdClcbiAgICBjb25zdCByZWdlblJhdGUgPSA2LjIgKyAodGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCAvIDEwMCkgKiA0LjAgKyAodGhpcy5kdXN0LmFjdGl2ZSA/IDIuNSA6IDApO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgcmVnZW5SYXRlICogY2xhbXBlZER0KTtcblxuICAgIC8vIFVwZGF0ZSBlYWNoIHNlY3RvclxuICAgIGxldCBhY3RpdmVGaXJlcyA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2VjdG9ycykge1xuICAgICAgaWYgKHMucmFpbkZ4VGltZXIgPiAwKSBzLnJhaW5GeFRpbWVyID0gTWF0aC5tYXgoMCwgcy5yYWluRnhUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICBpZiAocy5wbGFudEZ4VGltZXIgPiAwKSBzLnBsYW50RnhUaW1lciA9IE1hdGgubWF4KDAsIHMucGxhbnRGeFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIGlmIChzLnBob3NwaG9ydXMgPiAwKSBzLnBob3NwaG9ydXMgPSBNYXRoLm1heCgwLCBzLnBob3NwaG9ydXMgLSBjbGFtcGVkRHQgKiA2LjUpO1xuXG4gICAgICAvLyBDb21wdXRlIGluY29taW5nIG1vaXN0dXJlIGZyb20gQXRsYW50aWMgdHJhZGUgd2luZHMgKyB1cHN0cmVhbSBuZWlnaGJvcnNcbiAgICAgIGNvbnN0IGF0bGFudGljU3VwcGx5ID0gTWF0aC5tYXgoMCwgMSAtIHMuaW5sYW5kRGVwdGggKiAxLjE1KSAqIDk1O1xuICAgICAgbGV0IG5laWdoYm9yTW9pc3R1cmUgPSAwO1xuICAgICAgbGV0IG5laWdoYm9yQ291bnQgPSAwO1xuICAgICAgZm9yIChjb25zdCBuaWQgb2Ygcy5uZWlnaGJvcnMpIHtcbiAgICAgICAgY29uc3QgbmIgPSB0aGlzLnNlY3RvcnNbbmlkXTtcbiAgICAgICAgaWYgKCFuYikgY29udGludWU7XG4gICAgICAgIC8vIFVwc3RyZWFtIG5laWdoYm9ycyAoZWFzdC9ub3J0aGVhc3QpIGNvbnRyaWJ1dGUgbW9yZSBtb2lzdHVyZVxuICAgICAgICBjb25zdCB1cHN0cmVhbVdlaWdodCA9IG5iLnUgPiBzLnUgLSAwLjAyID8gMS4zNSA6IDAuNztcbiAgICAgICAgbmVpZ2hib3JNb2lzdHVyZSArPSBuYi5tb2lzdHVyZSAqICgwLjQ1ICsgMC41NSAqIChuYi5jYW5vcHkgLyAxMDApKSAqIHVwc3RyZWFtV2VpZ2h0O1xuICAgICAgICBuZWlnaGJvckNvdW50ICs9IHVwc3RyZWFtV2VpZ2h0O1xuICAgICAgfVxuICAgICAgY29uc3QgYXZnTmVpZ2hib3JNb2lzdHVyZSA9IG5laWdoYm9yQ291bnQgPiAwID8gbmVpZ2hib3JNb2lzdHVyZSAvIG5laWdoYm9yQ291bnQgOiA2NTtcblxuICAgICAgLy8gTG9jYWwgZXZhcG90cmFuc3BpcmF0aW9uIHNlbGYtcHVtcGluZyArIHBob3NwaG9ydXMgYm9vc3RcbiAgICAgIGNvbnN0IGV2YXBCb29zdCA9IChzLmNhbm9weSAvIDEwMCkgKiAyNiArIChzLmJ1ZmZlciAvIDEwMCkgKiAxMCArIChzLnBob3NwaG9ydXMgLyAxMDApICogMTY7XG4gICAgICBjb25zdCBkcnlQZW5hbHR5ID0gaXNEcnlTZWFzb24gPyAxMiAqIGRpZmZpY3VsdHkgOiAwO1xuICAgICAgY29uc3QgZmlyZVBlbmFsdHkgPSAocy5maXJlIC8gMTAwKSAqIDQ1O1xuICAgICAgY29uc3QgdGFyZ2V0TW9pc3R1cmUgPSBNYXRoLm1heChcbiAgICAgICAgNSxcbiAgICAgICAgTWF0aC5taW4oMTAwLCBNYXRoLm1heChhdGxhbnRpY1N1cHBseSwgYXZnTmVpZ2hib3JNb2lzdHVyZSkgKiAwLjc2ICsgZXZhcEJvb3N0IC0gZHJ5UGVuYWx0eSAtIGZpcmVQZW5hbHR5KVxuICAgICAgKTtcbiAgICAgIHMubW9pc3R1cmUgKz0gKHRhcmdldE1vaXN0dXJlIC0gcy5tb2lzdHVyZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAwLjkpO1xuXG4gICAgICAvLyBEZWZvcmVzdGF0aW9uIC8gY2xlYXJpbmcgcHJlc3N1cmUgKHN0cm9uZ2VzdCBpbiBTb3V0aGVybiBBcmMgJiB1bmJ1ZmZlcmVkIGVkZ2VzKVxuICAgICAgY29uc3Qgem9uZVByZXNzdXJlID1cbiAgICAgICAgcy56b25lID09PSAnc291dGhlcm5fYXJjJ1xuICAgICAgICAgID8gMS42NVxuICAgICAgICAgIDogcy56b25lID09PSAnaW5sYW5kX3BsYWlucydcbiAgICAgICAgICA/IDAuOTVcbiAgICAgICAgICA6IHMuem9uZSA9PT0gJ2F0bGFudGljX2dhdGV3YXknXG4gICAgICAgICAgPyAwLjY1XG4gICAgICAgICAgOiAwLjQyO1xuICAgICAgY29uc3QgYnVmZmVyU2hpZWxkID0gMSAtIChzLmJ1ZmZlciAvIDEwMCkgKiAwLjgyO1xuICAgICAgY29uc3QgY2xlYXJpbmdEcmFpbiA9IHpvbmVQcmVzc3VyZSAqIGRpZmZpY3VsdHkgKiBidWZmZXJTaGllbGQgKiAoaXNEcnlTZWFzb24gPyAxLjI1IDogMC43OCk7XG5cbiAgICAgIC8vIE5hdHVyYWwgY2Fub3B5IHJlY292ZXJ5IHdoZW4gbW9pc3R1cmUgaXMgcmljaCBvciBwaG9zcGhvcnVzIGJvb3N0ZWRcbiAgICAgIGNvbnN0IHJlY292ZXJ5ID1cbiAgICAgICAgcy5maXJlIDw9IDBcbiAgICAgICAgICA/IChzLm1vaXN0dXJlID4gNTggPyAocy5tb2lzdHVyZSAtIDU4KSAqIDAuMDQ1IDogMCkgKyAocy5waG9zcGhvcnVzIC8gMTAwKSAqIDMuOFxuICAgICAgICAgIDogMDtcblxuICAgICAgLy8gU2F2YW5uaXphdGlvbiBmZWVkYmFjayB3aGVuIG1vaXN0dXJlIGRyb3BzIHZlcnkgbG93XG4gICAgICBjb25zdCBkcm91Z2h0RGVjYXkgPSBzLm1vaXN0dXJlIDwgMzggPyAoMzggLSBzLm1vaXN0dXJlKSAqIDAuMDg1IDogMDtcblxuICAgICAgcy5jYW5vcHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHMuY2Fub3B5ICsgKHJlY292ZXJ5IC0gY2xlYXJpbmdEcmFpbiAtIGRyb3VnaHREZWNheSkgKiBjbGFtcGVkRHQpKTtcblxuICAgICAgLy8gQnVmZmVyIHNsb3dseSB3ZWFycyBkb3duIHVuZGVyIHByZXNzdXJlL2ZpcmVcbiAgICAgIGlmIChzLmJ1ZmZlciA+IDApIHtcbiAgICAgICAgcy5idWZmZXIgPSBNYXRoLm1heCgwLCBzLmJ1ZmZlciAtICgwLjY1ICsgKHMuZmlyZSA+IDAgPyA0LjUgOiAwKSkgKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcm91Z2h0IHJpc2sgYnVpbGR1cCAocHJlZGljdGFibGUgdmlhIFNhdGVsbGl0ZSBUcmFja2luZyEpXG4gICAgICBpZiAocy5maXJlIDw9IDApIHtcbiAgICAgICAgY29uc3Qgcmlza0dhaW4gPVxuICAgICAgICAgIE1hdGgubWF4KDAsIDU4IC0gcy5tb2lzdHVyZSkgKiAwLjIyICogKGlzRHJ5U2Vhc29uID8gMS41NSA6IDAuNykgKiBkaWZmaWN1bHR5ICogYnVmZmVyU2hpZWxkICtcbiAgICAgICAgICAocy56b25lID09PSAnc291dGhlcm5fYXJjJyA/IDIuNCAqIGRpZmZpY3VsdHkgKiBidWZmZXJTaGllbGQgOiAwLjUpO1xuICAgICAgICBjb25zdCByaXNrQ29vbCA9IHMubW9pc3R1cmUgPiA2NiA/IChzLm1vaXN0dXJlIC0gNjYpICogMC4zNSA6IDA7XG4gICAgICAgIHMuZHJvdWdodFJpc2sgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHMuZHJvdWdodFJpc2sgKyAocmlza0dhaW4gLSByaXNrQ29vbCkgKiBjbGFtcGVkRHQpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZUZpcmVzICs9IDE7XG4gICAgICAgIC8vIE1lZ2EgRmlyZXN0b3JtIGJ1cm5zIGNhbm9weSAmIHNwcmVhZHMgdG8gZHJ5IG5laWdoYm9yc1xuICAgICAgICBzLmNhbm9weSA9IE1hdGgubWF4KDAsIHMuY2Fub3B5IC0gKDYuOCArIHMuZmlyZSAqIDAuMDUpICogY2xhbXBlZER0KTtcbiAgICAgICAgcy5tb2lzdHVyZSA9IE1hdGgubWF4KDAsIHMubW9pc3R1cmUgLSA4LjUgKiBjbGFtcGVkRHQpO1xuXG4gICAgICAgIC8vIFNwcmVhZCB0byBhZGphY2VudCB1bmJ1ZmZlcmVkIGRyeSBzZWN0b3JzXG4gICAgICAgIGZvciAoY29uc3QgbmlkIG9mIHMubmVpZ2hib3JzKSB7XG4gICAgICAgICAgY29uc3QgbmIgPSB0aGlzLnNlY3RvcnNbbmlkXTtcbiAgICAgICAgICBpZiAoIW5iIHx8IG5iLmZpcmUgPiAwKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCByZXNpc3QgPSAxIC0gKG5iLmJ1ZmZlciAvIDEwMCkgKiAwLjg4O1xuICAgICAgICAgIGlmIChuYi5tb2lzdHVyZSA8IDY4ICYmIHJlc2lzdCA+IDAuMikge1xuICAgICAgICAgICAgbmIuZHJvdWdodFJpc2sgPSBNYXRoLm1pbigxMDAsIG5iLmRyb3VnaHRSaXNrICsgKDcuNSAqIHJlc2lzdCAqIChzLmZpcmUgLyAxMDApKSAqIGNsYW1wZWREdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSBuYXR1cmFsbHkgZGVjYXlzIHNsb3dseSBpZiBmdWVsIChjYW5vcHkpIGlzIGV4aGF1c3RlZCBvciBtb2lzdHVyZSBpcyBoaWdoXG4gICAgICAgIGNvbnN0IGV4dGluZ3Vpc2hSYXRlID0gcy5jYW5vcHkgPCA2ID8gMTIgOiBzLm1vaXN0dXJlID4gNzIgPyA4IDogMC44O1xuICAgICAgICBzLmZpcmUgPSBNYXRoLm1heCgwLCBzLmZpcmUgLSBleHRpbmd1aXNoUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTWVnYSBGaXJlc3Rvcm0gaWduaXRpb24gY2hlY2tcbiAgICB0aGlzLmZpcmVTcGF3blRpbWVyIC09IGNsYW1wZWREdCAqIChpc0RyeVNlYXNvbiA/IDEuMzUgOiAwLjg1KSAqIE1hdGgubWluKDEuOCwgZGlmZmljdWx0eSk7XG4gICAgY29uc3QgbWF4Q29uY3VycmVudEZpcmVzID0gTWF0aC5taW4oNSwgMiArIE1hdGguZmxvb3IodGhpcy5lbGFwc2VkWWVhcnMgLyA2KSk7XG4gICAgaWYgKHRoaXMuZmlyZVNwYXduVGltZXIgPD0gMCAmJiBhY3RpdmVGaXJlcyA8IG1heENvbmN1cnJlbnRGaXJlcykge1xuICAgICAgLy8gUGljayB0aGUgaGlnaGVzdCBkcm91Z2h0UmlzayBzZWN0b3IgKGFib3ZlIHRocmVzaG9sZCkgc28gU2F0ZWxsaXRlIFRyYWNraW5nIHRydWx5IHByZWRpY3RzIGl0IVxuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuc2VjdG9yc1xuICAgICAgICAuZmlsdGVyKChzKSA9PiBzLmZpcmUgPD0gMCAmJiBzLmNhbm9weSA+IDE0ICYmIHMuZHJvdWdodFJpc2sgPj0gNDgpXG4gICAgICAgIC5zb3J0KChhLCBiKSA9PiBiLmRyb3VnaHRSaXNrIC0gYS5kcm91Z2h0Umlzayk7XG5cbiAgICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gY2FuZGlkYXRlc1swXTtcbiAgICAgICAgdGFyZ2V0LmZpcmUgPSA3OCArIHRoaXMucmFuZCgpICogMjI7XG4gICAgICAgIHRhcmdldC5kcm91Z2h0UmlzayA9IDA7XG4gICAgICAgIHRoaXMuZmlyZVNwYXduVGltZXIgPSBNYXRoLm1heCg0LjUsIDkuMiAtIHRoaXMuZWxhcHNlZFllYXJzICogMC4yNSk7XG4gICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2ZpcmUnKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWN0b3JGeCcsIHsgc2VjdG9ySWQ6IHRhcmdldC5pZCwga2luZDogJ2ZpcmUnIH0pO1xuICAgICAgICB0aGlzLmVtaXQoJ2FsZXJ0Jywge1xuICAgICAgICAgIHRleHQ6IGBNRUdBIEZJUkVTVE9STSBJR05JVEVEIElOICR7dGFyZ2V0Lm5hbWUudG9VcHBlckNhc2UoKX0gXHUwMEI3IERFUExPWSBDTE9VRC1TRUVESU5HIWAsXG4gICAgICAgICAga2luZDogJ2ZpcmUnLFxuICAgICAgICAgIGR1cmF0aW9uOiA0LjAsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQnVpbGQgdXAgZHJvdWdodCByaXNrIHNsaWdodGx5IG9uIGEgdnVsbmVyYWJsZSBmcm9udGllciBzZWN0b3Igc28gdGVuc2lvbiBzdGF5cyBlbmdhZ2luZ1xuICAgICAgICBjb25zdCBmcm9udGllciA9IHRoaXMuc2VjdG9ycy5maWx0ZXIoKHMpID0+IHMuZmlyZSA8PSAwICYmIHMuem9uZSA9PT0gJ3NvdXRoZXJuX2FyYycpO1xuICAgICAgICBpZiAoZnJvbnRpZXIubGVuZ3RoID4gMCkge1xuICAgICAgICAgIGNvbnN0IHBpY2sgPSBmcm9udGllcltNYXRoLmZsb29yKHRoaXMucmFuZCgpICogZnJvbnRpZXIubGVuZ3RoKV07XG4gICAgICAgICAgcGljay5kcm91Z2h0UmlzayA9IE1hdGgubWluKDk1LCBwaWNrLmRyb3VnaHRSaXNrICsgMjQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZmlyZVNwYXduVGltZXIgPSAzLjI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKGNsYW1wZWREdCk7XG5cbiAgICAvLyBTY29yZSB0aWNrcyB1cCB3aGlsZSBzdXN0YWluaW5nIGZseWluZyByaXZlcnMgYWJvdmUgdGhyZXNob2xkXG4gICAgaWYgKHRoaXMubW9pc3R1cmVSZWN5Y2xpbmdQY3QgPj0gVElQUElOR19USFJFU0hPTEQpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gY2xhbXBlZER0ICogKDYgKyAodGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCAtIFRJUFBJTkdfVEhSRVNIT0xEKSAqIDAuMzIpO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKDEwMCwgdGhpcy5saXZlcyArIGNsYW1wZWREdCAqIDQuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEJlbG93IHRoZSA0NSUgU2F2YW5uYSBUaXBwaW5nIFRocmVzaG9sZCEgRW5naW5lIHN0YWxsaW5nIVxuICAgICAgY29uc3QgZGVmaWNpdCA9IFRJUFBJTkdfVEhSRVNIT0xEIC0gdGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdDtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gKDUuNSArIGRlZmljaXQgKiAwLjQ1KSAqIGNsYW1wZWREdCk7XG4gICAgICBpZiAodGhpcy50aXBwaW5nV2FybkNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy50aXBwaW5nV2FybkNvb2xkb3duID0gMy41O1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICd0aXBwaW5nJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgdGV4dDogJ1dBUk5JTkc6IEJFTE9XIDQ1JSBUSVBQSU5HIFRIUkVTSE9MRCBcdTAwQjcgRkxZSU5HIFJJVkVSUyBTVEFMTElORyEnLFxuICAgICAgICAgIGtpbmQ6ICdmaXJlJyxcbiAgICAgICAgICBkdXJhdGlvbjogMy4yLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsICd0aXBwaW5nJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWV0cmljcyhfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCB0b3RhbENhbm9weSA9IDA7XG4gICAgbGV0IHRvdGFsTW9pc3R1cmUgPSAwO1xuICAgIGxldCB0b3RhbEZpcmUgPSAwO1xuICAgIGxldCB0b3RhbFBob3NwaG9ydXMgPSAwO1xuICAgIGxldCB0b3RhbEJ1ZmZlciA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zZWN0b3JzKSB7XG4gICAgICB0b3RhbENhbm9weSArPSBzLmNhbm9weTtcbiAgICAgIHRvdGFsTW9pc3R1cmUgKz0gcy5tb2lzdHVyZTtcbiAgICAgIHRvdGFsRmlyZSArPSBzLmZpcmU7XG4gICAgICB0b3RhbFBob3NwaG9ydXMgKz0gcy5waG9zcGhvcnVzO1xuICAgICAgdG90YWxCdWZmZXIgKz0gcy5idWZmZXI7XG4gICAgfVxuXG4gICAgY29uc3QgbiA9IHRoaXMuc2VjdG9ycy5sZW5ndGggfHwgMTtcbiAgICBjb25zdCBhdmdDYW5vcHkgPSB0b3RhbENhbm9weSAvIG47XG4gICAgY29uc3QgYXZnTW9pc3R1cmUgPSB0b3RhbE1vaXN0dXJlIC8gbjtcbiAgICBjb25zdCBhdmdQaG9zcGhvcnVzID0gdG90YWxQaG9zcGhvcnVzIC8gbjtcbiAgICBjb25zdCBhdmdCdWZmZXIgPSB0b3RhbEJ1ZmZlciAvIG47XG5cbiAgICAvLyBDb250aW5lbnRhbCBNb2lzdHVyZSBSZWN5Y2xpbmcgJSAoY29yZSBtZXRyaWMgdnMgNDUlIHRpcHBpbmcgdGhyZXNob2xkKVxuICAgIGNvbnN0IHJhd1JlY3ljbGluZyA9XG4gICAgICBhdmdDYW5vcHkgKiAwLjUyICtcbiAgICAgIGF2Z01vaXN0dXJlICogMC40MiArXG4gICAgICBhdmdCdWZmZXIgKiAwLjA4ICtcbiAgICAgIGF2Z1Bob3NwaG9ydXMgKiAwLjA4IC1cbiAgICAgICh0b3RhbEZpcmUgLyBuKSAqIDAuNDU7XG4gICAgdGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgcmF3UmVjeWNsaW5nKSk7XG5cbiAgICAvLyBFdmFwb3RyYW5zcGlyYXRpb24gRmx1eCBpbiBCaWxsaW9uIFRvbnMgLyBEYXkgKHJlYWwgQW1hem9uIH4yMCBCdC9kYXkpXG4gICAgdGhpcy5mbHV4QmlsbGlvblRvbnMgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICAodGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCAvIDEwMCkgKiAyMy4yICsgKGF2Z1Bob3NwaG9ydXMgLyAxMDApICogMi40XG4gICAgKTtcbiAgICBpZiAodGhpcy5mbHV4QmlsbGlvblRvbnMgPiB0aGlzLnBlYWtGbHV4QmlsbGlvblRvbnMpIHtcbiAgICAgIHRoaXMucGVha0ZsdXhCaWxsaW9uVG9ucyA9IHRoaXMuZmx1eEJpbGxpb25Ub25zO1xuICAgIH1cblxuICAgIC8vIERlZm9yZXN0YXRpb24gJSAoaW52ZXJzZSBvZiBjYW5vcHkgaGVhbHRoKVxuICAgIHRoaXMuZGVmb3Jlc3RhdGlvblBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgMTAwIC0gYXZnQ2Fub3B5KSk7XG5cbiAgICAvLyBDYXJib24gT3V0cHV0IChNdCBDTzIveXIpIHNwaWtlcyBzdHJvbmdseSBkdXJpbmcgYWN0aXZlIG1lZ2EgZmlyZXN0b3JtcyBhbmQgZGVmb3Jlc3RhdGlvblxuICAgIHRoaXMuY2FyYm9uT3V0cHV0TXQgPSBNYXRoLnJvdW5kKFxuICAgICAgNjUgKyB0aGlzLmRlZm9yZXN0YXRpb25QY3QgKiA0LjIgKyB0b3RhbEZpcmUgKiAxLjlcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbVNuYXBzaG90IHtcbiAgICBjb25zdCBtb250aEluZGV4ID0gTWF0aC5mbG9vcigodGhpcy5lbGFwc2VkWWVhcnMgJSAxKSAqIDEyKTtcbiAgICBjb25zdCBzZWFzb246ICdXRVQnIHwgJ0RSWScgPSBtb250aEluZGV4ID49IDUgJiYgbW9udGhJbmRleCA8IDEwID8gJ0RSWScgOiAnV0VUJztcbiAgICBjb25zdCBmaXJlc3Rvcm1Db3VudCA9IHRoaXMuc2VjdG9ycy5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgKHMuZmlyZSA+IDUgPyAxIDogMCksIDApO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5yb3VuZCh0aGlzLmxpdmVzKSxcbiAgICAgIHllYXI6IDIwMjUgKyBNYXRoLmZsb29yKHRoaXMuZWxhcHNlZFllYXJzKSxcbiAgICAgIHllYXJzU3VzdGFpbmVkOiBOdW1iZXIodGhpcy5lbGFwc2VkWWVhcnMudG9GaXhlZCgxKSksXG4gICAgICBtb250aEluZGV4LFxuICAgICAgc2Vhc29uLFxuICAgICAgZmx1eEJpbGxpb25Ub25zOiBOdW1iZXIodGhpcy5mbHV4QmlsbGlvblRvbnMudG9GaXhlZCgxKSksXG4gICAgICBwZWFrRmx1eEJpbGxpb25Ub25zOiBOdW1iZXIodGhpcy5wZWFrRmx1eEJpbGxpb25Ub25zLnRvRml4ZWQoMSkpLFxuICAgICAgbW9pc3R1cmVSZWN5Y2xpbmdQY3Q6IE1hdGgucm91bmQodGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCksXG4gICAgICB0aXBwaW5nVGhyZXNob2xkUGN0OiBUSVBQSU5HX1RIUkVTSE9MRCxcbiAgICAgIGRlZm9yZXN0YXRpb25QY3Q6IE51bWJlcih0aGlzLmRlZm9yZXN0YXRpb25QY3QudG9GaXhlZCgxKSksXG4gICAgICBjYXJib25PdXRwdXRNdDogdGhpcy5jYXJib25PdXRwdXRNdCxcbiAgICAgIGVuZXJneTogTWF0aC5mbG9vcih0aGlzLmVuZXJneSksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMubWF4RW5lcmd5LFxuICAgICAgYWN0aXZlVG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgc2VlZGluZ0Nvb2xkb3duOiBOdW1iZXIodGhpcy5zZWVkaW5nQ29vbGRvd24udG9GaXhlZCgyKSksXG4gICAgICBzZWVkaW5nTWF4Q29vbGRvd246IFNFRURJTkdfQ0QsXG4gICAgICBzYXRlbGxpdGVDb29sZG93bjogTnVtYmVyKHRoaXMuc2F0ZWxsaXRlQ29vbGRvd24udG9GaXhlZCgyKSksXG4gICAgICBzYXRlbGxpdGVNYXhDb29sZG93bjogU0FURUxMSVRFX0NELFxuICAgICAgc2F0ZWxsaXRlQWN0aXZlVGltZXI6IE51bWJlcih0aGlzLnNhdGVsbGl0ZUFjdGl2ZVRpbWVyLnRvRml4ZWQoMSkpLFxuICAgICAgc2F0ZWxsaXRlU2NhbldhdmU6IHRoaXMuc2F0ZWxsaXRlU2NhbldhdmUsXG4gICAgICBmaXJlc3Rvcm1Db3VudCxcbiAgICAgIGZpcmVzRG91c2VkOiB0aGlzLmZpcmVzRG91c2VkLFxuICAgICAgY29ycmlkb3JzUGxhbnRlZDogdGhpcy5jb3JyaWRvcnNQbGFudGVkLFxuICAgICAgZHVzdDogeyAuLi50aGlzLmR1c3QgfSxcbiAgICAgIGluVGlwcGluZ0RhbmdlcjogdGhpcy5tb2lzdHVyZVJlY3ljbGluZ1BjdCA8IFRJUFBJTkdfVEhSRVNIT0xELFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgICAgZW5lcmd5OiBNYXRoLmZsb29yKHRoaXMuZW5lcmd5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QUFBQSxNQUNoRTtBQUNBLDRCQUFzQixXQUFXO0FBQUEsSUFDbkM7QUFDQSwwQkFBc0IsV0FBVztBQUdqQyxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxJQUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksVUFBVSxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsVUFBVTtBQUNSLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXLE1BQWM7QUFDdkIsWUFBSSxXQUFXLElBQUk7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLGVBQU8sSUFBSSxpQkFBaUI7QUFBQSxNQUM5QjtBQUFBLE1BQ0Esa0JBQWtCLFVBQWtCLE1BQWU7QUFDakQsZUFBTyxJQUFJLGtCQUFrQixVQUFVLElBQUk7QUFBQSxNQUM3QztBQUFBLE1BQ0EsYUFBYTtBQUNYLGVBQU8sSUFBSTtBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
