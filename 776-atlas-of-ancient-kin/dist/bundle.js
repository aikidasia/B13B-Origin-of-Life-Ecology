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

  // ../tmp/pf-build-phaser-shim-WMim66/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-WMim66/phaser-global-shim.cjs"(exports, module) {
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
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "atlas_ancient_kin_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/atlas_ambient.mp3",
          click: "assets/audio/click.wav",
          migrate: "assets/audio/migrate.wav",
          encounter: "assets/audio/encounter.wav",
          trade: "assets/audio/trade.wav",
          hearth: "assets/audio/hearth.wav",
          crisis: "assets/audio/crisis.wav",
          era: "assets/audio/era.wav",
          victory: "assets/audio/victory.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    play(key, rate = 1) {
      this.manager.unlock();
      this.manager.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/scenes/AtlasScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var TARGET_HEARTHS = 4;
  var TOOLS = {
    hand_axe: {
      id: "hand_axe",
      name: "Acheulean Hand Axe",
      desc: "Teardrop stone biface for heavy woodworking and butchery."
    },
    flake_blade: {
      id: "flake_blade",
      name: "Levallois Flake Blade",
      desc: "Prepared-core razor flint blades ideal for Ice Age hunting."
    },
    bone_needle: {
      id: "bone_needle",
      name: "Eyed Bone Needle",
      desc: "Enables tailored fur garments against sub-zero glacial winds."
    },
    fire_kit: {
      id: "fire_kit",
      name: "Hearth Fire Kit",
      desc: "Controlled fire-making for cooking, warmth, and night safety."
    }
  };
  var TRAITS = {
    arid_resilience: {
      id: "arid_resilience",
      name: "Savannah Endurance",
      desc: "Long-distance thermoregulation across arid plains and corridors."
    },
    cold_adapt: {
      id: "cold_adapt",
      name: "Cold-Climate Resilience",
      desc: "Neanderthal-derived skin, lipid, and immune variants for glacial winters."
    },
    altitude_adapt: {
      id: "altitude_adapt",
      name: "High-Altitude Adaptation",
      desc: "Denisovan EPAS1 oxygen-efficiency gene for the Tibetan Plateau."
    },
    island_forage: {
      id: "island_forage",
      name: "Island Foraging Agility",
      desc: "Resourceful coastal and forest foraging during island scarcity."
    }
  };
  var SPECIES = {
    sapiens: {
      id: "sapiens",
      name: "Homo sapiens",
      scientificName: "H. sapiens",
      spriteKey: "species_sapiens",
      spritePath: "assets/sprites/species_sapiens.png",
      color: "#f5d38c",
      baseGroupSize: 45,
      tools: ["hand_axe", "fire_kit"],
      traits: ["arid_resilience"],
      summary: "Wide-ranging symbolic thinkers with long-distance exchange networks.",
      signatureTool: "fire_kit",
      signatureTrait: "arid_resilience",
      culturalLore: "Ochre pigments, shell beads, and oral maps bind distant bands together."
    },
    neanderthal: {
      id: "neanderthal",
      name: "Neanderthals",
      scientificName: "H. neanderthalensis",
      spriteKey: "species_neanderthal",
      spritePath: "assets/sprites/species_neanderthal.png",
      color: "#8ecae6",
      baseGroupSize: 22,
      tools: ["flake_blade", "fire_kit"],
      traits: ["cold_adapt"],
      summary: "Cold-forged Eurasian hunters with stout builds, care for elders, and Levallois blades.",
      signatureTool: "flake_blade",
      signatureTrait: "cold_adapt",
      culturalLore: "Cave-hearth burial traditions and eagle-talon ornaments shared beside glacial fires."
    },
    denisovan: {
      id: "denisovan",
      name: "Denisovans",
      scientificName: "Denisova hominin",
      spriteKey: "species_denisovan",
      spritePath: "assets/sprites/species_denisovan.png",
      color: "#7fd8be",
      baseGroupSize: 26,
      tools: ["bone_needle", "flake_blade"],
      traits: ["altitude_adapt"],
      summary: "Enigmatic Asian highlanders thriving from the Altai caves to the Tibetan Plateau.",
      signatureTool: "bone_needle",
      signatureTrait: "altitude_adapt",
      culturalLore: "Polished green-stone bracelets and mountain-pass songs passed across valleys."
    },
    erectus: {
      id: "erectus",
      name: "Homo erectus",
      scientificName: "H. erectus",
      spriteKey: "species_erectus",
      spritePath: "assets/sprites/species_erectus.png",
      color: "#e08a4b",
      baseGroupSize: 30,
      tools: ["hand_axe", "fire_kit"],
      traits: ["arid_resilience"],
      summary: "Earth\u2019s longest-enduring fire-keepers and pioneer voyagers across Asia.",
      signatureTool: "fire_kit",
      signatureTrait: "arid_resilience",
      culturalLore: "Generational fire-tending rituals kept alive through monsoon and drought."
    },
    floresiensis: {
      id: "floresiensis",
      name: "Homo floresiensis",
      scientificName: "H. floresiensis",
      spriteKey: "species_floresiensis",
      spritePath: "assets/sprites/species_floresiensis.png",
      color: "#64b589",
      baseGroupSize: 16,
      tools: ["flake_blade"],
      traits: ["island_forage"],
      summary: "Petite, agile island hominins of Flores hunting pygmy stegodons in volcanic valleys.",
      signatureTool: "flake_blade",
      signatureTrait: "island_forage",
      culturalLore: "Rhythmic bamboo-and-stone calls echoing through misty limestone caverns."
    }
  };
  var REGIONS = {
    africa: {
      id: "africa",
      name: "Africa (Rift & Sahara)",
      shortName: "Africa",
      u: 0.27,
      v: 0.72,
      nativeSpecies: "sapiens",
      description: "Cradle of Homo sapiens. Shifting monsoons alternate between lush green corridors and arid dunes.",
      hearth: {
        siteName: "Pinnacle & Rift Ash Hearth",
        eraNote: "c. 300\u2013160 kya",
        charredBones: "Charred hartebeest marrow bones and coastal shellfish.",
        roastedSeeds: "Roasted wild tubers, sedge rhizomes, and marula nut shells.",
        journalEntry: "Beneath red ochre dust we uncovered a ring of heat-cracked stones\u2014charred starchy roots and cracked bones proving early sapiens cooked shared feasts long before leaving Africa."
      }
    },
    levant: {
      id: "levant",
      name: "Levant & Arabia",
      shortName: "Levant / Arabia",
      u: 0.42,
      v: 0.56,
      nativeSpecies: "neanderthal",
      hazard: "arid_resilience",
      hazardLabel: "Arid Corridor",
      description: "Crucial land bridge out of Africa where Homo sapiens and Neanderthals met during green pulses.",
      hearth: {
        siteName: "Qafzeh Limestone Hearth",
        eraNote: "c. 120\u201390 kya",
        charredBones: "Scorched gazelle and fallow deer ribs beside flint flakes.",
        roastedSeeds: "Carbonized wild pistachio husks and charred wild barley grains.",
        journalEntry: "In the limestone overhang, layered ash holds gazelle bones alongside roasted pistachios and ochre-stained shells\u2014an early crossroads where two human lineages warmed themselves by the same embers."
      }
    },
    europe: {
      id: "europe",
      name: "Ice-Age Europe",
      shortName: "Europe",
      u: 0.24,
      v: 0.34,
      nativeSpecies: "neanderthal",
      hazard: "cold_adapt",
      hazardLabel: "Glacial Cold",
      description: "Mammoth-steppe valleys bordered by advancing northern ice sheets; longtime Neanderthal heartland.",
      hearth: {
        siteName: "El Sidr\xF3n & Danube Hearth",
        eraNote: "c. 50\u201340 kya",
        charredBones: "Fire-blackened reindeer antler, ibex bones, and hearth stones.",
        roastedSeeds: "Charred pine nuts, yarrow stems, and roasted wild legumes.",
        journalEntry: "Wrapped in permafrost silt, this hearth preserved roasted pine nuts and medicinal herbs beside reindeer bone\u2014evidence of shared winter meals and cold-weather survival craft."
      }
    },
    east_asia: {
      id: "east_asia",
      name: "Central & East Asia",
      shortName: "Central / East Asia",
      u: 0.72,
      v: 0.35,
      nativeSpecies: "erectus",
      hazard: "cold_adapt",
      hazardLabel: "Steppe Winter",
      description: "Vast steppe and river basins inhabited for millennia by Homo erectus and northern Denisovan bands.",
      hearth: {
        siteName: "Zhoukoudian & Altai Hearth",
        eraNote: "c. 200\u201360 kya",
        charredBones: "Calcined horse, woolly rhino, and deer bones in deep ash lenses.",
        roastedSeeds: "Charred hackberry seeds, wild millet husks, and walnut shells.",
        journalEntry: "Meters of layered hearth ash tell of generations returning to the same sheltered cave\u2014hackberry seeds and fire-hardened bones marking an unbroken chain of ancient fire-keepers."
      }
    },
    tibet: {
      id: "tibet",
      name: "Tibetan Plateau",
      shortName: "Tibetan Plateau",
      u: 0.65,
      v: 0.51,
      nativeSpecies: "denisovan",
      hazard: "altitude_adapt",
      hazardLabel: "Thin Highland Air",
      description: "Towering 4,000m roof of the world\u2014hypoxic and freezing, mastered by Denisovan highlanders.",
      hearth: {
        siteName: "Baishiya Karst Hearth",
        eraNote: "c. 160\u201345 kya",
        charredBones: "Charred blue sheep, yak, and marmot bones with cut marks.",
        roastedSeeds: "Parched highland sedge seeds and wild alpine roots.",
        journalEntry: "High above the tree line, charred yak bones and alpine seeds rest in a sheltered karst hearth. Without the Denisovan EPAS1 highland gene, no lowland band could have endured these thin-air winters."
      }
    },
    flores: {
      id: "flores",
      name: "Island SE Asia (Flores)",
      shortName: "Flores Island",
      u: 0.85,
      v: 0.83,
      nativeSpecies: "floresiensis",
      hazard: "island_forage",
      hazardLabel: "Island Crossing",
      description: "Volcanic archipelago beyond deep Wallacean straits, home to diminutive Homo floresiensis.",
      hearth: {
        siteName: "Liang Bua Cavern Hearth",
        eraNote: "c. 60\u201345 kya",
        charredBones: "Scorched pygmy Stegodon bones and giant stork wing fragments.",
        roastedSeeds: "Charred candlenut shells, wild yam skins, and forest palms.",
        journalEntry: "Under volcanic tephra lies a ring of fire-reddened stones holding pygmy Stegodon bones and roasted candlenuts\u2014a forgotten island feast testifying to extraordinary maritime resourcefulness."
      }
    }
  };
  var REGION_ORDER = [
    "africa",
    "levant",
    "europe",
    "east_asia",
    "tibet",
    "flores"
  ];
  var CORRIDORS = [
    {
      id: "africa-levant",
      from: "africa",
      to: "levant",
      minEraIndex: 0,
      curveOffset: -24,
      climateNote: "Nile & Sinai green-pulse crossing"
    },
    {
      id: "levant-europe",
      from: "levant",
      to: "europe",
      minEraIndex: 1,
      curveOffset: -28,
      climateNote: "Anatolian & Danube valley route"
    },
    {
      id: "levant-east_asia",
      from: "levant",
      to: "east_asia",
      minEraIndex: 1,
      curveOffset: -36,
      climateNote: "Southern steppe & Zagros corridor"
    },
    {
      id: "europe-east_asia",
      from: "europe",
      to: "east_asia",
      minEraIndex: 2,
      curveOffset: -30,
      climateNote: "Northern mammoth-steppe highway"
    },
    {
      id: "levant-tibet",
      from: "levant",
      to: "tibet",
      minEraIndex: 2,
      curveOffset: 24,
      climateNote: "Himalayan foothill ascent"
    },
    {
      id: "east_asia-tibet",
      from: "east_asia",
      to: "tibet",
      minEraIndex: 2,
      curveOffset: 22,
      climateNote: "Altai to Qinghai highland pass"
    },
    {
      id: "east_asia-flores",
      from: "east_asia",
      to: "flores",
      minEraIndex: 3,
      curveOffset: 34,
      climateNote: "Sunda shelf coastal sea crossing"
    },
    {
      id: "tibet-flores",
      from: "tibet",
      to: "flores",
      minEraIndex: 3,
      curveOffset: -26,
      climateNote: "Mekong & archipelago monsoon route"
    }
  ];
  var ERAS = [
    {
      index: 0,
      id: "300kya",
      kyaLabel: "300 KYA",
      shortTitle: "Deep Rift",
      crisisName: "Deep Rift Aridification",
      crisisType: "aridification",
      crisisDesc: "Drying savannahs push early Homo sapiens to refine fire kits and seek northern water corridors.",
      affectedRegions: ["africa"],
      vitalityPenalty: 6,
      mitigatedBy: ["arid_resilience"]
    },
    {
      index: 1,
      id: "200kya",
      kyaLabel: "200 KYA",
      shortTitle: "Green Sahara",
      crisisName: "Green Sahara Monsoon Pulse",
      crisisType: "green_sahara",
      crisisDesc: "Lush rivers bloom across the Sahara and Arabia, opening corridors into Europe and Asia.",
      affectedRegions: ["africa", "levant"],
      vitalityPenalty: 0,
      mitigatedBy: []
    },
    {
      index: 2,
      id: "120kya",
      kyaLabel: "120 KYA",
      shortTitle: "Interglacial",
      crisisName: "Eemian Warmth & Steppe Shift",
      crisisType: "interglacial",
      crisisDesc: "Warm corridors unlock the northern steppe and Himalayan approaches toward Denisovan highlands.",
      affectedRegions: ["levant", "tibet"],
      vitalityPenalty: 10,
      mitigatedBy: ["altitude_adapt", "arid_resilience"]
    },
    {
      index: 3,
      id: "70kya",
      kyaLabel: "70 KYA",
      shortTitle: "Volcanic Winter",
      crisisName: "Toba Volcanic Winter",
      crisisType: "volcanic_winter",
      crisisDesc: "Ash clouds chill Eurasia and trigger acute scarcity. Lowered seas open crossings to Flores.",
      affectedRegions: ["levant", "europe", "east_asia", "tibet"],
      vitalityPenalty: 16,
      mitigatedBy: ["cold_adapt", "altitude_adapt"]
    },
    {
      index: 4,
      id: "45kya",
      kyaLabel: "45 KYA",
      shortTitle: "Glacial Push",
      crisisName: "Ice-Sheet Advance",
      crisisType: "glacial_advance",
      crisisDesc: "Northern glaciers surge south. Cold adaptation, bone needles, and alliances are vital to endure.",
      affectedRegions: ["europe", "east_asia", "tibet"],
      vitalityPenalty: 18,
      mitigatedBy: ["cold_adapt", "altitude_adapt"]
    },
    {
      index: 5,
      id: "30kya",
      kyaLabel: "30 KYA",
      shortTitle: "Glacial Peak",
      crisisName: "Last Glacial Maximum Threshold",
      crisisType: "glacial_maximum",
      crisisDesc: "Peak Ice Age austerity tests every human network. Secure 4+ Hearths to complete the Atlas!",
      affectedRegions: ["europe", "east_asia", "tibet", "flores"],
      vitalityPenalty: 20,
      mitigatedBy: ["cold_adapt", "altitude_adapt", "island_forage"]
    }
  ];

  // src/scenes/AtlasScene.ts
  var AtlasScene = class extends import_phaser.default.Scene {
    sim;
    mapImage;
    climateGraphics;
    corridorGraphics;
    fxGraphics;
    nodes = /* @__PURE__ */ new Map();
    mapRect = { x: 0, y: 0, w: 1280, h: 720 };
    elapsed = 0;
    ripples = [];
    particles = [];
    boundResize;
    constructor() {
      super({ key: "AtlasScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("atlas_map", "assets/backgrounds/atlas_map.png");
      this.load.image("hearth_remains", "assets/sprites/hearth_remains.png");
      for (const sp of Object.values(SPECIES)) {
        this.load.image(sp.spriteKey, sp.spritePath);
      }
    }
    create() {
      this.cameras.main.setBackgroundColor("#0f1b2e");
      this.mapImage = this.add.image(0, 0, "atlas_map").setOrigin(0, 0).setDepth(0);
      this.climateGraphics = this.add.graphics().setDepth(2);
      this.corridorGraphics = this.add.graphics().setDepth(4);
      this.fxGraphics = this.add.graphics().setDepth(12);
      this.initParticles();
      this.createRegionNodes();
      if (this.sim) {
        this.sim.on("stateChanged", this.onStateChanged, this);
        this.sim.on("corridorTraced", this.onCorridorTraced, this);
        this.sim.on("hearthDiscovered", this.onHearthDiscovered, this);
        this.sim.on("encounterResolved", this.onEncounterResolved, this);
      }
      this.layout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        if (this.sim) {
          this.sim.off("stateChanged", this.onStateChanged, this);
          this.sim.off("corridorTraced", this.onCorridorTraced, this);
          this.sim.off("hearthDiscovered", this.onHearthDiscovered, this);
          this.sim.off("encounterResolved", this.onEncounterResolved, this);
        }
      });
      this.refreshNodes();
    }
    initParticles() {
      this.particles = [];
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.3) * 0.018,
          vy: 0.012 + Math.random() * 0.02,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.45
        });
      }
    }
    createRegionNodes() {
      this.nodes.clear();
      for (const id of REGION_ORDER) {
        const def = REGIONS[id];
        const sp = SPECIES[def.nativeSpecies];
        const container = this.add.container(0, 0).setDepth(8);
        const outerRing = this.add.graphics();
        const portrait = this.add.image(0, 0, sp.spriteKey).setDisplaySize(54, 54);
        const sapiensBadge = this.add.image(22, -20, SPECIES.sapiens.spriteKey).setDisplaySize(28, 28).setVisible(false);
        const hearthIcon = this.add.image(-24, -20, "hearth_remains").setDisplaySize(30, 30).setVisible(false);
        const labelText = this.add.text(0, 39, def.shortName, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#f4e6c8",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const labelBg = this.add.graphics();
        const padX = 9;
        const bw = Math.max(64, labelText.width + padX * 2);
        const bh = 22;
        labelBg.fillStyle(989998, 0.88);
        labelBg.fillRoundedRect(-bw / 2, 39 - bh / 2, bw, bh, 6);
        labelBg.lineStyle(1, 15120490, 0.65);
        labelBg.strokeRoundedRect(-bw / 2, 39 - bh / 2, bw, bh, 6);
        const hitZone = this.add.zone(0, 4, 96, 96).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.sim) {
            this.sim.selectRegion(id);
          }
        });
        hitZone.on("pointerover", () => {
          container.setScale(1.07);
        });
        hitZone.on("pointerout", () => {
          container.setScale(1);
        });
        container.add([outerRing, portrait, sapiensBadge, hearthIcon, labelBg, labelText, hitZone]);
        this.nodes.set(id, {
          id,
          container,
          outerRing,
          portrait,
          sapiensBadge,
          hearthIcon,
          labelBg,
          labelText,
          hitZone
        });
      }
    }
    layout(width, height) {
      const safeW = Math.max(320, width);
      const safeH = Math.max(240, height);
      const mapAspect = 2;
      const viewAspect = safeW / safeH;
      let drawW;
      let drawH;
      if (viewAspect > mapAspect) {
        drawW = safeW;
        drawH = safeW / mapAspect;
      } else {
        drawH = safeH;
        drawW = safeH * mapAspect;
      }
      const offsetX = (safeW - drawW) * 0.5;
      const offsetY = (safeH - drawH) * 0.5;
      this.mapRect = { x: offsetX, y: offsetY, w: drawW, h: drawH };
      this.mapImage.setPosition(offsetX, offsetY).setDisplaySize(drawW, drawH);
      const compact = safeW < 900 || safeH < 500;
      const portraitSize = compact ? 42 : 56;
      const badgeSize = compact ? 22 : 28;
      const labelY = compact ? 31 : 40;
      for (const id of REGION_ORDER) {
        const node = this.nodes.get(id);
        if (!node) continue;
        const pos = this.regionToScreen(id);
        node.container.setPosition(pos.x, pos.y);
        node.portrait.setDisplaySize(portraitSize, portraitSize);
        node.sapiensBadge.setDisplaySize(badgeSize, badgeSize).setPosition(portraitSize * 0.4, -portraitSize * 0.36);
        node.hearthIcon.setDisplaySize(badgeSize + 2, badgeSize + 2).setPosition(-portraitSize * 0.42, -portraitSize * 0.36);
        node.labelText.setFontSize(compact ? "12px" : "14px").setY(labelY);
        node.labelBg.clear();
        const bw = Math.max(58, node.labelText.width + 16);
        const bh = compact ? 19 : 22;
        node.labelBg.fillStyle(989998, 0.9);
        node.labelBg.fillRoundedRect(-bw / 2, labelY - bh / 2, bw, bh, 6);
        node.labelBg.lineStyle(1, 15120490, 0.65);
        node.labelBg.strokeRoundedRect(-bw / 2, labelY - bh / 2, bw, bh, 6);
      }
      this.refreshNodes();
    }
    regionToScreen(id) {
      const def = REGIONS[id];
      const safePadX = 68;
      const safeTop = this.scale.height < 500 ? 64 : 88;
      const safeBottom = this.scale.height < 500 ? 66 : 92;
      const rawX = this.mapRect.x + def.u * this.mapRect.w;
      const rawY = this.mapRect.y + def.v * this.mapRect.h;
      return {
        x: import_phaser.default.Math.Clamp(rawX, safePadX, Math.max(safePadX, this.scale.width - safePadX)),
        y: import_phaser.default.Math.Clamp(rawY, safeTop, Math.max(safeTop, this.scale.height - safeBottom))
      };
    }
    onStateChanged() {
      this.refreshNodes();
    }
    onCorridorTraced(_from, to) {
      const pos = this.regionToScreen(to);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        age: 0,
        duration: 1.1,
        color: 16110476,
        maxRadius: 78
      });
    }
    onHearthDiscovered(regionId) {
      const pos = this.regionToScreen(regionId);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        age: 0,
        duration: 1.35,
        color: 16032353,
        maxRadius: 96
      });
    }
    onEncounterResolved(regionId) {
      const pos = this.regionToScreen(regionId);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        age: 0,
        duration: 1,
        color: 6600073,
        maxRadius: 72
      });
    }
    refreshNodes() {
      if (!this.sim) return;
      const st = this.sim.state;
      const traceTargets = st.tracingFromRegionId ? this.sim.getReachableNeighbors(st.tracingFromRegionId) : [];
      for (const id of REGION_ORDER) {
        const node = this.nodes.get(id);
        if (!node) continue;
        const rState = st.regions[id];
        const def = REGIONS[id];
        node.sapiensBadge.setVisible(rState.sapiensPresent && def.nativeSpecies !== "sapiens");
        node.hearthIcon.setVisible(rState.hearthDiscovered);
        const isSelected = st.selectedRegionId === id;
        const isTraceTarget = traceTargets.includes(id);
        node.outerRing.clear();
        const radius = this.scale.width < 900 ? 25 : 32;
        if (rState.sapiensPresent) {
          node.outerRing.lineStyle(3, 16110476, 0.92);
          node.outerRing.strokeCircle(0, 0, radius);
        } else {
          node.outerRing.lineStyle(2, 9358054, 0.55);
          node.outerRing.strokeCircle(0, 0, radius);
        }
        if (rState.allied && def.nativeSpecies !== "sapiens") {
          node.outerRing.lineStyle(2.5, 6600073, 0.9);
          node.outerRing.strokeCircle(0, 0, radius + 5);
        }
        if (isSelected) {
          node.outerRing.lineStyle(3, 16774097, 0.95);
          node.outerRing.strokeCircle(0, 0, radius + 9);
        } else if (isTraceTarget) {
          node.outerRing.lineStyle(3.5, 16032353, 0.95);
          node.outerRing.strokeCircle(0, 0, radius + 8);
        }
      }
    }
    stepSimulation(dtSeconds) {
      this.elapsed += dtSeconds;
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dtSeconds;
        if (this.ripples[i].age >= this.ripples[i].duration) {
          this.ripples.splice(i, 1);
        }
      }
      for (const p of this.particles) {
        p.x = (p.x + p.vx * dtSeconds + 1) % 1;
        p.y = (p.y + p.vy * dtSeconds + 1) % 1;
      }
      this.drawClimateLayer();
      this.drawCorridors();
      this.drawFxLayer();
    }
    update(_time, delta) {
      if (this.sim && this.sim.isPaused()) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    drawClimateLayer() {
      const g = this.climateGraphics;
      g.clear();
      if (!this.sim) return;
      const era = ERAS[this.sim.state.viewingEraIndex];
      const w = this.scale.width;
      const h = this.scale.height;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 1.4);
      if (era.crisisType === "green_sahara") {
        const af = this.regionToScreen("africa");
        const lv = this.regionToScreen("levant");
        g.fillStyle(5154934, 0.16 + pulse * 0.08);
        g.fillEllipse(af.x + 25, af.y - 30, 260, 145);
        g.fillEllipse(lv.x - 10, lv.y + 5, 190, 120);
      } else if (era.crisisType === "aridification") {
        const af = this.regionToScreen("africa");
        g.fillStyle(14256700, 0.15 + pulse * 0.07);
        g.fillEllipse(af.x, af.y - 10, 250, 155);
      } else if (era.crisisType === "volcanic_winter") {
        g.fillStyle(2038052, 0.24 + pulse * 0.06);
        g.fillRect(0, 0, w, h);
        for (const p of this.particles) {
          g.fillStyle(15255459, p.alpha * 0.6);
          g.fillCircle(p.x * w, p.y * h, p.size);
        }
      } else if (era.crisisType === "glacial_advance" || era.crisisType === "glacial_maximum") {
        const depthFactor = era.crisisType === "glacial_maximum" ? 0.36 : 0.27;
        const iceH = h * (depthFactor + pulse * 0.015);
        g.fillStyle(13428980, era.crisisType === "glacial_maximum" ? 0.32 : 0.22);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(w, 0);
        g.lineTo(w, iceH * 0.88);
        g.lineTo(w * 0.78, iceH * 1.04);
        g.lineTo(w * 0.56, iceH * 0.82);
        g.lineTo(w * 0.34, iceH * 1.12);
        g.lineTo(w * 0.16, iceH * 0.92);
        g.lineTo(0, iceH * 0.78);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, 15267839, 0.55);
        g.strokePath();
        for (const p of this.particles) {
          if (p.y < depthFactor + 0.22) {
            g.fillStyle(15267839, p.alpha * 0.75);
            g.fillCircle(p.x * w, p.y * h, p.size);
          }
        }
      } else if (era.crisisType === "interglacial") {
        const eu = this.regionToScreen("europe");
        const ea = this.regionToScreen("east_asia");
        g.fillStyle(15120490, 0.1 + pulse * 0.05);
        g.fillEllipse((eu.x + ea.x) * 0.5, (eu.y + ea.y) * 0.5, w * 0.55, h * 0.32);
      }
    }
    drawCorridors() {
      const g = this.corridorGraphics;
      g.clear();
      if (!this.sim) return;
      const st = this.sim.state;
      const open = this.sim.getOpenCorridors(st.viewingEraIndex);
      const traceFrom = st.tracingFromRegionId;
      for (const c of open) {
        const p0 = this.regionToScreen(c.from);
        const p2 = this.regionToScreen(c.to);
        const midX = (p0.x + p2.x) * 0.5;
        const midY = (p0.y + p2.y) * 0.5;
        const dx = p2.x - p0.x;
        const dy = p2.y - p0.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const ctrlX = midX + nx * c.curveOffset;
        const ctrlY = midY + ny * c.curveOffset;
        const isActive = st.activeCorridors.includes(c.id);
        const isHighlighted = traceFrom !== null && (c.from === traceFrom && !st.regions[c.to].sapiensPresent || c.to === traceFrom && !st.regions[c.from].sapiensPresent);
        const steps = 26;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const inv = 1 - t;
          pts.push({
            x: inv * inv * p0.x + 2 * inv * t * ctrlX + t * t * p2.x,
            y: inv * inv * p0.y + 2 * inv * t * ctrlY + t * t * p2.y
          });
        }
        if (isActive) {
          g.lineStyle(8, 16110476, 0.16);
          this.strokePolyline(g, pts);
          g.lineStyle(3.2, 16110476, 0.92);
          this.strokePolyline(g, pts);
          for (let b = 0; b < 3; b++) {
            const u = (this.elapsed * 0.34 + b / 3) % 1;
            const idx = Math.min(steps, Math.floor(u * steps));
            const pt = pts[idx];
            g.fillStyle(16774614, 0.95);
            g.fillCircle(pt.x, pt.y, 4.2);
            g.fillStyle(16032353, 0.35);
            g.fillCircle(pt.x, pt.y, 8.5);
          }
        } else if (isHighlighted) {
          const pulse = 0.6 + 0.4 * Math.sin(this.elapsed * 5);
          g.lineStyle(7, 16032353, 0.25 * pulse);
          this.strokePolyline(g, pts);
          g.lineStyle(3, 16765578, 0.95);
          this.strokeDashedPolyline(g, pts, 2);
        } else {
          g.lineStyle(2, 15120490, 0.42);
          this.strokeDashedPolyline(g, pts, 2);
        }
      }
    }
    strokePolyline(g, pts) {
      if (pts.length < 2) return;
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    strokeDashedPolyline(g, pts, stride) {
      for (let i = 0; i < pts.length - 1; i += stride) {
        g.beginPath();
        g.moveTo(pts[i].x, pts[i].y);
        g.lineTo(pts[i + 1].x, pts[i + 1].y);
        g.strokePath();
      }
    }
    drawFxLayer() {
      const g = this.fxGraphics;
      g.clear();
      for (const r of this.ripples) {
        const p = r.age / r.duration;
        const rad = 18 + (r.maxRadius - 18) * (1 - Math.pow(1 - p, 2));
        const alpha = Math.max(0, 1 - p);
        g.lineStyle(3.2, r.color, alpha * 0.9);
        g.strokeCircle(r.x, r.y, rad);
        g.lineStyle(1.5, 16774614, alpha * 0.5);
        g.strokeCircle(r.x, r.y, rad * 0.72);
      }
      if (this.sim) {
        const st = this.sim.state;
        const glow = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2);
        for (const id of REGION_ORDER) {
          if (st.regions[id].hearthDiscovered) {
            const pos = this.regionToScreen(id);
            const off = this.scale.width < 900 ? -18 : -24;
            g.fillStyle(16032353, 0.18 + glow * 0.16);
            g.fillCircle(pos.x + off, pos.y + off * 0.85, 16 + glow * 4);
          }
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var GameSimulation = class extends eventemitter3_default {
    state;
    paused = false;
    constructor() {
      super();
      this.state = this.createInitialState("title");
    }
    createInitialState(screen) {
      const regions = {};
      for (const id of REGION_ORDER) {
        regions[id] = {
          id,
          sapiensPresent: id === "africa",
          nativePresent: true,
          allied: id === "africa",
          encounterResolved: id === "africa",
          hearthDiscovered: false
        };
      }
      return {
        screen,
        eraIndex: 0,
        viewingEraIndex: 0,
        actionsLeft: 2,
        maxActionsPerEra: 2,
        vitality: 100,
        maxVitality: 100,
        sapiensGroupSize: SPECIES.sapiens.baseGroupSize,
        score: 0,
        lives: 1,
        victory: false,
        endReason: "",
        tools: [...SPECIES.sapiens.tools],
        traits: [...SPECIES.sapiens.traits],
        alliances: [],
        regions,
        activeCorridors: [],
        selectedRegionId: screen === "playing" ? "africa" : null,
        tracingFromRegionId: null,
        pendingEncounter: null,
        pendingHearthRegionId: null,
        journal: [],
        tutorialStep: 0,
        player: {
          activeRegion: "africa",
          hearthsFound: 0,
          targetHearths: TARGET_HEARTHS
        }
      };
    }
    start() {
      this.state = this.createInitialState("playing");
      this.emitState();
      this.emit("eraChanged", 0, 0);
    }
    restart() {
      this.start();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    isPaused() {
      return this.paused;
    }
    getCurrentEra() {
      return ERAS[this.state.eraIndex];
    }
    getViewingEra() {
      return ERAS[this.state.viewingEraIndex];
    }
    getOpenCorridors(eraIndex = this.state.viewingEraIndex) {
      return CORRIDORS.filter((c) => c.minEraIndex <= eraIndex);
    }
    getReachableNeighbors(from) {
      if (!this.state.regions[from].sapiensPresent) return [];
      const open = this.getOpenCorridors(this.state.eraIndex);
      const out = [];
      for (const c of open) {
        if (c.from === from && !this.state.regions[c.to].sapiensPresent) {
          out.push(c.to);
        } else if (c.to === from && !this.state.regions[c.from].sapiensPresent) {
          out.push(c.from);
        }
      }
      return out;
    }
    findIncomingOrigin(target) {
      if (this.state.regions[target].sapiensPresent) return null;
      const open = this.getOpenCorridors(this.state.eraIndex);
      for (const c of open) {
        if (c.to === target && this.state.regions[c.from].sapiensPresent) return c.from;
        if (c.from === target && this.state.regions[c.to].sapiensPresent) return c.to;
      }
      return null;
    }
    selectRegion(regionId) {
      if (this.state.screen !== "playing") return;
      if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return;
      if (this.state.viewingEraIndex !== this.state.eraIndex) {
        this.state.viewingEraIndex = this.state.eraIndex;
        this.emit("eraChanged", this.state.eraIndex, this.state.viewingEraIndex);
      }
      if (this.state.tracingFromRegionId && regionId) {
        const validTargets = this.getReachableNeighbors(this.state.tracingFromRegionId);
        if (validTargets.includes(regionId)) {
          this.traceCorridor(this.state.tracingFromRegionId, regionId);
          return;
        }
        if (regionId === this.state.tracingFromRegionId) {
          this.state.tracingFromRegionId = null;
          this.emitState();
          return;
        }
        this.state.tracingFromRegionId = null;
      }
      this.state.selectedRegionId = regionId;
      if (regionId && this.state.regions[regionId].sapiensPresent) {
        this.state.player.activeRegion = regionId;
      }
      this.emitState();
    }
    beginTrace(from) {
      if (this.state.screen !== "playing" || this.state.actionsLeft <= 0) return false;
      if (this.state.viewingEraIndex !== this.state.eraIndex) {
        this.state.viewingEraIndex = this.state.eraIndex;
      }
      const targets = this.getReachableNeighbors(from);
      if (targets.length === 0) {
        this.emit("toast", "No new open corridors from here in this era. Advance Era to unlock more routes.");
        return false;
      }
      this.state.tracingFromRegionId = from;
      this.state.selectedRegionId = from;
      this.emitState();
      return true;
    }
    cancelTrace() {
      if (!this.state.tracingFromRegionId) return;
      this.state.tracingFromRegionId = null;
      this.emitState();
    }
    traceCorridor(from, to) {
      if (this.state.screen !== "playing") return false;
      if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;
      if (this.state.actionsLeft <= 0) {
        this.emit("toast", "No actions left this era. Advance Era to continue.");
        return false;
      }
      if (!this.state.regions[from].sapiensPresent || this.state.regions[to].sapiensPresent) {
        return false;
      }
      const corridor = this.getOpenCorridors(this.state.eraIndex).find(
        (c) => c.from === from && c.to === to || c.from === to && c.to === from
      );
      if (!corridor) return false;
      this.state.actionsLeft -= 1;
      this.state.tracingFromRegionId = null;
      this.state.selectedRegionId = to;
      this.state.player.activeRegion = to;
      this.state.regions[to].sapiensPresent = true;
      if (!this.state.activeCorridors.includes(corridor.id)) {
        this.state.activeCorridors.push(corridor.id);
      }
      this.state.score += 100;
      if (this.state.tutorialStep === 0) {
        this.state.tutorialStep = 1;
      }
      const targetDef = REGIONS[to];
      if (targetDef.hazard && !this.state.traits.includes(targetDef.hazard)) {
        const dmg = targetDef.id === "tibet" ? 14 : 8;
        this.state.vitality = Math.max(1, this.state.vitality - dmg);
        this.emit("toast", `Harsh ${targetDef.hazardLabel} in ${targetDef.shortName}! (-${dmg} Vitality)`);
      } else {
        this.emit("toast", `Migration wave reached ${targetDef.shortName}! (+100 Score)`);
      }
      this.emit("corridorTraced", from, to, corridor.id);
      if (targetDef.nativeSpecies !== "sapiens" && !this.state.regions[to].encounterResolved) {
        const era = this.getCurrentEra();
        const scarcityLevel = era.vitalityPenalty >= 15 ? "Severe Scarcity" : era.vitalityPenalty >= 8 ? "Seasonal Scarcity" : "Contested Foraging Grounds";
        this.state.pendingEncounter = {
          regionId: to,
          otherSpecies: targetDef.nativeSpecies,
          scarcityLevel,
          resolved: false
        };
        this.emit("encounterStarted", to, targetDef.nativeSpecies);
      }
      this.emitState();
      return true;
    }
    resolveEncounter(choice) {
      const enc = this.state.pendingEncounter;
      if (!enc || this.state.screen !== "playing") return false;
      const species = SPECIES[enc.otherSpecies];
      const region = this.state.regions[enc.regionId];
      const era = this.getCurrentEra();
      if (choice === "trade") {
        if (!this.state.tools.includes(species.signatureTool)) {
          this.state.tools.push(species.signatureTool);
        }
        const risk = era.vitalityPenalty >= 15 ? -5 : 8;
        this.state.vitality = Math.max(5, Math.min(this.state.maxVitality, this.state.vitality + risk));
        this.state.score += 130;
        this.emit(
          "toast",
          `Toolkit exchanged! Gained ${TOOLS[species.signatureTool].name} (${risk >= 0 ? "+" : ""}${risk} Vitality).`
        );
      } else if (choice === "genetic") {
        if (!this.state.traits.includes(species.signatureTrait)) {
          this.state.traits.push(species.signatureTrait);
        }
        this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 10);
        this.state.score += 160;
        this.emit(
          "toast",
          `Genetic exchange! Acquired ${TRAITS[species.signatureTrait].name} (+10 Vitality).`
        );
      } else if (choice === "cultural") {
        region.allied = true;
        if (!this.state.alliances.includes(enc.otherSpecies)) {
          this.state.alliances.push(enc.otherSpecies);
        }
        this.state.sapiensGroupSize += 25;
        this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 14);
        this.state.score += 150;
        this.emit(
          "toast",
          `Songs & folklore shared! Allied with ${species.name} (+25 Kin, +14 Vitality).`
        );
      }
      region.encounterResolved = true;
      this.state.pendingEncounter = null;
      this.emit("encounterResolved", enc.regionId, enc.otherSpecies, choice);
      this.emitState();
      return true;
    }
    exploreHearth(regionId) {
      if (this.state.screen !== "playing") return false;
      if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;
      if (this.state.actionsLeft <= 0) {
        this.emit("toast", "No actions left this era. Advance Era to explore further.");
        return false;
      }
      const region = this.state.regions[regionId];
      if (!region.sapiensPresent || region.hearthDiscovered) return false;
      this.state.actionsLeft -= 1;
      region.hearthDiscovered = true;
      this.state.player.hearthsFound += 1;
      this.state.score += 250;
      this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 12);
      this.state.pendingHearthRegionId = regionId;
      if (this.state.tutorialStep === 0) {
        this.state.tutorialStep = 1;
      }
      const def = REGIONS[regionId];
      this.state.journal.unshift({
        id: `hearth-${regionId}`,
        regionId,
        siteName: def.hearth.siteName,
        eraLabel: this.getCurrentEra().kyaLabel,
        charredBones: def.hearth.charredBones,
        roastedSeeds: def.hearth.roastedSeeds,
        entryText: def.hearth.journalEntry
      });
      this.emit("hearthDiscovered", regionId);
      this.emitState();
      return true;
    }
    closeHearthModal() {
      if (!this.state.pendingHearthRegionId) return;
      this.state.pendingHearthRegionId = null;
      if (this.state.player.hearthsFound >= REGION_ORDER.length) {
        this.finishGame(
          true,
          "Master Cartographer! You uncovered all six ancient hearths across Africa, Eurasia, Tibet, and Flores."
        );
        return;
      }
      this.emitState();
    }
    dismissTutorial() {
      this.state.tutorialStep = 2;
      this.emitState();
    }
    scrubToEra(index) {
      if (this.state.screen !== "playing") return;
      if (index < 0 || index > this.state.eraIndex) return;
      this.state.viewingEraIndex = index;
      this.emit("eraChanged", this.state.eraIndex, this.state.viewingEraIndex);
      this.emitState();
    }
    advanceEra() {
      if (this.state.screen !== "playing") return false;
      if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;
      this.state.tracingFromRegionId = null;
      if (this.state.eraIndex >= ERAS.length - 1) {
        if (this.state.player.hearthsFound >= TARGET_HEARTHS && this.state.vitality > 0) {
          this.state.score += this.state.vitality * 5 + this.state.alliances.length * 100;
          this.finishGame(
            true,
            `Homo sapiens endured to 30,000 years ago with ${this.state.player.hearthsFound} ancient hearths uncovered and ${this.state.alliances.length} cross-species alliances forged.`
          );
        } else {
          this.finishGame(
            false,
            `The Ice Age peaked before ${TARGET_HEARTHS} ancient hearths were documented (${this.state.player.hearthsFound}/${TARGET_HEARTHS} found).`
          );
        }
        return true;
      }
      this.state.eraIndex += 1;
      this.state.viewingEraIndex = this.state.eraIndex;
      this.state.actionsLeft = this.state.maxActionsPerEra;
      const era = this.getCurrentEra();
      let penalty = era.vitalityPenalty;
      let mitigations = 0;
      for (const trait of era.mitigatedBy) {
        if (this.state.traits.includes(trait)) mitigations += 1;
      }
      if (this.state.tools.includes("bone_needle") && (era.crisisType === "glacial_advance" || era.crisisType === "glacial_maximum")) {
        mitigations += 1;
      }
      if (this.state.tools.includes("fire_kit") && era.crisisType === "volcanic_winter") {
        mitigations += 1;
      }
      const allianceShield = Math.min(8, this.state.alliances.length * 3);
      penalty = Math.max(0, penalty - mitigations * 6 - allianceShield);
      if (era.crisisType === "green_sahara") {
        this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 10);
        this.emit("toast", `${era.kyaLabel}: ${era.crisisName}! Lush corridors open (+10 Vitality).`);
      } else if (penalty > 0) {
        this.state.vitality = Math.max(0, this.state.vitality - penalty);
        this.emit("toast", `${era.kyaLabel}: ${era.crisisName}! (-${penalty} Vitality)`);
      } else {
        this.emit("toast", `${era.kyaLabel}: ${era.crisisName} weathered by your adaptations & alliances!`);
      }
      this.emit("eraChanged", this.state.eraIndex, this.state.viewingEraIndex);
      if (this.state.vitality <= 0) {
        this.finishGame(
          false,
          `During the ${era.crisisName} (${era.kyaLabel}), prolonged scarcity and climate shock collapsed your migrating bands.`
        );
        return true;
      }
      this.emitState();
      return true;
    }
    finishGame(victory, reason) {
      this.state.screen = "gameover";
      this.state.victory = victory;
      this.state.endReason = reason;
      this.state.lives = victory ? 1 : 0;
      this.emit("gameEnded", victory, reason);
      this.emitState();
    }
    emitState() {
      this.emit("stateChanged", this.state);
    }
  };

  // src/icons.ts
  var TOOL_ICONS = {
    hand_axe: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C8.5 7 6 12.5 7 17.5C7.6 20 9.6 21 12 21C14.4 21 16.4 20 17 17.5C18 12.5 15.5 7 12 3Z" fill="rgba(230,184,106,0.22)"/><path d="M12 6V18M9 13L12 11L15 14"/></svg>`,
    flake_blade: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 4L9 10L5 20L15 16L19 4Z" fill="rgba(142,202,230,0.22)"/><path d="M9 10L15 16M13 8L11 13"/></svg>`,
    bone_needle: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L19 5"/><circle cx="17.5" cy="6.5" r="2.1" fill="#0f1b2e"/><path d="M10 14C13 15 16 14 19 17" stroke="#e6b86a" stroke-dasharray="2 2"/></svg>`,
    fire_kit: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f4a261" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C14.5 7 17 9.5 17 13.5C17 16.5 14.8 19 12 19C9.2 19 7 16.5 7 13.5C7 11 8.5 9 9.5 7.5C9.5 9.5 11 10 11 10C10.5 7.5 11.2 5 12 3Z" fill="rgba(224,99,60,0.35)"/><path d="M5 21H19"/></svg>`
  };
  var TRAIT_ICONS = {
    cold_adapt: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#8ecae6" stroke-width="1.8" stroke-linecap="round"><path d="M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5M9.5 5L12 7.5L14.5 5M9.5 19L12 16.5L14.5 19"/></svg>`,
    altitude_adapt: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#64b589" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19L10 6L14.5 13.5L17 10L21 19H3Z" fill="rgba(100,181,137,0.22)"/><path d="M8.5 9.5L10 11L11.8 9.2"/></svg>`,
    island_forage: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#7fd8be" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16C5 14.5 7 14.5 9 16C11 17.5 13 17.5 15 16C17 14.5 19 14.5 21 16"/><path d="M12 14V6M12 10C9.5 9.5 8 7.5 8 5.5C10 5.5 11.5 7 12 10ZM12 9C14.5 8.5 16 6.5 16 4.5C14 4.5 12.5 6 12 9Z"/></svg>`,
    arid_resilience: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="10" r="4" fill="rgba(245,211,140,0.25)"/><path d="M12 2V4M4.9 4.9L6.3 6.3M19.1 4.9L17.7 6.3M3 18C6 16.5 9 16.5 12 18C15 19.5 18 19.5 21 18"/></svg>`
  };
  var UI_ICONS = {
    hearth: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f4a261" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C15 7 16.5 9.5 16.5 12.5C16.5 15 14.5 17 12 17C9.5 17 7.5 15 7.5 12.5C7.5 10.2 9 8.5 10 7C10 9 11.2 9.5 11.2 9.5C10.8 7 11.3 4.8 12 3Z" fill="rgba(224,99,60,0.4)"/><ellipse cx="12" cy="18.5" rx="7.5" ry="2.5"/></svg>`,
    dna: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#64b589" stroke-width="1.8" stroke-linecap="round"><path d="M7 3C7 8 17 10 17 15C17 18 14 20 7 21M17 3C17 8 7 10 7 15C7 18 10 20 17 21"/><path d="M9 7H15M9 17H15"/></svg>`,
    song: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#8ecae6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6L19 4V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>`,
    route: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8 16C11 12 13 12 16 8" stroke-dasharray="2.5 2.5"/></svg>`,
    journal: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4H17C18.1 4 19 4.9 19 6V20H7C5.9 20 5 19.1 5 18V4Z"/><path d="M9 8H15M9 12H15M9 16H12"/></svg>`,
    soundOn: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#f5d38c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9H9L14 5V19L9 15H5V9Z"/><path d="M17.5 8.5C19 10 19 14 17.5 15.5M20 6C22.5 8.5 22.5 15.5 20 18"/></svg>`,
    soundOff: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="#cbb894" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9H9L14 5V19L9 15H5V9Z"/><path d="M17 9L22 15M22 9L17 15"/></svg>`
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    audio;
    toastTimer = null;
    journalOpen = false;
    elTitle;
    elUiRoot;
    elVitalityFill;
    elVitalityVal;
    elGroupVal;
    elHearthVal;
    elScoreVal;
    elCrisisEraTag;
    elCrisisTitleText;
    elTimelineTrack;
    elActionsVal;
    elBtnNextEra;
    elBtnJournal;
    elBtnMute;
    elTutorialTip;
    elTutorialText;
    elTraceBanner;
    elTraceBannerText;
    elInspector;
    elModalRoot;
    elToast;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.elTitle = document.getElementById("title-overlay");
      this.elUiRoot = document.getElementById("ui-root");
      this.elVitalityFill = document.getElementById("vitality-fill");
      this.elVitalityVal = document.getElementById("vitality-val");
      this.elGroupVal = document.getElementById("group-val");
      this.elHearthVal = document.getElementById("hearth-val");
      this.elScoreVal = document.getElementById("score-val");
      this.elCrisisEraTag = document.getElementById("crisis-era-tag");
      this.elCrisisTitleText = document.getElementById("crisis-title-text");
      this.elTimelineTrack = document.getElementById("timeline-track");
      this.elActionsVal = document.getElementById("actions-val");
      this.elBtnNextEra = document.getElementById("btn-next-era");
      this.elBtnJournal = document.getElementById("btn-journal");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elTutorialTip = document.getElementById("tutorial-tip");
      this.elTutorialText = document.getElementById("tutorial-text");
      this.elTraceBanner = document.getElementById("trace-banner");
      this.elTraceBannerText = document.getElementById("trace-banner-text");
      this.elInspector = document.getElementById("inspector-panel");
      this.elModalRoot = document.getElementById("modal-root");
      this.elToast = document.getElementById("toast-box");
      this.bindStaticControls();
      this.bindSimEvents();
      this.updateMuteLabel();
      this.render(this.sim.state);
    }
    bindStaticControls() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("era");
        this.sim.start();
      });
      document.getElementById("btn-dismiss-tip").addEventListener("click", () => {
        this.audio.play("click");
        this.sim.dismissTutorial();
      });
      document.getElementById("btn-cancel-trace").addEventListener("click", () => {
        this.audio.play("click");
        this.sim.cancelTrace();
      });
      this.elBtnNextEra.addEventListener("click", () => {
        this.audio.play("era");
        this.sim.advanceEra();
      });
      this.elBtnJournal.addEventListener("click", () => {
        this.audio.play("click");
        this.journalOpen = !this.journalOpen;
        this.render(this.sim.state);
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      window.addEventListener("keydown", (e) => {
        const st = this.sim.state;
        if (st.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.play("era");
          this.sim.start();
          return;
        }
        if (st.screen !== "playing") return;
        if (e.key === "Escape") {
          if (this.journalOpen) {
            this.journalOpen = false;
            this.render(st);
          } else if (st.tracingFromRegionId) {
            this.sim.cancelTrace();
          } else if (st.selectedRegionId) {
            this.sim.selectRegion(null);
          }
          return;
        }
        if (st.pendingEncounter || st.pendingHearthRegionId || this.journalOpen) return;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.cycleRegion(1);
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.cycleRegion(-1);
        }
      });
    }
    cycleRegion(delta) {
      const order = ["africa", "levant", "europe", "east_asia", "tibet", "flores"];
      const cur = this.sim.state.selectedRegionId;
      const idx = cur ? order.indexOf(cur) : -1;
      const nextIdx = (idx + delta + order.length) % order.length;
      this.audio.play("click");
      this.sim.selectRegion(order[nextIdx]);
    }
    bindSimEvents() {
      this.sim.on("stateChanged", (st) => this.render(st));
      this.sim.on("corridorTraced", () => this.audio.play("migrate"));
      this.sim.on("encounterStarted", () => this.audio.play("encounter"));
      this.sim.on("encounterResolved", () => this.audio.play("trade"));
      this.sim.on("hearthDiscovered", () => this.audio.play("hearth"));
      this.sim.on("eraChanged", (eraIdx, viewIdx) => {
        if (eraIdx === viewIdx && eraIdx >= 3) {
          this.audio.play("crisis");
        }
      });
      this.sim.on("gameEnded", (victory) => {
        this.audio.play(victory ? "victory" : "crisis");
      });
      this.sim.on("toast", (msg) => this.showToast(msg));
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.elBtnMute.innerHTML = `${muted ? UI_ICONS.soundOff : UI_ICONS.soundOn}<span>${muted ? "Muted" : "Sound"}</span>`;
    }
    showToast(msg) {
      this.elToast.textContent = msg;
      this.elToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.elToast.classList.remove("visible");
      }, 3400);
    }
    render(st) {
      const isTitle = st.screen === "title";
      this.elTitle.classList.toggle("hidden", !isTitle);
      this.elUiRoot.classList.toggle("hidden", isTitle);
      if (isTitle) {
        this.elModalRoot.classList.add("hidden");
        return;
      }
      const vitPct = Math.max(0, Math.min(100, st.vitality / st.maxVitality * 100));
      this.elVitalityFill.style.width = `${vitPct}%`;
      this.elVitalityVal.textContent = `${st.vitality}`;
      this.elGroupVal.textContent = `${st.sapiensGroupSize}`;
      this.elHearthVal.textContent = `${st.player.hearthsFound} / ${TARGET_HEARTHS}`;
      this.elScoreVal.textContent = `${st.score}`;
      this.elBtnJournal.innerHTML = `${UI_ICONS.journal}<span>Journal (${st.journal.length})</span>`;
      const viewEra = ERAS[st.viewingEraIndex];
      const viewingPast = st.viewingEraIndex < st.eraIndex;
      this.elCrisisEraTag.textContent = viewingPast ? `${viewEra.kyaLabel} (ARCHIVED)` : viewEra.kyaLabel;
      this.elCrisisTitleText.textContent = viewEra.crisisName;
      if (st.tutorialStep >= 2 || st.screen === "gameover") {
        this.elTutorialTip.classList.add("hidden");
      } else {
        this.elTutorialTip.classList.remove("hidden");
        this.elTutorialText.innerHTML = st.tutorialStep === 0 ? "Tap <strong>Africa</strong> or any region to compare hominids, trace a glowing migration corridor, or excavate ancient hearth remains." : "Great! Resolve encounters to gain <strong>cold/high-altitude traits</strong> &amp; alliances, then click <strong>Advance Era</strong> to progress the crisis timeline.";
      }
      if (st.tracingFromRegionId) {
        this.elTraceBanner.classList.remove("hidden");
        this.elTraceBannerText.textContent = `Tracing from ${REGIONS[st.tracingFromRegionId].shortName}: tap a glowing destination`;
      } else {
        this.elTraceBanner.classList.add("hidden");
      }
      this.renderTimeline(st);
      this.elActionsVal.textContent = `${st.actionsLeft} / ${st.maxActionsPerEra}`;
      const isFinalEra = st.eraIndex >= ERAS.length - 1;
      this.elBtnNextEra.textContent = isFinalEra ? "Complete Atlas \u2192" : "Advance Era \u2192";
      this.elBtnNextEra.disabled = Boolean(st.pendingEncounter || st.pendingHearthRegionId || st.screen !== "playing");
      this.renderInspector(st);
      if (st.screen === "gameover") {
        this.renderGameOverModal(st);
      } else if (st.pendingEncounter) {
        this.renderEncounterModal(st);
      } else if (st.pendingHearthRegionId) {
        this.renderHearthModal(st.pendingHearthRegionId);
      } else if (this.journalOpen) {
        this.renderJournalModal(st);
      } else {
        this.elModalRoot.classList.add("hidden");
        this.elModalRoot.innerHTML = "";
      }
    }
    renderTimeline(st) {
      this.elTimelineTrack.innerHTML = "";
      for (const era of ERAS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "era-node";
        if (era.index === st.viewingEraIndex) {
          btn.classList.add("active");
        } else if (era.index <= st.eraIndex) {
          btn.classList.add("past");
        } else {
          btn.classList.add("locked");
        }
        btn.innerHTML = `<span class="era-kya">${era.kyaLabel}</span><span class="era-label">${era.shortTitle}</span>`;
        if (era.index <= st.eraIndex) {
          btn.addEventListener("click", () => {
            this.audio.play("click");
            this.sim.scrubToEra(era.index);
          });
        }
        this.elTimelineTrack.appendChild(btn);
      }
    }
    renderInspector(st) {
      if (!st.selectedRegionId || st.screen !== "playing") {
        this.elInspector.classList.add("hidden");
        return;
      }
      const id = st.selectedRegionId;
      const def = REGIONS[id];
      const rState = st.regions[id];
      const nativeSp = SPECIES[def.nativeSpecies];
      const sapiensSp = SPECIES.sapiens;
      this.elInspector.classList.remove("hidden");
      const hazardHtml = def.hazard ? `<span class="chip hazard">${TRAIT_ICONS[def.hazard]} ${def.hazardLabel}</span>` : "";
      const allianceHtml = rState.allied && def.nativeSpecies !== "sapiens" ? `<span class="chip alliance">${UI_ICONS.song} Allied</span>` : "";
      const hearthBadge = rState.hearthDiscovered ? `<span class="chip trait">${UI_ICONS.hearth} Hearth Documented</span>` : "";
      const nativeToolsHtml = nativeSp.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join("");
      const nativeTraitsHtml = nativeSp.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join("");
      const sapiensToolsHtml = st.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join("");
      const sapiensTraitsHtml = st.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join("");
      const reachableFromHere = this.sim.getReachableNeighbors(id);
      const incomingFrom = this.sim.findIncomingOrigin(id);
      let actionsHtml = "";
      if (rState.sapiensPresent) {
        if (reachableFromHere.length > 0) {
          actionsHtml += `
          <button id="btn-trace-from" class="action-btn" type="button" ${st.actionsLeft <= 0 ? "disabled" : ""}>
            <span>${UI_ICONS.route} Trace Migration Corridor</span>
            <span class="action-hint">1 Action</span>
          </button>`;
        }
        if (!rState.hearthDiscovered) {
          actionsHtml += `
          <button id="btn-explore-hearth" class="action-btn hearth-btn" type="button" ${st.actionsLeft <= 0 ? "disabled" : ""}>
            <span>${UI_ICONS.hearth} Excavate Hearth Remains</span>
            <span class="action-hint">1 Action</span>
          </button>`;
        }
      } else if (incomingFrom) {
        actionsHtml += `
        <button id="btn-migrate-into" class="action-btn" type="button" ${st.actionsLeft <= 0 ? "disabled" : ""}>
          <span>${UI_ICONS.route} Migrate from ${REGIONS[incomingFrom].shortName}</span>
          <span class="action-hint">1 Action</span>
        </button>`;
      } else {
        actionsHtml += `<div class="action-hint" style="padding:4px 2px;">Corridor locked or unreachable yet. Advance Era or settle a neighboring region first.</div>`;
      }
      this.elInspector.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${def.name}</h3>
          <div class="inspector-subtitle">${def.description}</div>
        </div>
        <button id="btn-close-inspector" class="close-x" type="button" aria-label="Close">\xD7</button>
      </div>
      <div class="badge-row" style="margin-bottom:9px;">
        ${hazardHtml}
        ${allianceHtml}
        ${hearthBadge}
      </div>

      <div class="species-row">
        <img src="${nativeSp.spritePath}" alt="${nativeSp.name}">
        <div class="species-meta">
          <div class="species-name">${nativeSp.name} ${def.nativeSpecies === "sapiens" ? "(Your Kin)" : "(Local Kin)"}</div>
          <div class="species-group-size">Group Size: ${def.nativeSpecies === "sapiens" ? st.sapiensGroupSize : nativeSp.baseGroupSize} \xB7 <em>${nativeSp.scientificName}</em></div>
          <div class="badge-row">${def.nativeSpecies === "sapiens" ? sapiensToolsHtml + sapiensTraitsHtml : nativeToolsHtml + nativeTraitsHtml}</div>
        </div>
      </div>

      ${def.nativeSpecies !== "sapiens" ? `
        <div class="species-row" style="opacity:0.92;">
          <img src="${sapiensSp.spritePath}" alt="${sapiensSp.name}">
          <div class="species-meta">
            <div class="species-name">Your Homo sapiens (${rState.sapiensPresent ? "Present" : "Compare"})</div>
            <div class="species-group-size">Cooperative Group: ${st.sapiensGroupSize}</div>
            <div class="badge-row">${sapiensToolsHtml}${sapiensTraitsHtml}</div>
          </div>
        </div>` : ""}

      <div class="inspector-actions">${actionsHtml}</div>
    `;
      document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.selectRegion(null);
      });
      document.getElementById("btn-trace-from")?.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.beginTrace(id);
      });
      document.getElementById("btn-explore-hearth")?.addEventListener("click", () => {
        this.sim.exploreHearth(id);
      });
      document.getElementById("btn-migrate-into")?.addEventListener("click", () => {
        if (incomingFrom) {
          this.sim.traceCorridor(incomingFrom, id);
        }
      });
    }
    renderEncounterModal(st) {
      const enc = st.pendingEncounter;
      const region = REGIONS[enc.regionId];
      const other = SPECIES[enc.otherSpecies];
      const sap = SPECIES.sapiens;
      this.elModalRoot.classList.remove("hidden");
      this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Cross-Species Encounter \xB7 ${region.name} \xB7 ${enc.scarcityLevel}</div>
            <h2 class="modal-title">Meeting ${other.name}</h2>
          </div>
        </div>
        <p style="margin:0 0 12px; font-size:14.5px; color:var(--parchment-dim); line-height:1.45;">
          Climate pressures have brought your migrating <em>Homo sapiens</em> band face-to-face with
          <strong>${other.name}</strong> over scarce foraging grounds. Compare toolkits and choose how to engage:
        </p>

        <div class="compare-grid">
          <div class="compare-box">
            <div class="species-row" style="margin:0; border:none; padding:0; background:none;">
              <img src="${sap.spritePath}" alt="${sap.name}">
              <div class="species-meta">
                <div class="species-name">Homo sapiens (You)</div>
                <div class="species-group-size">Cooperative Group: ${st.sapiensGroupSize}</div>
                <div class="badge-row">
                  ${st.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join("")}
                </div>
              </div>
            </div>
          </div>

          <div class="compare-box">
            <div class="species-row" style="margin:0; border:none; padding:0; background:none;">
              <img src="${other.spritePath}" alt="${other.name}">
              <div class="species-meta">
                <div class="species-name">${other.name}</div>
                <div class="species-group-size">Group Size: ${other.baseGroupSize} \xB7 <em>${other.scientificName}</em></div>
                <div class="badge-row">
                  ${other.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join("")}
                  ${other.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join("")}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="choice-grid">
          <button class="choice-card" data-choice="trade" type="button">
            <div>
              <div class="choice-title">${TOOL_ICONS[other.signatureTool]} Diplomacy &amp; Tool Trade</div>
              <div class="choice-desc">Negotiate fire-making techniques and stone-knapping craft across campfires.</div>
            </div>
            <div class="choice-effect">Gain ${TOOLS[other.signatureTool].name} \xB7 +130 Score</div>
          </button>

          <button class="choice-card" data-choice="genetic" type="button">
            <div>
              <div class="choice-title">${UI_ICONS.dna} Genetic Exchange</div>
              <div class="choice-desc">Intermarriage weaves resilient local genes into your lineage for harsh biomes.</div>
            </div>
            <div class="choice-effect">Gain ${TRAITS[other.signatureTrait].name} \xB7 +10 Vitality \xB7 +160 Score</div>
          </button>

          <button class="choice-card" data-choice="cultural" type="button">
            <div>
              <div class="choice-title">${UI_ICONS.song} Cultural Exchange</div>
              <div class="choice-desc">${other.culturalLore}</div>
            </div>
            <div class="choice-effect">Forge Alliance \xB7 +25 Kin \xB7 +14 Vitality \xB7 +150 Score</div>
          </button>
        </div>
      </div>
    `;
      this.elModalRoot.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = btn.dataset.choice;
          this.sim.resolveEncounter(c);
        });
      });
    }
    renderHearthModal(regionId) {
      const region = REGIONS[regionId];
      const h = region.hearth;
      this.elModalRoot.classList.remove("hidden");
      this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Ultimate Discovery Milestone \xB7 ${region.name}</div>
            <h2 class="modal-title">${h.siteName}</h2>
          </div>
        </div>
        <div class="hearth-showcase">
          <img src="assets/sprites/hearth_remains.png" alt="Ancient Hearth Remains">
          <div>
            <div style="font-size:13px; color:var(--ochre-gold); text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px;">
              ${h.eraNote} \xB7 +250 Score \xB7 +12 Vitality
            </div>
            <p style="margin:0 0 8px; font-size:15px; line-height:1.45; color:var(--parchment);">
              ${h.journalEntry}
            </p>
            <div style="font-size:13.5px; color:var(--parchment-dim);">
              <div><strong>Charred Bones:</strong> ${h.charredBones}</div>
              <div><strong>Forgotten Seeds:</strong> ${h.roastedSeeds}</div>
            </div>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button id="btn-close-hearth" class="btn-primary" type="button">Record in Journal</button>
        </div>
      </div>
    `;
      document.getElementById("btn-close-hearth")?.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.closeHearthModal();
      });
    }
    renderJournalModal(st) {
      this.elModalRoot.classList.remove("hidden");
      const entriesHtml = st.journal.length === 0 ? `<p style="color:var(--parchment-dim); font-size:14px;">No ancient hearths excavated yet. Select a settled region and click <strong>Excavate Hearth Remains</strong> to uncover charred bones and seeds from forgotten meals.</p>` : st.journal.map(
        (e) => `
          <div class="journal-entry">
            <h4>${UI_ICONS.hearth} ${e.siteName} <span style="font-size:12.5px; color:var(--parchment-dim); font-weight:400;">(${REGIONS[e.regionId].shortName} \xB7 ${e.eraLabel})</span></h4>
            <p style="margin-bottom:5px;">${e.entryText}</p>
            <p style="font-size:12.5px; color:var(--ochre-gold);">Bones: ${e.charredBones} \xB7 Seeds: ${e.roastedSeeds}</p>
          </div>`
      ).join("");
      this.elModalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-eyebrow">Cartographer's Field Archive</div>
            <h2 class="modal-title">Atlas Journal (${st.player.hearthsFound} / ${TARGET_HEARTHS} Hearths)</h2>
          </div>
          <button id="btn-close-journal" class="close-x" type="button" aria-label="Close">\xD7</button>
        </div>

        <div style="margin-bottom:12px;">
          <div class="stat-label" style="margin-bottom:5px;">Toolkit &amp; Genetic Adaptations</div>
          <div class="badge-row">
            ${st.tools.map((t) => `<span class="chip">${TOOL_ICONS[t]} ${TOOLS[t].name}</span>`).join("")}
            ${st.traits.map((tr) => `<span class="chip trait">${TRAIT_ICONS[tr]} ${TRAITS[tr].name}</span>`).join("")}
            ${st.alliances.map((sp) => `<span class="chip alliance">${UI_ICONS.song} Allied: ${SPECIES[sp].name}</span>`).join("")}
          </div>
        </div>

        <div class="stat-label">Excavated Hearth Remains</div>
        <div class="journal-list">${entriesHtml}</div>
      </div>
    `;
      document.getElementById("btn-close-journal")?.addEventListener("click", () => {
        this.audio.play("click");
        this.journalOpen = false;
        this.render(this.sim.state);
      });
    }
    renderGameOverModal(st) {
      this.elModalRoot.classList.remove("hidden");
      this.elModalRoot.innerHTML = `
      <div class="modal-card" style="text-align:center; max-width:560px;">
        <div class="modal-eyebrow">${st.victory ? "Expedition Complete \xB7 30,000 YA" : "Expedition Ended"}</div>
        <h2 class="modal-title" style="font-size:30px; margin-bottom:10px; color:${st.victory ? "var(--ochre-bright)" : "var(--ember-red)"};">
          ${st.victory ? "Atlas of Ancient Kin Completed" : "Migration Line Faltered"}
        </h2>
        <p style="margin:0 0 18px; font-size:15.5px; line-height:1.48; color:var(--parchment-dim);">
          ${st.endReason}
        </p>

        <div class="title-pillars" style="margin-bottom:20px; text-align:center;">
          <div class="pillar-chip">
            <strong>Final Score</strong>
            ${st.score}
          </div>
          <div class="pillar-chip">
            <strong>Hearths Found</strong>
            ${st.player.hearthsFound} / ${TARGET_HEARTHS}
          </div>
          <div class="pillar-chip">
            <strong>Alliances &amp; Kin</strong>
            ${st.alliances.length} Allies \xB7 ${st.sapiensGroupSize} Kin
          </div>
        </div>

        <button id="btn-restart" class="btn-primary" type="button">New Expedition</button>
      </div>
    `;
      document.getElementById("btn-restart")?.addEventListener("click", () => {
        this.audio.play("era");
        this.journalOpen = false;
        this.sim.restart();
      });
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
    const audio = new AtlasAudio();
    void audio.preload();
    const sim = new GameSimulation();
    const atlasScene = new AtlasScene();
    atlasScene.bindSimulation(sim);
    new HudController(sim, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0f1b2e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [atlasScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.pause();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.resume();
        });
      }
    });
    window.game = {
      get state() {
        return sim.state;
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (atlasScene.scene.isActive()) {
            atlasScene.stepSimulation(dt);
          }
        }
      },
      pause() {
        sim.pause();
      },
      resume() {
        sim.resume();
      },
      start() {
        audio.unlockAndStartBgm();
        sim.start();
      },
      restart() {
        sim.restart();
      },
      selectRegion(regionId) {
        sim.selectRegion(regionId);
      },
      traceCorridor(from, to) {
        return sim.traceCorridor(from, to);
      },
      exploreHearth(regionId) {
        return sim.exploreHearth(regionId);
      },
      resolveEncounter(choice) {
        return sim.resolveEncounter(choice);
      },
      advanceEra() {
        return sim.advanceEra();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVdNaW02Ni9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQXRsYXNTY2VuZS50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9pY29ucy50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXRsYXNBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQXRsYXNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0F0bGFzU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRW5jb3VudGVyQ2hvaWNlVHlwZSwgUmVnaW9uSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGlmIGZvbnQgbG9hZGluZyBwcm9taXNlIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdGxhc0F1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBHYW1lU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdGxhc1NjZW5lID0gbmV3IEF0bGFzU2NlbmUoKTtcbiAgYXRsYXNTY2VuZS5iaW5kU2ltdWxhdGlvbihzaW0pO1xuXG4gIG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBmMWIyZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2F0bGFzU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNpbS5wYXVzZSgpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNpbS5yZXN1bWUoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5zdGF0ZTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGlmIChhdGxhc1NjZW5lLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgICBhdGxhc1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zdGFydCgpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXN0YXJ0KCk7XG4gICAgfSxcbiAgICBzZWxlY3RSZWdpb24ocmVnaW9uSWQ6IFJlZ2lvbklkIHwgbnVsbCkge1xuICAgICAgc2ltLnNlbGVjdFJlZ2lvbihyZWdpb25JZCk7XG4gICAgfSxcbiAgICB0cmFjZUNvcnJpZG9yKGZyb206IFJlZ2lvbklkLCB0bzogUmVnaW9uSWQpIHtcbiAgICAgIHJldHVybiBzaW0udHJhY2VDb3JyaWRvcihmcm9tLCB0byk7XG4gICAgfSxcbiAgICBleHBsb3JlSGVhcnRoKHJlZ2lvbklkOiBSZWdpb25JZCkge1xuICAgICAgcmV0dXJuIHNpbS5leHBsb3JlSGVhcnRoKHJlZ2lvbklkKTtcbiAgICB9LFxuICAgIHJlc29sdmVFbmNvdW50ZXIoY2hvaWNlOiBFbmNvdW50ZXJDaG9pY2VUeXBlKSB7XG4gICAgICByZXR1cm4gc2ltLnJlc29sdmVFbmNvdW50ZXIoY2hvaWNlKTtcbiAgICB9LFxuICAgIGFkdmFuY2VFcmEoKSB7XG4gICAgICByZXR1cm4gc2ltLmFkdmFuY2VFcmEoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ21pZ3JhdGUnXG4gIHwgJ2VuY291bnRlcidcbiAgfCAndHJhZGUnXG4gIHwgJ2hlYXJ0aCdcbiAgfCAnY3Jpc2lzJ1xuICB8ICdlcmEnXG4gIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgY2xhc3MgQXRsYXNBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2F0bGFzX2FuY2llbnRfa2luX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2F0bGFzX2FtYmllbnQubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vY2xpY2sud2F2JyxcbiAgICAgICAgbWlncmF0ZTogJ2Fzc2V0cy9hdWRpby9taWdyYXRlLndhdicsXG4gICAgICAgIGVuY291bnRlcjogJ2Fzc2V0cy9hdWRpby9lbmNvdW50ZXIud2F2JyxcbiAgICAgICAgdHJhZGU6ICdhc3NldHMvYXVkaW8vdHJhZGUud2F2JyxcbiAgICAgICAgaGVhcnRoOiAnYXNzZXRzL2F1ZGlvL2hlYXJ0aC53YXYnLFxuICAgICAgICBjcmlzaXM6ICdhc3NldHMvYXVkaW8vY3Jpc2lzLndhdicsXG4gICAgICAgIGVyYTogJ2Fzc2V0cy9hdWRpby9lcmEud2F2JyxcbiAgICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBwcmVsb2FkIGVycm9ycyBpbiByZXN0cmljdGVkIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgeyByYXRlLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT1JSSURPUlMsIEVSQVMsIFJFR0lPTlMsIFJFR0lPTl9PUkRFUiwgU1BFQ0lFUyB9IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHsgR2FtZVNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFJlZ2lvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUmVnaW9uTm9kZVZpc3VhbCB7XG4gIGlkOiBSZWdpb25JZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBvdXRlclJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcG9ydHJhaXQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2FwaWVuc0JhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGhlYXJ0aEljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZUVmZmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDbGltYXRlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQXRsYXNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogR2FtZVNpbXVsYXRpb247XG4gIHByaXZhdGUgbWFwSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2xpbWF0ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvcnJpZG9yR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBub2RlcyA9IG5ldyBNYXA8UmVnaW9uSWQsIFJlZ2lvbk5vZGVWaXN1YWw+KCk7XG5cbiAgcHJpdmF0ZSBtYXBSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MjAgfTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVFZmZlY3RbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogQ2xpbWF0ZVBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIGJvdW5kUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXRsYXNTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFNpbXVsYXRpb24oc2ltOiBHYW1lU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhdGxhc19tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL2F0bGFzX21hcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlYXJ0aF9yZW1haW5zJywgJ2Fzc2V0cy9zcHJpdGVzL2hlYXJ0aF9yZW1haW5zLnBuZycpO1xuICAgIGZvciAoY29uc3Qgc3Agb2YgT2JqZWN0LnZhbHVlcyhTUEVDSUVTKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKHNwLnNwcml0ZUtleSwgc3Auc3ByaXRlUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwZjFiMmUnKTtcblxuICAgIHRoaXMubWFwSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXRsYXNfbWFwJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuY2xpbWF0ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmNvcnJpZG9yR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5pbml0UGFydGljbGVzKCk7XG4gICAgdGhpcy5jcmVhdGVSZWdpb25Ob2RlcygpO1xuXG4gICAgLy8gV2lyZSBzaW11bGF0aW9uIGV2ZW50c1xuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgdGhpcy5zaW0ub24oJ3N0YXRlQ2hhbmdlZCcsIHRoaXMub25TdGF0ZUNoYW5nZWQsIHRoaXMpO1xuICAgICAgdGhpcy5zaW0ub24oJ2NvcnJpZG9yVHJhY2VkJywgdGhpcy5vbkNvcnJpZG9yVHJhY2VkLCB0aGlzKTtcbiAgICAgIHRoaXMuc2ltLm9uKCdoZWFydGhEaXNjb3ZlcmVkJywgdGhpcy5vbkhlYXJ0aERpc2NvdmVyZWQsIHRoaXMpO1xuICAgICAgdGhpcy5zaW0ub24oJ2VuY291bnRlclJlc29sdmVkJywgdGhpcy5vbkVuY291bnRlclJlc29sdmVkLCB0aGlzKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgICAgdGhpcy5zaW0ub2ZmKCdzdGF0ZUNoYW5nZWQnLCB0aGlzLm9uU3RhdGVDaGFuZ2VkLCB0aGlzKTtcbiAgICAgICAgdGhpcy5zaW0ub2ZmKCdjb3JyaWRvclRyYWNlZCcsIHRoaXMub25Db3JyaWRvclRyYWNlZCwgdGhpcyk7XG4gICAgICAgIHRoaXMuc2ltLm9mZignaGVhcnRoRGlzY292ZXJlZCcsIHRoaXMub25IZWFydGhEaXNjb3ZlcmVkLCB0aGlzKTtcbiAgICAgICAgdGhpcy5zaW0ub2ZmKCdlbmNvdW50ZXJSZXNvbHZlZCcsIHRoaXMub25FbmNvdW50ZXJSZXNvbHZlZCwgdGhpcyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hOb2RlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC4zKSAqIDAuMDE4LFxuICAgICAgICB2eTogMC4wMTIgKyBNYXRoLnJhbmRvbSgpICogMC4wMixcbiAgICAgICAgc2l6ZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUmVnaW9uTm9kZXMoKTogdm9pZCB7XG4gICAgdGhpcy5ub2Rlcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgUkVHSU9OX09SREVSKSB7XG4gICAgICBjb25zdCBkZWYgPSBSRUdJT05TW2lkXTtcbiAgICAgIGNvbnN0IHNwID0gU1BFQ0lFU1tkZWYubmF0aXZlU3BlY2llc107XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IG91dGVyUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBwb3J0cmFpdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHNwLnNwcml0ZUtleSkuc2V0RGlzcGxheVNpemUoNTQsIDU0KTtcbiAgICAgIGNvbnN0IHNhcGllbnNCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgyMiwgLTIwLCBTUEVDSUVTLnNhcGllbnMuc3ByaXRlS2V5KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoMjgsIDI4KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBoZWFydGhJY29uID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKC0yNCwgLTIwLCAnaGVhcnRoX3JlbWFpbnMnKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoMzAsIDMwKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDM5LCBkZWYuc2hvcnROYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmNGU2YzgnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgcGFkWCA9IDk7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWF4KDY0LCBsYWJlbFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgICBjb25zdCBiaCA9IDIyO1xuICAgICAgbGFiZWxCZy5maWxsU3R5bGUoMHgwZjFiMmUsIDAuODgpO1xuICAgICAgbGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgMzkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgICBsYWJlbEJnLmxpbmVTdHlsZSgxLCAweGU2Yjg2YSwgMC42NSk7XG4gICAgICBsYWJlbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIDM5IC0gYmggLyAyLCBidywgYmgsIDYpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgNCwgOTYsIDk2KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICAgICAgdGhpcy5zaW0uc2VsZWN0UmVnaW9uKGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBjb250YWluZXIuc2V0U2NhbGUoMS4wNyk7XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEuMCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbb3V0ZXJSaW5nLCBwb3J0cmFpdCwgc2FwaWVuc0JhZGdlLCBoZWFydGhJY29uLCBsYWJlbEJnLCBsYWJlbFRleHQsIGhpdFpvbmVdKTtcblxuICAgICAgdGhpcy5ub2Rlcy5zZXQoaWQsIHtcbiAgICAgICAgaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgb3V0ZXJSaW5nLFxuICAgICAgICBwb3J0cmFpdCxcbiAgICAgICAgc2FwaWVuc0JhZGdlLFxuICAgICAgICBoZWFydGhJY29uLFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgyNDAsIGhlaWdodCk7XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aXRoIGF0bGFzX21hcCAoMjA0OHgxMDI0ID0gMjoxIGFzcGVjdCksIGtlZXBpbmcgcmVnaW9ucyBmcmFtZWRcbiAgICBjb25zdCBtYXBBc3BlY3QgPSAyLjA7XG4gICAgY29uc3Qgdmlld0FzcGVjdCA9IHNhZmVXIC8gc2FmZUg7XG5cbiAgICBsZXQgZHJhd1c6IG51bWJlcjtcbiAgICBsZXQgZHJhd0g6IG51bWJlcjtcbiAgICBpZiAodmlld0FzcGVjdCA+IG1hcEFzcGVjdCkge1xuICAgICAgZHJhd1cgPSBzYWZlVztcbiAgICAgIGRyYXdIID0gc2FmZVcgLyBtYXBBc3BlY3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdIID0gc2FmZUg7XG4gICAgICBkcmF3VyA9IHNhZmVIICogbWFwQXNwZWN0O1xuICAgIH1cblxuICAgIGNvbnN0IG9mZnNldFggPSAoc2FmZVcgLSBkcmF3VykgKiAwLjU7XG4gICAgY29uc3Qgb2Zmc2V0WSA9IChzYWZlSCAtIGRyYXdIKSAqIDAuNTtcblxuICAgIHRoaXMubWFwUmVjdCA9IHsgeDogb2Zmc2V0WCwgeTogb2Zmc2V0WSwgdzogZHJhd1csIGg6IGRyYXdIIH07XG4gICAgdGhpcy5tYXBJbWFnZS5zZXRQb3NpdGlvbihvZmZzZXRYLCBvZmZzZXRZKS5zZXREaXNwbGF5U2l6ZShkcmF3VywgZHJhd0gpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHNhZmVXIDwgOTAwIHx8IHNhZmVIIDwgNTAwO1xuICAgIGNvbnN0IHBvcnRyYWl0U2l6ZSA9IGNvbXBhY3QgPyA0MiA6IDU2O1xuICAgIGNvbnN0IGJhZGdlU2l6ZSA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGNvbnN0IGxhYmVsWSA9IGNvbXBhY3QgPyAzMSA6IDQwO1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVzLmdldChpZCk7XG4gICAgICBpZiAoIW5vZGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5yZWdpb25Ub1NjcmVlbihpZCk7XG4gICAgICBub2RlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgbm9kZS5wb3J0cmFpdC5zZXREaXNwbGF5U2l6ZShwb3J0cmFpdFNpemUsIHBvcnRyYWl0U2l6ZSk7XG4gICAgICBub2RlLnNhcGllbnNCYWRnZS5zZXREaXNwbGF5U2l6ZShiYWRnZVNpemUsIGJhZGdlU2l6ZSkuc2V0UG9zaXRpb24ocG9ydHJhaXRTaXplICogMC40LCAtcG9ydHJhaXRTaXplICogMC4zNik7XG4gICAgICBub2RlLmhlYXJ0aEljb24uc2V0RGlzcGxheVNpemUoYmFkZ2VTaXplICsgMiwgYmFkZ2VTaXplICsgMikuc2V0UG9zaXRpb24oLXBvcnRyYWl0U2l6ZSAqIDAuNDIsIC1wb3J0cmFpdFNpemUgKiAwLjM2KTtcbiAgICAgIG5vZGUubGFiZWxUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpLnNldFkobGFiZWxZKTtcblxuICAgICAgbm9kZS5sYWJlbEJnLmNsZWFyKCk7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWF4KDU4LCBub2RlLmxhYmVsVGV4dC53aWR0aCArIDE2KTtcbiAgICAgIGNvbnN0IGJoID0gY29tcGFjdCA/IDE5IDogMjI7XG4gICAgICBub2RlLmxhYmVsQmcuZmlsbFN0eWxlKDB4MGYxYjJlLCAwLjkpO1xuICAgICAgbm9kZS5sYWJlbEJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCBsYWJlbFkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgICBub2RlLmxhYmVsQmcubGluZVN0eWxlKDEsIDB4ZTZiODZhLCAwLjY1KTtcbiAgICAgIG5vZGUubGFiZWxCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCBsYWJlbFkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoTm9kZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaW9uVG9TY3JlZW4oaWQ6IFJlZ2lvbklkKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBkZWYgPSBSRUdJT05TW2lkXTtcbiAgICBjb25zdCBzYWZlUGFkWCA9IDY4O1xuICAgIGNvbnN0IHNhZmVUb3AgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDUwMCA/IDY0IDogODg7XG4gICAgY29uc3Qgc2FmZUJvdHRvbSA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNTAwID8gNjYgOiA5MjtcblxuICAgIGNvbnN0IHJhd1ggPSB0aGlzLm1hcFJlY3QueCArIGRlZi51ICogdGhpcy5tYXBSZWN0Lnc7XG4gICAgY29uc3QgcmF3WSA9IHRoaXMubWFwUmVjdC55ICsgZGVmLnYgKiB0aGlzLm1hcFJlY3QuaDtcblxuICAgIHJldHVybiB7XG4gICAgICB4OiBQaGFzZXIuTWF0aC5DbGFtcChyYXdYLCBzYWZlUGFkWCwgTWF0aC5tYXgoc2FmZVBhZFgsIHRoaXMuc2NhbGUud2lkdGggLSBzYWZlUGFkWCkpLFxuICAgICAgeTogUGhhc2VyLk1hdGguQ2xhbXAocmF3WSwgc2FmZVRvcCwgTWF0aC5tYXgoc2FmZVRvcCwgdGhpcy5zY2FsZS5oZWlnaHQgLSBzYWZlQm90dG9tKSksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgb25TdGF0ZUNoYW5nZWQoKTogdm9pZCB7XG4gICAgdGhpcy5yZWZyZXNoTm9kZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Db3JyaWRvclRyYWNlZChfZnJvbTogUmVnaW9uSWQsIHRvOiBSZWdpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMucmVnaW9uVG9TY3JlZW4odG8pO1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICBhZ2U6IDAsXG4gICAgICBkdXJhdGlvbjogMS4xLFxuICAgICAgY29sb3I6IDB4ZjVkMzhjLFxuICAgICAgbWF4UmFkaXVzOiA3OCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25IZWFydGhEaXNjb3ZlcmVkKHJlZ2lvbklkOiBSZWdpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMucmVnaW9uVG9TY3JlZW4ocmVnaW9uSWQpO1xuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICBhZ2U6IDAsXG4gICAgICBkdXJhdGlvbjogMS4zNSxcbiAgICAgIGNvbG9yOiAweGY0YTI2MSxcbiAgICAgIG1heFJhZGl1czogOTYsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uRW5jb3VudGVyUmVzb2x2ZWQocmVnaW9uSWQ6IFJlZ2lvbklkKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5yZWdpb25Ub1NjcmVlbihyZWdpb25JZCk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjAsXG4gICAgICBjb2xvcjogMHg2NGI1ODksXG4gICAgICBtYXhSYWRpdXM6IDcyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTm9kZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgdHJhY2VUYXJnZXRzID0gc3QudHJhY2luZ0Zyb21SZWdpb25JZFxuICAgICAgPyB0aGlzLnNpbS5nZXRSZWFjaGFibGVOZWlnaGJvcnMoc3QudHJhY2luZ0Zyb21SZWdpb25JZClcbiAgICAgIDogW107XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIFJFR0lPTl9PUkRFUikge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KGlkKTtcbiAgICAgIGlmICghbm9kZSkgY29udGludWU7XG4gICAgICBjb25zdCByU3RhdGUgPSBzdC5yZWdpb25zW2lkXTtcbiAgICAgIGNvbnN0IGRlZiA9IFJFR0lPTlNbaWRdO1xuXG4gICAgICAvLyBTaG93IHNhcGllbnMgYmFkZ2UgaWYgc2FwaWVucyBzZXR0bGVkIGEgbm9uLUFmcmljYSByZWdpb25cbiAgICAgIG5vZGUuc2FwaWVuc0JhZGdlLnNldFZpc2libGUoclN0YXRlLnNhcGllbnNQcmVzZW50ICYmIGRlZi5uYXRpdmVTcGVjaWVzICE9PSAnc2FwaWVucycpO1xuICAgICAgbm9kZS5oZWFydGhJY29uLnNldFZpc2libGUoclN0YXRlLmhlYXJ0aERpc2NvdmVyZWQpO1xuXG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc3Quc2VsZWN0ZWRSZWdpb25JZCA9PT0gaWQ7XG4gICAgICBjb25zdCBpc1RyYWNlVGFyZ2V0ID0gdHJhY2VUYXJnZXRzLmluY2x1ZGVzKGlkKTtcblxuICAgICAgbm9kZS5vdXRlclJpbmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IHRoaXMuc2NhbGUud2lkdGggPCA5MDAgPyAyNSA6IDMyO1xuXG4gICAgICBpZiAoclN0YXRlLnNhcGllbnNQcmVzZW50KSB7XG4gICAgICAgIG5vZGUub3V0ZXJSaW5nLmxpbmVTdHlsZSgzLCAweGY1ZDM4YywgMC45Mik7XG4gICAgICAgIG5vZGUub3V0ZXJSaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByYWRpdXMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcubGluZVN0eWxlKDIsIDB4OGVjYWU2LCAwLjU1KTtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG4gICAgICB9XG5cbiAgICAgIGlmIChyU3RhdGUuYWxsaWVkICYmIGRlZi5uYXRpdmVTcGVjaWVzICE9PSAnc2FwaWVucycpIHtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcubGluZVN0eWxlKDIuNSwgMHg2NGI1ODksIDAuOSk7XG4gICAgICAgIG5vZGUub3V0ZXJSaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByYWRpdXMgKyA1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcubGluZVN0eWxlKDMsIDB4ZmZmM2QxLCAwLjk1KTtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyArIDkpO1xuICAgICAgfSBlbHNlIGlmIChpc1RyYWNlVGFyZ2V0KSB7XG4gICAgICAgIG5vZGUub3V0ZXJSaW5nLmxpbmVTdHlsZSgzLjUsIDB4ZjRhMjYxLCAwLjk1KTtcbiAgICAgICAgbm9kZS5vdXRlclJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyArIDgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdFNlY29uZHM7XG5cbiAgICAvLyBVcGRhdGUgcmlwcGxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucmlwcGxlc1tpXS5hZ2UgKz0gZHRTZWNvbmRzO1xuICAgICAgaWYgKHRoaXMucmlwcGxlc1tpXS5hZ2UgPj0gdGhpcy5yaXBwbGVzW2ldLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFtYmllbnQgY2xpbWF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIHAueCA9IChwLnggKyBwLnZ4ICogZHRTZWNvbmRzICsgMSkgJSAxO1xuICAgICAgcC55ID0gKHAueSArIHAudnkgKiBkdFNlY29uZHMgKyAxKSAlIDE7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q2xpbWF0ZUxheWVyKCk7XG4gICAgdGhpcy5kcmF3Q29ycmlkb3JzKCk7XG4gICAgdGhpcy5kcmF3RnhMYXllcigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltICYmIHRoaXMuc2ltLmlzUGF1c2VkKCkpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbGltYXRlTGF5ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY2xpbWF0ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBjb25zdCBlcmEgPSBFUkFTW3RoaXMuc2ltLnN0YXRlLnZpZXdpbmdFcmFJbmRleF07XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40KTtcblxuICAgIGlmIChlcmEuY3Jpc2lzVHlwZSA9PT0gJ2dyZWVuX3NhaGFyYScpIHtcbiAgICAgIC8vIEx1c2ggZW1lcmFsZC1vY2hyZSBvYXNpcyBnbG93IGFjcm9zcyBOb3J0aCBBZnJpY2EgJiBBcmFiaWFcbiAgICAgIGNvbnN0IGFmID0gdGhpcy5yZWdpb25Ub1NjcmVlbignYWZyaWNhJyk7XG4gICAgICBjb25zdCBsdiA9IHRoaXMucmVnaW9uVG9TY3JlZW4oJ2xldmFudCcpO1xuICAgICAgZy5maWxsU3R5bGUoMHg0ZWE4NzYsIDAuMTYgKyBwdWxzZSAqIDAuMDgpO1xuICAgICAgZy5maWxsRWxsaXBzZShhZi54ICsgMjUsIGFmLnkgLSAzMCwgMjYwLCAxNDUpO1xuICAgICAgZy5maWxsRWxsaXBzZShsdi54IC0gMTAsIGx2LnkgKyA1LCAxOTAsIDEyMCk7XG4gICAgfSBlbHNlIGlmIChlcmEuY3Jpc2lzVHlwZSA9PT0gJ2FyaWRpZmljYXRpb24nKSB7XG4gICAgICBjb25zdCBhZiA9IHRoaXMucmVnaW9uVG9TY3JlZW4oJ2FmcmljYScpO1xuICAgICAgZy5maWxsU3R5bGUoMHhkOThhM2MsIDAuMTUgKyBwdWxzZSAqIDAuMDcpO1xuICAgICAgZy5maWxsRWxsaXBzZShhZi54LCBhZi55IC0gMTAsIDI1MCwgMTU1KTtcbiAgICB9IGVsc2UgaWYgKGVyYS5jcmlzaXNUeXBlID09PSAndm9sY2FuaWNfd2ludGVyJykge1xuICAgICAgLy8gV2FybSB2b2xjYW5pYyBhc2ggaGF6ZSArIGRyaWZ0aW5nIGFzaCBzcGVja3NcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWYxOTI0LCAwLjI0ICsgcHVsc2UgKiAwLjA2KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhlOGM3YTMsIHAuYWxwaGEgKiAwLjYpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocC54ICogdywgcC55ICogaCwgcC5zaXplKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGVyYS5jcmlzaXNUeXBlID09PSAnZ2xhY2lhbF9hZHZhbmNlJyB8fCBlcmEuY3Jpc2lzVHlwZSA9PT0gJ2dsYWNpYWxfbWF4aW11bScpIHtcbiAgICAgIC8vIEFkdmFuY2luZyBub3J0aGVybiBpY2Ugc2hlZXRzIG92ZXIgRXVyb3BlICYgbm9ydGhlcm4gQXNpYVxuICAgICAgY29uc3QgZGVwdGhGYWN0b3IgPSBlcmEuY3Jpc2lzVHlwZSA9PT0gJ2dsYWNpYWxfbWF4aW11bScgPyAwLjM2IDogMC4yNztcbiAgICAgIGNvbnN0IGljZUggPSBoICogKGRlcHRoRmFjdG9yICsgcHVsc2UgKiAwLjAxNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGNjZThmNCwgZXJhLmNyaXNpc1R5cGUgPT09ICdnbGFjaWFsX21heGltdW0nID8gMC4zMiA6IDAuMjIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDAsIDApO1xuICAgICAgZy5saW5lVG8odywgMCk7XG4gICAgICBnLmxpbmVUbyh3LCBpY2VIICogMC44OCk7XG4gICAgICBnLmxpbmVUbyh3ICogMC43OCwgaWNlSCAqIDEuMDQpO1xuICAgICAgZy5saW5lVG8odyAqIDAuNTYsIGljZUggKiAwLjgyKTtcbiAgICAgIGcubGluZVRvKHcgKiAwLjM0LCBpY2VIICogMS4xMik7XG4gICAgICBnLmxpbmVUbyh3ICogMC4xNiwgaWNlSCAqIDAuOTIpO1xuICAgICAgZy5saW5lVG8oMCwgaWNlSCAqIDAuNzgpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcblxuICAgICAgZy5saW5lU3R5bGUoMiwgMHhlOGY3ZmYsIDAuNTUpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERyaWZ0aW5nIGdsYWNpYWwgc25vdyBtb3Rlc1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICAgIGlmIChwLnkgPCBkZXB0aEZhY3RvciArIDAuMjIpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGU4ZjdmZiwgcC5hbHBoYSAqIDAuNzUpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShwLnggKiB3LCBwLnkgKiBoLCBwLnNpemUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlcmEuY3Jpc2lzVHlwZSA9PT0gJ2ludGVyZ2xhY2lhbCcpIHtcbiAgICAgIC8vIFdhcm0gc3VubGl0IGJhbmQgb3ZlciBFdXJhc2lhXG4gICAgICBjb25zdCBldSA9IHRoaXMucmVnaW9uVG9TY3JlZW4oJ2V1cm9wZScpO1xuICAgICAgY29uc3QgZWEgPSB0aGlzLnJlZ2lvblRvU2NyZWVuKCdlYXN0X2FzaWEnKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZTZiODZhLCAwLjEgKyBwdWxzZSAqIDAuMDUpO1xuICAgICAgZy5maWxsRWxsaXBzZSgoZXUueCArIGVhLngpICogMC41LCAoZXUueSArIGVhLnkpICogMC41LCB3ICogMC41NSwgaCAqIDAuMzIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvcnJpZG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jb3JyaWRvckdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG5cbiAgICBjb25zdCBzdCA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IG9wZW4gPSB0aGlzLnNpbS5nZXRPcGVuQ29ycmlkb3JzKHN0LnZpZXdpbmdFcmFJbmRleCk7XG4gICAgY29uc3QgdHJhY2VGcm9tID0gc3QudHJhY2luZ0Zyb21SZWdpb25JZDtcblxuICAgIGZvciAoY29uc3QgYyBvZiBvcGVuKSB7XG4gICAgICBjb25zdCBwMCA9IHRoaXMucmVnaW9uVG9TY3JlZW4oYy5mcm9tKTtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy5yZWdpb25Ub1NjcmVlbihjLnRvKTtcbiAgICAgIGNvbnN0IG1pZFggPSAocDAueCArIHAyLngpICogMC41O1xuICAgICAgY29uc3QgbWlkWSA9IChwMC55ICsgcDIueSkgKiAwLjU7XG4gICAgICBjb25zdCBkeCA9IHAyLnggLSBwMC54O1xuICAgICAgY29uc3QgZHkgPSBwMi55IC0gcDAueTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICBjb25zdCBueCA9IC1keSAvIGxlbjtcbiAgICAgIGNvbnN0IG55ID0gZHggLyBsZW47XG4gICAgICBjb25zdCBjdHJsWCA9IG1pZFggKyBueCAqIGMuY3VydmVPZmZzZXQ7XG4gICAgICBjb25zdCBjdHJsWSA9IG1pZFkgKyBueSAqIGMuY3VydmVPZmZzZXQ7XG5cbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gc3QuYWN0aXZlQ29ycmlkb3JzLmluY2x1ZGVzKGMuaWQpO1xuICAgICAgY29uc3QgaXNIaWdobGlnaHRlZCA9XG4gICAgICAgIHRyYWNlRnJvbSAhPT0gbnVsbCAmJlxuICAgICAgICAoKGMuZnJvbSA9PT0gdHJhY2VGcm9tICYmICFzdC5yZWdpb25zW2MudG9dLnNhcGllbnNQcmVzZW50KSB8fFxuICAgICAgICAgIChjLnRvID09PSB0cmFjZUZyb20gJiYgIXN0LnJlZ2lvbnNbYy5mcm9tXS5zYXBpZW5zUHJlc2VudCkpO1xuXG4gICAgICBjb25zdCBzdGVwcyA9IDI2O1xuICAgICAgY29uc3QgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgICAgcHRzLnB1c2goe1xuICAgICAgICAgIHg6IGludiAqIGludiAqIHAwLnggKyAyICogaW52ICogdCAqIGN0cmxYICsgdCAqIHQgKiBwMi54LFxuICAgICAgICAgIHk6IGludiAqIGludiAqIHAwLnkgKyAyICogaW52ICogdCAqIGN0cmxZICsgdCAqIHQgKiBwMi55LFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzQWN0aXZlKSB7XG4gICAgICAgIC8vIEx1bWlub3VzIGdvbGRlbi1vY2hyZSBhY3RpdmUgbWlncmF0aW9uIHdhdmVcbiAgICAgICAgZy5saW5lU3R5bGUoOCwgMHhmNWQzOGMsIDAuMTYpO1xuICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG4gICAgICAgIGcubGluZVN0eWxlKDMuMiwgMHhmNWQzOGMsIDAuOTIpO1xuICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG5cbiAgICAgICAgLy8gVHJhdmVsaW5nIG1pZ3JhdGlvbiB3YXZlIGJlYWRzXG4gICAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgMzsgYisrKSB7XG4gICAgICAgICAgY29uc3QgdSA9ICh0aGlzLmVsYXBzZWQgKiAwLjM0ICsgYiAvIDMpICUgMTtcbiAgICAgICAgICBjb25zdCBpZHggPSBNYXRoLm1pbihzdGVwcywgTWF0aC5mbG9vcih1ICogc3RlcHMpKTtcbiAgICAgICAgICBjb25zdCBwdCA9IHB0c1tpZHhdO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmNWQ2LCAwLjk1KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgNC4yKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGY0YTI2MSwgMC4zNSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIDguNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoaXNIaWdobGlnaHRlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMCk7XG4gICAgICAgIGcubGluZVN0eWxlKDcsIDB4ZjRhMjYxLCAwLjI1ICogcHVsc2UpO1xuICAgICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGcsIHB0cyk7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZkMjhhLCAwLjk1KTtcbiAgICAgICAgdGhpcy5zdHJva2VEYXNoZWRQb2x5bGluZShnLCBwdHMsIDIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3VidGxlIGNhcnRvZ3JhcGhpYyBkYXNoZWQgY29ycmlkb3JcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhlNmI4NmEsIDAuNDIpO1xuICAgICAgICB0aGlzLnN0cm9rZURhc2hlZFBvbHlsaW5lKGcsIHB0cywgMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VQb2x5bGluZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10pOiB2b2lkIHtcbiAgICBpZiAocHRzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VEYXNoZWRQb2x5bGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSxcbiAgICBzdHJpZGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSArPSBzdHJpZGUpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgZy5saW5lVG8ocHRzW2kgKyAxXS54LCBwdHNbaSArIDFdLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnhMYXllcigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEV4cGFuZGluZyBkaXNjb3ZlcnkgLyBtaWdyYXRpb24gcmlwcGxlc1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIGNvbnN0IHAgPSByLmFnZSAvIHIuZHVyYXRpb247XG4gICAgICBjb25zdCByYWQgPSAxOCArIChyLm1heFJhZGl1cyAtIDE4KSAqICgxIC0gTWF0aC5wb3coMSAtIHAsIDIpKTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHApO1xuICAgICAgZy5saW5lU3R5bGUoMy4yLCByLmNvbG9yLCBhbHBoYSAqIDAuOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgcmFkKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZmY1ZDYsIGFscGhhICogMC41KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByYWQgKiAwLjcyKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZ2xvd2luZyBlbWJlciBwdWxzZSBvdmVyIGRpc2NvdmVyZWQgaGVhcnRoc1xuICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICAgIGNvbnN0IGdsb3cgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjIpO1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgICAgaWYgKHN0LnJlZ2lvbnNbaWRdLmhlYXJ0aERpc2NvdmVyZWQpIHtcbiAgICAgICAgICBjb25zdCBwb3MgPSB0aGlzLnJlZ2lvblRvU2NyZWVuKGlkKTtcbiAgICAgICAgICBjb25zdCBvZmYgPSB0aGlzLnNjYWxlLndpZHRoIDwgOTAwID8gLTE4IDogLTI0O1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZjRhMjYxLCAwLjE4ICsgZ2xvdyAqIDAuMTYpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShwb3MueCArIG9mZiwgcG9zLnkgKyBvZmYgKiAwLjg1LCAxNiArIGdsb3cgKiA0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENvcnJpZG9yRGVmLFxuICBFcmFEZWYsXG4gIFJlZ2lvbkRlZixcbiAgUmVnaW9uSWQsXG4gIFNwZWNpZXNEZWYsXG4gIFNwZWNpZXNJZCxcbiAgVG9vbERlZixcbiAgVG9vbElkLFxuICBUcmFpdERlZixcbiAgVHJhaXRJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUQVJHRVRfSEVBUlRIUyA9IDQ7XG5cbmV4cG9ydCBjb25zdCBUT09MUzogUmVjb3JkPFRvb2xJZCwgVG9vbERlZj4gPSB7XG4gIGhhbmRfYXhlOiB7XG4gICAgaWQ6ICdoYW5kX2F4ZScsXG4gICAgbmFtZTogJ0FjaGV1bGVhbiBIYW5kIEF4ZScsXG4gICAgZGVzYzogJ1RlYXJkcm9wIHN0b25lIGJpZmFjZSBmb3IgaGVhdnkgd29vZHdvcmtpbmcgYW5kIGJ1dGNoZXJ5LicsXG4gIH0sXG4gIGZsYWtlX2JsYWRlOiB7XG4gICAgaWQ6ICdmbGFrZV9ibGFkZScsXG4gICAgbmFtZTogJ0xldmFsbG9pcyBGbGFrZSBCbGFkZScsXG4gICAgZGVzYzogJ1ByZXBhcmVkLWNvcmUgcmF6b3IgZmxpbnQgYmxhZGVzIGlkZWFsIGZvciBJY2UgQWdlIGh1bnRpbmcuJyxcbiAgfSxcbiAgYm9uZV9uZWVkbGU6IHtcbiAgICBpZDogJ2JvbmVfbmVlZGxlJyxcbiAgICBuYW1lOiAnRXllZCBCb25lIE5lZWRsZScsXG4gICAgZGVzYzogJ0VuYWJsZXMgdGFpbG9yZWQgZnVyIGdhcm1lbnRzIGFnYWluc3Qgc3ViLXplcm8gZ2xhY2lhbCB3aW5kcy4nLFxuICB9LFxuICBmaXJlX2tpdDoge1xuICAgIGlkOiAnZmlyZV9raXQnLFxuICAgIG5hbWU6ICdIZWFydGggRmlyZSBLaXQnLFxuICAgIGRlc2M6ICdDb250cm9sbGVkIGZpcmUtbWFraW5nIGZvciBjb29raW5nLCB3YXJtdGgsIGFuZCBuaWdodCBzYWZldHkuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUUkFJVFM6IFJlY29yZDxUcmFpdElkLCBUcmFpdERlZj4gPSB7XG4gIGFyaWRfcmVzaWxpZW5jZToge1xuICAgIGlkOiAnYXJpZF9yZXNpbGllbmNlJyxcbiAgICBuYW1lOiAnU2F2YW5uYWggRW5kdXJhbmNlJyxcbiAgICBkZXNjOiAnTG9uZy1kaXN0YW5jZSB0aGVybW9yZWd1bGF0aW9uIGFjcm9zcyBhcmlkIHBsYWlucyBhbmQgY29ycmlkb3JzLicsXG4gIH0sXG4gIGNvbGRfYWRhcHQ6IHtcbiAgICBpZDogJ2NvbGRfYWRhcHQnLFxuICAgIG5hbWU6ICdDb2xkLUNsaW1hdGUgUmVzaWxpZW5jZScsXG4gICAgZGVzYzogJ05lYW5kZXJ0aGFsLWRlcml2ZWQgc2tpbiwgbGlwaWQsIGFuZCBpbW11bmUgdmFyaWFudHMgZm9yIGdsYWNpYWwgd2ludGVycy4nLFxuICB9LFxuICBhbHRpdHVkZV9hZGFwdDoge1xuICAgIGlkOiAnYWx0aXR1ZGVfYWRhcHQnLFxuICAgIG5hbWU6ICdIaWdoLUFsdGl0dWRlIEFkYXB0YXRpb24nLFxuICAgIGRlc2M6ICdEZW5pc292YW4gRVBBUzEgb3h5Z2VuLWVmZmljaWVuY3kgZ2VuZSBmb3IgdGhlIFRpYmV0YW4gUGxhdGVhdS4nLFxuICB9LFxuICBpc2xhbmRfZm9yYWdlOiB7XG4gICAgaWQ6ICdpc2xhbmRfZm9yYWdlJyxcbiAgICBuYW1lOiAnSXNsYW5kIEZvcmFnaW5nIEFnaWxpdHknLFxuICAgIGRlc2M6ICdSZXNvdXJjZWZ1bCBjb2FzdGFsIGFuZCBmb3Jlc3QgZm9yYWdpbmcgZHVyaW5nIGlzbGFuZCBzY2FyY2l0eS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJRVM6IFJlY29yZDxTcGVjaWVzSWQsIFNwZWNpZXNEZWY+ID0ge1xuICBzYXBpZW5zOiB7XG4gICAgaWQ6ICdzYXBpZW5zJyxcbiAgICBuYW1lOiAnSG9tbyBzYXBpZW5zJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0guIHNhcGllbnMnLFxuICAgIHNwcml0ZUtleTogJ3NwZWNpZXNfc2FwaWVucycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3NwZWNpZXNfc2FwaWVucy5wbmcnLFxuICAgIGNvbG9yOiAnI2Y1ZDM4YycsXG4gICAgYmFzZUdyb3VwU2l6ZTogNDUsXG4gICAgdG9vbHM6IFsnaGFuZF9heGUnLCAnZmlyZV9raXQnXSxcbiAgICB0cmFpdHM6IFsnYXJpZF9yZXNpbGllbmNlJ10sXG4gICAgc3VtbWFyeTogJ1dpZGUtcmFuZ2luZyBzeW1ib2xpYyB0aGlua2VycyB3aXRoIGxvbmctZGlzdGFuY2UgZXhjaGFuZ2UgbmV0d29ya3MuJyxcbiAgICBzaWduYXR1cmVUb29sOiAnZmlyZV9raXQnLFxuICAgIHNpZ25hdHVyZVRyYWl0OiAnYXJpZF9yZXNpbGllbmNlJyxcbiAgICBjdWx0dXJhbExvcmU6ICdPY2hyZSBwaWdtZW50cywgc2hlbGwgYmVhZHMsIGFuZCBvcmFsIG1hcHMgYmluZCBkaXN0YW50IGJhbmRzIHRvZ2V0aGVyLicsXG4gIH0sXG4gIG5lYW5kZXJ0aGFsOiB7XG4gICAgaWQ6ICduZWFuZGVydGhhbCcsXG4gICAgbmFtZTogJ05lYW5kZXJ0aGFscycsXG4gICAgc2NpZW50aWZpY05hbWU6ICdILiBuZWFuZGVydGhhbGVuc2lzJyxcbiAgICBzcHJpdGVLZXk6ICdzcGVjaWVzX25lYW5kZXJ0aGFsJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvc3BlY2llc19uZWFuZGVydGhhbC5wbmcnLFxuICAgIGNvbG9yOiAnIzhlY2FlNicsXG4gICAgYmFzZUdyb3VwU2l6ZTogMjIsXG4gICAgdG9vbHM6IFsnZmxha2VfYmxhZGUnLCAnZmlyZV9raXQnXSxcbiAgICB0cmFpdHM6IFsnY29sZF9hZGFwdCddLFxuICAgIHN1bW1hcnk6ICdDb2xkLWZvcmdlZCBFdXJhc2lhbiBodW50ZXJzIHdpdGggc3RvdXQgYnVpbGRzLCBjYXJlIGZvciBlbGRlcnMsIGFuZCBMZXZhbGxvaXMgYmxhZGVzLicsXG4gICAgc2lnbmF0dXJlVG9vbDogJ2ZsYWtlX2JsYWRlJyxcbiAgICBzaWduYXR1cmVUcmFpdDogJ2NvbGRfYWRhcHQnLFxuICAgIGN1bHR1cmFsTG9yZTogJ0NhdmUtaGVhcnRoIGJ1cmlhbCB0cmFkaXRpb25zIGFuZCBlYWdsZS10YWxvbiBvcm5hbWVudHMgc2hhcmVkIGJlc2lkZSBnbGFjaWFsIGZpcmVzLicsXG4gIH0sXG4gIGRlbmlzb3Zhbjoge1xuICAgIGlkOiAnZGVuaXNvdmFuJyxcbiAgICBuYW1lOiAnRGVuaXNvdmFucycsXG4gICAgc2NpZW50aWZpY05hbWU6ICdEZW5pc292YSBob21pbmluJyxcbiAgICBzcHJpdGVLZXk6ICdzcGVjaWVzX2Rlbmlzb3ZhbicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3NwZWNpZXNfZGVuaXNvdmFuLnBuZycsXG4gICAgY29sb3I6ICcjN2ZkOGJlJyxcbiAgICBiYXNlR3JvdXBTaXplOiAyNixcbiAgICB0b29sczogWydib25lX25lZWRsZScsICdmbGFrZV9ibGFkZSddLFxuICAgIHRyYWl0czogWydhbHRpdHVkZV9hZGFwdCddLFxuICAgIHN1bW1hcnk6ICdFbmlnbWF0aWMgQXNpYW4gaGlnaGxhbmRlcnMgdGhyaXZpbmcgZnJvbSB0aGUgQWx0YWkgY2F2ZXMgdG8gdGhlIFRpYmV0YW4gUGxhdGVhdS4nLFxuICAgIHNpZ25hdHVyZVRvb2w6ICdib25lX25lZWRsZScsXG4gICAgc2lnbmF0dXJlVHJhaXQ6ICdhbHRpdHVkZV9hZGFwdCcsXG4gICAgY3VsdHVyYWxMb3JlOiAnUG9saXNoZWQgZ3JlZW4tc3RvbmUgYnJhY2VsZXRzIGFuZCBtb3VudGFpbi1wYXNzIHNvbmdzIHBhc3NlZCBhY3Jvc3MgdmFsbGV5cy4nLFxuICB9LFxuICBlcmVjdHVzOiB7XG4gICAgaWQ6ICdlcmVjdHVzJyxcbiAgICBuYW1lOiAnSG9tbyBlcmVjdHVzJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0guIGVyZWN0dXMnLFxuICAgIHNwcml0ZUtleTogJ3NwZWNpZXNfZXJlY3R1cycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3NwZWNpZXNfZXJlY3R1cy5wbmcnLFxuICAgIGNvbG9yOiAnI2UwOGE0YicsXG4gICAgYmFzZUdyb3VwU2l6ZTogMzAsXG4gICAgdG9vbHM6IFsnaGFuZF9heGUnLCAnZmlyZV9raXQnXSxcbiAgICB0cmFpdHM6IFsnYXJpZF9yZXNpbGllbmNlJ10sXG4gICAgc3VtbWFyeTogJ0VhcnRoXHUyMDE5cyBsb25nZXN0LWVuZHVyaW5nIGZpcmUta2VlcGVycyBhbmQgcGlvbmVlciB2b3lhZ2VycyBhY3Jvc3MgQXNpYS4nLFxuICAgIHNpZ25hdHVyZVRvb2w6ICdmaXJlX2tpdCcsXG4gICAgc2lnbmF0dXJlVHJhaXQ6ICdhcmlkX3Jlc2lsaWVuY2UnLFxuICAgIGN1bHR1cmFsTG9yZTogJ0dlbmVyYXRpb25hbCBmaXJlLXRlbmRpbmcgcml0dWFscyBrZXB0IGFsaXZlIHRocm91Z2ggbW9uc29vbiBhbmQgZHJvdWdodC4nLFxuICB9LFxuICBmbG9yZXNpZW5zaXM6IHtcbiAgICBpZDogJ2Zsb3Jlc2llbnNpcycsXG4gICAgbmFtZTogJ0hvbW8gZmxvcmVzaWVuc2lzJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0guIGZsb3Jlc2llbnNpcycsXG4gICAgc3ByaXRlS2V5OiAnc3BlY2llc19mbG9yZXNpZW5zaXMnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zcGVjaWVzX2Zsb3Jlc2llbnNpcy5wbmcnLFxuICAgIGNvbG9yOiAnIzY0YjU4OScsXG4gICAgYmFzZUdyb3VwU2l6ZTogMTYsXG4gICAgdG9vbHM6IFsnZmxha2VfYmxhZGUnXSxcbiAgICB0cmFpdHM6IFsnaXNsYW5kX2ZvcmFnZSddLFxuICAgIHN1bW1hcnk6ICdQZXRpdGUsIGFnaWxlIGlzbGFuZCBob21pbmlucyBvZiBGbG9yZXMgaHVudGluZyBweWdteSBzdGVnb2RvbnMgaW4gdm9sY2FuaWMgdmFsbGV5cy4nLFxuICAgIHNpZ25hdHVyZVRvb2w6ICdmbGFrZV9ibGFkZScsXG4gICAgc2lnbmF0dXJlVHJhaXQ6ICdpc2xhbmRfZm9yYWdlJyxcbiAgICBjdWx0dXJhbExvcmU6ICdSaHl0aG1pYyBiYW1ib28tYW5kLXN0b25lIGNhbGxzIGVjaG9pbmcgdGhyb3VnaCBtaXN0eSBsaW1lc3RvbmUgY2F2ZXJucy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFJFR0lPTlM6IFJlY29yZDxSZWdpb25JZCwgUmVnaW9uRGVmPiA9IHtcbiAgYWZyaWNhOiB7XG4gICAgaWQ6ICdhZnJpY2EnLFxuICAgIG5hbWU6ICdBZnJpY2EgKFJpZnQgJiBTYWhhcmEpJyxcbiAgICBzaG9ydE5hbWU6ICdBZnJpY2EnLFxuICAgIHU6IDAuMjcsXG4gICAgdjogMC43MixcbiAgICBuYXRpdmVTcGVjaWVzOiAnc2FwaWVucycsXG4gICAgZGVzY3JpcHRpb246ICdDcmFkbGUgb2YgSG9tbyBzYXBpZW5zLiBTaGlmdGluZyBtb25zb29ucyBhbHRlcm5hdGUgYmV0d2VlbiBsdXNoIGdyZWVuIGNvcnJpZG9ycyBhbmQgYXJpZCBkdW5lcy4nLFxuICAgIGhlYXJ0aDoge1xuICAgICAgc2l0ZU5hbWU6ICdQaW5uYWNsZSAmIFJpZnQgQXNoIEhlYXJ0aCcsXG4gICAgICBlcmFOb3RlOiAnYy4gMzAwXHUyMDEzMTYwIGt5YScsXG4gICAgICBjaGFycmVkQm9uZXM6ICdDaGFycmVkIGhhcnRlYmVlc3QgbWFycm93IGJvbmVzIGFuZCBjb2FzdGFsIHNoZWxsZmlzaC4nLFxuICAgICAgcm9hc3RlZFNlZWRzOiAnUm9hc3RlZCB3aWxkIHR1YmVycywgc2VkZ2Ugcmhpem9tZXMsIGFuZCBtYXJ1bGEgbnV0IHNoZWxscy4nLFxuICAgICAgam91cm5hbEVudHJ5OiAnQmVuZWF0aCByZWQgb2NocmUgZHVzdCB3ZSB1bmNvdmVyZWQgYSByaW5nIG9mIGhlYXQtY3JhY2tlZCBzdG9uZXNcdTIwMTRjaGFycmVkIHN0YXJjaHkgcm9vdHMgYW5kIGNyYWNrZWQgYm9uZXMgcHJvdmluZyBlYXJseSBzYXBpZW5zIGNvb2tlZCBzaGFyZWQgZmVhc3RzIGxvbmcgYmVmb3JlIGxlYXZpbmcgQWZyaWNhLicsXG4gICAgfSxcbiAgfSxcbiAgbGV2YW50OiB7XG4gICAgaWQ6ICdsZXZhbnQnLFxuICAgIG5hbWU6ICdMZXZhbnQgJiBBcmFiaWEnLFxuICAgIHNob3J0TmFtZTogJ0xldmFudCAvIEFyYWJpYScsXG4gICAgdTogMC40MixcbiAgICB2OiAwLjU2LFxuICAgIG5hdGl2ZVNwZWNpZXM6ICduZWFuZGVydGhhbCcsXG4gICAgaGF6YXJkOiAnYXJpZF9yZXNpbGllbmNlJyxcbiAgICBoYXphcmRMYWJlbDogJ0FyaWQgQ29ycmlkb3InLFxuICAgIGRlc2NyaXB0aW9uOiAnQ3J1Y2lhbCBsYW5kIGJyaWRnZSBvdXQgb2YgQWZyaWNhIHdoZXJlIEhvbW8gc2FwaWVucyBhbmQgTmVhbmRlcnRoYWxzIG1ldCBkdXJpbmcgZ3JlZW4gcHVsc2VzLicsXG4gICAgaGVhcnRoOiB7XG4gICAgICBzaXRlTmFtZTogJ1FhZnplaCBMaW1lc3RvbmUgSGVhcnRoJyxcbiAgICAgIGVyYU5vdGU6ICdjLiAxMjBcdTIwMTM5MCBreWEnLFxuICAgICAgY2hhcnJlZEJvbmVzOiAnU2NvcmNoZWQgZ2F6ZWxsZSBhbmQgZmFsbG93IGRlZXIgcmlicyBiZXNpZGUgZmxpbnQgZmxha2VzLicsXG4gICAgICByb2FzdGVkU2VlZHM6ICdDYXJib25pemVkIHdpbGQgcGlzdGFjaGlvIGh1c2tzIGFuZCBjaGFycmVkIHdpbGQgYmFybGV5IGdyYWlucy4nLFxuICAgICAgam91cm5hbEVudHJ5OiAnSW4gdGhlIGxpbWVzdG9uZSBvdmVyaGFuZywgbGF5ZXJlZCBhc2ggaG9sZHMgZ2F6ZWxsZSBib25lcyBhbG9uZ3NpZGUgcm9hc3RlZCBwaXN0YWNoaW9zIGFuZCBvY2hyZS1zdGFpbmVkIHNoZWxsc1x1MjAxNGFuIGVhcmx5IGNyb3Nzcm9hZHMgd2hlcmUgdHdvIGh1bWFuIGxpbmVhZ2VzIHdhcm1lZCB0aGVtc2VsdmVzIGJ5IHRoZSBzYW1lIGVtYmVycy4nLFxuICAgIH0sXG4gIH0sXG4gIGV1cm9wZToge1xuICAgIGlkOiAnZXVyb3BlJyxcbiAgICBuYW1lOiAnSWNlLUFnZSBFdXJvcGUnLFxuICAgIHNob3J0TmFtZTogJ0V1cm9wZScsXG4gICAgdTogMC4yNCxcbiAgICB2OiAwLjM0LFxuICAgIG5hdGl2ZVNwZWNpZXM6ICduZWFuZGVydGhhbCcsXG4gICAgaGF6YXJkOiAnY29sZF9hZGFwdCcsXG4gICAgaGF6YXJkTGFiZWw6ICdHbGFjaWFsIENvbGQnLFxuICAgIGRlc2NyaXB0aW9uOiAnTWFtbW90aC1zdGVwcGUgdmFsbGV5cyBib3JkZXJlZCBieSBhZHZhbmNpbmcgbm9ydGhlcm4gaWNlIHNoZWV0czsgbG9uZ3RpbWUgTmVhbmRlcnRoYWwgaGVhcnRsYW5kLicsXG4gICAgaGVhcnRoOiB7XG4gICAgICBzaXRlTmFtZTogJ0VsIFNpZHJcdTAwRjNuICYgRGFudWJlIEhlYXJ0aCcsXG4gICAgICBlcmFOb3RlOiAnYy4gNTBcdTIwMTM0MCBreWEnLFxuICAgICAgY2hhcnJlZEJvbmVzOiAnRmlyZS1ibGFja2VuZWQgcmVpbmRlZXIgYW50bGVyLCBpYmV4IGJvbmVzLCBhbmQgaGVhcnRoIHN0b25lcy4nLFxuICAgICAgcm9hc3RlZFNlZWRzOiAnQ2hhcnJlZCBwaW5lIG51dHMsIHlhcnJvdyBzdGVtcywgYW5kIHJvYXN0ZWQgd2lsZCBsZWd1bWVzLicsXG4gICAgICBqb3VybmFsRW50cnk6ICdXcmFwcGVkIGluIHBlcm1hZnJvc3Qgc2lsdCwgdGhpcyBoZWFydGggcHJlc2VydmVkIHJvYXN0ZWQgcGluZSBudXRzIGFuZCBtZWRpY2luYWwgaGVyYnMgYmVzaWRlIHJlaW5kZWVyIGJvbmVcdTIwMTRldmlkZW5jZSBvZiBzaGFyZWQgd2ludGVyIG1lYWxzIGFuZCBjb2xkLXdlYXRoZXIgc3Vydml2YWwgY3JhZnQuJyxcbiAgICB9LFxuICB9LFxuICBlYXN0X2FzaWE6IHtcbiAgICBpZDogJ2Vhc3RfYXNpYScsXG4gICAgbmFtZTogJ0NlbnRyYWwgJiBFYXN0IEFzaWEnLFxuICAgIHNob3J0TmFtZTogJ0NlbnRyYWwgLyBFYXN0IEFzaWEnLFxuICAgIHU6IDAuNzIsXG4gICAgdjogMC4zNSxcbiAgICBuYXRpdmVTcGVjaWVzOiAnZXJlY3R1cycsXG4gICAgaGF6YXJkOiAnY29sZF9hZGFwdCcsXG4gICAgaGF6YXJkTGFiZWw6ICdTdGVwcGUgV2ludGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ1Zhc3Qgc3RlcHBlIGFuZCByaXZlciBiYXNpbnMgaW5oYWJpdGVkIGZvciBtaWxsZW5uaWEgYnkgSG9tbyBlcmVjdHVzIGFuZCBub3J0aGVybiBEZW5pc292YW4gYmFuZHMuJyxcbiAgICBoZWFydGg6IHtcbiAgICAgIHNpdGVOYW1lOiAnWmhvdWtvdWRpYW4gJiBBbHRhaSBIZWFydGgnLFxuICAgICAgZXJhTm90ZTogJ2MuIDIwMFx1MjAxMzYwIGt5YScsXG4gICAgICBjaGFycmVkQm9uZXM6ICdDYWxjaW5lZCBob3JzZSwgd29vbGx5IHJoaW5vLCBhbmQgZGVlciBib25lcyBpbiBkZWVwIGFzaCBsZW5zZXMuJyxcbiAgICAgIHJvYXN0ZWRTZWVkczogJ0NoYXJyZWQgaGFja2JlcnJ5IHNlZWRzLCB3aWxkIG1pbGxldCBodXNrcywgYW5kIHdhbG51dCBzaGVsbHMuJyxcbiAgICAgIGpvdXJuYWxFbnRyeTogJ01ldGVycyBvZiBsYXllcmVkIGhlYXJ0aCBhc2ggdGVsbCBvZiBnZW5lcmF0aW9ucyByZXR1cm5pbmcgdG8gdGhlIHNhbWUgc2hlbHRlcmVkIGNhdmVcdTIwMTRoYWNrYmVycnkgc2VlZHMgYW5kIGZpcmUtaGFyZGVuZWQgYm9uZXMgbWFya2luZyBhbiB1bmJyb2tlbiBjaGFpbiBvZiBhbmNpZW50IGZpcmUta2VlcGVycy4nLFxuICAgIH0sXG4gIH0sXG4gIHRpYmV0OiB7XG4gICAgaWQ6ICd0aWJldCcsXG4gICAgbmFtZTogJ1RpYmV0YW4gUGxhdGVhdScsXG4gICAgc2hvcnROYW1lOiAnVGliZXRhbiBQbGF0ZWF1JyxcbiAgICB1OiAwLjY1LFxuICAgIHY6IDAuNTEsXG4gICAgbmF0aXZlU3BlY2llczogJ2Rlbmlzb3ZhbicsXG4gICAgaGF6YXJkOiAnYWx0aXR1ZGVfYWRhcHQnLFxuICAgIGhhemFyZExhYmVsOiAnVGhpbiBIaWdobGFuZCBBaXInLFxuICAgIGRlc2NyaXB0aW9uOiAnVG93ZXJpbmcgNCwwMDBtIHJvb2Ygb2YgdGhlIHdvcmxkXHUyMDE0aHlwb3hpYyBhbmQgZnJlZXppbmcsIG1hc3RlcmVkIGJ5IERlbmlzb3ZhbiBoaWdobGFuZGVycy4nLFxuICAgIGhlYXJ0aDoge1xuICAgICAgc2l0ZU5hbWU6ICdCYWlzaGl5YSBLYXJzdCBIZWFydGgnLFxuICAgICAgZXJhTm90ZTogJ2MuIDE2MFx1MjAxMzQ1IGt5YScsXG4gICAgICBjaGFycmVkQm9uZXM6ICdDaGFycmVkIGJsdWUgc2hlZXAsIHlhaywgYW5kIG1hcm1vdCBib25lcyB3aXRoIGN1dCBtYXJrcy4nLFxuICAgICAgcm9hc3RlZFNlZWRzOiAnUGFyY2hlZCBoaWdobGFuZCBzZWRnZSBzZWVkcyBhbmQgd2lsZCBhbHBpbmUgcm9vdHMuJyxcbiAgICAgIGpvdXJuYWxFbnRyeTogJ0hpZ2ggYWJvdmUgdGhlIHRyZWUgbGluZSwgY2hhcnJlZCB5YWsgYm9uZXMgYW5kIGFscGluZSBzZWVkcyByZXN0IGluIGEgc2hlbHRlcmVkIGthcnN0IGhlYXJ0aC4gV2l0aG91dCB0aGUgRGVuaXNvdmFuIEVQQVMxIGhpZ2hsYW5kIGdlbmUsIG5vIGxvd2xhbmQgYmFuZCBjb3VsZCBoYXZlIGVuZHVyZWQgdGhlc2UgdGhpbi1haXIgd2ludGVycy4nLFxuICAgIH0sXG4gIH0sXG4gIGZsb3Jlczoge1xuICAgIGlkOiAnZmxvcmVzJyxcbiAgICBuYW1lOiAnSXNsYW5kIFNFIEFzaWEgKEZsb3JlcyknLFxuICAgIHNob3J0TmFtZTogJ0Zsb3JlcyBJc2xhbmQnLFxuICAgIHU6IDAuODUsXG4gICAgdjogMC44MyxcbiAgICBuYXRpdmVTcGVjaWVzOiAnZmxvcmVzaWVuc2lzJyxcbiAgICBoYXphcmQ6ICdpc2xhbmRfZm9yYWdlJyxcbiAgICBoYXphcmRMYWJlbDogJ0lzbGFuZCBDcm9zc2luZycsXG4gICAgZGVzY3JpcHRpb246ICdWb2xjYW5pYyBhcmNoaXBlbGFnbyBiZXlvbmQgZGVlcCBXYWxsYWNlYW4gc3RyYWl0cywgaG9tZSB0byBkaW1pbnV0aXZlIEhvbW8gZmxvcmVzaWVuc2lzLicsXG4gICAgaGVhcnRoOiB7XG4gICAgICBzaXRlTmFtZTogJ0xpYW5nIEJ1YSBDYXZlcm4gSGVhcnRoJyxcbiAgICAgIGVyYU5vdGU6ICdjLiA2MFx1MjAxMzQ1IGt5YScsXG4gICAgICBjaGFycmVkQm9uZXM6ICdTY29yY2hlZCBweWdteSBTdGVnb2RvbiBib25lcyBhbmQgZ2lhbnQgc3Rvcmsgd2luZyBmcmFnbWVudHMuJyxcbiAgICAgIHJvYXN0ZWRTZWVkczogJ0NoYXJyZWQgY2FuZGxlbnV0IHNoZWxscywgd2lsZCB5YW0gc2tpbnMsIGFuZCBmb3Jlc3QgcGFsbXMuJyxcbiAgICAgIGpvdXJuYWxFbnRyeTogJ1VuZGVyIHZvbGNhbmljIHRlcGhyYSBsaWVzIGEgcmluZyBvZiBmaXJlLXJlZGRlbmVkIHN0b25lcyBob2xkaW5nIHB5Z215IFN0ZWdvZG9uIGJvbmVzIGFuZCByb2FzdGVkIGNhbmRsZW51dHNcdTIwMTRhIGZvcmdvdHRlbiBpc2xhbmQgZmVhc3QgdGVzdGlmeWluZyB0byBleHRyYW9yZGluYXJ5IG1hcml0aW1lIHJlc291cmNlZnVsbmVzcy4nLFxuICAgIH0sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUkVHSU9OX09SREVSOiBSZWdpb25JZFtdID0gW1xuICAnYWZyaWNhJyxcbiAgJ2xldmFudCcsXG4gICdldXJvcGUnLFxuICAnZWFzdF9hc2lhJyxcbiAgJ3RpYmV0JyxcbiAgJ2Zsb3JlcycsXG5dO1xuXG5leHBvcnQgY29uc3QgQ09SUklET1JTOiBDb3JyaWRvckRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdhZnJpY2EtbGV2YW50JyxcbiAgICBmcm9tOiAnYWZyaWNhJyxcbiAgICB0bzogJ2xldmFudCcsXG4gICAgbWluRXJhSW5kZXg6IDAsXG4gICAgY3VydmVPZmZzZXQ6IC0yNCxcbiAgICBjbGltYXRlTm90ZTogJ05pbGUgJiBTaW5haSBncmVlbi1wdWxzZSBjcm9zc2luZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xldmFudC1ldXJvcGUnLFxuICAgIGZyb206ICdsZXZhbnQnLFxuICAgIHRvOiAnZXVyb3BlJyxcbiAgICBtaW5FcmFJbmRleDogMSxcbiAgICBjdXJ2ZU9mZnNldDogLTI4LFxuICAgIGNsaW1hdGVOb3RlOiAnQW5hdG9saWFuICYgRGFudWJlIHZhbGxleSByb3V0ZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xldmFudC1lYXN0X2FzaWEnLFxuICAgIGZyb206ICdsZXZhbnQnLFxuICAgIHRvOiAnZWFzdF9hc2lhJyxcbiAgICBtaW5FcmFJbmRleDogMSxcbiAgICBjdXJ2ZU9mZnNldDogLTM2LFxuICAgIGNsaW1hdGVOb3RlOiAnU291dGhlcm4gc3RlcHBlICYgWmFncm9zIGNvcnJpZG9yJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXVyb3BlLWVhc3RfYXNpYScsXG4gICAgZnJvbTogJ2V1cm9wZScsXG4gICAgdG86ICdlYXN0X2FzaWEnLFxuICAgIG1pbkVyYUluZGV4OiAyLFxuICAgIGN1cnZlT2Zmc2V0OiAtMzAsXG4gICAgY2xpbWF0ZU5vdGU6ICdOb3J0aGVybiBtYW1tb3RoLXN0ZXBwZSBoaWdod2F5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGV2YW50LXRpYmV0JyxcbiAgICBmcm9tOiAnbGV2YW50JyxcbiAgICB0bzogJ3RpYmV0JyxcbiAgICBtaW5FcmFJbmRleDogMixcbiAgICBjdXJ2ZU9mZnNldDogMjQsXG4gICAgY2xpbWF0ZU5vdGU6ICdIaW1hbGF5YW4gZm9vdGhpbGwgYXNjZW50JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWFzdF9hc2lhLXRpYmV0JyxcbiAgICBmcm9tOiAnZWFzdF9hc2lhJyxcbiAgICB0bzogJ3RpYmV0JyxcbiAgICBtaW5FcmFJbmRleDogMixcbiAgICBjdXJ2ZU9mZnNldDogMjIsXG4gICAgY2xpbWF0ZU5vdGU6ICdBbHRhaSB0byBRaW5naGFpIGhpZ2hsYW5kIHBhc3MnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlYXN0X2FzaWEtZmxvcmVzJyxcbiAgICBmcm9tOiAnZWFzdF9hc2lhJyxcbiAgICB0bzogJ2Zsb3JlcycsXG4gICAgbWluRXJhSW5kZXg6IDMsXG4gICAgY3VydmVPZmZzZXQ6IDM0LFxuICAgIGNsaW1hdGVOb3RlOiAnU3VuZGEgc2hlbGYgY29hc3RhbCBzZWEgY3Jvc3NpbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aWJldC1mbG9yZXMnLFxuICAgIGZyb206ICd0aWJldCcsXG4gICAgdG86ICdmbG9yZXMnLFxuICAgIG1pbkVyYUluZGV4OiAzLFxuICAgIGN1cnZlT2Zmc2V0OiAtMjYsXG4gICAgY2xpbWF0ZU5vdGU6ICdNZWtvbmcgJiBhcmNoaXBlbGFnbyBtb25zb29uIHJvdXRlJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFUkFTOiBFcmFEZWZbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIGlkOiAnMzAwa3lhJyxcbiAgICBreWFMYWJlbDogJzMwMCBLWUEnLFxuICAgIHNob3J0VGl0bGU6ICdEZWVwIFJpZnQnLFxuICAgIGNyaXNpc05hbWU6ICdEZWVwIFJpZnQgQXJpZGlmaWNhdGlvbicsXG4gICAgY3Jpc2lzVHlwZTogJ2FyaWRpZmljYXRpb24nLFxuICAgIGNyaXNpc0Rlc2M6ICdEcnlpbmcgc2F2YW5uYWhzIHB1c2ggZWFybHkgSG9tbyBzYXBpZW5zIHRvIHJlZmluZSBmaXJlIGtpdHMgYW5kIHNlZWsgbm9ydGhlcm4gd2F0ZXIgY29ycmlkb3JzLicsXG4gICAgYWZmZWN0ZWRSZWdpb25zOiBbJ2FmcmljYSddLFxuICAgIHZpdGFsaXR5UGVuYWx0eTogNixcbiAgICBtaXRpZ2F0ZWRCeTogWydhcmlkX3Jlc2lsaWVuY2UnXSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIGlkOiAnMjAwa3lhJyxcbiAgICBreWFMYWJlbDogJzIwMCBLWUEnLFxuICAgIHNob3J0VGl0bGU6ICdHcmVlbiBTYWhhcmEnLFxuICAgIGNyaXNpc05hbWU6ICdHcmVlbiBTYWhhcmEgTW9uc29vbiBQdWxzZScsXG4gICAgY3Jpc2lzVHlwZTogJ2dyZWVuX3NhaGFyYScsXG4gICAgY3Jpc2lzRGVzYzogJ0x1c2ggcml2ZXJzIGJsb29tIGFjcm9zcyB0aGUgU2FoYXJhIGFuZCBBcmFiaWEsIG9wZW5pbmcgY29ycmlkb3JzIGludG8gRXVyb3BlIGFuZCBBc2lhLicsXG4gICAgYWZmZWN0ZWRSZWdpb25zOiBbJ2FmcmljYScsICdsZXZhbnQnXSxcbiAgICB2aXRhbGl0eVBlbmFsdHk6IDAsXG4gICAgbWl0aWdhdGVkQnk6IFtdLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgaWQ6ICcxMjBreWEnLFxuICAgIGt5YUxhYmVsOiAnMTIwIEtZQScsXG4gICAgc2hvcnRUaXRsZTogJ0ludGVyZ2xhY2lhbCcsXG4gICAgY3Jpc2lzTmFtZTogJ0VlbWlhbiBXYXJtdGggJiBTdGVwcGUgU2hpZnQnLFxuICAgIGNyaXNpc1R5cGU6ICdpbnRlcmdsYWNpYWwnLFxuICAgIGNyaXNpc0Rlc2M6ICdXYXJtIGNvcnJpZG9ycyB1bmxvY2sgdGhlIG5vcnRoZXJuIHN0ZXBwZSBhbmQgSGltYWxheWFuIGFwcHJvYWNoZXMgdG93YXJkIERlbmlzb3ZhbiBoaWdobGFuZHMuJyxcbiAgICBhZmZlY3RlZFJlZ2lvbnM6IFsnbGV2YW50JywgJ3RpYmV0J10sXG4gICAgdml0YWxpdHlQZW5hbHR5OiAxMCxcbiAgICBtaXRpZ2F0ZWRCeTogWydhbHRpdHVkZV9hZGFwdCcsICdhcmlkX3Jlc2lsaWVuY2UnXSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIGlkOiAnNzBreWEnLFxuICAgIGt5YUxhYmVsOiAnNzAgS1lBJyxcbiAgICBzaG9ydFRpdGxlOiAnVm9sY2FuaWMgV2ludGVyJyxcbiAgICBjcmlzaXNOYW1lOiAnVG9iYSBWb2xjYW5pYyBXaW50ZXInLFxuICAgIGNyaXNpc1R5cGU6ICd2b2xjYW5pY193aW50ZXInLFxuICAgIGNyaXNpc0Rlc2M6ICdBc2ggY2xvdWRzIGNoaWxsIEV1cmFzaWEgYW5kIHRyaWdnZXIgYWN1dGUgc2NhcmNpdHkuIExvd2VyZWQgc2VhcyBvcGVuIGNyb3NzaW5ncyB0byBGbG9yZXMuJyxcbiAgICBhZmZlY3RlZFJlZ2lvbnM6IFsnbGV2YW50JywgJ2V1cm9wZScsICdlYXN0X2FzaWEnLCAndGliZXQnXSxcbiAgICB2aXRhbGl0eVBlbmFsdHk6IDE2LFxuICAgIG1pdGlnYXRlZEJ5OiBbJ2NvbGRfYWRhcHQnLCAnYWx0aXR1ZGVfYWRhcHQnXSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIGlkOiAnNDVreWEnLFxuICAgIGt5YUxhYmVsOiAnNDUgS1lBJyxcbiAgICBzaG9ydFRpdGxlOiAnR2xhY2lhbCBQdXNoJyxcbiAgICBjcmlzaXNOYW1lOiAnSWNlLVNoZWV0IEFkdmFuY2UnLFxuICAgIGNyaXNpc1R5cGU6ICdnbGFjaWFsX2FkdmFuY2UnLFxuICAgIGNyaXNpc0Rlc2M6ICdOb3J0aGVybiBnbGFjaWVycyBzdXJnZSBzb3V0aC4gQ29sZCBhZGFwdGF0aW9uLCBib25lIG5lZWRsZXMsIGFuZCBhbGxpYW5jZXMgYXJlIHZpdGFsIHRvIGVuZHVyZS4nLFxuICAgIGFmZmVjdGVkUmVnaW9uczogWydldXJvcGUnLCAnZWFzdF9hc2lhJywgJ3RpYmV0J10sXG4gICAgdml0YWxpdHlQZW5hbHR5OiAxOCxcbiAgICBtaXRpZ2F0ZWRCeTogWydjb2xkX2FkYXB0JywgJ2FsdGl0dWRlX2FkYXB0J10sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNSxcbiAgICBpZDogJzMwa3lhJyxcbiAgICBreWFMYWJlbDogJzMwIEtZQScsXG4gICAgc2hvcnRUaXRsZTogJ0dsYWNpYWwgUGVhaycsXG4gICAgY3Jpc2lzTmFtZTogJ0xhc3QgR2xhY2lhbCBNYXhpbXVtIFRocmVzaG9sZCcsXG4gICAgY3Jpc2lzVHlwZTogJ2dsYWNpYWxfbWF4aW11bScsXG4gICAgY3Jpc2lzRGVzYzogJ1BlYWsgSWNlIEFnZSBhdXN0ZXJpdHkgdGVzdHMgZXZlcnkgaHVtYW4gbmV0d29yay4gU2VjdXJlIDQrIEhlYXJ0aHMgdG8gY29tcGxldGUgdGhlIEF0bGFzIScsXG4gICAgYWZmZWN0ZWRSZWdpb25zOiBbJ2V1cm9wZScsICdlYXN0X2FzaWEnLCAndGliZXQnLCAnZmxvcmVzJ10sXG4gICAgdml0YWxpdHlQZW5hbHR5OiAyMCxcbiAgICBtaXRpZ2F0ZWRCeTogWydjb2xkX2FkYXB0JywgJ2FsdGl0dWRlX2FkYXB0JywgJ2lzbGFuZF9mb3JhZ2UnXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IENPUlJJRE9SUywgRVJBUywgUkVHSU9OUywgUkVHSU9OX09SREVSLCBTUEVDSUVTLCBUQVJHRVRfSEVBUlRIUywgVE9PTFMsIFRSQUlUUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQge1xuICBDb3JyaWRvckRlZixcbiAgRW5jb3VudGVyQ2hvaWNlVHlwZSxcbiAgRXJhRGVmLFxuICBHYW1lU3RhdGUsXG4gIFJlZ2lvbklkLFxuICBSZWdpb25TdGF0ZSxcbiAgU3BlY2llc0lkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzdGF0ZTogR2FtZVN0YXRlKSA9PiB2b2lkO1xuICBjb3JyaWRvclRyYWNlZDogKGZyb206IFJlZ2lvbklkLCB0bzogUmVnaW9uSWQsIGNvcnJpZG9ySWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgZW5jb3VudGVyU3RhcnRlZDogKHJlZ2lvbklkOiBSZWdpb25JZCwgc3BlY2llczogU3BlY2llc0lkKSA9PiB2b2lkO1xuICBlbmNvdW50ZXJSZXNvbHZlZDogKHJlZ2lvbklkOiBSZWdpb25JZCwgc3BlY2llczogU3BlY2llc0lkLCBjaG9pY2U6IEVuY291bnRlckNob2ljZVR5cGUpID0+IHZvaWQ7XG4gIGhlYXJ0aERpc2NvdmVyZWQ6IChyZWdpb25JZDogUmVnaW9uSWQpID0+IHZvaWQ7XG4gIGVyYUNoYW5nZWQ6IChlcmFJbmRleDogbnVtYmVyLCB2aWV3aW5nRXJhSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgdG9hc3Q6IChtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGdhbWVFbmRlZDogKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzdGF0ZTogR2FtZVN0YXRlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUoc2NyZWVuOiBHYW1lU3RhdGVbJ3NjcmVlbiddKTogR2FtZVN0YXRlIHtcbiAgICBjb25zdCByZWdpb25zID0ge30gYXMgUmVjb3JkPFJlZ2lvbklkLCBSZWdpb25TdGF0ZT47XG4gICAgZm9yIChjb25zdCBpZCBvZiBSRUdJT05fT1JERVIpIHtcbiAgICAgIHJlZ2lvbnNbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgc2FwaWVuc1ByZXNlbnQ6IGlkID09PSAnYWZyaWNhJyxcbiAgICAgICAgbmF0aXZlUHJlc2VudDogdHJ1ZSxcbiAgICAgICAgYWxsaWVkOiBpZCA9PT0gJ2FmcmljYScsXG4gICAgICAgIGVuY291bnRlclJlc29sdmVkOiBpZCA9PT0gJ2FmcmljYScsXG4gICAgICAgIGhlYXJ0aERpc2NvdmVyZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgZXJhSW5kZXg6IDAsXG4gICAgICB2aWV3aW5nRXJhSW5kZXg6IDAsXG4gICAgICBhY3Rpb25zTGVmdDogMixcbiAgICAgIG1heEFjdGlvbnNQZXJFcmE6IDIsXG4gICAgICB2aXRhbGl0eTogMTAwLFxuICAgICAgbWF4Vml0YWxpdHk6IDEwMCxcbiAgICAgIHNhcGllbnNHcm91cFNpemU6IFNQRUNJRVMuc2FwaWVucy5iYXNlR3JvdXBTaXplLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHZpY3Rvcnk6IGZhbHNlLFxuICAgICAgZW5kUmVhc29uOiAnJyxcbiAgICAgIHRvb2xzOiBbLi4uU1BFQ0lFUy5zYXBpZW5zLnRvb2xzXSxcbiAgICAgIHRyYWl0czogWy4uLlNQRUNJRVMuc2FwaWVucy50cmFpdHNdLFxuICAgICAgYWxsaWFuY2VzOiBbXSxcbiAgICAgIHJlZ2lvbnMsXG4gICAgICBhY3RpdmVDb3JyaWRvcnM6IFtdLFxuICAgICAgc2VsZWN0ZWRSZWdpb25JZDogc2NyZWVuID09PSAncGxheWluZycgPyAnYWZyaWNhJyA6IG51bGwsXG4gICAgICB0cmFjaW5nRnJvbVJlZ2lvbklkOiBudWxsLFxuICAgICAgcGVuZGluZ0VuY291bnRlcjogbnVsbCxcbiAgICAgIHBlbmRpbmdIZWFydGhSZWdpb25JZDogbnVsbCxcbiAgICAgIGpvdXJuYWw6IFtdLFxuICAgICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZVJlZ2lvbjogJ2FmcmljYScsXG4gICAgICAgIGhlYXJ0aHNGb3VuZDogMCxcbiAgICAgICAgdGFyZ2V0SGVhcnRoczogVEFSR0VUX0hFQVJUSFMsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLmVtaXQoJ2VyYUNoYW5nZWQnLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgaXNQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRFcmEoKTogRXJhRGVmIHtcbiAgICByZXR1cm4gRVJBU1t0aGlzLnN0YXRlLmVyYUluZGV4XTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRWaWV3aW5nRXJhKCk6IEVyYURlZiB7XG4gICAgcmV0dXJuIEVSQVNbdGhpcy5zdGF0ZS52aWV3aW5nRXJhSW5kZXhdO1xuICB9XG5cbiAgcHVibGljIGdldE9wZW5Db3JyaWRvcnMoZXJhSW5kZXggPSB0aGlzLnN0YXRlLnZpZXdpbmdFcmFJbmRleCk6IENvcnJpZG9yRGVmW10ge1xuICAgIHJldHVybiBDT1JSSURPUlMuZmlsdGVyKChjKSA9PiBjLm1pbkVyYUluZGV4IDw9IGVyYUluZGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSZWFjaGFibGVOZWlnaGJvcnMoZnJvbTogUmVnaW9uSWQpOiBSZWdpb25JZFtdIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUucmVnaW9uc1tmcm9tXS5zYXBpZW5zUHJlc2VudCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG9wZW4gPSB0aGlzLmdldE9wZW5Db3JyaWRvcnModGhpcy5zdGF0ZS5lcmFJbmRleCk7XG4gICAgY29uc3Qgb3V0OiBSZWdpb25JZFtdID0gW107XG4gICAgZm9yIChjb25zdCBjIG9mIG9wZW4pIHtcbiAgICAgIGlmIChjLmZyb20gPT09IGZyb20gJiYgIXRoaXMuc3RhdGUucmVnaW9uc1tjLnRvXS5zYXBpZW5zUHJlc2VudCkge1xuICAgICAgICBvdXQucHVzaChjLnRvKTtcbiAgICAgIH0gZWxzZSBpZiAoYy50byA9PT0gZnJvbSAmJiAhdGhpcy5zdGF0ZS5yZWdpb25zW2MuZnJvbV0uc2FwaWVuc1ByZXNlbnQpIHtcbiAgICAgICAgb3V0LnB1c2goYy5mcm9tKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kSW5jb21pbmdPcmlnaW4odGFyZ2V0OiBSZWdpb25JZCk6IFJlZ2lvbklkIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc3RhdGUucmVnaW9uc1t0YXJnZXRdLnNhcGllbnNQcmVzZW50KSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBvcGVuID0gdGhpcy5nZXRPcGVuQ29ycmlkb3JzKHRoaXMuc3RhdGUuZXJhSW5kZXgpO1xuICAgIGZvciAoY29uc3QgYyBvZiBvcGVuKSB7XG4gICAgICBpZiAoYy50byA9PT0gdGFyZ2V0ICYmIHRoaXMuc3RhdGUucmVnaW9uc1tjLmZyb21dLnNhcGllbnNQcmVzZW50KSByZXR1cm4gYy5mcm9tO1xuICAgICAgaWYgKGMuZnJvbSA9PT0gdGFyZ2V0ICYmIHRoaXMuc3RhdGUucmVnaW9uc1tjLnRvXS5zYXBpZW5zUHJlc2VudCkgcmV0dXJuIGMudG87XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFJlZ2lvbihyZWdpb25JZDogUmVnaW9uSWQgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5wZW5kaW5nRW5jb3VudGVyIHx8IHRoaXMuc3RhdGUucGVuZGluZ0hlYXJ0aFJlZ2lvbklkKSByZXR1cm47XG5cbiAgICAvLyBTbmFwIGJhY2sgdG8gbGl2ZSBlcmEgaWYgdXNlciB3YXMgc2NydWJiaW5nIGhpc3RvcnlcbiAgICBpZiAodGhpcy5zdGF0ZS52aWV3aW5nRXJhSW5kZXggIT09IHRoaXMuc3RhdGUuZXJhSW5kZXgpIHtcbiAgICAgIHRoaXMuc3RhdGUudmlld2luZ0VyYUluZGV4ID0gdGhpcy5zdGF0ZS5lcmFJbmRleDtcbiAgICAgIHRoaXMuZW1pdCgnZXJhQ2hhbmdlZCcsIHRoaXMuc3RhdGUuZXJhSW5kZXgsIHRoaXMuc3RhdGUudmlld2luZ0VyYUluZGV4KTtcbiAgICB9XG5cbiAgICAvLyBJZiBjdXJyZW50bHkgdHJhY2luZyBhIGNvcnJpZG9yLCBjbGlja2luZyBhIHZhbGlkIGRlc3RpbmF0aW9uIGNvbXBsZXRlcyB0aGUgbWlncmF0aW9uXG4gICAgaWYgKHRoaXMuc3RhdGUudHJhY2luZ0Zyb21SZWdpb25JZCAmJiByZWdpb25JZCkge1xuICAgICAgY29uc3QgdmFsaWRUYXJnZXRzID0gdGhpcy5nZXRSZWFjaGFibGVOZWlnaGJvcnModGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkKTtcbiAgICAgIGlmICh2YWxpZFRhcmdldHMuaW5jbHVkZXMocmVnaW9uSWQpKSB7XG4gICAgICAgIHRoaXMudHJhY2VDb3JyaWRvcih0aGlzLnN0YXRlLnRyYWNpbmdGcm9tUmVnaW9uSWQsIHJlZ2lvbklkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHJlZ2lvbklkID09PSB0aGlzLnN0YXRlLnRyYWNpbmdGcm9tUmVnaW9uSWQpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkID0gbnVsbDtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkID0gbnVsbDtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUmVnaW9uSWQgPSByZWdpb25JZDtcbiAgICBpZiAocmVnaW9uSWQgJiYgdGhpcy5zdGF0ZS5yZWdpb25zW3JlZ2lvbklkXS5zYXBpZW5zUHJlc2VudCkge1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXIuYWN0aXZlUmVnaW9uID0gcmVnaW9uSWQ7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5UcmFjZShmcm9tOiBSZWdpb25JZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuYWN0aW9uc0xlZnQgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLnZpZXdpbmdFcmFJbmRleCAhPT0gdGhpcy5zdGF0ZS5lcmFJbmRleCkge1xuICAgICAgdGhpcy5zdGF0ZS52aWV3aW5nRXJhSW5kZXggPSB0aGlzLnN0YXRlLmVyYUluZGV4O1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5nZXRSZWFjaGFibGVOZWlnaGJvcnMoZnJvbSk7XG4gICAgaWYgKHRhcmdldHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ05vIG5ldyBvcGVuIGNvcnJpZG9ycyBmcm9tIGhlcmUgaW4gdGhpcyBlcmEuIEFkdmFuY2UgRXJhIHRvIHVubG9jayBtb3JlIHJvdXRlcy4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkID0gZnJvbTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUmVnaW9uSWQgPSBmcm9tO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2FuY2VsVHJhY2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnRyYWNpbmdGcm9tUmVnaW9uSWQpIHJldHVybjtcbiAgICB0aGlzLnN0YXRlLnRyYWNpbmdGcm9tUmVnaW9uSWQgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJhY2VDb3JyaWRvcihmcm9tOiBSZWdpb25JZCwgdG86IFJlZ2lvbklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5wZW5kaW5nRW5jb3VudGVyIHx8IHRoaXMuc3RhdGUucGVuZGluZ0hlYXJ0aFJlZ2lvbklkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdGUuYWN0aW9uc0xlZnQgPD0gMCkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdObyBhY3Rpb25zIGxlZnQgdGhpcyBlcmEuIEFkdmFuY2UgRXJhIHRvIGNvbnRpbnVlLicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc3RhdGUucmVnaW9uc1tmcm9tXS5zYXBpZW5zUHJlc2VudCB8fCB0aGlzLnN0YXRlLnJlZ2lvbnNbdG9dLnNhcGllbnNQcmVzZW50KSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IGNvcnJpZG9yID0gdGhpcy5nZXRPcGVuQ29ycmlkb3JzKHRoaXMuc3RhdGUuZXJhSW5kZXgpLmZpbmQoXG4gICAgICAoYykgPT4gKGMuZnJvbSA9PT0gZnJvbSAmJiBjLnRvID09PSB0bykgfHwgKGMuZnJvbSA9PT0gdG8gJiYgYy50byA9PT0gZnJvbSksXG4gICAgKTtcbiAgICBpZiAoIWNvcnJpZG9yKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXRlLmFjdGlvbnNMZWZ0IC09IDE7XG4gICAgdGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUmVnaW9uSWQgPSB0bztcbiAgICB0aGlzLnN0YXRlLnBsYXllci5hY3RpdmVSZWdpb24gPSB0bztcbiAgICB0aGlzLnN0YXRlLnJlZ2lvbnNbdG9dLnNhcGllbnNQcmVzZW50ID0gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuc3RhdGUuYWN0aXZlQ29ycmlkb3JzLmluY2x1ZGVzKGNvcnJpZG9yLmlkKSkge1xuICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVDb3JyaWRvcnMucHVzaChjb3JyaWRvci5pZCk7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTAwO1xuICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSAxO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGJpb21lIGhhemFyZCBvbiBlbnRyeVxuICAgIGNvbnN0IHRhcmdldERlZiA9IFJFR0lPTlNbdG9dO1xuICAgIGlmICh0YXJnZXREZWYuaGF6YXJkICYmICF0aGlzLnN0YXRlLnRyYWl0cy5pbmNsdWRlcyh0YXJnZXREZWYuaGF6YXJkKSkge1xuICAgICAgY29uc3QgZG1nID0gdGFyZ2V0RGVmLmlkID09PSAndGliZXQnID8gMTQgOiA4O1xuICAgICAgdGhpcy5zdGF0ZS52aXRhbGl0eSA9IE1hdGgubWF4KDEsIHRoaXMuc3RhdGUudml0YWxpdHkgLSBkbWcpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBIYXJzaCAke3RhcmdldERlZi5oYXphcmRMYWJlbH0gaW4gJHt0YXJnZXREZWYuc2hvcnROYW1lfSEgKC0ke2RtZ30gVml0YWxpdHkpYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTWlncmF0aW9uIHdhdmUgcmVhY2hlZCAke3RhcmdldERlZi5zaG9ydE5hbWV9ISAoKzEwMCBTY29yZSlgKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2NvcnJpZG9yVHJhY2VkJywgZnJvbSwgdG8sIGNvcnJpZG9yLmlkKTtcblxuICAgIC8vIFRyaWdnZXIgZW5jb3VudGVyIGlmIGFub3RoZXIgaG9taW5pZCBzcGVjaWVzIGluaGFiaXRzIHRoaXMgcmVnaW9uXG4gICAgaWYgKHRhcmdldERlZi5uYXRpdmVTcGVjaWVzICE9PSAnc2FwaWVucycgJiYgIXRoaXMuc3RhdGUucmVnaW9uc1t0b10uZW5jb3VudGVyUmVzb2x2ZWQpIHtcbiAgICAgIGNvbnN0IGVyYSA9IHRoaXMuZ2V0Q3VycmVudEVyYSgpO1xuICAgICAgY29uc3Qgc2NhcmNpdHlMZXZlbCA9XG4gICAgICAgIGVyYS52aXRhbGl0eVBlbmFsdHkgPj0gMTVcbiAgICAgICAgICA/ICdTZXZlcmUgU2NhcmNpdHknXG4gICAgICAgICAgOiBlcmEudml0YWxpdHlQZW5hbHR5ID49IDhcbiAgICAgICAgICA/ICdTZWFzb25hbCBTY2FyY2l0eSdcbiAgICAgICAgICA6ICdDb250ZXN0ZWQgRm9yYWdpbmcgR3JvdW5kcyc7XG4gICAgICB0aGlzLnN0YXRlLnBlbmRpbmdFbmNvdW50ZXIgPSB7XG4gICAgICAgIHJlZ2lvbklkOiB0byxcbiAgICAgICAgb3RoZXJTcGVjaWVzOiB0YXJnZXREZWYubmF0aXZlU3BlY2llcyxcbiAgICAgICAgc2NhcmNpdHlMZXZlbCxcbiAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZW1pdCgnZW5jb3VudGVyU3RhcnRlZCcsIHRvLCB0YXJnZXREZWYubmF0aXZlU3BlY2llcyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlRW5jb3VudGVyKGNob2ljZTogRW5jb3VudGVyQ2hvaWNlVHlwZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGVuYyA9IHRoaXMuc3RhdGUucGVuZGluZ0VuY291bnRlcjtcbiAgICBpZiAoIWVuYyB8fCB0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBzcGVjaWVzID0gU1BFQ0lFU1tlbmMub3RoZXJTcGVjaWVzXTtcbiAgICBjb25zdCByZWdpb24gPSB0aGlzLnN0YXRlLnJlZ2lvbnNbZW5jLnJlZ2lvbklkXTtcbiAgICBjb25zdCBlcmEgPSB0aGlzLmdldEN1cnJlbnRFcmEoKTtcblxuICAgIGlmIChjaG9pY2UgPT09ICd0cmFkZScpIHtcbiAgICAgIGlmICghdGhpcy5zdGF0ZS50b29scy5pbmNsdWRlcyhzcGVjaWVzLnNpZ25hdHVyZVRvb2wpKSB7XG4gICAgICAgIHRoaXMuc3RhdGUudG9vbHMucHVzaChzcGVjaWVzLnNpZ25hdHVyZVRvb2wpO1xuICAgICAgfVxuICAgICAgY29uc3QgcmlzayA9IGVyYS52aXRhbGl0eVBlbmFsdHkgPj0gMTUgPyAtNSA6IDg7XG4gICAgICB0aGlzLnN0YXRlLnZpdGFsaXR5ID0gTWF0aC5tYXgoNSwgTWF0aC5taW4odGhpcy5zdGF0ZS5tYXhWaXRhbGl0eSwgdGhpcy5zdGF0ZS52aXRhbGl0eSArIHJpc2spKTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTMwO1xuICAgICAgdGhpcy5lbWl0KFxuICAgICAgICAndG9hc3QnLFxuICAgICAgICBgVG9vbGtpdCBleGNoYW5nZWQhIEdhaW5lZCAke1RPT0xTW3NwZWNpZXMuc2lnbmF0dXJlVG9vbF0ubmFtZX0gKCR7cmlzayA+PSAwID8gJysnIDogJyd9JHtyaXNrfSBWaXRhbGl0eSkuYCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChjaG9pY2UgPT09ICdnZW5ldGljJykge1xuICAgICAgaWYgKCF0aGlzLnN0YXRlLnRyYWl0cy5pbmNsdWRlcyhzcGVjaWVzLnNpZ25hdHVyZVRyYWl0KSkge1xuICAgICAgICB0aGlzLnN0YXRlLnRyYWl0cy5wdXNoKHNwZWNpZXMuc2lnbmF0dXJlVHJhaXQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGF0ZS52aXRhbGl0eSA9IE1hdGgubWluKHRoaXMuc3RhdGUubWF4Vml0YWxpdHksIHRoaXMuc3RhdGUudml0YWxpdHkgKyAxMCk7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDE2MDtcbiAgICAgIHRoaXMuZW1pdChcbiAgICAgICAgJ3RvYXN0JyxcbiAgICAgICAgYEdlbmV0aWMgZXhjaGFuZ2UhIEFjcXVpcmVkICR7VFJBSVRTW3NwZWNpZXMuc2lnbmF0dXJlVHJhaXRdLm5hbWV9ICgrMTAgVml0YWxpdHkpLmAsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoY2hvaWNlID09PSAnY3VsdHVyYWwnKSB7XG4gICAgICByZWdpb24uYWxsaWVkID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5zdGF0ZS5hbGxpYW5jZXMuaW5jbHVkZXMoZW5jLm90aGVyU3BlY2llcykpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5hbGxpYW5jZXMucHVzaChlbmMub3RoZXJTcGVjaWVzKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhdGUuc2FwaWVuc0dyb3VwU2l6ZSArPSAyNTtcbiAgICAgIHRoaXMuc3RhdGUudml0YWxpdHkgPSBNYXRoLm1pbih0aGlzLnN0YXRlLm1heFZpdGFsaXR5LCB0aGlzLnN0YXRlLnZpdGFsaXR5ICsgMTQpO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSAxNTA7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGBTb25ncyAmIGZvbGtsb3JlIHNoYXJlZCEgQWxsaWVkIHdpdGggJHtzcGVjaWVzLm5hbWV9ICgrMjUgS2luLCArMTQgVml0YWxpdHkpLmAsXG4gICAgICApO1xuICAgIH1cblxuICAgIHJlZ2lvbi5lbmNvdW50ZXJSZXNvbHZlZCA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5wZW5kaW5nRW5jb3VudGVyID0gbnVsbDtcbiAgICB0aGlzLmVtaXQoJ2VuY291bnRlclJlc29sdmVkJywgZW5jLnJlZ2lvbklkLCBlbmMub3RoZXJTcGVjaWVzLCBjaG9pY2UpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZXhwbG9yZUhlYXJ0aChyZWdpb25JZDogUmVnaW9uSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLnBlbmRpbmdFbmNvdW50ZXIgfHwgdGhpcy5zdGF0ZS5wZW5kaW5nSGVhcnRoUmVnaW9uSWQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3Rpb25zTGVmdCA8PSAwKSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ05vIGFjdGlvbnMgbGVmdCB0aGlzIGVyYS4gQWR2YW5jZSBFcmEgdG8gZXhwbG9yZSBmdXJ0aGVyLicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCByZWdpb24gPSB0aGlzLnN0YXRlLnJlZ2lvbnNbcmVnaW9uSWRdO1xuICAgIGlmICghcmVnaW9uLnNhcGllbnNQcmVzZW50IHx8IHJlZ2lvbi5oZWFydGhEaXNjb3ZlcmVkKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXRlLmFjdGlvbnNMZWZ0IC09IDE7XG4gICAgcmVnaW9uLmhlYXJ0aERpc2NvdmVyZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLmhlYXJ0aHNGb3VuZCArPSAxO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMjUwO1xuICAgIHRoaXMuc3RhdGUudml0YWxpdHkgPSBNYXRoLm1pbih0aGlzLnN0YXRlLm1heFZpdGFsaXR5LCB0aGlzLnN0YXRlLnZpdGFsaXR5ICsgMTIpO1xuICAgIHRoaXMuc3RhdGUucGVuZGluZ0hlYXJ0aFJlZ2lvbklkID0gcmVnaW9uSWQ7XG4gICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuXG4gICAgY29uc3QgZGVmID0gUkVHSU9OU1tyZWdpb25JZF07XG4gICAgdGhpcy5zdGF0ZS5qb3VybmFsLnVuc2hpZnQoe1xuICAgICAgaWQ6IGBoZWFydGgtJHtyZWdpb25JZH1gLFxuICAgICAgcmVnaW9uSWQsXG4gICAgICBzaXRlTmFtZTogZGVmLmhlYXJ0aC5zaXRlTmFtZSxcbiAgICAgIGVyYUxhYmVsOiB0aGlzLmdldEN1cnJlbnRFcmEoKS5reWFMYWJlbCxcbiAgICAgIGNoYXJyZWRCb25lczogZGVmLmhlYXJ0aC5jaGFycmVkQm9uZXMsXG4gICAgICByb2FzdGVkU2VlZHM6IGRlZi5oZWFydGgucm9hc3RlZFNlZWRzLFxuICAgICAgZW50cnlUZXh0OiBkZWYuaGVhcnRoLmpvdXJuYWxFbnRyeSxcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdCgnaGVhcnRoRGlzY292ZXJlZCcsIHJlZ2lvbklkKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGNsb3NlSGVhcnRoTW9kYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnBlbmRpbmdIZWFydGhSZWdpb25JZCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUucGVuZGluZ0hlYXJ0aFJlZ2lvbklkID0gbnVsbDtcblxuICAgIC8vIEltbWVkaWF0ZSBtYXN0ZXIgdmljdG9yeSBpZiBhbGwgNiBoZWFydGhzIGFyZSBkaXNjb3ZlcmVkXG4gICAgaWYgKHRoaXMuc3RhdGUucGxheWVyLmhlYXJ0aHNGb3VuZCA+PSBSRUdJT05fT1JERVIubGVuZ3RoKSB7XG4gICAgICB0aGlzLmZpbmlzaEdhbWUoXG4gICAgICAgIHRydWUsXG4gICAgICAgICdNYXN0ZXIgQ2FydG9ncmFwaGVyISBZb3UgdW5jb3ZlcmVkIGFsbCBzaXggYW5jaWVudCBoZWFydGhzIGFjcm9zcyBBZnJpY2EsIEV1cmFzaWEsIFRpYmV0LCBhbmQgRmxvcmVzLicsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzY3J1YlRvRXJhKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChpbmRleCA8IDAgfHwgaW5kZXggPiB0aGlzLnN0YXRlLmVyYUluZGV4KSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS52aWV3aW5nRXJhSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmVtaXQoJ2VyYUNoYW5nZWQnLCB0aGlzLnN0YXRlLmVyYUluZGV4LCB0aGlzLnN0YXRlLnZpZXdpbmdFcmFJbmRleCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlRXJhKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdGUucGVuZGluZ0VuY291bnRlciB8fCB0aGlzLnN0YXRlLnBlbmRpbmdIZWFydGhSZWdpb25JZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5zdGF0ZS50cmFjaW5nRnJvbVJlZ2lvbklkID0gbnVsbDtcblxuICAgIC8vIEZpbmFsIGVyYSBjb21wbGV0aW9uIGNoZWNrXG4gICAgaWYgKHRoaXMuc3RhdGUuZXJhSW5kZXggPj0gRVJBUy5sZW5ndGggLSAxKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5wbGF5ZXIuaGVhcnRoc0ZvdW5kID49IFRBUkdFVF9IRUFSVEhTICYmIHRoaXMuc3RhdGUudml0YWxpdHkgPiAwKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gdGhpcy5zdGF0ZS52aXRhbGl0eSAqIDUgKyB0aGlzLnN0YXRlLmFsbGlhbmNlcy5sZW5ndGggKiAxMDA7XG4gICAgICAgIHRoaXMuZmluaXNoR2FtZShcbiAgICAgICAgICB0cnVlLFxuICAgICAgICAgIGBIb21vIHNhcGllbnMgZW5kdXJlZCB0byAzMCwwMDAgeWVhcnMgYWdvIHdpdGggJHt0aGlzLnN0YXRlLnBsYXllci5oZWFydGhzRm91bmR9IGFuY2llbnQgaGVhcnRocyB1bmNvdmVyZWQgYW5kICR7dGhpcy5zdGF0ZS5hbGxpYW5jZXMubGVuZ3RofSBjcm9zcy1zcGVjaWVzIGFsbGlhbmNlcyBmb3JnZWQuYCxcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZmluaXNoR2FtZShcbiAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICBgVGhlIEljZSBBZ2UgcGVha2VkIGJlZm9yZSAke1RBUkdFVF9IRUFSVEhTfSBhbmNpZW50IGhlYXJ0aHMgd2VyZSBkb2N1bWVudGVkICgke3RoaXMuc3RhdGUucGxheWVyLmhlYXJ0aHNGb3VuZH0vJHtUQVJHRVRfSEVBUlRIU30gZm91bmQpLmAsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgZXJhIGFuZCBhcHBseSBpdHMgY2xpbWF0ZSBjcmlzaXNcbiAgICB0aGlzLnN0YXRlLmVyYUluZGV4ICs9IDE7XG4gICAgdGhpcy5zdGF0ZS52aWV3aW5nRXJhSW5kZXggPSB0aGlzLnN0YXRlLmVyYUluZGV4O1xuICAgIHRoaXMuc3RhdGUuYWN0aW9uc0xlZnQgPSB0aGlzLnN0YXRlLm1heEFjdGlvbnNQZXJFcmE7XG5cbiAgICBjb25zdCBlcmEgPSB0aGlzLmdldEN1cnJlbnRFcmEoKTtcbiAgICBsZXQgcGVuYWx0eSA9IGVyYS52aXRhbGl0eVBlbmFsdHk7XG5cbiAgICAvLyBNaXRpZ2F0ZSBjcmlzaXMgdmlhIGdlbmV0aWMgdHJhaXRzLCB0b29scywgYW5kIGFsbGlhbmNlc1xuICAgIGxldCBtaXRpZ2F0aW9ucyA9IDA7XG4gICAgZm9yIChjb25zdCB0cmFpdCBvZiBlcmEubWl0aWdhdGVkQnkpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnRyYWl0cy5pbmNsdWRlcyh0cmFpdCkpIG1pdGlnYXRpb25zICs9IDE7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnRvb2xzLmluY2x1ZGVzKCdib25lX25lZWRsZScpICYmIChlcmEuY3Jpc2lzVHlwZSA9PT0gJ2dsYWNpYWxfYWR2YW5jZScgfHwgZXJhLmNyaXNpc1R5cGUgPT09ICdnbGFjaWFsX21heGltdW0nKSkge1xuICAgICAgbWl0aWdhdGlvbnMgKz0gMTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUudG9vbHMuaW5jbHVkZXMoJ2ZpcmVfa2l0JykgJiYgZXJhLmNyaXNpc1R5cGUgPT09ICd2b2xjYW5pY193aW50ZXInKSB7XG4gICAgICBtaXRpZ2F0aW9ucyArPSAxO1xuICAgIH1cbiAgICBjb25zdCBhbGxpYW5jZVNoaWVsZCA9IE1hdGgubWluKDgsIHRoaXMuc3RhdGUuYWxsaWFuY2VzLmxlbmd0aCAqIDMpO1xuXG4gICAgcGVuYWx0eSA9IE1hdGgubWF4KDAsIHBlbmFsdHkgLSBtaXRpZ2F0aW9ucyAqIDYgLSBhbGxpYW5jZVNoaWVsZCk7XG5cbiAgICBpZiAoZXJhLmNyaXNpc1R5cGUgPT09ICdncmVlbl9zYWhhcmEnKSB7XG4gICAgICB0aGlzLnN0YXRlLnZpdGFsaXR5ID0gTWF0aC5taW4odGhpcy5zdGF0ZS5tYXhWaXRhbGl0eSwgdGhpcy5zdGF0ZS52aXRhbGl0eSArIDEwKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtlcmEua3lhTGFiZWx9OiAke2VyYS5jcmlzaXNOYW1lfSEgTHVzaCBjb3JyaWRvcnMgb3BlbiAoKzEwIFZpdGFsaXR5KS5gKTtcbiAgICB9IGVsc2UgaWYgKHBlbmFsdHkgPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLnZpdGFsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS52aXRhbGl0eSAtIHBlbmFsdHkpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGAke2VyYS5reWFMYWJlbH06ICR7ZXJhLmNyaXNpc05hbWV9ISAoLSR7cGVuYWx0eX0gVml0YWxpdHkpYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtlcmEua3lhTGFiZWx9OiAke2VyYS5jcmlzaXNOYW1lfSB3ZWF0aGVyZWQgYnkgeW91ciBhZGFwdGF0aW9ucyAmIGFsbGlhbmNlcyFgKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoJ2VyYUNoYW5nZWQnLCB0aGlzLnN0YXRlLmVyYUluZGV4LCB0aGlzLnN0YXRlLnZpZXdpbmdFcmFJbmRleCk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS52aXRhbGl0eSA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaEdhbWUoXG4gICAgICAgIGZhbHNlLFxuICAgICAgICBgRHVyaW5nIHRoZSAke2VyYS5jcmlzaXNOYW1lfSAoJHtlcmEua3lhTGFiZWx9KSwgcHJvbG9uZ2VkIHNjYXJjaXR5IGFuZCBjbGltYXRlIHNob2NrIGNvbGxhcHNlZCB5b3VyIG1pZ3JhdGluZyBiYW5kcy5gLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEdhbWUodmljdG9yeTogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zdGF0ZS52aWN0b3J5ID0gdmljdG9yeTtcbiAgICB0aGlzLnN0YXRlLmVuZFJlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLnN0YXRlLmxpdmVzID0gdmljdG9yeSA/IDEgOiAwO1xuICAgIHRoaXMuZW1pdCgnZ2FtZUVuZGVkJywgdmljdG9yeSwgcmVhc29uKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFRvb2xJZCwgVHJhaXRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9PTF9JQ09OUzogUmVjb3JkPFRvb2xJZCwgc3RyaW5nPiA9IHtcbiAgaGFuZF9heGU6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQzOGNcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTEyIDNDOC41IDcgNiAxMi41IDcgMTcuNUM3LjYgMjAgOS42IDIxIDEyIDIxQzE0LjQgMjEgMTYuNCAyMCAxNyAxNy41QzE4IDEyLjUgMTUuNSA3IDEyIDNaXCIgZmlsbD1cInJnYmEoMjMwLDE4NCwxMDYsMC4yMilcIi8+PHBhdGggZD1cIk0xMiA2VjE4TTkgMTNMMTIgMTFMMTUgMTRcIi8+PC9zdmc+YCxcbiAgZmxha2VfYmxhZGU6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQzOGNcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTE5IDRMOSAxMEw1IDIwTDE1IDE2TDE5IDRaXCIgZmlsbD1cInJnYmEoMTQyLDIwMiwyMzAsMC4yMilcIi8+PHBhdGggZD1cIk05IDEwTDE1IDE2TTEzIDhMMTEgMTNcIi8+PC9zdmc+YCxcbiAgYm9uZV9uZWVkbGU6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQzOGNcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTQgMjBMMTkgNVwiLz48Y2lyY2xlIGN4PVwiMTcuNVwiIGN5PVwiNi41XCIgcj1cIjIuMVwiIGZpbGw9XCIjMGYxYjJlXCIvPjxwYXRoIGQ9XCJNMTAgMTRDMTMgMTUgMTYgMTQgMTkgMTdcIiBzdHJva2U9XCIjZTZiODZhXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjIgMlwiLz48L3N2Zz5gLFxuICBmaXJlX2tpdDogYDxzdmcgY2xhc3M9XCJzdmctaWNvXCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y0YTI2MVwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwYXRoIGQ9XCJNMTIgM0MxNC41IDcgMTcgOS41IDE3IDEzLjVDMTcgMTYuNSAxNC44IDE5IDEyIDE5QzkuMiAxOSA3IDE2LjUgNyAxMy41QzcgMTEgOC41IDkgOS41IDcuNUM5LjUgOS41IDExIDEwIDExIDEwQzEwLjUgNy41IDExLjIgNSAxMiAzWlwiIGZpbGw9XCJyZ2JhKDIyNCw5OSw2MCwwLjM1KVwiLz48cGF0aCBkPVwiTTUgMjFIMTlcIi8+PC9zdmc+YCxcbn07XG5cbmV4cG9ydCBjb25zdCBUUkFJVF9JQ09OUzogUmVjb3JkPFRyYWl0SWQsIHN0cmluZz4gPSB7XG4gIGNvbGRfYWRhcHQ6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM4ZWNhZTZcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCI+PHBhdGggZD1cIk0xMiAzVjIxTTQuMiA3LjVMMTkuOCAxNi41TTE5LjggNy41TDQuMiAxNi41TTkuNSA1TDEyIDcuNUwxNC41IDVNOS41IDE5TDEyIDE2LjVMMTQuNSAxOVwiLz48L3N2Zz5gLFxuICBhbHRpdHVkZV9hZGFwdDogYDxzdmcgY2xhc3M9XCJzdmctaWNvXCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzY0YjU4OVwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwYXRoIGQ9XCJNMyAxOUwxMCA2TDE0LjUgMTMuNUwxNyAxMEwyMSAxOUgzWlwiIGZpbGw9XCJyZ2JhKDEwMCwxODEsMTM3LDAuMjIpXCIvPjxwYXRoIGQ9XCJNOC41IDkuNUwxMCAxMUwxMS44IDkuMlwiLz48L3N2Zz5gLFxuICBpc2xhbmRfZm9yYWdlOiBgPHN2ZyBjbGFzcz1cInN2Zy1pY29cIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjN2ZkOGJlXCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk0zIDE2QzUgMTQuNSA3IDE0LjUgOSAxNkMxMSAxNy41IDEzIDE3LjUgMTUgMTZDMTcgMTQuNSAxOSAxNC41IDIxIDE2XCIvPjxwYXRoIGQ9XCJNMTIgMTRWNk0xMiAxMEM5LjUgOS41IDggNy41IDggNS41QzEwIDUuNSAxMS41IDcgMTIgMTBaTTEyIDlDMTQuNSA4LjUgMTYgNi41IDE2IDQuNUMxNCA0LjUgMTIuNSA2IDEyIDlaXCIvPjwvc3ZnPmAsXG4gIGFyaWRfcmVzaWxpZW5jZTogYDxzdmcgY2xhc3M9XCJzdmctaWNvXCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1ZDM4Y1wiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIj48Y2lyY2xlIGN4PVwiMTJcIiBjeT1cIjEwXCIgcj1cIjRcIiBmaWxsPVwicmdiYSgyNDUsMjExLDE0MCwwLjI1KVwiLz48cGF0aCBkPVwiTTEyIDJWNE00LjkgNC45TDYuMyA2LjNNMTkuMSA0LjlMMTcuNyA2LjNNMyAxOEM2IDE2LjUgOSAxNi41IDEyIDE4QzE1IDE5LjUgMTggMTkuNSAyMSAxOFwiLz48L3N2Zz5gLFxufTtcblxuZXhwb3J0IGNvbnN0IFVJX0lDT05TID0ge1xuICBoZWFydGg6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNGEyNjFcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTEyIDNDMTUgNyAxNi41IDkuNSAxNi41IDEyLjVDMTYuNSAxNSAxNC41IDE3IDEyIDE3QzkuNSAxNyA3LjUgMTUgNy41IDEyLjVDNy41IDEwLjIgOSA4LjUgMTAgN0MxMCA5IDExLjIgOS41IDExLjIgOS41QzEwLjggNyAxMS4zIDQuOCAxMiAzWlwiIGZpbGw9XCJyZ2JhKDIyNCw5OSw2MCwwLjQpXCIvPjxlbGxpcHNlIGN4PVwiMTJcIiBjeT1cIjE4LjVcIiByeD1cIjcuNVwiIHJ5PVwiMi41XCIvPjwvc3ZnPmAsXG4gIGRuYTogYDxzdmcgY2xhc3M9XCJzdmctaWNvXCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzY0YjU4OVwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIj48cGF0aCBkPVwiTTcgM0M3IDggMTcgMTAgMTcgMTVDMTcgMTggMTQgMjAgNyAyMU0xNyAzQzE3IDggNyAxMCA3IDE1QzcgMTggMTAgMjAgMTcgMjFcIi8+PHBhdGggZD1cIk05IDdIMTVNOSAxN0gxNVwiLz48L3N2Zz5gLFxuICBzb25nOiBgPHN2ZyBjbGFzcz1cInN2Zy1pY29cIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjOGVjYWU2XCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk05IDE4VjZMMTkgNFYxNlwiLz48Y2lyY2xlIGN4PVwiNi41XCIgY3k9XCIxOFwiIHI9XCIyLjVcIi8+PGNpcmNsZSBjeD1cIjE2LjVcIiBjeT1cIjE2XCIgcj1cIjIuNVwiLz48L3N2Zz5gLFxuICByb3V0ZTogYDxzdmcgY2xhc3M9XCJzdmctaWNvXCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2Y1ZDM4Y1wiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxjaXJjbGUgY3g9XCI2XCIgY3k9XCIxOFwiIHI9XCIyLjVcIi8+PGNpcmNsZSBjeD1cIjE4XCIgY3k9XCI2XCIgcj1cIjIuNVwiLz48cGF0aCBkPVwiTTggMTZDMTEgMTIgMTMgMTIgMTYgOFwiIHN0cm9rZS1kYXNoYXJyYXk9XCIyLjUgMi41XCIvPjwvc3ZnPmAsXG4gIGpvdXJuYWw6IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQzOGNcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTUgNEgxN0MxOC4xIDQgMTkgNC45IDE5IDZWMjBIN0M1LjkgMjAgNSAxOS4xIDUgMThWNFpcIi8+PHBhdGggZD1cIk05IDhIMTVNOSAxMkgxNU05IDE2SDEyXCIvPjwvc3ZnPmAsXG4gIHNvdW5kT246IGA8c3ZnIGNsYXNzPVwic3ZnLWljb1wiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWQzOGNcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTUgOUg5TDE0IDVWMTlMOSAxNUg1VjlaXCIvPjxwYXRoIGQ9XCJNMTcuNSA4LjVDMTkgMTAgMTkgMTQgMTcuNSAxNS41TTIwIDZDMjIuNSA4LjUgMjIuNSAxNS41IDIwIDE4XCIvPjwvc3ZnPmAsXG4gIHNvdW5kT2ZmOiBgPHN2ZyBjbGFzcz1cInN2Zy1pY29cIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjY2JiODk0XCIgc3Ryb2tlLXdpZHRoPVwiMS44XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk01IDlIOUwxNCA1VjE5TDkgMTVINVY5WlwiLz48cGF0aCBkPVwiTTE3IDlMMjIgMTVNMjIgOUwxNyAxNVwiLz48L3N2Zz5gLFxufTtcbiIsICJpbXBvcnQgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgRVJBUywgUkVHSU9OUywgU1BFQ0lFUywgVEFSR0VUX0hFQVJUSFMsIFRPT0xTLCBUUkFJVFMgfSBmcm9tICcuLi9kYXRhJztcbmltcG9ydCB7IFRPT0xfSUNPTlMsIFRSQUlUX0lDT05TLCBVSV9JQ09OUyB9IGZyb20gJy4uL2ljb25zJztcbmltcG9ydCB7IEdhbWVTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHYW1lU3RhdGUsIFJlZ2lvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBHYW1lU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogQXRsYXNBdWRpbztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBqb3VybmFsT3BlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxVaVJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVml0YWxpdHlGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFZpdGFsaXR5VmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdyb3VwVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEhlYXJ0aFZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY29yZVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDcmlzaXNFcmFUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3Jpc2lzVGl0bGVUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpbWVsaW5lVHJhY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQWN0aW9uc1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5OZXh0RXJhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkpvdXJuYWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRvcmlhbFRpcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRvcmlhbFRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHJhY2VCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHJhY2VCYW5uZXJUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEluc3BlY3RvcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVG9hc3Q6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogR2FtZVNpbXVsYXRpb24sIGF1ZGlvOiBBdGxhc0F1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5lbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5lbFVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICAgIHRoaXMuZWxWaXRhbGl0eUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndml0YWxpdHktZmlsbCcpITtcbiAgICB0aGlzLmVsVml0YWxpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndml0YWxpdHktdmFsJykhO1xuICAgIHRoaXMuZWxHcm91cFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncm91cC12YWwnKSE7XG4gICAgdGhpcy5lbEhlYXJ0aFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWFydGgtdmFsJykhO1xuICAgIHRoaXMuZWxTY29yZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWwnKSE7XG4gICAgdGhpcy5lbENyaXNpc0VyYVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtZXJhLXRhZycpITtcbiAgICB0aGlzLmVsQ3Jpc2lzVGl0bGVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyaXNpcy10aXRsZS10ZXh0JykhO1xuICAgIHRoaXMuZWxUaW1lbGluZVRyYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLXRyYWNrJykhO1xuICAgIHRoaXMuZWxBY3Rpb25zVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdGlvbnMtdmFsJykhO1xuICAgIHRoaXMuZWxCdG5OZXh0RXJhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWVyYScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5Kb3VybmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1qb3VybmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsVHV0b3JpYWxUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGlwJykhO1xuICAgIHRoaXMuZWxUdXRvcmlhbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGV4dCcpITtcbiAgICB0aGlzLmVsVHJhY2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2UtYmFubmVyJykhO1xuICAgIHRoaXMuZWxUcmFjZUJhbm5lclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2UtYmFubmVyLXRleHQnKSE7XG4gICAgdGhpcy5lbEluc3BlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItcGFuZWwnKSE7XG4gICAgdGhpcy5lbE1vZGFsUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1yb290JykhO1xuICAgIHRoaXMuZWxUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1ib3gnKSE7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNDb250cm9scygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcmEnKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc21pc3MtdGlwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0uZGlzbWlzc1R1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbmNlbC10cmFjZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmNhbmNlbFRyYWNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTmV4dEVyYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJhJyk7XG4gICAgICB0aGlzLnNpbS5hZHZhbmNlRXJhKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuSm91cm5hbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuam91cm5hbE9wZW4gPSAhdGhpcy5qb3VybmFsT3BlbjtcbiAgICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLnN0YXRlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICAgIGlmIChzdC5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2VyYScpO1xuICAgICAgICB0aGlzLnNpbS5zdGFydCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc3Quc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAodGhpcy5qb3VybmFsT3Blbikge1xuICAgICAgICAgIHRoaXMuam91cm5hbE9wZW4gPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnJlbmRlcihzdCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3QudHJhY2luZ0Zyb21SZWdpb25JZCkge1xuICAgICAgICAgIHRoaXMuc2ltLmNhbmNlbFRyYWNlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3Quc2VsZWN0ZWRSZWdpb25JZCkge1xuICAgICAgICAgIHRoaXMuc2ltLnNlbGVjdFJlZ2lvbihudWxsKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzdC5wZW5kaW5nRW5jb3VudGVyIHx8IHN0LnBlbmRpbmdIZWFydGhSZWdpb25JZCB8fCB0aGlzLmpvdXJuYWxPcGVuKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICB0aGlzLmN5Y2xlUmVnaW9uKDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIHRoaXMuY3ljbGVSZWdpb24oLTEpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZVJlZ2lvbihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb3JkZXI6IFJlZ2lvbklkW10gPSBbJ2FmcmljYScsICdsZXZhbnQnLCAnZXVyb3BlJywgJ2Vhc3RfYXNpYScsICd0aWJldCcsICdmbG9yZXMnXTtcbiAgICBjb25zdCBjdXIgPSB0aGlzLnNpbS5zdGF0ZS5zZWxlY3RlZFJlZ2lvbklkO1xuICAgIGNvbnN0IGlkeCA9IGN1ciA/IG9yZGVyLmluZGV4T2YoY3VyKSA6IC0xO1xuICAgIGNvbnN0IG5leHRJZHggPSAoaWR4ICsgZGVsdGEgKyBvcmRlci5sZW5ndGgpICUgb3JkZXIubGVuZ3RoO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNpbS5zZWxlY3RSZWdpb24ob3JkZXJbbmV4dElkeF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU2ltRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc3QpID0+IHRoaXMucmVuZGVyKHN0KSk7XG4gICAgdGhpcy5zaW0ub24oJ2NvcnJpZG9yVHJhY2VkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdtaWdyYXRlJykpO1xuICAgIHRoaXMuc2ltLm9uKCdlbmNvdW50ZXJTdGFydGVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdlbmNvdW50ZXInKSk7XG4gICAgdGhpcy5zaW0ub24oJ2VuY291bnRlclJlc29sdmVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5KCd0cmFkZScpKTtcbiAgICB0aGlzLnNpbS5vbignaGVhcnRoRGlzY292ZXJlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheSgnaGVhcnRoJykpO1xuICAgIHRoaXMuc2ltLm9uKCdlcmFDaGFuZ2VkJywgKGVyYUlkeCwgdmlld0lkeCkgPT4ge1xuICAgICAgaWYgKGVyYUlkeCA9PT0gdmlld0lkeCAmJiBlcmFJZHggPj0gMykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyaXNpcycpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2ltLm9uKCdnYW1lRW5kZWQnLCAodmljdG9yeSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KHZpY3RvcnkgPyAndmljdG9yeScgOiAnY3Jpc2lzJyk7XG4gICAgfSk7XG4gICAgdGhpcy5zaW0ub24oJ3RvYXN0JywgKG1zZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuZWxCdG5NdXRlLmlubmVySFRNTCA9IGAke211dGVkID8gVUlfSUNPTlMuc291bmRPZmYgOiBVSV9JQ09OUy5zb3VuZE9ufTxzcGFuPiR7bXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJ308L3NwYW4+YDtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbFRvYXN0LnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZWxUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc3Q6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzdC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy5lbFRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLmVsVWlSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMuZWxNb2RhbFJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVG9wIHN0YXRzXG4gICAgY29uc3Qgdml0UGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc3Qudml0YWxpdHkgLyBzdC5tYXhWaXRhbGl0eSkgKiAxMDApKTtcbiAgICB0aGlzLmVsVml0YWxpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7dml0UGN0fSVgO1xuICAgIHRoaXMuZWxWaXRhbGl0eVZhbC50ZXh0Q29udGVudCA9IGAke3N0LnZpdGFsaXR5fWA7XG4gICAgdGhpcy5lbEdyb3VwVmFsLnRleHRDb250ZW50ID0gYCR7c3Quc2FwaWVuc0dyb3VwU2l6ZX1gO1xuICAgIHRoaXMuZWxIZWFydGhWYWwudGV4dENvbnRlbnQgPSBgJHtzdC5wbGF5ZXIuaGVhcnRoc0ZvdW5kfSAvICR7VEFSR0VUX0hFQVJUSFN9YDtcbiAgICB0aGlzLmVsU2NvcmVWYWwudGV4dENvbnRlbnQgPSBgJHtzdC5zY29yZX1gO1xuICAgIHRoaXMuZWxCdG5Kb3VybmFsLmlubmVySFRNTCA9IGAke1VJX0lDT05TLmpvdXJuYWx9PHNwYW4+Sm91cm5hbCAoJHtzdC5qb3VybmFsLmxlbmd0aH0pPC9zcGFuPmA7XG5cbiAgICAvLyBBY3RpdmUvdmlld2luZyBlcmEgYmFubmVyXG4gICAgY29uc3Qgdmlld0VyYSA9IEVSQVNbc3Qudmlld2luZ0VyYUluZGV4XTtcbiAgICBjb25zdCB2aWV3aW5nUGFzdCA9IHN0LnZpZXdpbmdFcmFJbmRleCA8IHN0LmVyYUluZGV4O1xuICAgIHRoaXMuZWxDcmlzaXNFcmFUYWcudGV4dENvbnRlbnQgPSB2aWV3aW5nUGFzdCA/IGAke3ZpZXdFcmEua3lhTGFiZWx9IChBUkNISVZFRClgIDogdmlld0VyYS5reWFMYWJlbDtcbiAgICB0aGlzLmVsQ3Jpc2lzVGl0bGVUZXh0LnRleHRDb250ZW50ID0gdmlld0VyYS5jcmlzaXNOYW1lO1xuXG4gICAgLy8gVHV0b3JpYWwgdGlwXG4gICAgaWYgKHN0LnR1dG9yaWFsU3RlcCA+PSAyIHx8IHN0LnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5lbFR1dG9yaWFsVGlwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsVHV0b3JpYWxUaXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsVHV0b3JpYWxUZXh0LmlubmVySFRNTCA9XG4gICAgICAgIHN0LnR1dG9yaWFsU3RlcCA9PT0gMFxuICAgICAgICAgID8gJ1RhcCA8c3Ryb25nPkFmcmljYTwvc3Ryb25nPiBvciBhbnkgcmVnaW9uIHRvIGNvbXBhcmUgaG9taW5pZHMsIHRyYWNlIGEgZ2xvd2luZyBtaWdyYXRpb24gY29ycmlkb3IsIG9yIGV4Y2F2YXRlIGFuY2llbnQgaGVhcnRoIHJlbWFpbnMuJ1xuICAgICAgICAgIDogJ0dyZWF0ISBSZXNvbHZlIGVuY291bnRlcnMgdG8gZ2FpbiA8c3Ryb25nPmNvbGQvaGlnaC1hbHRpdHVkZSB0cmFpdHM8L3N0cm9uZz4gJmFtcDsgYWxsaWFuY2VzLCB0aGVuIGNsaWNrIDxzdHJvbmc+QWR2YW5jZSBFcmE8L3N0cm9uZz4gdG8gcHJvZ3Jlc3MgdGhlIGNyaXNpcyB0aW1lbGluZS4nO1xuICAgIH1cblxuICAgIC8vIFRyYWNlIG1vZGUgYmFubmVyXG4gICAgaWYgKHN0LnRyYWNpbmdGcm9tUmVnaW9uSWQpIHtcbiAgICAgIHRoaXMuZWxUcmFjZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxUcmFjZUJhbm5lclRleHQudGV4dENvbnRlbnQgPSBgVHJhY2luZyBmcm9tICR7UkVHSU9OU1tzdC50cmFjaW5nRnJvbVJlZ2lvbklkXS5zaG9ydE5hbWV9OiB0YXAgYSBnbG93aW5nIGRlc3RpbmF0aW9uYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFRyYWNlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSB0aW1lbGluZSBzY3J1YmJlclxuICAgIHRoaXMucmVuZGVyVGltZWxpbmUoc3QpO1xuXG4gICAgLy8gQWN0aW9ucyAmIEFkdmFuY2UgRXJhIGJ1dHRvblxuICAgIHRoaXMuZWxBY3Rpb25zVmFsLnRleHRDb250ZW50ID0gYCR7c3QuYWN0aW9uc0xlZnR9IC8gJHtzdC5tYXhBY3Rpb25zUGVyRXJhfWA7XG4gICAgY29uc3QgaXNGaW5hbEVyYSA9IHN0LmVyYUluZGV4ID49IEVSQVMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmVsQnRuTmV4dEVyYS50ZXh0Q29udGVudCA9IGlzRmluYWxFcmEgPyAnQ29tcGxldGUgQXRsYXMgXHUyMTkyJyA6ICdBZHZhbmNlIEVyYSBcdTIxOTInO1xuICAgIHRoaXMuZWxCdG5OZXh0RXJhLmRpc2FibGVkID0gQm9vbGVhbihzdC5wZW5kaW5nRW5jb3VudGVyIHx8IHN0LnBlbmRpbmdIZWFydGhSZWdpb25JZCB8fCBzdC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG5cbiAgICAvLyBJbnNwZWN0b3IgZHJhd2VyXG4gICAgdGhpcy5yZW5kZXJJbnNwZWN0b3Ioc3QpO1xuXG4gICAgLy8gTW9kYWxzIHByaW9yaXR5OiBHYW1lb3ZlciA+IEVuY291bnRlciA+IEhlYXJ0aCA+IEpvdXJuYWxcbiAgICBpZiAoc3Quc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnJlbmRlckdhbWVPdmVyTW9kYWwoc3QpO1xuICAgIH0gZWxzZSBpZiAoc3QucGVuZGluZ0VuY291bnRlcikge1xuICAgICAgdGhpcy5yZW5kZXJFbmNvdW50ZXJNb2RhbChzdCk7XG4gICAgfSBlbHNlIGlmIChzdC5wZW5kaW5nSGVhcnRoUmVnaW9uSWQpIHtcbiAgICAgIHRoaXMucmVuZGVySGVhcnRoTW9kYWwoc3QucGVuZGluZ0hlYXJ0aFJlZ2lvbklkKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuam91cm5hbE9wZW4pIHtcbiAgICAgIHRoaXMucmVuZGVySm91cm5hbE1vZGFsKHN0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbE1vZGFsUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxNb2RhbFJvb3QuaW5uZXJIVE1MID0gJyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaW1lbGluZShzdDogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpbWVsaW5lVHJhY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlcmEgb2YgRVJBUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdlcmEtbm9kZSc7XG4gICAgICBpZiAoZXJhLmluZGV4ID09PSBzdC52aWV3aW5nRXJhSW5kZXgpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgfSBlbHNlIGlmIChlcmEuaW5kZXggPD0gc3QuZXJhSW5kZXgpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3Bhc3QnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcbiAgICAgIH1cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJlcmEta3lhXCI+JHtlcmEua3lhTGFiZWx9PC9zcGFuPjxzcGFuIGNsYXNzPVwiZXJhLWxhYmVsXCI+JHtlcmEuc2hvcnRUaXRsZX08L3NwYW4+YDtcbiAgICAgIGlmIChlcmEuaW5kZXggPD0gc3QuZXJhSW5kZXgpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnNpbS5zY3J1YlRvRXJhKGVyYS5pbmRleCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5lbFRpbWVsaW5lVHJhY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckluc3BlY3RvcihzdDogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKCFzdC5zZWxlY3RlZFJlZ2lvbklkIHx8IHN0LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVsSW5zcGVjdG9yLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGlkID0gc3Quc2VsZWN0ZWRSZWdpb25JZDtcbiAgICBjb25zdCBkZWYgPSBSRUdJT05TW2lkXTtcbiAgICBjb25zdCByU3RhdGUgPSBzdC5yZWdpb25zW2lkXTtcbiAgICBjb25zdCBuYXRpdmVTcCA9IFNQRUNJRVNbZGVmLm5hdGl2ZVNwZWNpZXNdO1xuICAgIGNvbnN0IHNhcGllbnNTcCA9IFNQRUNJRVMuc2FwaWVucztcblxuICAgIHRoaXMuZWxJbnNwZWN0b3IuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBoYXphcmRIdG1sID0gZGVmLmhhemFyZFxuICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjaGlwIGhhemFyZFwiPiR7VFJBSVRfSUNPTlNbZGVmLmhhemFyZF19ICR7ZGVmLmhhemFyZExhYmVsfTwvc3Bhbj5gXG4gICAgICA6ICcnO1xuICAgIGNvbnN0IGFsbGlhbmNlSHRtbCA9XG4gICAgICByU3RhdGUuYWxsaWVkICYmIGRlZi5uYXRpdmVTcGVjaWVzICE9PSAnc2FwaWVucydcbiAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjaGlwIGFsbGlhbmNlXCI+JHtVSV9JQ09OUy5zb25nfSBBbGxpZWQ8L3NwYW4+YFxuICAgICAgICA6ICcnO1xuICAgIGNvbnN0IGhlYXJ0aEJhZGdlID0gclN0YXRlLmhlYXJ0aERpc2NvdmVyZWRcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwiY2hpcCB0cmFpdFwiPiR7VUlfSUNPTlMuaGVhcnRofSBIZWFydGggRG9jdW1lbnRlZDwvc3Bhbj5gXG4gICAgICA6ICcnO1xuXG4gICAgY29uc3QgbmF0aXZlVG9vbHNIdG1sID0gbmF0aXZlU3AudG9vbHNcbiAgICAgIC5tYXAoKHQpID0+IGA8c3BhbiBjbGFzcz1cImNoaXBcIj4ke1RPT0xfSUNPTlNbdF19ICR7VE9PTFNbdF0ubmFtZX08L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcbiAgICBjb25zdCBuYXRpdmVUcmFpdHNIdG1sID0gbmF0aXZlU3AudHJhaXRzXG4gICAgICAubWFwKCh0cikgPT4gYDxzcGFuIGNsYXNzPVwiY2hpcCB0cmFpdFwiPiR7VFJBSVRfSUNPTlNbdHJdfSAke1RSQUlUU1t0cl0ubmFtZX08L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IHNhcGllbnNUb29sc0h0bWwgPSBzdC50b29sc1xuICAgICAgLm1hcCgodCkgPT4gYDxzcGFuIGNsYXNzPVwiY2hpcFwiPiR7VE9PTF9JQ09OU1t0XX0gJHtUT09MU1t0XS5uYW1lfTwvc3Bhbj5gKVxuICAgICAgLmpvaW4oJycpO1xuICAgIGNvbnN0IHNhcGllbnNUcmFpdHNIdG1sID0gc3QudHJhaXRzXG4gICAgICAubWFwKCh0cikgPT4gYDxzcGFuIGNsYXNzPVwiY2hpcCB0cmFpdFwiPiR7VFJBSVRfSUNPTlNbdHJdfSAke1RSQUlUU1t0cl0ubmFtZX08L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IHJlYWNoYWJsZUZyb21IZXJlID0gdGhpcy5zaW0uZ2V0UmVhY2hhYmxlTmVpZ2hib3JzKGlkKTtcbiAgICBjb25zdCBpbmNvbWluZ0Zyb20gPSB0aGlzLnNpbS5maW5kSW5jb21pbmdPcmlnaW4oaWQpO1xuXG4gICAgbGV0IGFjdGlvbnNIdG1sID0gJyc7XG4gICAgaWYgKHJTdGF0ZS5zYXBpZW5zUHJlc2VudCkge1xuICAgICAgaWYgKHJlYWNoYWJsZUZyb21IZXJlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgYWN0aW9uc0h0bWwgKz0gYFxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdHJhY2UtZnJvbVwiIGNsYXNzPVwiYWN0aW9uLWJ0blwiIHR5cGU9XCJidXR0b25cIiAke3N0LmFjdGlvbnNMZWZ0IDw9IDAgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgPHNwYW4+JHtVSV9JQ09OUy5yb3V0ZX0gVHJhY2UgTWlncmF0aW9uIENvcnJpZG9yPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJhY3Rpb24taGludFwiPjEgQWN0aW9uPC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPmA7XG4gICAgICB9XG4gICAgICBpZiAoIXJTdGF0ZS5oZWFydGhEaXNjb3ZlcmVkKSB7XG4gICAgICAgIGFjdGlvbnNIdG1sICs9IGBcbiAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWV4cGxvcmUtaGVhcnRoXCIgY2xhc3M9XCJhY3Rpb24tYnRuIGhlYXJ0aC1idG5cIiB0eXBlPVwiYnV0dG9uXCIgJHtzdC5hY3Rpb25zTGVmdCA8PSAwID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAgIDxzcGFuPiR7VUlfSUNPTlMuaGVhcnRofSBFeGNhdmF0ZSBIZWFydGggUmVtYWluczwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYWN0aW9uLWhpbnRcIj4xIEFjdGlvbjwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaW5jb21pbmdGcm9tKSB7XG4gICAgICBhY3Rpb25zSHRtbCArPSBgXG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbWlncmF0ZS1pbnRvXCIgY2xhc3M9XCJhY3Rpb24tYnRuXCIgdHlwZT1cImJ1dHRvblwiICR7c3QuYWN0aW9uc0xlZnQgPD0gMCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgPHNwYW4+JHtVSV9JQ09OUy5yb3V0ZX0gTWlncmF0ZSBmcm9tICR7UkVHSU9OU1tpbmNvbWluZ0Zyb21dLnNob3J0TmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJhY3Rpb24taGludFwiPjEgQWN0aW9uPC9zcGFuPlxuICAgICAgICA8L2J1dHRvbj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBhY3Rpb25zSHRtbCArPSBgPGRpdiBjbGFzcz1cImFjdGlvbi1oaW50XCIgc3R5bGU9XCJwYWRkaW5nOjRweCAycHg7XCI+Q29ycmlkb3IgbG9ja2VkIG9yIHVucmVhY2hhYmxlIHlldC4gQWR2YW5jZSBFcmEgb3Igc2V0dGxlIGEgbmVpZ2hib3JpbmcgcmVnaW9uIGZpcnN0LjwvZGl2PmA7XG4gICAgfVxuXG4gICAgdGhpcy5lbEluc3BlY3Rvci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMyBjbGFzcz1cImluc3BlY3Rvci10aXRsZVwiPiR7ZGVmLm5hbWV9PC9oMz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLXN1YnRpdGxlXCI+JHtkZWYuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLWluc3BlY3RvclwiIGNsYXNzPVwiY2xvc2UteFwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXJvd1wiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo5cHg7XCI+XG4gICAgICAgICR7aGF6YXJkSHRtbH1cbiAgICAgICAgJHthbGxpYW5jZUh0bWx9XG4gICAgICAgICR7aGVhcnRoQmFkZ2V9XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtcm93XCI+XG4gICAgICAgIDxpbWcgc3JjPVwiJHtuYXRpdmVTcC5zcHJpdGVQYXRofVwiIGFsdD1cIiR7bmF0aXZlU3AubmFtZX1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtbWV0YVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLW5hbWVcIj4ke25hdGl2ZVNwLm5hbWV9ICR7ZGVmLm5hdGl2ZVNwZWNpZXMgPT09ICdzYXBpZW5zJyA/ICcoWW91ciBLaW4pJyA6ICcoTG9jYWwgS2luKSd9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtZ3JvdXAtc2l6ZVwiPkdyb3VwIFNpemU6ICR7ZGVmLm5hdGl2ZVNwZWNpZXMgPT09ICdzYXBpZW5zJyA/IHN0LnNhcGllbnNHcm91cFNpemUgOiBuYXRpdmVTcC5iYXNlR3JvdXBTaXplfSBcdTAwQjcgPGVtPiR7bmF0aXZlU3Auc2NpZW50aWZpY05hbWV9PC9lbT48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2Utcm93XCI+JHtkZWYubmF0aXZlU3BlY2llcyA9PT0gJ3NhcGllbnMnID8gc2FwaWVuc1Rvb2xzSHRtbCArIHNhcGllbnNUcmFpdHNIdG1sIDogbmF0aXZlVG9vbHNIdG1sICsgbmF0aXZlVHJhaXRzSHRtbH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgJHtcbiAgICAgICAgZGVmLm5hdGl2ZVNwZWNpZXMgIT09ICdzYXBpZW5zJ1xuICAgICAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1yb3dcIiBzdHlsZT1cIm9wYWNpdHk6MC45MjtcIj5cbiAgICAgICAgICA8aW1nIHNyYz1cIiR7c2FwaWVuc1NwLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtzYXBpZW5zU3AubmFtZX1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1tZXRhXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1uYW1lXCI+WW91ciBIb21vIHNhcGllbnMgKCR7clN0YXRlLnNhcGllbnNQcmVzZW50ID8gJ1ByZXNlbnQnIDogJ0NvbXBhcmUnfSk8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLWdyb3VwLXNpemVcIj5Db29wZXJhdGl2ZSBHcm91cDogJHtzdC5zYXBpZW5zR3JvdXBTaXplfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXJvd1wiPiR7c2FwaWVuc1Rvb2xzSHRtbH0ke3NhcGllbnNUcmFpdHNIdG1sfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuXG4gICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLWFjdGlvbnNcIj4ke2FjdGlvbnNIdG1sfTwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWluc3BlY3RvcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnNlbGVjdFJlZ2lvbihudWxsKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHJhY2UtZnJvbScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmJlZ2luVHJhY2UoaWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1leHBsb3JlLWhlYXJ0aCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLmV4cGxvcmVIZWFydGgoaWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1taWdyYXRlLWludG8nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoaW5jb21pbmdGcm9tKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyYWNlQ29ycmlkb3IoaW5jb21pbmdGcm9tLCBpZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuY291bnRlck1vZGFsKHN0OiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBlbmMgPSBzdC5wZW5kaW5nRW5jb3VudGVyITtcbiAgICBjb25zdCByZWdpb24gPSBSRUdJT05TW2VuYy5yZWdpb25JZF07XG4gICAgY29uc3Qgb3RoZXIgPSBTUEVDSUVTW2VuYy5vdGhlclNwZWNpZXNdO1xuICAgIGNvbnN0IHNhcCA9IFNQRUNJRVMuc2FwaWVucztcblxuICAgIHRoaXMuZWxNb2RhbFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbE1vZGFsUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+Q3Jvc3MtU3BlY2llcyBFbmNvdW50ZXIgXHUwMEI3ICR7cmVnaW9uLm5hbWV9IFx1MDBCNyAke2VuYy5zY2FyY2l0eUxldmVsfTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5NZWV0aW5nICR7b3RoZXIubmFtZX08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDEycHg7IGZvbnQtc2l6ZToxNC41cHg7IGNvbG9yOnZhcigtLXBhcmNobWVudC1kaW0pOyBsaW5lLWhlaWdodDoxLjQ1O1wiPlxuICAgICAgICAgIENsaW1hdGUgcHJlc3N1cmVzIGhhdmUgYnJvdWdodCB5b3VyIG1pZ3JhdGluZyA8ZW0+SG9tbyBzYXBpZW5zPC9lbT4gYmFuZCBmYWNlLXRvLWZhY2Ugd2l0aFxuICAgICAgICAgIDxzdHJvbmc+JHtvdGhlci5uYW1lfTwvc3Ryb25nPiBvdmVyIHNjYXJjZSBmb3JhZ2luZyBncm91bmRzLiBDb21wYXJlIHRvb2xraXRzIGFuZCBjaG9vc2UgaG93IHRvIGVuZ2FnZTpcbiAgICAgICAgPC9wPlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb21wYXJlLWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLXJvd1wiIHN0eWxlPVwibWFyZ2luOjA7IGJvcmRlcjpub25lOyBwYWRkaW5nOjA7IGJhY2tncm91bmQ6bm9uZTtcIj5cbiAgICAgICAgICAgICAgPGltZyBzcmM9XCIke3NhcC5zcHJpdGVQYXRofVwiIGFsdD1cIiR7c2FwLm5hbWV9XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLW1ldGFcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1uYW1lXCI+SG9tbyBzYXBpZW5zIChZb3UpPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtZ3JvdXAtc2l6ZVwiPkNvb3BlcmF0aXZlIEdyb3VwOiAke3N0LnNhcGllbnNHcm91cFNpemV9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgJHtzdC50b29scy5tYXAoKHQpID0+IGA8c3BhbiBjbGFzcz1cImNoaXBcIj4ke1RPT0xfSUNPTlNbdF19ICR7VE9PTFNbdF0ubmFtZX08L3NwYW4+YCkuam9pbignJyl9XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGFyZS1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjaWVzLXJvd1wiIHN0eWxlPVwibWFyZ2luOjA7IGJvcmRlcjpub25lOyBwYWRkaW5nOjA7IGJhY2tncm91bmQ6bm9uZTtcIj5cbiAgICAgICAgICAgICAgPGltZyBzcmM9XCIke290aGVyLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtvdGhlci5uYW1lfVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1tZXRhXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWNpZXMtbmFtZVwiPiR7b3RoZXIubmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1ncm91cC1zaXplXCI+R3JvdXAgU2l6ZTogJHtvdGhlci5iYXNlR3JvdXBTaXplfSBcdTAwQjcgPGVtPiR7b3RoZXIuc2NpZW50aWZpY05hbWV9PC9lbT48L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2Utcm93XCI+XG4gICAgICAgICAgICAgICAgICAke290aGVyLnRvb2xzLm1hcCgodCkgPT4gYDxzcGFuIGNsYXNzPVwiY2hpcFwiPiR7VE9PTF9JQ09OU1t0XX0gJHtUT09MU1t0XS5uYW1lfTwvc3Bhbj5gKS5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICAgICR7b3RoZXIudHJhaXRzLm1hcCgodHIpID0+IGA8c3BhbiBjbGFzcz1cImNoaXAgdHJhaXRcIj4ke1RSQUlUX0lDT05TW3RyXX0gJHtUUkFJVFNbdHJdLm5hbWV9PC9zcGFuPmApLmpvaW4oJycpfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWdyaWRcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWNhcmRcIiBkYXRhLWNob2ljZT1cInRyYWRlXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7VE9PTF9JQ09OU1tvdGhlci5zaWduYXR1cmVUb29sXX0gRGlwbG9tYWN5ICZhbXA7IFRvb2wgVHJhZGU8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+TmVnb3RpYXRlIGZpcmUtbWFraW5nIHRlY2huaXF1ZXMgYW5kIHN0b25lLWtuYXBwaW5nIGNyYWZ0IGFjcm9zcyBjYW1wZmlyZXMuPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZWZmZWN0XCI+R2FpbiAke1RPT0xTW290aGVyLnNpZ25hdHVyZVRvb2xdLm5hbWV9IFx1MDBCNyArMTMwIFNjb3JlPC9kaXY+XG4gICAgICAgICAgPC9idXR0b24+XG5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY2hvaWNlLWNhcmRcIiBkYXRhLWNob2ljZT1cImdlbmV0aWNcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtVSV9JQ09OUy5kbmF9IEdlbmV0aWMgRXhjaGFuZ2U8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+SW50ZXJtYXJyaWFnZSB3ZWF2ZXMgcmVzaWxpZW50IGxvY2FsIGdlbmVzIGludG8geW91ciBsaW5lYWdlIGZvciBoYXJzaCBiaW9tZXMuPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZWZmZWN0XCI+R2FpbiAke1RSQUlUU1tvdGhlci5zaWduYXR1cmVUcmFpdF0ubmFtZX0gXHUwMEI3ICsxMCBWaXRhbGl0eSBcdTAwQjcgKzE2MCBTY29yZTwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPlxuXG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1jYXJkXCIgZGF0YS1jaG9pY2U9XCJjdWx0dXJhbFwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke1VJX0lDT05TLnNvbmd9IEN1bHR1cmFsIEV4Y2hhbmdlPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7b3RoZXIuY3VsdHVyYWxMb3JlfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWVmZmVjdFwiPkZvcmdlIEFsbGlhbmNlIFx1MDBCNyArMjUgS2luIFx1MDBCNyArMTQgVml0YWxpdHkgXHUwMEI3ICsxNTAgU2NvcmU8L2Rpdj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5lbE1vZGFsUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY2hvaWNlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjID0gYnRuLmRhdGFzZXQuY2hvaWNlIGFzICd0cmFkZScgfCAnZ2VuZXRpYycgfCAnY3VsdHVyYWwnO1xuICAgICAgICB0aGlzLnNpbS5yZXNvbHZlRW5jb3VudGVyKGMpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhlYXJ0aE1vZGFsKHJlZ2lvbklkOiBSZWdpb25JZCk6IHZvaWQge1xuICAgIGNvbnN0IHJlZ2lvbiA9IFJFR0lPTlNbcmVnaW9uSWRdO1xuICAgIGNvbnN0IGggPSByZWdpb24uaGVhcnRoO1xuXG4gICAgdGhpcy5lbE1vZGFsUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsTW9kYWxSb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWV5ZWJyb3dcIj5VbHRpbWF0ZSBEaXNjb3ZlcnkgTWlsZXN0b25lIFx1MDBCNyAke3JlZ2lvbi5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2guc2l0ZU5hbWV9PC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJoZWFydGgtc2hvd2Nhc2VcIj5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2hlYXJ0aF9yZW1haW5zLnBuZ1wiIGFsdD1cIkFuY2llbnQgSGVhcnRoIFJlbWFpbnNcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4OyBjb2xvcjp2YXIoLS1vY2hyZS1nb2xkKTsgdGV4dC10cmFuc2Zvcm06dXBwZXJjYXNlOyBsZXR0ZXItc3BhY2luZzowLjFlbTsgbWFyZ2luLWJvdHRvbTo0cHg7XCI+XG4gICAgICAgICAgICAgICR7aC5lcmFOb3RlfSBcdTAwQjcgKzI1MCBTY29yZSBcdTAwQjcgKzEyIFZpdGFsaXR5XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjAgMCA4cHg7IGZvbnQtc2l6ZToxNXB4OyBsaW5lLWhlaWdodDoxLjQ1OyBjb2xvcjp2YXIoLS1wYXJjaG1lbnQpO1wiPlxuICAgICAgICAgICAgICAke2guam91cm5hbEVudHJ5fVxuICAgICAgICAgICAgPC9wPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMy41cHg7IGNvbG9yOnZhcigtLXBhcmNobWVudC1kaW0pO1wiPlxuICAgICAgICAgICAgICA8ZGl2PjxzdHJvbmc+Q2hhcnJlZCBCb25lczo8L3N0cm9uZz4gJHtoLmNoYXJyZWRCb25lc308L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdj48c3Ryb25nPkZvcmdvdHRlbiBTZWVkczo8L3N0cm9uZz4gJHtoLnJvYXN0ZWRTZWVkc308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsganVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xvc2UtaGVhcnRoXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5SZWNvcmQgaW4gSm91cm5hbDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWhlYXJ0aCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmNsb3NlSGVhcnRoTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySm91cm5hbE1vZGFsKHN0OiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmVsTW9kYWxSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IGVudHJpZXNIdG1sID1cbiAgICAgIHN0LmpvdXJuYWwubGVuZ3RoID09PSAwXG4gICAgICAgID8gYDxwIHN0eWxlPVwiY29sb3I6dmFyKC0tcGFyY2htZW50LWRpbSk7IGZvbnQtc2l6ZToxNHB4O1wiPk5vIGFuY2llbnQgaGVhcnRocyBleGNhdmF0ZWQgeWV0LiBTZWxlY3QgYSBzZXR0bGVkIHJlZ2lvbiBhbmQgY2xpY2sgPHN0cm9uZz5FeGNhdmF0ZSBIZWFydGggUmVtYWluczwvc3Ryb25nPiB0byB1bmNvdmVyIGNoYXJyZWQgYm9uZXMgYW5kIHNlZWRzIGZyb20gZm9yZ290dGVuIG1lYWxzLjwvcD5gXG4gICAgICAgIDogc3Quam91cm5hbFxuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKGUpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiam91cm5hbC1lbnRyeVwiPlxuICAgICAgICAgICAgPGg0PiR7VUlfSUNPTlMuaGVhcnRofSAke2Uuc2l0ZU5hbWV9IDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDsgY29sb3I6dmFyKC0tcGFyY2htZW50LWRpbSk7IGZvbnQtd2VpZ2h0OjQwMDtcIj4oJHtSRUdJT05TW2UucmVnaW9uSWRdLnNob3J0TmFtZX0gXHUwMEI3ICR7ZS5lcmFMYWJlbH0pPC9zcGFuPjwvaDQ+XG4gICAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbi1ib3R0b206NXB4O1wiPiR7ZS5lbnRyeVRleHR9PC9wPlxuICAgICAgICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4OyBjb2xvcjp2YXIoLS1vY2hyZS1nb2xkKTtcIj5Cb25lczogJHtlLmNoYXJyZWRCb25lc30gXHUwMEI3IFNlZWRzOiAke2Uucm9hc3RlZFNlZWRzfTwvcD5cbiAgICAgICAgICA8L2Rpdj5gLFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5lbE1vZGFsUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+Q2FydG9ncmFwaGVyJ3MgRmllbGQgQXJjaGl2ZTwvZGl2PlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5BdGxhcyBKb3VybmFsICgke3N0LnBsYXllci5oZWFydGhzRm91bmR9IC8gJHtUQVJHRVRfSEVBUlRIU30gSGVhcnRocyk8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xvc2Utam91cm5hbFwiIGNsYXNzPVwiY2xvc2UteFwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiQ2xvc2VcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTJweDtcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1sYWJlbFwiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTo1cHg7XCI+VG9vbGtpdCAmYW1wOyBHZW5ldGljIEFkYXB0YXRpb25zPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXJvd1wiPlxuICAgICAgICAgICAgJHtzdC50b29scy5tYXAoKHQpID0+IGA8c3BhbiBjbGFzcz1cImNoaXBcIj4ke1RPT0xfSUNPTlNbdF19ICR7VE9PTFNbdF0ubmFtZX08L3NwYW4+YCkuam9pbignJyl9XG4gICAgICAgICAgICAke3N0LnRyYWl0cy5tYXAoKHRyKSA9PiBgPHNwYW4gY2xhc3M9XCJjaGlwIHRyYWl0XCI+JHtUUkFJVF9JQ09OU1t0cl19ICR7VFJBSVRTW3RyXS5uYW1lfTwvc3Bhbj5gKS5qb2luKCcnKX1cbiAgICAgICAgICAgICR7c3QuYWxsaWFuY2VzLm1hcCgoc3ApID0+IGA8c3BhbiBjbGFzcz1cImNoaXAgYWxsaWFuY2VcIj4ke1VJX0lDT05TLnNvbmd9IEFsbGllZDogJHtTUEVDSUVTW3NwXS5uYW1lfTwvc3Bhbj5gKS5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtbGFiZWxcIj5FeGNhdmF0ZWQgSGVhcnRoIFJlbWFpbnM8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImpvdXJuYWwtbGlzdFwiPiR7ZW50cmllc0h0bWx9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1qb3VybmFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5qb3VybmFsT3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uc3RhdGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lT3Zlck1vZGFsKHN0OiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmVsTW9kYWxSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxNb2RhbFJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIiBzdHlsZT1cInRleHQtYWxpZ246Y2VudGVyOyBtYXgtd2lkdGg6NTYwcHg7XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1leWVicm93XCI+JHtzdC52aWN0b3J5ID8gJ0V4cGVkaXRpb24gQ29tcGxldGUgXHUwMEI3IDMwLDAwMCBZQScgOiAnRXhwZWRpdGlvbiBFbmRlZCd9PC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJmb250LXNpemU6MzBweDsgbWFyZ2luLWJvdHRvbToxMHB4OyBjb2xvcjoke3N0LnZpY3RvcnkgPyAndmFyKC0tb2NocmUtYnJpZ2h0KScgOiAndmFyKC0tZW1iZXItcmVkKSd9O1wiPlxuICAgICAgICAgICR7c3QudmljdG9yeSA/ICdBdGxhcyBvZiBBbmNpZW50IEtpbiBDb21wbGV0ZWQnIDogJ01pZ3JhdGlvbiBMaW5lIEZhbHRlcmVkJ31cbiAgICAgICAgPC9oMj5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MCAwIDE4cHg7IGZvbnQtc2l6ZToxNS41cHg7IGxpbmUtaGVpZ2h0OjEuNDg7IGNvbG9yOnZhcigtLXBhcmNobWVudC1kaW0pO1wiPlxuICAgICAgICAgICR7c3QuZW5kUmVhc29ufVxuICAgICAgICA8L3A+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhcnNcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MjBweDsgdGV4dC1hbGlnbjpjZW50ZXI7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBpbGxhci1jaGlwXCI+XG4gICAgICAgICAgICA8c3Ryb25nPkZpbmFsIFNjb3JlPC9zdHJvbmc+XG4gICAgICAgICAgICAke3N0LnNjb3JlfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItY2hpcFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5IZWFydGhzIEZvdW5kPC9zdHJvbmc+XG4gICAgICAgICAgICAke3N0LnBsYXllci5oZWFydGhzRm91bmR9IC8gJHtUQVJHRVRfSEVBUlRIU31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGlsbGFyLWNoaXBcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+QWxsaWFuY2VzICZhbXA7IEtpbjwvc3Ryb25nPlxuICAgICAgICAgICAgJHtzdC5hbGxpYW5jZXMubGVuZ3RofSBBbGxpZXMgXHUwMEI3ICR7c3Quc2FwaWVuc0dyb3VwU2l6ZX0gS2luXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVzdGFydFwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+TmV3IEV4cGVkaXRpb248L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2VyYScpO1xuICAgICAgdGhpcy5qb3VybmFsT3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5zaW0ucmVzdGFydCgpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFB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QWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFFBQVE7QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFFBQVE7QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFFBQVE7QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFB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WjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLGtCQUFrQjtBQUN4QixZQUFJLE1BQU07QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLE1BQ0EsYUFBYSxVQUEyQjtBQUN0QyxZQUFJLGFBQWEsUUFBUTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxjQUFjLE1BQWdCLElBQWM7QUFDMUMsZUFBTyxJQUFJLGNBQWMsTUFBTSxFQUFFO0FBQUEsTUFDbkM7QUFBQSxNQUNBLGNBQWMsVUFBb0I7QUFDaEMsZUFBTyxJQUFJLGNBQWMsUUFBUTtBQUFBLE1BQ25DO0FBQUEsTUFDQSxpQkFBaUIsUUFBNkI7QUFDNUMsZUFBTyxJQUFJLGlCQUFpQixNQUFNO0FBQUEsTUFDcEM7QUFBQSxNQUNBLGFBQWE7QUFDWCxlQUFPLElBQUksV0FBVztBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
