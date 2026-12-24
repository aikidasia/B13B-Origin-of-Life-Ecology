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

  // ../tmp/pf-build-phaser-shim-bYuk01/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bYuk01/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "square_cube_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/lab_ambient.mp3",
        tick: "assets/audio/sfx_tick.wav",
        select: "assets/audio/sfx_select.wav",
        whoosh: "assets/audio/sfx_drop_whoosh.wav",
        impact_soft: "assets/audio/sfx_impact_soft.wav",
        impact_heavy: "assets/audio/sfx_impact_heavy.wav",
        bone_creak: "assets/audio/sfx_bone_creak.wav",
        rain_plop: "assets/audio/sfx_rain_plop.wav",
        phase: "assets/audio/sfx_phase.wav",
        discovery: "assets/audio/sfx_discovery.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 650 });
      }
    }
    playSfx(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/physics.ts
  var MIN_SIZE_METERS = 1e-3;
  var MAX_SIZE_METERS = 30;
  var MIN_LOG_SIZE = Math.log10(MIN_SIZE_METERS);
  var MAX_LOG_SIZE = Math.log10(MAX_SIZE_METERS);
  var ORGANISMS = [
    {
      id: "ant",
      name: "Ant",
      spriteKey: "ant",
      naturalSizeMeters: 5e-3,
      // 5 mm
      naturalMassKg: 5e-6,
      // 5 mg
      structuralSafety: 4.5,
      accentHex: "#fb7185",
      accentInt: 16478597,
      originY: 0.96,
      note: "Chitin exoskeleton supports 50x body weight at 5 mm, but crushes instantly at meter scale."
    },
    {
      id: "mouse",
      name: "Mouse",
      spriteKey: "mouse",
      naturalSizeMeters: 0.08,
      // 8 cm
      naturalMassKg: 0.025,
      // 25 g
      structuralSafety: 2.6,
      accentHex: "#a78bfa",
      accentInt: 10980346,
      originY: 0.86,
      note: "High surface-area-to-mass ratio lets mice survive falls from almost any height."
    },
    {
      id: "human",
      name: "Researcher",
      spriteKey: "human",
      naturalSizeMeters: 1.75,
      // 1.75 m
      naturalMassKg: 70,
      // 70 kg
      structuralSafety: 1.45,
      accentHex: "#38bdf8",
      accentInt: 3718648,
      originY: 0.97,
      note: "Balanced middle-scale mammal: strong enough to jump, too heavy to survive terminal falls."
    },
    {
      id: "elephant",
      name: "Elephant",
      spriteKey: "elephant",
      naturalSizeMeters: 6,
      // 6 m length
      naturalMassKg: 5500,
      // 5.5 tons
      structuralSafety: 1.08,
      accentHex: "#fbbf24",
      accentInt: 16498468,
      originY: 0.97,
      note: "Near the upper structural limit for land mammals\u2014pillar legs prevent jumping."
    },
    {
      id: "whale",
      name: "Blue Whale",
      spriteKey: "whale",
      naturalSizeMeters: 25,
      // 25 m
      naturalMassKg: 13e4,
      // 130 tons
      structuralSafety: 0.55,
      // Relies on ocean buoyancy; collapses on land at 25m!
      accentHex: "#2dd4bf",
      accentInt: 3003583,
      originY: 0.92,
      note: "Only ocean buoyancy supports 130 tons. Shrink it to mouse size and it freezes rapidly!"
    }
  ];
  var ORGANISM_MAP = ORGANISMS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {}
  );
  var DISCOVERIES = [
    {
      id: "featherweight_fall",
      title: "Featherweight Fall",
      hint: "Run a Drop Test while scaled below 1 cm to float down safely.",
      points: 100
    },
    {
      id: "bus_sized_ant",
      title: "Bus-Sized Ant Collapse",
      hint: "Scale the Ant past 5 m until bone-crush load shatters its exoskeleton.",
      points: 100
    },
    {
      id: "mouse_sized_whale",
      title: "Hypothermic Mini-Whale",
      hint: "Shrink the Blue Whale below 10 cm and watch heat loss plummet.",
      points: 100
    },
    {
      id: "surface_tension_trap",
      title: "Surface-Tension Water Trap",
      hint: "Toggle Rainstorm below 1 cm so a towering water droplet traps the organism.",
      points: 100
    },
    {
      id: "quantum_tunneling",
      title: "Microscopic Phase-Through",
      hint: "Scale to <= 2.5 mm with the Matter Barrier active and phase straight through it.",
      points: 100
    },
    {
      id: "colossal_impact",
      title: "Colossal Terminal Impact",
      hint: "Drop any organism scaled above 15 m to unleash a supersonic shockwave.",
      points: 100
    }
  ];
  function clampSizeMeters(meters) {
    return Math.min(MAX_SIZE_METERS, Math.max(MIN_SIZE_METERS, meters));
  }
  function computePhysics(organism, rawSizeMeters) {
    const sizeMeters = clampSizeMeters(rawSizeMeters);
    const logSize = Math.log10(sizeMeters);
    const L = sizeMeters / organism.naturalSizeMeters;
    const L2 = L * L;
    const L3 = L * L * L;
    const massKg = organism.naturalMassKg * L3;
    const terminalVelocityMs = 38 * Math.sqrt(sizeMeters);
    const terminalVelocityRatio = Math.min(1, terminalVelocityMs / 180);
    const boneLoadRatio = L / organism.structuralSafety;
    let boneState = "solid";
    if (boneLoadRatio >= 1) {
      boneState = "collapse";
    } else if (boneLoadRatio >= 0.72) {
      boneState = "strain";
    }
    const logL = Math.log10(Math.max(1e-6, L));
    const thermalBalance = Math.max(-1, Math.min(1, logL * 0.58));
    let thermalState = "optimal";
    if (thermalBalance <= -0.45) {
      thermalState = "hypothermia";
    } else if (thermalBalance >= 0.45) {
      thermalState = "overheat";
    }
    const surfaceTensionHazard = sizeMeters < 0.01;
    const quantumPhaseActive = sizeMeters <= 25e-4;
    return {
      organismId: organism.id,
      sizeMeters,
      logSize,
      L,
      L2,
      L3,
      massKg,
      terminalVelocityMs,
      terminalVelocityRatio,
      boneLoadRatio,
      boneState,
      thermalBalance,
      thermalState,
      surfaceTensionHazard,
      quantumPhaseActive
    };
  }
  function formatSize(meters) {
    if (meters < 0.01) {
      return `${(meters * 1e3).toFixed(1)} mm`;
    }
    if (meters < 1) {
      return `${(meters * 100).toFixed(1)} cm`;
    }
    return `${meters.toFixed(2)} m`;
  }
  function formatMultiplier(val) {
    if (val >= 1e9) return `${(val / 1e9).toFixed(1)}B\xD7`;
    if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M\xD7`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(1)}k\xD7`;
    if (val >= 10) return `${val.toFixed(0)}\xD7`;
    if (val >= 0.1) return `${val.toFixed(2)}\xD7`;
    if (val >= 1e-3) return `${val.toFixed(3)}\xD7`;
    return `${val.toExponential(1)}\xD7`;
  }
  function formatMass(kg) {
    if (kg >= 1e6) return `${(kg / 1e6).toFixed(2)} kt`;
    if (kg >= 1e3) return `${(kg / 1e3).toFixed(1)} t`;
    if (kg >= 1) return `${kg.toFixed(1)} kg`;
    if (kg >= 1e-3) return `${(kg * 1e3).toFixed(1)} g`;
    if (kg >= 1e-6) return `${(kg * 1e6).toFixed(1)} mg`;
    return `${(kg * 1e9).toFixed(1)} \xB5g`;
  }

  // src/hud.ts
  var LabHud = class {
    callbacks;
    titleOverlay;
    hudLayer;
    btnStart;
    btnDiscoveries;
    btnMute;
    btnReset;
    btnDrop;
    btnRain;
    btnBarrier;
    btnBaseline;
    btnCloseModal;
    modalEl;
    discListEl;
    discCountEl;
    organismBarEl;
    scaleSlider;
    baselineMarker;
    rulerTicksEl;
    toastBanner;
    toastKicker;
    toastText;
    teleOrganism;
    teleMass;
    valL;
    valL2;
    valL3;
    valVt;
    barVt;
    valBone;
    barBone;
    valThermal;
    needleThermal;
    statusTags;
    valSize;
    orgButtons = /* @__PURE__ */ new Map();
    toastTimer = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudLayer = document.getElementById("hud-layer");
      this.btnStart = document.getElementById("btn-start");
      this.btnDiscoveries = document.getElementById("btn-discoveries");
      this.btnMute = document.getElementById("btn-mute");
      this.btnReset = document.getElementById("btn-reset");
      this.btnDrop = document.getElementById("btn-drop");
      this.btnRain = document.getElementById("btn-rain");
      this.btnBarrier = document.getElementById("btn-barrier");
      this.btnBaseline = document.getElementById("btn-baseline");
      this.btnCloseModal = document.getElementById("btn-close-modal");
      this.modalEl = document.getElementById("discoveries-modal");
      this.discListEl = document.getElementById("disc-list");
      this.discCountEl = document.getElementById("disc-count");
      this.organismBarEl = document.getElementById("organism-bar");
      this.scaleSlider = document.getElementById("scale-slider");
      this.baselineMarker = document.getElementById("baseline-marker");
      this.rulerTicksEl = document.getElementById("ruler-ticks");
      this.toastBanner = document.getElementById("toast-banner");
      this.toastKicker = document.getElementById("toast-kicker");
      this.toastText = document.getElementById("toast-text");
      this.teleOrganism = document.getElementById("tele-organism");
      this.teleMass = document.getElementById("tele-mass");
      this.valL = document.getElementById("val-l");
      this.valL2 = document.getElementById("val-l2");
      this.valL3 = document.getElementById("val-l3");
      this.valVt = document.getElementById("val-vt");
      this.barVt = document.getElementById("bar-vt");
      this.valBone = document.getElementById("val-bone");
      this.barBone = document.getElementById("bar-bone");
      this.valThermal = document.getElementById("val-thermal");
      this.needleThermal = document.getElementById("needle-thermal");
      this.statusTags = document.getElementById("status-tags");
      this.valSize = document.getElementById("val-size");
      this.buildOrganismButtons();
      this.buildRulerTicks();
      this.bindEvents();
    }
    buildOrganismButtons() {
      this.organismBarEl.innerHTML = "";
      for (const org of ORGANISMS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "org-btn";
        btn.dataset.org = org.id;
        btn.innerHTML = `<span class="org-dot" style="background:${org.accentHex}"></span><span>${org.name}</span><span class="org-base">${formatSize(org.naturalSizeMeters)}</span>`;
        btn.addEventListener("click", () => this.callbacks.onSelectOrganism(org.id));
        this.organismBarEl.appendChild(btn);
        this.orgButtons.set(org.id, btn);
      }
    }
    buildRulerTicks() {
      const ticks = [
        { label: "1 mm", meters: 1e-3 },
        { label: "1 cm", meters: 0.01 },
        { label: "10 cm", meters: 0.1 },
        { label: "1 m", meters: 1 },
        { label: "10 m", meters: 10 },
        { label: "30 m", meters: 30 }
      ];
      this.rulerTicksEl.innerHTML = "";
      for (const t of ticks) {
        const pct = (Math.log10(t.meters) - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE) * 100;
        const el = document.createElement("span");
        el.className = "ruler-tick";
        el.style.left = `${pct.toFixed(2)}%`;
        el.textContent = t.label;
        this.rulerTicksEl.appendChild(el);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onStart();
        }
      });
      this.scaleSlider.addEventListener("input", () => {
        this.callbacks.onScaleLogChange(parseFloat(this.scaleSlider.value));
      });
      this.btnDrop.addEventListener("click", () => this.callbacks.onDropTest());
      this.btnRain.addEventListener("click", () => this.callbacks.onToggleRain());
      this.btnBarrier.addEventListener("click", () => this.callbacks.onToggleBarrier());
      this.btnBaseline.addEventListener("click", () => this.callbacks.onSnapBaseline());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnReset.addEventListener("click", () => this.callbacks.onReset());
      this.btnDiscoveries.addEventListener("click", () => {
        this.modalEl.classList.add("open");
      });
      this.btnCloseModal.addEventListener("click", () => {
        this.modalEl.classList.remove("open");
      });
      this.modalEl.addEventListener("click", (e) => {
        if (e.target === this.modalEl) {
          this.modalEl.classList.remove("open");
        }
      });
    }
    setTitleVisible(visible) {
      this.titleOverlay.classList.toggle("hidden", !visible);
      this.hudLayer.classList.toggle("visible", !visible);
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }
    update(snapshot, opts) {
      const org = ORGANISM_MAP[snapshot.organismId];
      for (const [id, btn] of this.orgButtons) {
        btn.classList.toggle("active", id === snapshot.organismId);
      }
      this.scaleSlider.value = snapshot.logSize.toFixed(4);
      const basePct = (Math.log10(org.naturalSizeMeters) - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE) * 100;
      this.baselineMarker.style.left = `${basePct.toFixed(2)}%`;
      this.valSize.textContent = formatSize(snapshot.sizeMeters);
      this.teleOrganism.textContent = org.name;
      this.teleOrganism.style.color = org.accentHex;
      this.teleMass.textContent = formatMass(snapshot.massKg);
      this.valL.textContent = formatMultiplier(snapshot.L);
      this.valL2.textContent = formatMultiplier(snapshot.L2);
      this.valL3.textContent = formatMultiplier(snapshot.L3);
      this.valVt.textContent = `${snapshot.terminalVelocityMs.toFixed(1)} m/s`;
      this.barVt.style.width = `${Math.max(4, Math.min(100, snapshot.terminalVelocityRatio * 100)).toFixed(1)}%`;
      this.barVt.style.backgroundColor = snapshot.terminalVelocityMs < 12 ? "#2dd4bf" : snapshot.terminalVelocityMs < 45 ? "#fbbf24" : "#fb7185";
      const bonePct = Math.round(snapshot.boneLoadRatio * 100);
      this.valBone.textContent = bonePct > 999 ? `${(bonePct / 100).toFixed(0)}\xD7 LIMIT` : `${bonePct}%`;
      this.barBone.style.width = `${Math.max(4, Math.min(100, snapshot.boneLoadRatio * 75)).toFixed(1)}%`;
      this.barBone.style.backgroundColor = snapshot.boneState === "collapse" ? "#fb7185" : snapshot.boneState === "strain" ? "#fbbf24" : "#2dd4bf";
      const thermalPct = 50 + snapshot.thermalBalance * 46;
      this.needleThermal.style.left = `${thermalPct.toFixed(1)}%`;
      this.valThermal.textContent = snapshot.thermalState === "hypothermia" ? "Hypothermia" : snapshot.thermalState === "overheat" ? "Overheating" : "Optimal";
      this.valThermal.style.color = snapshot.thermalState === "hypothermia" ? "#38bdf8" : snapshot.thermalState === "overheat" ? "#fb7185" : "#2dd4bf";
      const pills = [];
      if (snapshot.boneState === "collapse") {
        pills.push('<span class="status-pill danger">Bone Collapse</span>');
      } else if (snapshot.boneState === "strain") {
        pills.push('<span class="status-pill warn">Structural Strain</span>');
      }
      if (snapshot.thermalState === "hypothermia") {
        pills.push('<span class="status-pill cold">Rapid Heat Loss</span>');
      } else if (snapshot.thermalState === "overheat") {
        pills.push('<span class="status-pill danger">Thermal Overload</span>');
      }
      if (opts.trappedInWater) {
        pills.push('<span class="status-pill cold">Water Trap!</span>');
      } else if (snapshot.surfaceTensionHazard) {
        pills.push('<span class="status-pill cold">Surface Tension Risk</span>');
      }
      if (snapshot.quantumPhaseActive) {
        pills.push('<span class="status-pill quantum">Quantum Phase Limit</span>');
      }
      if (pills.length === 0) {
        pills.push('<span class="status-pill">Stable Biophysics</span>');
      }
      this.statusTags.innerHTML = pills.join("");
      this.btnRain.classList.toggle("toggled", opts.rainActive);
      this.btnRain.textContent = opts.rainActive ? "Rainstorm: ON" : "Rainstorm";
      this.btnBarrier.classList.toggle("toggled-violet", opts.barrierActive);
      this.btnBarrier.textContent = opts.barrierActive ? "Barrier: ON" : "Barrier";
      this.discCountEl.textContent = `${opts.discoveries.length}/${DISCOVERIES.length}`;
      this.renderDiscoveriesList(opts.discoveries);
    }
    renderDiscoveriesList(unlocked) {
      const unlockedSet = new Set(unlocked);
      this.discListEl.innerHTML = DISCOVERIES.map((d) => {
        const done = unlockedSet.has(d.id);
        return `
        <div class="disc-item ${done ? "done" : ""}">
          <div>
            <div class="disc-name">${d.title}</div>
            <div class="disc-hint">${d.hint}</div>
          </div>
          <div class="disc-status">${done ? "UNLOCKED" : `+${d.points}`}</div>
        </div>
      `;
      }).join("");
    }
    showToast(kicker, text) {
      this.toastKicker.textContent = kicker;
      this.toastText.textContent = text;
      this.toastBanner.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
        this.toastTimer = null;
      }, 3200);
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    // Core simulation state
    screen = "title";
    organismId = "human";
    sizeMeters = 1.75;
    rainActive = false;
    barrierActive = false;
    trappedInWater = false;
    dropping = false;
    score = 0;
    discoveries = [];
    physicsSnapshot = computePhysics(ORGANISM_MAP.human, 1.75);
    // Chamber layout metrics
    viewW = 1280;
    viewH = 720;
    chamberLeft = 90;
    chamberRight = 940;
    chamberTop = 90;
    floorY = 540;
    barrierX = 720;
    // Organism motion state
    orgX = 480;
    orgY = 540;
    orgVx = 0;
    orgVy = 0;
    orgBaseDisplayH = 190;
    dropSpeedMs = 0;
    dropStartY = 140;
    squashY = 1;
    squashVel = 0;
    simTime = 0;
    lastTickLog = 0;
    boneCreakCooldown = 0;
    phaseCooldown = 0;
    phaseFlash = 0;
    waterTrapRadius = 0;
    waterTrapPulse = 0;
    isDraggingOrg = false;
    autoTestBarrierDir = 0;
    // Phaser display objects
    bgImage;
    gridGfx;
    rulerGfx;
    fxBackGfx;
    organismSprite;
    phaseEcho1;
    phaseEcho2;
    fxFrontGfx;
    rulerLabels = [];
    caliperText;
    refLabelText;
    dropSpeedText;
    barrierLabelText;
    // Dynamic pools
    raindrops = [];
    particles = [];
    shockwaves = [];
    callouts = [];
    rainSpawnAcc = 0;
    // Keyboard
    keySpace;
    keyR;
    keyB;
    keyLeft;
    keyRight;
    keyA;
    keyD;
    constructor() {
      super("LabScene");
    }
    configure(audio, callbacks, initialDiscoveries) {
      this.audio = audio;
      this.callbacks = callbacks;
      this.discoveries = [...initialDiscoveries];
      this.score = this.discoveries.length * 100;
    }
    preload() {
      this.load.image("lab_chamber", "assets/backgrounds/lab_chamber.png");
      this.load.image("ant", "assets/sprites/ant.png");
      this.load.image("mouse", "assets/sprites/mouse.png");
      this.load.image("human", "assets/sprites/human.png");
      this.load.image("elephant", "assets/sprites/elephant.png");
      this.load.image("whale", "assets/sprites/whale.png");
    }
    create() {
      this.raindrops = [];
      this.particles = [];
      this.shockwaves = [];
      this.callouts = [];
      this.dropping = false;
      this.trappedInWater = false;
      this.isDraggingOrg = false;
      this.autoTestBarrierDir = 0;
      this.squashY = 1;
      this.squashVel = 0;
      this.bgImage = this.add.image(0, 0, "lab_chamber").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(1);
      this.rulerGfx = this.add.graphics().setDepth(2);
      this.fxBackGfx = this.add.graphics().setDepth(3);
      this.phaseEcho1 = this.add.image(0, 0, "human").setDepth(4).setAlpha(0);
      this.phaseEcho2 = this.add.image(0, 0, "human").setDepth(4).setAlpha(0);
      this.organismSprite = this.add.image(0, 0, "human").setDepth(5);
      this.fxFrontGfx = this.add.graphics().setDepth(6);
      this.rulerLabels = [];
      for (let i = 0; i < 5; i++) {
        const t = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#7dd3fc"
        }).setDepth(7).setOrigin(0, 0.5);
        this.rulerLabels.push(t);
      }
      this.caliperText = this.add.text(0, 0, "1.75 m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#2dd4bf",
        backgroundColor: "rgba(11,18,36,0.82)",
        padding: { x: 6, y: 3 }
      }).setDepth(8).setOrigin(0.5, 1);
      this.refLabelText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#94a3b8"
      }).setDepth(7).setOrigin(0.5, 1);
      this.dropSpeedText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fbbf24",
        backgroundColor: "rgba(11,18,36,0.85)",
        padding: { x: 6, y: 3 }
      }).setDepth(9).setOrigin(0, 0.5).setVisible(false);
      this.barrierLabelText = this.add.text(0, 0, "MATTER BARRIER", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#c4b5fd",
        backgroundColor: "rgba(11,18,36,0.82)",
        padding: { x: 5, y: 2 }
      }).setDepth(8).setOrigin(0.5, 1).setVisible(false);
      if (this.input.keyboard) {
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyR = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keyB = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.B);
        this.keyLeft = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT);
        this.keyRight = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        this.audio?.unlockAndStartBgm();
        if (pointer.x >= this.chamberLeft && pointer.x <= this.chamberRight && pointer.y <= this.floorY + 30) {
          this.isDraggingOrg = true;
          this.autoTestBarrierDir = 0;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.isDraggingOrg && pointer.isDown && this.screen === "playing") {
          const targetX = import_phaser.default.Math.Clamp(pointer.x, this.chamberLeft + 45, this.chamberRight - 45);
          this.orgVx = (targetX - this.orgX) * 12;
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingOrg = false;
      });
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.applyOrganismTexture();
      this.recomputePhysics(false);
      this.orgX = (this.chamberLeft + this.chamberRight) * 0.48;
      this.orgY = this.floorY;
    }
    handleResize(gameSize) {
      this.viewW = Math.max(320, gameSize.width);
      this.viewH = Math.max(240, gameSize.height);
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const rightReserve = this.viewW < 900 ? 236 : 292;
      const bottomReserve = this.viewH < 460 ? 128 : 158;
      const topReserve = this.viewH < 460 ? 58 : 74;
      this.chamberLeft = Math.max(66, this.viewW * 0.065);
      this.chamberRight = Math.max(this.chamberLeft + 200, this.viewW - rightReserve);
      this.chamberTop = topReserve;
      this.floorY = Math.max(this.chamberTop + 140, this.viewH - bottomReserve);
      this.barrierX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.68;
      const chamberH = this.floorY - this.chamberTop;
      this.orgBaseDisplayH = import_phaser.default.Math.Clamp(chamberH * 0.44, 110, 225);
      this.orgX = import_phaser.default.Math.Clamp(this.orgX, this.chamberLeft + 55, this.chamberRight - 55);
      if (!this.dropping && !this.trappedInWater) {
        this.orgY = this.floorY;
      }
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("select", { volume: 0.65 });
      this.emitState();
    }
    selectOrganism(id) {
      if (!ORGANISM_MAP[id]) return;
      this.organismId = id;
      const spec = ORGANISM_MAP[id];
      this.sizeMeters = spec.naturalSizeMeters;
      this.trappedInWater = false;
      this.dropping = false;
      this.orgVy = 0;
      this.orgVx = 0;
      this.orgY = this.floorY;
      this.orgX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.42;
      this.squashY = 0.88;
      this.squashVel = 2.4;
      this.applyOrganismTexture();
      this.recomputePhysics(true);
      this.audio?.playSfx("select", { volume: 0.7 });
      this.spawnCallout(`${spec.name.toUpperCase()} LOADED`, spec.accentHex);
    }
    setScaleLog(logVal) {
      const clampedLog = import_phaser.default.Math.Clamp(logVal, MIN_LOG_SIZE, MAX_LOG_SIZE);
      this.setScaleMeters(Math.pow(10, clampedLog));
    }
    setScaleMeters(meters) {
      const clamped = clampSizeMeters(meters);
      this.sizeMeters = clamped;
      const logVal = Math.log10(clamped);
      if (Math.abs(logVal - this.lastTickLog) >= 0.085) {
        this.lastTickLog = logVal;
        const rate = 0.75 + (logVal - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE) * 0.65;
        this.audio?.playSfx("tick", { volume: 0.35, rate, minGapMs: 42 });
      }
      if (this.trappedInWater && clamped >= 0.012) {
        this.trappedInWater = false;
        this.audio?.playSfx("rain_plop", { volume: 0.7, rate: 0.75 });
        this.spawnShockwave(this.orgX, this.orgY - 50, 110, 3718648);
        this.spawnCallout("BROKE SURFACE TENSION!", "#38bdf8");
      }
      this.recomputePhysics(true);
    }
    snapToBaseline() {
      const spec = ORGANISM_MAP[this.organismId];
      this.setScaleMeters(spec.naturalSizeMeters);
      this.audio?.playSfx("select", { volume: 0.55, rate: 1.15 });
      this.spawnCallout(`BASELINE: ${formatSize(spec.naturalSizeMeters)}`, "#2dd4bf");
    }
    triggerDrop() {
      if (this.screen !== "playing") return;
      this.trappedInWater = false;
      this.dropping = true;
      this.dropStartY = this.chamberTop + 48;
      this.orgY = this.dropStartY;
      this.orgVy = 0;
      this.dropSpeedMs = 0;
      this.audio?.playSfx("whoosh", { volume: 0.65 });
      this.emitState();
    }
    toggleRain(force) {
      this.rainActive = typeof force === "boolean" ? force : !this.rainActive;
      if (!this.rainActive) {
        this.trappedInWater = false;
        this.raindrops = [];
      } else {
        this.audio?.playSfx("rain_plop", { volume: 0.55 });
      }
      this.emitState();
    }
    toggleBarrier(force) {
      this.barrierActive = typeof force === "boolean" ? force : !this.barrierActive;
      if (this.barrierActive) {
        if (this.orgX > this.barrierX - 60) {
          this.orgX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.32;
        }
        this.autoTestBarrierDir = 1;
        this.audio?.playSfx("select", { volume: 0.55, rate: 1.25 });
      } else {
        this.autoTestBarrierDir = 0;
      }
      this.emitState();
    }
    resetLab() {
      this.discoveries = [];
      this.score = 0;
      this.rainActive = false;
      this.barrierActive = false;
      this.trappedInWater = false;
      this.dropping = false;
      this.raindrops = [];
      this.selectOrganism("human");
      this.spawnCallout("LAB RESET", "#38bdf8");
    }
    applyOrganismTexture() {
      const spec = ORGANISM_MAP[this.organismId];
      if (!this.organismSprite) return;
      this.organismSprite.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
      this.phaseEcho1.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
      this.phaseEcho2.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
    }
    recomputePhysics(checkDiscoveries) {
      const spec = ORGANISM_MAP[this.organismId];
      this.physicsSnapshot = computePhysics(spec, this.sizeMeters);
      if (checkDiscoveries && this.screen === "playing") {
        if (this.organismId === "ant" && this.sizeMeters >= 5 && this.physicsSnapshot.boneState === "collapse") {
          this.unlockDiscovery("bus_sized_ant");
        }
        if (this.organismId === "whale" && this.sizeMeters <= 0.1 && this.physicsSnapshot.thermalState === "hypothermia") {
          this.unlockDiscovery("mouse_sized_whale");
        }
      }
      this.emitState();
    }
    unlockDiscovery(id) {
      if (this.discoveries.includes(id)) return;
      const spec = DISCOVERIES.find((d) => d.id === id);
      if (!spec) return;
      this.discoveries.push(id);
      this.score += spec.points;
      this.audio?.playSfx("discovery", { volume: 0.85 });
      this.callbacks?.onDiscoveryUnlocked(id, spec.title, spec.points);
      this.emitState();
    }
    emitState() {
      this.callbacks?.onStateChange(this.physicsSnapshot, {
        rainActive: this.rainActive,
        barrierActive: this.barrierActive,
        trappedInWater: this.trappedInWater,
        discoveries: [...this.discoveries],
        score: this.score
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.boneCreakCooldown = Math.max(0, this.boneCreakCooldown - dt);
      this.phaseCooldown = Math.max(0, this.phaseCooldown - dt);
      this.phaseFlash = Math.max(0, this.phaseFlash - dt * 2.2);
      if (this.screen === "playing") {
        if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
          this.triggerDrop();
        }
        if (this.keyR && import_phaser.default.Input.Keyboard.JustDown(this.keyR)) {
          this.toggleRain();
        }
        if (this.keyB && import_phaser.default.Input.Keyboard.JustDown(this.keyB)) {
          this.toggleBarrier();
        }
        const moveLeft = (this.keyLeft?.isDown ?? false) || (this.keyA?.isDown ?? false);
        const moveRight = (this.keyRight?.isDown ?? false) || (this.keyD?.isDown ?? false);
        if (moveLeft) {
          this.orgVx = -240;
          this.autoTestBarrierDir = 0;
        } else if (moveRight) {
          this.orgVx = 240;
          this.autoTestBarrierDir = 0;
        } else if (this.autoTestBarrierDir !== 0) {
          this.orgVx = this.autoTestBarrierDir * 195;
        } else if (!this.isDraggingOrg) {
          this.orgVx *= Math.pow(1e-3, dt);
        }
      }
      const prevX = this.orgX;
      this.orgX += this.orgVx * dt;
      const minX = this.chamberLeft + 52;
      const maxX = this.chamberRight - 52;
      if (this.orgX < minX) {
        this.orgX = minX;
        this.orgVx = Math.max(0, this.orgVx);
        if (this.autoTestBarrierDir < 0) this.autoTestBarrierDir = 0;
      } else if (this.orgX > maxX) {
        this.orgX = maxX;
        this.orgVx = Math.min(0, this.orgVx);
        if (this.autoTestBarrierDir > 0) this.autoTestBarrierDir = 0;
      }
      if (this.barrierActive) {
        const crossedRight = prevX < this.barrierX && this.orgX >= this.barrierX - 28;
        const crossedLeft = prevX > this.barrierX && this.orgX <= this.barrierX + 28;
        if (crossedRight || crossedLeft) {
          if (this.physicsSnapshot.quantumPhaseActive) {
            if (this.phaseCooldown <= 0) {
              this.phaseCooldown = 0.85;
              this.phaseFlash = 1;
              this.audio?.playSfx("phase", { volume: 0.78 });
              this.spawnShockwave(this.barrierX, this.orgY - 60, 115, 10980346);
              this.spawnParticles(this.barrierX, this.orgY - 60, 14, "phase");
              this.spawnCallout("QUANTUM TUNNELING!", "#c4b5fd");
              this.unlockDiscovery("quantum_tunneling");
            }
            if (this.autoTestBarrierDir > 0 && this.orgX > this.barrierX + 75) {
              this.autoTestBarrierDir = 0;
            }
          } else {
            this.orgX = crossedRight ? this.barrierX - 30 : this.barrierX + 30;
            this.orgVx = crossedRight ? -130 : 130;
            this.autoTestBarrierDir = 0;
            this.squashY = 1.08;
            this.audio?.playSfx("impact_soft", { volume: 0.55, rate: 1.35 });
            this.spawnParticles(this.barrierX, this.orgY - 55, 8, "spark");
            this.spawnCallout("BLOCKED \u2014 SHRINK TO \u2264 2.5 mm", "#38bdf8");
          }
        }
      }
      if (this.dropping) {
        const vt = this.physicsSnapshot.terminalVelocityMs;
        const g = 9.81;
        const accel = g * Math.max(0, 1 - Math.pow(this.dropSpeedMs / Math.max(0.5, vt), 2));
        this.dropSpeedMs = Math.min(vt, this.dropSpeedMs + accel * dt * 2.8);
        const pxPerSec = 90 + Math.pow(this.dropSpeedMs, 0.82) * 28;
        this.orgVy = pxPerSec;
        this.orgY += this.orgVy * dt;
        if (this.orgY >= this.floorY) {
          this.orgY = this.floorY;
          this.dropping = false;
          this.orgVy = 0;
          this.handleDropImpact(this.dropSpeedMs);
        }
      } else if (this.trappedInWater) {
        this.waterTrapPulse += dt * 3.8;
        const targetY = this.floorY - 38 + Math.sin(this.waterTrapPulse) * 12;
        this.orgY = import_phaser.default.Math.Linear(this.orgY, targetY, Math.min(1, dt * 6));
      } else {
        this.orgY = import_phaser.default.Math.Linear(this.orgY, this.floorY, Math.min(1, dt * 12));
      }
      const targetSquash = this.physicsSnapshot.boneState === "collapse" ? 0.66 : this.physicsSnapshot.boneState === "strain" ? 0.88 : 1;
      const springF = (targetSquash - this.squashY) * 110;
      this.squashVel = (this.squashVel + springF * dt) * Math.pow(0.02, dt);
      this.squashY += this.squashVel * dt;
      if (this.screen === "playing" && this.physicsSnapshot.boneState === "collapse" && this.boneCreakCooldown <= 0) {
        this.boneCreakCooldown = 2.6;
        this.audio?.playSfx("bone_creak", { volume: 0.45, jitter: 0.08 });
        this.spawnParticles(this.orgX, this.orgY - 26, 4, "spark");
      }
      if (this.physicsSnapshot.thermalState === "hypothermia" && Math.random() < dt * 11) {
        this.spawnParticles(this.orgX + import_phaser.default.Math.Between(-55, 55), this.orgY - import_phaser.default.Math.Between(20, 120), 1, "frost");
      } else if (this.physicsSnapshot.thermalState === "overheat" && Math.random() < dt * 14) {
        this.spawnParticles(this.orgX + import_phaser.default.Math.Between(-55, 55), this.orgY - import_phaser.default.Math.Between(15, 110), 1, "heat");
      }
      if (this.physicsSnapshot.quantumPhaseActive && Math.random() < dt * 10) {
        this.spawnParticles(this.orgX + import_phaser.default.Math.Between(-45, 45), this.orgY - import_phaser.default.Math.Between(20, 100), 1, "phase");
      }
      this.updateRain(dt);
      this.updateParticles(dt);
      this.updateShockwaves(dt);
      this.updateCallouts(dt);
      this.renderChamberAndOrganism();
    }
    handleDropImpact(impactSpeedMs) {
      const heavy = impactSpeedMs >= 42;
      const tinySafe = this.sizeMeters < 0.01;
      if (tinySafe) {
        this.squashY = 0.86;
        this.squashVel = 1.6;
        this.audio?.playSfx("impact_soft", { volume: 0.65 });
        this.spawnShockwave(this.orgX, this.floorY, 55, 3003583);
        this.spawnCallout(`SAFE LANDING (${impactSpeedMs.toFixed(1)} m/s)`, "#2dd4bf");
        this.unlockDiscovery("featherweight_fall");
      } else if (heavy) {
        this.squashY = 0.56;
        this.squashVel = 3.2;
        this.audio?.playSfx("impact_heavy", { volume: 0.85 });
        this.cameras.main.shake(260, Math.min(0.018, 5e-3 + impactSpeedMs * 8e-5));
        this.spawnShockwave(this.orgX, this.floorY, 170, 16478597);
        this.spawnParticles(this.orgX, this.floorY - 6, 16, "spark");
        this.spawnCallout(`MASSIVE IMPACT (${impactSpeedMs.toFixed(0)} m/s)!`, "#fb7185");
        if (this.sizeMeters >= 15) {
          this.unlockDiscovery("colossal_impact");
        }
      } else {
        this.squashY = 0.76;
        this.squashVel = 2.4;
        this.audio?.playSfx("impact_soft", { volume: 0.72, rate: 0.8 });
        this.spawnShockwave(this.orgX, this.floorY, 95, 16498468);
        this.spawnCallout(`IMPACT: ${impactSpeedMs.toFixed(1)} m/s`, "#fbbf24");
      }
      this.emitState();
    }
    updateRain(dt) {
      if (this.rainActive) {
        const dropletScalePx = import_phaser.default.Math.Clamp(3e-3 / this.sizeMeters * (this.orgBaseDisplayH * 0.55), 3, 120);
        const spawnRate = dropletScalePx > 28 ? 2.2 : 24;
        this.rainSpawnAcc += dt * spawnRate;
        while (this.rainSpawnAcc >= 1) {
          this.rainSpawnAcc -= 1;
          this.raindrops.push({
            x: import_phaser.default.Math.Between(Math.round(this.chamberLeft + 30), Math.round(this.chamberRight - 30)),
            y: this.chamberTop - dropletScalePx,
            vy: dropletScalePx > 28 ? import_phaser.default.Math.Between(180, 260) : import_phaser.default.Math.Between(520, 760),
            vx: import_phaser.default.Math.Between(-25, 25),
            radiusPx: dropletScalePx * import_phaser.default.Math.FloatBetween(0.82, 1.18),
            wobblePhase: Math.random() * Math.PI * 2
          });
        }
      }
      for (let i = this.raindrops.length - 1; i >= 0; i--) {
        const d = this.raindrops[i];
        d.y += d.vy * dt;
        d.x += d.vx * dt;
        d.wobblePhase += dt * 6;
        const orgCenterY = this.orgY - this.orgBaseDisplayH * 0.35;
        const dist = import_phaser.default.Math.Distance.Between(d.x, d.y, this.orgX, orgCenterY);
        if (this.physicsSnapshot.surfaceTensionHazard && d.radiusPx >= 24 && dist < d.radiusPx + 32) {
          if (!this.trappedInWater) {
            this.trappedInWater = true;
            this.waterTrapRadius = Math.max(72, Math.min(115, d.radiusPx * 1.15));
            this.audio?.playSfx("rain_plop", { volume: 0.85, rate: 0.7 });
            this.spawnShockwave(this.orgX, orgCenterY, 105, 3718648);
            this.spawnCallout("TRAPPED BY SURFACE TENSION!", "#38bdf8");
            this.unlockDiscovery("surface_tension_trap");
            this.emitState();
          }
          this.raindrops.splice(i, 1);
          continue;
        }
        if (d.y >= this.floorY) {
          if (d.radiusPx >= 16) {
            this.spawnParticles(d.x, this.floorY - 4, 4, "splash");
          }
          this.raindrops.splice(i, 1);
        }
      }
    }
    spawnParticles(x, y, count, kind) {
      const colorMap = {
        frost: 8246268,
        heat: 16478597,
        spark: 16498468,
        phase: 12891645,
        splash: 3718648
      };
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x,
          y,
          vx: kind === "frost" ? import_phaser.default.Math.FloatBetween(-22, 22) : kind === "heat" ? import_phaser.default.Math.FloatBetween(-28, 28) : import_phaser.default.Math.FloatBetween(-120, 120),
          vy: kind === "frost" ? import_phaser.default.Math.FloatBetween(18, 48) : kind === "heat" ? import_phaser.default.Math.FloatBetween(-95, -40) : import_phaser.default.Math.FloatBetween(-150, -30),
          size: kind === "heat" ? import_phaser.default.Math.FloatBetween(4, 9) : import_phaser.default.Math.FloatBetween(3, 6),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.45, 0.95),
          color: colorMap[kind],
          kind
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "spark" || p.kind === "splash") {
          p.vy += 320 * dt;
        }
      }
    }
    spawnShockwave(x, y, maxRadius, color) {
      this.shockwaves.push({ x, y, radius: 10, maxRadius, alpha: 0.9, color });
    }
    updateShockwaves(dt) {
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.radius += (s.maxRadius - s.radius) * Math.min(1, dt * 8) + 40 * dt;
        s.alpha -= dt * 2.1;
        if (s.alpha <= 0) {
          this.shockwaves.splice(i, 1);
        }
      }
    }
    spawnCallout(message, colorHex) {
      for (const existing of this.callouts) {
        existing.text.y -= 28;
      }
      const t = this.add.text(this.orgX, Math.max(this.chamberTop + 44, this.orgY - this.orgBaseDisplayH - 22), message, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: colorHex,
        backgroundColor: "rgba(11, 18, 36, 0.85)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.callouts.push({ text: t, vy: -34, life: 0, maxLife: 1.7 });
    }
    updateCallouts(dt) {
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
    }
    renderChamberAndOrganism() {
      const g = this.gridGfx;
      const r = this.rulerGfx;
      const fb = this.fxBackGfx;
      const ff = this.fxFrontGfx;
      g.clear();
      r.clear();
      fb.clear();
      ff.clear();
      const chamberW = this.chamberRight - this.chamberLeft;
      const chamberH = this.floorY - this.chamberTop;
      const logVal = Math.log10(this.sizeMeters);
      const frac = (logVal % 1 + 1) % 1;
      const majorStep = import_phaser.default.Math.Clamp(36 + (1 - frac) * 76, 36, 112);
      g.fillStyle(594212, 0.52);
      g.fillRoundedRect(this.chamberLeft, this.chamberTop, chamberW, chamberH, 12);
      g.lineStyle(1, 3718648, 0.12);
      for (let x = this.chamberLeft; x <= this.chamberRight; x += majorStep) {
        g.lineBetween(x, this.chamberTop, x, this.floorY);
      }
      for (let y = this.floorY; y >= this.chamberTop; y -= majorStep) {
        g.lineBetween(this.chamberLeft, y, this.chamberRight, y);
      }
      g.lineStyle(2, 3718648, 0.42);
      g.strokeRoundedRect(this.chamberLeft, this.chamberTop, chamberW, chamberH, 12);
      g.lineStyle(3, 3003583, 0.9);
      g.lineBetween(this.chamberLeft + 2, this.floorY, this.chamberRight - 2, this.floorY);
      const rulerX = this.chamberLeft - 10;
      r.lineStyle(2, 3718648, 0.75);
      r.lineBetween(rulerX, this.chamberTop + 10, rulerX, this.floorY);
      const orgVisualH = this.orgBaseDisplayH;
      const pxPerMeter = orgVisualH / this.sizeMeters;
      const tickRatios = [0, 0.5, 1, 1.5, 2];
      for (let i = 0; i < this.rulerLabels.length; i++) {
        const ratio = tickRatios[i];
        const ty = this.floorY - ratio * orgVisualH;
        const lbl = this.rulerLabels[i];
        if (ty >= this.chamberTop + 14 && ty <= this.floorY + 2) {
          r.lineStyle(2, 3003583, 0.85);
          r.lineBetween(rulerX - 8, ty, rulerX + 4, ty);
          lbl.setVisible(true);
          lbl.setPosition(10, ty);
          lbl.setText(ratio === 0 ? "0" : formatSize(this.sizeMeters * ratio));
        } else {
          lbl.setVisible(false);
        }
      }
      const refObjects = [
        { name: "3 mm Raindrop", meters: 3e-3 },
        { name: "10 cm Coffee Cup", meters: 0.1 },
        { name: "1.8 m Lab Door", meters: 1.8 },
        { name: "12 m City Bus", meters: 12 }
      ];
      let bestRef = refObjects[0];
      let bestDiff = Infinity;
      for (const ref of refObjects) {
        const diff = Math.abs(Math.log10(ref.meters) - logVal);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestRef = ref;
        }
      }
      const refPxH = import_phaser.default.Math.Clamp(bestRef.meters * pxPerMeter, 14, chamberH - 36);
      const refX = this.chamberLeft + 52;
      fb.lineStyle(1.5, 9741240, 0.45);
      fb.fillStyle(3718648, 0.08);
      fb.fillRoundedRect(refX - 18, this.floorY - refPxH, 36, refPxH, 6);
      fb.strokeRoundedRect(refX - 18, this.floorY - refPxH, 36, refPxH, 6);
      this.refLabelText.setPosition(refX, this.floorY - refPxH - 5);
      this.refLabelText.setText(bestRef.name);
      const spec = ORGANISM_MAP[this.organismId];
      const texH = this.organismSprite.height || 512;
      const baseScale = orgVisualH / texH;
      const breathe = 1 + Math.sin(this.simTime * 3.1) * 0.015;
      let jitterX = 0;
      let jitterY = 0;
      let tilt = 0;
      if (this.physicsSnapshot.boneState === "collapse") {
        jitterX = Math.sin(this.simTime * 48) * 3.2;
        tilt = 0.09 * Math.sin(this.simTime * 11) + 0.06;
      } else if (this.physicsSnapshot.boneState === "strain") {
        jitterX = Math.sin(this.simTime * 32) * 1.4;
      }
      if (this.physicsSnapshot.thermalState === "hypothermia") {
        jitterX += Math.sin(this.simTime * 55) * 2.2;
      }
      const scaleX = baseScale * (2 - this.squashY * 0.95) * (this.physicsSnapshot.boneState === "collapse" ? 1.14 : 1);
      const scaleY = baseScale * this.squashY * breathe;
      this.organismSprite.setPosition(this.orgX + jitterX, this.orgY + jitterY);
      this.organismSprite.setScale(scaleX, scaleY);
      this.organismSprite.setRotation(tilt);
      const orgCenterY = this.orgY - orgVisualH * 0.42;
      if (this.physicsSnapshot.thermalState === "hypothermia") {
        this.organismSprite.setTint(9684477);
        fb.lineStyle(2.5, 3718648, 0.45 + Math.sin(this.simTime * 5) * 0.15);
        fb.strokeCircle(this.orgX, orgCenterY, orgVisualH * 0.52);
      } else if (this.physicsSnapshot.thermalState === "overheat") {
        this.organismSprite.setTint(16622767);
        fb.fillStyle(16478597, 0.13 + Math.sin(this.simTime * 8) * 0.05);
        fb.fillCircle(this.orgX, orgCenterY, orgVisualH * 0.56);
      } else {
        this.organismSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      if (this.physicsSnapshot.quantumPhaseActive) {
        const wave = Math.sin(this.simTime * 9) * 18;
        this.organismSprite.setAlpha(0.82 + Math.sin(this.simTime * 16) * 0.12);
        this.phaseEcho1.setVisible(true).setPosition(this.orgX - 16 - wave * 0.5, this.orgY).setScale(scaleX, scaleY).setTint(10980346).setAlpha(0.32 + this.phaseFlash * 0.35);
        this.phaseEcho2.setVisible(true).setPosition(this.orgX + 16 + wave * 0.5, this.orgY).setScale(scaleX, scaleY).setTint(3718648).setAlpha(0.28 + this.phaseFlash * 0.35);
        fb.lineStyle(2, 10980346, 0.55);
        fb.strokeCircle(this.orgX, orgCenterY, orgVisualH * (0.48 + Math.sin(this.simTime * 6) * 0.05));
      } else {
        this.organismSprite.setAlpha(1);
        this.phaseEcho1.setVisible(false);
        this.phaseEcho2.setVisible(false);
      }
      const caliperTop = this.orgY - orgVisualH * this.squashY;
      const caliperX = this.orgX + orgVisualH * 0.55;
      r.lineStyle(1.5, spec.accentInt, 0.85);
      r.lineBetween(caliperX, caliperTop, caliperX, this.floorY);
      r.lineBetween(caliperX - 8, caliperTop, caliperX + 8, caliperTop);
      r.lineBetween(caliperX - 8, this.floorY, caliperX + 8, this.floorY);
      this.caliperText.setPosition(this.orgX, Math.max(this.chamberTop + 26, caliperTop - 10));
      this.caliperText.setText(formatSize(this.sizeMeters));
      if (this.dropping) {
        this.dropSpeedText.setVisible(true);
        this.dropSpeedText.setPosition(this.orgX + 64, orgCenterY);
        this.dropSpeedText.setText(`\u2193 ${this.dropSpeedMs.toFixed(1)} m/s`);
        ff.lineStyle(2, 3718648, 0.55);
        for (let i = -2; i <= 2; i++) {
          const lx = this.orgX + i * 24;
          const len = 18 + this.physicsSnapshot.terminalVelocityRatio * 48;
          ff.lineBetween(lx, caliperTop - 6, lx, caliperTop - 6 - len);
        }
      } else {
        this.dropSpeedText.setVisible(false);
      }
      if (this.physicsSnapshot.boneState === "collapse") {
        ff.lineStyle(2.5, 16478597, 0.92);
        const bx = this.orgX;
        const by = this.orgY - orgVisualH * 0.22;
        ff.beginPath();
        ff.moveTo(bx - 22, by - 16);
        ff.lineTo(bx - 6, by);
        ff.lineTo(bx - 14, by + 12);
        ff.lineTo(bx + 2, by + 24);
        ff.strokePath();
        ff.beginPath();
        ff.moveTo(bx + 24, by - 12);
        ff.lineTo(bx + 8, by + 4);
        ff.lineTo(bx + 16, by + 16);
        ff.strokePath();
      }
      if (this.barrierActive) {
        const bColor = this.physicsSnapshot.quantumPhaseActive ? 10980346 : 3718648;
        ff.fillStyle(bColor, 0.16 + this.phaseFlash * 0.25);
        ff.fillRect(this.barrierX - 9, this.chamberTop + 14, 18, chamberH - 16);
        ff.lineStyle(2.5, bColor, 0.92);
        ff.lineBetween(this.barrierX, this.chamberTop + 14, this.barrierX, this.floorY);
        this.barrierLabelText.setVisible(true);
        this.barrierLabelText.setPosition(this.barrierX, this.chamberTop + 30);
      } else {
        this.barrierLabelText.setVisible(false);
      }
      for (const d of this.raindrops) {
        if (d.radiusPx < 10) {
          ff.lineStyle(2, 3718648, 0.65);
          ff.lineBetween(d.x, d.y - d.radiusPx * 2.2, d.x, d.y + d.radiusPx);
        } else {
          const rx = d.radiusPx * (1 + Math.sin(d.wobblePhase) * 0.08);
          const ry = d.radiusPx * (1 - Math.sin(d.wobblePhase) * 0.08);
          ff.fillStyle(3718648, 0.34);
          ff.fillEllipse(d.x, d.y, rx * 2, ry * 2);
          ff.lineStyle(2.5, 8246268, 0.85);
          ff.strokeEllipse(d.x, d.y, rx * 2, ry * 2);
          ff.fillStyle(16777215, 0.45);
          ff.fillCircle(d.x - rx * 0.32, d.y - ry * 0.32, Math.max(3, rx * 0.18));
        }
      }
      if (this.trappedInWater) {
        const rx = this.waterTrapRadius * (1 + Math.sin(this.waterTrapPulse * 1.4) * 0.06);
        const ry = this.waterTrapRadius * (1 - Math.sin(this.waterTrapPulse * 1.4) * 0.06);
        ff.fillStyle(959977, 0.38);
        ff.fillEllipse(this.orgX, orgCenterY, rx * 2, ry * 2);
        ff.lineStyle(3, 12248829, 0.9);
        ff.strokeEllipse(this.orgX, orgCenterY, rx * 2, ry * 2);
        ff.fillStyle(16777215, 0.5);
        ff.fillEllipse(this.orgX - rx * 0.34, orgCenterY - ry * 0.34, rx * 0.38, ry * 0.22);
      }
      for (const p of this.particles) {
        const alpha = 1 - p.life / p.maxLife;
        ff.fillStyle(p.color, alpha);
        ff.fillCircle(p.x, p.y, p.size * (0.4 + alpha * 0.6));
      }
      for (const s of this.shockwaves) {
        ff.lineStyle(3, s.color, s.alpha);
        ff.strokeEllipse(s.x, s.y, s.radius * 2, s.radius * 0.52);
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "square_cube_lab_v1";
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const saved = await loadState(SAVE_KEY, {
      discoveries: [],
      bestScore: 0
    });
    const audio = new LabAudio();
    void audio.preload();
    const labScene = new LabScene();
    const hud = new LabHud({
      onStart: () => {
        labScene.startGame();
        hud.setTitleVisible(false);
      },
      onSelectOrganism: (id) => {
        audio.unlockAndStartBgm();
        labScene.selectOrganism(id);
      },
      onScaleLogChange: (logVal) => {
        audio.unlockAndStartBgm();
        labScene.setScaleLog(logVal);
      },
      onDropTest: () => {
        audio.unlockAndStartBgm();
        labScene.triggerDrop();
      },
      onToggleRain: () => {
        audio.unlockAndStartBgm();
        labScene.toggleRain();
      },
      onToggleBarrier: () => {
        audio.unlockAndStartBgm();
        labScene.toggleBarrier();
      },
      onSnapBaseline: () => {
        audio.unlockAndStartBgm();
        labScene.snapToBaseline();
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        hud.setMuted(muted);
      },
      onReset: () => {
        audio.unlockAndStartBgm();
        labScene.resetLab();
        void saveState(SAVE_KEY, { discoveries: [], bestScore: saved.bestScore });
      }
    });
    hud.setMuted(audio.isMuted());
    labScene.configure(
      audio,
      {
        onStateChange: (snapshot, extras) => {
          hud.update(snapshot, extras);
          syncWindowHandle();
        },
        onDiscoveryUnlocked: (_id, title, points) => {
          hud.showToast(`Lab Discovery (+${points})`, title);
          const nextBest = Math.max(saved.bestScore, labScene.score);
          saved.bestScore = nextBest;
          void saveState(SAVE_KEY, {
            discoveries: [...labScene.discoveries],
            bestScore: nextBest
          });
        }
      },
      saved.discoveries
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1224",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    });
    window.addEventListener("keydown", (e) => {
      if (labScene.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        labScene.startGame();
        hud.setTitleVisible(false);
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    function syncWindowHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: labScene.screen,
        score: labScene.score,
        lives: 1,
        organism: labScene.organismId,
        sizeMeters: labScene.sizeMeters,
        rainActive: labScene.rainActive,
        barrierActive: labScene.barrierActive,
        trappedInWater: labScene.trappedInWater,
        dropping: labScene.dropping,
        discoveries: [...labScene.discoveries],
        player: {
          x: labScene.orgX,
          y: labScene.orgY,
          vx: labScene.orgVx,
          vy: labScene.orgVy
        },
        physics: labScene.physicsSnapshot
      };
    }
    window.game = {
      state: {
        screen: labScene.screen,
        score: labScene.score,
        lives: 1,
        organism: labScene.organismId,
        sizeMeters: labScene.sizeMeters,
        rainActive: labScene.rainActive,
        barrierActive: labScene.barrierActive,
        trappedInWater: labScene.trappedInWater,
        dropping: labScene.dropping,
        discoveries: [...labScene.discoveries],
        player: { x: labScene.orgX, y: labScene.orgY, vx: 0, vy: 0 },
        physics: labScene.physicsSnapshot
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
        syncWindowHandle();
      },
      pause() {
        game.scene.pause("LabScene");
      },
      resume() {
        game.scene.resume("LabScene");
      },
      startGame() {
        labScene.startGame();
        hud.setTitleVisible(false);
        syncWindowHandle();
      },
      selectOrganism(id) {
        labScene.selectOrganism(id);
        syncWindowHandle();
      },
      setScaleMeters(meters) {
        labScene.setScaleMeters(meters);
        syncWindowHandle();
      },
      triggerDrop() {
        labScene.triggerDrop();
        syncWindowHandle();
      },
      toggleRain(force) {
        labScene.toggleRain(force);
        syncWindowHandle();
      },
      toggleBarrier(force) {
        labScene.toggleBarrier(force);
        syncWindowHandle();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJZdWswMS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTGFiSHVkIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IERpc2NvdmVyeUlkLCBPcmdhbmlzbUlkLCBTYXZlZExhYkRhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc3F1YXJlX2N1YmVfbGFiX3YxJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZExhYkRhdGE+KFNBVkVfS0VZLCB7XG4gICAgZGlzY292ZXJpZXM6IFtdLFxuICAgIGJlc3RTY29yZTogMCxcbiAgfSk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgbGFiU2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgTGFiSHVkKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBsYWJTY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIGh1ZC5zZXRUaXRsZVZpc2libGUoZmFsc2UpO1xuICAgIH0sXG4gICAgb25TZWxlY3RPcmdhbmlzbTogKGlkOiBPcmdhbmlzbUlkKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgbGFiU2NlbmUuc2VsZWN0T3JnYW5pc20oaWQpO1xuICAgIH0sXG4gICAgb25TY2FsZUxvZ0NoYW5nZTogKGxvZ1ZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgbGFiU2NlbmUuc2V0U2NhbGVMb2cobG9nVmFsKTtcbiAgICB9LFxuICAgIG9uRHJvcFRlc3Q6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBsYWJTY2VuZS50cmlnZ2VyRHJvcCgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVSYWluOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgbGFiU2NlbmUudG9nZ2xlUmFpbigpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVCYXJyaWVyOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgbGFiU2NlbmUudG9nZ2xlQmFycmllcigpO1xuICAgIH0sXG4gICAgb25TbmFwQmFzZWxpbmU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBsYWJTY2VuZS5zbmFwVG9CYXNlbGluZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBodWQuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIH0sXG4gICAgb25SZXNldDogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGxhYlNjZW5lLnJlc2V0TGFiKCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlZExhYkRhdGE+KFNBVkVfS0VZLCB7IGRpc2NvdmVyaWVzOiBbXSwgYmVzdFNjb3JlOiBzYXZlZC5iZXN0U2NvcmUgfSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgaHVkLnNldE11dGVkKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgbGFiU2NlbmUuY29uZmlndXJlKFxuICAgIGF1ZGlvLFxuICAgIHtcbiAgICAgIG9uU3RhdGVDaGFuZ2U6IChzbmFwc2hvdCwgZXh0cmFzKSA9PiB7XG4gICAgICAgIGh1ZC51cGRhdGUoc25hcHNob3QsIGV4dHJhcyk7XG4gICAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBvbkRpc2NvdmVyeVVubG9ja2VkOiAoX2lkOiBEaXNjb3ZlcnlJZCwgdGl0bGU6IHN0cmluZywgcG9pbnRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgaHVkLnNob3dUb2FzdChgTGFiIERpc2NvdmVyeSAoKyR7cG9pbnRzfSlgLCB0aXRsZSk7XG4gICAgICAgIGNvbnN0IG5leHRCZXN0ID0gTWF0aC5tYXgoc2F2ZWQuYmVzdFNjb3JlLCBsYWJTY2VuZS5zY29yZSk7XG4gICAgICAgIHNhdmVkLmJlc3RTY29yZSA9IG5leHRCZXN0O1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlZExhYkRhdGE+KFNBVkVfS0VZLCB7XG4gICAgICAgICAgZGlzY292ZXJpZXM6IFsuLi5sYWJTY2VuZS5kaXNjb3Zlcmllc10sXG4gICAgICAgICAgYmVzdFNjb3JlOiBuZXh0QmVzdCxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2F2ZWQuZGlzY292ZXJpZXMsXG4gICk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTIyNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2xhYlNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gQWxsb3cgRW50ZXIgLyBTcGFjZSB0byBkaXNtaXNzIHRpdGxlIG92ZXJsYXkgY2xlYW5seVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGxhYlNjZW5lLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGxhYlNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgaHVkLnNldFRpdGxlVmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgZnVuY3Rpb24gc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IGxhYlNjZW5lLnNjcmVlbixcbiAgICAgIHNjb3JlOiBsYWJTY2VuZS5zY29yZSxcbiAgICAgIGxpdmVzOiAxLFxuICAgICAgb3JnYW5pc206IGxhYlNjZW5lLm9yZ2FuaXNtSWQsXG4gICAgICBzaXplTWV0ZXJzOiBsYWJTY2VuZS5zaXplTWV0ZXJzLFxuICAgICAgcmFpbkFjdGl2ZTogbGFiU2NlbmUucmFpbkFjdGl2ZSxcbiAgICAgIGJhcnJpZXJBY3RpdmU6IGxhYlNjZW5lLmJhcnJpZXJBY3RpdmUsXG4gICAgICB0cmFwcGVkSW5XYXRlcjogbGFiU2NlbmUudHJhcHBlZEluV2F0ZXIsXG4gICAgICBkcm9wcGluZzogbGFiU2NlbmUuZHJvcHBpbmcsXG4gICAgICBkaXNjb3ZlcmllczogWy4uLmxhYlNjZW5lLmRpc2NvdmVyaWVzXSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBsYWJTY2VuZS5vcmdYLFxuICAgICAgICB5OiBsYWJTY2VuZS5vcmdZLFxuICAgICAgICB2eDogbGFiU2NlbmUub3JnVngsXG4gICAgICAgIHZ5OiBsYWJTY2VuZS5vcmdWeSxcbiAgICAgIH0sXG4gICAgICBwaHlzaWNzOiBsYWJTY2VuZS5waHlzaWNzU25hcHNob3QsXG4gICAgfTtcbiAgfVxuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46IGxhYlNjZW5lLnNjcmVlbixcbiAgICAgIHNjb3JlOiBsYWJTY2VuZS5zY29yZSxcbiAgICAgIGxpdmVzOiAxLFxuICAgICAgb3JnYW5pc206IGxhYlNjZW5lLm9yZ2FuaXNtSWQsXG4gICAgICBzaXplTWV0ZXJzOiBsYWJTY2VuZS5zaXplTWV0ZXJzLFxuICAgICAgcmFpbkFjdGl2ZTogbGFiU2NlbmUucmFpbkFjdGl2ZSxcbiAgICAgIGJhcnJpZXJBY3RpdmU6IGxhYlNjZW5lLmJhcnJpZXJBY3RpdmUsXG4gICAgICB0cmFwcGVkSW5XYXRlcjogbGFiU2NlbmUudHJhcHBlZEluV2F0ZXIsXG4gICAgICBkcm9wcGluZzogbGFiU2NlbmUuZHJvcHBpbmcsXG4gICAgICBkaXNjb3ZlcmllczogWy4uLmxhYlNjZW5lLmRpc2NvdmVyaWVzXSxcbiAgICAgIHBsYXllcjogeyB4OiBsYWJTY2VuZS5vcmdYLCB5OiBsYWJTY2VuZS5vcmdZLCB2eDogMCwgdnk6IDAgfSxcbiAgICAgIHBoeXNpY3M6IGxhYlNjZW5lLnBoeXNpY3NTbmFwc2hvdCxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGxhYlNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnTGFiU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdMYWJTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgbGFiU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgICBodWQuc2V0VGl0bGVWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHNlbGVjdE9yZ2FuaXNtKGlkOiBPcmdhbmlzbUlkKTogdm9pZCB7XG4gICAgICBsYWJTY2VuZS5zZWxlY3RPcmdhbmlzbShpZCk7XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICBzZXRTY2FsZU1ldGVycyhtZXRlcnM6IG51bWJlcik6IHZvaWQge1xuICAgICAgbGFiU2NlbmUuc2V0U2NhbGVNZXRlcnMobWV0ZXJzKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJEcm9wKCk6IHZvaWQge1xuICAgICAgbGFiU2NlbmUudHJpZ2dlckRyb3AoKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHRvZ2dsZVJhaW4oZm9yY2U/OiBib29sZWFuKTogdm9pZCB7XG4gICAgICBsYWJTY2VuZS50b2dnbGVSYWluKGZvcmNlKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHRvZ2dsZUJhcnJpZXIoZm9yY2U/OiBib29sZWFuKTogdm9pZCB7XG4gICAgICBsYWJTY2VuZS50b2dnbGVCYXJyaWVyKGZvcmNlKTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndGljaydcbiAgfCAnc2VsZWN0J1xuICB8ICd3aG9vc2gnXG4gIHwgJ2ltcGFjdF9zb2Z0J1xuICB8ICdpbXBhY3RfaGVhdnknXG4gIHwgJ2JvbmVfY3JlYWsnXG4gIHwgJ3JhaW5fcGxvcCdcbiAgfCAncGhhc2UnXG4gIHwgJ2Rpc2NvdmVyeSc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NxdWFyZV9jdWJlX2xhYl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9sYWJfYW1iaWVudC5tcDMnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgc2VsZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zZWxlY3Qud2F2JyxcbiAgICAgIHdob29zaDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvcF93aG9vc2gud2F2JyxcbiAgICAgIGltcGFjdF9zb2Z0OiAnYXNzZXRzL2F1ZGlvL3NmeF9pbXBhY3Rfc29mdC53YXYnLFxuICAgICAgaW1wYWN0X2hlYXZ5OiAnYXNzZXRzL2F1ZGlvL3NmeF9pbXBhY3RfaGVhdnkud2F2JyxcbiAgICAgIGJvbmVfY3JlYWs6ICdhc3NldHMvYXVkaW8vc2Z4X2JvbmVfY3JlYWsud2F2JyxcbiAgICAgIHJhaW5fcGxvcDogJ2Fzc2V0cy9hdWRpby9zZnhfcmFpbl9wbG9wLndhdicsXG4gICAgICBwaGFzZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGhhc2Uud2F2JyxcbiAgICAgIGRpc2NvdmVyeTogJ2Fzc2V0cy9hdWRpby9zZnhfZGlzY292ZXJ5LndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDY1MCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRGlzY292ZXJ5U3BlYywgT3JnYW5pc21JZCwgT3JnYW5pc21TcGVjLCBQaHlzaWNzU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JTl9TSVpFX01FVEVSUyA9IDAuMDAxOyAvLyAxIG1tXG5leHBvcnQgY29uc3QgTUFYX1NJWkVfTUVURVJTID0gMzAuMDsgIC8vIDMwIG1cbmV4cG9ydCBjb25zdCBNSU5fTE9HX1NJWkUgPSBNYXRoLmxvZzEwKE1JTl9TSVpFX01FVEVSUyk7IC8vIC0zXG5leHBvcnQgY29uc3QgTUFYX0xPR19TSVpFID0gTWF0aC5sb2cxMChNQVhfU0laRV9NRVRFUlMpOyAvLyB+MS40NzcxMjFcblxuZXhwb3J0IGNvbnN0IE9SR0FOSVNNUzogT3JnYW5pc21TcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2FudCcsXG4gICAgbmFtZTogJ0FudCcsXG4gICAgc3ByaXRlS2V5OiAnYW50JyxcbiAgICBuYXR1cmFsU2l6ZU1ldGVyczogMC4wMDUsIC8vIDUgbW1cbiAgICBuYXR1cmFsTWFzc0tnOiAwLjAwMDAwNSwgIC8vIDUgbWdcbiAgICBzdHJ1Y3R1cmFsU2FmZXR5OiA0LjUsXG4gICAgYWNjZW50SGV4OiAnI2ZiNzE4NScsXG4gICAgYWNjZW50SW50OiAweGZiNzE4NSxcbiAgICBvcmlnaW5ZOiAwLjk2LFxuICAgIG5vdGU6ICdDaGl0aW4gZXhvc2tlbGV0b24gc3VwcG9ydHMgNTB4IGJvZHkgd2VpZ2h0IGF0IDUgbW0sIGJ1dCBjcnVzaGVzIGluc3RhbnRseSBhdCBtZXRlciBzY2FsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb3VzZScsXG4gICAgbmFtZTogJ01vdXNlJyxcbiAgICBzcHJpdGVLZXk6ICdtb3VzZScsXG4gICAgbmF0dXJhbFNpemVNZXRlcnM6IDAuMDgsIC8vIDggY21cbiAgICBuYXR1cmFsTWFzc0tnOiAwLjAyNSwgICAgLy8gMjUgZ1xuICAgIHN0cnVjdHVyYWxTYWZldHk6IDIuNixcbiAgICBhY2NlbnRIZXg6ICcjYTc4YmZhJyxcbiAgICBhY2NlbnRJbnQ6IDB4YTc4YmZhLFxuICAgIG9yaWdpblk6IDAuODYsXG4gICAgbm90ZTogJ0hpZ2ggc3VyZmFjZS1hcmVhLXRvLW1hc3MgcmF0aW8gbGV0cyBtaWNlIHN1cnZpdmUgZmFsbHMgZnJvbSBhbG1vc3QgYW55IGhlaWdodC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdodW1hbicsXG4gICAgbmFtZTogJ1Jlc2VhcmNoZXInLFxuICAgIHNwcml0ZUtleTogJ2h1bWFuJyxcbiAgICBuYXR1cmFsU2l6ZU1ldGVyczogMS43NSwgLy8gMS43NSBtXG4gICAgbmF0dXJhbE1hc3NLZzogNzAuMCwgICAgIC8vIDcwIGtnXG4gICAgc3RydWN0dXJhbFNhZmV0eTogMS40NSxcbiAgICBhY2NlbnRIZXg6ICcjMzhiZGY4JyxcbiAgICBhY2NlbnRJbnQ6IDB4MzhiZGY4LFxuICAgIG9yaWdpblk6IDAuOTcsXG4gICAgbm90ZTogJ0JhbGFuY2VkIG1pZGRsZS1zY2FsZSBtYW1tYWw6IHN0cm9uZyBlbm91Z2ggdG8ganVtcCwgdG9vIGhlYXZ5IHRvIHN1cnZpdmUgdGVybWluYWwgZmFsbHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWxlcGhhbnQnLFxuICAgIG5hbWU6ICdFbGVwaGFudCcsXG4gICAgc3ByaXRlS2V5OiAnZWxlcGhhbnQnLFxuICAgIG5hdHVyYWxTaXplTWV0ZXJzOiA2LjAsIC8vIDYgbSBsZW5ndGhcbiAgICBuYXR1cmFsTWFzc0tnOiA1NTAwLjAsICAvLyA1LjUgdG9uc1xuICAgIHN0cnVjdHVyYWxTYWZldHk6IDEuMDgsXG4gICAgYWNjZW50SGV4OiAnI2ZiYmYyNCcsXG4gICAgYWNjZW50SW50OiAweGZiYmYyNCxcbiAgICBvcmlnaW5ZOiAwLjk3LFxuICAgIG5vdGU6ICdOZWFyIHRoZSB1cHBlciBzdHJ1Y3R1cmFsIGxpbWl0IGZvciBsYW5kIG1hbW1hbHNcdTIwMTRwaWxsYXIgbGVncyBwcmV2ZW50IGp1bXBpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2hhbGUnLFxuICAgIG5hbWU6ICdCbHVlIFdoYWxlJyxcbiAgICBzcHJpdGVLZXk6ICd3aGFsZScsXG4gICAgbmF0dXJhbFNpemVNZXRlcnM6IDI1LjAsICAvLyAyNSBtXG4gICAgbmF0dXJhbE1hc3NLZzogMTMwMDAwLjAsICAvLyAxMzAgdG9uc1xuICAgIHN0cnVjdHVyYWxTYWZldHk6IDAuNTUsICAgLy8gUmVsaWVzIG9uIG9jZWFuIGJ1b3lhbmN5OyBjb2xsYXBzZXMgb24gbGFuZCBhdCAyNW0hXG4gICAgYWNjZW50SGV4OiAnIzJkZDRiZicsXG4gICAgYWNjZW50SW50OiAweDJkZDRiZixcbiAgICBvcmlnaW5ZOiAwLjkyLFxuICAgIG5vdGU6ICdPbmx5IG9jZWFuIGJ1b3lhbmN5IHN1cHBvcnRzIDEzMCB0b25zLiBTaHJpbmsgaXQgdG8gbW91c2Ugc2l6ZSBhbmQgaXQgZnJlZXplcyByYXBpZGx5IScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgT1JHQU5JU01fTUFQOiBSZWNvcmQ8T3JnYW5pc21JZCwgT3JnYW5pc21TcGVjPiA9IE9SR0FOSVNNUy5yZWR1Y2UoXG4gIChhY2MsIGl0ZW0pID0+IHtcbiAgICBhY2NbaXRlbS5pZF0gPSBpdGVtO1xuICAgIHJldHVybiBhY2M7XG4gIH0sXG4gIHt9IGFzIFJlY29yZDxPcmdhbmlzbUlkLCBPcmdhbmlzbVNwZWM+LFxuKTtcblxuZXhwb3J0IGNvbnN0IERJU0NPVkVSSUVTOiBEaXNjb3ZlcnlTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2ZlYXRoZXJ3ZWlnaHRfZmFsbCcsXG4gICAgdGl0bGU6ICdGZWF0aGVyd2VpZ2h0IEZhbGwnLFxuICAgIGhpbnQ6ICdSdW4gYSBEcm9wIFRlc3Qgd2hpbGUgc2NhbGVkIGJlbG93IDEgY20gdG8gZmxvYXQgZG93biBzYWZlbHkuJyxcbiAgICBwb2ludHM6IDEwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVzX3NpemVkX2FudCcsXG4gICAgdGl0bGU6ICdCdXMtU2l6ZWQgQW50IENvbGxhcHNlJyxcbiAgICBoaW50OiAnU2NhbGUgdGhlIEFudCBwYXN0IDUgbSB1bnRpbCBib25lLWNydXNoIGxvYWQgc2hhdHRlcnMgaXRzIGV4b3NrZWxldG9uLicsXG4gICAgcG9pbnRzOiAxMDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vdXNlX3NpemVkX3doYWxlJyxcbiAgICB0aXRsZTogJ0h5cG90aGVybWljIE1pbmktV2hhbGUnLFxuICAgIGhpbnQ6ICdTaHJpbmsgdGhlIEJsdWUgV2hhbGUgYmVsb3cgMTAgY20gYW5kIHdhdGNoIGhlYXQgbG9zcyBwbHVtbWV0LicsXG4gICAgcG9pbnRzOiAxMDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N1cmZhY2VfdGVuc2lvbl90cmFwJyxcbiAgICB0aXRsZTogJ1N1cmZhY2UtVGVuc2lvbiBXYXRlciBUcmFwJyxcbiAgICBoaW50OiAnVG9nZ2xlIFJhaW5zdG9ybSBiZWxvdyAxIGNtIHNvIGEgdG93ZXJpbmcgd2F0ZXIgZHJvcGxldCB0cmFwcyB0aGUgb3JnYW5pc20uJyxcbiAgICBwb2ludHM6IDEwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncXVhbnR1bV90dW5uZWxpbmcnLFxuICAgIHRpdGxlOiAnTWljcm9zY29waWMgUGhhc2UtVGhyb3VnaCcsXG4gICAgaGludDogJ1NjYWxlIHRvIDw9IDIuNSBtbSB3aXRoIHRoZSBNYXR0ZXIgQmFycmllciBhY3RpdmUgYW5kIHBoYXNlIHN0cmFpZ2h0IHRocm91Z2ggaXQuJyxcbiAgICBwb2ludHM6IDEwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29sb3NzYWxfaW1wYWN0JyxcbiAgICB0aXRsZTogJ0NvbG9zc2FsIFRlcm1pbmFsIEltcGFjdCcsXG4gICAgaGludDogJ0Ryb3AgYW55IG9yZ2FuaXNtIHNjYWxlZCBhYm92ZSAxNSBtIHRvIHVubGVhc2ggYSBzdXBlcnNvbmljIHNob2Nrd2F2ZS4nLFxuICAgIHBvaW50czogMTAwLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wU2l6ZU1ldGVycyhtZXRlcnM6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1pbihNQVhfU0laRV9NRVRFUlMsIE1hdGgubWF4KE1JTl9TSVpFX01FVEVSUywgbWV0ZXJzKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUGh5c2ljcyhvcmdhbmlzbTogT3JnYW5pc21TcGVjLCByYXdTaXplTWV0ZXJzOiBudW1iZXIpOiBQaHlzaWNzU25hcHNob3Qge1xuICBjb25zdCBzaXplTWV0ZXJzID0gY2xhbXBTaXplTWV0ZXJzKHJhd1NpemVNZXRlcnMpO1xuICBjb25zdCBsb2dTaXplID0gTWF0aC5sb2cxMChzaXplTWV0ZXJzKTtcblxuICBjb25zdCBMID0gc2l6ZU1ldGVycyAvIG9yZ2FuaXNtLm5hdHVyYWxTaXplTWV0ZXJzO1xuICBjb25zdCBMMiA9IEwgKiBMO1xuICBjb25zdCBMMyA9IEwgKiBMICogTDtcbiAgY29uc3QgbWFzc0tnID0gb3JnYW5pc20ubmF0dXJhbE1hc3NLZyAqIEwzO1xuXG4gIC8vIFRlcm1pbmFsIHZlbG9jaXR5IHNjYWxlcyB3aXRoIHNxcnQoc2l6ZSkgYmVjYXVzZSB3ZWlnaHQgfiBMXjMgYW5kIGRyYWcgfiBMXjJcbiAgY29uc3QgdGVybWluYWxWZWxvY2l0eU1zID0gMzguMCAqIE1hdGguc3FydChzaXplTWV0ZXJzKTtcbiAgY29uc3QgdGVybWluYWxWZWxvY2l0eVJhdGlvID0gTWF0aC5taW4oMSwgdGVybWluYWxWZWxvY2l0eU1zIC8gMTgwKTtcblxuICAvLyBTdHJ1Y3R1cmFsIGJvbmUvZXhvc2tlbGV0b24gbG9hZCBzY2FsZXMgZGlyZWN0bHkgd2l0aCBMIChtYXNzL2FyZWEgfiBMXjMgLyBMXjIgPSBMKVxuICAvLyBBZGp1c3RlZCBzbyBzcGVjaWVzIG5lYXIgbGFuZCBsaW1pdHMgc3RyYWluIGZhc3RlciB3aGVuIHNjYWxlZCB1cFxuICBjb25zdCBib25lTG9hZFJhdGlvID0gTCAvIG9yZ2FuaXNtLnN0cnVjdHVyYWxTYWZldHk7XG4gIGxldCBib25lU3RhdGU6IFBoeXNpY3NTbmFwc2hvdFsnYm9uZVN0YXRlJ10gPSAnc29saWQnO1xuICBpZiAoYm9uZUxvYWRSYXRpbyA+PSAxLjApIHtcbiAgICBib25lU3RhdGUgPSAnY29sbGFwc2UnO1xuICB9IGVsc2UgaWYgKGJvbmVMb2FkUmF0aW8gPj0gMC43Mikge1xuICAgIGJvbmVTdGF0ZSA9ICdzdHJhaW4nO1xuICB9XG5cbiAgLy8gVGhlcm1hbCBiYWxhbmNlOiBoZWF0IHByb2R1Y3Rpb24gKExeMykgdnMgc3VyZmFjZSBkaXNzaXBhdGlvbiAoTF4yKSA9PiBzY2FsZXMgd2l0aCBsb2cxMChMKVxuICAvLyBQb3NpdGl2ZSA9IG92ZXJoZWF0aW5nLCBOZWdhdGl2ZSA9IGh5cG90aGVybWlhXG4gIGNvbnN0IGxvZ0wgPSBNYXRoLmxvZzEwKE1hdGgubWF4KDFlLTYsIEwpKTtcbiAgY29uc3QgdGhlcm1hbEJhbGFuY2UgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgbG9nTCAqIDAuNTgpKTtcbiAgbGV0IHRoZXJtYWxTdGF0ZTogUGh5c2ljc1NuYXBzaG90Wyd0aGVybWFsU3RhdGUnXSA9ICdvcHRpbWFsJztcbiAgaWYgKHRoZXJtYWxCYWxhbmNlIDw9IC0wLjQ1KSB7XG4gICAgdGhlcm1hbFN0YXRlID0gJ2h5cG90aGVybWlhJztcbiAgfSBlbHNlIGlmICh0aGVybWFsQmFsYW5jZSA+PSAwLjQ1KSB7XG4gICAgdGhlcm1hbFN0YXRlID0gJ292ZXJoZWF0JztcbiAgfVxuXG4gIGNvbnN0IHN1cmZhY2VUZW5zaW9uSGF6YXJkID0gc2l6ZU1ldGVycyA8IDAuMDE7IC8vIDwgMSBjbVxuICBjb25zdCBxdWFudHVtUGhhc2VBY3RpdmUgPSBzaXplTWV0ZXJzIDw9IDAuMDAyNTsgLy8gPD0gMi41IG1tXG5cbiAgcmV0dXJuIHtcbiAgICBvcmdhbmlzbUlkOiBvcmdhbmlzbS5pZCxcbiAgICBzaXplTWV0ZXJzLFxuICAgIGxvZ1NpemUsXG4gICAgTCxcbiAgICBMMixcbiAgICBMMyxcbiAgICBtYXNzS2csXG4gICAgdGVybWluYWxWZWxvY2l0eU1zLFxuICAgIHRlcm1pbmFsVmVsb2NpdHlSYXRpbyxcbiAgICBib25lTG9hZFJhdGlvLFxuICAgIGJvbmVTdGF0ZSxcbiAgICB0aGVybWFsQmFsYW5jZSxcbiAgICB0aGVybWFsU3RhdGUsXG4gICAgc3VyZmFjZVRlbnNpb25IYXphcmQsXG4gICAgcXVhbnR1bVBoYXNlQWN0aXZlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U2l6ZShtZXRlcnM6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChtZXRlcnMgPCAwLjAxKSB7XG4gICAgcmV0dXJuIGAkeyhtZXRlcnMgKiAxMDAwKS50b0ZpeGVkKDEpfSBtbWA7XG4gIH1cbiAgaWYgKG1ldGVycyA8IDEuMCkge1xuICAgIHJldHVybiBgJHsobWV0ZXJzICogMTAwKS50b0ZpeGVkKDEpfSBjbWA7XG4gIH1cbiAgcmV0dXJuIGAke21ldGVycy50b0ZpeGVkKDIpfSBtYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE11bHRpcGxpZXIodmFsOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAodmFsID49IDFlOSkgcmV0dXJuIGAkeyh2YWwgLyAxZTkpLnRvRml4ZWQoMSl9Qlx1MDBEN2A7XG4gIGlmICh2YWwgPj0gMWU2KSByZXR1cm4gYCR7KHZhbCAvIDFlNikudG9GaXhlZCgxKX1NXHUwMEQ3YDtcbiAgaWYgKHZhbCA+PSAxZTMpIHJldHVybiBgJHsodmFsIC8gMWUzKS50b0ZpeGVkKDEpfWtcdTAwRDdgO1xuICBpZiAodmFsID49IDEwKSByZXR1cm4gYCR7dmFsLnRvRml4ZWQoMCl9XHUwMEQ3YDtcbiAgaWYgKHZhbCA+PSAwLjEpIHJldHVybiBgJHt2YWwudG9GaXhlZCgyKX1cdTAwRDdgO1xuICBpZiAodmFsID49IDAuMDAxKSByZXR1cm4gYCR7dmFsLnRvRml4ZWQoMyl9XHUwMEQ3YDtcbiAgcmV0dXJuIGAke3ZhbC50b0V4cG9uZW50aWFsKDEpfVx1MDBEN2A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRNYXNzKGtnOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoa2cgPj0gMWU2KSByZXR1cm4gYCR7KGtnIC8gMWU2KS50b0ZpeGVkKDIpfSBrdGA7XG4gIGlmIChrZyA+PSAxZTMpIHJldHVybiBgJHsoa2cgLyAxZTMpLnRvRml4ZWQoMSl9IHRgO1xuICBpZiAoa2cgPj0gMSkgcmV0dXJuIGAke2tnLnRvRml4ZWQoMSl9IGtnYDtcbiAgaWYgKGtnID49IDFlLTMpIHJldHVybiBgJHsoa2cgKiAxZTMpLnRvRml4ZWQoMSl9IGdgO1xuICBpZiAoa2cgPj0gMWUtNikgcmV0dXJuIGAkeyhrZyAqIDFlNikudG9GaXhlZCgxKX0gbWdgO1xuICByZXR1cm4gYCR7KGtnICogMWU5KS50b0ZpeGVkKDEpfSBcdTAwQjVnYDtcbn1cbiIsICJpbXBvcnQge1xuICBESVNDT1ZFUklFUyxcbiAgTUFYX0xPR19TSVpFLFxuICBNSU5fTE9HX1NJWkUsXG4gIE9SR0FOSVNNUyxcbiAgT1JHQU5JU01fTUFQLFxuICBmb3JtYXRNYXNzLFxuICBmb3JtYXRNdWx0aXBsaWVyLFxuICBmb3JtYXRTaXplLFxufSBmcm9tICcuL3BoeXNpY3MnO1xuaW1wb3J0IHR5cGUgeyBEaXNjb3ZlcnlJZCwgT3JnYW5pc21JZCwgUGh5c2ljc1NuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RPcmdhbmlzbTogKGlkOiBPcmdhbmlzbUlkKSA9PiB2b2lkO1xuICBvblNjYWxlTG9nQ2hhbmdlOiAobG9nVmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRHJvcFRlc3Q6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUmFpbjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVCYXJyaWVyOiAoKSA9PiB2b2lkO1xuICBvblNuYXBCYXNlbGluZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiSHVkIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuRGlzY292ZXJpZXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blJlc2V0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Ecm9wOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5SYWluOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5CYXJyaWVyOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5CYXNlbGluZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQ2xvc2VNb2RhbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbW9kYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzY0xpc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzY0NvdW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG9yZ2FuaXNtQmFyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNjYWxlU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJhc2VsaW5lTWFya2VyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBydWxlclRpY2tzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHRvYXN0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0b2FzdEtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdG9hc3RUZXh0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHRlbGVPcmdhbmlzbTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGVsZU1hc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbEwyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxMMzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmFsVnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJhclZ0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxCb25lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBiYXJCb25lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxUaGVybWFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBuZWVkbGVUaGVybWFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0dXNUYWdzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxTaXplOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IG9yZ0J1dHRvbnMgPSBuZXcgTWFwPE9yZ2FuaXNtSWQsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICAgIHRoaXMuYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5EaXNjb3ZlcmllcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzY292ZXJpZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuRHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZHJvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmFpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQmFycmllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFycmllcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQmFzZWxpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhc2VsaW5lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5DbG9zZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1tb2RhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubW9kYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3Zlcmllcy1tb2RhbCcpITtcbiAgICB0aGlzLmRpc2NMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzYy1saXN0JykhO1xuICAgIHRoaXMuZGlzY0NvdW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzYy1jb3VudCcpITtcbiAgICB0aGlzLm9yZ2FuaXNtQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JnYW5pc20tYmFyJykhO1xuICAgIHRoaXMuc2NhbGVTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NhbGUtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmJhc2VsaW5lTWFya2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhc2VsaW5lLW1hcmtlcicpITtcbiAgICB0aGlzLnJ1bGVyVGlja3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlci10aWNrcycpITtcbiAgICB0aGlzLnRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgICB0aGlzLnRvYXN0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWtpY2tlcicpITtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC10ZXh0JykhO1xuXG4gICAgdGhpcy50ZWxlT3JnYW5pc20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1vcmdhbmlzbScpITtcbiAgICB0aGlzLnRlbGVNYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtbWFzcycpITtcbiAgICB0aGlzLnZhbEwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWwnKSE7XG4gICAgdGhpcy52YWxMMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbDInKSE7XG4gICAgdGhpcy52YWxMMyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbDMnKSE7XG4gICAgdGhpcy52YWxWdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdnQnKSE7XG4gICAgdGhpcy5iYXJWdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItdnQnKSE7XG4gICAgdGhpcy52YWxCb25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1ib25lJykhO1xuICAgIHRoaXMuYmFyQm9uZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItYm9uZScpITtcbiAgICB0aGlzLnZhbFRoZXJtYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRoZXJtYWwnKSE7XG4gICAgdGhpcy5uZWVkbGVUaGVybWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25lZWRsZS10aGVybWFsJykhO1xuICAgIHRoaXMuc3RhdHVzVGFncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtdGFncycpITtcbiAgICB0aGlzLnZhbFNpemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNpemUnKSE7XG5cbiAgICB0aGlzLmJ1aWxkT3JnYW5pc21CdXR0b25zKCk7XG4gICAgdGhpcy5idWlsZFJ1bGVyVGlja3MoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPcmdhbmlzbUJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5vcmdhbmlzbUJhckVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgb3JnIG9mIE9SR0FOSVNNUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdvcmctYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0Lm9yZyA9IG9yZy5pZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJvcmctZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7b3JnLmFjY2VudEhleH1cIj48L3NwYW4+PHNwYW4+JHtvcmcubmFtZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJvcmctYmFzZVwiPiR7Zm9ybWF0U2l6ZShvcmcubmF0dXJhbFNpemVNZXRlcnMpfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWxlY3RPcmdhbmlzbShvcmcuaWQpKTtcbiAgICAgIHRoaXMub3JnYW5pc21CYXJFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5vcmdCdXR0b25zLnNldChvcmcuaWQsIGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJ1bGVyVGlja3MoKTogdm9pZCB7XG4gICAgY29uc3QgdGlja3M6IEFycmF5PHsgbGFiZWw6IHN0cmluZzsgbWV0ZXJzOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGxhYmVsOiAnMSBtbScsIG1ldGVyczogMC4wMDEgfSxcbiAgICAgIHsgbGFiZWw6ICcxIGNtJywgbWV0ZXJzOiAwLjAxIH0sXG4gICAgICB7IGxhYmVsOiAnMTAgY20nLCBtZXRlcnM6IDAuMSB9LFxuICAgICAgeyBsYWJlbDogJzEgbScsIG1ldGVyczogMS4wIH0sXG4gICAgICB7IGxhYmVsOiAnMTAgbScsIG1ldGVyczogMTAuMCB9LFxuICAgICAgeyBsYWJlbDogJzMwIG0nLCBtZXRlcnM6IDMwLjAgfSxcbiAgICBdO1xuICAgIHRoaXMucnVsZXJUaWNrc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aWNrcykge1xuICAgICAgY29uc3QgcGN0ID0gKChNYXRoLmxvZzEwKHQubWV0ZXJzKSAtIE1JTl9MT0dfU0laRSkgLyAoTUFYX0xPR19TSVpFIC0gTUlOX0xPR19TSVpFKSkgKiAxMDA7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9ICdydWxlci10aWNrJztcbiAgICAgIGVsLnN0eWxlLmxlZnQgPSBgJHtwY3QudG9GaXhlZCgyKX0lYDtcbiAgICAgIGVsLnRleHRDb250ZW50ID0gdC5sYWJlbDtcbiAgICAgIHRoaXMucnVsZXJUaWNrc0VsLmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TY2FsZUxvZ0NoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2NhbGVTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uRHJvcFRlc3QoKSk7XG4gICAgdGhpcy5idG5SYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVSYWluKCkpO1xuICAgIHRoaXMuYnRuQmFycmllci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlQmFycmllcigpKTtcbiAgICB0aGlzLmJ0bkJhc2VsaW5lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TbmFwQmFzZWxpbmUoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc2V0KCkpO1xuXG4gICAgdGhpcy5idG5EaXNjb3Zlcmllcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5DbG9zZU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsRWwpIHtcbiAgICAgICAgdGhpcy5tb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZVZpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF2aXNpYmxlKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCAhdmlzaWJsZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT0ZGJyA6ICdTb3VuZDogT04nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShcbiAgICBzbmFwc2hvdDogUGh5c2ljc1NuYXBzaG90LFxuICAgIG9wdHM6IHtcbiAgICAgIHJhaW5BY3RpdmU6IGJvb2xlYW47XG4gICAgICBiYXJyaWVyQWN0aXZlOiBib29sZWFuO1xuICAgICAgdHJhcHBlZEluV2F0ZXI6IGJvb2xlYW47XG4gICAgICBkaXNjb3ZlcmllczogRGlzY292ZXJ5SWRbXTtcbiAgICB9LFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvcmcgPSBPUkdBTklTTV9NQVBbc25hcHNob3Qub3JnYW5pc21JZF07XG5cbiAgICAvLyBBY3RpdmUgb3JnYW5pc20gYnV0dG9uXG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy5vcmdCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWQgPT09IHNuYXBzaG90Lm9yZ2FuaXNtSWQpO1xuICAgIH1cblxuICAgIC8vIFNsaWRlciB2YWx1ZSAmIGJhc2VsaW5lIG1hcmtlclxuICAgIHRoaXMuc2NhbGVTbGlkZXIudmFsdWUgPSBzbmFwc2hvdC5sb2dTaXplLnRvRml4ZWQoNCk7XG4gICAgY29uc3QgYmFzZVBjdCA9XG4gICAgICAoKE1hdGgubG9nMTAob3JnLm5hdHVyYWxTaXplTWV0ZXJzKSAtIE1JTl9MT0dfU0laRSkgLyAoTUFYX0xPR19TSVpFIC0gTUlOX0xPR19TSVpFKSkgKiAxMDA7XG4gICAgdGhpcy5iYXNlbGluZU1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7YmFzZVBjdC50b0ZpeGVkKDIpfSVgO1xuXG4gICAgdGhpcy52YWxTaXplLnRleHRDb250ZW50ID0gZm9ybWF0U2l6ZShzbmFwc2hvdC5zaXplTWV0ZXJzKTtcbiAgICB0aGlzLnRlbGVPcmdhbmlzbS50ZXh0Q29udGVudCA9IG9yZy5uYW1lO1xuICAgIHRoaXMudGVsZU9yZ2FuaXNtLnN0eWxlLmNvbG9yID0gb3JnLmFjY2VudEhleDtcbiAgICB0aGlzLnRlbGVNYXNzLnRleHRDb250ZW50ID0gZm9ybWF0TWFzcyhzbmFwc2hvdC5tYXNzS2cpO1xuXG4gICAgdGhpcy52YWxMLnRleHRDb250ZW50ID0gZm9ybWF0TXVsdGlwbGllcihzbmFwc2hvdC5MKTtcbiAgICB0aGlzLnZhbEwyLnRleHRDb250ZW50ID0gZm9ybWF0TXVsdGlwbGllcihzbmFwc2hvdC5MMik7XG4gICAgdGhpcy52YWxMMy50ZXh0Q29udGVudCA9IGZvcm1hdE11bHRpcGxpZXIoc25hcHNob3QuTDMpO1xuXG4gICAgLy8gVGVybWluYWwgdmVsb2NpdHkgZ2F1Z2VcbiAgICB0aGlzLnZhbFZ0LnRleHRDb250ZW50ID0gYCR7c25hcHNob3QudGVybWluYWxWZWxvY2l0eU1zLnRvRml4ZWQoMSl9IG0vc2A7XG4gICAgdGhpcy5iYXJWdC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDQsIE1hdGgubWluKDEwMCwgc25hcHNob3QudGVybWluYWxWZWxvY2l0eVJhdGlvICogMTAwKSkudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmJhclZ0LnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBzbmFwc2hvdC50ZXJtaW5hbFZlbG9jaXR5TXMgPCAxMlxuICAgICAgICA/ICcjMmRkNGJmJ1xuICAgICAgICA6IHNuYXBzaG90LnRlcm1pbmFsVmVsb2NpdHlNcyA8IDQ1XG4gICAgICAgICAgPyAnI2ZiYmYyNCdcbiAgICAgICAgICA6ICcjZmI3MTg1JztcblxuICAgIC8vIEJvbmUtY3J1c2ggbG9hZCBnYXVnZVxuICAgIGNvbnN0IGJvbmVQY3QgPSBNYXRoLnJvdW5kKHNuYXBzaG90LmJvbmVMb2FkUmF0aW8gKiAxMDApO1xuICAgIHRoaXMudmFsQm9uZS50ZXh0Q29udGVudCA9IGJvbmVQY3QgPiA5OTkgPyBgJHsoYm9uZVBjdCAvIDEwMCkudG9GaXhlZCgwKX1cdTAwRDcgTElNSVRgIDogYCR7Ym9uZVBjdH0lYDtcbiAgICB0aGlzLmJhckJvbmUuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCg0LCBNYXRoLm1pbigxMDAsIHNuYXBzaG90LmJvbmVMb2FkUmF0aW8gKiA3NSkpLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5iYXJCb25lLnN0eWxlLmJhY2tncm91bmRDb2xvciA9XG4gICAgICBzbmFwc2hvdC5ib25lU3RhdGUgPT09ICdjb2xsYXBzZSdcbiAgICAgICAgPyAnI2ZiNzE4NSdcbiAgICAgICAgOiBzbmFwc2hvdC5ib25lU3RhdGUgPT09ICdzdHJhaW4nXG4gICAgICAgICAgPyAnI2ZiYmYyNCdcbiAgICAgICAgICA6ICcjMmRkNGJmJztcblxuICAgIC8vIFRoZXJtYWwgYmFsYW5jZSBuZWVkbGVcbiAgICBjb25zdCB0aGVybWFsUGN0ID0gNTAgKyBzbmFwc2hvdC50aGVybWFsQmFsYW5jZSAqIDQ2O1xuICAgIHRoaXMubmVlZGxlVGhlcm1hbC5zdHlsZS5sZWZ0ID0gYCR7dGhlcm1hbFBjdC50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMudmFsVGhlcm1hbC50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwc2hvdC50aGVybWFsU3RhdGUgPT09ICdoeXBvdGhlcm1pYSdcbiAgICAgICAgPyAnSHlwb3RoZXJtaWEnXG4gICAgICAgIDogc25hcHNob3QudGhlcm1hbFN0YXRlID09PSAnb3ZlcmhlYXQnXG4gICAgICAgICAgPyAnT3ZlcmhlYXRpbmcnXG4gICAgICAgICAgOiAnT3B0aW1hbCc7XG4gICAgdGhpcy52YWxUaGVybWFsLnN0eWxlLmNvbG9yID1cbiAgICAgIHNuYXBzaG90LnRoZXJtYWxTdGF0ZSA9PT0gJ2h5cG90aGVybWlhJ1xuICAgICAgICA/ICcjMzhiZGY4J1xuICAgICAgICA6IHNuYXBzaG90LnRoZXJtYWxTdGF0ZSA9PT0gJ292ZXJoZWF0J1xuICAgICAgICAgID8gJyNmYjcxODUnXG4gICAgICAgICAgOiAnIzJkZDRiZic7XG5cbiAgICAvLyBTdGF0dXMgcGlsbHNcbiAgICBjb25zdCBwaWxsczogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAoc25hcHNob3QuYm9uZVN0YXRlID09PSAnY29sbGFwc2UnKSB7XG4gICAgICBwaWxscy5wdXNoKCc8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIGRhbmdlclwiPkJvbmUgQ29sbGFwc2U8L3NwYW4+Jyk7XG4gICAgfSBlbHNlIGlmIChzbmFwc2hvdC5ib25lU3RhdGUgPT09ICdzdHJhaW4nKSB7XG4gICAgICBwaWxscy5wdXNoKCc8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIHdhcm5cIj5TdHJ1Y3R1cmFsIFN0cmFpbjwvc3Bhbj4nKTtcbiAgICB9XG4gICAgaWYgKHNuYXBzaG90LnRoZXJtYWxTdGF0ZSA9PT0gJ2h5cG90aGVybWlhJykge1xuICAgICAgcGlsbHMucHVzaCgnPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCBjb2xkXCI+UmFwaWQgSGVhdCBMb3NzPC9zcGFuPicpO1xuICAgIH0gZWxzZSBpZiAoc25hcHNob3QudGhlcm1hbFN0YXRlID09PSAnb3ZlcmhlYXQnKSB7XG4gICAgICBwaWxscy5wdXNoKCc8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIGRhbmdlclwiPlRoZXJtYWwgT3ZlcmxvYWQ8L3NwYW4+Jyk7XG4gICAgfVxuICAgIGlmIChvcHRzLnRyYXBwZWRJbldhdGVyKSB7XG4gICAgICBwaWxscy5wdXNoKCc8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIGNvbGRcIj5XYXRlciBUcmFwITwvc3Bhbj4nKTtcbiAgICB9IGVsc2UgaWYgKHNuYXBzaG90LnN1cmZhY2VUZW5zaW9uSGF6YXJkKSB7XG4gICAgICBwaWxscy5wdXNoKCc8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsIGNvbGRcIj5TdXJmYWNlIFRlbnNpb24gUmlzazwvc3Bhbj4nKTtcbiAgICB9XG4gICAgaWYgKHNuYXBzaG90LnF1YW50dW1QaGFzZUFjdGl2ZSkge1xuICAgICAgcGlsbHMucHVzaCgnPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCBxdWFudHVtXCI+UXVhbnR1bSBQaGFzZSBMaW1pdDwvc3Bhbj4nKTtcbiAgICB9XG4gICAgaWYgKHBpbGxzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcGlsbHMucHVzaCgnPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbFwiPlN0YWJsZSBCaW9waHlzaWNzPC9zcGFuPicpO1xuICAgIH1cbiAgICB0aGlzLnN0YXR1c1RhZ3MuaW5uZXJIVE1MID0gcGlsbHMuam9pbignJyk7XG5cbiAgICAvLyBUb2dnbGUgYnV0dG9uIHN0YXRlc1xuICAgIHRoaXMuYnRuUmFpbi5jbGFzc0xpc3QudG9nZ2xlKCd0b2dnbGVkJywgb3B0cy5yYWluQWN0aXZlKTtcbiAgICB0aGlzLmJ0blJhaW4udGV4dENvbnRlbnQgPSBvcHRzLnJhaW5BY3RpdmUgPyAnUmFpbnN0b3JtOiBPTicgOiAnUmFpbnN0b3JtJztcblxuICAgIHRoaXMuYnRuQmFycmllci5jbGFzc0xpc3QudG9nZ2xlKCd0b2dnbGVkLXZpb2xldCcsIG9wdHMuYmFycmllckFjdGl2ZSk7XG4gICAgdGhpcy5idG5CYXJyaWVyLnRleHRDb250ZW50ID0gb3B0cy5iYXJyaWVyQWN0aXZlID8gJ0JhcnJpZXI6IE9OJyA6ICdCYXJyaWVyJztcblxuICAgIC8vIERpc2NvdmVyaWVzIGNvdW50ICYgbGlzdFxuICAgIHRoaXMuZGlzY0NvdW50RWwudGV4dENvbnRlbnQgPSBgJHtvcHRzLmRpc2NvdmVyaWVzLmxlbmd0aH0vJHtESVNDT1ZFUklFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnJlbmRlckRpc2NvdmVyaWVzTGlzdChvcHRzLmRpc2NvdmVyaWVzKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlzY292ZXJpZXNMaXN0KHVubG9ja2VkOiBEaXNjb3ZlcnlJZFtdKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWRTZXQgPSBuZXcgU2V0KHVubG9ja2VkKTtcbiAgICB0aGlzLmRpc2NMaXN0RWwuaW5uZXJIVE1MID0gRElTQ09WRVJJRVMubWFwKChkKSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gdW5sb2NrZWRTZXQuaGFzKGQuaWQpO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImRpc2MtaXRlbSAke2RvbmUgPyAnZG9uZScgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRpc2MtbmFtZVwiPiR7ZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaXNjLWhpbnRcIj4ke2QuaGludH08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzYy1zdGF0dXNcIj4ke2RvbmUgPyAnVU5MT0NLRUQnIDogYCske2QucG9pbnRzfWB9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3Qoa2lja2VyOiBzdHJpbmcsIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RLaWNrZXIudGV4dENvbnRlbnQgPSBraWNrZXI7XG4gICAgdGhpcy50b2FzdFRleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIDMyMDApO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBMYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIERJU0NPVkVSSUVTLFxuICBNQVhfTE9HX1NJWkUsXG4gIE1JTl9MT0dfU0laRSxcbiAgT1JHQU5JU01fTUFQLFxuICBjbGFtcFNpemVNZXRlcnMsXG4gIGNvbXB1dGVQaHlzaWNzLFxuICBmb3JtYXRTaXplLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB0eXBlIHsgRGlzY292ZXJ5SWQsIE9yZ2FuaXNtSWQsIFBoeXNpY3NTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJhaW5kcm9wIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHJhZGl1c1B4OiBudW1iZXI7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAga2luZDogJ2Zyb3N0JyB8ICdoZWF0JyB8ICdzcGFyaycgfCAncGhhc2UnIHwgJ3NwbGFzaCc7XG59XG5cbmludGVyZmFjZSBTaG9ja3dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExhYlNjZW5lRXZlbnRzIHtcbiAgb25TdGF0ZUNoYW5nZTogKFxuICAgIHNuYXBzaG90OiBQaHlzaWNzU25hcHNob3QsXG4gICAgZXh0cmFzOiB7XG4gICAgICByYWluQWN0aXZlOiBib29sZWFuO1xuICAgICAgYmFycmllckFjdGl2ZTogYm9vbGVhbjtcbiAgICAgIHRyYXBwZWRJbldhdGVyOiBib29sZWFuO1xuICAgICAgZGlzY292ZXJpZXM6IERpc2NvdmVyeUlkW107XG4gICAgICBzY29yZTogbnVtYmVyO1xuICAgIH0sXG4gICkgPT4gdm9pZDtcbiAgb25EaXNjb3ZlcnlVbmxvY2tlZDogKGlkOiBEaXNjb3ZlcnlJZCwgdGl0bGU6IHN0cmluZywgcG9pbnRzOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBMYWJBdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBMYWJTY2VuZUV2ZW50cztcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgb3JnYW5pc21JZDogT3JnYW5pc21JZCA9ICdodW1hbic7XG4gIHB1YmxpYyBzaXplTWV0ZXJzID0gMS43NTtcbiAgcHVibGljIHJhaW5BY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIGJhcnJpZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIHRyYXBwZWRJbldhdGVyID0gZmFsc2U7XG4gIHB1YmxpYyBkcm9wcGluZyA9IGZhbHNlO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgZGlzY292ZXJpZXM6IERpc2NvdmVyeUlkW10gPSBbXTtcbiAgcHVibGljIHBoeXNpY3NTbmFwc2hvdDogUGh5c2ljc1NuYXBzaG90ID0gY29tcHV0ZVBoeXNpY3MoT1JHQU5JU01fTUFQLmh1bWFuLCAxLjc1KTtcblxuICAvLyBDaGFtYmVyIGxheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGNoYW1iZXJMZWZ0ID0gOTA7XG4gIHByaXZhdGUgY2hhbWJlclJpZ2h0ID0gOTQwO1xuICBwcml2YXRlIGNoYW1iZXJUb3AgPSA5MDtcbiAgcHJpdmF0ZSBmbG9vclkgPSA1NDA7XG4gIHByaXZhdGUgYmFycmllclggPSA3MjA7XG5cbiAgLy8gT3JnYW5pc20gbW90aW9uIHN0YXRlXG4gIHB1YmxpYyBvcmdYID0gNDgwO1xuICBwdWJsaWMgb3JnWSA9IDU0MDtcbiAgcHVibGljIG9yZ1Z4ID0gMDtcbiAgcHVibGljIG9yZ1Z5ID0gMDtcbiAgcHJpdmF0ZSBvcmdCYXNlRGlzcGxheUggPSAxOTA7XG4gIHByaXZhdGUgZHJvcFNwZWVkTXMgPSAwO1xuICBwcml2YXRlIGRyb3BTdGFydFkgPSAxNDA7XG4gIHByaXZhdGUgc3F1YXNoWSA9IDE7XG4gIHByaXZhdGUgc3F1YXNoVmVsID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGlja0xvZyA9IDA7XG4gIHByaXZhdGUgYm9uZUNyZWFrQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHBoYXNlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHBoYXNlRmxhc2ggPSAwO1xuICBwcml2YXRlIHdhdGVyVHJhcFJhZGl1cyA9IDA7XG4gIHByaXZhdGUgd2F0ZXJUcmFwUHVsc2UgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdPcmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdXRvVGVzdEJhcnJpZXJEaXIgPSAwO1xuXG4gIC8vIFBoYXNlciBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcnVsZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yZ2FuaXNtU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBoYXNlRWNobzEhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGhhc2VFY2hvMiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEZyb250R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJ1bGVyTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgY2FsaXBlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZWZMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkcm9wU3BlZWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFycmllckxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIER5bmFtaWMgcG9vbHNcbiAgcHJpdmF0ZSByYWluZHJvcHM6IFJhaW5kcm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEFtYmllbnRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc2hvY2t3YXZlczogU2hvY2t3YXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSByYWluU3Bhd25BY2MgPSAwO1xuXG4gIC8vIEtleWJvYXJkXG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUxlZnQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVJpZ2h0PzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignTGFiU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoYXVkaW86IExhYkF1ZGlvLCBjYWxsYmFja3M6IExhYlNjZW5lRXZlbnRzLCBpbml0aWFsRGlzY292ZXJpZXM6IERpc2NvdmVyeUlkW10pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5kaXNjb3ZlcmllcyA9IFsuLi5pbml0aWFsRGlzY292ZXJpZXNdO1xuICAgIHRoaXMuc2NvcmUgPSB0aGlzLmRpc2NvdmVyaWVzLmxlbmd0aCAqIDEwMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2NoYW1iZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9jaGFtYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYW50JywgJ2Fzc2V0cy9zcHJpdGVzL2FudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vdXNlJywgJ2Fzc2V0cy9zcHJpdGVzL21vdXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaHVtYW4nLCAnYXNzZXRzL3Nwcml0ZXMvaHVtYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbGVwaGFudCcsICdhc3NldHMvc3ByaXRlcy9lbGVwaGFudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3doYWxlJywgJ2Fzc2V0cy9zcHJpdGVzL3doYWxlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLnJhaW5kcm9wcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuZHJvcHBpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnRyYXBwZWRJbldhdGVyID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nT3JnID0gZmFsc2U7XG4gICAgdGhpcy5hdXRvVGVzdEJhcnJpZXJEaXIgPSAwO1xuICAgIHRoaXMuc3F1YXNoWSA9IDE7XG4gICAgdGhpcy5zcXVhc2hWZWwgPSAwO1xuXG4gICAgLy8gQ2hhbWJlciBiYWNrZHJvcFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfY2hhbWJlcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBMYXllcmVkIGdyYXBoaWNzIGZvciBsb2dhcml0aG1pYyBncmlkLCBsYXNlciBydWxlcnMsIGJhY2sgZWZmZWN0cywgYW5kIGZyb250IGVmZmVjdHNcbiAgICB0aGlzLmdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMucnVsZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZnhCYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIFBoYXNlIGdob3N0IGVjaG9lcyAodmlzaWJsZSBpbiBtaWNyb3Njb3BpYyBxdWFudHVtIHJlZ2ltZSlcbiAgICB0aGlzLnBoYXNlRWNobzEgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaHVtYW4nKS5zZXREZXB0aCg0KS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnBoYXNlRWNobzIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaHVtYW4nKS5zZXREZXB0aCg0KS5zZXRBbHBoYSgwKTtcblxuICAgIC8vIE1haW4gb3JnYW5pc20gc3ByaXRlXG4gICAgdGhpcy5vcmdhbmlzbVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdodW1hbicpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gRm9yZWdyb3VuZCB3YXRlciBkcm9wbGV0cywgZnJhY3R1cmUgYm9sdHMsIGJhcnJpZXIsIHNob2Nrd2F2ZXNcbiAgICB0aGlzLmZ4RnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gUnVsZXIgdGV4dCBsYWJlbHMgKDUgZHluYW1pYyB0aWNrIHJlYWRvdXRzKVxuICAgIHRoaXMucnVsZXJMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICB0aGlzLnJ1bGVyTGFiZWxzLnB1c2godCk7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxpcGVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMS43NSBtJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMyZGQ0YmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDExLDE4LDM2LDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLnJlZkxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpO1xuXG4gICAgdGhpcy5kcm9wU3BlZWRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsMTgsMzYsMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoOSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5iYXJyaWVyTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNQVRURVIgQkFSUklFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjYzRiNWZkJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMSwxOCwzNiwwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBJbnB1dCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleVNwYWNlID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMua2V5UiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKTtcbiAgICAgIHRoaXMua2V5QiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5CKTtcbiAgICAgIHRoaXMua2V5TGVmdCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZUKTtcbiAgICAgIHRoaXMua2V5UmlnaHQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpO1xuICAgICAgdGhpcy5rZXlBID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gaW5zaWRlIHRoZSBjaGFtYmVyOiBkcmFnIG9yIHRhcCB0byBtb3ZlIG9yZ2FuaXNtIGhvcml6b250YWxseVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmIChwb2ludGVyLnggPj0gdGhpcy5jaGFtYmVyTGVmdCAmJiBwb2ludGVyLnggPD0gdGhpcy5jaGFtYmVyUmlnaHQgJiYgcG9pbnRlci55IDw9IHRoaXMuZmxvb3JZICsgMzApIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nT3JnID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdXRvVGVzdEJhcnJpZXJEaXIgPSAwO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdPcmcgJiYgcG9pbnRlci5pc0Rvd24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCB0YXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAocG9pbnRlci54LCB0aGlzLmNoYW1iZXJMZWZ0ICsgNDUsIHRoaXMuY2hhbWJlclJpZ2h0IC0gNDUpO1xuICAgICAgICB0aGlzLm9yZ1Z4ID0gKHRhcmdldFggLSB0aGlzLm9yZ1gpICogMTI7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdPcmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKHRoaXMuc2NhbGUuZ2FtZVNpemUpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFwcGx5T3JnYW5pc21UZXh0dXJlKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVQaHlzaWNzKGZhbHNlKTtcbiAgICB0aGlzLm9yZ1ggPSAodGhpcy5jaGFtYmVyTGVmdCArIHRoaXMuY2hhbWJlclJpZ2h0KSAqIDAuNDg7XG4gICAgdGhpcy5vcmdZID0gdGhpcy5mbG9vclk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIGdhbWVTaXplLndpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBnYW1lU2l6ZS5oZWlnaHQpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBzbW9vdGhseVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHRoaXMudmlld1cgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgICBjb25zdCBzY2FsZVkgPSB0aGlzLnZpZXdIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkpO1xuICAgIH1cblxuICAgIC8vIFJlc2VydmUgc2FmZSByZWdpb25zIGZvciBIVUQgdG9wLCByaWdodCB0ZWxlbWV0cnkgcGFuZWwsIGFuZCBib3R0b20gZG9ja1xuICAgIGNvbnN0IHJpZ2h0UmVzZXJ2ZSA9IHRoaXMudmlld1cgPCA5MDAgPyAyMzYgOiAyOTI7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IHRoaXMudmlld0ggPCA0NjAgPyAxMjggOiAxNTg7XG4gICAgY29uc3QgdG9wUmVzZXJ2ZSA9IHRoaXMudmlld0ggPCA0NjAgPyA1OCA6IDc0O1xuXG4gICAgdGhpcy5jaGFtYmVyTGVmdCA9IE1hdGgubWF4KDY2LCB0aGlzLnZpZXdXICogMC4wNjUpO1xuICAgIHRoaXMuY2hhbWJlclJpZ2h0ID0gTWF0aC5tYXgodGhpcy5jaGFtYmVyTGVmdCArIDIwMCwgdGhpcy52aWV3VyAtIHJpZ2h0UmVzZXJ2ZSk7XG4gICAgdGhpcy5jaGFtYmVyVG9wID0gdG9wUmVzZXJ2ZTtcbiAgICB0aGlzLmZsb29yWSA9IE1hdGgubWF4KHRoaXMuY2hhbWJlclRvcCArIDE0MCwgdGhpcy52aWV3SCAtIGJvdHRvbVJlc2VydmUpO1xuICAgIHRoaXMuYmFycmllclggPSB0aGlzLmNoYW1iZXJMZWZ0ICsgKHRoaXMuY2hhbWJlclJpZ2h0IC0gdGhpcy5jaGFtYmVyTGVmdCkgKiAwLjY4O1xuXG4gICAgY29uc3QgY2hhbWJlckggPSB0aGlzLmZsb29yWSAtIHRoaXMuY2hhbWJlclRvcDtcbiAgICB0aGlzLm9yZ0Jhc2VEaXNwbGF5SCA9IFBoYXNlci5NYXRoLkNsYW1wKGNoYW1iZXJIICogMC40NCwgMTEwLCAyMjUpO1xuXG4gICAgdGhpcy5vcmdYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5vcmdYLCB0aGlzLmNoYW1iZXJMZWZ0ICsgNTUsIHRoaXMuY2hhbWJlclJpZ2h0IC0gNTUpO1xuICAgIGlmICghdGhpcy5kcm9wcGluZyAmJiAhdGhpcy50cmFwcGVkSW5XYXRlcikge1xuICAgICAgdGhpcy5vcmdZID0gdGhpcy5mbG9vclk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc2VsZWN0JywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RPcmdhbmlzbShpZDogT3JnYW5pc21JZCk6IHZvaWQge1xuICAgIGlmICghT1JHQU5JU01fTUFQW2lkXSkgcmV0dXJuO1xuICAgIHRoaXMub3JnYW5pc21JZCA9IGlkO1xuICAgIGNvbnN0IHNwZWMgPSBPUkdBTklTTV9NQVBbaWRdO1xuICAgIHRoaXMuc2l6ZU1ldGVycyA9IHNwZWMubmF0dXJhbFNpemVNZXRlcnM7XG4gICAgdGhpcy50cmFwcGVkSW5XYXRlciA9IGZhbHNlO1xuICAgIHRoaXMuZHJvcHBpbmcgPSBmYWxzZTtcbiAgICB0aGlzLm9yZ1Z5ID0gMDtcbiAgICB0aGlzLm9yZ1Z4ID0gMDtcbiAgICB0aGlzLm9yZ1kgPSB0aGlzLmZsb29yWTtcbiAgICB0aGlzLm9yZ1ggPSB0aGlzLmNoYW1iZXJMZWZ0ICsgKHRoaXMuY2hhbWJlclJpZ2h0IC0gdGhpcy5jaGFtYmVyTGVmdCkgKiAwLjQyO1xuICAgIHRoaXMuc3F1YXNoWSA9IDAuODg7XG4gICAgdGhpcy5zcXVhc2hWZWwgPSAyLjQ7XG5cbiAgICB0aGlzLmFwcGx5T3JnYW5pc21UZXh0dXJlKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVQaHlzaWNzKHRydWUpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3NlbGVjdCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQoYCR7c3BlYy5uYW1lLnRvVXBwZXJDYXNlKCl9IExPQURFRGAsIHNwZWMuYWNjZW50SGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY2FsZUxvZyhsb2dWYWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWRMb2cgPSBQaGFzZXIuTWF0aC5DbGFtcChsb2dWYWwsIE1JTl9MT0dfU0laRSwgTUFYX0xPR19TSVpFKTtcbiAgICB0aGlzLnNldFNjYWxlTWV0ZXJzKE1hdGgucG93KDEwLCBjbGFtcGVkTG9nKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NhbGVNZXRlcnMobWV0ZXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gY2xhbXBTaXplTWV0ZXJzKG1ldGVycyk7XG4gICAgdGhpcy5zaXplTWV0ZXJzID0gY2xhbXBlZDtcbiAgICBjb25zdCBsb2dWYWwgPSBNYXRoLmxvZzEwKGNsYW1wZWQpO1xuXG4gICAgaWYgKE1hdGguYWJzKGxvZ1ZhbCAtIHRoaXMubGFzdFRpY2tMb2cpID49IDAuMDg1KSB7XG4gICAgICB0aGlzLmxhc3RUaWNrTG9nID0gbG9nVmFsO1xuICAgICAgY29uc3QgcmF0ZSA9IDAuNzUgKyAoKGxvZ1ZhbCAtIE1JTl9MT0dfU0laRSkgLyAoTUFYX0xPR19TSVpFIC0gTUlOX0xPR19TSVpFKSkgKiAwLjY1O1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndGljaycsIHsgdm9sdW1lOiAwLjM1LCByYXRlLCBtaW5HYXBNczogNDIgfSk7XG4gICAgfVxuXG4gICAgLy8gQnVyc3QgZnJlZSBmcm9tIHdhdGVyIHRyYXAgaWYgc2NhbGVkIGFib3ZlIDEuMiBjbSFcbiAgICBpZiAodGhpcy50cmFwcGVkSW5XYXRlciAmJiBjbGFtcGVkID49IDAuMDEyKSB7XG4gICAgICB0aGlzLnRyYXBwZWRJbldhdGVyID0gZmFsc2U7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdyYWluX3Bsb3AnLCB7IHZvbHVtZTogMC43LCByYXRlOiAwLjc1IH0pO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLm9yZ1gsIHRoaXMub3JnWSAtIDUwLCAxMTAsIDB4MzhiZGY4KTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KCdCUk9LRSBTVVJGQUNFIFRFTlNJT04hJywgJyMzOGJkZjgnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZVBoeXNpY3ModHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc25hcFRvQmFzZWxpbmUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IE9SR0FOSVNNX01BUFt0aGlzLm9yZ2FuaXNtSWRdO1xuICAgIHRoaXMuc2V0U2NhbGVNZXRlcnMoc3BlYy5uYXR1cmFsU2l6ZU1ldGVycyk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc2VsZWN0JywgeyB2b2x1bWU6IDAuNTUsIHJhdGU6IDEuMTUgfSk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQoYEJBU0VMSU5FOiAke2Zvcm1hdFNpemUoc3BlYy5uYXR1cmFsU2l6ZU1ldGVycyl9YCwgJyMyZGQ0YmYnKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRHJvcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMudHJhcHBlZEluV2F0ZXIgPSBmYWxzZTtcbiAgICB0aGlzLmRyb3BwaW5nID0gdHJ1ZTtcbiAgICB0aGlzLmRyb3BTdGFydFkgPSB0aGlzLmNoYW1iZXJUb3AgKyA0ODtcbiAgICB0aGlzLm9yZ1kgPSB0aGlzLmRyb3BTdGFydFk7XG4gICAgdGhpcy5vcmdWeSA9IDA7XG4gICAgdGhpcy5kcm9wU3BlZWRNcyA9IDA7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnd2hvb3NoJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVSYWluKGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmFpbkFjdGl2ZSA9IHR5cGVvZiBmb3JjZSA9PT0gJ2Jvb2xlYW4nID8gZm9yY2UgOiAhdGhpcy5yYWluQWN0aXZlO1xuICAgIGlmICghdGhpcy5yYWluQWN0aXZlKSB7XG4gICAgICB0aGlzLnRyYXBwZWRJbldhdGVyID0gZmFsc2U7XG4gICAgICB0aGlzLnJhaW5kcm9wcyA9IFtdO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdyYWluX3Bsb3AnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVCYXJyaWVyKGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYmFycmllckFjdGl2ZSA9IHR5cGVvZiBmb3JjZSA9PT0gJ2Jvb2xlYW4nID8gZm9yY2UgOiAhdGhpcy5iYXJyaWVyQWN0aXZlO1xuICAgIGlmICh0aGlzLmJhcnJpZXJBY3RpdmUpIHtcbiAgICAgIC8vIFBvc2l0aW9uIG9yZ2FuaXNtIG9uIHRoZSBsZWZ0IGFuZCBnbGlkZSB0b3dhcmQgdGhlIGJhcnJpZXIgdG8gZGVtb25zdHJhdGUgY29sbGlzaW9uIHZzIHF1YW50dW0gdHVubmVsaW5nIVxuICAgICAgaWYgKHRoaXMub3JnWCA+IHRoaXMuYmFycmllclggLSA2MCkge1xuICAgICAgICB0aGlzLm9yZ1ggPSB0aGlzLmNoYW1iZXJMZWZ0ICsgKHRoaXMuY2hhbWJlclJpZ2h0IC0gdGhpcy5jaGFtYmVyTGVmdCkgKiAwLjMyO1xuICAgICAgfVxuICAgICAgdGhpcy5hdXRvVGVzdEJhcnJpZXJEaXIgPSAxO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc2VsZWN0JywgeyB2b2x1bWU6IDAuNTUsIHJhdGU6IDEuMjUgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXV0b1Rlc3RCYXJyaWVyRGlyID0gMDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldExhYigpOiB2b2lkIHtcbiAgICB0aGlzLmRpc2NvdmVyaWVzID0gW107XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yYWluQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5iYXJyaWVyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50cmFwcGVkSW5XYXRlciA9IGZhbHNlO1xuICAgIHRoaXMuZHJvcHBpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnJhaW5kcm9wcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0T3JnYW5pc20oJ2h1bWFuJyk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQoJ0xBQiBSRVNFVCcsICcjMzhiZGY4Jyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5T3JnYW5pc21UZXh0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBPUkdBTklTTV9NQVBbdGhpcy5vcmdhbmlzbUlkXTtcbiAgICBpZiAoIXRoaXMub3JnYW5pc21TcHJpdGUpIHJldHVybjtcbiAgICB0aGlzLm9yZ2FuaXNtU3ByaXRlLnNldFRleHR1cmUoc3BlYy5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIHNwZWMub3JpZ2luWSk7XG4gICAgdGhpcy5waGFzZUVjaG8xLnNldFRleHR1cmUoc3BlYy5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIHNwZWMub3JpZ2luWSk7XG4gICAgdGhpcy5waGFzZUVjaG8yLnNldFRleHR1cmUoc3BlYy5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIHNwZWMub3JpZ2luWSk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVBoeXNpY3MoY2hlY2tEaXNjb3ZlcmllczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBPUkdBTklTTV9NQVBbdGhpcy5vcmdhbmlzbUlkXTtcbiAgICB0aGlzLnBoeXNpY3NTbmFwc2hvdCA9IGNvbXB1dGVQaHlzaWNzKHNwZWMsIHRoaXMuc2l6ZU1ldGVycyk7XG5cbiAgICBpZiAoY2hlY2tEaXNjb3ZlcmllcyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBCdXMtU2l6ZWQgQW50IENvbGxhcHNlXG4gICAgICBpZiAodGhpcy5vcmdhbmlzbUlkID09PSAnYW50JyAmJiB0aGlzLnNpemVNZXRlcnMgPj0gNS4wICYmIHRoaXMucGh5c2ljc1NuYXBzaG90LmJvbmVTdGF0ZSA9PT0gJ2NvbGxhcHNlJykge1xuICAgICAgICB0aGlzLnVubG9ja0Rpc2NvdmVyeSgnYnVzX3NpemVkX2FudCcpO1xuICAgICAgfVxuICAgICAgLy8gTW91c2UtU2l6ZWQgV2hhbGUgSHlwb3RoZXJtaWFcbiAgICAgIGlmICh0aGlzLm9yZ2FuaXNtSWQgPT09ICd3aGFsZScgJiYgdGhpcy5zaXplTWV0ZXJzIDw9IDAuMSAmJiB0aGlzLnBoeXNpY3NTbmFwc2hvdC50aGVybWFsU3RhdGUgPT09ICdoeXBvdGhlcm1pYScpIHtcbiAgICAgICAgdGhpcy51bmxvY2tEaXNjb3ZlcnkoJ21vdXNlX3NpemVkX3doYWxlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrRGlzY292ZXJ5KGlkOiBEaXNjb3ZlcnlJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRpc2NvdmVyaWVzLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHNwZWMgPSBESVNDT1ZFUklFUy5maW5kKChkKSA9PiBkLmlkID09PSBpZCk7XG4gICAgaWYgKCFzcGVjKSByZXR1cm47XG4gICAgdGhpcy5kaXNjb3Zlcmllcy5wdXNoKGlkKTtcbiAgICB0aGlzLnNjb3JlICs9IHNwZWMucG9pbnRzO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2Rpc2NvdmVyeScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkRpc2NvdmVyeVVubG9ja2VkKGlkLCBzcGVjLnRpdGxlLCBzcGVjLnBvaW50cyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKHRoaXMucGh5c2ljc1NuYXBzaG90LCB7XG4gICAgICByYWluQWN0aXZlOiB0aGlzLnJhaW5BY3RpdmUsXG4gICAgICBiYXJyaWVyQWN0aXZlOiB0aGlzLmJhcnJpZXJBY3RpdmUsXG4gICAgICB0cmFwcGVkSW5XYXRlcjogdGhpcy50cmFwcGVkSW5XYXRlcixcbiAgICAgIGRpc2NvdmVyaWVzOiBbLi4udGhpcy5kaXNjb3Zlcmllc10sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuYm9uZUNyZWFrQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmJvbmVDcmVha0Nvb2xkb3duIC0gZHQpO1xuICAgIHRoaXMucGhhc2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMucGhhc2VDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLnBoYXNlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnBoYXNlRmxhc2ggLSBkdCAqIDIuMik7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgd2hlbiBwbGF5aW5nXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJEcm9wKCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5rZXlSICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVIpKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlUmFpbigpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2V5QiAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlCKSkge1xuICAgICAgICB0aGlzLnRvZ2dsZUJhcnJpZXIoKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbW92ZUxlZnQgPSAodGhpcy5rZXlMZWZ0Py5pc0Rvd24gPz8gZmFsc2UpIHx8ICh0aGlzLmtleUE/LmlzRG93biA/PyBmYWxzZSk7XG4gICAgICBjb25zdCBtb3ZlUmlnaHQgPSAodGhpcy5rZXlSaWdodD8uaXNEb3duID8/IGZhbHNlKSB8fCAodGhpcy5rZXlEPy5pc0Rvd24gPz8gZmFsc2UpO1xuICAgICAgaWYgKG1vdmVMZWZ0KSB7XG4gICAgICAgIHRoaXMub3JnVnggPSAtMjQwO1xuICAgICAgICB0aGlzLmF1dG9UZXN0QmFycmllckRpciA9IDA7XG4gICAgICB9IGVsc2UgaWYgKG1vdmVSaWdodCkge1xuICAgICAgICB0aGlzLm9yZ1Z4ID0gMjQwO1xuICAgICAgICB0aGlzLmF1dG9UZXN0QmFycmllckRpciA9IDA7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYXV0b1Rlc3RCYXJyaWVyRGlyICE9PSAwKSB7XG4gICAgICAgIHRoaXMub3JnVnggPSB0aGlzLmF1dG9UZXN0QmFycmllckRpciAqIDE5NTtcbiAgICAgIH0gZWxzZSBpZiAoIXRoaXMuaXNEcmFnZ2luZ09yZykge1xuICAgICAgICB0aGlzLm9yZ1Z4ICo9IE1hdGgucG93KDAuMDAxLCBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSG9yaXpvbnRhbCBtb3ZlbWVudCAmIE1hdHRlciBCYXJyaWVyIGNvbGxpc2lvbiAvIFF1YW50dW0gUGhhc2UtVGhyb3VnaFxuICAgIGNvbnN0IHByZXZYID0gdGhpcy5vcmdYO1xuICAgIHRoaXMub3JnWCArPSB0aGlzLm9yZ1Z4ICogZHQ7XG4gICAgY29uc3QgbWluWCA9IHRoaXMuY2hhbWJlckxlZnQgKyA1MjtcbiAgICBjb25zdCBtYXhYID0gdGhpcy5jaGFtYmVyUmlnaHQgLSA1MjtcbiAgICBpZiAodGhpcy5vcmdYIDwgbWluWCkge1xuICAgICAgdGhpcy5vcmdYID0gbWluWDtcbiAgICAgIHRoaXMub3JnVnggPSBNYXRoLm1heCgwLCB0aGlzLm9yZ1Z4KTtcbiAgICAgIGlmICh0aGlzLmF1dG9UZXN0QmFycmllckRpciA8IDApIHRoaXMuYXV0b1Rlc3RCYXJyaWVyRGlyID0gMDtcbiAgICB9IGVsc2UgaWYgKHRoaXMub3JnWCA+IG1heFgpIHtcbiAgICAgIHRoaXMub3JnWCA9IG1heFg7XG4gICAgICB0aGlzLm9yZ1Z4ID0gTWF0aC5taW4oMCwgdGhpcy5vcmdWeCk7XG4gICAgICBpZiAodGhpcy5hdXRvVGVzdEJhcnJpZXJEaXIgPiAwKSB0aGlzLmF1dG9UZXN0QmFycmllckRpciA9IDA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmFycmllckFjdGl2ZSkge1xuICAgICAgY29uc3QgY3Jvc3NlZFJpZ2h0ID0gcHJldlggPCB0aGlzLmJhcnJpZXJYICYmIHRoaXMub3JnWCA+PSB0aGlzLmJhcnJpZXJYIC0gMjg7XG4gICAgICBjb25zdCBjcm9zc2VkTGVmdCA9IHByZXZYID4gdGhpcy5iYXJyaWVyWCAmJiB0aGlzLm9yZ1ggPD0gdGhpcy5iYXJyaWVyWCArIDI4O1xuICAgICAgaWYgKGNyb3NzZWRSaWdodCB8fCBjcm9zc2VkTGVmdCkge1xuICAgICAgICBpZiAodGhpcy5waHlzaWNzU25hcHNob3QucXVhbnR1bVBoYXNlQWN0aXZlKSB7XG4gICAgICAgICAgLy8gUXVhbnR1bSBQaGFzZS1UaHJvdWdoIVxuICAgICAgICAgIGlmICh0aGlzLnBoYXNlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5waGFzZUNvb2xkb3duID0gMC44NTtcbiAgICAgICAgICAgIHRoaXMucGhhc2VGbGFzaCA9IDEuMDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3BoYXNlJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMuYmFycmllclgsIHRoaXMub3JnWSAtIDYwLCAxMTUsIDB4YTc4YmZhKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXModGhpcy5iYXJyaWVyWCwgdGhpcy5vcmdZIC0gNjAsIDE0LCAncGhhc2UnKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KCdRVUFOVFVNIFRVTk5FTElORyEnLCAnI2M0YjVmZCcpO1xuICAgICAgICAgICAgdGhpcy51bmxvY2tEaXNjb3ZlcnkoJ3F1YW50dW1fdHVubmVsaW5nJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIExldCBpdCBwYXNzIHNtb290aGx5IHBhc3QgYmFycmllciB0aGVuIHN0b3AgYXV0by1nbGlkZVxuICAgICAgICAgIGlmICh0aGlzLmF1dG9UZXN0QmFycmllckRpciA+IDAgJiYgdGhpcy5vcmdYID4gdGhpcy5iYXJyaWVyWCArIDc1KSB7XG4gICAgICAgICAgICB0aGlzLmF1dG9UZXN0QmFycmllckRpciA9IDA7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNvbGlkIGNvbGxpc2lvbiFcbiAgICAgICAgICB0aGlzLm9yZ1ggPSBjcm9zc2VkUmlnaHQgPyB0aGlzLmJhcnJpZXJYIC0gMzAgOiB0aGlzLmJhcnJpZXJYICsgMzA7XG4gICAgICAgICAgdGhpcy5vcmdWeCA9IGNyb3NzZWRSaWdodCA/IC0xMzAgOiAxMzA7XG4gICAgICAgICAgdGhpcy5hdXRvVGVzdEJhcnJpZXJEaXIgPSAwO1xuICAgICAgICAgIHRoaXMuc3F1YXNoWSA9IDEuMDg7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnaW1wYWN0X3NvZnQnLCB7IHZvbHVtZTogMC41NSwgcmF0ZTogMS4zNSB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRoaXMuYmFycmllclgsIHRoaXMub3JnWSAtIDU1LCA4LCAnc3BhcmsnKTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCgnQkxPQ0tFRCBcdTIwMTQgU0hSSU5LIFRPIFx1MjI2NCAyLjUgbW0nLCAnIzM4YmRmOCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgRHJvcCBUZXN0IHBoeXNpY3NcbiAgICBpZiAodGhpcy5kcm9wcGluZykge1xuICAgICAgY29uc3QgdnQgPSB0aGlzLnBoeXNpY3NTbmFwc2hvdC50ZXJtaW5hbFZlbG9jaXR5TXM7XG4gICAgICBjb25zdCBnID0gOS44MTtcbiAgICAgIC8vIFJlYWxpc3RpYyBhaXItZHJhZyBPREU6IGR2L2R0ID0gZyAqICgxIC0gKHYvdnQpXjIpXG4gICAgICBjb25zdCBhY2NlbCA9IGcgKiBNYXRoLm1heCgwLCAxIC0gTWF0aC5wb3codGhpcy5kcm9wU3BlZWRNcyAvIE1hdGgubWF4KDAuNSwgdnQpLCAyKSk7XG4gICAgICB0aGlzLmRyb3BTcGVlZE1zID0gTWF0aC5taW4odnQsIHRoaXMuZHJvcFNwZWVkTXMgKyBhY2NlbCAqIGR0ICogMi44KTtcblxuICAgICAgLy8gTWFwIHBoeXNpY2FsIGZhbGwgc3BlZWQgaW50byBkcmFtYXRpYywgcmVhZGFibGUgY2hhbWJlciBwaXhlbHMvc2VjXG4gICAgICBjb25zdCBweFBlclNlYyA9IDkwICsgTWF0aC5wb3codGhpcy5kcm9wU3BlZWRNcywgMC44MikgKiAyODtcbiAgICAgIHRoaXMub3JnVnkgPSBweFBlclNlYztcbiAgICAgIHRoaXMub3JnWSArPSB0aGlzLm9yZ1Z5ICogZHQ7XG5cbiAgICAgIGlmICh0aGlzLm9yZ1kgPj0gdGhpcy5mbG9vclkpIHtcbiAgICAgICAgdGhpcy5vcmdZID0gdGhpcy5mbG9vclk7XG4gICAgICAgIHRoaXMuZHJvcHBpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5vcmdWeSA9IDA7XG4gICAgICAgIHRoaXMuaGFuZGxlRHJvcEltcGFjdCh0aGlzLmRyb3BTcGVlZE1zKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMudHJhcHBlZEluV2F0ZXIpIHtcbiAgICAgIC8vIEJvYiBnZW50bHkgaW5zaWRlIGdpYW50IHN1cmZhY2UtdGVuc2lvbiBvcmJcbiAgICAgIHRoaXMud2F0ZXJUcmFwUHVsc2UgKz0gZHQgKiAzLjg7XG4gICAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5mbG9vclkgLSAzOCArIE1hdGguc2luKHRoaXMud2F0ZXJUcmFwUHVsc2UpICogMTI7XG4gICAgICB0aGlzLm9yZ1kgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5vcmdZLCB0YXJnZXRZLCBNYXRoLm1pbigxLCBkdCAqIDYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcmdZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMub3JnWSwgdGhpcy5mbG9vclksIE1hdGgubWluKDEsIGR0ICogMTIpKTtcbiAgICB9XG5cbiAgICAvLyBTcHJpbmd5IHNxdWFzaCAmIHN0cmV0Y2ggcmVjb3ZlcnlcbiAgICBjb25zdCB0YXJnZXRTcXVhc2ggPSB0aGlzLnBoeXNpY3NTbmFwc2hvdC5ib25lU3RhdGUgPT09ICdjb2xsYXBzZScgPyAwLjY2IDogdGhpcy5waHlzaWNzU25hcHNob3QuYm9uZVN0YXRlID09PSAnc3RyYWluJyA/IDAuODggOiAxLjA7XG4gICAgY29uc3Qgc3ByaW5nRiA9ICh0YXJnZXRTcXVhc2ggLSB0aGlzLnNxdWFzaFkpICogMTEwO1xuICAgIHRoaXMuc3F1YXNoVmVsID0gKHRoaXMuc3F1YXNoVmVsICsgc3ByaW5nRiAqIGR0KSAqIE1hdGgucG93KDAuMDIsIGR0KTtcbiAgICB0aGlzLnNxdWFzaFkgKz0gdGhpcy5zcXVhc2hWZWwgKiBkdDtcblxuICAgIC8vIFBlcmlvZGljIGJvbmUtc3RyYWluIGNyZWFrIGF1ZGlvIHdoZW4gaW4gY29sbGFwc2VcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoeXNpY3NTbmFwc2hvdC5ib25lU3RhdGUgPT09ICdjb2xsYXBzZScgJiYgdGhpcy5ib25lQ3JlYWtDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLmJvbmVDcmVha0Nvb2xkb3duID0gMi42O1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnYm9uZV9jcmVhaycsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRoaXMub3JnWCwgdGhpcy5vcmdZIC0gMjYsIDQsICdzcGFyaycpO1xuICAgIH1cblxuICAgIC8vIEFtYmllbnQgdGhlcm1hbCAmIHF1YW50dW0gcGFydGljbGVzXG4gICAgaWYgKHRoaXMucGh5c2ljc1NuYXBzaG90LnRoZXJtYWxTdGF0ZSA9PT0gJ2h5cG90aGVybWlhJyAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAxMSkge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aGlzLm9yZ1ggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01NSwgNTUpLCB0aGlzLm9yZ1kgLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIwLCAxMjApLCAxLCAnZnJvc3QnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGh5c2ljc1NuYXBzaG90LnRoZXJtYWxTdGF0ZSA9PT0gJ292ZXJoZWF0JyAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAxNCkge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aGlzLm9yZ1ggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01NSwgNTUpLCB0aGlzLm9yZ1kgLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDE1LCAxMTApLCAxLCAnaGVhdCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy5waHlzaWNzU25hcHNob3QucXVhbnR1bVBoYXNlQWN0aXZlICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDEwKSB7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRoaXMub3JnWCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTQ1LCA0NSksIHRoaXMub3JnWSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjAsIDEwMCksIDEsICdwaGFzZScpO1xuICAgIH1cblxuICAgIC8vIFJhaW5zdG9ybSBzaW11bGF0aW9uXG4gICAgdGhpcy51cGRhdGVSYWluKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVTaG9ja3dhdmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNhbGxvdXRzKGR0KTtcblxuICAgIC8vIFJlbmRlciBhbGwgdmlzdWFsIGxheWVyc1xuICAgIHRoaXMucmVuZGVyQ2hhbWJlckFuZE9yZ2FuaXNtKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURyb3BJbXBhY3QoaW1wYWN0U3BlZWRNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaGVhdnkgPSBpbXBhY3RTcGVlZE1zID49IDQyO1xuICAgIGNvbnN0IHRpbnlTYWZlID0gdGhpcy5zaXplTWV0ZXJzIDwgMC4wMTtcblxuICAgIGlmICh0aW55U2FmZSkge1xuICAgICAgdGhpcy5zcXVhc2hZID0gMC44NjtcbiAgICAgIHRoaXMuc3F1YXNoVmVsID0gMS42O1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnaW1wYWN0X3NvZnQnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5vcmdYLCB0aGlzLmZsb29yWSwgNTUsIDB4MmRkNGJmKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KGBTQUZFIExBTkRJTkcgKCR7aW1wYWN0U3BlZWRNcy50b0ZpeGVkKDEpfSBtL3MpYCwgJyMyZGQ0YmYnKTtcbiAgICAgIHRoaXMudW5sb2NrRGlzY292ZXJ5KCdmZWF0aGVyd2VpZ2h0X2ZhbGwnKTtcbiAgICB9IGVsc2UgaWYgKGhlYXZ5KSB7XG4gICAgICB0aGlzLnNxdWFzaFkgPSAwLjU2O1xuICAgICAgdGhpcy5zcXVhc2hWZWwgPSAzLjI7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdpbXBhY3RfaGVhdnknLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgTWF0aC5taW4oMC4wMTgsIDAuMDA1ICsgaW1wYWN0U3BlZWRNcyAqIDAuMDAwMDgpKTtcbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5vcmdYLCB0aGlzLmZsb29yWSwgMTcwLCAweGZiNzE4NSk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHRoaXMub3JnWCwgdGhpcy5mbG9vclkgLSA2LCAxNiwgJ3NwYXJrJyk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dChgTUFTU0lWRSBJTVBBQ1QgKCR7aW1wYWN0U3BlZWRNcy50b0ZpeGVkKDApfSBtL3MpIWAsICcjZmI3MTg1Jyk7XG4gICAgICBpZiAodGhpcy5zaXplTWV0ZXJzID49IDE1LjApIHtcbiAgICAgICAgdGhpcy51bmxvY2tEaXNjb3ZlcnkoJ2NvbG9zc2FsX2ltcGFjdCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNxdWFzaFkgPSAwLjc2O1xuICAgICAgdGhpcy5zcXVhc2hWZWwgPSAyLjQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdpbXBhY3Rfc29mdCcsIHsgdm9sdW1lOiAwLjcyLCByYXRlOiAwLjggfSk7XG4gICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMub3JnWCwgdGhpcy5mbG9vclksIDk1LCAweGZiYmYyNCk7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dChgSU1QQUNUOiAke2ltcGFjdFNwZWVkTXMudG9GaXhlZCgxKX0gbS9zYCwgJyNmYmJmMjQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSYWluKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yYWluQWN0aXZlKSB7XG4gICAgICAvLyBSZWFsIHJhaW5kcm9wIGRpYW1ldGVyIGlzIH4zIG1tOyByZW5kZXIgcHJvcG9ydGlvbmFsbHkgdG8gY2hhbWJlciBzY2FsZSFcbiAgICAgIGNvbnN0IGRyb3BsZXRTY2FsZVB4ID0gUGhhc2VyLk1hdGguQ2xhbXAoKDAuMDAzIC8gdGhpcy5zaXplTWV0ZXJzKSAqICh0aGlzLm9yZ0Jhc2VEaXNwbGF5SCAqIDAuNTUpLCAzLCAxMjApO1xuICAgICAgY29uc3Qgc3Bhd25SYXRlID0gZHJvcGxldFNjYWxlUHggPiAyOCA/IDIuMiA6IDI0O1xuICAgICAgdGhpcy5yYWluU3Bhd25BY2MgKz0gZHQgKiBzcGF3blJhdGU7XG5cbiAgICAgIHdoaWxlICh0aGlzLnJhaW5TcGF3bkFjYyA+PSAxKSB7XG4gICAgICAgIHRoaXMucmFpblNwYXduQWNjIC09IDE7XG4gICAgICAgIHRoaXMucmFpbmRyb3BzLnB1c2goe1xuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkJldHdlZW4oTWF0aC5yb3VuZCh0aGlzLmNoYW1iZXJMZWZ0ICsgMzApLCBNYXRoLnJvdW5kKHRoaXMuY2hhbWJlclJpZ2h0IC0gMzApKSxcbiAgICAgICAgICB5OiB0aGlzLmNoYW1iZXJUb3AgLSBkcm9wbGV0U2NhbGVQeCxcbiAgICAgICAgICB2eTogZHJvcGxldFNjYWxlUHggPiAyOCA/IFBoYXNlci5NYXRoLkJldHdlZW4oMTgwLCAyNjApIDogUGhhc2VyLk1hdGguQmV0d2Vlbig1MjAsIDc2MCksXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkJldHdlZW4oLTI1LCAyNSksXG4gICAgICAgICAgcmFkaXVzUHg6IGRyb3BsZXRTY2FsZVB4ICogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuODIsIDEuMTgpLFxuICAgICAgICAgIHdvYmJsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJhaW5kcm9wcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMucmFpbmRyb3BzW2ldO1xuICAgICAgZC55ICs9IGQudnkgKiBkdDtcbiAgICAgIGQueCArPSBkLnZ4ICogZHQ7XG4gICAgICBkLndvYmJsZVBoYXNlICs9IGR0ICogNjtcblxuICAgICAgLy8gQ2hlY2sgaW50ZXJhY3Rpb24gd2l0aCBvcmdhbmlzbVxuICAgICAgY29uc3Qgb3JnQ2VudGVyWSA9IHRoaXMub3JnWSAtIHRoaXMub3JnQmFzZURpc3BsYXlIICogMC4zNTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGQueCwgZC55LCB0aGlzLm9yZ1gsIG9yZ0NlbnRlclkpO1xuXG4gICAgICBpZiAodGhpcy5waHlzaWNzU25hcHNob3Quc3VyZmFjZVRlbnNpb25IYXphcmQgJiYgZC5yYWRpdXNQeCA+PSAyNCAmJiBkaXN0IDwgZC5yYWRpdXNQeCArIDMyKSB7XG4gICAgICAgIGlmICghdGhpcy50cmFwcGVkSW5XYXRlcikge1xuICAgICAgICAgIHRoaXMudHJhcHBlZEluV2F0ZXIgPSB0cnVlO1xuICAgICAgICAgIHRoaXMud2F0ZXJUcmFwUmFkaXVzID0gTWF0aC5tYXgoNzIsIE1hdGgubWluKDExNSwgZC5yYWRpdXNQeCAqIDEuMTUpKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdyYWluX3Bsb3AnLCB7IHZvbHVtZTogMC44NSwgcmF0ZTogMC43IH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5vcmdYLCBvcmdDZW50ZXJZLCAxMDUsIDB4MzhiZGY4KTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCgnVFJBUFBFRCBCWSBTVVJGQUNFIFRFTlNJT04hJywgJyMzOGJkZjgnKTtcbiAgICAgICAgICB0aGlzLnVubG9ja0Rpc2NvdmVyeSgnc3VyZmFjZV90ZW5zaW9uX3RyYXAnKTtcbiAgICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmFpbmRyb3BzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChkLnkgPj0gdGhpcy5mbG9vclkpIHtcbiAgICAgICAgaWYgKGQucmFkaXVzUHggPj0gMTYpIHtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGVzKGQueCwgdGhpcy5mbG9vclkgLSA0LCA0LCAnc3BsYXNoJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yYWluZHJvcHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXJ0aWNsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGtpbmQ6IEFtYmllbnRQYXJ0aWNsZVsna2luZCddKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JNYXA6IFJlY29yZDxBbWJpZW50UGFydGljbGVbJ2tpbmQnXSwgbnVtYmVyPiA9IHtcbiAgICAgIGZyb3N0OiAweDdkZDNmYyxcbiAgICAgIGhlYXQ6IDB4ZmI3MTg1LFxuICAgICAgc3Bhcms6IDB4ZmJiZjI0LFxuICAgICAgcGhhc2U6IDB4YzRiNWZkLFxuICAgICAgc3BsYXNoOiAweDM4YmRmOCxcbiAgICB9O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OlxuICAgICAgICAgIGtpbmQgPT09ICdmcm9zdCdcbiAgICAgICAgICAgID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yMiwgMjIpXG4gICAgICAgICAgICA6IGtpbmQgPT09ICdoZWF0J1xuICAgICAgICAgICAgICA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjgsIDI4KVxuICAgICAgICAgICAgICA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIwLCAxMjApLFxuICAgICAgICB2eTpcbiAgICAgICAgICBraW5kID09PSAnZnJvc3QnXG4gICAgICAgICAgICA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxOCwgNDgpXG4gICAgICAgICAgICA6IGtpbmQgPT09ICdoZWF0J1xuICAgICAgICAgICAgICA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtOTUsIC00MClcbiAgICAgICAgICAgICAgOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE1MCwgLTMwKSxcbiAgICAgICAgc2l6ZToga2luZCA9PT0gJ2hlYXQnID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQsIDkpIDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMsIDYpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC40NSwgMC45NSksXG4gICAgICAgIGNvbG9yOiBjb2xvck1hcFtraW5kXSxcbiAgICAgICAga2luZCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdzcGFyaycgfHwgcC5raW5kID09PSAnc3BsYXNoJykge1xuICAgICAgICBwLnZ5ICs9IDMyMCAqIGR0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaG9ja3dhdmUoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goeyB4LCB5LCByYWRpdXM6IDEwLCBtYXhSYWRpdXMsIGFscGhhOiAwLjksIGNvbG9yIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTaG9ja3dhdmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaG9ja3dhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgcy5yYWRpdXMgKz0gKHMubWF4UmFkaXVzIC0gcy5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA4KSArIDQwICogZHQ7XG4gICAgICBzLmFscGhhIC09IGR0ICogMi4xO1xuICAgICAgaWYgKHMuYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYWxsb3V0KG1lc3NhZ2U6IHN0cmluZywgY29sb3JIZXg6IHN0cmluZyk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZXhpc3Rpbmcgb2YgdGhpcy5jYWxsb3V0cykge1xuICAgICAgZXhpc3RpbmcudGV4dC55IC09IDI4O1xuICAgIH1cbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMub3JnWCwgTWF0aC5tYXgodGhpcy5jaGFtYmVyVG9wICsgNDQsIHRoaXMub3JnWSAtIHRoaXMub3JnQmFzZURpc3BsYXlIIC0gMjIpLCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsIDE4LCAzNiwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0OiB0LCB2eTogLTM0LCBsaWZlOiAwLCBtYXhMaWZlOiAxLjcgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbGxvdXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FsbG91dHNbaV07XG4gICAgICBjLmxpZmUgKz0gZHQ7XG4gICAgICBjLnRleHQueSArPSBjLnZ5ICogZHQ7XG4gICAgICBjLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGMubGlmZSAvIGMubWF4TGlmZSkpO1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgYy50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaGFtYmVyQW5kT3JnYW5pc20oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3JpZEdmeDtcbiAgICBjb25zdCByID0gdGhpcy5ydWxlckdmeDtcbiAgICBjb25zdCBmYiA9IHRoaXMuZnhCYWNrR2Z4O1xuICAgIGNvbnN0IGZmID0gdGhpcy5meEZyb250R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICByLmNsZWFyKCk7XG4gICAgZmIuY2xlYXIoKTtcbiAgICBmZi5jbGVhcigpO1xuXG4gICAgY29uc3QgY2hhbWJlclcgPSB0aGlzLmNoYW1iZXJSaWdodCAtIHRoaXMuY2hhbWJlckxlZnQ7XG4gICAgY29uc3QgY2hhbWJlckggPSB0aGlzLmZsb29yWSAtIHRoaXMuY2hhbWJlclRvcDtcblxuICAgIC8vIDEuIER5bmFtaWMgTG9nYXJpdGhtaWMgWm9vbWluZyBHcmlkXG4gICAgY29uc3QgbG9nVmFsID0gTWF0aC5sb2cxMCh0aGlzLnNpemVNZXRlcnMpO1xuICAgIGNvbnN0IGZyYWMgPSAoKGxvZ1ZhbCAlIDEpICsgMSkgJSAxOyAvLyAwLi4xIHdpdGhpbiBlYWNoIG9yZGVyIG9mIG1hZ25pdHVkZVxuICAgIGNvbnN0IG1ham9yU3RlcCA9IFBoYXNlci5NYXRoLkNsYW1wKDM2ICsgKDEgLSBmcmFjKSAqIDc2LCAzNiwgMTEyKTtcblxuICAgIGcuZmlsbFN0eWxlKDB4MDkxMTI0LCAwLjUyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmNoYW1iZXJMZWZ0LCB0aGlzLmNoYW1iZXJUb3AsIGNoYW1iZXJXLCBjaGFtYmVySCwgMTIpO1xuXG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMTIpO1xuICAgIGZvciAobGV0IHggPSB0aGlzLmNoYW1iZXJMZWZ0OyB4IDw9IHRoaXMuY2hhbWJlclJpZ2h0OyB4ICs9IG1ham9yU3RlcCkge1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCB0aGlzLmNoYW1iZXJUb3AsIHgsIHRoaXMuZmxvb3JZKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IHRoaXMuZmxvb3JZOyB5ID49IHRoaXMuY2hhbWJlclRvcDsgeSAtPSBtYWpvclN0ZXApIHtcbiAgICAgIGcubGluZUJldHdlZW4odGhpcy5jaGFtYmVyTGVmdCwgeSwgdGhpcy5jaGFtYmVyUmlnaHQsIHkpO1xuICAgIH1cblxuICAgIC8vIENoYW1iZXIgZnJhbWUgJiBsYXNlciBmbG9vciBkZWNrXG4gICAgZy5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuNDIpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5jaGFtYmVyTGVmdCwgdGhpcy5jaGFtYmVyVG9wLCBjaGFtYmVyVywgY2hhbWJlckgsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDJkZDRiZiwgMC45KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHRoaXMuY2hhbWJlckxlZnQgKyAyLCB0aGlzLmZsb29yWSwgdGhpcy5jaGFtYmVyUmlnaHQgLSAyLCB0aGlzLmZsb29yWSk7XG5cbiAgICAvLyAyLiBMZWZ0IFZlcnRpY2FsIFByZWNpc2lvbiBMYXNlciBSdWxlclxuICAgIGNvbnN0IHJ1bGVyWCA9IHRoaXMuY2hhbWJlckxlZnQgLSAxMDtcbiAgICByLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC43NSk7XG4gICAgci5saW5lQmV0d2VlbihydWxlclgsIHRoaXMuY2hhbWJlclRvcCArIDEwLCBydWxlclgsIHRoaXMuZmxvb3JZKTtcblxuICAgIC8vIFNjYWxlIHBpeGVscy1wZXItbWV0ZXIgc28gdGhlIG9yZ2FuaXNtIGFsd2F5cyBmaXRzIGNsZWFubHkgd2hpbGUgdGhlIHdvcmxkIHNjYWxlcyBhcm91bmQgaXRcbiAgICBjb25zdCBvcmdWaXN1YWxIID0gdGhpcy5vcmdCYXNlRGlzcGxheUg7XG4gICAgY29uc3QgcHhQZXJNZXRlciA9IG9yZ1Zpc3VhbEggLyB0aGlzLnNpemVNZXRlcnM7XG5cbiAgICBjb25zdCB0aWNrUmF0aW9zID0gWzAsIDAuNSwgMS4wLCAxLjUsIDIuMF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnJ1bGVyTGFiZWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCByYXRpbyA9IHRpY2tSYXRpb3NbaV07XG4gICAgICBjb25zdCB0eSA9IHRoaXMuZmxvb3JZIC0gcmF0aW8gKiBvcmdWaXN1YWxIO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5ydWxlckxhYmVsc1tpXTtcbiAgICAgIGlmICh0eSA+PSB0aGlzLmNoYW1iZXJUb3AgKyAxNCAmJiB0eSA8PSB0aGlzLmZsb29yWSArIDIpIHtcbiAgICAgICAgci5saW5lU3R5bGUoMiwgMHgyZGQ0YmYsIDAuODUpO1xuICAgICAgICByLmxpbmVCZXR3ZWVuKHJ1bGVyWCAtIDgsIHR5LCBydWxlclggKyA0LCB0eSk7XG4gICAgICAgIGxibC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24oMTAsIHR5KTtcbiAgICAgICAgbGJsLnNldFRleHQocmF0aW8gPT09IDAgPyAnMCcgOiBmb3JtYXRTaXplKHRoaXMuc2l6ZU1ldGVycyAqIHJhdGlvKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsYmwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gUmVhbC1Xb3JsZCBTY2FsZSBSZWZlcmVuY2UgU2lsaG91ZXR0ZSAoc3VidGxlIGZsYXQtdmVjdG9yIGNvbXBhcmlzb24gYmFyIG9uIGxlZnQpXG4gICAgY29uc3QgcmVmT2JqZWN0czogQXJyYXk8eyBuYW1lOiBzdHJpbmc7IG1ldGVyczogbnVtYmVyIH0+ID0gW1xuICAgICAgeyBuYW1lOiAnMyBtbSBSYWluZHJvcCcsIG1ldGVyczogMC4wMDMgfSxcbiAgICAgIHsgbmFtZTogJzEwIGNtIENvZmZlZSBDdXAnLCBtZXRlcnM6IDAuMSB9LFxuICAgICAgeyBuYW1lOiAnMS44IG0gTGFiIERvb3InLCBtZXRlcnM6IDEuOCB9LFxuICAgICAgeyBuYW1lOiAnMTIgbSBDaXR5IEJ1cycsIG1ldGVyczogMTIuMCB9LFxuICAgIF07XG4gICAgbGV0IGJlc3RSZWYgPSByZWZPYmplY3RzWzBdO1xuICAgIGxldCBiZXN0RGlmZiA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgcmVmIG9mIHJlZk9iamVjdHMpIHtcbiAgICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyhNYXRoLmxvZzEwKHJlZi5tZXRlcnMpIC0gbG9nVmFsKTtcbiAgICAgIGlmIChkaWZmIDwgYmVzdERpZmYpIHtcbiAgICAgICAgYmVzdERpZmYgPSBkaWZmO1xuICAgICAgICBiZXN0UmVmID0gcmVmO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCByZWZQeEggPSBQaGFzZXIuTWF0aC5DbGFtcChiZXN0UmVmLm1ldGVycyAqIHB4UGVyTWV0ZXIsIDE0LCBjaGFtYmVySCAtIDM2KTtcbiAgICBjb25zdCByZWZYID0gdGhpcy5jaGFtYmVyTGVmdCArIDUyO1xuICAgIGZiLmxpbmVTdHlsZSgxLjUsIDB4OTRhM2I4LCAwLjQ1KTtcbiAgICBmYi5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMDgpO1xuICAgIGZiLmZpbGxSb3VuZGVkUmVjdChyZWZYIC0gMTgsIHRoaXMuZmxvb3JZIC0gcmVmUHhILCAzNiwgcmVmUHhILCA2KTtcbiAgICBmYi5zdHJva2VSb3VuZGVkUmVjdChyZWZYIC0gMTgsIHRoaXMuZmxvb3JZIC0gcmVmUHhILCAzNiwgcmVmUHhILCA2KTtcbiAgICB0aGlzLnJlZkxhYmVsVGV4dC5zZXRQb3NpdGlvbihyZWZYLCB0aGlzLmZsb29yWSAtIHJlZlB4SCAtIDUpO1xuICAgIHRoaXMucmVmTGFiZWxUZXh0LnNldFRleHQoYmVzdFJlZi5uYW1lKTtcblxuICAgIC8vIDQuIE9yZ2FuaXNtIFBvc2l0aW9uaW5nLCBCcmVhdGhpbmcsIFNoaXZlciwgQm9uZSBCdWNrbGUsIGFuZCBRdWFudHVtIEVjaG9lc1xuICAgIGNvbnN0IHNwZWMgPSBPUkdBTklTTV9NQVBbdGhpcy5vcmdhbmlzbUlkXTtcbiAgICBjb25zdCB0ZXhIID0gdGhpcy5vcmdhbmlzbVNwcml0ZS5oZWlnaHQgfHwgNTEyO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IG9yZ1Zpc3VhbEggLyB0ZXhIO1xuICAgIGNvbnN0IGJyZWF0aGUgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy4xKSAqIDAuMDE1O1xuXG4gICAgbGV0IGppdHRlclggPSAwO1xuICAgIGxldCBqaXR0ZXJZID0gMDtcbiAgICBsZXQgdGlsdCA9IDA7XG4gICAgaWYgKHRoaXMucGh5c2ljc1NuYXBzaG90LmJvbmVTdGF0ZSA9PT0gJ2NvbGxhcHNlJykge1xuICAgICAgaml0dGVyWCA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDQ4KSAqIDMuMjtcbiAgICAgIHRpbHQgPSAwLjA5ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTEpICsgMC4wNjtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGh5c2ljc1NuYXBzaG90LmJvbmVTdGF0ZSA9PT0gJ3N0cmFpbicpIHtcbiAgICAgIGppdHRlclggPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzMikgKiAxLjQ7XG4gICAgfVxuICAgIGlmICh0aGlzLnBoeXNpY3NTbmFwc2hvdC50aGVybWFsU3RhdGUgPT09ICdoeXBvdGhlcm1pYScpIHtcbiAgICAgIGppdHRlclggKz0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNTUpICogMi4yO1xuICAgIH1cblxuICAgIGNvbnN0IHNjYWxlWCA9IGJhc2VTY2FsZSAqICgyIC0gdGhpcy5zcXVhc2hZICogMC45NSkgKiAodGhpcy5waHlzaWNzU25hcHNob3QuYm9uZVN0YXRlID09PSAnY29sbGFwc2UnID8gMS4xNCA6IDEpO1xuICAgIGNvbnN0IHNjYWxlWSA9IGJhc2VTY2FsZSAqIHRoaXMuc3F1YXNoWSAqIGJyZWF0aGU7XG5cbiAgICB0aGlzLm9yZ2FuaXNtU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMub3JnWCArIGppdHRlclgsIHRoaXMub3JnWSArIGppdHRlclkpO1xuICAgIHRoaXMub3JnYW5pc21TcHJpdGUuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMub3JnYW5pc21TcHJpdGUuc2V0Um90YXRpb24odGlsdCk7XG5cbiAgICAvLyBUaGVybWFsICYgUXVhbnR1bSB2aXN1YWwgdGludCAvIGF1cmFzXG4gICAgY29uc3Qgb3JnQ2VudGVyWSA9IHRoaXMub3JnWSAtIG9yZ1Zpc3VhbEggKiAwLjQyO1xuICAgIGlmICh0aGlzLnBoeXNpY3NTbmFwc2hvdC50aGVybWFsU3RhdGUgPT09ICdoeXBvdGhlcm1pYScpIHtcbiAgICAgIHRoaXMub3JnYW5pc21TcHJpdGUuc2V0VGludCgweDkzYzVmZCk7XG4gICAgICBmYi5saW5lU3R5bGUoMi41LCAweDM4YmRmOCwgMC40NSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUpICogMC4xNSk7XG4gICAgICBmYi5zdHJva2VDaXJjbGUodGhpcy5vcmdYLCBvcmdDZW50ZXJZLCBvcmdWaXN1YWxIICogMC41Mik7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoeXNpY3NTbmFwc2hvdC50aGVybWFsU3RhdGUgPT09ICdvdmVyaGVhdCcpIHtcbiAgICAgIHRoaXMub3JnYW5pc21TcHJpdGUuc2V0VGludCgweGZkYTRhZik7XG4gICAgICBmYi5maWxsU3R5bGUoMHhmYjcxODUsIDAuMTMgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA4KSAqIDAuMDUpO1xuICAgICAgZmIuZmlsbENpcmNsZSh0aGlzLm9yZ1gsIG9yZ0NlbnRlclksIG9yZ1Zpc3VhbEggKiAwLjU2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcmdhbmlzbVNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9XG5cbiAgICAvLyBRdWFudHVtIHBoYXNlIGdob3N0IGVjaG9lc1xuICAgIGlmICh0aGlzLnBoeXNpY3NTbmFwc2hvdC5xdWFudHVtUGhhc2VBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA5KSAqIDE4O1xuICAgICAgdGhpcy5vcmdhbmlzbVNwcml0ZS5zZXRBbHBoYSgwLjgyICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTYpICogMC4xMik7XG4gICAgICB0aGlzLnBoYXNlRWNobzFcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMub3JnWCAtIDE2IC0gd2F2ZSAqIDAuNSwgdGhpcy5vcmdZKVxuICAgICAgICAuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpXG4gICAgICAgIC5zZXRUaW50KDB4YTc4YmZhKVxuICAgICAgICAuc2V0QWxwaGEoMC4zMiArIHRoaXMucGhhc2VGbGFzaCAqIDAuMzUpO1xuICAgICAgdGhpcy5waGFzZUVjaG8yXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLm9yZ1ggKyAxNiArIHdhdmUgKiAwLjUsIHRoaXMub3JnWSlcbiAgICAgICAgLnNldFNjYWxlKHNjYWxlWCwgc2NhbGVZKVxuICAgICAgICAuc2V0VGludCgweDM4YmRmOClcbiAgICAgICAgLnNldEFscGhhKDAuMjggKyB0aGlzLnBoYXNlRmxhc2ggKiAwLjM1KTtcblxuICAgICAgLy8gV2F2ZS1mdW5jdGlvbiByaW5nc1xuICAgICAgZmIubGluZVN0eWxlKDIsIDB4YTc4YmZhLCAwLjU1KTtcbiAgICAgIGZiLnN0cm9rZUNpcmNsZSh0aGlzLm9yZ1gsIG9yZ0NlbnRlclksIG9yZ1Zpc3VhbEggKiAoMC40OCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDYpICogMC4wNSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9yZ2FuaXNtU3ByaXRlLnNldEFscGhhKDEpO1xuICAgICAgdGhpcy5waGFzZUVjaG8xLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5waGFzZUVjaG8yLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDUuIFByZWNpc2lvbiBMYXNlciBDYWxpcGVyIGJyYWNrZXRpbmcgdGhlIG9yZ2FuaXNtXG4gICAgY29uc3QgY2FsaXBlclRvcCA9IHRoaXMub3JnWSAtIG9yZ1Zpc3VhbEggKiB0aGlzLnNxdWFzaFk7XG4gICAgY29uc3QgY2FsaXBlclggPSB0aGlzLm9yZ1ggKyBvcmdWaXN1YWxIICogMC41NTtcbiAgICByLmxpbmVTdHlsZSgxLjUsIHNwZWMuYWNjZW50SW50LCAwLjg1KTtcbiAgICByLmxpbmVCZXR3ZWVuKGNhbGlwZXJYLCBjYWxpcGVyVG9wLCBjYWxpcGVyWCwgdGhpcy5mbG9vclkpO1xuICAgIHIubGluZUJldHdlZW4oY2FsaXBlclggLSA4LCBjYWxpcGVyVG9wLCBjYWxpcGVyWCArIDgsIGNhbGlwZXJUb3ApO1xuICAgIHIubGluZUJldHdlZW4oY2FsaXBlclggLSA4LCB0aGlzLmZsb29yWSwgY2FsaXBlclggKyA4LCB0aGlzLmZsb29yWSk7XG4gICAgdGhpcy5jYWxpcGVyVGV4dC5zZXRQb3NpdGlvbih0aGlzLm9yZ1gsIE1hdGgubWF4KHRoaXMuY2hhbWJlclRvcCArIDI2LCBjYWxpcGVyVG9wIC0gMTApKTtcbiAgICB0aGlzLmNhbGlwZXJUZXh0LnNldFRleHQoZm9ybWF0U2l6ZSh0aGlzLnNpemVNZXRlcnMpKTtcblxuICAgIC8vIERyb3AgdmVsb2NpdHkgYmFkZ2UgJiBhaXItZHJhZyBsaW5lc1xuICAgIGlmICh0aGlzLmRyb3BwaW5nKSB7XG4gICAgICB0aGlzLmRyb3BTcGVlZFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuZHJvcFNwZWVkVGV4dC5zZXRQb3NpdGlvbih0aGlzLm9yZ1ggKyA2NCwgb3JnQ2VudGVyWSk7XG4gICAgICB0aGlzLmRyb3BTcGVlZFRleHQuc2V0VGV4dChgXHUyMTkzICR7dGhpcy5kcm9wU3BlZWRNcy50b0ZpeGVkKDEpfSBtL3NgKTtcblxuICAgICAgZmYubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjU1KTtcbiAgICAgIGZvciAobGV0IGkgPSAtMjsgaSA8PSAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgbHggPSB0aGlzLm9yZ1ggKyBpICogMjQ7XG4gICAgICAgIGNvbnN0IGxlbiA9IDE4ICsgdGhpcy5waHlzaWNzU25hcHNob3QudGVybWluYWxWZWxvY2l0eVJhdGlvICogNDg7XG4gICAgICAgIGZmLmxpbmVCZXR3ZWVuKGx4LCBjYWxpcGVyVG9wIC0gNiwgbHgsIGNhbGlwZXJUb3AgLSA2IC0gbGVuKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcm9wU3BlZWRUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDYuIEJvbmUtQ3J1c2ggRnJhY3R1cmUgQm9sdHMgb24gQ29sbGFwc2VcbiAgICBpZiAodGhpcy5waHlzaWNzU25hcHNob3QuYm9uZVN0YXRlID09PSAnY29sbGFwc2UnKSB7XG4gICAgICBmZi5saW5lU3R5bGUoMi41LCAweGZiNzE4NSwgMC45Mik7XG4gICAgICBjb25zdCBieCA9IHRoaXMub3JnWDtcbiAgICAgIGNvbnN0IGJ5ID0gdGhpcy5vcmdZIC0gb3JnVmlzdWFsSCAqIDAuMjI7XG4gICAgICBmZi5iZWdpblBhdGgoKTtcbiAgICAgIGZmLm1vdmVUbyhieCAtIDIyLCBieSAtIDE2KTtcbiAgICAgIGZmLmxpbmVUbyhieCAtIDYsIGJ5KTtcbiAgICAgIGZmLmxpbmVUbyhieCAtIDE0LCBieSArIDEyKTtcbiAgICAgIGZmLmxpbmVUbyhieCArIDIsIGJ5ICsgMjQpO1xuICAgICAgZmYuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBmZi5iZWdpblBhdGgoKTtcbiAgICAgIGZmLm1vdmVUbyhieCArIDI0LCBieSAtIDEyKTtcbiAgICAgIGZmLmxpbmVUbyhieCArIDgsIGJ5ICsgNCk7XG4gICAgICBmZi5saW5lVG8oYnggKyAxNiwgYnkgKyAxNik7XG4gICAgICBmZi5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gNy4gTWF0dGVyIEJhcnJpZXIgKGZvciBNaWNyb3Njb3BpYyBQaGFzZS1UaHJvdWdoKVxuICAgIGlmICh0aGlzLmJhcnJpZXJBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGJDb2xvciA9IHRoaXMucGh5c2ljc1NuYXBzaG90LnF1YW50dW1QaGFzZUFjdGl2ZSA/IDB4YTc4YmZhIDogMHgzOGJkZjg7XG4gICAgICBmZi5maWxsU3R5bGUoYkNvbG9yLCAwLjE2ICsgdGhpcy5waGFzZUZsYXNoICogMC4yNSk7XG4gICAgICBmZi5maWxsUmVjdCh0aGlzLmJhcnJpZXJYIC0gOSwgdGhpcy5jaGFtYmVyVG9wICsgMTQsIDE4LCBjaGFtYmVySCAtIDE2KTtcbiAgICAgIGZmLmxpbmVTdHlsZSgyLjUsIGJDb2xvciwgMC45Mik7XG4gICAgICBmZi5saW5lQmV0d2Vlbih0aGlzLmJhcnJpZXJYLCB0aGlzLmNoYW1iZXJUb3AgKyAxNCwgdGhpcy5iYXJyaWVyWCwgdGhpcy5mbG9vclkpO1xuICAgICAgdGhpcy5iYXJyaWVyTGFiZWxUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmJhcnJpZXJMYWJlbFRleHQuc2V0UG9zaXRpb24odGhpcy5iYXJyaWVyWCwgdGhpcy5jaGFtYmVyVG9wICsgMzApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJhcnJpZXJMYWJlbFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gUmFpbnN0b3JtIERyb3BsZXRzICYgR2lhbnQgU3VyZmFjZS1UZW5zaW9uIFdhdGVyIFRyYXAgT3JiXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMucmFpbmRyb3BzKSB7XG4gICAgICBpZiAoZC5yYWRpdXNQeCA8IDEwKSB7XG4gICAgICAgIGZmLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC42NSk7XG4gICAgICAgIGZmLmxpbmVCZXR3ZWVuKGQueCwgZC55IC0gZC5yYWRpdXNQeCAqIDIuMiwgZC54LCBkLnkgKyBkLnJhZGl1c1B4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHJ4ID0gZC5yYWRpdXNQeCAqICgxICsgTWF0aC5zaW4oZC53b2JibGVQaGFzZSkgKiAwLjA4KTtcbiAgICAgICAgY29uc3QgcnkgPSBkLnJhZGl1c1B4ICogKDEgLSBNYXRoLnNpbihkLndvYmJsZVBoYXNlKSAqIDAuMDgpO1xuICAgICAgICBmZi5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMzQpO1xuICAgICAgICBmZi5maWxsRWxsaXBzZShkLngsIGQueSwgcnggKiAyLCByeSAqIDIpO1xuICAgICAgICBmZi5saW5lU3R5bGUoMi41LCAweDdkZDNmYywgMC44NSk7XG4gICAgICAgIGZmLnN0cm9rZUVsbGlwc2UoZC54LCBkLnksIHJ4ICogMiwgcnkgKiAyKTtcbiAgICAgICAgZmYuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQ1KTtcbiAgICAgICAgZmYuZmlsbENpcmNsZShkLnggLSByeCAqIDAuMzIsIGQueSAtIHJ5ICogMC4zMiwgTWF0aC5tYXgoMywgcnggKiAwLjE4KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHJhcHBlZEluV2F0ZXIpIHtcbiAgICAgIGNvbnN0IHJ4ID0gdGhpcy53YXRlclRyYXBSYWRpdXMgKiAoMSArIE1hdGguc2luKHRoaXMud2F0ZXJUcmFwUHVsc2UgKiAxLjQpICogMC4wNik7XG4gICAgICBjb25zdCByeSA9IHRoaXMud2F0ZXJUcmFwUmFkaXVzICogKDEgLSBNYXRoLnNpbih0aGlzLndhdGVyVHJhcFB1bHNlICogMS40KSAqIDAuMDYpO1xuICAgICAgZmYuZmlsbFN0eWxlKDB4MGVhNWU5LCAwLjM4KTtcbiAgICAgIGZmLmZpbGxFbGxpcHNlKHRoaXMub3JnWCwgb3JnQ2VudGVyWSwgcnggKiAyLCByeSAqIDIpO1xuICAgICAgZmYubGluZVN0eWxlKDMsIDB4YmFlNmZkLCAwLjkpO1xuICAgICAgZmYuc3Ryb2tlRWxsaXBzZSh0aGlzLm9yZ1gsIG9yZ0NlbnRlclksIHJ4ICogMiwgcnkgKiAyKTtcbiAgICAgIGZmLmZpbGxTdHlsZSgweGZmZmZmZiwgMC41KTtcbiAgICAgIGZmLmZpbGxFbGxpcHNlKHRoaXMub3JnWCAtIHJ4ICogMC4zNCwgb3JnQ2VudGVyWSAtIHJ5ICogMC4zNCwgcnggKiAwLjM4LCByeSAqIDAuMjIpO1xuICAgIH1cblxuICAgIC8vIDkuIFBhcnRpY2xlcyAmIFNob2Nrd2F2ZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGZmLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBmZi5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAoMC40ICsgYWxwaGEgKiAwLjYpKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hvY2t3YXZlcykge1xuICAgICAgZmYubGluZVN0eWxlKDMsIHMuY29sb3IsIHMuYWxwaGEpO1xuICAgICAgZmYuc3Ryb2tlRWxsaXBzZShzLngsIHMueSwgcy5yYWRpdXMgKiAyLCBzLnJhZGl1cyAqIDAuNTIpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FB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
