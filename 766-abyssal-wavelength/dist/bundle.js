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

  // ../tmp/pf-build-phaser-shim-VIOal6/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VIOal6/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
    bgm: "assets/audio/abyssal_bgm.mp3",
    tune: "assets/audio/sfx_tune.wav",
    flash: "assets/audio/sfx_flash.wav",
    pickup: "assets/audio/sfx_pickup.wav",
    repair: "assets/audio/sfx_repair.wav",
    damage: "assets/audio/sfx_damage.wav",
    pressure: "assets/audio/sfx_pressure.wav",
    surge: "assets/audio/sfx_surge.wav",
    zone: "assets/audio/sfx_zone.wav"
  };
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    lastTuneSynthMs = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.65,
        muteStorageKey: "abyssal_wavelength_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    playTune(nm) {
      const rate = 0.78 + (nm - 450) / 250 * 0.55;
      this.audio.playSfx("tune", { volume: 0.36, rate, minGapMs: 85 });
      const nowMs = performance.now();
      if (nowMs - this.lastTuneSynthMs < 85) return;
      this.lastTuneSynthMs = nowMs;
      const ctx = this.audio.context;
      const gainBus = this.audio.sfxGain;
      if (!ctx || !gainBus || this.audio.isMuted()) return;
      try {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        const freq = 640 - (nm - 450) / 250 * 320;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        env.gain.setValueAtTime(1e-4, ctx.currentTime);
        env.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.015);
        env.gain.exponentialRampToValueAtTime(1e-4, ctx.currentTime + 0.11);
        osc.connect(env);
        env.connect(gainBus);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } catch {
      }
    }
    playFlash() {
      this.audio.playSfx("flash", { volume: 0.72, jitter: 0.04, minGapMs: 250 });
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.58, jitter: 0.06, minGapMs: 90 });
    }
    playRepair() {
      this.audio.playSfx("repair", { volume: 0.62, jitter: 0.04, minGapMs: 120 });
    }
    playDamage() {
      this.audio.playSfx("damage", { volume: 0.75, jitter: 0.05, minGapMs: 180 });
    }
    playPressureCreak() {
      this.audio.playSfx("pressure", { volume: 0.45, jitter: 0.08, minGapMs: 900 });
    }
    playSurge() {
      this.audio.playSfx("surge", { volume: 0.6, jitter: 0.05, minGapMs: 800 });
    }
    playZonePing() {
      this.audio.playSfx("zone", { volume: 0.58, minGapMs: 500 });
    }
  };
  var gameAudio = new GameAudio();

  // src/scenes/BootScene.ts
  var ANIM_PACKS = [
    "sub_swim",
    "lanternfish_swim",
    "hatchetfish_swim",
    "viperfish_swim",
    "viperfish_lunge",
    "squid_swim",
    "siphonophore_drift"
  ];
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      this.load.image("ocean_bg", "assets/backgrounds/ocean_bg.png");
      this.load.image("ocean_mid_layer", "assets/backgrounds/ocean_mid_layer.png");
      this.load.image("bio_gel", "assets/sprites/bio_gel.png");
      this.load.image("plankton_bloom", "assets/sprites/plankton_bloom.png");
      this.load.image("submersible_idle", "assets/submersible_idle.png");
      this.load.image("lanternfish_idle", "assets/lanternfish_idle.png");
      this.load.image("hatchetfish_idle", "assets/hatchetfish_idle.png");
      this.load.image("viperfish_idle", "assets/viperfish_idle.png");
      this.load.image("squid_idle", "assets/squid_idle.png");
      this.load.image("siphonophore_idle", "assets/siphonophore_idle.png");
      for (const anim of ANIM_PACKS) {
        this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
      }
      void gameAudio.preload();
    }
    create() {
      if (!this.textures.exists("soft_dot")) {
        const tex = this.textures.createCanvas("soft_dot", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.4, "rgba(180,245,255,0.65)");
          grad.addColorStop(1, "rgba(56,232,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      const startGameScene = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startGameScene, startGameScene);
      } else {
        startGameScene();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var MAX_DEPTH = 11e3;
  var OCEAN_ZONES = [
    {
      id: "epipelagic",
      name: "EPIPELAGIC",
      minDepth: 0,
      maxDepth: 200,
      bgTint: 3901142,
      ambientAlpha: 0.08,
      sunRaysAlpha: 0.34,
      pressureFactor: 0.65,
      scrollSpeed: 135,
      descentRate: 36
    },
    {
      id: "twilight",
      name: "TWILIGHT ZONE",
      minDepth: 200,
      maxDepth: 1e3,
      bgTint: 2113672,
      ambientAlpha: 0.24,
      sunRaysAlpha: 0.08,
      pressureFactor: 0.85,
      scrollSpeed: 155,
      descentRate: 62
    },
    {
      id: "midnight",
      name: "MIDNIGHT ZONE",
      minDepth: 1e3,
      maxDepth: 4e3,
      bgTint: 1055818,
      ambientAlpha: 0.42,
      sunRaysAlpha: 0,
      pressureFactor: 1.05,
      scrollSpeed: 175,
      descentRate: 115
    },
    {
      id: "abyssal",
      name: "ABYSSAL ZONE",
      minDepth: 4e3,
      maxDepth: 6500,
      bgTint: 593451,
      ambientAlpha: 0.56,
      sunRaysAlpha: 0,
      pressureFactor: 1.25,
      scrollSpeed: 192,
      descentRate: 145
    },
    {
      id: "mariana",
      name: "MARIANA TRENCH",
      minDepth: 6500,
      maxDepth: MAX_DEPTH,
      bgTint: 395036,
      ambientAlpha: 0.68,
      sunRaysAlpha: 0,
      pressureFactor: 1.48,
      scrollSpeed: 210,
      descentRate: 180
    }
  ];
  var OPTICS = {
    MIN_NM: 450,
    MAX_NM: 700,
    BLUE_DEFAULT: 470,
    DRIFT_DEFAULT: 550,
    RED_DEFAULT: 675,
    FLASH_COOLDOWN: 3.4,
    FLASH_ENERGY_COST: 14,
    FLASH_RADIUS: 340,
    SCAN_RANGE: 350,
    SCAN_CONE_HALF_ANGLE: 0.46
  };
  function getZoneForDepth(depth) {
    for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
      if (depth >= OCEAN_ZONES[i].minDepth) {
        return OCEAN_ZONES[i];
      }
    }
    return OCEAN_ZONES[0];
  }
  function classifyWavelength(nm) {
    if (nm <= 505) return "blue";
    if (nm >= 615) return "red";
    return "drift";
  }
  function wavelengthToColorHex(nm) {
    const mode = classifyWavelength(nm);
    if (mode === "blue") return "#38b6ff";
    if (mode === "red") return "#ff3855";
    return "#2ee6a6";
  }
  function wavelengthToColorInt(nm) {
    const mode = classifyWavelength(nm);
    if (mode === "blue") return 3716863;
    if (mode === "red") return 16726101;
    return 3073702;
  }

  // src/ui/OscilloscopeHud.ts
  var OscilloscopeHud = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.depthVal = document.getElementById("depth-value");
      this.zoneBadge = document.getElementById("zone-badge");
      this.depthFill = document.getElementById("depth-progress-fill");
      this.pressureReadout = document.getElementById("pressure-readout");
      this.scoreReadout = document.getElementById("score-readout");
      this.lipidPct = document.getElementById("lipid-pct");
      this.lipidFill = document.getElementById("lipid-fill");
      this.energyPct = document.getElementById("energy-pct");
      this.energyFill = document.getElementById("energy-fill");
      this.alertBanner = document.getElementById("alert-banner");
      this.oscCanvas = document.getElementById("osc-canvas");
      this.oscCtx = this.oscCanvas.getContext("2d");
      this.oscNmReadout = document.getElementById("osc-nm-readout");
      this.oscModeTag = document.getElementById("osc-mode-tag");
      this.oscSlider = document.getElementById("osc-slider");
      this.btnBlue = document.getElementById("btn-mode-blue");
      this.btnDrift = document.getElementById("btn-mode-drift");
      this.btnRed = document.getElementById("btn-mode-red");
      this.flashBtn = document.getElementById("flash-btn");
      this.flashSub = document.getElementById("flash-sub");
      this.flashCdBar = document.getElementById("flash-cd-bar");
      this.btnMute = document.getElementById("btn-mute");
      this.titleModal = document.getElementById("title-modal");
      this.btnStart = document.getElementById("btn-start");
      this.titleBest = document.getElementById("title-best");
      this.titleControlsCopy = document.getElementById("title-controls-copy");
      this.pauseModal = document.getElementById("pause-modal");
      this.endModal = document.getElementById("end-modal");
      this.endEyebrow = document.getElementById("end-eyebrow");
      this.endTitle = document.getElementById("end-title");
      this.endSubtitle = document.getElementById("end-subtitle");
      this.endDepth = document.getElementById("end-depth");
      this.endScore = document.getElementById("end-score");
      this.endScans = document.getElementById("end-scans");
      this.endBest = document.getElementById("end-best");
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      if (this.isCoarse) {
        this.titleControlsCopy.innerHTML = "<strong>Drag Anywhere</strong> Steer &nbsp;&bull;&nbsp; <strong>Tap Optics</strong> Tune Light &nbsp;&bull;&nbsp; <strong>FLASH</strong> Repel Predators";
      }
      this.bindEvents();
    }
    callbacks;
    hudTop;
    hudBottom;
    depthVal;
    zoneBadge;
    depthFill;
    pressureReadout;
    scoreReadout;
    lipidPct;
    lipidFill;
    energyPct;
    energyFill;
    alertBanner;
    oscCanvas;
    oscCtx;
    oscNmReadout;
    oscModeTag;
    oscSlider;
    btnBlue;
    btnDrift;
    btnRed;
    flashBtn;
    flashSub;
    flashCdBar;
    btnMute;
    titleModal;
    btnStart;
    titleBest;
    titleControlsCopy;
    pauseModal;
    endModal;
    endEyebrow;
    endTitle;
    endSubtitle;
    endDepth;
    endScore;
    endScans;
    endBest;
    phase = 0;
    flashPulse = 0;
    lastScreen = null;
    alertTimer = 0;
    isCoarse = false;
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      document.getElementById("btn-pause").addEventListener("click", () => this.callbacks.onPause());
      document.getElementById("btn-resume").addEventListener("click", () => this.callbacks.onResume());
      document.getElementById("btn-pause-restart").addEventListener("click", () => this.callbacks.onRestart());
      document.getElementById("btn-restart").addEventListener("click", () => this.callbacks.onRestart());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedVisual(muted);
      });
      this.oscSlider.addEventListener("input", () => {
        const nm = Number(this.oscSlider.value);
        this.callbacks.onTuneWavelength(nm);
      });
      const bindModeBtn = (btn) => {
        btn.addEventListener("click", () => {
          const nm = Number(btn.dataset.nm || "470");
          this.callbacks.onTuneWavelength(nm);
        });
      };
      bindModeBtn(this.btnBlue);
      bindModeBtn(this.btnDrift);
      bindModeBtn(this.btnRed);
      this.flashBtn.addEventListener("click", () => {
        this.callbacks.onTriggerFlash();
      });
    }
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "START DIVE";
    }
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.style.opacity = muted ? "0.6" : "1";
    }
    updateBestRecord(record) {
      const txt = `DEEPEST DIVE: ${Math.round(record.bestDepth).toLocaleString()} m  \u2022  BEST DATA: ${Math.round(record.bestScore).toLocaleString()}`;
      this.titleBest.textContent = txt;
      this.endBest.textContent = txt;
    }
    showBanner(text, variant = "cyan", durationSec = 2.6) {
      this.alertBanner.textContent = text;
      this.alertBanner.classList.remove("cyan", "danger");
      if (variant === "cyan") this.alertBanner.classList.add("cyan");
      if (variant === "danger") this.alertBanner.classList.add("danger");
      this.alertBanner.classList.add("active");
      this.alertTimer = durationSec;
    }
    pulseOscilloscopeFlash() {
      this.flashPulse = 1;
    }
    update(state, dt) {
      if (this.lastScreen !== state.screen) {
        this.lastScreen = state.screen;
        const playingOrPaused = state.screen === "playing" || state.screen === "paused";
        this.hudTop.classList.toggle("visible", playingOrPaused);
        this.hudBottom.classList.toggle("visible", playingOrPaused);
        this.titleModal.classList.toggle("visible", state.screen === "title");
        this.pauseModal.classList.toggle("visible", state.screen === "paused");
        const isEnd = state.screen === "gameover" || state.screen === "victory";
        this.endModal.classList.toggle("visible", isEnd);
        if (isEnd) {
          if (state.screen === "victory") {
            this.endEyebrow.textContent = "Challenger Deep Reached";
            this.endTitle.textContent = "MARIANA TRENCH";
            this.endSubtitle.textContent = "You mastered deep-sea chemical optics and reached the bottom of the world at 11,000 meters!";
          } else {
            this.endEyebrow.textContent = "Lipid Membrane Failure";
            this.endTitle.textContent = "CRUSH DEPTH";
            this.endSubtitle.textContent = "Abyssal pressure and deep predators overwhelmed your bio-membrane hull.";
          }
          this.endDepth.textContent = `${Math.round(state.depth).toLocaleString()} m`;
          this.endScore.textContent = `${Math.round(state.score).toLocaleString()}`;
          this.endScans.textContent = `${state.scans}`;
        }
      }
      if (this.alertTimer > 0) {
        this.alertTimer = Math.max(0, this.alertTimer - dt);
        if (this.alertTimer === 0) {
          this.alertBanner.classList.remove("active");
        }
      }
      if (state.screen !== "playing" && state.screen !== "paused") {
        return;
      }
      const depthInt = Math.round(state.depth);
      this.depthVal.textContent = `${depthInt.toLocaleString()} m`;
      this.zoneBadge.textContent = state.zone;
      this.depthFill.style.width = `${Math.min(100, state.depth / MAX_DEPTH * 100).toFixed(1)}%`;
      const atm = (1 + state.depth / 10).toFixed(state.depth < 100 ? 1 : 0);
      this.pressureReadout.textContent = `${Number(atm).toLocaleString()} ATM`;
      this.scoreReadout.textContent = `DATA ${Math.round(state.score).toLocaleString()}`;
      const lipid = Math.max(0, Math.min(100, Math.round(state.player.lipid)));
      const energy = Math.max(0, Math.min(100, Math.round(state.player.energy)));
      this.lipidPct.textContent = `${lipid}%`;
      this.lipidFill.style.width = `${lipid}%`;
      this.energyPct.textContent = `${energy}%`;
      this.energyFill.style.width = `${energy}%`;
      const nm = Math.round(state.player.wavelengthNm);
      const mode = classifyWavelength(nm);
      this.oscNmReadout.textContent = `${nm} nm`;
      this.oscNmReadout.style.color = wavelengthToColorHex(nm);
      if (mode === "blue") {
        this.oscModeTag.textContent = "BLUE CAMO";
      } else if (mode === "red") {
        this.oscModeTag.textContent = "RED STEALTH";
      } else {
        this.oscModeTag.textContent = "DRIFT ECO";
      }
      if (Number(this.oscSlider.value) !== nm) {
        this.oscSlider.value = String(nm);
      }
      this.btnBlue.classList.toggle("active-blue", mode === "blue");
      this.btnDrift.classList.toggle("active-drift", mode === "drift");
      this.btnRed.classList.toggle("active-red", mode === "red");
      const cd = state.player.flashCooldown;
      const ready = cd <= 0.01 && state.player.energy >= OPTICS.FLASH_ENERGY_COST;
      this.flashBtn.classList.toggle("cooling", !ready);
      if (cd > 0.01) {
        this.flashSub.textContent = `${cd.toFixed(1)}s`;
        const pct = Math.max(0, Math.min(100, (1 - cd / OPTICS.FLASH_COOLDOWN) * 100));
        this.flashCdBar.style.width = `${pct}%`;
      } else if (state.player.energy < OPTICS.FLASH_ENERGY_COST) {
        this.flashSub.textContent = "LOW NRG";
        this.flashCdBar.style.width = "0%";
      } else {
        this.flashSub.textContent = "READY";
        this.flashCdBar.style.width = "100%";
      }
      this.drawOscilloscope(nm, state.player.energy, state.player.inSquall, dt);
    }
    drawOscilloscope(nm, energy, inSquall, dt) {
      const ctx = this.oscCtx;
      if (!ctx) return;
      const w = this.oscCanvas.width;
      const h = this.oscCanvas.height;
      const midY = h / 2;
      this.phase += dt * (7.5 - (nm - 450) / 250 * 3);
      this.flashPulse = Math.max(0, this.flashPulse - dt * 2.8);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      for (let gx = 30; gx < w; gx += 30) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      ctx.stroke();
      const norm = (nm - 450) / 250;
      const cycles = 7.2 - norm * 4.4;
      const baseAmp = energy > 2 ? 11 + energy / 100 * 5 : 3;
      const amp = baseAmp + this.flashPulse * 9;
      const color = this.flashPulse > 0.2 ? "#ff55e0" : wavelengthToColorHex(nm);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10 + this.flashPulse * 10;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const t = x / w * Math.PI * 2 * cycles + this.phase;
        const squallJitter = inSquall ? Math.sin(x * 0.45 + this.phase * 4.5) * 3.5 : 0;
        const y = midY + Math.sin(t) * amp + squallJitter;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/scenes/GameScene.ts
  var DEFAULT_SAVE = {
    bestDepth: 0,
    bestScore: 0,
    victories: 0
  };
  var GameScene = class extends import_phaser2.default.Scene {
    hud;
    saveRecord = { ...DEFAULT_SAVE };
    // Display layers
    bgTile;
    midTile;
    depthOverlay;
    sunRaysGfx;
    worldGfx;
    opticsGfx;
    squallGfx;
    playerSprite;
    // Animation metadata
    animMeta = /* @__PURE__ */ new Map();
    // Simulation state
    screen = "title";
    depth = 0;
    currentZoneId = "epipelagic";
    score = 0;
    scans = 0;
    simTime = 0;
    // Player state
    px = 260;
    py = 360;
    pvx = 0;
    pvy = 0;
    wavelengthNm = OPTICS.BLUE_DEFAULT;
    lipid = 100;
    energy = 100;
    flashCooldown = 0;
    flashHeat = 0;
    invulnTimer = 0;
    inSquall = false;
    pressureCreakTimer = 0;
    // Squall & Surges
    safeTopY = 60;
    safeBottomY = 660;
    surgeTimer = 15;
    surgeState = "idle";
    surgeDirX = 1;
    surgeDirY = 0;
    // Spawners & Entities
    creatures = [];
    pickups = [];
    vents = [];
    snow = [];
    flashWaves = [];
    floatingLabels = [];
    creatureSpawnTimer = 1.6;
    pickupSpawnTimer = 2.8;
    ventSpawnTimer = 7.5;
    // Input state
    cursors;
    keys;
    pointerDragActive = false;
    pointerTargetX = 0;
    pointerTargetY = 0;
    resizeHandler;
    publicState = {
      screen: "title",
      depth: 0,
      zone: "EPIPELAGIC",
      score: 0,
      scans: 0,
      lives: 1,
      surgeActive: false,
      player: {
        x: 260,
        y: 360,
        vx: 0,
        vy: 0,
        wavelengthNm: OPTICS.BLUE_DEFAULT,
        mode: "blue",
        lipid: 100,
        energy: 100,
        flashCooldown: 0,
        inSquall: false
      }
    };
    constructor() {
      super("GameScene");
    }
    create() {
      this.resetArrays();
      this.loadAnimMetadata();
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "ocean_bg").setOrigin(0, 0).setDepth(0);
      this.sunRaysGfx = this.add.graphics().setDepth(1);
      this.midTile = this.add.tileSprite(0, h, w, 512, "ocean_mid_layer").setOrigin(0, 1).setDepth(2);
      this.depthOverlay = this.add.rectangle(0, 0, w, h, 198166, 0.12).setOrigin(0, 0).setDepth(3);
      this.worldGfx = this.add.graphics().setDepth(5);
      this.opticsGfx = this.add.graphics().setDepth(12);
      this.opticsGfx.setBlendMode(import_phaser2.default.BlendModes.ADD);
      this.px = Math.max(140, w * 0.24);
      this.py = h * 0.5;
      this.playerSprite = this.spawnAnimatedSprite("sub_swim", "submersible_idle", this.px, this.py, 10);
      this.squallGfx = this.add.graphics().setDepth(15);
      this.initMarineSnow(w, h);
      if (!this.hud) {
        this.hud = new OscilloscopeHud({
          onStart: () => this.startRun(),
          onPause: () => this.pauseGame(),
          onResume: () => this.resumeGame(),
          onRestart: () => this.startRun(),
          onToggleMute: () => gameAudio.toggleMute(),
          onTuneWavelength: (nm) => this.setWavelength(nm),
          onTriggerFlash: () => this.triggerFlash()
        });
      }
      this.hud.setMutedVisual(gameAudio.isMuted());
      void loadState("abyssal_wavelength_save_v1", DEFAULT_SAVE).then((loaded) => {
        this.saveRecord = {
          bestDepth: Number.isFinite(loaded?.bestDepth) ? loaded.bestDepth : 0,
          bestScore: Number.isFinite(loaded?.bestScore) ? loaded.bestScore : 0,
          victories: Number.isFinite(loaded?.victories) ? loaded.victories : 0
        };
        this.hud.updateBestRecord(this.saveRecord);
      });
      this.setupInput();
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      window.game = {
        state: this.publicState,
        sim: (seconds) => this.simDeterministic(seconds),
        pause: () => this.pauseGame(),
        resume: () => this.resumeGame(),
        startRun: () => this.startRun(),
        setWavelength: (nm) => this.setWavelength(nm),
        triggerFlash: () => this.triggerFlash(),
        setDepthForTest: (d) => {
          this.depth = Math.max(0, Math.min(MAX_DEPTH, d));
          this.syncPublicState();
        }
      };
      this.screen = "title";
      this.syncPublicState();
      this.hud.setReady();
    }
    resetArrays() {
      for (const c of this.creatures) c.sprite.destroy();
      for (const p of this.pickups) p.sprite.destroy();
      for (const l of this.floatingLabels) l.text.destroy();
      this.creatures = [];
      this.pickups = [];
      this.vents = [];
      this.flashWaves = [];
      this.floatingLabels = [];
    }
    loadAnimMetadata() {
      const keys = [
        "sub_swim",
        "lanternfish_swim",
        "hatchetfish_swim",
        "viperfish_swim",
        "viperfish_lunge",
        "squid_swim",
        "siphonophore_drift"
      ];
      for (const key of keys) {
        const json = this.cache.json.get(`${key}__anims`);
        const hasAnim = this.anims.exists(key) && this.textures.exists(`${key}__f000`);
        const origin = json && Array.isArray(json.origin) && json.origin.length === 2 ? [json.origin[0], json.origin[1]] : [0.5, 0.5];
        const frameW = json?.textureSize?.[0] ?? 128;
        const frameH = json?.textureSize?.[1] ?? 128;
        this.animMeta.set(key, { origin, frameW, frameH, hasAnim });
      }
    }
    spawnAnimatedSprite(animKey, fallbackKey, x, y, depthLayer) {
      const meta = this.animMeta.get(animKey);
      if (meta && meta.hasAnim) {
        const sprite = this.add.sprite(x, y, `${animKey}__f000`).setOrigin(meta.origin[0], meta.origin[1]).setDepth(depthLayer);
        sprite.play(animKey);
        return sprite;
      }
      return this.add.sprite(x, y, fallbackKey).setOrigin(0.5, 0.5).setDepth(depthLayer);
    }
    applyLayout(w, h) {
      if (!this.bgTile || !this.midTile || !this.depthOverlay) return;
      this.bgTile.setSize(w, h);
      const bgScaleY = Math.max(1, h / 1024);
      this.bgTile.setTileScale(bgScaleY, bgScaleY);
      const midScale = Math.max(0.42, h / 1024);
      this.midTile.setPosition(0, h);
      this.midTile.setSize(w, h);
      this.midTile.setTileScale(midScale, midScale);
      this.depthOverlay.setSize(w, h);
      this.px = import_phaser2.default.Math.Clamp(this.px, 64, Math.max(120, w - 64));
      this.py = import_phaser2.default.Math.Clamp(this.py, 56, Math.max(120, h - 56));
    }
    initMarineSnow(w, h) {
      this.snow = [];
      const count = 68;
      const tints = [7271423, 5023487, 16739296, 12121855];
      for (let i = 0; i < count; i++) {
        this.snow.push({
          x: Math.random() * w,
          y: Math.random() * h,
          speed: 22 + Math.random() * 64,
          size: 1.2 + Math.random() * 2.4,
          alpha: 0.25 + Math.random() * 0.55,
          tint: tints[i % tints.length]
        });
      }
    }
    setupInput() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keys = {
          W: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          Q: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.Q),
          E: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.E),
          SPACE: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          ESC: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ESC),
          ONE: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ONE),
          TWO: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.TWO),
          THREE: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.THREE),
          M: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.SPACE.on("down", () => {
          if (this.screen === "title") {
            this.startRun();
          } else if (this.screen === "playing") {
            this.triggerFlash();
          }
        });
        this.keys.ESC.on("down", () => {
          if (this.screen === "playing") this.pauseGame();
          else if (this.screen === "paused") this.resumeGame();
        });
        this.keys.ONE.on("down", () => this.setWavelength(OPTICS.BLUE_DEFAULT));
        this.keys.TWO.on("down", () => this.setWavelength(OPTICS.DRIFT_DEFAULT));
        this.keys.THREE.on("down", () => this.setWavelength(OPTICS.RED_DEFAULT));
        this.keys.M.on("down", () => {
          const muted = gameAudio.toggleMute();
          this.hud.setMutedVisual(muted);
        });
      }
      this.input.on(
        "wheel",
        (_pointer, _gos, _dx, dy) => {
          if (this.screen !== "playing") return;
          const delta = dy > 0 ? 15 : -15;
          this.setWavelength(this.wavelengthNm + delta);
        }
      );
      this.input.on("pointerdown", (pointer) => {
        gameAudio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        if (pointer.rightButtonDown()) {
          this.triggerFlash();
          return;
        }
        this.pointerDragActive = true;
        this.pointerTargetX = pointer.x;
        this.pointerTargetY = pointer.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDragActive || this.screen !== "playing") return;
        this.pointerTargetX = pointer.x;
        this.pointerTargetY = pointer.y;
      });
      this.input.on("pointerup", () => {
        this.pointerDragActive = false;
      });
      this.input.mouse?.disableContextMenu();
    }
    startRun() {
      gameAudio.unlockAndStartBgm();
      this.resetArrays();
      const w = this.scale.width;
      const h = this.scale.height;
      this.screen = "playing";
      this.depth = 0;
      this.currentZoneId = "epipelagic";
      this.score = 0;
      this.scans = 0;
      this.simTime = 0;
      this.px = Math.max(130, w * 0.24);
      this.py = h * 0.48;
      this.pvx = 0;
      this.pvy = 0;
      this.wavelengthNm = OPTICS.BLUE_DEFAULT;
      this.lipid = 100;
      this.energy = 100;
      this.flashCooldown = 0;
      this.flashHeat = 0;
      this.invulnTimer = 0;
      this.inSquall = false;
      this.pressureCreakTimer = 0;
      this.pointerDragActive = false;
      this.surgeTimer = 15;
      this.surgeState = "idle";
      this.creatureSpawnTimer = 1.4;
      this.pickupSpawnTimer = 2.4;
      this.ventSpawnTimer = 6.5;
      this.playerSprite.setPosition(this.px, this.py).setRotation(0).clearTint();
      this.spawnCreature("lanternfish");
      this.spawnCreature("lanternfish");
      if (this.creatures.length >= 2) {
        this.creatures[0].sprite.x = w * 0.72;
        this.creatures[1].sprite.x = w * 0.88;
      }
      this.spawnPickup("plankton");
      if (this.pickups.length >= 1) {
        this.pickups[0].sprite.x = w * 0.62;
      }
      this.hud.showBanner("DESCENDING: EPIPELAGIC ZONE (0m)", "cyan", 2.4);
      gameAudio.playZonePing();
      this.syncPublicState();
    }
    pauseGame() {
      if (this.screen !== "playing") return;
      this.screen = "paused";
      this.syncPublicState();
    }
    resumeGame() {
      if (this.screen !== "paused") return;
      this.screen = "playing";
      this.syncPublicState();
    }
    setWavelength(nm) {
      const clamped = import_phaser2.default.Math.Clamp(Math.round(nm / 5) * 5, OPTICS.MIN_NM, OPTICS.MAX_NM);
      if (clamped !== this.wavelengthNm) {
        this.wavelengthNm = clamped;
        if (this.screen === "playing") {
          gameAudio.playTune(clamped);
        }
        this.syncPublicState();
      }
    }
    triggerFlash() {
      if (this.screen !== "playing") return;
      if (this.flashCooldown > 0.01 || this.energy < OPTICS.FLASH_ENERGY_COST) return;
      this.energy = Math.max(0, this.energy - OPTICS.FLASH_ENERGY_COST);
      this.flashCooldown = OPTICS.FLASH_COOLDOWN;
      this.flashHeat += 1;
      this.flashWaves.push({
        x: this.px,
        y: this.py,
        radius: 26,
        maxRadius: OPTICS.FLASH_RADIUS,
        alpha: 1
      });
      this.hud.pulseOscilloscopeFlash();
      gameAudio.playFlash();
      this.cameras.main.shake(120, 4e-3);
      navigator.vibrate?.(18);
      for (const c of this.creatures) {
        const dx = c.sprite.x - this.px;
        const dy = c.sprite.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist <= OPTICS.FLASH_RADIUS) {
          const nx = dist > 1 ? dx / dist : 1;
          const ny = dist > 1 ? dy / dist : 0;
          if (c.kind === "viperfish" || c.kind === "squid" || c.kind === "hatchetfish") {
            c.aiState = "stunned";
            c.aiTimer = 2.6;
            c.vx = nx * 240;
            c.vy = ny * 170;
            this.spawnFloatingLabel(c.sprite.x, c.sprite.y - 26, "STARTLED!", "#38e8ff");
          } else if (c.kind === "lanternfish") {
            c.aiState = "flee";
            c.aiTimer = 2.2;
            c.vx = nx * 260;
            c.vy = ny * 160;
          } else if (c.kind === "siphonophore") {
            c.vx += nx * 130;
            c.vy += ny * 90;
          }
        }
      }
      if (this.flashHeat >= 2.6 && this.depth >= 450) {
        this.flashHeat = 0.8;
        this.hud.showBanner("FLASH OVERUSE \u2014 APEX SQUID ATTRACTED!", "danger", 3);
        this.spawnCreature("squid");
      }
      this.syncPublicState();
    }
    simDeterministic(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.renderDynamicLayers();
      this.hud.update(this.publicState, 0.016);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      if (this.screen === "title") {
        this.simTime += dt;
        this.updateAmbientBackdrop(dt, 70);
        this.playerSprite.setPosition(this.px, this.py + Math.sin(this.simTime * 2.1) * 10);
        this.renderDynamicLayers();
        this.hud.update(this.publicState, dt);
        return;
      }
      if (this.screen === "playing") {
        this.stepSimulation(dt);
        this.renderDynamicLayers();
      }
      this.hud.update(this.publicState, dt);
    }
    stepSimulation(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.simTime += dt;
      const zone = getZoneForDepth(this.depth);
      const verticalRatio = import_phaser2.default.Math.Clamp(this.py / Math.max(1, h), 0, 1);
      const diveBonus = 0.72 + verticalRatio * 0.65;
      this.depth = Math.min(MAX_DEPTH, this.depth + zone.descentRate * diveBonus * dt);
      this.score += zone.descentRate * 0.08 * dt;
      const newZone = getZoneForDepth(this.depth);
      if (newZone.id !== this.currentZoneId) {
        this.currentZoneId = newZone.id;
        this.hud.showBanner(`ENTERING ${newZone.name} (${Math.round(this.depth)}m)`, "cyan", 3);
        gameAudio.playZonePing();
      }
      if (this.depth >= MAX_DEPTH) {
        this.finishRun("victory");
        return;
      }
      const depthFrac = this.depth / MAX_DEPTH;
      const maxNarrow = h * (0.09 + depthFrac * 0.19);
      const waveShift = Math.sin(this.simTime * 0.48) * (h * 0.075);
      this.safeTopY = import_phaser2.default.Math.Clamp(maxNarrow + waveShift, 54, h * 0.36);
      this.safeBottomY = import_phaser2.default.Math.Clamp(h - maxNarrow + waveShift, h * 0.64, h - 78);
      this.updateCurrentSurge(dt, w, h);
      this.updatePlayerMovement(dt, w, h);
      this.updateOpticsAndMetabolism(dt, zone.pressureFactor);
      const surgeSpeedBoost = this.surgeState === "active" ? this.surgeDirX * 140 : 0;
      this.updateAmbientBackdrop(dt, zone.scrollSpeed + surgeSpeedBoost);
      this.updateSpawners(dt);
      this.updateVents(dt, zone.scrollSpeed, h);
      this.updatePickups(dt, zone.scrollSpeed, h);
      this.updateCreatures(dt, zone.scrollSpeed, w, h);
      this.updateFlashWaves(dt);
      this.updateFloatingLabels(dt);
      this.flashCooldown = Math.max(0, this.flashCooldown - dt);
      this.flashHeat = Math.max(0, this.flashHeat - dt * 0.22);
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        if (this.invulnTimer === 0) {
          this.playerSprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
        }
      }
      if (this.lipid <= 0) {
        this.lipid = 0;
        this.finishRun("gameover");
        return;
      }
      this.syncPublicState();
    }
    updateCurrentSurge(dt, _w, _h) {
      this.surgeTimer -= dt;
      if (this.surgeState === "idle" && this.surgeTimer <= 0) {
        this.surgeState = "telegraph";
        this.surgeTimer = 2.6;
        const dirs = [
          { x: 1, y: -0.75, label: "UPWARD CURRENT SURGE INCOMING!" },
          { x: 1, y: 0.75, label: "DOWNWARD CURRENT SURGE INCOMING!" },
          { x: 1.3, y: 0, label: "BIOLUMINESCENT JET STREAM INCOMING!" }
        ];
        const pick = dirs[Math.floor(Math.random() * dirs.length)];
        this.surgeDirX = pick.x;
        this.surgeDirY = pick.y;
        this.hud.showBanner(pick.label, "magenta", 2.6);
        gameAudio.playSurge();
      } else if (this.surgeState === "telegraph" && this.surgeTimer <= 0) {
        this.surgeState = "active";
        this.surgeTimer = 4.2;
        this.spawnPickup("plankton");
        if (Math.random() < 0.6) this.spawnPickup("bio_gel");
      } else if (this.surgeState === "active" && this.surgeTimer <= 0) {
        this.surgeState = "idle";
        this.surgeTimer = 17 + Math.random() * 6;
      }
    }
    updatePlayerMovement(dt, w, h) {
      let ix = 0;
      let iy = 0;
      if (this.cursors && this.keys) {
        if (this.cursors.left.isDown || this.keys.A.isDown) ix -= 1;
        if (this.cursors.right.isDown || this.keys.D.isDown) ix += 1;
        if (this.cursors.up.isDown || this.keys.W.isDown) iy -= 1;
        if (this.cursors.down.isDown || this.keys.S.isDown) iy += 1;
        if (this.keys.Q.isDown) {
          this.setWavelength(this.wavelengthNm - 165 * dt);
        }
        if (this.keys.E.isDown) {
          this.setWavelength(this.wavelengthNm + 165 * dt);
        }
      }
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.18) ix += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.18) iy += pad.axes[1];
          if (pad.buttons[0]?.pressed) this.triggerFlash();
          if (pad.buttons[4]?.pressed) this.setWavelength(this.wavelengthNm - 180 * dt);
          if (pad.buttons[5]?.pressed) this.setWavelength(this.wavelengthNm + 180 * dt);
          break;
        }
      }
      if (this.pointerDragActive && ix === 0 && iy === 0) {
        const dx = this.pointerTargetX - this.px;
        const dy = this.pointerTargetY - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          ix = import_phaser2.default.Math.Clamp(dx / 95, -1, 1);
          iy = import_phaser2.default.Math.Clamp(dy / 95, -1, 1);
        }
      }
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      const accel = 980;
      this.pvx += ix * accel * dt;
      this.pvy += iy * accel * dt;
      if (this.surgeState === "active") {
        this.pvx += this.surgeDirX * 195 * dt;
        this.pvy += this.surgeDirY * 225 * dt;
      }
      const drag = Math.exp(-3.8 * dt);
      this.pvx *= drag;
      this.pvy *= drag;
      this.px += this.pvx * dt;
      this.py += this.pvy * dt;
      const minX = 58;
      const maxX = Math.max(160, w - 70);
      const minY = 48;
      const maxY = Math.max(150, h - 66);
      if (this.px < minX) {
        this.px = minX;
        this.pvx = Math.max(0, this.pvx);
      } else if (this.px > maxX) {
        this.px = maxX;
        this.pvx = Math.min(0, this.pvx);
      }
      if (this.py < minY) {
        this.py = minY;
        this.pvy = Math.max(0, this.pvy);
      } else if (this.py > maxY) {
        this.py = maxY;
        this.pvy = Math.min(0, this.pvy);
      }
      this.playerSprite.setPosition(this.px, this.py);
      const targetRot = import_phaser2.default.Math.Clamp(this.pvy / 580, -0.34, 0.34);
      this.playerSprite.setRotation(import_phaser2.default.Math.Linear(this.playerSprite.rotation, targetRot, Math.min(1, dt * 10)));
    }
    updateOpticsAndMetabolism(dt, pressureFactor) {
      const mode = classifyWavelength(this.wavelengthNm);
      const speed = Math.hypot(this.pvx, this.pvy);
      if (mode === "blue") {
        this.energy -= (3.6 + speed * 8e-3) * dt;
      } else if (mode === "red") {
        this.energy -= (6.2 + speed * 0.01) * dt;
      } else {
        if (speed < 120) {
          this.energy += 6.2 * dt;
        } else {
          this.energy -= (speed - 120) * 0.012 * dt;
        }
      }
      this.energy = import_phaser2.default.Math.Clamp(this.energy, 0, 100);
      if (this.energy <= 0.1 && mode !== "drift") {
        this.wavelengthNm = OPTICS.DRIFT_DEFAULT;
        this.hud.showBanner("LOW METABOLISM \u2014 SWITCHED TO DRIFT ECO", "magenta", 2);
      }
      this.inSquall = this.py < this.safeTopY || this.py > this.safeBottomY;
      if (this.inSquall) {
        this.lipid -= 8.5 * pressureFactor * dt;
        this.pressureCreakTimer -= dt;
        if (this.pressureCreakTimer <= 0) {
          this.pressureCreakTimer = 1.2;
          gameAudio.playPressureCreak();
          this.hud.showBanner("PRESSURE SQUALL \u2014 RETURN TO SAFE CORRIDOR!", "danger", 1.4);
        }
      } else {
        this.pressureCreakTimer = Math.max(0, this.pressureCreakTimer - dt);
      }
    }
    updateAmbientBackdrop(dt, scrollSpeed) {
      const w = this.scale.width;
      const h = this.scale.height;
      const zone = getZoneForDepth(this.depth);
      this.bgTile.tilePositionX += scrollSpeed * 0.25 * dt;
      this.midTile.tilePositionX += scrollSpeed * 0.58 * dt;
      this.bgTile.setTint(zone.bgTint);
      this.depthOverlay.setAlpha(zone.ambientAlpha);
      for (const s of this.snow) {
        const surgeVx = this.surgeState === "active" ? this.surgeDirX * 220 : 0;
        const surgeVy = this.surgeState === "active" ? this.surgeDirY * 140 : 0;
        s.x -= (s.speed + scrollSpeed * 0.45 - surgeVx * 0.5) * dt;
        s.y += (12 + surgeVy) * dt;
        if (s.x < -8) s.x = w + 8;
        if (s.x > w + 8) s.x = -8;
        if (s.y > h + 8) s.y = -8;
        if (s.y < -8) s.y = h + 8;
      }
    }
    updateSpawners(dt) {
      this.creatureSpawnTimer -= dt;
      if (this.creatureSpawnTimer <= 0 && this.creatures.length < 9) {
        const rateScale = Math.max(0.55, 1 - this.depth / MAX_DEPTH * 0.42);
        this.creatureSpawnTimer = (1.5 + Math.random() * 1.4) * rateScale;
        this.spawnCreature(this.pickCreatureKindForDepth());
      }
      this.pickupSpawnTimer -= dt;
      if (this.pickupSpawnTimer <= 0 && this.pickups.length < 5) {
        this.pickupSpawnTimer = 3.2 + Math.random() * 2.2;
        const kind = this.lipid < 65 && Math.random() < 0.55 ? "bio_gel" : Math.random() < 0.34 ? "bio_gel" : "plankton";
        this.spawnPickup(kind);
      }
      if (this.depth >= 900) {
        this.ventSpawnTimer -= dt;
        if (this.ventSpawnTimer <= 0 && this.vents.length < 2) {
          this.ventSpawnTimer = 9 + Math.random() * 6;
          this.vents.push({
            x: this.scale.width + 90,
            width: 68 + Math.random() * 34,
            height: 150 + Math.random() * 120,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }
    pickCreatureKindForDepth() {
      const r = Math.random();
      if (this.depth < 220) {
        return r < 0.65 ? "lanternfish" : "siphonophore";
      }
      if (this.depth < 1e3) {
        if (r < 0.34) return "lanternfish";
        if (r < 0.64) return "hatchetfish";
        if (r < 0.88) return "siphonophore";
        return "viperfish";
      }
      if (this.depth < 4e3) {
        if (r < 0.24) return "lanternfish";
        if (r < 0.46) return "hatchetfish";
        if (r < 0.72) return "viperfish";
        if (r < 0.9) return "siphonophore";
        return "squid";
      }
      if (r < 0.18) return "lanternfish";
      if (r < 0.34) return "hatchetfish";
      if (r < 0.64) return "viperfish";
      if (r < 0.82) return "siphonophore";
      return "squid";
    }
    spawnCreature(kind) {
      const w = this.scale.width;
      const h = this.scale.height;
      const x = w + 110;
      const minY = Math.max(70, this.safeTopY + 18);
      const maxY = Math.min(h - 90, this.safeBottomY - 18);
      const y = import_phaser2.default.Math.Between(Math.round(minY), Math.round(Math.max(minY + 40, maxY)));
      let animKey = "lanternfish_swim";
      let fallbackKey = "lanternfish_idle";
      let vx = -110;
      let radius = 26;
      if (kind === "hatchetfish") {
        animKey = "hatchetfish_swim";
        fallbackKey = "hatchetfish_idle";
        vx = -95;
        radius = 28;
      } else if (kind === "viperfish") {
        animKey = "viperfish_swim";
        fallbackKey = "viperfish_idle";
        vx = -125;
        radius = 30;
      } else if (kind === "siphonophore") {
        animKey = "siphonophore_drift";
        fallbackKey = "siphonophore_idle";
        vx = -72;
        radius = 36;
      } else if (kind === "squid") {
        animKey = "squid_swim";
        fallbackKey = "squid_idle";
        vx = -145;
        radius = 36;
      }
      const sprite = this.spawnAnimatedSprite(animKey, fallbackKey, x, y, 8);
      if (kind !== "siphonophore") {
        sprite.setFlipX(true);
      }
      this.creatures.push({
        kind,
        sprite,
        vx,
        vy: 0,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        radius,
        aiState: "patrol",
        aiTimer: 0,
        scanProgress: 0,
        scanned: false,
        revealedAlpha: 0.65,
        hitCooldown: 0
      });
    }
    spawnPickup(kind) {
      const w = this.scale.width;
      const h = this.scale.height;
      const x = w + 60;
      const minY = Math.max(72, this.safeTopY + 24);
      const maxY = Math.min(h - 96, this.safeBottomY - 24);
      const y = import_phaser2.default.Math.Between(Math.round(minY), Math.round(Math.max(minY + 40, maxY)));
      const key = kind === "bio_gel" ? "bio_gel" : "plankton_bloom";
      const sprite = this.add.sprite(x, y, key).setDepth(7);
      const displaySize = kind === "bio_gel" ? 46 : 44;
      sprite.setScale(displaySize / Math.max(1, sprite.width));
      this.pickups.push({
        kind,
        sprite,
        vx: -95 - Math.random() * 35,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        radius: 26
      });
    }
    updateVents(dt, scrollSpeed, h) {
      for (let i = this.vents.length - 1; i >= 0; i--) {
        const v = this.vents[i];
        v.x -= scrollSpeed * 0.72 * dt;
        v.phase += dt * 3.5;
        const dx = Math.abs(this.px - v.x);
        const inHeight = this.py >= h - v.height;
        if (inHeight && dx < v.width * 0.95) {
          if (dx < v.width * 0.28 && this.py > h - v.height * 0.62) {
            this.lipid -= 14 * dt;
          } else {
            this.energy = Math.min(100, this.energy + 18 * dt);
          }
        }
        if (v.x < -120) {
          this.vents.splice(i, 1);
        }
      }
    }
    updatePickups(dt, scrollSpeed, _h) {
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const p = this.pickups[i];
        p.phase += dt * 2.8;
        const surgeVx = this.surgeState === "active" ? this.surgeDirX * 120 : 0;
        const surgeVy = this.surgeState === "active" ? this.surgeDirY * 90 : 0;
        p.sprite.x += (p.vx - scrollSpeed * 0.35 + surgeVx) * dt;
        p.sprite.y = p.baseY + Math.sin(p.phase) * 14 + surgeVy * dt;
        p.baseY += surgeVy * dt;
        p.sprite.rotation = Math.sin(p.phase * 0.7) * 0.12;
        const dist = Math.hypot(p.sprite.x - this.px, p.sprite.y - (this.py - 28));
        if (dist < p.radius + 38) {
          if (p.kind === "bio_gel") {
            this.lipid = Math.min(100, this.lipid + 24);
            this.score += 120;
            gameAudio.playRepair();
            this.spawnFloatingLabel(p.sprite.x, p.sprite.y - 16, "+24 LIPID GEL", "#ff66d9");
          } else {
            this.energy = Math.min(100, this.energy + 24);
            this.score += 90;
            gameAudio.playPickup();
            this.spawnFloatingLabel(p.sprite.x, p.sprite.y - 16, "+24 METABOLISM", "#38e8ff");
          }
          p.sprite.destroy();
          this.pickups.splice(i, 1);
          continue;
        }
        if (p.sprite.x < -90) {
          p.sprite.destroy();
          this.pickups.splice(i, 1);
        }
      }
    }
    updateCreatures(dt, scrollSpeed, _w, h) {
      const mode = classifyWavelength(this.wavelengthNm);
      const hasPower = this.energy > 1;
      const blueCamo = mode === "blue" && hasPower;
      const redStealth = mode === "red" && hasPower;
      const playerCy = this.py - 28;
      for (let i = this.creatures.length - 1; i >= 0; i--) {
        const c = this.creatures[i];
        c.phase += dt * 3;
        c.hitCooldown = Math.max(0, c.hitCooldown - dt);
        const cy = c.sprite.y - c.radius;
        const dx = this.px - c.sprite.x;
        const dy = playerCy - cy;
        const dist = Math.hypot(dx, dy);
        const inRedCone = redStealth && c.sprite.x > this.px - 20 && dist < OPTICS.SCAN_RANGE && Math.abs(Math.atan2(cy - playerCy, c.sprite.x - this.px)) < OPTICS.SCAN_CONE_HALF_ANGLE;
        const darknessFloor = Math.max(0.28, 1 - this.depth / MAX_DEPTH * 0.72);
        const targetAlpha = inRedCone || dist < 170 || c.aiState === "lunge" ? 1 : darknessFloor;
        c.revealedAlpha = import_phaser2.default.Math.Linear(c.revealedAlpha, targetAlpha, Math.min(1, dt * 6));
        c.sprite.setAlpha(c.revealedAlpha);
        if (inRedCone && !c.scanned && c.aiState !== "stunned") {
          c.scanProgress += dt * 1.15;
          if (c.scanProgress >= 1) {
            c.scanned = true;
            this.scans += 1;
            const bonus = c.kind === "squid" ? 350 : c.kind === "viperfish" ? 240 : 150;
            this.score += bonus;
            this.energy = Math.min(100, this.energy + 18);
            gameAudio.playPickup();
            this.spawnFloatingLabel(c.sprite.x, cy - 22, `SCANNED +${bonus}`, "#ff5c7a");
          }
        }
        if (this.surgeState === "active") {
          c.sprite.x += this.surgeDirX * 90 * dt;
          c.sprite.y += this.surgeDirY * 95 * dt;
        }
        if (c.aiState === "stunned" || c.aiState === "flee") {
          c.aiTimer -= dt;
          c.sprite.x += c.vx * dt;
          c.sprite.y += c.vy * dt;
          c.vx *= Math.exp(-1.5 * dt);
          c.vy *= Math.exp(-1.5 * dt);
          if (c.aiTimer <= 0) {
            c.aiState = "patrol";
            c.vx = -110;
            c.vy = 0;
          }
        } else if (c.kind === "hatchetfish") {
          if (!blueCamo && !redStealth && playerCy < cy - 10 && dist < 240) {
            const ang = Math.atan2(dy, dx);
            c.sprite.x += Math.cos(ang) * 190 * dt;
            c.sprite.y += Math.sin(ang) * 190 * dt;
          } else {
            c.sprite.x += (c.vx - scrollSpeed * 0.25) * dt;
            c.sprite.y = c.baseY + Math.sin(c.phase) * 18;
          }
        } else if (c.kind === "viperfish") {
          if (c.aiState === "patrol") {
            c.sprite.x += (c.vx - scrollSpeed * 0.25) * dt;
            c.sprite.y = c.baseY + Math.sin(c.phase * 0.9) * 22;
            const detectRange = blueCamo ? 95 : redStealth ? 135 : 275;
            if (dist < detectRange && c.sprite.x > this.px - 20) {
              c.aiState = "telegraph";
              c.aiTimer = 0.45;
              c.sprite.setTint(16733644);
            }
          } else if (c.aiState === "telegraph") {
            c.aiTimer -= dt;
            c.sprite.x -= 20 * dt;
            if (c.aiTimer <= 0) {
              c.aiState = "lunge";
              c.aiTimer = 0.6;
              c.sprite.clearTint();
              const ang = Math.atan2(dy, dx);
              c.vx = Math.cos(ang) * 340;
              c.vy = Math.sin(ang) * 240;
              const lungeMeta = this.animMeta.get("viperfish_lunge");
              if (lungeMeta?.hasAnim) {
                c.sprite.setOrigin(lungeMeta.origin[0], lungeMeta.origin[1]);
                c.sprite.play("viperfish_lunge");
              }
            }
          } else if (c.aiState === "lunge") {
            c.aiTimer -= dt;
            c.sprite.x += c.vx * dt;
            c.sprite.y += c.vy * dt;
            if (c.aiTimer <= 0) {
              c.aiState = "patrol";
              c.vx = -135;
              c.baseY = c.sprite.y;
              const swimMeta = this.animMeta.get("viperfish_swim");
              if (swimMeta?.hasAnim) {
                c.sprite.setOrigin(swimMeta.origin[0], swimMeta.origin[1]);
                c.sprite.play("viperfish_swim");
              }
            }
          }
        } else if (c.kind === "squid") {
          const detectRange = redStealth ? 175 : blueCamo ? 210 : 380;
          if (dist < detectRange) {
            const ang = Math.atan2(dy, dx);
            c.sprite.x += Math.cos(ang) * 165 * dt;
            c.sprite.y += Math.sin(ang) * 130 * dt;
          } else {
            c.sprite.x += (c.vx - scrollSpeed * 0.22) * dt;
            c.sprite.y = c.baseY + Math.sin(c.phase * 0.8) * 34;
          }
        } else if (c.kind === "siphonophore") {
          c.sprite.x += (c.vx - scrollSpeed * 0.28) * dt;
          c.sprite.y = c.baseY + Math.sin(c.phase * 0.65) * 32;
        } else {
          c.sprite.x += (c.vx - scrollSpeed * 0.3) * dt;
          c.sprite.y = c.baseY + Math.sin(c.phase * 1.1) * 24;
        }
        c.sprite.y = import_phaser2.default.Math.Clamp(c.sprite.y, 64, h - 24);
        const hitDist = Math.hypot(c.sprite.x - this.px, c.sprite.y - c.radius - playerCy);
        if (c.kind !== "lanternfish" && c.aiState !== "stunned" && c.hitCooldown <= 0 && this.invulnTimer <= 0 && hitDist < c.radius + 26) {
          const dmg = c.kind === "squid" ? 24 : c.kind === "viperfish" ? 18 : 14;
          this.applyPlayerDamage(dmg, c.sprite.x, c.sprite.y);
          c.hitCooldown = 1.2;
        }
        if (c.sprite.x < -220 || c.sprite.x > this.scale.width + 320) {
          c.sprite.destroy();
          this.creatures.splice(i, 1);
        }
      }
    }
    applyPlayerDamage(amount, sourceX, sourceY) {
      this.lipid = Math.max(0, this.lipid - amount);
      this.invulnTimer = 0.85;
      this.playerSprite.setTint(16726116).setTintMode(import_phaser2.default.TintModes.FILL);
      const dx = this.px - sourceX;
      const dy = this.py - sourceY;
      const len = Math.max(1, Math.hypot(dx, dy));
      this.pvx += dx / len * 220;
      this.pvy += dy / len * 180;
      gameAudio.playDamage();
      this.cameras.main.shake(140, 6e-3);
      navigator.vibrate?.(30);
      this.spawnFloatingLabel(this.px, this.py - 32, `-${amount} LIPID`, "#ff4766");
    }
    updateFlashWaves(dt) {
      for (let i = this.flashWaves.length - 1; i >= 0; i--) {
        const fw = this.flashWaves[i];
        fw.radius += 620 * dt;
        fw.alpha = Math.max(0, 1 - fw.radius / fw.maxRadius);
        if (fw.radius >= fw.maxRadius) {
          this.flashWaves.splice(i, 1);
        }
      }
    }
    spawnFloatingLabel(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#040818",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18);
      this.floatingLabels.push({ text, vy: -42, life: 1.05, maxLife: 1.05 });
    }
    updateFloatingLabels(dt) {
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.life -= dt;
        fl.text.y += fl.vy * dt;
        fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
        if (fl.life <= 0) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
    }
    renderDynamicLayers() {
      const w = this.scale.width;
      const h = this.scale.height;
      const zone = getZoneForDepth(this.depth);
      this.sunRaysGfx.clear();
      if (zone.sunRaysAlpha > 0.01) {
        for (let i = 0; i < 5; i++) {
          const rx = ((i * 290 - this.simTime * 22) % (w + 340) + (w + 340)) % (w + 340) - 160;
          const baseA = zone.sunRaysAlpha * (0.28 + 0.1 * Math.sin(this.simTime * 1.1 + i));
          for (let band = 0; band < 4; band++) {
            const y0 = band / 4 * h * 0.88;
            const y1 = (band + 1) / 4 * h * 0.88;
            const fade = (1 - band / 4) * 0.55;
            const shift0 = -band * 42;
            const shift1 = -(band + 1) * 42;
            this.sunRaysGfx.fillStyle(6610943, baseA * fade);
            this.sunRaysGfx.beginPath();
            this.sunRaysGfx.moveTo(rx + shift0, y0);
            this.sunRaysGfx.lineTo(rx + 105 + shift0 + band * 10, y0);
            this.sunRaysGfx.lineTo(rx + 105 + shift1 + (band + 1) * 10, y1);
            this.sunRaysGfx.lineTo(rx + shift1, y1);
            this.sunRaysGfx.closePath();
            this.sunRaysGfx.fillPath();
          }
        }
      }
      this.worldGfx.clear();
      for (const s of this.snow) {
        this.worldGfx.fillStyle(s.tint, s.alpha);
        this.worldGfx.fillCircle(s.x, s.y, s.size);
      }
      for (const v of this.vents) {
        const topY = h - v.height;
        this.worldGfx.fillStyle(3073791, 0.16);
        this.worldGfx.fillRoundedRect(v.x - v.width * 0.9, topY, v.width * 1.8, v.height, 26);
        this.worldGfx.fillStyle(16726116, 0.28 + 0.08 * Math.sin(v.phase));
        this.worldGfx.fillRoundedRect(v.x - v.width * 0.28, h - v.height * 0.62, v.width * 0.56, v.height * 0.62, 14);
      }
      if (this.surgeState === "telegraph" || this.surgeState === "active") {
        const isLive = this.surgeState === "active";
        const streamAlpha = isLive ? 0.42 : 0.18 + 0.1 * Math.sin(this.simTime * 10);
        for (let i = 0; i < 8; i++) {
          const sy = (i + 0.5) / 8 * h;
          const offset = (this.simTime * (isLive ? 620 : 240) + i * 160) % (w + 260) - 130;
          this.worldGfx.lineStyle(isLive ? 3 : 2, i % 2 === 0 ? 3729663 : 16727239, streamAlpha);
          this.worldGfx.beginPath();
          this.worldGfx.moveTo(offset, sy);
          this.worldGfx.lineTo(offset + 140, sy + this.surgeDirY * 36);
          this.worldGfx.strokePath();
        }
      }
      this.opticsGfx.clear();
      const mode = classifyWavelength(this.wavelengthNm);
      const col = wavelengthToColorInt(this.wavelengthNm);
      const playerCy = this.py - 28;
      if (this.energy > 1) {
        if (mode === "blue") {
          this.opticsGfx.fillStyle(2658559, 0.22);
          this.opticsGfx.fillEllipse(this.px, playerCy + 16, 150, 62);
          this.opticsGfx.lineStyle(2, 5030655, 0.52);
          this.opticsGfx.strokeEllipse(this.px, playerCy, 132, 74);
        } else if (mode === "red") {
          this.opticsGfx.fillStyle(16721996, 0.24);
          this.opticsGfx.beginPath();
          this.opticsGfx.moveTo(this.px + 34, playerCy);
          this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE, playerCy - 145);
          this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE, playerCy + 145);
          this.opticsGfx.closePath();
          this.opticsGfx.fillPath();
          this.opticsGfx.fillStyle(16732784, 0.16);
          this.opticsGfx.beginPath();
          this.opticsGfx.moveTo(this.px + 34, playerCy);
          this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE * 0.85, playerCy - 72);
          this.opticsGfx.lineTo(this.px + OPTICS.SCAN_RANGE * 0.85, playerCy + 72);
          this.opticsGfx.closePath();
          this.opticsGfx.fillPath();
        } else {
          this.opticsGfx.fillStyle(col, 0.12);
          this.opticsGfx.fillCircle(this.px, playerCy, 46);
        }
      }
      for (const c of this.creatures) {
        if (c.scanProgress > 0 && !c.scanned) {
          this.opticsGfx.lineStyle(2.5, 16732784, 0.85);
          this.opticsGfx.beginPath();
          this.opticsGfx.arc(
            c.sprite.x,
            c.sprite.y - c.radius,
            c.radius + 10,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * Math.min(1, c.scanProgress)
          );
          this.opticsGfx.strokePath();
        }
      }
      for (const fw of this.flashWaves) {
        this.opticsGfx.lineStyle(5, 3729663, fw.alpha * 0.9);
        this.opticsGfx.strokeCircle(fw.x, fw.y, fw.radius);
        this.opticsGfx.lineStyle(3, 16727239, fw.alpha * 0.75);
        this.opticsGfx.strokeCircle(fw.x, fw.y, fw.radius * 0.84);
      }
      this.squallGfx.clear();
      if (this.screen === "playing" || this.screen === "paused") {
        const squallAlpha = this.inSquall ? 0.38 : 0.2;
        this.squallGfx.fillStyle(2624586, squallAlpha);
        this.squallGfx.fillRect(0, 0, w, this.safeTopY);
        this.squallGfx.lineStyle(2, 13192191, 0.65);
        this.squallGfx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const wy = this.safeTopY + Math.sin(x * 0.02 + this.simTime * 3.2) * 5;
          if (x === 0) this.squallGfx.moveTo(x, wy);
          else this.squallGfx.lineTo(x, wy);
        }
        this.squallGfx.strokePath();
        this.squallGfx.fillStyle(2624586, squallAlpha);
        this.squallGfx.fillRect(0, this.safeBottomY, w, h - this.safeBottomY);
        this.squallGfx.lineStyle(2, 13192191, 0.65);
        this.squallGfx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const wy = this.safeBottomY + Math.sin(x * 0.02 - this.simTime * 3.2) * 5;
          if (x === 0) this.squallGfx.moveTo(x, wy);
          else this.squallGfx.lineTo(x, wy);
        }
        this.squallGfx.strokePath();
      }
    }
    finishRun(outcome) {
      this.screen = outcome;
      if (outcome === "victory") {
        this.score += 2e3;
        gameAudio.playZonePing();
      } else {
        gameAudio.playDamage();
      }
      const updated = {
        bestDepth: Math.max(this.saveRecord.bestDepth, Math.round(this.depth)),
        bestScore: Math.max(this.saveRecord.bestScore, Math.round(this.score)),
        victories: this.saveRecord.victories + (outcome === "victory" ? 1 : 0)
      };
      this.saveRecord = updated;
      this.hud.updateBestRecord(updated);
      void saveState("abyssal_wavelength_save_v1", updated);
      this.syncPublicState();
    }
    syncPublicState() {
      const zone = getZoneForDepth(this.depth);
      this.publicState.screen = this.screen;
      this.publicState.depth = Math.round(this.depth * 10) / 10;
      this.publicState.zone = zone.name;
      this.publicState.score = Math.round(this.score);
      this.publicState.scans = this.scans;
      this.publicState.lives = this.lipid > 0 ? 1 : 0;
      this.publicState.surgeActive = this.surgeState === "active";
      this.publicState.player.x = Math.round(this.px);
      this.publicState.player.y = Math.round(this.py);
      this.publicState.player.vx = Math.round(this.pvx);
      this.publicState.player.vy = Math.round(this.pvy);
      this.publicState.player.wavelengthNm = Math.round(this.wavelengthNm);
      this.publicState.player.mode = classifyWavelength(this.wavelengthNm);
      this.publicState.player.lipid = Math.round(this.lipid * 10) / 10;
      this.publicState.player.energy = Math.round(this.energy * 10) / 10;
      this.publicState.player.flashCooldown = Math.round(this.flashCooldown * 100) / 100;
      this.publicState.player.inSquall = this.inSquall;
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-root",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#040715",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      powerPreference: "high-performance"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, GameScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZJT2FsNi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvdWkvT3NjaWxsb3Njb3BlSHVkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQwNzE1JyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgR2FtZVNjZW5lXSxcbn07XG5cbm5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNvbnN0IEFOSU1fUEFDS1MgPSBbXG4gICdzdWJfc3dpbScsXG4gICdsYW50ZXJuZmlzaF9zd2ltJyxcbiAgJ2hhdGNoZXRmaXNoX3N3aW0nLFxuICAndmlwZXJmaXNoX3N3aW0nLFxuICAndmlwZXJmaXNoX2x1bmdlJyxcbiAgJ3NxdWlkX3N3aW0nLFxuICAnc2lwaG9ub3Bob3JlX2RyaWZ0Jyxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL29jZWFuX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fbWlkX2xheWVyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vY2Vhbl9taWRfbGF5ZXIucG5nJyk7XG5cbiAgICAvLyBTdGF0aWMgcGlja3VwcyAmIGZhbGxiYWNrIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jpb19nZWwnLCAnYXNzZXRzL3Nwcml0ZXMvYmlvX2dlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5rdG9uX2Jsb29tJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5rdG9uX2Jsb29tLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VibWVyc2libGVfaWRsZScsICdhc3NldHMvc3VibWVyc2libGVfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhbnRlcm5maXNoX2lkbGUnLCAnYXNzZXRzL2xhbnRlcm5maXNoX2lkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYXRjaGV0ZmlzaF9pZGxlJywgJ2Fzc2V0cy9oYXRjaGV0ZmlzaF9pZGxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlwZXJmaXNoX2lkbGUnLCAnYXNzZXRzL3ZpcGVyZmlzaF9pZGxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3F1aWRfaWRsZScsICdhc3NldHMvc3F1aWRfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NpcGhvbm9waG9yZV9pZGxlJywgJ2Fzc2V0cy9zaXBob25vcGhvcmVfaWRsZS5wbmcnKTtcblxuICAgIC8vIFZpZGVvLWdlbmVyYXRlZCBzcHJpdGUgYW5pbWF0aW9uIHBhY2tzXG4gICAgZm9yIChjb25zdCBhbmltIG9mIEFOSU1fUEFDS1MpIHtcbiAgICAgIHRoaXMubG9hZC5wYWNrKGAke2FuaW19X3BhY2tgLCBgYXNzZXRzLyR7YW5pbX0vcGFjay5qc29uYCk7XG4gICAgfVxuXG4gICAgLy8gS2ljayBvZmYgYXVkaW8gcHJlbG9hZCBjb25jdXJyZW50bHlcbiAgICB2b2lkIGdhbWVBdWRpby5wcmVsb2FkKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIENyZWF0ZSBzdWJ0bGUgcHJvY2VkdXJhbCByYWRpYWwgZ2xvdyB0ZXh0dXJlIGZvciBtYXJpbmUgc25vdyAmIG9wdGljcyBwYXJ0aWNsZXNcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2Z0X2RvdCcpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc29mdF9kb3QnLCAzMiwgMzIpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMSwgMTYsIDE2LCAxNSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMTgwLDI0NSwyNTUsMC42NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsMjMyLDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDMyLCAzMik7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW5zdXJlIGZvbnRzIGFyZSBsb2FkZWQgYmVmb3JlIGVudGVyaW5nIEdhbWVTY2VuZVxuICAgIGNvbnN0IHN0YXJ0R2FtZVNjZW5lID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihzdGFydEdhbWVTY2VuZSwgc3RhcnRHYW1lU2NlbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydEdhbWVTY2VuZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FieXNzYWxfYmdtLm1wMycsXG4gIHR1bmU6ICdhc3NldHMvYXVkaW8vc2Z4X3R1bmUud2F2JyxcbiAgZmxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsYXNoLndhdicsXG4gIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gIHJlcGFpcjogJ2Fzc2V0cy9hdWRpby9zZnhfcmVwYWlyLndhdicsXG4gIGRhbWFnZTogJ2Fzc2V0cy9hdWRpby9zZnhfZGFtYWdlLndhdicsXG4gIHByZXNzdXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wcmVzc3VyZS53YXYnLFxuICBzdXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2Uud2F2JyxcbiAgem9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfem9uZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFR1bmVTeW50aE1zID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhYnlzc2FsX3dhdmVsZW5ndGhfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gZGVjb2RpbmcgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHVuZShubTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmF0ZSA9IDAuNzggKyAoKG5tIC0gNDUwKSAvIDI1MCkgKiAwLjU1O1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndHVuZScsIHsgdm9sdW1lOiAwLjM2LCByYXRlLCBtaW5HYXBNczogODUgfSk7XG5cbiAgICAvLyBTdWJ0bGUgcHJvY2VkdXJhbCBvc2NpbGxvc2NvcGUgc2luZSBibGlwIHRocm91Z2ggc2hhcmVkIHNmeEdhaW5cbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFR1bmVTeW50aE1zIDwgODUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUdW5lU3ludGhNcyA9IG5vd01zO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGdhaW5CdXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWdhaW5CdXMgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIC8vIEhpZ2hlciB3YXZlbGVuZ3RoIChyZWQpIC0+IGxvd2VyIGZyZXF1ZW5jeSwgc2hvcnRlciB3YXZlbGVuZ3RoIChibHVlKSAtPiBoaWdoZXIgcGl0Y2hcbiAgICAgIGNvbnN0IGZyZXEgPSA2NDAgLSAoKG5tIC0gNDUwKSAvIDI1MCkgKiAzMjA7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgY3R4LmN1cnJlbnRUaW1lICsgMC4wMTUpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIGN0eC5jdXJyZW50VGltZSArIDAuMTEpO1xuICAgICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICAgIGVudi5jb25uZWN0KGdhaW5CdXMpO1xuICAgICAgb3NjLnN0YXJ0KCk7XG4gICAgICBvc2Muc3RvcChjdHguY3VycmVudFRpbWUgKyAwLjEyKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBzY2hlZHVsaW5nIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Rmxhc2goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmbGFzaCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BpY2t1cCcsIHsgdm9sdW1lOiAwLjU4LCBqaXR0ZXI6IDAuMDYsIG1pbkdhcE1zOiA5MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmVwYWlyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVwYWlyJywgeyB2b2x1bWU6IDAuNjIsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGFtYWdlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZGFtYWdlJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDE4MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UHJlc3N1cmVDcmVhaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ByZXNzdXJlJywgeyB2b2x1bWU6IDAuNDUsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDkwMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdXJnZScsIHsgdm9sdW1lOiAwLjYsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDgwMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Wm9uZVBpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd6b25lJywgeyB2b2x1bWU6IDAuNTgsIG1pbkdhcE1zOiA1MDAgfSk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgY2xhc3NpZnlXYXZlbGVuZ3RoLFxuICBnZXRab25lRm9yRGVwdGgsXG4gIE1BWF9ERVBUSCxcbiAgT1BUSUNTLFxuICB3YXZlbGVuZ3RoVG9Db2xvckludCxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7XG4gIENyZWF0dXJlS2luZCxcbiAgUGlja3VwS2luZCxcbiAgUHVibGljR2FtZVN0YXRlLFxuICBTYXZlUmVjb3JkLFxuICBTY3JlZW5TdGF0ZSxcbiAgV2F2ZWxlbmd0aE1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE9zY2lsbG9zY29wZUh1ZCB9IGZyb20gJy4uL3VpL09zY2lsbG9zY29wZUh1ZCc7XG5cbmludGVyZmFjZSBBbmltTWV0YSB7XG4gIG9yaWdpbjogW251bWJlciwgbnVtYmVyXTtcbiAgZnJhbWVXOiBudW1iZXI7XG4gIGZyYW1lSDogbnVtYmVyO1xuICBoYXNBbmltOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQ3JlYXR1cmVFbnRpdHkge1xuICBraW5kOiBDcmVhdHVyZUtpbmQ7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFpU3RhdGU6ICdwYXRyb2wnIHwgJ3RlbGVncmFwaCcgfCAnbHVuZ2UnIHwgJ3N0dW5uZWQnIHwgJ2ZsZWUnO1xuICBhaVRpbWVyOiBudW1iZXI7XG4gIHNjYW5Qcm9ncmVzczogbnVtYmVyO1xuICBzY2FubmVkOiBib29sZWFuO1xuICByZXZlYWxlZEFscGhhOiBudW1iZXI7XG4gIGhpdENvb2xkb3duOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQaWNrdXBFbnRpdHkge1xuICBraW5kOiBQaWNrdXBLaW5kO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHZ4OiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVmVudEVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbm93UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICB0aW50OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbGFzaFdhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdMYWJlbCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUmVjb3JkID0ge1xuICBiZXN0RGVwdGg6IDAsXG4gIGJlc3RTY29yZTogMCxcbiAgdmljdG9yaWVzOiAwLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgaHVkITogT3NjaWxsb3Njb3BlSHVkO1xuICBwcml2YXRlIHNhdmVSZWNvcmQ6IFNhdmVSZWNvcmQgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIC8vIERpc3BsYXkgbGF5ZXJzXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbWlkVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGRlcHRoT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3VuUmF5c0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3b3JsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcHRpY3NHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3F1YWxsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYXllclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG5cbiAgLy8gQW5pbWF0aW9uIG1ldGFkYXRhXG4gIHByaXZhdGUgYW5pbU1ldGEgPSBuZXcgTWFwPHN0cmluZywgQW5pbU1ldGE+KCk7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGRlcHRoID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50Wm9uZUlkID0gJ2VwaXBlbGFnaWMnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzY2FucyA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcHggPSAyNjA7XG4gIHByaXZhdGUgcHkgPSAzNjA7XG4gIHByaXZhdGUgcHZ4ID0gMDtcbiAgcHJpdmF0ZSBwdnkgPSAwO1xuICBwcml2YXRlIHdhdmVsZW5ndGhObSA9IE9QVElDUy5CTFVFX0RFRkFVTFQ7XG4gIHByaXZhdGUgbGlwaWQgPSAxMDA7XG4gIHByaXZhdGUgZW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIGZsYXNoQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGZsYXNoSGVhdCA9IDA7XG4gIHByaXZhdGUgaW52dWxuVGltZXIgPSAwO1xuICBwcml2YXRlIGluU3F1YWxsID0gZmFsc2U7XG4gIHByaXZhdGUgcHJlc3N1cmVDcmVha1RpbWVyID0gMDtcblxuICAvLyBTcXVhbGwgJiBTdXJnZXNcbiAgcHJpdmF0ZSBzYWZlVG9wWSA9IDYwO1xuICBwcml2YXRlIHNhZmVCb3R0b21ZID0gNjYwO1xuICBwcml2YXRlIHN1cmdlVGltZXIgPSAxNTtcbiAgcHJpdmF0ZSBzdXJnZVN0YXRlOiAnaWRsZScgfCAndGVsZWdyYXBoJyB8ICdhY3RpdmUnID0gJ2lkbGUnO1xuICBwcml2YXRlIHN1cmdlRGlyWCA9IDE7XG4gIHByaXZhdGUgc3VyZ2VEaXJZID0gMDtcblxuICAvLyBTcGF3bmVycyAmIEVudGl0aWVzXG4gIHByaXZhdGUgY3JlYXR1cmVzOiBDcmVhdHVyZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGlja3VwczogUGlja3VwRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB2ZW50czogVmVudEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgc25vdzogU25vd1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbGFzaFdhdmVzOiBGbGFzaFdhdmVbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nTGFiZWxzOiBGbG9hdGluZ0xhYmVsW10gPSBbXTtcbiAgcHJpdmF0ZSBjcmVhdHVyZVNwYXduVGltZXIgPSAxLjY7XG4gIHByaXZhdGUgcGlja3VwU3Bhd25UaW1lciA9IDIuODtcbiAgcHJpdmF0ZSB2ZW50U3Bhd25UaW1lciA9IDcuNTtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEVTQzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBPTkU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgVFdPOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFRIUkVFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIE06IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcG9pbnRlckRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0WCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclRhcmdldFkgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgcHVibGljIHB1YmxpY1N0YXRlOiBQdWJsaWNHYW1lU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIGRlcHRoOiAwLFxuICAgIHpvbmU6ICdFUElQRUxBR0lDJyxcbiAgICBzY29yZTogMCxcbiAgICBzY2FuczogMCxcbiAgICBsaXZlczogMSxcbiAgICBzdXJnZUFjdGl2ZTogZmFsc2UsXG4gICAgcGxheWVyOiB7XG4gICAgICB4OiAyNjAsXG4gICAgICB5OiAzNjAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgd2F2ZWxlbmd0aE5tOiBPUFRJQ1MuQkxVRV9ERUZBVUxULFxuICAgICAgbW9kZTogJ2JsdWUnLFxuICAgICAgbGlwaWQ6IDEwMCxcbiAgICAgIGVuZXJneTogMTAwLFxuICAgICAgZmxhc2hDb29sZG93bjogMCxcbiAgICAgIGluU3F1YWxsOiBmYWxzZSxcbiAgICB9LFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldEFycmF5cygpO1xuICAgIHRoaXMubG9hZEFuaW1NZXRhZGF0YSgpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIFBhcmFsbGF4IExheWVyc1xuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnb2NlYW5fYmcnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zdW5SYXlzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLm1pZFRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIGgsIHcsIDUxMiwgJ29jZWFuX21pZF9sYXllcicpLnNldE9yaWdpbigwLCAxKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmRlcHRoT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHcsIGgsIDB4MDMwNjE2LCAwLjEyKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5vcHRpY3NHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLm9wdGljc0dmeC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIFBsYXllciBzdWJtZXJzaWJsZVxuICAgIHRoaXMucHggPSBNYXRoLm1heCgxNDAsIHcgKiAwLjI0KTtcbiAgICB0aGlzLnB5ID0gaCAqIDAuNTtcbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuc3Bhd25BbmltYXRlZFNwcml0ZSgnc3ViX3N3aW0nLCAnc3VibWVyc2libGVfaWRsZScsIHRoaXMucHgsIHRoaXMucHksIDEwKTtcblxuICAgIC8vIFByZXNzdXJlIFNxdWFsbCBmcm9udCBsYXllciAoYWJvdmUgc3ByaXRlcywgYmVsb3cgSFVEKVxuICAgIHRoaXMuc3F1YWxsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBQb3B1bGF0ZSBtYXJpbmUgc25vd1xuICAgIHRoaXMuaW5pdE1hcmluZVNub3codywgaCk7XG5cbiAgICAvLyBTZXR1cCBIVUQgb25jZVxuICAgIGlmICghdGhpcy5odWQpIHtcbiAgICAgIHRoaXMuaHVkID0gbmV3IE9zY2lsbG9zY29wZUh1ZCh7XG4gICAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRSdW4oKSxcbiAgICAgICAgb25QYXVzZTogKCkgPT4gdGhpcy5wYXVzZUdhbWUoKSxcbiAgICAgICAgb25SZXN1bWU6ICgpID0+IHRoaXMucmVzdW1lR2FtZSgpLFxuICAgICAgICBvblJlc3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRSdW4oKSxcbiAgICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBnYW1lQXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgICAgICBvblR1bmVXYXZlbGVuZ3RoOiAobm0pID0+IHRoaXMuc2V0V2F2ZWxlbmd0aChubSksXG4gICAgICAgIG9uVHJpZ2dlckZsYXNoOiAoKSA9PiB0aGlzLnRyaWdnZXJGbGFzaCgpLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuaHVkLnNldE11dGVkVmlzdWFsKGdhbWVBdWRpby5pc011dGVkKCkpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBiZXN0IHJlY29yZHNcbiAgICB2b2lkIGxvYWRTdGF0ZTxTYXZlUmVjb3JkPignYWJ5c3NhbF93YXZlbGVuZ3RoX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlUmVjb3JkID0ge1xuICAgICAgICBiZXN0RGVwdGg6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3REZXB0aCkgPyBsb2FkZWQuYmVzdERlcHRoIDogMCxcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0U2NvcmUpID8gbG9hZGVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgIHZpY3RvcmllczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udmljdG9yaWVzKSA/IGxvYWRlZC52aWN0b3JpZXMgOiAwLFxuICAgICAgfTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUJlc3RSZWNvcmQodGhpcy5zYXZlUmVjb3JkKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkICYgUG9pbnRlciBJbnB1dFxuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBSZXNpemUgTGF5b3V0XG4gICAgdGhpcy5hcHBseUxheW91dCh3LCBoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMucHVibGljU3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHRoaXMuc2ltRGV0ZXJtaW5pc3RpYyhzZWNvbmRzKSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnBhdXNlR2FtZSgpLFxuICAgICAgcmVzdW1lOiAoKSA9PiB0aGlzLnJlc3VtZUdhbWUoKSxcbiAgICAgIHN0YXJ0UnVuOiAoKSA9PiB0aGlzLnN0YXJ0UnVuKCksXG4gICAgICBzZXRXYXZlbGVuZ3RoOiAobm06IG51bWJlcikgPT4gdGhpcy5zZXRXYXZlbGVuZ3RoKG5tKSxcbiAgICAgIHRyaWdnZXJGbGFzaDogKCkgPT4gdGhpcy50cmlnZ2VyRmxhc2goKSxcbiAgICAgIHNldERlcHRoRm9yVGVzdDogKGQ6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLmRlcHRoID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUFYX0RFUFRILCBkKSk7XG4gICAgICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gICAgICB9LFxuICAgIH07XG5cbiAgICAvLyBSZWFkeSBvbiB0aXRsZSBzY3JlZW4gd2l0aCBsaXZlIGFtYmllbnQgb2NlYW4gYmVoaW5kIGl0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gICAgdGhpcy5odWQuc2V0UmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRBcnJheXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JlYXR1cmVzKSBjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGlja3VwcykgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgbCBvZiB0aGlzLmZsb2F0aW5nTGFiZWxzKSBsLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuY3JlYXR1cmVzID0gW107XG4gICAgdGhpcy5waWNrdXBzID0gW107XG4gICAgdGhpcy52ZW50cyA9IFtdO1xuICAgIHRoaXMuZmxhc2hXYXZlcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEFuaW1NZXRhZGF0YSgpOiB2b2lkIHtcbiAgICBjb25zdCBrZXlzID0gW1xuICAgICAgJ3N1Yl9zd2ltJyxcbiAgICAgICdsYW50ZXJuZmlzaF9zd2ltJyxcbiAgICAgICdoYXRjaGV0ZmlzaF9zd2ltJyxcbiAgICAgICd2aXBlcmZpc2hfc3dpbScsXG4gICAgICAndmlwZXJmaXNoX2x1bmdlJyxcbiAgICAgICdzcXVpZF9zd2ltJyxcbiAgICAgICdzaXBob25vcGhvcmVfZHJpZnQnLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBrZXkgb2Yga2V5cykge1xuICAgICAgY29uc3QganNvbiA9IHRoaXMuY2FjaGUuanNvbi5nZXQoYCR7a2V5fV9fYW5pbXNgKSBhc1xuICAgICAgICB8IHsgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXTsgdGV4dHVyZVNpemU/OiBbbnVtYmVyLCBudW1iZXJdIH1cbiAgICAgICAgfCB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBoYXNBbmltID0gdGhpcy5hbmltcy5leGlzdHMoa2V5KSAmJiB0aGlzLnRleHR1cmVzLmV4aXN0cyhgJHtrZXl9X19mMDAwYCk7XG4gICAgICBjb25zdCBvcmlnaW46IFtudW1iZXIsIG51bWJlcl0gPVxuICAgICAgICBqc29uICYmIEFycmF5LmlzQXJyYXkoanNvbi5vcmlnaW4pICYmIGpzb24ub3JpZ2luLmxlbmd0aCA9PT0gMlxuICAgICAgICAgID8gW2pzb24ub3JpZ2luWzBdLCBqc29uLm9yaWdpblsxXV1cbiAgICAgICAgICA6IFswLjUsIDAuNV07XG4gICAgICBjb25zdCBmcmFtZVcgPSBqc29uPy50ZXh0dXJlU2l6ZT8uWzBdID8/IDEyODtcbiAgICAgIGNvbnN0IGZyYW1lSCA9IGpzb24/LnRleHR1cmVTaXplPy5bMV0gPz8gMTI4O1xuICAgICAgdGhpcy5hbmltTWV0YS5zZXQoa2V5LCB7IG9yaWdpbiwgZnJhbWVXLCBmcmFtZUgsIGhhc0FuaW0gfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkFuaW1hdGVkU3ByaXRlKFxuICAgIGFuaW1LZXk6IHN0cmluZyxcbiAgICBmYWxsYmFja0tleTogc3RyaW5nLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgZGVwdGhMYXllcjogbnVtYmVyLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlIHtcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YS5nZXQoYW5pbUtleSk7XG4gICAgaWYgKG1ldGEgJiYgbWV0YS5oYXNBbmltKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHgsIHksIGAke2FuaW1LZXl9X19mMDAwYClcbiAgICAgICAgLnNldE9yaWdpbihtZXRhLm9yaWdpblswXSwgbWV0YS5vcmlnaW5bMV0pXG4gICAgICAgIC5zZXREZXB0aChkZXB0aExheWVyKTtcbiAgICAgIHNwcml0ZS5wbGF5KGFuaW1LZXkpO1xuICAgICAgcmV0dXJuIHNwcml0ZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYWRkLnNwcml0ZSh4LCB5LCBmYWxsYmFja0tleSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aChkZXB0aExheWVyKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdUaWxlIHx8ICF0aGlzLm1pZFRpbGUgfHwgIXRoaXMuZGVwdGhPdmVybGF5KSByZXR1cm47XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBiZ1NjYWxlWSA9IE1hdGgubWF4KDEsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUoYmdTY2FsZVksIGJnU2NhbGVZKTtcblxuICAgIGNvbnN0IG1pZFNjYWxlID0gTWF0aC5tYXgoMC40MiwgaCAvIDEwMjQpO1xuICAgIHRoaXMubWlkVGlsZS5zZXRQb3NpdGlvbigwLCBoKTtcbiAgICB0aGlzLm1pZFRpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLm1pZFRpbGUuc2V0VGlsZVNjYWxlKG1pZFNjYWxlLCBtaWRTY2FsZSk7XG5cbiAgICB0aGlzLmRlcHRoT3ZlcmxheS5zZXRTaXplKHcsIGgpO1xuXG4gICAgdGhpcy5weCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHgsIDY0LCBNYXRoLm1heCgxMjAsIHcgLSA2NCkpO1xuICAgIHRoaXMucHkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnB5LCA1NiwgTWF0aC5tYXgoMTIwLCBoIC0gNTYpKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1hcmluZVNub3codzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNub3cgPSBbXTtcbiAgICBjb25zdCBjb3VudCA9IDY4O1xuICAgIGNvbnN0IHRpbnRzID0gWzB4NmVmM2ZmLCAweDRjYTZmZiwgMHhmZjZiZTAsIDB4YjhmNmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuc25vdy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHcsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBoLFxuICAgICAgICBzcGVlZDogMjIgKyBNYXRoLnJhbmRvbSgpICogNjQsXG4gICAgICAgIHNpemU6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIHRpbnQ6IHRpbnRzW2kgJSB0aW50cy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IGtiLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgVzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgUToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgICAgRToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgU1BBQ0U6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBFU0M6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRVNDKSxcbiAgICAgICAgT05FOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk9ORSksXG4gICAgICAgIFRXTzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICBUSFJFRToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5USFJFRSksXG4gICAgICAgIE06IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmtleXMuU1BBQ0Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRmxhc2goKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMua2V5cy5FU0Mub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnBhdXNlR2FtZSgpO1xuICAgICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRoaXMucmVzdW1lR2FtZSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMua2V5cy5PTkUub24oJ2Rvd24nLCAoKSA9PiB0aGlzLnNldFdhdmVsZW5ndGgoT1BUSUNTLkJMVUVfREVGQVVMVCkpO1xuICAgICAgdGhpcy5rZXlzLlRXTy5vbignZG93bicsICgpID0+IHRoaXMuc2V0V2F2ZWxlbmd0aChPUFRJQ1MuRFJJRlRfREVGQVVMVCkpO1xuICAgICAgdGhpcy5rZXlzLlRIUkVFLm9uKCdkb3duJywgKCkgPT4gdGhpcy5zZXRXYXZlbGVuZ3RoKE9QVElDUy5SRURfREVGQVVMVCkpO1xuICAgICAgdGhpcy5rZXlzLk0ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gZ2FtZUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWQuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTW91c2Ugd2hlZWwgd2F2ZWxlbmd0aCB0dW5pbmdcbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9nb3M6IHVua25vd24sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGRlbHRhID0gZHkgPiAwID8gMTUgOiAtMTU7XG4gICAgICAgIHRoaXMuc2V0V2F2ZWxlbmd0aCh0aGlzLndhdmVsZW5ndGhObSArIGRlbHRhKTtcbiAgICAgIH0sXG4gICAgKTtcblxuICAgIC8vIERpcmVjdCB0b3VjaCAvIHBvaW50ZXIgZHJhZyBzdGVlcmluZyBvbiBjYW52YXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRmxhc2goKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WSA9IHBvaW50ZXIueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucG9pbnRlckRyYWdBY3RpdmUgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclRhcmdldFkgPSBwb2ludGVyLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnJlc2V0QXJyYXlzKCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmRlcHRoID0gMDtcbiAgICB0aGlzLmN1cnJlbnRab25lSWQgPSAnZXBpcGVsYWdpYyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zY2FucyA9IDA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcblxuICAgIHRoaXMucHggPSBNYXRoLm1heCgxMzAsIHcgKiAwLjI0KTtcbiAgICB0aGlzLnB5ID0gaCAqIDAuNDg7XG4gICAgdGhpcy5wdnggPSAwO1xuICAgIHRoaXMucHZ5ID0gMDtcbiAgICB0aGlzLndhdmVsZW5ndGhObSA9IE9QVElDUy5CTFVFX0RFRkFVTFQ7XG4gICAgdGhpcy5saXBpZCA9IDEwMDtcbiAgICB0aGlzLmVuZXJneSA9IDEwMDtcbiAgICB0aGlzLmZsYXNoQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuZmxhc2hIZWF0ID0gMDtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMDtcbiAgICB0aGlzLmluU3F1YWxsID0gZmFsc2U7XG4gICAgdGhpcy5wcmVzc3VyZUNyZWFrVGltZXIgPSAwO1xuICAgIHRoaXMucG9pbnRlckRyYWdBY3RpdmUgPSBmYWxzZTtcblxuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDE1O1xuICAgIHRoaXMuc3VyZ2VTdGF0ZSA9ICdpZGxlJztcbiAgICB0aGlzLmNyZWF0dXJlU3Bhd25UaW1lciA9IDEuNDtcbiAgICB0aGlzLnBpY2t1cFNwYXduVGltZXIgPSAyLjQ7XG4gICAgdGhpcy52ZW50U3Bhd25UaW1lciA9IDYuNTtcblxuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHgsIHRoaXMucHkpLnNldFJvdGF0aW9uKDApLmNsZWFyVGludCgpO1xuICAgIC8vIFNlZWQgaW1tZWRpYXRlIGJpb2x1bWluZXNjZW50IGxpZmUgYWhlYWQgb2YgdGhlIHN1Ym1lcnNpYmxlXG4gICAgdGhpcy5zcGF3bkNyZWF0dXJlKCdsYW50ZXJuZmlzaCcpO1xuICAgIHRoaXMuc3Bhd25DcmVhdHVyZSgnbGFudGVybmZpc2gnKTtcbiAgICBpZiAodGhpcy5jcmVhdHVyZXMubGVuZ3RoID49IDIpIHtcbiAgICAgIHRoaXMuY3JlYXR1cmVzWzBdLnNwcml0ZS54ID0gdyAqIDAuNzI7XG4gICAgICB0aGlzLmNyZWF0dXJlc1sxXS5zcHJpdGUueCA9IHcgKiAwLjg4O1xuICAgIH1cbiAgICB0aGlzLnNwYXduUGlja3VwKCdwbGFua3RvbicpO1xuICAgIGlmICh0aGlzLnBpY2t1cHMubGVuZ3RoID49IDEpIHtcbiAgICAgIHRoaXMucGlja3Vwc1swXS5zcHJpdGUueCA9IHcgKiAwLjYyO1xuICAgIH1cbiAgICB0aGlzLmh1ZC5zaG93QmFubmVyKCdERVNDRU5ESU5HOiBFUElQRUxBR0lDIFpPTkUgKDBtKScsICdjeWFuJywgMi40KTtcbiAgICBnYW1lQXVkaW8ucGxheVpvbmVQaW5nKCk7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZUdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lR2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwYXVzZWQnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRXYXZlbGVuZ3RoKG5tOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZChubSAvIDUpICogNSwgT1BUSUNTLk1JTl9OTSwgT1BUSUNTLk1BWF9OTSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IHRoaXMud2F2ZWxlbmd0aE5tKSB7XG4gICAgICB0aGlzLndhdmVsZW5ndGhObSA9IGNsYW1wZWQ7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBnYW1lQXVkaW8ucGxheVR1bmUoY2xhbXBlZCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRmxhc2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5mbGFzaENvb2xkb3duID4gMC4wMSB8fCB0aGlzLmVuZXJneSA8IE9QVElDUy5GTEFTSF9FTkVSR1lfQ09TVCkgcmV0dXJuO1xuXG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIE9QVElDUy5GTEFTSF9FTkVSR1lfQ09TVCk7XG4gICAgdGhpcy5mbGFzaENvb2xkb3duID0gT1BUSUNTLkZMQVNIX0NPT0xET1dOO1xuICAgIHRoaXMuZmxhc2hIZWF0ICs9IDEuMDtcblxuICAgIHRoaXMuZmxhc2hXYXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMucHgsXG4gICAgICB5OiB0aGlzLnB5LFxuICAgICAgcmFkaXVzOiAyNixcbiAgICAgIG1heFJhZGl1czogT1BUSUNTLkZMQVNIX1JBRElVUyxcbiAgICAgIGFscGhhOiAxLjAsXG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZC5wdWxzZU9zY2lsbG9zY29wZUZsYXNoKCk7XG4gICAgZ2FtZUF1ZGlvLnBsYXlGbGFzaCgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuXG4gICAgLy8gUmVwZWwgLyBzdHVuIG5lYXJieSBjcmVhdHVyZXNcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmVhdHVyZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0gYy5zcHJpdGUueCAtIHRoaXMucHg7XG4gICAgICBjb25zdCBkeSA9IGMuc3ByaXRlLnkgLSB0aGlzLnB5O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDw9IE9QVElDUy5GTEFTSF9SQURJVVMpIHtcbiAgICAgICAgY29uc3QgbnggPSBkaXN0ID4gMSA/IGR4IC8gZGlzdCA6IDE7XG4gICAgICAgIGNvbnN0IG55ID0gZGlzdCA+IDEgPyBkeSAvIGRpc3QgOiAwO1xuICAgICAgICBpZiAoYy5raW5kID09PSAndmlwZXJmaXNoJyB8fCBjLmtpbmQgPT09ICdzcXVpZCcgfHwgYy5raW5kID09PSAnaGF0Y2hldGZpc2gnKSB7XG4gICAgICAgICAgYy5haVN0YXRlID0gJ3N0dW5uZWQnO1xuICAgICAgICAgIGMuYWlUaW1lciA9IDIuNjtcbiAgICAgICAgICBjLnZ4ID0gbnggKiAyNDA7XG4gICAgICAgICAgYy52eSA9IG55ICogMTcwO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKGMuc3ByaXRlLngsIGMuc3ByaXRlLnkgLSAyNiwgJ1NUQVJUTEVEIScsICcjMzhlOGZmJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoYy5raW5kID09PSAnbGFudGVybmZpc2gnKSB7XG4gICAgICAgICAgYy5haVN0YXRlID0gJ2ZsZWUnO1xuICAgICAgICAgIGMuYWlUaW1lciA9IDIuMjtcbiAgICAgICAgICBjLnZ4ID0gbnggKiAyNjA7XG4gICAgICAgICAgYy52eSA9IG55ICogMTYwO1xuICAgICAgICB9IGVsc2UgaWYgKGMua2luZCA9PT0gJ3NpcGhvbm9waG9yZScpIHtcbiAgICAgICAgICBjLnZ4ICs9IG54ICogMTMwO1xuICAgICAgICAgIGMudnkgKz0gbnkgKiA5MDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJpc2svUmV3YXJkOiBPdmVydXNpbmcgYnVyZ2xhci1hbGFybSBmbGFzaCBhdHRyYWN0cyBhIEdpYW50IEFieXNzYWwgU3F1aWQgaW4gZGVlcCB6b25lcyFcbiAgICBpZiAodGhpcy5mbGFzaEhlYXQgPj0gMi42ICYmIHRoaXMuZGVwdGggPj0gNDUwKSB7XG4gICAgICB0aGlzLmZsYXNoSGVhdCA9IDAuODtcbiAgICAgIHRoaXMuaHVkLnNob3dCYW5uZXIoJ0ZMQVNIIE9WRVJVU0UgXHUyMDE0IEFQRVggU1FVSUQgQVRUUkFDVEVEIScsICdkYW5nZXInLCAzLjApO1xuICAgICAgdGhpcy5zcGF3bkNyZWF0dXJlKCdzcXVpZCcpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1B1YmxpY1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2ltRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJEeW5hbWljTGF5ZXJzKCk7XG4gICAgdGhpcy5odWQudXBkYXRlKHRoaXMucHVibGljU3RhdGUsIDAuMDE2KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgICAgdGhpcy51cGRhdGVBbWJpZW50QmFja2Ryb3AoZHQsIDcwKTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHgsIHRoaXMucHkgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjEpICogMTApO1xuICAgICAgdGhpcy5yZW5kZXJEeW5hbWljTGF5ZXJzKCk7XG4gICAgICB0aGlzLmh1ZC51cGRhdGUodGhpcy5wdWJsaWNTdGF0ZSwgZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyRHluYW1pY0xheWVycygpO1xuICAgIH1cblxuICAgIHRoaXMuaHVkLnVwZGF0ZSh0aGlzLnB1YmxpY1N0YXRlLCBkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgY29uc3Qgem9uZSA9IGdldFpvbmVGb3JEZXB0aCh0aGlzLmRlcHRoKTtcblxuICAgIC8vIDEuIENvbnRpbnVvdXMgRGVwdGggUHJvZ3Jlc3Npb24gKGZhc3RlciB3aGVuIGRpdmluZyBpbiBsb3dlciBoYWxmKVxuICAgIGNvbnN0IHZlcnRpY2FsUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnB5IC8gTWF0aC5tYXgoMSwgaCksIDAsIDEpO1xuICAgIGNvbnN0IGRpdmVCb251cyA9IDAuNzIgKyB2ZXJ0aWNhbFJhdGlvICogMC42NTtcbiAgICB0aGlzLmRlcHRoID0gTWF0aC5taW4oTUFYX0RFUFRILCB0aGlzLmRlcHRoICsgem9uZS5kZXNjZW50UmF0ZSAqIGRpdmVCb251cyAqIGR0KTtcbiAgICB0aGlzLnNjb3JlICs9IHpvbmUuZGVzY2VudFJhdGUgKiAwLjA4ICogZHQ7XG5cbiAgICAvLyBab25lIHRyYW5zaXRpb24gZGV0ZWN0aW9uXG4gICAgY29uc3QgbmV3Wm9uZSA9IGdldFpvbmVGb3JEZXB0aCh0aGlzLmRlcHRoKTtcbiAgICBpZiAobmV3Wm9uZS5pZCAhPT0gdGhpcy5jdXJyZW50Wm9uZUlkKSB7XG4gICAgICB0aGlzLmN1cnJlbnRab25lSWQgPSBuZXdab25lLmlkO1xuICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcihgRU5URVJJTkcgJHtuZXdab25lLm5hbWV9ICgke01hdGgucm91bmQodGhpcy5kZXB0aCl9bSlgLCAnY3lhbicsIDMuMCk7XG4gICAgICBnYW1lQXVkaW8ucGxheVpvbmVQaW5nKCk7XG4gICAgfVxuXG4gICAgLy8gVmljdG9yeSBjaGVjayBhdCBNYXJpYW5hIFRyZW5jaCAoMTEsMDAwbSlcbiAgICBpZiAodGhpcy5kZXB0aCA+PSBNQVhfREVQVEgpIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKCd2aWN0b3J5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gU2hpZnRpbmcgUHJlc3N1cmUgU3F1YWxsIExpbmUgKG5hcnJvd3Mgc2FmZSBjb3JyaWRvciBhcyBkZXB0aCByaXNlcylcbiAgICBjb25zdCBkZXB0aEZyYWMgPSB0aGlzLmRlcHRoIC8gTUFYX0RFUFRIO1xuICAgIGNvbnN0IG1heE5hcnJvdyA9IGggKiAoMC4wOSArIGRlcHRoRnJhYyAqIDAuMTkpOyAvLyBMZWF2ZXMgPj0gNDQlIHNhZmUgY29ycmlkb3IgZXZlbiBhdCAxMSwwMDBtXG4gICAgY29uc3Qgd2F2ZVNoaWZ0ID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC40OCkgKiAoaCAqIDAuMDc1KTtcbiAgICB0aGlzLnNhZmVUb3BZID0gUGhhc2VyLk1hdGguQ2xhbXAobWF4TmFycm93ICsgd2F2ZVNoaWZ0LCA1NCwgaCAqIDAuMzYpO1xuICAgIHRoaXMuc2FmZUJvdHRvbVkgPSBQaGFzZXIuTWF0aC5DbGFtcChoIC0gbWF4TmFycm93ICsgd2F2ZVNoaWZ0LCBoICogMC42NCwgaCAtIDc4KTtcblxuICAgIC8vIDMuIFBlcmlvZGljIEJpb2x1bWluZXNjZW50IEN1cnJlbnQgU3VyZ2VzXG4gICAgdGhpcy51cGRhdGVDdXJyZW50U3VyZ2UoZHQsIHcsIGgpO1xuXG4gICAgLy8gNC4gUGxheWVyIENvbnRyb2xzIChLZXlib2FyZCArIEdhbWVwYWQgKyBUb3VjaCBEcmFnKVxuICAgIHRoaXMudXBkYXRlUGxheWVyTW92ZW1lbnQoZHQsIHcsIGgpO1xuXG4gICAgLy8gNS4gT3B0aWNzIEVuZXJneSAmIE1ldGFib2xpc20gQnVkZ2V0XG4gICAgdGhpcy51cGRhdGVPcHRpY3NBbmRNZXRhYm9saXNtKGR0LCB6b25lLnByZXNzdXJlRmFjdG9yKTtcblxuICAgIC8vIDYuIFNjcm9sbCBPY2VhbiBCYWNrZ3JvdW5kICYgTWFyaW5lIFNub3dcbiAgICBjb25zdCBzdXJnZVNwZWVkQm9vc3QgPSB0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnID8gdGhpcy5zdXJnZURpclggKiAxNDAgOiAwO1xuICAgIHRoaXMudXBkYXRlQW1iaWVudEJhY2tkcm9wKGR0LCB6b25lLnNjcm9sbFNwZWVkICsgc3VyZ2VTcGVlZEJvb3N0KTtcblxuICAgIC8vIDcuIFNwYXduICYgVXBkYXRlIEVudGl0aWVzXG4gICAgdGhpcy51cGRhdGVTcGF3bmVycyhkdCk7XG4gICAgdGhpcy51cGRhdGVWZW50cyhkdCwgem9uZS5zY3JvbGxTcGVlZCwgaCk7XG4gICAgdGhpcy51cGRhdGVQaWNrdXBzKGR0LCB6b25lLnNjcm9sbFNwZWVkLCBoKTtcbiAgICB0aGlzLnVwZGF0ZUNyZWF0dXJlcyhkdCwgem9uZS5zY3JvbGxTcGVlZCwgdywgaCk7XG4gICAgdGhpcy51cGRhdGVGbGFzaFdhdmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUZsb2F0aW5nTGFiZWxzKGR0KTtcblxuICAgIC8vIENvb2xkb3duc1xuICAgIHRoaXMuZmxhc2hDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLmZsYXNoSGVhdCA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hIZWF0IC0gZHQgKiAwLjIyKTtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaW52dWxuVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludnVsblRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgTGlwaWQgTWVtYnJhbmUgZmFpbHVyZVxuICAgIGlmICh0aGlzLmxpcGlkIDw9IDApIHtcbiAgICAgIHRoaXMubGlwaWQgPSAwO1xuICAgICAgdGhpcy5maW5pc2hSdW4oJ2dhbWVvdmVyJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jUHVibGljU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3VycmVudFN1cmdlKGR0OiBudW1iZXIsIF93OiBudW1iZXIsIF9oOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN1cmdlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2lkbGUnICYmIHRoaXMuc3VyZ2VUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnN1cmdlU3RhdGUgPSAndGVsZWdyYXBoJztcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IDIuNjtcbiAgICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICAgIHsgeDogMSwgeTogLTAuNzUsIGxhYmVsOiAnVVBXQVJEIENVUlJFTlQgU1VSR0UgSU5DT01JTkchJyB9LFxuICAgICAgICB7IHg6IDEsIHk6IDAuNzUsIGxhYmVsOiAnRE9XTldBUkQgQ1VSUkVOVCBTVVJHRSBJTkNPTUlORyEnIH0sXG4gICAgICAgIHsgeDogMS4zLCB5OiAwLCBsYWJlbDogJ0JJT0xVTUlORVNDRU5UIEpFVCBTVFJFQU0gSU5DT01JTkchJyB9LFxuICAgICAgXTtcbiAgICAgIGNvbnN0IHBpY2sgPSBkaXJzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGRpcnMubGVuZ3RoKV07XG4gICAgICB0aGlzLnN1cmdlRGlyWCA9IHBpY2sueDtcbiAgICAgIHRoaXMuc3VyZ2VEaXJZID0gcGljay55O1xuICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcihwaWNrLmxhYmVsLCAnbWFnZW50YScsIDIuNik7XG4gICAgICBnYW1lQXVkaW8ucGxheVN1cmdlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICd0ZWxlZ3JhcGgnICYmIHRoaXMuc3VyZ2VUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnN1cmdlU3RhdGUgPSAnYWN0aXZlJztcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IDQuMjtcbiAgICAgIC8vIFN3ZWVwIGEgY291cGxlIG9mIGJvbnVzIHBpY2t1cHMgZHVyaW5nIGEgc3VyZ2VcbiAgICAgIHRoaXMuc3Bhd25QaWNrdXAoJ3BsYW5rdG9uJyk7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNikgdGhpcy5zcGF3blBpY2t1cCgnYmlvX2dlbCcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdXJnZVN0YXRlID09PSAnYWN0aXZlJyAmJiB0aGlzLnN1cmdlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zdXJnZVN0YXRlID0gJ2lkbGUnO1xuICAgICAgdGhpcy5zdXJnZVRpbWVyID0gMTcgKyBNYXRoLnJhbmRvbSgpICogNjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllck1vdmVtZW50KGR0OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGl4ID0gMDtcbiAgICBsZXQgaXkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycyAmJiB0aGlzLmtleXMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLkEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLkQuaXNEb3duKSBpeCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLlcuaXNEb3duKSBpeSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMuUy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAgIGlmICh0aGlzLmtleXMuUS5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5zZXRXYXZlbGVuZ3RoKHRoaXMud2F2ZWxlbmd0aE5tIC0gMTY1ICogZHQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2V5cy5FLmlzRG93bikge1xuICAgICAgICB0aGlzLnNldFdhdmVsZW5ndGgodGhpcy53YXZlbGVuZ3RoTm0gKyAxNjUgKiBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgR2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjE4KSBpeCArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4xOCkgaXkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgdGhpcy50cmlnZ2VyRmxhc2goKTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSB0aGlzLnNldFdhdmVsZW5ndGgodGhpcy53YXZlbGVuZ3RoTm0gLSAxODAgKiBkdCk7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkgdGhpcy5zZXRXYXZlbGVuZ3RoKHRoaXMud2F2ZWxlbmd0aE5tICsgMTgwICogZHQpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb3VjaCAvIHBvaW50ZXIgZHJhZyBmb2xsb3dcbiAgICBpZiAodGhpcy5wb2ludGVyRHJhZ0FjdGl2ZSAmJiBpeCA9PT0gMCAmJiBpeSA9PT0gMCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJUYXJnZXRYIC0gdGhpcy5weDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyVGFyZ2V0WSAtIHRoaXMucHk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxNCkge1xuICAgICAgICBpeCA9IFBoYXNlci5NYXRoLkNsYW1wKGR4IC8gOTUsIC0xLCAxKTtcbiAgICAgICAgaXkgPSBQaGFzZXIuTWF0aC5DbGFtcChkeSAvIDk1LCAtMSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgbWFnID0gTWF0aC5oeXBvdChpeCwgaXkpO1xuICAgIGlmIChtYWcgPiAxKSB7XG4gICAgICBpeCAvPSBtYWc7XG4gICAgICBpeSAvPSBtYWc7XG4gICAgfVxuXG4gICAgY29uc3QgYWNjZWwgPSA5ODA7XG4gICAgdGhpcy5wdnggKz0gaXggKiBhY2NlbCAqIGR0O1xuICAgIHRoaXMucHZ5ICs9IGl5ICogYWNjZWwgKiBkdDtcblxuICAgIC8vIEN1cnJlbnQgc3VyZ2UgcGh5c2ljYWwgcHVzaFxuICAgIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICB0aGlzLnB2eCArPSB0aGlzLnN1cmdlRGlyWCAqIDE5NSAqIGR0O1xuICAgICAgdGhpcy5wdnkgKz0gdGhpcy5zdXJnZURpclkgKiAyMjUgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBIeWRyb2R5bmFtaWMgZHJhZ1xuICAgIGNvbnN0IGRyYWcgPSBNYXRoLmV4cCgtMy44ICogZHQpO1xuICAgIHRoaXMucHZ4ICo9IGRyYWc7XG4gICAgdGhpcy5wdnkgKj0gZHJhZztcblxuICAgIHRoaXMucHggKz0gdGhpcy5wdnggKiBkdDtcbiAgICB0aGlzLnB5ICs9IHRoaXMucHZ5ICogZHQ7XG5cbiAgICAvLyBLZWVwIHdpdGhpbiB2aWV3cG9ydCBib3VuZHNcbiAgICBjb25zdCBtaW5YID0gNTg7XG4gICAgY29uc3QgbWF4WCA9IE1hdGgubWF4KDE2MCwgdyAtIDcwKTtcbiAgICBjb25zdCBtaW5ZID0gNDg7XG4gICAgY29uc3QgbWF4WSA9IE1hdGgubWF4KDE1MCwgaCAtIDY2KTtcblxuICAgIGlmICh0aGlzLnB4IDwgbWluWCkge1xuICAgICAgdGhpcy5weCA9IG1pblg7XG4gICAgICB0aGlzLnB2eCA9IE1hdGgubWF4KDAsIHRoaXMucHZ4KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucHggPiBtYXhYKSB7XG4gICAgICB0aGlzLnB4ID0gbWF4WDtcbiAgICAgIHRoaXMucHZ4ID0gTWF0aC5taW4oMCwgdGhpcy5wdngpO1xuICAgIH1cbiAgICBpZiAodGhpcy5weSA8IG1pblkpIHtcbiAgICAgIHRoaXMucHkgPSBtaW5ZO1xuICAgICAgdGhpcy5wdnkgPSBNYXRoLm1heCgwLCB0aGlzLnB2eSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnB5ID4gbWF4WSkge1xuICAgICAgdGhpcy5weSA9IG1heFk7XG4gICAgICB0aGlzLnB2eSA9IE1hdGgubWluKDAsIHRoaXMucHZ5KTtcbiAgICB9XG5cbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnB4LCB0aGlzLnB5KTtcbiAgICBjb25zdCB0YXJnZXRSb3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnB2eSAvIDU4MCwgLTAuMzQsIDAuMzQpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnBsYXllclNwcml0ZS5yb3RhdGlvbiwgdGFyZ2V0Um90LCBNYXRoLm1pbigxLCBkdCAqIDEwKSkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPcHRpY3NBbmRNZXRhYm9saXNtKGR0OiBudW1iZXIsIHByZXNzdXJlRmFjdG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtb2RlOiBXYXZlbGVuZ3RoTW9kZSA9IGNsYXNzaWZ5V2F2ZWxlbmd0aCh0aGlzLndhdmVsZW5ndGhObSk7XG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMucHZ4LCB0aGlzLnB2eSk7XG5cbiAgICAvLyBNZXRhYm9saXNtIC8gRW5lcmd5IGJ1ZGdldFxuICAgIGlmIChtb2RlID09PSAnYmx1ZScpIHtcbiAgICAgIHRoaXMuZW5lcmd5IC09ICgzLjYgKyBzcGVlZCAqIDAuMDA4KSAqIGR0O1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3JlZCcpIHtcbiAgICAgIHRoaXMuZW5lcmd5IC09ICg2LjIgKyBzcGVlZCAqIDAuMDEpICogZHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNsb3ctTWV0YWJvbGlzbSBEcmlmdDogbW92aW5nIHNsb3dseSBjb25zZXJ2ZXMgJiByZWNoYXJnZXMgYmlvLWVuZXJneSFcbiAgICAgIGlmIChzcGVlZCA8IDEyMCkge1xuICAgICAgICB0aGlzLmVuZXJneSArPSA2LjIgKiBkdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW5lcmd5IC09IChzcGVlZCAtIDEyMCkgKiAwLjAxMiAqIGR0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZW5lcmd5ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5lbmVyZ3ksIDAsIDEwMCk7XG5cbiAgICAvLyBJZiBlbmVyZ3kgaGl0cyAwLCBhdXRvbWF0aWNhbGx5IGRyb3AgdG8gRHJpZnQgc3RhbmRieVxuICAgIGlmICh0aGlzLmVuZXJneSA8PSAwLjEgJiYgbW9kZSAhPT0gJ2RyaWZ0Jykge1xuICAgICAgdGhpcy53YXZlbGVuZ3RoTm0gPSBPUFRJQ1MuRFJJRlRfREVGQVVMVDtcbiAgICAgIHRoaXMuaHVkLnNob3dCYW5uZXIoJ0xPVyBNRVRBQk9MSVNNIFx1MjAxNCBTV0lUQ0hFRCBUTyBEUklGVCBFQ08nLCAnbWFnZW50YScsIDIuMCk7XG4gICAgfVxuXG4gICAgLy8gU2hpZnRpbmcgUHJlc3N1cmUgU3F1YWxsIGRhbWFnZVxuICAgIHRoaXMuaW5TcXVhbGwgPSB0aGlzLnB5IDwgdGhpcy5zYWZlVG9wWSB8fCB0aGlzLnB5ID4gdGhpcy5zYWZlQm90dG9tWTtcbiAgICBpZiAodGhpcy5pblNxdWFsbCkge1xuICAgICAgdGhpcy5saXBpZCAtPSAoOC41ICogcHJlc3N1cmVGYWN0b3IpICogZHQ7XG4gICAgICB0aGlzLnByZXNzdXJlQ3JlYWtUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnByZXNzdXJlQ3JlYWtUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucHJlc3N1cmVDcmVha1RpbWVyID0gMS4yO1xuICAgICAgICBnYW1lQXVkaW8ucGxheVByZXNzdXJlQ3JlYWsoKTtcbiAgICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcignUFJFU1NVUkUgU1FVQUxMIFx1MjAxNCBSRVRVUk4gVE8gU0FGRSBDT1JSSURPUiEnLCAnZGFuZ2VyJywgMS40KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcmVzc3VyZUNyZWFrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlQ3JlYWtUaW1lciAtIGR0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFtYmllbnRCYWNrZHJvcChkdDogbnVtYmVyLCBzY3JvbGxTcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHpvbmUgPSBnZXRab25lRm9yRGVwdGgodGhpcy5kZXB0aCk7XG5cbiAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IHNjcm9sbFNwZWVkICogMC4yNSAqIGR0O1xuICAgIHRoaXMubWlkVGlsZS50aWxlUG9zaXRpb25YICs9IHNjcm9sbFNwZWVkICogMC41OCAqIGR0O1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbnQoem9uZS5iZ1RpbnQpO1xuICAgIHRoaXMuZGVwdGhPdmVybGF5LnNldEFscGhhKHpvbmUuYW1iaWVudEFscGhhKTtcblxuICAgIC8vIE1hcmluZSBzbm93IGRyaWZ0XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc25vdykge1xuICAgICAgY29uc3Qgc3VyZ2VWeCA9IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZScgPyB0aGlzLnN1cmdlRGlyWCAqIDIyMCA6IDA7XG4gICAgICBjb25zdCBzdXJnZVZ5ID0gdGhpcy5zdXJnZVN0YXRlID09PSAnYWN0aXZlJyA/IHRoaXMuc3VyZ2VEaXJZICogMTQwIDogMDtcbiAgICAgIHMueCAtPSAocy5zcGVlZCArIHNjcm9sbFNwZWVkICogMC40NSAtIHN1cmdlVnggKiAwLjUpICogZHQ7XG4gICAgICBzLnkgKz0gKDEyICsgc3VyZ2VWeSkgKiBkdDtcbiAgICAgIGlmIChzLnggPCAtOCkgcy54ID0gdyArIDg7XG4gICAgICBpZiAocy54ID4gdyArIDgpIHMueCA9IC04O1xuICAgICAgaWYgKHMueSA+IGggKyA4KSBzLnkgPSAtODtcbiAgICAgIGlmIChzLnkgPCAtOCkgcy55ID0gaCArIDg7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGF3bmVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdHVyZVNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuY3JlYXR1cmVTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5jcmVhdHVyZXMubGVuZ3RoIDwgOSkge1xuICAgICAgY29uc3QgcmF0ZVNjYWxlID0gTWF0aC5tYXgoMC41NSwgMS4wIC0gKHRoaXMuZGVwdGggLyBNQVhfREVQVEgpICogMC40Mik7XG4gICAgICB0aGlzLmNyZWF0dXJlU3Bhd25UaW1lciA9ICgxLjUgKyBNYXRoLnJhbmRvbSgpICogMS40KSAqIHJhdGVTY2FsZTtcbiAgICAgIHRoaXMuc3Bhd25DcmVhdHVyZSh0aGlzLnBpY2tDcmVhdHVyZUtpbmRGb3JEZXB0aCgpKTtcbiAgICB9XG5cbiAgICB0aGlzLnBpY2t1cFNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucGlja3VwU3Bhd25UaW1lciA8PSAwICYmIHRoaXMucGlja3Vwcy5sZW5ndGggPCA1KSB7XG4gICAgICB0aGlzLnBpY2t1cFNwYXduVGltZXIgPSAzLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yO1xuICAgICAgY29uc3Qga2luZDogUGlja3VwS2luZCA9IHRoaXMubGlwaWQgPCA2NSAmJiBNYXRoLnJhbmRvbSgpIDwgMC41NSA/ICdiaW9fZ2VsJyA6IE1hdGgucmFuZG9tKCkgPCAwLjM0ID8gJ2Jpb19nZWwnIDogJ3BsYW5rdG9uJztcbiAgICAgIHRoaXMuc3Bhd25QaWNrdXAoa2luZCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVwdGggPj0gOTAwKSB7XG4gICAgICB0aGlzLnZlbnRTcGF3blRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudmVudFNwYXduVGltZXIgPD0gMCAmJiB0aGlzLnZlbnRzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgdGhpcy52ZW50U3Bhd25UaW1lciA9IDkgKyBNYXRoLnJhbmRvbSgpICogNjtcbiAgICAgICAgdGhpcy52ZW50cy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLnNjYWxlLndpZHRoICsgOTAsXG4gICAgICAgICAgd2lkdGg6IDY4ICsgTWF0aC5yYW5kb20oKSAqIDM0LFxuICAgICAgICAgIGhlaWdodDogMTUwICsgTWF0aC5yYW5kb20oKSAqIDEyMCxcbiAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tDcmVhdHVyZUtpbmRGb3JEZXB0aCgpOiBDcmVhdHVyZUtpbmQge1xuICAgIGNvbnN0IHIgPSBNYXRoLnJhbmRvbSgpO1xuICAgIGlmICh0aGlzLmRlcHRoIDwgMjIwKSB7XG4gICAgICByZXR1cm4gciA8IDAuNjUgPyAnbGFudGVybmZpc2gnIDogJ3NpcGhvbm9waG9yZSc7XG4gICAgfVxuICAgIGlmICh0aGlzLmRlcHRoIDwgMTAwMCkge1xuICAgICAgaWYgKHIgPCAwLjM0KSByZXR1cm4gJ2xhbnRlcm5maXNoJztcbiAgICAgIGlmIChyIDwgMC42NCkgcmV0dXJuICdoYXRjaGV0ZmlzaCc7XG4gICAgICBpZiAociA8IDAuODgpIHJldHVybiAnc2lwaG9ub3Bob3JlJztcbiAgICAgIHJldHVybiAndmlwZXJmaXNoJztcbiAgICB9XG4gICAgaWYgKHRoaXMuZGVwdGggPCA0MDAwKSB7XG4gICAgICBpZiAociA8IDAuMjQpIHJldHVybiAnbGFudGVybmZpc2gnO1xuICAgICAgaWYgKHIgPCAwLjQ2KSByZXR1cm4gJ2hhdGNoZXRmaXNoJztcbiAgICAgIGlmIChyIDwgMC43MikgcmV0dXJuICd2aXBlcmZpc2gnO1xuICAgICAgaWYgKHIgPCAwLjkwKSByZXR1cm4gJ3NpcGhvbm9waG9yZSc7XG4gICAgICByZXR1cm4gJ3NxdWlkJztcbiAgICB9XG4gICAgLy8gQWJ5c3NhbCAmIE1hcmlhbmEgVHJlbmNoXG4gICAgaWYgKHIgPCAwLjE4KSByZXR1cm4gJ2xhbnRlcm5maXNoJztcbiAgICBpZiAociA8IDAuMzQpIHJldHVybiAnaGF0Y2hldGZpc2gnO1xuICAgIGlmIChyIDwgMC42NCkgcmV0dXJuICd2aXBlcmZpc2gnO1xuICAgIGlmIChyIDwgMC44MikgcmV0dXJuICdzaXBob25vcGhvcmUnO1xuICAgIHJldHVybiAnc3F1aWQnO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNyZWF0dXJlKGtpbmQ6IENyZWF0dXJlS2luZCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB4ID0gdyArIDExMDtcbiAgICBjb25zdCBtaW5ZID0gTWF0aC5tYXgoNzAsIHRoaXMuc2FmZVRvcFkgKyAxOCk7XG4gICAgY29uc3QgbWF4WSA9IE1hdGgubWluKGggLSA5MCwgdGhpcy5zYWZlQm90dG9tWSAtIDE4KTtcbiAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQmV0d2VlbihNYXRoLnJvdW5kKG1pblkpLCBNYXRoLnJvdW5kKE1hdGgubWF4KG1pblkgKyA0MCwgbWF4WSkpKTtcblxuICAgIGxldCBhbmltS2V5ID0gJ2xhbnRlcm5maXNoX3N3aW0nO1xuICAgIGxldCBmYWxsYmFja0tleSA9ICdsYW50ZXJuZmlzaF9pZGxlJztcbiAgICBsZXQgdnggPSAtMTEwO1xuICAgIGxldCByYWRpdXMgPSAyNjtcblxuICAgIGlmIChraW5kID09PSAnaGF0Y2hldGZpc2gnKSB7XG4gICAgICBhbmltS2V5ID0gJ2hhdGNoZXRmaXNoX3N3aW0nO1xuICAgICAgZmFsbGJhY2tLZXkgPSAnaGF0Y2hldGZpc2hfaWRsZSc7XG4gICAgICB2eCA9IC05NTtcbiAgICAgIHJhZGl1cyA9IDI4O1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3ZpcGVyZmlzaCcpIHtcbiAgICAgIGFuaW1LZXkgPSAndmlwZXJmaXNoX3N3aW0nO1xuICAgICAgZmFsbGJhY2tLZXkgPSAndmlwZXJmaXNoX2lkbGUnO1xuICAgICAgdnggPSAtMTI1O1xuICAgICAgcmFkaXVzID0gMzA7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnc2lwaG9ub3Bob3JlJykge1xuICAgICAgYW5pbUtleSA9ICdzaXBob25vcGhvcmVfZHJpZnQnO1xuICAgICAgZmFsbGJhY2tLZXkgPSAnc2lwaG9ub3Bob3JlX2lkbGUnO1xuICAgICAgdnggPSAtNzI7XG4gICAgICByYWRpdXMgPSAzNjtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdzcXVpZCcpIHtcbiAgICAgIGFuaW1LZXkgPSAnc3F1aWRfc3dpbSc7XG4gICAgICBmYWxsYmFja0tleSA9ICdzcXVpZF9pZGxlJztcbiAgICAgIHZ4ID0gLTE0NTtcbiAgICAgIHJhZGl1cyA9IDM2O1xuICAgIH1cblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuc3Bhd25BbmltYXRlZFNwcml0ZShhbmltS2V5LCBmYWxsYmFja0tleSwgeCwgeSwgOCk7XG4gICAgaWYgKGtpbmQgIT09ICdzaXBob25vcGhvcmUnKSB7XG4gICAgICBzcHJpdGUuc2V0RmxpcFgodHJ1ZSk7IC8vIFN3aW0gbGVmdCB0b3dhcmQgdGhlIHBsYXllclxuICAgIH1cblxuICAgIHRoaXMuY3JlYXR1cmVzLnB1c2goe1xuICAgICAga2luZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHZ4LFxuICAgICAgdnk6IDAsXG4gICAgICBiYXNlWTogeSxcbiAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICByYWRpdXMsXG4gICAgICBhaVN0YXRlOiAncGF0cm9sJyxcbiAgICAgIGFpVGltZXI6IDAsXG4gICAgICBzY2FuUHJvZ3Jlc3M6IDAsXG4gICAgICBzY2FubmVkOiBmYWxzZSxcbiAgICAgIHJldmVhbGVkQWxwaGE6IDAuNjUsXG4gICAgICBoaXRDb29sZG93bjogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QaWNrdXAoa2luZDogUGlja3VwS2luZCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB4ID0gdyArIDYwO1xuICAgIGNvbnN0IG1pblkgPSBNYXRoLm1heCg3MiwgdGhpcy5zYWZlVG9wWSArIDI0KTtcbiAgICBjb25zdCBtYXhZID0gTWF0aC5taW4oaCAtIDk2LCB0aGlzLnNhZmVCb3R0b21ZIC0gMjQpO1xuICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKE1hdGgucm91bmQobWluWSksIE1hdGgucm91bmQoTWF0aC5tYXgobWluWSArIDQwLCBtYXhZKSkpO1xuXG4gICAgY29uc3Qga2V5ID0ga2luZCA9PT0gJ2Jpb19nZWwnID8gJ2Jpb19nZWwnIDogJ3BsYW5rdG9uX2Jsb29tJztcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoeCwgeSwga2V5KS5zZXREZXB0aCg3KTtcbiAgICBjb25zdCBkaXNwbGF5U2l6ZSA9IGtpbmQgPT09ICdiaW9fZ2VsJyA/IDQ2IDogNDQ7XG4gICAgc3ByaXRlLnNldFNjYWxlKGRpc3BsYXlTaXplIC8gTWF0aC5tYXgoMSwgc3ByaXRlLndpZHRoKSk7XG5cbiAgICB0aGlzLnBpY2t1cHMucHVzaCh7XG4gICAgICBraW5kLFxuICAgICAgc3ByaXRlLFxuICAgICAgdng6IC05NSAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgIGJhc2VZOiB5LFxuICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHJhZGl1czogMjYsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZlbnRzKGR0OiBudW1iZXIsIHNjcm9sbFNwZWVkOiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnZlbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB2ID0gdGhpcy52ZW50c1tpXTtcbiAgICAgIHYueCAtPSBzY3JvbGxTcGVlZCAqIDAuNzIgKiBkdDtcbiAgICAgIHYucGhhc2UgKz0gZHQgKiAzLjU7XG5cbiAgICAgIC8vIENoZWNrIHBsYXllciBvdmVybGFwIHdpdGggaHlkcm90aGVybWFsIHBsdW1lXG4gICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHRoaXMucHggLSB2LngpO1xuICAgICAgY29uc3QgaW5IZWlnaHQgPSB0aGlzLnB5ID49IGggLSB2LmhlaWdodDtcbiAgICAgIGlmIChpbkhlaWdodCAmJiBkeCA8IHYud2lkdGggKiAwLjk1KSB7XG4gICAgICAgIGlmIChkeCA8IHYud2lkdGggKiAwLjI4ICYmIHRoaXMucHkgPiBoIC0gdi5oZWlnaHQgKiAwLjYyKSB7XG4gICAgICAgICAgLy8gU3VwZXJoZWF0ZWQgdmVudCBjb3JlIGh1cnRzIG1lbWJyYW5lXG4gICAgICAgICAgdGhpcy5saXBpZCAtPSAxNCAqIGR0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE91dGVyIG1pbmVyYWwgc2hpbW1lciByZXN0b3JlcyBiaW8tZW5lcmd5XG4gICAgICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuZW5lcmd5ICsgMTggKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHYueCA8IC0xMjApIHtcbiAgICAgICAgdGhpcy52ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQaWNrdXBzKGR0OiBudW1iZXIsIHNjcm9sbFNwZWVkOiBudW1iZXIsIF9oOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5waWNrdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waWNrdXBzW2ldO1xuICAgICAgcC5waGFzZSArPSBkdCAqIDIuODtcbiAgICAgIGNvbnN0IHN1cmdlVnggPSB0aGlzLnN1cmdlU3RhdGUgPT09ICdhY3RpdmUnID8gdGhpcy5zdXJnZURpclggKiAxMjAgOiAwO1xuICAgICAgY29uc3Qgc3VyZ2VWeSA9IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZScgPyB0aGlzLnN1cmdlRGlyWSAqIDkwIDogMDtcbiAgICAgIHAuc3ByaXRlLnggKz0gKHAudnggLSBzY3JvbGxTcGVlZCAqIDAuMzUgKyBzdXJnZVZ4KSAqIGR0O1xuICAgICAgcC5zcHJpdGUueSA9IHAuYmFzZVkgKyBNYXRoLnNpbihwLnBoYXNlKSAqIDE0ICsgc3VyZ2VWeSAqIGR0O1xuICAgICAgcC5iYXNlWSArPSBzdXJnZVZ5ICogZHQ7XG4gICAgICBwLnNwcml0ZS5yb3RhdGlvbiA9IE1hdGguc2luKHAucGhhc2UgKiAwLjcpICogMC4xMjtcblxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocC5zcHJpdGUueCAtIHRoaXMucHgsIHAuc3ByaXRlLnkgLSAodGhpcy5weSAtIDI4KSk7XG4gICAgICBpZiAoZGlzdCA8IHAucmFkaXVzICsgMzgpIHtcbiAgICAgICAgaWYgKHAua2luZCA9PT0gJ2Jpb19nZWwnKSB7XG4gICAgICAgICAgdGhpcy5saXBpZCA9IE1hdGgubWluKDEwMCwgdGhpcy5saXBpZCArIDI0KTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDEyMDtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheVJlcGFpcigpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKHAuc3ByaXRlLngsIHAuc3ByaXRlLnkgLSAxNiwgJysyNCBMSVBJRCBHRUwnLCAnI2ZmNjZkOScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArIDI0KTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDkwO1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5UGlja3VwKCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwocC5zcHJpdGUueCwgcC5zcHJpdGUueSAtIDE2LCAnKzI0IE1FVEFCT0xJU00nLCAnIzM4ZThmZicpO1xuICAgICAgICB9XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5waWNrdXBzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLnNwcml0ZS54IDwgLTkwKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5waWNrdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyZWF0dXJlcyhkdDogbnVtYmVyLCBzY3JvbGxTcGVlZDogbnVtYmVyLCBfdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtb2RlID0gY2xhc3NpZnlXYXZlbGVuZ3RoKHRoaXMud2F2ZWxlbmd0aE5tKTtcbiAgICBjb25zdCBoYXNQb3dlciA9IHRoaXMuZW5lcmd5ID4gMTtcbiAgICBjb25zdCBibHVlQ2FtbyA9IG1vZGUgPT09ICdibHVlJyAmJiBoYXNQb3dlcjtcbiAgICBjb25zdCByZWRTdGVhbHRoID0gbW9kZSA9PT0gJ3JlZCcgJiYgaGFzUG93ZXI7XG4gICAgY29uc3QgcGxheWVyQ3kgPSB0aGlzLnB5IC0gMjg7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5jcmVhdHVyZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNyZWF0dXJlc1tpXTtcbiAgICAgIGMucGhhc2UgKz0gZHQgKiAzLjA7XG4gICAgICBjLmhpdENvb2xkb3duID0gTWF0aC5tYXgoMCwgYy5oaXRDb29sZG93biAtIGR0KTtcblxuICAgICAgY29uc3QgY3kgPSBjLnNwcml0ZS55IC0gYy5yYWRpdXM7XG4gICAgICBjb25zdCBkeCA9IHRoaXMucHggLSBjLnNwcml0ZS54O1xuICAgICAgY29uc3QgZHkgPSBwbGF5ZXJDeSAtIGN5O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgICAgLy8gRGVlcC1SZWQgU3RlYWx0aCBIZWFkbGlnaHQgY29uZSB2aXNpYmlsaXR5ICYgQmlvLVNjYW5cbiAgICAgIGNvbnN0IGluUmVkQ29uZSA9XG4gICAgICAgIHJlZFN0ZWFsdGggJiZcbiAgICAgICAgYy5zcHJpdGUueCA+IHRoaXMucHggLSAyMCAmJlxuICAgICAgICBkaXN0IDwgT1BUSUNTLlNDQU5fUkFOR0UgJiZcbiAgICAgICAgTWF0aC5hYnMoTWF0aC5hdGFuMihjeSAtIHBsYXllckN5LCBjLnNwcml0ZS54IC0gdGhpcy5weCkpIDwgT1BUSUNTLlNDQU5fQ09ORV9IQUxGX0FOR0xFO1xuXG4gICAgICBjb25zdCBkYXJrbmVzc0Zsb29yID0gTWF0aC5tYXgoMC4yOCwgMSAtICh0aGlzLmRlcHRoIC8gTUFYX0RFUFRIKSAqIDAuNzIpO1xuICAgICAgY29uc3QgdGFyZ2V0QWxwaGEgPSBpblJlZENvbmUgfHwgZGlzdCA8IDE3MCB8fCBjLmFpU3RhdGUgPT09ICdsdW5nZScgPyAxLjAgOiBkYXJrbmVzc0Zsb29yO1xuICAgICAgYy5yZXZlYWxlZEFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKGMucmV2ZWFsZWRBbHBoYSwgdGFyZ2V0QWxwaGEsIE1hdGgubWluKDEsIGR0ICogNikpO1xuICAgICAgYy5zcHJpdGUuc2V0QWxwaGEoYy5yZXZlYWxlZEFscGhhKTtcblxuICAgICAgLy8gQWN0aXZlIEJpby1TY2FubmluZyB1bmRlciBEZWVwLVJlZCBsaWdodFxuICAgICAgaWYgKGluUmVkQ29uZSAmJiAhYy5zY2FubmVkICYmIGMuYWlTdGF0ZSAhPT0gJ3N0dW5uZWQnKSB7XG4gICAgICAgIGMuc2NhblByb2dyZXNzICs9IGR0ICogMS4xNTtcbiAgICAgICAgaWYgKGMuc2NhblByb2dyZXNzID49IDEuMCkge1xuICAgICAgICAgIGMuc2Nhbm5lZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zY2FucyArPSAxO1xuICAgICAgICAgIGNvbnN0IGJvbnVzID0gYy5raW5kID09PSAnc3F1aWQnID8gMzUwIDogYy5raW5kID09PSAndmlwZXJmaXNoJyA/IDI0MCA6IDE1MDtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArIDE4KTtcbiAgICAgICAgICBnYW1lQXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKGMuc3ByaXRlLngsIGN5IC0gMjIsIGBTQ0FOTkVEICske2JvbnVzfWAsICcjZmY1YzdhJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3VyZ2UgcHVzaFxuICAgICAgaWYgKHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgYy5zcHJpdGUueCArPSB0aGlzLnN1cmdlRGlyWCAqIDkwICogZHQ7XG4gICAgICAgIGMuc3ByaXRlLnkgKz0gdGhpcy5zdXJnZURpclkgKiA5NSAqIGR0O1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdHVyZSBBSSBzdGF0ZSBtYWNoaW5lXG4gICAgICBpZiAoYy5haVN0YXRlID09PSAnc3R1bm5lZCcgfHwgYy5haVN0YXRlID09PSAnZmxlZScpIHtcbiAgICAgICAgYy5haVRpbWVyIC09IGR0O1xuICAgICAgICBjLnNwcml0ZS54ICs9IGMudnggKiBkdDtcbiAgICAgICAgYy5zcHJpdGUueSArPSBjLnZ5ICogZHQ7XG4gICAgICAgIGMudnggKj0gTWF0aC5leHAoLTEuNSAqIGR0KTtcbiAgICAgICAgYy52eSAqPSBNYXRoLmV4cCgtMS41ICogZHQpO1xuICAgICAgICBpZiAoYy5haVRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjLmFpU3RhdGUgPSAncGF0cm9sJztcbiAgICAgICAgICBjLnZ4ID0gLTExMDtcbiAgICAgICAgICBjLnZ5ID0gMDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjLmtpbmQgPT09ICdoYXRjaGV0ZmlzaCcpIHtcbiAgICAgICAgLy8gSGF0Y2hldGZpc2ggbG9va3MgdXB3YXJkOiBmb29sZWQgYnkgQmx1ZSBDb3VudGVyLUlsbHVtaW5hdGlvbiFcbiAgICAgICAgaWYgKCFibHVlQ2FtbyAmJiAhcmVkU3RlYWx0aCAmJiBwbGF5ZXJDeSA8IGN5IC0gMTAgJiYgZGlzdCA8IDI0MCkge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgICBjLnNwcml0ZS54ICs9IE1hdGguY29zKGFuZykgKiAxOTAgKiBkdDtcbiAgICAgICAgICBjLnNwcml0ZS55ICs9IE1hdGguc2luKGFuZykgKiAxOTAgKiBkdDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjLnNwcml0ZS54ICs9IChjLnZ4IC0gc2Nyb2xsU3BlZWQgKiAwLjI1KSAqIGR0O1xuICAgICAgICAgIGMuc3ByaXRlLnkgPSBjLmJhc2VZICsgTWF0aC5zaW4oYy5waGFzZSkgKiAxODtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjLmtpbmQgPT09ICd2aXBlcmZpc2gnKSB7XG4gICAgICAgIGlmIChjLmFpU3RhdGUgPT09ICdwYXRyb2wnKSB7XG4gICAgICAgICAgYy5zcHJpdGUueCArPSAoYy52eCAtIHNjcm9sbFNwZWVkICogMC4yNSkgKiBkdDtcbiAgICAgICAgICBjLnNwcml0ZS55ID0gYy5iYXNlWSArIE1hdGguc2luKGMucGhhc2UgKiAwLjkpICogMjI7XG4gICAgICAgICAgLy8gRGV0ZWN0cyBwbGF5ZXIgaWYgbm90IGNhbW91ZmxhZ2VkIChibHVlIGhpZGVzIHdlbGwsIHJlZCBpcyBzdGVhbHRoeSBhdCBtZWRpdW0gcmFuZ2UpXG4gICAgICAgICAgY29uc3QgZGV0ZWN0UmFuZ2UgPSBibHVlQ2FtbyA/IDk1IDogcmVkU3RlYWx0aCA/IDEzNSA6IDI3NTtcbiAgICAgICAgICBpZiAoZGlzdCA8IGRldGVjdFJhbmdlICYmIGMuc3ByaXRlLnggPiB0aGlzLnB4IC0gMjApIHtcbiAgICAgICAgICAgIGMuYWlTdGF0ZSA9ICd0ZWxlZ3JhcGgnO1xuICAgICAgICAgICAgYy5haVRpbWVyID0gMC40NTtcbiAgICAgICAgICAgIGMuc3ByaXRlLnNldFRpbnQoMHhmZjU1Y2MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChjLmFpU3RhdGUgPT09ICd0ZWxlZ3JhcGgnKSB7XG4gICAgICAgICAgYy5haVRpbWVyIC09IGR0O1xuICAgICAgICAgIGMuc3ByaXRlLnggLT0gMjAgKiBkdDtcbiAgICAgICAgICBpZiAoYy5haVRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIGMuYWlTdGF0ZSA9ICdsdW5nZSc7XG4gICAgICAgICAgICBjLmFpVGltZXIgPSAwLjY7XG4gICAgICAgICAgICBjLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgICAgIGMudnggPSBNYXRoLmNvcyhhbmcpICogMzQwO1xuICAgICAgICAgICAgYy52eSA9IE1hdGguc2luKGFuZykgKiAyNDA7XG4gICAgICAgICAgICBjb25zdCBsdW5nZU1ldGEgPSB0aGlzLmFuaW1NZXRhLmdldCgndmlwZXJmaXNoX2x1bmdlJyk7XG4gICAgICAgICAgICBpZiAobHVuZ2VNZXRhPy5oYXNBbmltKSB7XG4gICAgICAgICAgICAgIGMuc3ByaXRlLnNldE9yaWdpbihsdW5nZU1ldGEub3JpZ2luWzBdLCBsdW5nZU1ldGEub3JpZ2luWzFdKTtcbiAgICAgICAgICAgICAgYy5zcHJpdGUucGxheSgndmlwZXJmaXNoX2x1bmdlJyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGMuYWlTdGF0ZSA9PT0gJ2x1bmdlJykge1xuICAgICAgICAgIGMuYWlUaW1lciAtPSBkdDtcbiAgICAgICAgICBjLnNwcml0ZS54ICs9IGMudnggKiBkdDtcbiAgICAgICAgICBjLnNwcml0ZS55ICs9IGMudnkgKiBkdDtcbiAgICAgICAgICBpZiAoYy5haVRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIGMuYWlTdGF0ZSA9ICdwYXRyb2wnO1xuICAgICAgICAgICAgYy52eCA9IC0xMzU7XG4gICAgICAgICAgICBjLmJhc2VZID0gYy5zcHJpdGUueTtcbiAgICAgICAgICAgIGNvbnN0IHN3aW1NZXRhID0gdGhpcy5hbmltTWV0YS5nZXQoJ3ZpcGVyZmlzaF9zd2ltJyk7XG4gICAgICAgICAgICBpZiAoc3dpbU1ldGE/Lmhhc0FuaW0pIHtcbiAgICAgICAgICAgICAgYy5zcHJpdGUuc2V0T3JpZ2luKHN3aW1NZXRhLm9yaWdpblswXSwgc3dpbU1ldGEub3JpZ2luWzFdKTtcbiAgICAgICAgICAgICAgYy5zcHJpdGUucGxheSgndmlwZXJmaXNoX3N3aW0nKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYy5raW5kID09PSAnc3F1aWQnKSB7XG4gICAgICAgIGNvbnN0IGRldGVjdFJhbmdlID0gcmVkU3RlYWx0aCA/IDE3NSA6IGJsdWVDYW1vID8gMjEwIDogMzgwO1xuICAgICAgICBpZiAoZGlzdCA8IGRldGVjdFJhbmdlKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAgIGMuc3ByaXRlLnggKz0gTWF0aC5jb3MoYW5nKSAqIDE2NSAqIGR0O1xuICAgICAgICAgIGMuc3ByaXRlLnkgKz0gTWF0aC5zaW4oYW5nKSAqIDEzMCAqIGR0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGMuc3ByaXRlLnggKz0gKGMudnggLSBzY3JvbGxTcGVlZCAqIDAuMjIpICogZHQ7XG4gICAgICAgICAgYy5zcHJpdGUueSA9IGMuYmFzZVkgKyBNYXRoLnNpbihjLnBoYXNlICogMC44KSAqIDM0O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGMua2luZCA9PT0gJ3NpcGhvbm9waG9yZScpIHtcbiAgICAgICAgYy5zcHJpdGUueCArPSAoYy52eCAtIHNjcm9sbFNwZWVkICogMC4yOCkgKiBkdDtcbiAgICAgICAgYy5zcHJpdGUueSA9IGMuYmFzZVkgKyBNYXRoLnNpbihjLnBoYXNlICogMC42NSkgKiAzMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIExhbnRlcm5maXNoIHNob2FsIGRyaWZ0XG4gICAgICAgIGMuc3ByaXRlLnggKz0gKGMudnggLSBzY3JvbGxTcGVlZCAqIDAuMykgKiBkdDtcbiAgICAgICAgYy5zcHJpdGUueSA9IGMuYmFzZVkgKyBNYXRoLnNpbihjLnBoYXNlICogMS4xKSAqIDI0O1xuICAgICAgfVxuXG4gICAgICBjLnNwcml0ZS55ID0gUGhhc2VyLk1hdGguQ2xhbXAoYy5zcHJpdGUueSwgNjQsIGggLSAyNCk7XG5cbiAgICAgIC8vIENvbGxpc2lvbiB3aXRoIHBsYXllciBzdWJtZXJzaWJsZVxuICAgICAgY29uc3QgaGl0RGlzdCA9IE1hdGguaHlwb3QoYy5zcHJpdGUueCAtIHRoaXMucHgsIChjLnNwcml0ZS55IC0gYy5yYWRpdXMpIC0gcGxheWVyQ3kpO1xuICAgICAgaWYgKFxuICAgICAgICBjLmtpbmQgIT09ICdsYW50ZXJuZmlzaCcgJiZcbiAgICAgICAgYy5haVN0YXRlICE9PSAnc3R1bm5lZCcgJiZcbiAgICAgICAgYy5oaXRDb29sZG93biA8PSAwICYmXG4gICAgICAgIHRoaXMuaW52dWxuVGltZXIgPD0gMCAmJlxuICAgICAgICBoaXREaXN0IDwgYy5yYWRpdXMgKyAyNlxuICAgICAgKSB7XG4gICAgICAgIGNvbnN0IGRtZyA9IGMua2luZCA9PT0gJ3NxdWlkJyA/IDI0IDogYy5raW5kID09PSAndmlwZXJmaXNoJyA/IDE4IDogMTQ7XG4gICAgICAgIHRoaXMuYXBwbHlQbGF5ZXJEYW1hZ2UoZG1nLCBjLnNwcml0ZS54LCBjLnNwcml0ZS55KTtcbiAgICAgICAgYy5oaXRDb29sZG93biA9IDEuMjtcbiAgICAgIH1cblxuICAgICAgaWYgKGMuc3ByaXRlLnggPCAtMjIwIHx8IGMuc3ByaXRlLnggPiB0aGlzLnNjYWxlLndpZHRoICsgMzIwKSB7XG4gICAgICAgIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jcmVhdHVyZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQbGF5ZXJEYW1hZ2UoYW1vdW50OiBudW1iZXIsIHNvdXJjZVg6IG51bWJlciwgc291cmNlWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5saXBpZCA9IE1hdGgubWF4KDAsIHRoaXMubGlwaWQgLSBhbW91bnQpO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwLjg1O1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRpbnQoMHhmZjM4NjQpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG5cbiAgICBjb25zdCBkeCA9IHRoaXMucHggLSBzb3VyY2VYO1xuICAgIGNvbnN0IGR5ID0gdGhpcy5weSAtIHNvdXJjZVk7XG4gICAgY29uc3QgbGVuID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkeCwgZHkpKTtcbiAgICB0aGlzLnB2eCArPSAoZHggLyBsZW4pICogMjIwO1xuICAgIHRoaXMucHZ5ICs9IChkeSAvIGxlbikgKiAxODA7XG5cbiAgICBnYW1lQXVkaW8ucGxheURhbWFnZSgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE0MCwgMC4wMDYpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzApO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKHRoaXMucHgsIHRoaXMucHkgLSAzMiwgYC0ke2Ftb3VudH0gTElQSURgLCAnI2ZmNDc2NicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGbGFzaFdhdmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbGFzaFdhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmdyA9IHRoaXMuZmxhc2hXYXZlc1tpXTtcbiAgICAgIGZ3LnJhZGl1cyArPSA2MjAgKiBkdDtcbiAgICAgIGZ3LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGZ3LnJhZGl1cyAvIGZ3Lm1heFJhZGl1cyk7XG4gICAgICBpZiAoZncucmFkaXVzID49IGZ3Lm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLmZsYXNoV2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ0xhYmVsKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNDA4MTgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMucHVzaCh7IHRleHQsIHZ5OiAtNDIsIGxpZmU6IDEuMDUsIG1heExpZmU6IDEuMDUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsb2F0aW5nTGFiZWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0xhYmVscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmwgPSB0aGlzLmZsb2F0aW5nTGFiZWxzW2ldO1xuICAgICAgZmwubGlmZSAtPSBkdDtcbiAgICAgIGZsLnRleHQueSArPSBmbC52eSAqIGR0O1xuICAgICAgZmwudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmbC5saWZlIC8gZmwubWF4TGlmZSkpO1xuICAgICAgaWYgKGZsLmxpZmUgPD0gMCkge1xuICAgICAgICBmbC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0xhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljTGF5ZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB6b25lID0gZ2V0Wm9uZUZvckRlcHRoKHRoaXMuZGVwdGgpO1xuXG4gICAgLy8gMS4gU3VubGl0IEVwaXBlbGFnaWMgLyBUd2lsaWdodCBzb2Z0IHVuZGVyd2F0ZXIgbGlnaHQgc2hhZnRzXG4gICAgdGhpcy5zdW5SYXlzR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHpvbmUuc3VuUmF5c0FscGhhID4gMC4wMSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSAoKGkgKiAyOTAgLSB0aGlzLnNpbVRpbWUgKiAyMikgJSAodyArIDM0MCkgKyAodyArIDM0MCkpICUgKHcgKyAzNDApIC0gMTYwO1xuICAgICAgICBjb25zdCBiYXNlQSA9IHpvbmUuc3VuUmF5c0FscGhhICogKDAuMjggKyAwLjEgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxLjEgKyBpKSk7XG4gICAgICAgIGZvciAobGV0IGJhbmQgPSAwOyBiYW5kIDwgNDsgYmFuZCsrKSB7XG4gICAgICAgICAgY29uc3QgeTAgPSAoYmFuZCAvIDQpICogaCAqIDAuODg7XG4gICAgICAgICAgY29uc3QgeTEgPSAoKGJhbmQgKyAxKSAvIDQpICogaCAqIDAuODg7XG4gICAgICAgICAgY29uc3QgZmFkZSA9ICgxIC0gYmFuZCAvIDQpICogMC41NTtcbiAgICAgICAgICBjb25zdCBzaGlmdDAgPSAtYmFuZCAqIDQyO1xuICAgICAgICAgIGNvbnN0IHNoaWZ0MSA9IC0oYmFuZCArIDEpICogNDI7XG4gICAgICAgICAgdGhpcy5zdW5SYXlzR2Z4LmZpbGxTdHlsZSgweDY0ZGZmZiwgYmFzZUEgKiBmYWRlKTtcbiAgICAgICAgICB0aGlzLnN1blJheXNHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy5zdW5SYXlzR2Z4Lm1vdmVUbyhyeCArIHNoaWZ0MCwgeTApO1xuICAgICAgICAgIHRoaXMuc3VuUmF5c0dmeC5saW5lVG8ocnggKyAxMDUgKyBzaGlmdDAgKyBiYW5kICogMTAsIHkwKTtcbiAgICAgICAgICB0aGlzLnN1blJheXNHZngubGluZVRvKHJ4ICsgMTA1ICsgc2hpZnQxICsgKGJhbmQgKyAxKSAqIDEwLCB5MSk7XG4gICAgICAgICAgdGhpcy5zdW5SYXlzR2Z4LmxpbmVUbyhyeCArIHNoaWZ0MSwgeTEpO1xuICAgICAgICAgIHRoaXMuc3VuUmF5c0dmeC5jbG9zZVBhdGgoKTtcbiAgICAgICAgICB0aGlzLnN1blJheXNHZnguZmlsbFBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFdvcmxkIGdyYXBoaWNzOiBNYXJpbmUgc25vdywgaHlkcm90aGVybWFsIHZlbnRzLCBjdXJyZW50IHN1cmdlIHJpYmJvbnNcbiAgICB0aGlzLndvcmxkR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc25vdykge1xuICAgICAgdGhpcy53b3JsZEdmeC5maWxsU3R5bGUocy50aW50LCBzLmFscGhhKTtcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplKTtcbiAgICB9XG5cbiAgICAvLyBIeWRyb3RoZXJtYWwgdmVudCBwbHVtZXNcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52ZW50cykge1xuICAgICAgY29uc3QgdG9wWSA9IGggLSB2LmhlaWdodDtcbiAgICAgIC8vIE91dGVyIG51dHJpZW50IHNoaW1tZXJcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbFN0eWxlKDB4MmVlNmZmLCAwLjE2KTtcbiAgICAgIHRoaXMud29ybGRHZnguZmlsbFJvdW5kZWRSZWN0KHYueCAtIHYud2lkdGggKiAwLjksIHRvcFksIHYud2lkdGggKiAxLjgsIHYuaGVpZ2h0LCAyNik7XG4gICAgICAvLyBJbm5lciBzdXBlcmhlYXRlZCBjb3JlXG4gICAgICB0aGlzLndvcmxkR2Z4LmZpbGxTdHlsZSgweGZmMzg2NCwgMC4yOCArIDAuMDggKiBNYXRoLnNpbih2LnBoYXNlKSk7XG4gICAgICB0aGlzLndvcmxkR2Z4LmZpbGxSb3VuZGVkUmVjdCh2LnggLSB2LndpZHRoICogMC4yOCwgaCAtIHYuaGVpZ2h0ICogMC42Miwgdi53aWR0aCAqIDAuNTYsIHYuaGVpZ2h0ICogMC42MiwgMTQpO1xuICAgIH1cblxuICAgIC8vIEJpb2x1bWluZXNjZW50IGN1cnJlbnQgc3VyZ2Ugc3RyZWFtc1xuICAgIGlmICh0aGlzLnN1cmdlU3RhdGUgPT09ICd0ZWxlZ3JhcGgnIHx8IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgIGNvbnN0IGlzTGl2ZSA9IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZSc7XG4gICAgICBjb25zdCBzdHJlYW1BbHBoYSA9IGlzTGl2ZSA/IDAuNDIgOiAwLjE4ICsgMC4xICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTApO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSAoKGkgKyAwLjUpIC8gOCkgKiBoO1xuICAgICAgICBjb25zdCBvZmZzZXQgPSAoKHRoaXMuc2ltVGltZSAqIChpc0xpdmUgPyA2MjAgOiAyNDApICsgaSAqIDE2MCkgJSAodyArIDI2MCkpIC0gMTMwO1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZShpc0xpdmUgPyAzIDogMiwgaSAlIDIgPT09IDAgPyAweDM4ZThmZiA6IDB4ZmYzY2M3LCBzdHJlYW1BbHBoYSk7XG4gICAgICAgIHRoaXMud29ybGRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMud29ybGRHZngubW92ZVRvKG9mZnNldCwgc3kpO1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVUbyhvZmZzZXQgKyAxNDAsIHN5ICsgdGhpcy5zdXJnZURpclkgKiAzNik7XG4gICAgICAgIHRoaXMud29ybGRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFBsYXllciBDaGVtaWNhbCBMaWdodCBPcHRpY3MgJiBCaW8tU2NhbiBCZWFtcyAoQWRkaXRpdmUgbGF5ZXIpXG4gICAgdGhpcy5vcHRpY3NHZnguY2xlYXIoKTtcbiAgICBjb25zdCBtb2RlID0gY2xhc3NpZnlXYXZlbGVuZ3RoKHRoaXMud2F2ZWxlbmd0aE5tKTtcbiAgICBjb25zdCBjb2wgPSB3YXZlbGVuZ3RoVG9Db2xvckludCh0aGlzLndhdmVsZW5ndGhObSk7XG4gICAgY29uc3QgcGxheWVyQ3kgPSB0aGlzLnB5IC0gMjg7XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPiAxKSB7XG4gICAgICBpZiAobW9kZSA9PT0gJ2JsdWUnKSB7XG4gICAgICAgIC8vIEJsdWUgQ291bnRlci1JbGx1bWluYXRpb24gdmVudHJhbCBnbG93ICsgY2FtbyBmaWVsZFxuICAgICAgICB0aGlzLm9wdGljc0dmeC5maWxsU3R5bGUoMHgyODkwZmYsIDAuMjIpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5maWxsRWxsaXBzZSh0aGlzLnB4LCBwbGF5ZXJDeSArIDE2LCAxNTAsIDYyKTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZngubGluZVN0eWxlKDIsIDB4NGNjMmZmLCAwLjUyKTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZnguc3Ryb2tlRWxsaXBzZSh0aGlzLnB4LCBwbGF5ZXJDeSwgMTMyLCA3NCk7XG4gICAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdyZWQnKSB7XG4gICAgICAgIC8vIERlZXAtUmVkIFN0ZWFsdGggSGVhZGxpZ2h0IENvbmVcbiAgICAgICAgdGhpcy5vcHRpY3NHZnguZmlsbFN0eWxlKDB4ZmYyODRjLCAwLjI0KTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4Lm1vdmVUbyh0aGlzLnB4ICsgMzQsIHBsYXllckN5KTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZngubGluZVRvKHRoaXMucHggKyBPUFRJQ1MuU0NBTl9SQU5HRSwgcGxheWVyQ3kgLSAxNDUpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5saW5lVG8odGhpcy5weCArIE9QVElDUy5TQ0FOX1JBTkdFLCBwbGF5ZXJDeSArIDE0NSk7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5maWxsUGF0aCgpO1xuXG4gICAgICAgIC8vIElubmVyIGJyaWdodCByZWQgYmVhbVxuICAgICAgICB0aGlzLm9wdGljc0dmeC5maWxsU3R5bGUoMHhmZjUyNzAsIDAuMTYpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZngubW92ZVRvKHRoaXMucHggKyAzNCwgcGxheWVyQ3kpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5saW5lVG8odGhpcy5weCArIE9QVElDUy5TQ0FOX1JBTkdFICogMC44NSwgcGxheWVyQ3kgLSA3Mik7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LmxpbmVUbyh0aGlzLnB4ICsgT1BUSUNTLlNDQU5fUkFOR0UgKiAwLjg1LCBwbGF5ZXJDeSArIDcyKTtcbiAgICAgICAgdGhpcy5vcHRpY3NHZnguY2xvc2VQYXRoKCk7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LmZpbGxQYXRoKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbG93LW1ldGFib2xpc20gZWNvIHNoaW1tZXJcbiAgICAgICAgdGhpcy5vcHRpY3NHZnguZmlsbFN0eWxlKGNvbCwgMC4xMik7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LmZpbGxDaXJjbGUodGhpcy5weCwgcGxheWVyQ3ksIDQ2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCaW8tc2NhbiBwcm9ncmVzcyByaW5ncyBvbiBjcmVhdHVyZXNcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmVhdHVyZXMpIHtcbiAgICAgIGlmIChjLnNjYW5Qcm9ncmVzcyA+IDAgJiYgIWMuc2Nhbm5lZCkge1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5saW5lU3R5bGUoMi41LCAweGZmNTI3MCwgMC44NSk7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm9wdGljc0dmeC5hcmMoXG4gICAgICAgICAgYy5zcHJpdGUueCxcbiAgICAgICAgICBjLnNwcml0ZS55IC0gYy5yYWRpdXMsXG4gICAgICAgICAgYy5yYWRpdXMgKyAxMCxcbiAgICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBNYXRoLm1pbigxLCBjLnNjYW5Qcm9ncmVzcyksXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMub3B0aWNzR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdXJnbGFyLUFsYXJtIFN0cm9iZSBSaW5nc1xuICAgIGZvciAoY29uc3QgZncgb2YgdGhpcy5mbGFzaFdhdmVzKSB7XG4gICAgICB0aGlzLm9wdGljc0dmeC5saW5lU3R5bGUoNSwgMHgzOGU4ZmYsIGZ3LmFscGhhICogMC45KTtcbiAgICAgIHRoaXMub3B0aWNzR2Z4LnN0cm9rZUNpcmNsZShmdy54LCBmdy55LCBmdy5yYWRpdXMpO1xuICAgICAgdGhpcy5vcHRpY3NHZngubGluZVN0eWxlKDMsIDB4ZmYzY2M3LCBmdy5hbHBoYSAqIDAuNzUpO1xuICAgICAgdGhpcy5vcHRpY3NHZnguc3Ryb2tlQ2lyY2xlKGZ3LngsIGZ3LnksIGZ3LnJhZGl1cyAqIDAuODQpO1xuICAgIH1cblxuICAgIC8vIDQuIFNoaWZ0aW5nIFByZXNzdXJlIFNxdWFsbCBMaW5lICh0b3AgJiBib3R0b20gdHJhbnNsdWNlbnQgaGF6YXJkIGJhbmRzKVxuICAgIHRoaXMuc3F1YWxsR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICBjb25zdCBzcXVhbGxBbHBoYSA9IHRoaXMuaW5TcXVhbGwgPyAwLjM4IDogMC4yO1xuICAgICAgLy8gVG9wIHNxdWFsbCBiYW5kXG4gICAgICB0aGlzLnNxdWFsbEdmeC5maWxsU3R5bGUoMHgyODBjNGEsIHNxdWFsbEFscGhhKTtcbiAgICAgIHRoaXMuc3F1YWxsR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIHRoaXMuc2FmZVRvcFkpO1xuICAgICAgdGhpcy5zcXVhbGxHZngubGluZVN0eWxlKDIsIDB4Yzk0YmZmLCAwLjY1KTtcbiAgICAgIHRoaXMuc3F1YWxsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAyOCkge1xuICAgICAgICBjb25zdCB3eSA9IHRoaXMuc2FmZVRvcFkgKyBNYXRoLnNpbih4ICogMC4wMiArIHRoaXMuc2ltVGltZSAqIDMuMikgKiA1O1xuICAgICAgICBpZiAoeCA9PT0gMCkgdGhpcy5zcXVhbGxHZngubW92ZVRvKHgsIHd5KTtcbiAgICAgICAgZWxzZSB0aGlzLnNxdWFsbEdmeC5saW5lVG8oeCwgd3kpO1xuICAgICAgfVxuICAgICAgdGhpcy5zcXVhbGxHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBCb3R0b20gc3F1YWxsIGJhbmRcbiAgICAgIHRoaXMuc3F1YWxsR2Z4LmZpbGxTdHlsZSgweDI4MGM0YSwgc3F1YWxsQWxwaGEpO1xuICAgICAgdGhpcy5zcXVhbGxHZnguZmlsbFJlY3QoMCwgdGhpcy5zYWZlQm90dG9tWSwgdywgaCAtIHRoaXMuc2FmZUJvdHRvbVkpO1xuICAgICAgdGhpcy5zcXVhbGxHZngubGluZVN0eWxlKDIsIDB4Yzk0YmZmLCAwLjY1KTtcbiAgICAgIHRoaXMuc3F1YWxsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAyOCkge1xuICAgICAgICBjb25zdCB3eSA9IHRoaXMuc2FmZUJvdHRvbVkgKyBNYXRoLnNpbih4ICogMC4wMiAtIHRoaXMuc2ltVGltZSAqIDMuMikgKiA1O1xuICAgICAgICBpZiAoeCA9PT0gMCkgdGhpcy5zcXVhbGxHZngubW92ZVRvKHgsIHd5KTtcbiAgICAgICAgZWxzZSB0aGlzLnNxdWFsbEdmeC5saW5lVG8oeCwgd3kpO1xuICAgICAgfVxuICAgICAgdGhpcy5zcXVhbGxHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUnVuKG91dGNvbWU6ICdnYW1lb3ZlcicgfCAndmljdG9yeScpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IG91dGNvbWU7XG4gICAgaWYgKG91dGNvbWUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zY29yZSArPSAyMDAwO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlab25lUGluZygpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lQXVkaW8ucGxheURhbWFnZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHVwZGF0ZWQ6IFNhdmVSZWNvcmQgPSB7XG4gICAgICBiZXN0RGVwdGg6IE1hdGgubWF4KHRoaXMuc2F2ZVJlY29yZC5iZXN0RGVwdGgsIE1hdGgucm91bmQodGhpcy5kZXB0aCkpLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpKSxcbiAgICAgIHZpY3RvcmllczogdGhpcy5zYXZlUmVjb3JkLnZpY3RvcmllcyArIChvdXRjb21lID09PSAndmljdG9yeScgPyAxIDogMCksXG4gICAgfTtcbiAgICB0aGlzLnNhdmVSZWNvcmQgPSB1cGRhdGVkO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUJlc3RSZWNvcmQodXBkYXRlZCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2FieXNzYWxfd2F2ZWxlbmd0aF9zYXZlX3YxJywgdXBkYXRlZCk7XG5cbiAgICB0aGlzLnN5bmNQdWJsaWNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUHVibGljU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgem9uZSA9IGdldFpvbmVGb3JEZXB0aCh0aGlzLmRlcHRoKTtcbiAgICB0aGlzLnB1YmxpY1N0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHRoaXMucHVibGljU3RhdGUuZGVwdGggPSBNYXRoLnJvdW5kKHRoaXMuZGVwdGggKiAxMCkgLyAxMDtcbiAgICB0aGlzLnB1YmxpY1N0YXRlLnpvbmUgPSB6b25lLm5hbWU7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5zY29yZSA9IE1hdGgucm91bmQodGhpcy5zY29yZSk7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5zY2FucyA9IHRoaXMuc2NhbnM7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5saXZlcyA9IHRoaXMubGlwaWQgPiAwID8gMSA6IDA7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5zdXJnZUFjdGl2ZSA9IHRoaXMuc3VyZ2VTdGF0ZSA9PT0gJ2FjdGl2ZSc7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5wbGF5ZXIueCA9IE1hdGgucm91bmQodGhpcy5weCk7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5wbGF5ZXIueSA9IE1hdGgucm91bmQodGhpcy5weSk7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5wbGF5ZXIudnggPSBNYXRoLnJvdW5kKHRoaXMucHZ4KTtcbiAgICB0aGlzLnB1YmxpY1N0YXRlLnBsYXllci52eSA9IE1hdGgucm91bmQodGhpcy5wdnkpO1xuICAgIHRoaXMucHVibGljU3RhdGUucGxheWVyLndhdmVsZW5ndGhObSA9IE1hdGgucm91bmQodGhpcy53YXZlbGVuZ3RoTm0pO1xuICAgIHRoaXMucHVibGljU3RhdGUucGxheWVyLm1vZGUgPSBjbGFzc2lmeVdhdmVsZW5ndGgodGhpcy53YXZlbGVuZ3RoTm0pO1xuICAgIHRoaXMucHVibGljU3RhdGUucGxheWVyLmxpcGlkID0gTWF0aC5yb3VuZCh0aGlzLmxpcGlkICogMTApIC8gMTA7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5wbGF5ZXIuZW5lcmd5ID0gTWF0aC5yb3VuZCh0aGlzLmVuZXJneSAqIDEwKSAvIDEwO1xuICAgIHRoaXMucHVibGljU3RhdGUucGxheWVyLmZsYXNoQ29vbGRvd24gPSBNYXRoLnJvdW5kKHRoaXMuZmxhc2hDb29sZG93biAqIDEwMCkgLyAxMDA7XG4gICAgdGhpcy5wdWJsaWNTdGF0ZS5wbGF5ZXIuaW5TcXVhbGwgPSB0aGlzLmluU3F1YWxsO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgT2NlYW5ab25lQ29uZmlnLCBXYXZlbGVuZ3RoTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFYX0RFUFRIID0gMTEwMDA7XG5cbmV4cG9ydCBjb25zdCBPQ0VBTl9aT05FUzogT2NlYW5ab25lQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2VwaXBlbGFnaWMnLFxuICAgIG5hbWU6ICdFUElQRUxBR0lDJyxcbiAgICBtaW5EZXB0aDogMCxcbiAgICBtYXhEZXB0aDogMjAwLFxuICAgIGJnVGludDogMHgzYjg2ZDYsXG4gICAgYW1iaWVudEFscGhhOiAwLjA4LFxuICAgIHN1blJheXNBbHBoYTogMC4zNCxcbiAgICBwcmVzc3VyZUZhY3RvcjogMC42NSxcbiAgICBzY3JvbGxTcGVlZDogMTM1LFxuICAgIGRlc2NlbnRSYXRlOiAzNixcbiAgfSxcbiAge1xuICAgIGlkOiAndHdpbGlnaHQnLFxuICAgIG5hbWU6ICdUV0lMSUdIVCBaT05FJyxcbiAgICBtaW5EZXB0aDogMjAwLFxuICAgIG1heERlcHRoOiAxMDAwLFxuICAgIGJnVGludDogMHgyMDQwODgsXG4gICAgYW1iaWVudEFscGhhOiAwLjI0LFxuICAgIHN1blJheXNBbHBoYTogMC4wOCxcbiAgICBwcmVzc3VyZUZhY3RvcjogMC44NSxcbiAgICBzY3JvbGxTcGVlZDogMTU1LFxuICAgIGRlc2NlbnRSYXRlOiA2MixcbiAgfSxcbiAge1xuICAgIGlkOiAnbWlkbmlnaHQnLFxuICAgIG5hbWU6ICdNSUROSUdIVCBaT05FJyxcbiAgICBtaW5EZXB0aDogMTAwMCxcbiAgICBtYXhEZXB0aDogNDAwMCxcbiAgICBiZ1RpbnQ6IDB4MTAxYzRhLFxuICAgIGFtYmllbnRBbHBoYTogMC40MixcbiAgICBzdW5SYXlzQWxwaGE6IDAuMCxcbiAgICBwcmVzc3VyZUZhY3RvcjogMS4wNSxcbiAgICBzY3JvbGxTcGVlZDogMTc1LFxuICAgIGRlc2NlbnRSYXRlOiAxMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FieXNzYWwnLFxuICAgIG5hbWU6ICdBQllTU0FMIFpPTkUnLFxuICAgIG1pbkRlcHRoOiA0MDAwLFxuICAgIG1heERlcHRoOiA2NTAwLFxuICAgIGJnVGludDogMHgwOTBlMmIsXG4gICAgYW1iaWVudEFscGhhOiAwLjU2LFxuICAgIHN1blJheXNBbHBoYTogMC4wLFxuICAgIHByZXNzdXJlRmFjdG9yOiAxLjI1LFxuICAgIHNjcm9sbFNwZWVkOiAxOTIsXG4gICAgZGVzY2VudFJhdGU6IDE0NSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFyaWFuYScsXG4gICAgbmFtZTogJ01BUklBTkEgVFJFTkNIJyxcbiAgICBtaW5EZXB0aDogNjUwMCxcbiAgICBtYXhEZXB0aDogTUFYX0RFUFRILFxuICAgIGJnVGludDogMHgwNjA3MWMsXG4gICAgYW1iaWVudEFscGhhOiAwLjY4LFxuICAgIHN1blJheXNBbHBoYTogMC4wLFxuICAgIHByZXNzdXJlRmFjdG9yOiAxLjQ4LFxuICAgIHNjcm9sbFNwZWVkOiAyMTAsXG4gICAgZGVzY2VudFJhdGU6IDE4MCxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBPUFRJQ1MgPSB7XG4gIE1JTl9OTTogNDUwLFxuICBNQVhfTk06IDcwMCxcbiAgQkxVRV9ERUZBVUxUOiA0NzAsXG4gIERSSUZUX0RFRkFVTFQ6IDU1MCxcbiAgUkVEX0RFRkFVTFQ6IDY3NSxcbiAgRkxBU0hfQ09PTERPV046IDMuNCxcbiAgRkxBU0hfRU5FUkdZX0NPU1Q6IDE0LFxuICBGTEFTSF9SQURJVVM6IDM0MCxcbiAgU0NBTl9SQU5HRTogMzUwLFxuICBTQ0FOX0NPTkVfSEFMRl9BTkdMRTogMC40Nixcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRab25lRm9yRGVwdGgoZGVwdGg6IG51bWJlcik6IE9jZWFuWm9uZUNvbmZpZyB7XG4gIGZvciAobGV0IGkgPSBPQ0VBTl9aT05FUy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgIGlmIChkZXB0aCA+PSBPQ0VBTl9aT05FU1tpXS5taW5EZXB0aCkge1xuICAgICAgcmV0dXJuIE9DRUFOX1pPTkVTW2ldO1xuICAgIH1cbiAgfVxuICByZXR1cm4gT0NFQU5fWk9ORVNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFzc2lmeVdhdmVsZW5ndGgobm06IG51bWJlcik6IFdhdmVsZW5ndGhNb2RlIHtcbiAgaWYgKG5tIDw9IDUwNSkgcmV0dXJuICdibHVlJztcbiAgaWYgKG5tID49IDYxNSkgcmV0dXJuICdyZWQnO1xuICByZXR1cm4gJ2RyaWZ0Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdmVsZW5ndGhUb0NvbG9ySGV4KG5tOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBtb2RlID0gY2xhc3NpZnlXYXZlbGVuZ3RoKG5tKTtcbiAgaWYgKG1vZGUgPT09ICdibHVlJykgcmV0dXJuICcjMzhiNmZmJztcbiAgaWYgKG1vZGUgPT09ICdyZWQnKSByZXR1cm4gJyNmZjM4NTUnO1xuICByZXR1cm4gJyMyZWU2YTYnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F2ZWxlbmd0aFRvQ29sb3JJbnQobm06IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IG1vZGUgPSBjbGFzc2lmeVdhdmVsZW5ndGgobm0pO1xuICBpZiAobW9kZSA9PT0gJ2JsdWUnKSByZXR1cm4gMHgzOGI2ZmY7XG4gIGlmIChtb2RlID09PSAncmVkJykgcmV0dXJuIDB4ZmYzODU1O1xuICByZXR1cm4gMHgyZWU2YTY7XG59XG4iLCAiaW1wb3J0IHsgY2xhc3NpZnlXYXZlbGVuZ3RoLCBNQVhfREVQVEgsIE9QVElDUywgd2F2ZWxlbmd0aFRvQ29sb3JIZXggfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgUHVibGljR2FtZVN0YXRlLCBTYXZlUmVjb3JkLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblBhdXNlOiAoKSA9PiB2b2lkO1xuICBvblJlc3VtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVHVuZVdhdmVsZW5ndGg6IChubTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRyaWdnZXJGbGFzaDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9zY2lsbG9zY29wZUh1ZCB7XG4gIHByaXZhdGUgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCb3R0b206IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlcHRoVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB6b25lQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlcHRoRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlc3N1cmVSZWFkb3V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29yZVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpcGlkUGN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsaXBpZEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneVBjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5lcmd5RmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWxlcnRCYW5uZXI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgb3NjQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBvc2NDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCB8IG51bGw7XG4gIHByaXZhdGUgb3NjTm1SZWFkb3V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvc2NNb2RlVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvc2NTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQmx1ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRHJpZnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlZDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmxhc2hCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZsYXNoU3ViOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmbGFzaENkQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbHNDb3B5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXVzZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kRXllYnJvdzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmREZXB0aDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFNjYW5zOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRCZXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHBoYXNlID0gMDtcbiAgcHJpdmF0ZSBmbGFzaFB1bHNlID0gMDtcbiAgcHJpdmF0ZSBsYXN0U2NyZWVuOiBTY3JlZW5TdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFsZXJ0VGltZXIgPSAwO1xuICBwcml2YXRlIGlzQ29hcnNlID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5odWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgICB0aGlzLmRlcHRoVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlcHRoLXZhbHVlJykhO1xuICAgIHRoaXMuem9uZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvbmUtYmFkZ2UnKSE7XG4gICAgdGhpcy5kZXB0aEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVwdGgtcHJvZ3Jlc3MtZmlsbCcpITtcbiAgICB0aGlzLnByZXNzdXJlUmVhZG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVzc3VyZS1yZWFkb3V0JykhO1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXJlYWRvdXQnKSE7XG4gICAgdGhpcy5saXBpZFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaXBpZC1wY3QnKSE7XG4gICAgdGhpcy5saXBpZEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlwaWQtZmlsbCcpITtcbiAgICB0aGlzLmVuZXJneVBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVyZ3ktcGN0JykhO1xuICAgIHRoaXMuZW5lcmd5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVyZ3ktZmlsbCcpITtcbiAgICB0aGlzLmFsZXJ0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LWJhbm5lcicpITtcblxuICAgIHRoaXMub3NjQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29zYy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLm9zY0N0eCA9IHRoaXMub3NjQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgdGhpcy5vc2NObVJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3NjLW5tLXJlYWRvdXQnKSE7XG4gICAgdGhpcy5vc2NNb2RlVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29zYy1tb2RlLXRhZycpITtcbiAgICB0aGlzLm9zY1NsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvc2Mtc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmJ0bkJsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtYmx1ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuRHJpZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtZHJpZnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kZS1yZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmZsYXNoQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsYXNoLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZmxhc2hTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhc2gtc3ViJykhO1xuICAgIHRoaXMuZmxhc2hDZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGFzaC1jZC1iYXInKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRpdGxlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtbW9kYWwnKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0JykhO1xuICAgIHRoaXMudGl0bGVDb250cm9sc0NvcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtY29weScpITtcbiAgICB0aGlzLnBhdXNlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGF1c2UtbW9kYWwnKSE7XG4gICAgdGhpcy5lbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSE7XG4gICAgdGhpcy5lbmRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1leWVicm93JykhO1xuICAgIHRoaXMuZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICAgIHRoaXMuZW5kU3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1YnRpdGxlJykhO1xuICAgIHRoaXMuZW5kRGVwdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlcHRoJykhO1xuICAgIHRoaXMuZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuICAgIHRoaXMuZW5kU2NhbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjYW5zJykhO1xuICAgIHRoaXMuZW5kQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmVzdCcpITtcblxuICAgIHRoaXMuaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgaWYgKHRoaXMuaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMudGl0bGVDb250cm9sc0NvcHkuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+RHJhZyBBbnl3aGVyZTwvc3Ryb25nPiBTdGVlciAmbmJzcDsmYnVsbDsmbmJzcDsgPHN0cm9uZz5UYXAgT3B0aWNzPC9zdHJvbmc+IFR1bmUgTGlnaHQgJm5ic3A7JmJ1bGw7Jm5ic3A7IDxzdHJvbmc+RkxBU0g8L3N0cm9uZz4gUmVwZWwgUHJlZGF0b3JzJztcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25QYXVzZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVzdW1lKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UtcmVzdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm9zY1NsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IG5tID0gTnVtYmVyKHRoaXMub3NjU2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHVuZVdhdmVsZW5ndGgobm0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYmluZE1vZGVCdG4gPSAoYnRuOiBIVE1MQnV0dG9uRWxlbWVudCkgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBubSA9IE51bWJlcihidG4uZGF0YXNldC5ubSB8fCAnNDcwJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVHVuZVdhdmVsZW5ndGgobm0pO1xuICAgICAgfSk7XG4gICAgfTtcbiAgICBiaW5kTW9kZUJ0bih0aGlzLmJ0bkJsdWUpO1xuICAgIGJpbmRNb2RlQnRuKHRoaXMuYnRuRHJpZnQpO1xuICAgIGJpbmRNb2RlQnRuKHRoaXMuYnRuUmVkKTtcblxuICAgIHRoaXMuZmxhc2hCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRyaWdnZXJGbGFzaCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1NUQVJUIERJVkUnO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkVmlzdWFsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICB0aGlzLmJ0bk11dGUuc3R5bGUub3BhY2l0eSA9IG11dGVkID8gJzAuNicgOiAnMSc7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQmVzdFJlY29yZChyZWNvcmQ6IFNhdmVSZWNvcmQpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSBgREVFUEVTVCBESVZFOiAke01hdGgucm91bmQocmVjb3JkLmJlc3REZXB0aCkudG9Mb2NhbGVTdHJpbmcoKX0gbSAgXHUyMDIyICBCRVNUIERBVEE6ICR7TWF0aC5yb3VuZChyZWNvcmQuYmVzdFNjb3JlKS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSB0eHQ7XG4gICAgdGhpcy5lbmRCZXN0LnRleHRDb250ZW50ID0gdHh0O1xuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIodGV4dDogc3RyaW5nLCB2YXJpYW50OiAnbWFnZW50YScgfCAnY3lhbicgfCAnZGFuZ2VyJyA9ICdjeWFuJywgZHVyYXRpb25TZWMgPSAyLjYpOiB2b2lkIHtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2N5YW4nLCAnZGFuZ2VyJyk7XG4gICAgaWYgKHZhcmlhbnQgPT09ICdjeWFuJykgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdjeWFuJyk7XG4gICAgaWYgKHZhcmlhbnQgPT09ICdkYW5nZXInKSB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2RhbmdlcicpO1xuICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gZHVyYXRpb25TZWM7XG4gIH1cblxuICBwdWJsaWMgcHVsc2VPc2NpbGxvc2NvcGVGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLmZsYXNoUHVsc2UgPSAxLjA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHN0YXRlOiBQdWJsaWNHYW1lU3RhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXN0U2NyZWVuICE9PSBzdGF0ZS5zY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHN0YXRlLnNjcmVlbjtcbiAgICAgIGNvbnN0IHBsYXlpbmdPclBhdXNlZCA9IHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnNjcmVlbiA9PT0gJ3BhdXNlZCc7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcGxheWluZ09yUGF1c2VkKTtcbiAgICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBwbGF5aW5nT3JQYXVzZWQpO1xuICAgICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgICAgdGhpcy5wYXVzZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5zY3JlZW4gPT09ICdwYXVzZWQnKTtcbiAgICAgIGNvbnN0IGlzRW5kID0gc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaXNFbmQpO1xuXG4gICAgICBpZiAoaXNFbmQpIHtcbiAgICAgICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgICAgdGhpcy5lbmRFeWVicm93LnRleHRDb250ZW50ID0gJ0NoYWxsZW5nZXIgRGVlcCBSZWFjaGVkJztcbiAgICAgICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ01BUklBTkEgVFJFTkNIJztcbiAgICAgICAgICB0aGlzLmVuZFN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICdZb3UgbWFzdGVyZWQgZGVlcC1zZWEgY2hlbWljYWwgb3B0aWNzIGFuZCByZWFjaGVkIHRoZSBib3R0b20gb2YgdGhlIHdvcmxkIGF0IDExLDAwMCBtZXRlcnMhJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVuZEV5ZWJyb3cudGV4dENvbnRlbnQgPSAnTGlwaWQgTWVtYnJhbmUgRmFpbHVyZSc7XG4gICAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdDUlVTSCBERVBUSCc7XG4gICAgICAgICAgdGhpcy5lbmRTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgICAnQWJ5c3NhbCBwcmVzc3VyZSBhbmQgZGVlcCBwcmVkYXRvcnMgb3ZlcndoZWxtZWQgeW91ciBiaW8tbWVtYnJhbmUgaHVsbC4nO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW5kRGVwdGgudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRlLmRlcHRoKS50b0xvY2FsZVN0cmluZygpfSBtYDtcbiAgICAgICAgdGhpcy5lbmRTY29yZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUuc2NvcmUpLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICAgICAgdGhpcy5lbmRTY2Fucy50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjYW5zfWA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWxlcnRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYWxlcnRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYWxlcnRUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgJiYgc3RhdGUuc2NyZWVuICE9PSAncGF1c2VkJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGRlcHRoSW50ID0gTWF0aC5yb3VuZChzdGF0ZS5kZXB0aCk7XG4gICAgdGhpcy5kZXB0aFZhbC50ZXh0Q29udGVudCA9IGAke2RlcHRoSW50LnRvTG9jYWxlU3RyaW5nKCl9IG1gO1xuICAgIHRoaXMuem9uZUJhZGdlLnRleHRDb250ZW50ID0gc3RhdGUuem9uZTtcbiAgICB0aGlzLmRlcHRoRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKHN0YXRlLmRlcHRoIC8gTUFYX0RFUFRIKSAqIDEwMCkudG9GaXhlZCgxKX0lYDtcblxuICAgIGNvbnN0IGF0bSA9ICgxICsgc3RhdGUuZGVwdGggLyAxMCkudG9GaXhlZChzdGF0ZS5kZXB0aCA8IDEwMCA/IDEgOiAwKTtcbiAgICB0aGlzLnByZXNzdXJlUmVhZG91dC50ZXh0Q29udGVudCA9IGAke051bWJlcihhdG0pLnRvTG9jYWxlU3RyaW5nKCl9IEFUTWA7XG4gICAgdGhpcy5zY29yZVJlYWRvdXQudGV4dENvbnRlbnQgPSBgREFUQSAke01hdGgucm91bmQoc3RhdGUuc2NvcmUpLnRvTG9jYWxlU3RyaW5nKCl9YDtcblxuICAgIGNvbnN0IGxpcGlkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHN0YXRlLnBsYXllci5saXBpZCkpKTtcbiAgICBjb25zdCBlbmVyZ3kgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3RhdGUucGxheWVyLmVuZXJneSkpKTtcbiAgICB0aGlzLmxpcGlkUGN0LnRleHRDb250ZW50ID0gYCR7bGlwaWR9JWA7XG4gICAgdGhpcy5saXBpZEZpbGwuc3R5bGUud2lkdGggPSBgJHtsaXBpZH0lYDtcbiAgICB0aGlzLmVuZXJneVBjdC50ZXh0Q29udGVudCA9IGAke2VuZXJneX0lYDtcbiAgICB0aGlzLmVuZXJneUZpbGwuc3R5bGUud2lkdGggPSBgJHtlbmVyZ3l9JWA7XG5cbiAgICBjb25zdCBubSA9IE1hdGgucm91bmQoc3RhdGUucGxheWVyLndhdmVsZW5ndGhObSk7XG4gICAgY29uc3QgbW9kZSA9IGNsYXNzaWZ5V2F2ZWxlbmd0aChubSk7XG4gICAgdGhpcy5vc2NObVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtubX0gbm1gO1xuICAgIHRoaXMub3NjTm1SZWFkb3V0LnN0eWxlLmNvbG9yID0gd2F2ZWxlbmd0aFRvQ29sb3JIZXgobm0pO1xuXG4gICAgaWYgKG1vZGUgPT09ICdibHVlJykge1xuICAgICAgdGhpcy5vc2NNb2RlVGFnLnRleHRDb250ZW50ID0gJ0JMVUUgQ0FNTyc7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAncmVkJykge1xuICAgICAgdGhpcy5vc2NNb2RlVGFnLnRleHRDb250ZW50ID0gJ1JFRCBTVEVBTFRIJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vc2NNb2RlVGFnLnRleHRDb250ZW50ID0gJ0RSSUZUIEVDTyc7XG4gICAgfVxuXG4gICAgaWYgKE51bWJlcih0aGlzLm9zY1NsaWRlci52YWx1ZSkgIT09IG5tKSB7XG4gICAgICB0aGlzLm9zY1NsaWRlci52YWx1ZSA9IFN0cmluZyhubSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5CbHVlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1ibHVlJywgbW9kZSA9PT0gJ2JsdWUnKTtcbiAgICB0aGlzLmJ0bkRyaWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1kcmlmdCcsIG1vZGUgPT09ICdkcmlmdCcpO1xuICAgIHRoaXMuYnRuUmVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1yZWQnLCBtb2RlID09PSAncmVkJyk7XG5cbiAgICAvLyBGbGFzaCBjb29sZG93biBVSVxuICAgIGNvbnN0IGNkID0gc3RhdGUucGxheWVyLmZsYXNoQ29vbGRvd247XG4gICAgY29uc3QgcmVhZHkgPSBjZCA8PSAwLjAxICYmIHN0YXRlLnBsYXllci5lbmVyZ3kgPj0gT1BUSUNTLkZMQVNIX0VORVJHWV9DT1NUO1xuICAgIHRoaXMuZmxhc2hCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnY29vbGluZycsICFyZWFkeSk7XG4gICAgaWYgKGNkID4gMC4wMSkge1xuICAgICAgdGhpcy5mbGFzaFN1Yi50ZXh0Q29udGVudCA9IGAke2NkLnRvRml4ZWQoMSl9c2A7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgxIC0gY2QgLyBPUFRJQ1MuRkxBU0hfQ09PTERPV04pICogMTAwKSk7XG4gICAgICB0aGlzLmZsYXNoQ2RCYXIuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5wbGF5ZXIuZW5lcmd5IDwgT1BUSUNTLkZMQVNIX0VORVJHWV9DT1NUKSB7XG4gICAgICB0aGlzLmZsYXNoU3ViLnRleHRDb250ZW50ID0gJ0xPVyBOUkcnO1xuICAgICAgdGhpcy5mbGFzaENkQmFyLnN0eWxlLndpZHRoID0gJzAlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mbGFzaFN1Yi50ZXh0Q29udGVudCA9ICdSRUFEWSc7XG4gICAgICB0aGlzLmZsYXNoQ2RCYXIuc3R5bGUud2lkdGggPSAnMTAwJSc7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlKG5tLCBzdGF0ZS5wbGF5ZXIuZW5lcmd5LCBzdGF0ZS5wbGF5ZXIuaW5TcXVhbGwsIGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZShubTogbnVtYmVyLCBlbmVyZ3k6IG51bWJlciwgaW5TcXVhbGw6IGJvb2xlYW4sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm9zY0N0eDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMub3NjQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLm9zY0NhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3QgbWlkWSA9IGggLyAyO1xuXG4gICAgdGhpcy5waGFzZSArPSBkdCAqICg3LjUgLSAoKG5tIC0gNDUwKSAvIDI1MCkgKiAzLjApO1xuICAgIHRoaXMuZmxhc2hQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hQdWxzZSAtIGR0ICogMi44KTtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIHJldGljbGUgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIG1pZFkpO1xuICAgIGN0eC5saW5lVG8odywgbWlkWSk7XG4gICAgZm9yIChsZXQgZ3ggPSAzMDsgZ3ggPCB3OyBneCArPSAzMCkge1xuICAgICAgY3R4Lm1vdmVUbyhneCwgMCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBoKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRnJlcXVlbmN5IGludmVyc2VseSBwcm9wb3J0aW9uYWwgdG8gd2F2ZWxlbmd0aCAoNDUwbm0gLT4gdGlnaHQgaGlnaCBmcmVxLCA3MDBubSAtPiB3aWRlIGxvbmcgd2F2ZSlcbiAgICBjb25zdCBub3JtID0gKG5tIC0gNDUwKSAvIDI1MDsgLy8gMCAoYmx1ZSkgLi4gMSAocmVkKVxuICAgIGNvbnN0IGN5Y2xlcyA9IDcuMiAtIG5vcm0gKiA0LjQ7XG4gICAgY29uc3QgYmFzZUFtcCA9IGVuZXJneSA+IDIgPyAoMTEgKyAoZW5lcmd5IC8gMTAwKSAqIDUpIDogMztcbiAgICBjb25zdCBhbXAgPSBiYXNlQW1wICsgdGhpcy5mbGFzaFB1bHNlICogOTtcbiAgICBjb25zdCBjb2xvciA9IHRoaXMuZmxhc2hQdWxzZSA+IDAuMiA/ICcjZmY1NWUwJyA6IHdhdmVsZW5ndGhUb0NvbG9ySGV4KG5tKTtcblxuICAgIC8vIEdsb3cgcGFzc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMCArIHRoaXMuZmxhc2hQdWxzZSAqIDEwO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gMikge1xuICAgICAgY29uc3QgdCA9ICh4IC8gdykgKiBNYXRoLlBJICogMiAqIGN5Y2xlcyArIHRoaXMucGhhc2U7XG4gICAgICBjb25zdCBzcXVhbGxKaXR0ZXIgPSBpblNxdWFsbCA/IE1hdGguc2luKHggKiAwLjQ1ICsgdGhpcy5waGFzZSAqIDQuNSkgKiAzLjUgOiAwO1xuICAgICAgY29uc3QgeSA9IG1pZFkgKyBNYXRoLnNpbih0KSAqIGFtcCArIHNxdWFsbEppdHRlcjtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcmlzcCBicmlnaHQgY29yZSB3YXZlXG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjY1O1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjA7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFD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ZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHVDQUErQixJQUFJO0FBQ25DLGNBQU0sU0FBUyxLQUFLO0FBQ3BCLFlBQUksUUFBUTtBQUNWLGlCQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFNBQVM7QUFBQSxFQUM5QjtBQUVBLE1BQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
