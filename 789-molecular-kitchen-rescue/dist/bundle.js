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

  // ../tmp/pf-build-phaser-shim-8AIKiP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8AIKiP/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/LabScene.ts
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

  // src/config.ts
  var PALETTE = {
    inkDark: 996674,
    tealGlow: 62916,
    saltBlue: 2737663,
    sugarGold: 16762941,
    virusCoral: 16726911,
    mintSuccess: 4063160,
    warnRed: 16730942,
    waterClear: 6481397,
    darkness: 397346
  };
  var AUDIO_TRACKS = {
    bgm_lab: "assets/audio/bgm_lab.mp3",
    sfx_snap: "assets/audio/sfx_snap.wav",
    sfx_pop: "assets/audio/sfx_pop.wav",
    sfx_pour_salt: "assets/audio/sfx_pour_salt.wav",
    sfx_pour_sugar: "assets/audio/sfx_pour_sugar.wav",
    sfx_cheer: "assets/audio/sfx_cheer.wav",
    sfx_warn: "assets/audio/sfx_warn.wav",
    sfx_powercut: "assets/audio/sfx_powercut.wav",
    sfx_poweron: "assets/audio/sfx_poweron.wav",
    sfx_flush: "assets/audio/sfx_flush.wav",
    sfx_click: "assets/audio/sfx_click.wav"
  };
  var ROUNDS = [
    {
      round: 1,
      title: "Morning Clinic",
      subtitle: "Cage 1 lipid virus with soap and mix 1 exact 2:2 ORS batch.",
      timeLimit: 75,
      virusesTarget: 1,
      virusSlots: 4,
      virusSpeed: 28,
      orsRecipes: [{ salt: 2, sugar: 2 }],
      powerCuts: []
    },
    {
      round: 2,
      title: "Stormy Outbreak",
      subtitle: "Watch for a sudden power cut! Rely on glowing chemical cues.",
      timeLimit: 80,
      virusesTarget: 2,
      virusSlots: 4,
      virusSpeed: 38,
      orsRecipes: [{ salt: 3, sugar: 3 }],
      powerCuts: [{ triggerAtElapsed: 14, duration: 8 }]
    },
    {
      round: 3,
      title: "Field Lab Rush",
      subtitle: "2 larger viruses & 2 ORS batches. Keep sodium balanced!",
      timeLimit: 90,
      virusesTarget: 2,
      virusSlots: 5,
      virusSpeed: 46,
      orsRecipes: [
        { salt: 2, sugar: 2 },
        { salt: 3, sugar: 3 }
      ],
      powerCuts: [{ triggerAtElapsed: 16, duration: 9 }]
    },
    {
      round: 4,
      title: "Blackout Emergency",
      subtitle: "Frequent grid failures \u2014 follow bioluminescent colors in the dark!",
      timeLimit: 95,
      virusesTarget: 3,
      virusSlots: 5,
      virusSpeed: 54,
      orsRecipes: [
        { salt: 3, sugar: 3 },
        { salt: 3, sugar: 3 }
      ],
      powerCuts: [
        { triggerAtElapsed: 10, duration: 9 },
        { triggerAtElapsed: 36, duration: 9 }
      ]
    },
    {
      round: 5,
      title: "Global Rescue Finale",
      subtitle: "Master biochemist test: 3 fortified viruses & 2 large 4:4 ORS mixes!",
      timeLimit: 110,
      virusesTarget: 3,
      virusSlots: 6,
      virusSpeed: 62,
      orsRecipes: [
        { salt: 4, sugar: 4 },
        { salt: 4, sugar: 4 }
      ],
      powerCuts: [
        { triggerAtElapsed: 12, duration: 9 },
        { triggerAtElapsed: 42, duration: 10 }
      ]
    }
  ];
  var SAVE_KEY = "molecular_kitchen_rescue_v1";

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
    mgr;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "mkr_muted",
        defaultSfxMinGapMs: 40
      });
    }
    preload() {
      if (this.loaded) return Promise.resolve();
      if (!this.loadingPromise) {
        this.loadingPromise = this.mgr.load(AUDIO_TRACKS).then(() => {
          this.loaded = true;
        });
      }
      return this.loadingPromise;
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm_lab", { loop: true, volume: 0.34, fadeMs: 400 });
        }
      });
    }
    playSfx(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var labAudio = new LabAudio();

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    hooks;
    // Layout & core display objects
    layout;
    bgImage;
    petriSprite;
    beakerSprite;
    saltJarSprite;
    sugarJarSprite;
    soapTraySprites = [];
    cellSprites = [];
    // Graphics layers
    benchGfx;
    beakerLiquidGfx;
    scopeGfx;
    fxGfx;
    darknessRect;
    glowGfx;
    // Diegetic canvas labels
    petriHeaderText;
    soapTrayLabel;
    beakerHeaderText;
    ratioText;
    saltLabel;
    sugarLabel;
    rinseLabel;
    scopeLabel;
    // Dragging state
    dragKind = "none";
    dragStartX = 0;
    dragStartY = 0;
    dragX = 0;
    dragY = 0;
    dragSprite = null;
    hoverVirusId = null;
    hoverSlotIndex = -1;
    // Simulation state
    screen = "title";
    roundIndex = 0;
    score = 0;
    highScore = 0;
    lives = 3;
    hydration = 100;
    timeLeft = 75;
    roundElapsed = 0;
    virusesCleared = 0;
    virusesSpawned = 0;
    virusIdSeq = 1;
    viruses = [];
    orsCompleted = 0;
    saltCount = 0;
    sugarCount = 0;
    osmoticState = "empty";
    beakerCrystals = [];
    orsCelebrateTimer = 0;
    warnCooldown = 0;
    // Power cut state
    triggeredPowerCuts = /* @__PURE__ */ new Set();
    powerCutActive = false;
    powerCutTimer = 0;
    powerFlickerTimer = 0;
    darknessAlpha = 0;
    // Visual particles & timers
    particles = [];
    elapsedClock = 0;
    syncThrottle = 0;
    gamepadPrevA = false;
    gamepadPrevX = false;
    gamepadPrevY = false;
    gamepadPrevB = false;
    constructor() {
      super({ key: "LabScene" });
    }
    setHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("lab_bench", "assets/backgrounds/lab_bench.png");
      this.load.image("petri_dish", "assets/sprites/petri_dish.png");
      this.load.image("beaker_top", "assets/sprites/beaker_top.png");
      this.load.image("virus_lipid", "assets/sprites/virus_lipid.png");
      this.load.image("soap_molecule", "assets/sprites/soap_molecule.png");
      this.load.image("salt_jar", "assets/sprites/salt_jar.png");
      this.load.image("sugar_jar", "assets/sprites/sugar_jar.png");
      this.load.spritesheet("cell_states", "assets/sprites/cell_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.viruses = [];
      this.particles = [];
      this.beakerCrystals = [];
      this.soapTraySprites = [];
      this.cellSprites = [];
      this.dragKind = "none";
      this.dragSprite = null;
      this.screen = "title";
      this.roundIndex = 0;
      this.score = 0;
      this.hydration = 100;
      this.powerCutActive = false;
      this.powerCutTimer = 0;
      this.darknessAlpha = 0;
      void loadState(SAVE_KEY, { highScore: 0 }).then((saved) => {
        if (saved && typeof saved.highScore === "number") {
          this.highScore = Math.max(this.highScore, saved.highScore);
          this.emitState();
        }
      });
      this.bgImage = this.add.image(0, 0, "lab_bench").setDepth(0);
      this.benchGfx = this.add.graphics().setDepth(5);
      this.petriSprite = this.add.image(0, 0, "petri_dish").setDepth(8);
      this.beakerSprite = this.add.image(0, 0, "beaker_top").setDepth(8);
      this.beakerLiquidGfx = this.add.graphics().setDepth(10);
      this.saltJarSprite = this.add.image(0, 0, "salt_jar").setDepth(12);
      this.sugarJarSprite = this.add.image(0, 0, "sugar_jar").setDepth(12);
      for (let i = 0; i < 3; i++) {
        const s = this.add.image(0, 0, "soap_molecule").setDepth(12);
        this.soapTraySprites.push(s);
      }
      this.scopeGfx = this.add.graphics().setDepth(14);
      for (let i = 0; i < 3; i++) {
        const cell = this.add.sprite(0, 0, "cell_states", 0).setDepth(16);
        this.cellSprites.push(cell);
      }
      const labelStyle = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#0f3542",
        stroke: "#ffffff",
        strokeThickness: 4,
        align: "center"
      };
      const subStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#144b5c",
        stroke: "#ffffff",
        strokeThickness: 3,
        align: "center"
      };
      this.petriHeaderText = this.add.text(0, 0, "VIRAL PETRI DISH", labelStyle).setOrigin(0.5).setDepth(18);
      this.soapTrayLabel = this.add.text(0, 0, "SOAP MICELLES (DRAG TO VIRUS)", subStyle).setOrigin(0.5).setDepth(18);
      this.beakerHeaderText = this.add.text(0, 0, "ORS MIXING BEAKER", labelStyle).setOrigin(0.5).setDepth(18);
      this.ratioText = this.add.text(0, 0, "Na+ 0/2  \u2022  GLU 0/2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#0d3f50",
        stroke: "#ffffff",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(18);
      this.saltLabel = this.add.text(0, 0, "SALT (Na+)", subStyle).setOrigin(0.5).setDepth(18);
      this.sugarLabel = this.add.text(0, 0, "SUGAR (GLU)", subStyle).setOrigin(0.5).setDepth(18);
      this.rinseLabel = this.add.text(0, 0, "RINSE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        stroke: "#0d4e5c",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(18);
      this.scopeLabel = this.add.text(0, 0, "CELL ZOOM", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#0f4c5c",
        stroke: "#ffffff",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(18);
      this.fxGfx = this.add.graphics().setDepth(32);
      this.darknessRect = this.add.rectangle(0, 0, 100, 100, PALETTE.darkness, 1).setOrigin(0).setDepth(40).setAlpha(0);
      this.glowGfx = this.add.graphics().setDepth(45);
      this.computeLayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
      this.bindInput();
      this.spawnVirus(4, 24);
      this.updateLabels();
      if (this.hooks) {
        this.hooks.onReady();
        this.emitState();
      }
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
    }
    handleResize(gameSize) {
      if (!this.bgImage || !this.bgImage.scene) return;
      this.computeLayout(gameSize.width, gameSize.height);
    }
    computeLayout(w, h) {
      const isPortrait = w < h * 0.92;
      const topSafe = Math.max(54, Math.min(76, h * 0.11));
      const playH = Math.max(220, h - topSafe - 12);
      const playTop = topSafe;
      let petriX, petriY, petriR;
      let soapTrayX, soapTrayY, soapTrayW, soapTrayH;
      let beakerX, beakerY, beakerR;
      let scopeX, scopeY, scopeR;
      let saltX, saltY, sugarX, sugarY, jarR;
      let rinseX, rinseY, rinseW, rinseH;
      if (!isPortrait) {
        const leftCenterX = w * 0.27;
        const rightCenterX = w * 0.72;
        petriR = Math.min(w * 0.165, playH * 0.32, 168);
        petriX = leftCenterX;
        petriY = playTop + playH * 0.43;
        soapTrayW = Math.min(w * 0.34, Math.max(200, petriR * 2.1));
        soapTrayH = Math.max(54, Math.min(76, playH * 0.145));
        soapTrayX = leftCenterX;
        soapTrayY = Math.min(h - soapTrayH * 0.5 - 14, petriY + petriR + soapTrayH * 0.72);
        beakerR = Math.min(w * 0.145, playH * 0.29, 148);
        beakerX = rightCenterX - beakerR * 0.22;
        beakerY = playTop + playH * 0.42;
        scopeR = Math.min(beakerR * 0.62, w * 0.088, 86);
        scopeX = Math.min(w - scopeR - 18, beakerX + beakerR + scopeR * 0.66);
        scopeY = beakerY - beakerR * 0.18;
        jarR = Math.max(30, Math.min(48, playH * 0.095, w * 0.048));
        const jarRowY = Math.min(h - jarR - 18, beakerY + beakerR + jarR * 1.15);
        saltX = rightCenterX - jarR * 2.3;
        saltY = jarRowY;
        sugarX = rightCenterX + jarR * 0.1;
        sugarY = jarRowY;
        rinseW = Math.max(76, jarR * 1.85);
        rinseH = Math.max(44, jarR * 1.1);
        rinseX = Math.min(w - rinseW * 0.5 - 14, sugarX + jarR + rinseW * 0.68);
        rinseY = jarRowY;
      } else {
        petriR = Math.min(w * 0.3, playH * 0.165, 130);
        petriX = w * 0.5;
        petriY = playTop + playH * 0.21;
        soapTrayW = Math.min(w * 0.84, 300);
        soapTrayH = 54;
        soapTrayX = w * 0.5;
        soapTrayY = petriY + petriR + 38;
        beakerR = Math.min(w * 0.24, playH * 0.145, 110);
        beakerX = w * 0.36;
        beakerY = playTop + playH * 0.68;
        scopeR = Math.min(beakerR * 0.62, 62);
        scopeX = Math.min(w - scopeR - 14, beakerX + beakerR + scopeR * 0.68);
        scopeY = beakerY;
        jarR = Math.max(28, Math.min(38, w * 0.095));
        const jarRowY = Math.min(h - jarR - 16, beakerY + beakerR + jarR * 1.18);
        saltX = w * 0.24;
        saltY = jarRowY;
        sugarX = w * 0.52;
        sugarY = jarRowY;
        rinseW = 78;
        rinseH = 44;
        rinseX = w * 0.8;
        rinseY = jarRowY;
      }
      this.layout = {
        w,
        h,
        isPortrait,
        petriX,
        petriY,
        petriR,
        soapTrayX,
        soapTrayY,
        soapTrayW,
        soapTrayH,
        beakerX,
        beakerY,
        beakerR,
        scopeX,
        scopeY,
        scopeR,
        saltX,
        saltY,
        sugarX,
        sugarY,
        jarR,
        rinseX,
        rinseY,
        rinseW,
        rinseH
      };
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.petriSprite.setPosition(petriX, petriY).setScale(petriR * 2.18 / 512);
      this.beakerSprite.setPosition(beakerX, beakerY).setScale(beakerR * 2.2 / 512);
      this.saltJarSprite.setPosition(saltX, saltY).setScale(jarR * 2.15 / 256);
      this.sugarJarSprite.setPosition(sugarX, sugarY).setScale(jarR * 2.15 / 256);
      const soapScale = Math.min(0.42, soapTrayW * 0.27 / 256);
      for (let i = 0; i < this.soapTraySprites.length; i++) {
        const offset = (i - 1) * (soapTrayW * 0.29);
        this.soapTraySprites[i].setPosition(soapTrayX + offset, soapTrayY + 3).setScale(soapScale).setAngle(-12 + i * 12);
      }
      const cellScale = scopeR * 0.72 / 512;
      const cellOffsets = [
        { dx: -scopeR * 0.36, dy: scopeR * 0.14 },
        { dx: scopeR * 0.36, dy: scopeR * 0.14 },
        { dx: 0, dy: -scopeR * 0.32 }
      ];
      for (let i = 0; i < this.cellSprites.length; i++) {
        this.cellSprites[i].setPosition(scopeX + cellOffsets[i].dx, scopeY + cellOffsets[i].dy).setScale(cellScale);
      }
      const fontScale = w < 760 ? 0.84 : 1;
      this.petriHeaderText.setPosition(petriX, petriY - petriR - 26).setScale(fontScale);
      this.soapTrayLabel.setPosition(soapTrayX, soapTrayY + soapTrayH * 0.5 + 12).setScale(fontScale);
      this.beakerHeaderText.setPosition(beakerX, beakerY - beakerR - 26).setScale(fontScale);
      this.ratioText.setPosition(beakerX, beakerY + beakerR * 0.56).setScale(fontScale);
      this.saltLabel.setPosition(saltX, saltY + jarR + 13).setScale(fontScale);
      this.sugarLabel.setPosition(sugarX, sugarY + jarR + 13).setScale(fontScale);
      this.rinseLabel.setPosition(rinseX, rinseY).setScale(fontScale);
      this.scopeLabel.setPosition(scopeX, scopeY + scopeR + 13).setScale(fontScale);
      this.darknessRect.setPosition(0, 0).setDisplaySize(w, h);
      for (const v of this.viruses) {
        const dx = v.x - petriX;
        const dy = v.y - petriY;
        const maxD = Math.max(10, petriR * 0.68 - v.radius);
        const dist = Math.hypot(dx, dy);
        if (dist > maxD) {
          v.x = petriX + dx / (dist || 1) * maxD;
          v.y = petriY + dy / (dist || 1) * maxD;
        }
        v.radius = Math.min(petriR * 0.34, 48);
        v.sprite.setScale(v.radius * 2.25 / 256);
      }
      this.drawBenchChrome();
    }
    drawBenchChrome() {
      const g = this.benchGfx;
      const L = this.layout;
      g.clear();
      g.fillStyle(16777215, 0.45);
      g.lineStyle(2.5, 6469554, 0.7);
      g.fillRoundedRect(
        L.soapTrayX - L.soapTrayW * 0.5,
        L.soapTrayY - L.soapTrayH * 0.5,
        L.soapTrayW,
        L.soapTrayH,
        16
      );
      g.strokeRoundedRect(
        L.soapTrayX - L.soapTrayW * 0.5,
        L.soapTrayY - L.soapTrayH * 0.5,
        L.soapTrayW,
        L.soapTrayH,
        16
      );
      g.fillStyle(1481909, 0.94);
      g.lineStyle(3, 1002588, 1);
      g.fillRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);
      g.strokeRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        labAudio.unlockAndStartBgm();
        const { x, y } = pointer;
        const L = this.layout;
        if (Math.abs(x - L.rinseX) <= L.rinseW * 0.55 && Math.abs(y - L.rinseY) <= L.rinseH * 0.65) {
          this.rinseBeaker();
          return;
        }
        if (Math.abs(x - L.soapTrayX) <= L.soapTrayW * 0.54 && Math.abs(y - L.soapTrayY) <= L.soapTrayH * 0.65) {
          this.startDrag("soap", x, y);
          return;
        }
        if (import_phaser.default.Math.Distance.Between(x, y, L.saltX, L.saltY) <= L.jarR * 1.25) {
          this.startDrag("salt", x, y);
          return;
        }
        if (import_phaser.default.Math.Distance.Between(x, y, L.sugarX, L.sugarY) <= L.jarR * 1.25) {
          this.startDrag("sugar", x, y);
          return;
        }
        for (const v of this.viruses) {
          if (!v.ripping && import_phaser.default.Math.Distance.Between(x, y, v.x, v.y) <= v.radius * 1.35) {
            this.attachSoapToVirus(v);
            return;
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.dragKind === "none") return;
        this.dragX = pointer.x;
        this.dragY = pointer.y;
        if (this.dragSprite) {
          this.dragSprite.setPosition(this.dragX, this.dragY);
        }
        if (this.dragKind === "soap") {
          this.updateSoapHoverTarget(this.dragX, this.dragY);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.dragKind === "none") return;
        const moved = import_phaser.default.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
        const kind = this.dragKind;
        this.endDrag();
        if (this.screen !== "playing") return;
        const L = this.layout;
        if (kind === "soap") {
          if (this.hoverVirusId !== null) {
            const target = this.viruses.find((v) => v.id === this.hoverVirusId && !v.ripping);
            if (target) {
              this.attachSoapToVirus(target, this.hoverSlotIndex);
              return;
            }
          }
          if (moved < 18) {
            this.attachSoapAuto();
          }
        } else if (kind === "salt") {
          const distBeaker = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, L.beakerX, L.beakerY);
          if (distBeaker <= L.beakerR * 1.35 || moved < 18) {
            this.addSalt();
          }
        } else if (kind === "sugar") {
          const distBeaker = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, L.beakerX, L.beakerY);
          if (distBeaker <= L.beakerR * 1.35 || moved < 18) {
            this.addSugar();
          }
        }
      });
      this.input.keyboard?.on("keydown-ONE", () => {
        if (this.screen === "playing") this.addSalt();
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        if (this.screen === "playing") this.addSugar();
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen === "playing") this.rinseBeaker();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing") this.attachSoapAuto();
      });
      this.input.keyboard?.on("keydown-P", () => this.togglePause());
      this.input.keyboard?.on("keydown-ESC", () => this.togglePause());
      this.input.keyboard?.on("keydown-M", () => this.toggleMute());
    }
    startDrag(kind, x, y) {
      this.dragKind = kind;
      this.dragStartX = x;
      this.dragStartY = y;
      this.dragX = x;
      this.dragY = y;
      this.hoverVirusId = null;
      this.hoverSlotIndex = -1;
      labAudio.playSfx("sfx_click", { volume: 0.45 });
      if (kind === "soap") {
        this.dragSprite = this.add.image(x, y, "soap_molecule").setScale(0.36).setDepth(48);
      } else if (kind === "salt") {
        this.dragSprite = this.add.image(x, y, "salt_jar").setScale(0.24).setDepth(48);
      } else {
        this.dragSprite = this.add.image(x, y, "sugar_jar").setScale(0.24).setDepth(48);
      }
    }
    endDrag() {
      this.dragKind = "none";
      if (this.dragSprite) {
        this.dragSprite.destroy();
        this.dragSprite = null;
      }
    }
    updateSoapHoverTarget(x, y) {
      let bestVirus = null;
      let bestDist = Infinity;
      for (const v of this.viruses) {
        if (v.ripping) continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, v.x, v.y);
        if (d < v.radius * 2.15 && d < bestDist) {
          bestDist = d;
          bestVirus = v;
        }
      }
      if (!bestVirus) {
        this.hoverVirusId = null;
        this.hoverSlotIndex = -1;
        if (this.dragSprite) this.dragSprite.setRotation(0);
        return;
      }
      this.hoverVirusId = bestVirus.id;
      let bestSlot = -1;
      let bestSlotDist = Infinity;
      for (let i = 0; i < bestVirus.slotCount; i++) {
        if (bestVirus.filledSlots[i]) continue;
        const a = bestVirus.angle + i / bestVirus.slotCount * Math.PI * 2;
        const sx = bestVirus.x + Math.cos(a) * (bestVirus.radius * 1.15);
        const sy = bestVirus.y + Math.sin(a) * (bestVirus.radius * 1.15);
        const d = import_phaser.default.Math.Distance.Between(x, y, sx, sy);
        if (d < bestSlotDist) {
          bestSlotDist = d;
          bestSlot = i;
        }
      }
      this.hoverSlotIndex = bestSlot;
      if (this.dragSprite) {
        const angleToVirus = Math.atan2(bestVirus.y - y, bestVirus.x - x);
        this.dragSprite.setRotation(angleToVirus);
      }
    }
    // ===== PUBLIC GAME CONTROLS =====
    startNewGame() {
      labAudio.unlockAndStartBgm();
      labAudio.playSfx("sfx_click");
      this.score = 0;
      this.lives = 3;
      this.roundIndex = 0;
      this.startRound(0);
    }
    startNextRound() {
      labAudio.playSfx("sfx_click");
      if (this.roundIndex + 1 < ROUNDS.length) {
        this.startRound(this.roundIndex + 1);
      } else {
        this.startNewGame();
      }
    }
    togglePause() {
      if (this.screen === "playing") {
        this.screen = "paused";
        this.emitState();
      } else if (this.screen === "paused") {
        this.screen = "playing";
        this.emitState();
      }
    }
    pauseGame() {
      if (this.screen === "playing") {
        this.screen = "paused";
        this.emitState();
      }
    }
    resumeGame() {
      if (this.screen === "paused") {
        this.screen = "playing";
        this.emitState();
      }
    }
    toggleMute() {
      labAudio.toggleMute();
      this.emitState();
    }
    get currentRound() {
      return ROUNDS[Math.min(this.roundIndex, ROUNDS.length - 1)];
    }
    get currentRecipe() {
      const recipes = this.currentRound.orsRecipes;
      return recipes[Math.min(this.orsCompleted, recipes.length - 1)];
    }
    startRound(index) {
      this.roundIndex = index;
      const cfg = this.currentRound;
      this.clearViruses();
      this.particles = [];
      this.beakerCrystals = [];
      this.screen = "playing";
      this.hydration = 100;
      this.timeLeft = cfg.timeLimit;
      this.roundElapsed = 0;
      this.virusesCleared = 0;
      this.virusesSpawned = 0;
      this.orsCompleted = 0;
      this.saltCount = 0;
      this.sugarCount = 0;
      this.osmoticState = "empty";
      this.orsCelebrateTimer = 0;
      this.warnCooldown = 0;
      this.triggeredPowerCuts.clear();
      this.powerCutActive = false;
      this.powerCutTimer = 0;
      this.powerFlickerTimer = 0;
      this.darknessAlpha = 0;
      this.darknessRect.setAlpha(0);
      const initialCount = Math.min(cfg.virusesTarget, cfg.round >= 4 ? 2 : 1);
      for (let i = 0; i < initialCount; i++) {
        this.spawnVirus(cfg.virusSlots, cfg.virusSpeed);
      }
      this.updateLabels();
      this.hooks?.onBanner(`CASE ${cfg.round}: ${cfg.title.toUpperCase()}`, "info", 2600);
      this.emitState();
    }
    clearViruses() {
      for (const v of this.viruses) {
        v.sprite.destroy();
        for (const s of v.attachedSoaps) s.sprite.destroy();
      }
      this.viruses = [];
    }
    spawnVirus(slotCount, speed) {
      const L = this.layout;
      const radius = Math.min(L.petriR * 0.33, 46);
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.max(8, L.petriR * 0.35);
      const x = L.petriX + Math.cos(angle) * dist;
      const y = L.petriY + Math.sin(angle) * dist;
      const moveAngle = Math.random() * Math.PI * 2;
      const sprite = this.add.image(x, y, "virus_lipid").setDepth(15);
      const targetScale = radius * 2.25 / 256;
      sprite.setScale(0.05);
      this.tweens.add({
        targets: sprite,
        scale: targetScale,
        duration: 320,
        ease: "Back.easeOut"
      });
      this.viruses.push({
        id: this.virusIdSeq++,
        x,
        y,
        vx: Math.cos(moveAngle) * speed,
        vy: Math.sin(moveAngle) * speed,
        radius,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.25),
        pulsePhase: Math.random() * Math.PI * 2,
        slotCount,
        filledSlots: Array(slotCount).fill(false),
        sprite,
        attachedSoaps: [],
        ripping: false,
        ripTimer: 0
      });
      this.virusesSpawned++;
    }
    // ===== SOAP-MICELLE MECHANIC =====
    attachSoapAuto() {
      if (this.screen !== "playing") return;
      const target = this.viruses.find((v) => !v.ripping);
      if (target) {
        this.attachSoapToVirus(target);
      }
    }
    attachSoapToVirus(virus, preferredSlot = -1) {
      if (virus.ripping) return;
      let slot = preferredSlot;
      if (slot < 0 || slot >= virus.slotCount || virus.filledSlots[slot]) {
        slot = virus.filledSlots.findIndex((f) => !f);
      }
      if (slot === -1) return;
      virus.filledSlots[slot] = true;
      const soapSprite = this.add.image(virus.x, virus.y, "soap_molecule").setDepth(17);
      const soapScale = virus.radius * 1.15 / 256;
      soapSprite.setScale(soapScale * 1.25);
      this.tweens.add({
        targets: soapSprite,
        scale: soapScale,
        duration: 160,
        ease: "Back.easeOut"
      });
      virus.attachedSoaps.push({ slotIndex: slot, sprite: soapSprite });
      labAudio.playSfx("sfx_snap", { rate: 0.95 + virus.attachedSoaps.length * 0.08 });
      this.score += 35;
      const a = virus.angle + slot / virus.slotCount * Math.PI * 2;
      const px = virus.x + Math.cos(a) * virus.radius;
      const py = virus.y + Math.sin(a) * virus.radius;
      this.spawnBurst(px, py, PALETTE.tealGlow, 8, 95);
      if (virus.filledSlots.every(Boolean)) {
        virus.ripping = true;
        virus.ripTimer = 0.3;
      }
      this.emitState();
    }
    completeVirusRip(virus) {
      labAudio.playSfx("sfx_pop");
      navigator.vibrate?.(18);
      this.spawnBurst(virus.x, virus.y, PALETTE.virusCoral, 18, 175);
      this.spawnBurst(virus.x, virus.y, PALETTE.tealGlow, 14, 140);
      this.spawnBurst(virus.x, virus.y, PALETTE.sugarGold, 10, 120);
      this.spawnFloatingText(virus.x, virus.y - 12, "MICELLE RIP! +250", "#0fb9a8");
      virus.sprite.destroy();
      for (const s of virus.attachedSoaps) s.sprite.destroy();
      this.viruses = this.viruses.filter((v) => v.id !== virus.id);
      this.virusesCleared++;
      this.score += 250;
      this.hydration = Math.min(100, this.hydration + 10);
      const cfg = this.currentRound;
      if (this.virusesSpawned < cfg.virusesTarget) {
        this.spawnVirus(cfg.virusSlots, cfg.virusSpeed);
      }
      this.updateLabels();
      this.checkRoundWin();
      this.emitState();
    }
    // ===== EXACT SALT-SUGAR ORS MECHANIC =====
    addSalt() {
      if (this.screen !== "playing") return;
      if (this.orsCompleted >= this.currentRound.orsRecipes.length) return;
      if (this.orsCelebrateTimer > 0) return;
      this.saltCount++;
      this.beakerCrystals.push({
        angle: Math.random() * Math.PI * 2,
        distFrac: 0.18 + Math.random() * 0.52,
        speed: 0.9 + Math.random() * 0.6,
        kind: "salt",
        size: 6 + Math.random() * 3
      });
      labAudio.playSfx("sfx_pour_salt", { jitter: 0.06 });
      this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.saltBlue, 10, 90);
      this.evaluateORS();
    }
    addSugar() {
      if (this.screen !== "playing") return;
      if (this.orsCompleted >= this.currentRound.orsRecipes.length) return;
      if (this.orsCelebrateTimer > 0) return;
      this.sugarCount++;
      this.beakerCrystals.push({
        angle: Math.random() * Math.PI * 2,
        distFrac: 0.18 + Math.random() * 0.52,
        speed: -0.8 - Math.random() * 0.6,
        kind: "sugar",
        size: 6 + Math.random() * 3
      });
      labAudio.playSfx("sfx_pour_sugar", { jitter: 0.06 });
      this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.sugarGold, 10, 90);
      this.evaluateORS();
    }
    rinseBeaker() {
      if (this.screen !== "playing") return;
      if (this.saltCount === 0 && this.sugarCount === 0) return;
      this.saltCount = 0;
      this.sugarCount = 0;
      this.beakerCrystals = [];
      this.osmoticState = "empty";
      labAudio.playSfx("sfx_flush");
      this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.waterClear, 14, 120);
      this.updateLabels();
      this.emitState();
    }
    evaluateORS() {
      const target = this.currentRecipe;
      const prev = this.osmoticState;
      if (this.saltCount === 0 && this.sugarCount === 0) {
        this.osmoticState = "empty";
      } else if (this.saltCount === target.salt && this.sugarCount === target.sugar) {
        this.osmoticState = "balanced";
        this.onOrsExactMatch();
      } else if (this.saltCount > target.salt || this.saltCount > this.sugarCount + 1) {
        this.osmoticState = "salty";
        if (prev !== "salty" || this.warnCooldown <= 0) {
          labAudio.playSfx("sfx_warn");
          this.warnCooldown = 2;
          this.hooks?.onBanner("TOO SALTY! CELLS SHRIVELING \u2014 BALANCE OR RINSE", "danger", 2400);
          this.spawnFloatingText(this.layout.beakerX, this.layout.beakerY - 24, "HYPERTONIC!", "#ff4b3e");
        }
      } else if (this.sugarCount > target.sugar || this.sugarCount > this.saltCount + 1) {
        this.osmoticState = "sugary";
        if (prev !== "sugary") {
          this.hooks?.onBanner("TOO MUCH SUGAR \u2014 ADD SALT OR RINSE", "info", 2e3);
        }
      } else {
        this.osmoticState = "building";
      }
      this.updateLabels();
      this.emitState();
    }
    onOrsExactMatch() {
      labAudio.playSfx("sfx_cheer");
      navigator.vibrate?.([15, 30, 20]);
      this.orsCelebrateTimer = 1.45;
      this.score += 350;
      this.hydration = Math.min(100, this.hydration + 24);
      this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.mintSuccess, 22, 165);
      this.spawnBurst(this.layout.scopeX, this.layout.scopeY, PALETTE.mintSuccess, 16, 110);
      this.spawnFloatingText(this.layout.scopeX, this.layout.scopeY - this.layout.scopeR * 0.7, "CELLS CHEER! +350", "#12b886");
      this.hooks?.onBanner("EXACT 1:1 ORS! CO-TRANSPORTERS UNLOCKED!", "success", 2200);
    }
    // ===== POWER CUTS =====
    triggerPowerCut(durationSec = 8) {
      if (this.powerCutActive) return;
      this.powerCutActive = true;
      this.powerCutTimer = durationSec;
      this.powerFlickerTimer = 0.55;
      labAudio.playSfx("sfx_powercut");
      this.hooks?.onBanner("POWER CUT! FOLLOW GLOWING CHEMICAL CUES", "powercut", 3e3);
      this.emitState();
    }
    restorePower() {
      this.powerCutActive = false;
      this.powerCutTimer = 0;
      labAudio.playSfx("sfx_poweron");
      this.hooks?.onBanner("LAB POWER RESTORED!", "info", 1800);
      this.emitState();
    }
    // ===== SIMULATION LOOP (DETERMINISTIC) =====
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.pollGamepad();
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedClock += dt;
      this.updateViruses(dt, this.screen === "playing");
      this.updateParticles(dt);
      this.updateCellsAnimation();
      if (this.screen === "playing") {
        this.roundElapsed += dt;
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.warnCooldown > 0) this.warnCooldown -= dt;
        if (this.orsCelebrateTimer > 0) {
          this.orsCelebrateTimer -= dt;
          if (this.orsCelebrateTimer <= 0) {
            this.orsCompleted++;
            this.saltCount = 0;
            this.sugarCount = 0;
            this.beakerCrystals = [];
            this.osmoticState = "empty";
            this.updateLabels();
            this.checkRoundWin();
            this.emitState();
          }
        }
        const activeViruses = this.viruses.filter((v) => !v.ripping).length;
        let drainRate = activeViruses * (1.25 + this.roundIndex * 0.25);
        if (this.osmoticState === "salty") {
          drainRate += 4.2;
        } else if (this.osmoticState === "sugary") {
          drainRate += 1;
        }
        this.hydration = Math.max(0, this.hydration - drainRate * dt);
        const cfg = this.currentRound;
        for (let i = 0; i < cfg.powerCuts.length; i++) {
          const pc = cfg.powerCuts[i];
          if (!this.triggeredPowerCuts.has(i) && this.roundElapsed >= pc.triggerAtElapsed) {
            this.triggeredPowerCuts.add(i);
            this.triggerPowerCut(pc.duration);
          }
        }
        if (this.powerCutActive) {
          this.powerCutTimer -= dt;
          if (this.powerFlickerTimer > 0) {
            this.powerFlickerTimer -= dt;
          }
          if (this.powerCutTimer <= 0) {
            this.restorePower();
          }
        }
        if (this.hydration <= 0 || this.timeLeft <= 0) {
          this.handleGameOver();
        }
        this.syncThrottle += dt;
        if (this.syncThrottle >= 0.12) {
          this.syncThrottle = 0;
          this.emitState();
        }
      }
      let targetDark = 0;
      if (this.powerCutActive) {
        if (this.powerFlickerTimer > 0) {
          targetDark = Math.sin(this.elapsedClock * 55) > 0 ? 0.85 : 0.22;
        } else {
          targetDark = 0.88;
        }
      }
      this.darknessAlpha = import_phaser.default.Math.Linear(this.darknessAlpha, targetDark, Math.min(1, dt * 8));
      this.darknessRect.setAlpha(this.darknessAlpha);
      this.renderBeakerLiquid(dt);
      this.renderScopeLens();
      this.renderParticles();
      this.renderBioluminescentLayer();
    }
    updateViruses(dt, allowRipCompletion) {
      const L = this.layout;
      const maxDist = Math.max(12, L.petriR * 0.72);
      for (const v of [...this.viruses]) {
        v.pulsePhase += dt * 3.2;
        if (v.ripping) {
          v.angle += dt * 11;
          v.ripTimer -= dt;
          const shrink = Math.max(0.2, v.ripTimer / 0.3);
          const baseScale = v.radius * 2.25 / 256;
          v.sprite.setScale(baseScale * (0.75 + 0.35 * Math.sin(v.ripTimer * 40)));
          v.sprite.setRotation(v.angle);
          this.positionAttachedSoaps(v, 0.85 + 0.25 * shrink);
          if (allowRipCompletion && v.ripTimer <= 0) {
            this.completeVirusRip(v);
          }
          continue;
        }
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        v.angle += v.spinSpeed * dt;
        const dx = v.x - L.petriX;
        const dy = v.y - L.petriY;
        const dist = Math.hypot(dx, dy);
        const limit = Math.max(8, maxDist - v.radius);
        if (dist > limit && dist > 1e-3) {
          const nx = dx / dist;
          const ny = dy / dist;
          v.x = L.petriX + nx * limit;
          v.y = L.petriY + ny * limit;
          const dot = v.vx * nx + v.vy * ny;
          if (dot > 0) {
            v.vx -= 2 * dot * nx;
            v.vy -= 2 * dot * ny;
          }
        }
        const pulse = 1 + Math.sin(v.pulsePhase) * 0.04;
        v.sprite.setPosition(v.x, v.y).setRotation(v.angle).setScale(v.radius * 2.25 / 256 * pulse);
        this.positionAttachedSoaps(v, 1);
      }
    }
    positionAttachedSoaps(v, radialMult) {
      const r = v.radius * 1.18 * radialMult;
      for (const s of v.attachedSoaps) {
        const a = v.angle + s.slotIndex / v.slotCount * Math.PI * 2;
        const sx = v.x + Math.cos(a) * r;
        const sy = v.y + Math.sin(a) * r;
        s.sprite.setPosition(sx, sy).setRotation(a + Math.PI);
      }
    }
    updateCellsAnimation() {
      const L = this.layout;
      const baseOffsets = [
        { dx: -L.scopeR * 0.36, dy: L.scopeR * 0.14 },
        { dx: L.scopeR * 0.36, dy: L.scopeR * 0.14 },
        { dx: 0, dy: -L.scopeR * 0.32 }
      ];
      const baseScale = L.scopeR * 0.72 / 512;
      for (let i = 0; i < this.cellSprites.length; i++) {
        const c = this.cellSprites[i];
        const off = baseOffsets[i];
        if (this.osmoticState === "balanced" || this.orsCelebrateTimer > 0) {
          c.setFrame(2);
          const jump = Math.abs(Math.sin(this.elapsedClock * 9 + i * 1.2)) * 8;
          c.setPosition(L.scopeX + off.dx, L.scopeY + off.dy - jump);
          c.setScale(baseScale * 1.12);
          c.setAngle(Math.sin(this.elapsedClock * 10 + i) * 9);
        } else if (this.osmoticState === "salty") {
          c.setFrame(1);
          const shake = Math.sin(this.elapsedClock * 26 + i * 2) * 2.5;
          c.setPosition(L.scopeX + off.dx + shake, L.scopeY + off.dy);
          c.setScale(baseScale * 0.86);
          c.setAngle(Math.sin(this.elapsedClock * 14 + i) * 6);
        } else {
          c.setFrame(0);
          const bob = Math.sin(this.elapsedClock * 2.5 + i * 1.6) * 2.5;
          c.setPosition(L.scopeX + off.dx, L.scopeY + off.dy + bob);
          c.setScale(this.osmoticState === "sugary" ? baseScale * 0.94 : baseScale);
          c.setAngle(0);
        }
      }
    }
    renderBeakerLiquid(dt) {
      const g = this.beakerLiquidGfx;
      const L = this.layout;
      g.clear();
      const innerR = L.beakerR * 0.78;
      let tintColor = PALETTE.waterClear;
      let tintAlpha = 0.22;
      if (this.osmoticState === "balanced" || this.orsCelebrateTimer > 0) {
        tintColor = PALETTE.mintSuccess;
        tintAlpha = 0.45 + Math.sin(this.elapsedClock * 8) * 0.08;
      } else if (this.osmoticState === "salty") {
        tintColor = PALETTE.warnRed;
        tintAlpha = 0.36 + Math.sin(this.elapsedClock * 10) * 0.1;
      } else if (this.osmoticState === "sugary") {
        tintColor = PALETTE.sugarGold;
        tintAlpha = 0.38;
      } else if (this.osmoticState === "building") {
        tintColor = this.saltCount >= this.sugarCount ? PALETTE.saltBlue : PALETTE.sugarGold;
        tintAlpha = 0.26;
      }
      g.fillStyle(tintColor, tintAlpha);
      g.fillCircle(L.beakerX, L.beakerY, innerR);
      for (const c of this.beakerCrystals) {
        c.angle += c.speed * dt;
        const cx = L.beakerX + Math.cos(c.angle) * innerR * c.distFrac;
        const cy = L.beakerY + Math.sin(c.angle) * innerR * c.distFrac;
        const col = c.kind === "salt" ? PALETTE.saltBlue : PALETTE.sugarGold;
        g.fillStyle(col, 0.92);
        g.lineStyle(1.5, 16777215, 0.85);
        if (c.kind === "salt") {
          g.fillRect(cx - c.size * 0.5, cy - c.size * 0.5, c.size, c.size);
          g.strokeRect(cx - c.size * 0.5, cy - c.size * 0.5, c.size, c.size);
        } else {
          g.fillCircle(cx, cy, c.size * 0.58);
          g.strokeCircle(cx, cy, c.size * 0.58);
        }
      }
      const target = this.currentRecipe;
      const orsDone = this.orsCompleted >= this.currentRound.orsRecipes.length;
      if (!orsDone) {
        const dotR = Math.max(5, L.beakerR * 0.055);
        const spacing = dotR * 2.7;
        const saltRowY = L.beakerY - L.beakerR * 0.24;
        const saltStartX = L.beakerX - (target.salt - 1) * spacing * 0.5;
        for (let i = 0; i < target.salt; i++) {
          const filled = i < this.saltCount;
          g.fillStyle(filled ? PALETTE.saltBlue : 16777215, filled ? 0.95 : 0.55);
          g.lineStyle(2, 996674, 0.85);
          g.fillCircle(saltStartX + i * spacing, saltRowY, dotR);
          g.strokeCircle(saltStartX + i * spacing, saltRowY, dotR);
        }
        const sugarRowY = L.beakerY + L.beakerR * 0.14;
        const sugarStartX = L.beakerX - (target.sugar - 1) * spacing * 0.5;
        for (let i = 0; i < target.sugar; i++) {
          const filled = i < this.sugarCount;
          g.fillStyle(filled ? PALETTE.sugarGold : 16777215, filled ? 0.95 : 0.55);
          g.lineStyle(2, 996674, 0.85);
          g.fillCircle(sugarStartX + i * spacing, sugarRowY, dotR);
          g.strokeCircle(sugarStartX + i * spacing, sugarRowY, dotR);
        }
      }
    }
    renderScopeLens() {
      const g = this.scopeGfx;
      const L = this.layout;
      g.clear();
      let bgCol = 14679287;
      let rimCol = 1407628;
      if (this.osmoticState === "balanced" || this.orsCelebrateTimer > 0) {
        bgCol = 12189674;
        rimCol = 1096065;
      } else if (this.osmoticState === "salty") {
        bgCol = 16769244;
        rimCol = 15023678;
      }
      g.fillStyle(bgCol, 0.94);
      g.fillCircle(L.scopeX, L.scopeY, L.scopeR);
      g.lineStyle(4, rimCol, 1);
      g.strokeCircle(L.scopeX, L.scopeY, L.scopeR);
      if (this.osmoticState === "balanced" || this.orsCelebrateTimer > 0) {
        g.lineStyle(2.5, 1758916, 0.85);
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + this.elapsedClock * 2.2;
          const r1 = L.scopeR * 0.92;
          const r2 = L.scopeR * 0.52;
          g.beginPath();
          g.moveTo(L.scopeX + Math.cos(a) * r1, L.scopeY + Math.sin(a) * r1);
          g.lineTo(L.scopeX + Math.cos(a) * r2, L.scopeY + Math.sin(a) * r2);
          g.strokePath();
        }
      }
    }
    renderBioluminescentLayer() {
      const g = this.glowGfx;
      const L = this.layout;
      g.clear();
      const darkBoost = this.darknessAlpha;
      for (const v of this.viruses) {
        if (v.ripping) continue;
        if (darkBoost > 0.08) {
          g.lineStyle(4, PALETTE.virusCoral, darkBoost * 0.95);
          g.strokeCircle(v.x, v.y, v.radius * 0.98);
          g.fillStyle(PALETTE.virusCoral, darkBoost * 0.24);
          g.fillCircle(v.x, v.y, v.radius * 0.85);
        }
        const isHovered = this.dragKind === "soap" && this.hoverVirusId === v.id;
        for (let i = 0; i < v.slotCount; i++) {
          const a = v.angle + i / v.slotCount * Math.PI * 2;
          const sx = v.x + Math.cos(a) * (v.radius * 1.18);
          const sy = v.y + Math.sin(a) * (v.radius * 1.18);
          if (v.filledSlots[i]) {
            if (darkBoost > 0.08) {
              g.fillStyle(PALETTE.tealGlow, darkBoost * 0.95);
              g.fillCircle(sx, sy, 8);
              g.lineStyle(3, PALETTE.sugarGold, darkBoost * 0.9);
              g.beginPath();
              g.moveTo(sx, sy);
              g.lineTo(v.x + Math.cos(a) * (v.radius * 0.72), v.y + Math.sin(a) * (v.radius * 0.72));
              g.strokePath();
            }
          } else {
            const isTargetSlot = isHovered && this.hoverSlotIndex === i;
            const pulse = 1 + Math.sin(this.elapsedClock * 6 + i) * 0.18;
            const slotR = (isTargetSlot ? 10 : 6.5) * pulse;
            const alpha = isTargetSlot ? 0.98 : Math.max(0.55, darkBoost * 0.95);
            g.lineStyle(2.5, isTargetSlot ? PALETTE.tealGlow : 16739996, alpha);
            g.strokeCircle(sx, sy, slotR);
            if (isTargetSlot || darkBoost > 0.2) {
              g.fillStyle(isTargetSlot ? PALETTE.tealGlow : 16752320, alpha * 0.45);
              g.fillCircle(sx, sy, slotR * 0.65);
            }
          }
        }
      }
      if (this.dragKind === "soap" && this.hoverVirusId !== null) {
        const target = this.viruses.find((v) => v.id === this.hoverVirusId);
        if (target) {
          g.lineStyle(3, PALETTE.tealGlow, 0.85);
          g.beginPath();
          g.moveTo(this.dragX, this.dragY);
          g.lineTo(target.x, target.y);
          g.strokePath();
        }
      } else if (this.dragKind === "salt" || this.dragKind === "sugar") {
        const col = this.dragKind === "salt" ? PALETTE.saltBlue : PALETTE.sugarGold;
        g.lineStyle(3, col, 0.75);
        g.strokeCircle(L.beakerX, L.beakerY, L.beakerR * 0.95);
      }
      if (darkBoost > 0.08) {
        g.lineStyle(3, PALETTE.virusCoral, darkBoost * 0.55);
        g.strokeCircle(L.petriX, L.petriY, L.petriR * 0.98);
        g.lineStyle(3.5, PALETTE.tealGlow, darkBoost * 0.92);
        g.strokeRoundedRect(
          L.soapTrayX - L.soapTrayW * 0.5,
          L.soapTrayY - L.soapTrayH * 0.5,
          L.soapTrayW,
          L.soapTrayH,
          16
        );
        for (const s of this.soapTraySprites) {
          g.fillStyle(PALETTE.tealGlow, darkBoost * 0.75);
          g.fillCircle(s.x - 14, s.y, 9);
          g.lineStyle(3, PALETTE.sugarGold, darkBoost * 0.75);
          g.beginPath();
          g.moveTo(s.x - 5, s.y);
          g.lineTo(s.x + 18, s.y);
          g.strokePath();
        }
        g.lineStyle(4, PALETTE.saltBlue, darkBoost * 0.96);
        g.strokeCircle(L.saltX, L.saltY, L.jarR * 1.05);
        g.fillStyle(PALETTE.saltBlue, darkBoost * 0.35);
        g.fillCircle(L.saltX, L.saltY, L.jarR * 0.85);
        g.lineStyle(4, PALETTE.sugarGold, darkBoost * 0.96);
        g.strokeCircle(L.sugarX, L.sugarY, L.jarR * 1.05);
        g.fillStyle(PALETTE.sugarGold, darkBoost * 0.35);
        g.fillCircle(L.sugarX, L.sugarY, L.jarR * 0.85);
        g.lineStyle(2.5, PALETTE.waterClear, darkBoost * 0.8);
        g.strokeRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);
        let beakerGlowCol = PALETTE.waterClear;
        if (this.osmoticState === "balanced" || this.orsCelebrateTimer > 0) beakerGlowCol = PALETTE.mintSuccess;
        else if (this.osmoticState === "salty") beakerGlowCol = PALETTE.warnRed;
        else if (this.osmoticState === "sugary") beakerGlowCol = PALETTE.sugarGold;
        g.lineStyle(4, beakerGlowCol, darkBoost * 0.92);
        g.strokeCircle(L.beakerX, L.beakerY, L.beakerR * 0.95);
        g.fillStyle(beakerGlowCol, darkBoost * 0.2);
        g.fillCircle(L.beakerX, L.beakerY, L.beakerR * 0.78);
        const target = this.currentRecipe;
        const orsDone = this.orsCompleted >= this.currentRound.orsRecipes.length;
        if (!orsDone) {
          const dotR = Math.max(6, L.beakerR * 0.06);
          const spacing = dotR * 2.8;
          const saltRowY = L.beakerY - L.beakerR * 0.24;
          const saltStartX = L.beakerX - (target.salt - 1) * spacing * 0.5;
          for (let i = 0; i < target.salt; i++) {
            const filled = i < this.saltCount;
            g.lineStyle(2.5, PALETTE.saltBlue, darkBoost * 0.95);
            if (filled) {
              g.fillStyle(PALETTE.saltBlue, darkBoost * 0.98);
              g.fillCircle(saltStartX + i * spacing, saltRowY, dotR);
            }
            g.strokeCircle(saltStartX + i * spacing, saltRowY, dotR);
          }
          const sugarRowY = L.beakerY + L.beakerR * 0.14;
          const sugarStartX = L.beakerX - (target.sugar - 1) * spacing * 0.5;
          for (let i = 0; i < target.sugar; i++) {
            const filled = i < this.sugarCount;
            g.lineStyle(2.5, PALETTE.sugarGold, darkBoost * 0.95);
            if (filled) {
              g.fillStyle(PALETTE.sugarGold, darkBoost * 0.98);
              g.fillCircle(sugarStartX + i * spacing, sugarRowY, dotR);
            }
            g.strokeCircle(sugarStartX + i * spacing, sugarRowY, dotR);
          }
        }
        g.lineStyle(3.5, beakerGlowCol, darkBoost * 0.88);
        g.strokeCircle(L.scopeX, L.scopeY, L.scopeR);
      }
    }
    spawnBurst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = speed * (0.45 + Math.random() * 0.75);
        const maxLife = 0.35 + Math.random() * 0.35;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: 3 + Math.random() * 4.5,
          color,
          alpha: 1,
          life: maxLife,
          maxLife,
          glow: true
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = p.life / p.maxLife;
      }
    }
    renderParticles() {
      const g = this.fxGfx;
      g.clear();
      for (const p of this.particles) {
        g.fillStyle(p.color, p.alpha);
        g.fillCircle(p.x, p.y, p.radius * (0.5 + 0.5 * p.alpha));
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color,
        stroke: "#ffffff",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    updateLabels() {
      const cfg = this.currentRound;
      this.petriHeaderText.setText(`VIRAL DISH  \u2022  ${this.virusesCleared}/${cfg.virusesTarget} CAGED`);
      const orsTotal = cfg.orsRecipes.length;
      if (this.orsCompleted >= orsTotal) {
        this.beakerHeaderText.setText(`ORS BEAKER  \u2022  ${orsTotal}/${orsTotal} DONE!`);
        this.ratioText.setText("HYDRATION LOCKED IN!");
      } else {
        const rec = this.currentRecipe;
        this.beakerHeaderText.setText(`ORS BEAKER  \u2022  BATCH ${this.orsCompleted + 1}/${orsTotal}`);
        this.ratioText.setText(`Na+ ${this.saltCount}/${rec.salt}   \u2022   GLU ${this.sugarCount}/${rec.sugar}`);
      }
    }
    checkRoundWin() {
      const cfg = this.currentRound;
      if (this.virusesCleared >= cfg.virusesTarget && this.orsCompleted >= cfg.orsRecipes.length) {
        const timeBonus = Math.ceil(this.timeLeft) * 10;
        this.score += timeBonus;
        this.powerCutActive = false;
        this.darknessAlpha = 0;
        this.darknessRect.setAlpha(0);
        if (this.score > this.highScore) {
          this.highScore = this.score;
          void saveState(SAVE_KEY, { highScore: this.highScore });
        }
        labAudio.playSfx("sfx_cheer");
        if (this.roundIndex + 1 >= ROUNDS.length) {
          this.screen = "victory";
        } else {
          this.screen = "roundclear";
        }
        this.emitState();
      }
    }
    handleGameOver() {
      this.screen = "gameover";
      this.powerCutActive = false;
      this.darknessAlpha = 0;
      this.darknessRect.setAlpha(0);
      labAudio.playSfx("sfx_warn");
      if (this.score > this.highScore) {
        this.highScore = this.score;
        void saveState(SAVE_KEY, { highScore: this.highScore });
      }
      this.emitState();
    }
    pollGamepad() {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const a = !!pad.buttons[0]?.pressed;
      const x = !!pad.buttons[2]?.pressed;
      const y = !!pad.buttons[3]?.pressed;
      const b = !!pad.buttons[1]?.pressed;
      if (a && !this.gamepadPrevA) this.attachSoapAuto();
      if (x && !this.gamepadPrevX) this.addSalt();
      if (y && !this.gamepadPrevY) this.addSugar();
      if (b && !this.gamepadPrevB) this.rinseBeaker();
      this.gamepadPrevA = a;
      this.gamepadPrevX = x;
      this.gamepadPrevY = y;
      this.gamepadPrevB = b;
    }
    getSnapshot() {
      const cfg = this.currentRound;
      const rec = this.currentRecipe;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        round: cfg.round,
        totalRounds: ROUNDS.length,
        hydration: this.hydration,
        timeLeft: this.timeLeft,
        virusesCleared: this.virusesCleared,
        virusesTarget: cfg.virusesTarget,
        orsCompleted: this.orsCompleted,
        orsTarget: cfg.orsRecipes.length,
        saltCount: this.saltCount,
        sugarCount: this.sugarCount,
        targetSalt: rec.salt,
        targetSugar: rec.sugar,
        osmoticState: this.osmoticState,
        powerCutActive: this.powerCutActive,
        muted: labAudio.isMuted(),
        player: {
          x: Math.round(this.layout?.petriX ?? 0),
          y: Math.round(this.layout?.petriY ?? 0)
        }
      };
    }
    emitState() {
      this.hooks?.onStateChange(this.getSnapshot(), this.currentRound.title);
    }
  };

  // src/ui/HudOverlay.ts
  var HudOverlay = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.hudTop = document.getElementById("hud-top");
      this.roundEl = document.getElementById("hud-round");
      this.hydrationPctEl = document.getElementById("hud-hydration-pct");
      this.hydrationBarEl = document.getElementById("hud-hydration-bar");
      this.timerEl = document.getElementById("hud-timer");
      this.scoreEl = document.getElementById("hud-score");
      this.btnMute = document.getElementById("btn-mute");
      this.btnPause = document.getElementById("btn-pause");
      this.statusBanner = document.getElementById("status-banner");
      this.titleOverlay = document.getElementById("overlay-title");
      this.btnStart = document.getElementById("btn-start");
      this.titleControlsHint = document.getElementById("title-controls-hint");
      this.modalOverlay = document.getElementById("overlay-modal");
      this.modalTag = document.getElementById("modal-tag");
      this.modalTitle = document.getElementById("modal-title");
      this.modalDesc = document.getElementById("modal-desc");
      this.modalStats = document.getElementById("modal-stats");
      this.btnModalPrimary = document.getElementById("btn-modal-primary");
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.titleControlsHint.textContent = "Drag & drop or tap jars and soap molecules to mix and cure!";
      }
      this.btnStart.addEventListener("click", () => {
        if (!this.btnStart.disabled) {
          this.callbacks.onStart();
        }
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onToggleMute();
      });
      this.btnPause.addEventListener("click", () => {
        this.callbacks.onTogglePause();
      });
      this.btnModalPrimary.addEventListener("click", () => {
        if (this.modalAction) {
          this.modalAction();
        }
      });
    }
    callbacks;
    hudTop;
    roundEl;
    hydrationPctEl;
    hydrationBarEl;
    timerEl;
    scoreEl;
    btnMute;
    btnPause;
    statusBanner;
    titleOverlay;
    btnStart;
    titleControlsHint;
    modalOverlay;
    modalTag;
    modalTitle;
    modalDesc;
    modalStats;
    btnModalPrimary;
    bannerTimer = null;
    lastScreen = "";
    modalAction = null;
    markReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Rescue Lab";
    }
    showBanner(message, variant = "info", durationMs = 2600) {
      this.statusBanner.textContent = message;
      this.statusBanner.className = `show ${variant}`;
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.statusBanner.classList.remove("show");
        this.bannerTimer = null;
      }, durationMs);
    }
    sync(state, roundTitle) {
      const isPlayingOrPaused = state.screen === "playing" || state.screen === "paused";
      this.hudTop.classList.toggle("visible", state.screen !== "title");
      this.roundEl.textContent = `${state.round}/${state.totalRounds}`;
      const hydPct = Math.max(0, Math.min(100, Math.round(state.hydration)));
      this.hydrationPctEl.textContent = `${hydPct}%`;
      this.hydrationBarEl.style.width = `${hydPct}%`;
      this.hydrationBarEl.classList.toggle("warn", hydPct <= 35 || state.osmoticState === "salty");
      this.timerEl.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
      this.scoreEl.textContent = `${state.score}`;
      this.btnMute.textContent = state.muted ? "MUTE" : "SFX";
      this.btnPause.textContent = state.screen === "paused" ? "PLAY" : "II";
      if (state.screen === this.lastScreen && isPlayingOrPaused) {
        return;
      }
      this.lastScreen = state.screen;
      this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
      if (state.screen === "paused") {
        this.openModal(
          "Lab Paused",
          `Case ${state.round}: ${roundTitle ?? ""}`,
          "Take a breather! Your reagents and petri dish are safely held in stasis.",
          [
            { label: "Score", value: `${state.score}` },
            { label: "Hydration", value: `${hydPct}%` },
            { label: "Time Left", value: `${Math.ceil(state.timeLeft)}s` }
          ],
          "Resume Lab",
          () => this.callbacks.onTogglePause()
        );
      } else if (state.screen === "roundclear") {
        this.openModal(
          "Patient Stabilized!",
          `Case ${state.round} Cleared`,
          "Soap micelles tore open every viral lipid coat and your exact 1:1 ORS mix unlocked rapid cellular hydration!",
          [
            { label: "Score", value: `${state.score}` },
            { label: "Hydration", value: `${hydPct}%` },
            { label: "Time Bonus", value: `+${Math.ceil(state.timeLeft) * 10}` }
          ],
          `Start Case ${state.round + 1}`,
          () => this.callbacks.onNextRound()
        );
      } else if (state.screen === "gameover") {
        const reason = state.hydration <= 0 ? "Patient hydration dropped to critical levels. Watch out for hypertonic (too salty) mixes and lingering viruses!" : "Time ran out before all viruses were caged and ORS batches completed.";
        this.openModal(
          "Emergency Alert",
          "Patient Needs Retry",
          reason,
          [
            { label: "Reached", value: `Case ${state.round}` },
            { label: "Score", value: `${state.score}` },
            { label: "Best", value: `${state.highScore}` }
          ],
          "Try Again",
          () => this.callbacks.onRestart()
        );
      } else if (state.screen === "victory") {
        this.openModal(
          "Global Health Hero!",
          "All 5 Cases Rescued!",
          "You mastered amphiphilic soap physics and exact sodium-glucose Oral Rehydration Therapy \u2014 even through sudden lab blackouts!",
          [
            { label: "Final Score", value: `${state.score}` },
            { label: "Best Score", value: `${state.highScore}` },
            { label: "Cases Saved", value: `${state.totalRounds}/${state.totalRounds}` }
          ],
          "Play Again",
          () => this.callbacks.onRestart()
        );
      } else {
        this.modalOverlay.classList.add("hidden");
        this.modalAction = null;
      }
    }
    openModal(tag, title, desc, stats, buttonLabel, action) {
      this.modalTag.textContent = tag;
      this.modalTitle.textContent = title;
      this.modalDesc.textContent = desc;
      this.modalStats.innerHTML = "";
      for (const s of stats) {
        const box = document.createElement("div");
        box.className = "stat-box";
        box.innerHTML = `<span class="hud-label">${s.label}</span><span class="hud-val">${s.value}</span>`;
        this.modalStats.appendChild(box);
      }
      this.btnModalPrimary.textContent = buttonLabel;
      this.modalAction = action;
      this.modalOverlay.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    void labAudio.preload();
    const labScene = new LabScene();
    const hud = new HudOverlay({
      onStart: () => labScene.startNewGame(),
      onNextRound: () => labScene.startNextRound(),
      onRestart: () => labScene.startNewGame(),
      onTogglePause: () => labScene.togglePause(),
      onToggleMute: () => labScene.toggleMute()
    });
    labScene.setHooks({
      onReady: () => hud.markReady(),
      onStateChange: (snap, roundTitle) => hud.sync(snap, roundTitle),
      onBanner: (msg, variant, durationMs) => hud.showBanner(msg, variant, durationMs)
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#d8f3ee",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        return labScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
      },
      startGame() {
        labScene.startNewGame();
      },
      nextRound() {
        labScene.startNextRound();
      },
      pause() {
        labScene.pauseGame();
      },
      resume() {
        labScene.resumeGame();
      },
      addSalt() {
        labScene.addSalt();
      },
      addSugar() {
        labScene.addSugar();
      },
      rinseBeaker() {
        labScene.rinseBeaker();
      },
      attachSoapAuto() {
        labScene.attachSoapAuto();
      },
      triggerPowerCut(durationSec) {
        labScene.triggerPowerCut(durationSec);
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThBSUtpUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9IdWRPdmVybGF5LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgSHVkT3ZlcmxheSB9IGZyb20gJy4vdWkvSHVkT3ZlcmxheSc7XG5pbXBvcnQgeyBsYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGJ1bmRsZWQgT0ZMIGZvbnRzIGJlZm9yZSBib290aW5nIFBoYXNlciBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIHZvaWQgbGFiQXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZE92ZXJsYXkoe1xuICAgIG9uU3RhcnQ6ICgpID0+IGxhYlNjZW5lLnN0YXJ0TmV3R2FtZSgpLFxuICAgIG9uTmV4dFJvdW5kOiAoKSA9PiBsYWJTY2VuZS5zdGFydE5leHRSb3VuZCgpLFxuICAgIG9uUmVzdGFydDogKCkgPT4gbGFiU2NlbmUuc3RhcnROZXdHYW1lKCksXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4gbGFiU2NlbmUudG9nZ2xlUGF1c2UoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGxhYlNjZW5lLnRvZ2dsZU11dGUoKSxcbiAgfSk7XG5cbiAgbGFiU2NlbmUuc2V0SG9va3Moe1xuICAgIG9uUmVhZHk6ICgpID0+IGh1ZC5tYXJrUmVhZHkoKSxcbiAgICBvblN0YXRlQ2hhbmdlOiAoc25hcCwgcm91bmRUaXRsZSkgPT4gaHVkLnN5bmMoc25hcCwgcm91bmRUaXRsZSksXG4gICAgb25CYW5uZXI6IChtc2csIHZhcmlhbnQsIGR1cmF0aW9uTXMpID0+IGh1ZC5zaG93QmFubmVyKG1zZywgdmFyaWFudCwgZHVyYXRpb25NcyksXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Q4ZjNlZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtsYWJTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBsYWJTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgbGFiU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgbGFiU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBuZXh0Um91bmQoKSB7XG4gICAgICBsYWJTY2VuZS5zdGFydE5leHRSb3VuZCgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBsYWJTY2VuZS5wYXVzZUdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGxhYlNjZW5lLnJlc3VtZUdhbWUoKTtcbiAgICB9LFxuICAgIGFkZFNhbHQoKSB7XG4gICAgICBsYWJTY2VuZS5hZGRTYWx0KCk7XG4gICAgfSxcbiAgICBhZGRTdWdhcigpIHtcbiAgICAgIGxhYlNjZW5lLmFkZFN1Z2FyKCk7XG4gICAgfSxcbiAgICByaW5zZUJlYWtlcigpIHtcbiAgICAgIGxhYlNjZW5lLnJpbnNlQmVha2VyKCk7XG4gICAgfSxcbiAgICBhdHRhY2hTb2FwQXV0bygpIHtcbiAgICAgIGxhYlNjZW5lLmF0dGFjaFNvYXBBdXRvKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUG93ZXJDdXQoZHVyYXRpb25TZWM/OiBudW1iZXIpIHtcbiAgICAgIGxhYlNjZW5lLnRyaWdnZXJQb3dlckN1dChkdXJhdGlvblNlYyk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFBBTEVUVEUsIFJPVU5EUywgU0FWRV9LRVkgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTbmFwc2hvdCwgT3Ntb3RpY1N0YXRlLCBSb3VuZENvbmZpZywgU2NyZWVuU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBBdHRhY2hlZFNvYXAge1xuICBzbG90SW5kZXg6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBWaXJ1c0VudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgc3BpblNwZWVkOiBudW1iZXI7XG4gIHB1bHNlUGhhc2U6IG51bWJlcjtcbiAgc2xvdENvdW50OiBudW1iZXI7XG4gIGZpbGxlZFNsb3RzOiBib29sZWFuW107XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBhdHRhY2hlZFNvYXBzOiBBdHRhY2hlZFNvYXBbXTtcbiAgcmlwcGluZzogYm9vbGVhbjtcbiAgcmlwVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBnbG93OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQmVha2VyQ3J5c3RhbCB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGRpc3RGcmFjOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGtpbmQ6ICdzYWx0JyB8ICdzdWdhcic7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgcGV0cmlYOiBudW1iZXI7XG4gIHBldHJpWTogbnVtYmVyO1xuICBwZXRyaVI6IG51bWJlcjtcbiAgc29hcFRyYXlYOiBudW1iZXI7XG4gIHNvYXBUcmF5WTogbnVtYmVyO1xuICBzb2FwVHJheVc6IG51bWJlcjtcbiAgc29hcFRyYXlIOiBudW1iZXI7XG4gIGJlYWtlclg6IG51bWJlcjtcbiAgYmVha2VyWTogbnVtYmVyO1xuICBiZWFrZXJSOiBudW1iZXI7XG4gIHNjb3BlWDogbnVtYmVyO1xuICBzY29wZVk6IG51bWJlcjtcbiAgc2NvcGVSOiBudW1iZXI7XG4gIHNhbHRYOiBudW1iZXI7XG4gIHNhbHRZOiBudW1iZXI7XG4gIHN1Z2FyWDogbnVtYmVyO1xuICBzdWdhclk6IG51bWJlcjtcbiAgamFyUjogbnVtYmVyO1xuICByaW5zZVg6IG51bWJlcjtcbiAgcmluc2VZOiBudW1iZXI7XG4gIHJpbnNlVzogbnVtYmVyO1xuICByaW5zZUg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMYWJTY2VuZUhvb2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZTogKHNuYXBzaG90OiBHYW1lU25hcHNob3QsIHJvdW5kVGl0bGU6IHN0cmluZykgPT4gdm9pZDtcbiAgb25CYW5uZXI6IChtc2c6IHN0cmluZywgdmFyaWFudDogJ2luZm8nIHwgJ2RhbmdlcicgfCAnc3VjY2VzcycgfCAncG93ZXJjdXQnLCBkdXJhdGlvbk1zPzogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGhvb2tzITogTGFiU2NlbmVIb29rcztcblxuICAvLyBMYXlvdXQgJiBjb3JlIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwZXRyaVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWFrZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2FsdEphclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdWdhckphclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzb2FwVHJheVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY2VsbFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGVbXSA9IFtdO1xuXG4gIC8vIEdyYXBoaWNzIGxheWVyc1xuICBwcml2YXRlIGJlbmNoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlYWtlckxpcXVpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY29wZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkYXJrbmVzc1JlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRGllZ2V0aWMgY2FudmFzIGxhYmVsc1xuICBwcml2YXRlIHBldHJpSGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNvYXBUcmF5TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiZWFrZXJIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmF0aW9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2FsdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VnYXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpbnNlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29wZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRHJhZ2dpbmcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnS2luZDogJ25vbmUnIHwgJ3NvYXAnIHwgJ3NhbHQnIHwgJ3N1Z2FyJyA9ICdub25lJztcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnWCA9IDA7XG4gIHByaXZhdGUgZHJhZ1kgPSAwO1xuICBwcml2YXRlIGRyYWdTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyVmlydXNJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJTbG90SW5kZXggPSAtMTtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcm91bmRJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIGh5ZHJhdGlvbiA9IDEwMDtcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IDc1O1xuICBwcml2YXRlIHJvdW5kRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgdmlydXNlc0NsZWFyZWQgPSAwO1xuICBwcml2YXRlIHZpcnVzZXNTcGF3bmVkID0gMDtcbiAgcHJpdmF0ZSB2aXJ1c0lkU2VxID0gMTtcbiAgcHJpdmF0ZSB2aXJ1c2VzOiBWaXJ1c0VudGl0eVtdID0gW107XG5cbiAgcHJpdmF0ZSBvcnNDb21wbGV0ZWQgPSAwO1xuICBwcml2YXRlIHNhbHRDb3VudCA9IDA7XG4gIHByaXZhdGUgc3VnYXJDb3VudCA9IDA7XG4gIHByaXZhdGUgb3Ntb3RpY1N0YXRlOiBPc21vdGljU3RhdGUgPSAnZW1wdHknO1xuICBwcml2YXRlIGJlYWtlckNyeXN0YWxzOiBCZWFrZXJDcnlzdGFsW10gPSBbXTtcbiAgcHJpdmF0ZSBvcnNDZWxlYnJhdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgd2FybkNvb2xkb3duID0gMDtcblxuICAvLyBQb3dlciBjdXQgc3RhdGVcbiAgcHJpdmF0ZSB0cmlnZ2VyZWRQb3dlckN1dHM6IFNldDxudW1iZXI+ID0gbmV3IFNldCgpO1xuICBwcml2YXRlIHBvd2VyQ3V0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcG93ZXJDdXRUaW1lciA9IDA7XG4gIHByaXZhdGUgcG93ZXJGbGlja2VyVGltZXIgPSAwO1xuICBwcml2YXRlIGRhcmtuZXNzQWxwaGEgPSAwO1xuXG4gIC8vIFZpc3VhbCBwYXJ0aWNsZXMgJiB0aW1lcnNcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWRDbG9jayA9IDA7XG4gIHByaXZhdGUgc3luY1Rocm90dGxlID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkEgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldlggPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldlkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIb29rcyhob29rczogTGFiU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2JlbmNoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwZXRyaV9kaXNoJywgJ2Fzc2V0cy9zcHJpdGVzL3BldHJpX2Rpc2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWFrZXJfdG9wJywgJ2Fzc2V0cy9zcHJpdGVzL2JlYWtlcl90b3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aXJ1c19saXBpZCcsICdhc3NldHMvc3ByaXRlcy92aXJ1c19saXBpZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvYXBfbW9sZWN1bGUnLCAnYXNzZXRzL3Nwcml0ZXMvc29hcF9tb2xlY3VsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhbHRfamFyJywgJ2Fzc2V0cy9zcHJpdGVzL3NhbHRfamFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VnYXJfamFyJywgJ2Fzc2V0cy9zcHJpdGVzL3N1Z2FyX2phci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NlbGxfc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL2NlbGxfc3RhdGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGNvbGxlY3Rpb25zIG9uIHNjZW5lIGNyZWF0ZS9yZXN0YXJ0XG4gICAgdGhpcy52aXJ1c2VzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmJlYWtlckNyeXN0YWxzID0gW107XG4gICAgdGhpcy5zb2FwVHJheVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmNlbGxTcHJpdGVzID0gW107XG4gICAgdGhpcy5kcmFnS2luZCA9ICdub25lJztcbiAgICB0aGlzLmRyYWdTcHJpdGUgPSBudWxsO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaHlkcmF0aW9uID0gMTAwO1xuICAgIHRoaXMucG93ZXJDdXRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyQ3V0VGltZXIgPSAwO1xuICAgIHRoaXMuZGFya25lc3NBbHBoYSA9IDA7XG5cbiAgICAvLyBMb2FkIHNhdmVkIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHlcbiAgICB2b2lkIGxvYWRTdGF0ZTx7IGhpZ2hTY29yZT86IG51bWJlciB9PihTQVZFX0tFWSwgeyBoaWdoU2NvcmU6IDAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuaGlnaFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBzYXZlZC5oaWdoU2NvcmUpO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCBsYWIgYmVuY2hcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JlbmNoJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBCZW5jaCBVSSBwbGF0ZSBncmFwaGljc1xuICAgIHRoaXMuYmVuY2hHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gU3RhdGlvbnM6IFBldHJpIGRpc2ggJiBCZWFrZXJcbiAgICB0aGlzLnBldHJpU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BldHJpX2Rpc2gnKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmJlYWtlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZWFrZXJfdG9wJykuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBCZWFrZXIgZHluYW1pYyBsaXF1aWQgKyBkaXNzb2x2ZWQgY3J5c3RhbHNcbiAgICB0aGlzLmJlYWtlckxpcXVpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gUmVhZ2VudCBqYXJzICYgc29hcCBkaXNwZW5zZXIgdHJheVxuICAgIHRoaXMuc2FsdEphclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzYWx0X2phcicpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnN1Z2FySmFyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1Z2FyX2phcicpLnNldERlcHRoKDEyKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NvYXBfbW9sZWN1bGUnKS5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLnNvYXBUcmF5U3ByaXRlcy5wdXNoKHMpO1xuICAgIH1cblxuICAgIC8vIE1pY3Jvc2NvcGljIGNlbGwgem9vbSBpbnNldCAoMyB0aW55IGV4cHJlc3NpdmUgY2VsbHMpXG4gICAgdGhpcy5zY29wZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdjZWxsX3N0YXRlcycsIDApLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMuY2VsbFNwcml0ZXMucHVzaChjZWxsKTtcbiAgICB9XG5cbiAgICAvLyBMYWJlbHNcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyMwZjM1NDInLFxuICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfTtcbiAgICBjb25zdCBzdWJTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzE0NGI1YycsXG4gICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9O1xuXG4gICAgdGhpcy5wZXRyaUhlYWRlclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdWSVJBTCBQRVRSSSBESVNIJywgbGFiZWxTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuc29hcFRyYXlMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NPQVAgTUlDRUxMRVMgKERSQUcgVE8gVklSVVMpJywgc3ViU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmJlYWtlckhlYWRlclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdPUlMgTUlYSU5HIEJFQUtFUicsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLnJhdGlvVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ05hKyAwLzIgIFx1MjAyMiAgR0xVIDAvMicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnIzBkM2Y1MCcsXG4gICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5zYWx0TGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQUxUIChOYSspJywgc3ViU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLnN1Z2FyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVUdBUiAoR0xVKScsIHN1YlN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5yaW5zZUxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUklOU0UnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzBkNGU1YycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuc2NvcGVMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NFTEwgWk9PTScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnIzBmNGM1YycsXG4gICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyBQYXJ0aWNsZSBGWCBsYXllciAobm9ybWFsIGxpZ2h0KVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcblxuICAgIC8vIFBvd2VyLWN1dCBkYXJrbmVzcyBvdmVybGF5IChmaWxsQWxwaGE9MSwgY29udHJvbGxlZCB2aWEgZGlzcGxheSBhbHBoYSlcbiAgICB0aGlzLmRhcmtuZXNzUmVjdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgUEFMRVRURS5kYXJrbmVzcywgMSkuc2V0T3JpZ2luKDApLnNldERlcHRoKDQwKS5zZXRBbHBoYSgwKTtcblxuICAgIC8vIEJpb2x1bWluZXNjZW50IGNoZW1pY2FsIGdsb3cgbGF5ZXIgKHJlbmRlcnMgQUJPVkUgZGFya25lc3MhKVxuICAgIHRoaXMuZ2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDUpO1xuXG4gICAgLy8gSW5pdGlhbCBsYXlvdXQgJiByZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCB0aGlzLmhhbmRsZVNodXRkb3duLCB0aGlzKTtcblxuICAgIC8vIFNldHVwIHBvaW50ZXIgJiBrZXlib2FyZCBpbnB1dFxuICAgIHRoaXMuYmluZElucHV0KCk7XG5cbiAgICAvLyBQb3B1bGF0ZSBhIGdlbnRsZSBsaXZlIHByZXZpZXcgdmlydXMgb24gdGhlIGJlbmNoIGJlaGluZCB0aGUgdGl0bGUgc2NyZWVuIVxuICAgIHRoaXMuc3Bhd25WaXJ1cyg0LCAyNCk7XG4gICAgdGhpcy51cGRhdGVMYWJlbHMoKTtcblxuICAgIGlmICh0aGlzLmhvb2tzKSB7XG4gICAgICB0aGlzLmhvb2tzLm9uUmVhZHkoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSB8fCAhdGhpcy5iZ0ltYWdlLnNjZW5lKSByZXR1cm47XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCBoICogMC45MjtcbiAgICBjb25zdCB0b3BTYWZlID0gTWF0aC5tYXgoNTQsIE1hdGgubWluKDc2LCBoICogMC4xMSkpO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMjIwLCBoIC0gdG9wU2FmZSAtIDEyKTtcbiAgICBjb25zdCBwbGF5VG9wID0gdG9wU2FmZTtcblxuICAgIGxldCBwZXRyaVg6IG51bWJlciwgcGV0cmlZOiBudW1iZXIsIHBldHJpUjogbnVtYmVyO1xuICAgIGxldCBzb2FwVHJheVg6IG51bWJlciwgc29hcFRyYXlZOiBudW1iZXIsIHNvYXBUcmF5VzogbnVtYmVyLCBzb2FwVHJheUg6IG51bWJlcjtcbiAgICBsZXQgYmVha2VyWDogbnVtYmVyLCBiZWFrZXJZOiBudW1iZXIsIGJlYWtlclI6IG51bWJlcjtcbiAgICBsZXQgc2NvcGVYOiBudW1iZXIsIHNjb3BlWTogbnVtYmVyLCBzY29wZVI6IG51bWJlcjtcbiAgICBsZXQgc2FsdFg6IG51bWJlciwgc2FsdFk6IG51bWJlciwgc3VnYXJYOiBudW1iZXIsIHN1Z2FyWTogbnVtYmVyLCBqYXJSOiBudW1iZXI7XG4gICAgbGV0IHJpbnNlWDogbnVtYmVyLCByaW5zZVk6IG51bWJlciwgcmluc2VXOiBudW1iZXIsIHJpbnNlSDogbnVtYmVyO1xuXG4gICAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBMYW5kc2NhcGUgZHVhbC1zdGF0aW9uIGJlbmNoXG4gICAgICBjb25zdCBsZWZ0Q2VudGVyWCA9IHcgKiAwLjI3O1xuICAgICAgY29uc3QgcmlnaHRDZW50ZXJYID0gdyAqIDAuNzI7XG4gICAgICBwZXRyaVIgPSBNYXRoLm1pbih3ICogMC4xNjUsIHBsYXlIICogMC4zMiwgMTY4KTtcbiAgICAgIHBldHJpWCA9IGxlZnRDZW50ZXJYO1xuICAgICAgcGV0cmlZID0gcGxheVRvcCArIHBsYXlIICogMC40MztcblxuICAgICAgc29hcFRyYXlXID0gTWF0aC5taW4odyAqIDAuMzQsIE1hdGgubWF4KDIwMCwgcGV0cmlSICogMi4xKSk7XG4gICAgICBzb2FwVHJheUggPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oNzYsIHBsYXlIICogMC4xNDUpKTtcbiAgICAgIHNvYXBUcmF5WCA9IGxlZnRDZW50ZXJYO1xuICAgICAgc29hcFRyYXlZID0gTWF0aC5taW4oaCAtIHNvYXBUcmF5SCAqIDAuNSAtIDE0LCBwZXRyaVkgKyBwZXRyaVIgKyBzb2FwVHJheUggKiAwLjcyKTtcblxuICAgICAgYmVha2VyUiA9IE1hdGgubWluKHcgKiAwLjE0NSwgcGxheUggKiAwLjI5LCAxNDgpO1xuICAgICAgYmVha2VyWCA9IHJpZ2h0Q2VudGVyWCAtIGJlYWtlclIgKiAwLjIyO1xuICAgICAgYmVha2VyWSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuNDI7XG5cbiAgICAgIHNjb3BlUiA9IE1hdGgubWluKGJlYWtlclIgKiAwLjYyLCB3ICogMC4wODgsIDg2KTtcbiAgICAgIHNjb3BlWCA9IE1hdGgubWluKHcgLSBzY29wZVIgLSAxOCwgYmVha2VyWCArIGJlYWtlclIgKyBzY29wZVIgKiAwLjY2KTtcbiAgICAgIHNjb3BlWSA9IGJlYWtlclkgLSBiZWFrZXJSICogMC4xODtcblxuICAgICAgamFyUiA9IE1hdGgubWF4KDMwLCBNYXRoLm1pbig0OCwgcGxheUggKiAwLjA5NSwgdyAqIDAuMDQ4KSk7XG4gICAgICBjb25zdCBqYXJSb3dZID0gTWF0aC5taW4oaCAtIGphclIgLSAxOCwgYmVha2VyWSArIGJlYWtlclIgKyBqYXJSICogMS4xNSk7XG4gICAgICBzYWx0WCA9IHJpZ2h0Q2VudGVyWCAtIGphclIgKiAyLjM7XG4gICAgICBzYWx0WSA9IGphclJvd1k7XG4gICAgICBzdWdhclggPSByaWdodENlbnRlclggKyBqYXJSICogMC4xO1xuICAgICAgc3VnYXJZID0gamFyUm93WTtcblxuICAgICAgcmluc2VXID0gTWF0aC5tYXgoNzYsIGphclIgKiAxLjg1KTtcbiAgICAgIHJpbnNlSCA9IE1hdGgubWF4KDQ0LCBqYXJSICogMS4xKTtcbiAgICAgIHJpbnNlWCA9IE1hdGgubWluKHcgLSByaW5zZVcgKiAwLjUgLSAxNCwgc3VnYXJYICsgamFyUiArIHJpbnNlVyAqIDAuNjgpO1xuICAgICAgcmluc2VZID0gamFyUm93WTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUG9ydHJhaXQgc3RhY2tlZCBiZW5jaFxuICAgICAgcGV0cmlSID0gTWF0aC5taW4odyAqIDAuMzAsIHBsYXlIICogMC4xNjUsIDEzMCk7XG4gICAgICBwZXRyaVggPSB3ICogMC41O1xuICAgICAgcGV0cmlZID0gcGxheVRvcCArIHBsYXlIICogMC4yMTtcblxuICAgICAgc29hcFRyYXlXID0gTWF0aC5taW4odyAqIDAuODQsIDMwMCk7XG4gICAgICBzb2FwVHJheUggPSA1NDtcbiAgICAgIHNvYXBUcmF5WCA9IHcgKiAwLjU7XG4gICAgICBzb2FwVHJheVkgPSBwZXRyaVkgKyBwZXRyaVIgKyAzODtcblxuICAgICAgYmVha2VyUiA9IE1hdGgubWluKHcgKiAwLjI0LCBwbGF5SCAqIDAuMTQ1LCAxMTApO1xuICAgICAgYmVha2VyWCA9IHcgKiAwLjM2O1xuICAgICAgYmVha2VyWSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuNjg7XG5cbiAgICAgIHNjb3BlUiA9IE1hdGgubWluKGJlYWtlclIgKiAwLjYyLCA2Mik7XG4gICAgICBzY29wZVggPSBNYXRoLm1pbih3IC0gc2NvcGVSIC0gMTQsIGJlYWtlclggKyBiZWFrZXJSICsgc2NvcGVSICogMC42OCk7XG4gICAgICBzY29wZVkgPSBiZWFrZXJZO1xuXG4gICAgICBqYXJSID0gTWF0aC5tYXgoMjgsIE1hdGgubWluKDM4LCB3ICogMC4wOTUpKTtcbiAgICAgIGNvbnN0IGphclJvd1kgPSBNYXRoLm1pbihoIC0gamFyUiAtIDE2LCBiZWFrZXJZICsgYmVha2VyUiArIGphclIgKiAxLjE4KTtcbiAgICAgIHNhbHRYID0gdyAqIDAuMjQ7XG4gICAgICBzYWx0WSA9IGphclJvd1k7XG4gICAgICBzdWdhclggPSB3ICogMC41MjtcbiAgICAgIHN1Z2FyWSA9IGphclJvd1k7XG4gICAgICByaW5zZVcgPSA3ODtcbiAgICAgIHJpbnNlSCA9IDQ0O1xuICAgICAgcmluc2VYID0gdyAqIDAuODA7XG4gICAgICByaW5zZVkgPSBqYXJSb3dZO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBpc1BvcnRyYWl0LFxuICAgICAgcGV0cmlYLFxuICAgICAgcGV0cmlZLFxuICAgICAgcGV0cmlSLFxuICAgICAgc29hcFRyYXlYLFxuICAgICAgc29hcFRyYXlZLFxuICAgICAgc29hcFRyYXlXLFxuICAgICAgc29hcFRyYXlILFxuICAgICAgYmVha2VyWCxcbiAgICAgIGJlYWtlclksXG4gICAgICBiZWFrZXJSLFxuICAgICAgc2NvcGVYLFxuICAgICAgc2NvcGVZLFxuICAgICAgc2NvcGVSLFxuICAgICAgc2FsdFgsXG4gICAgICBzYWx0WSxcbiAgICAgIHN1Z2FyWCxcbiAgICAgIHN1Z2FyWSxcbiAgICAgIGphclIsXG4gICAgICByaW5zZVgsXG4gICAgICByaW5zZVksXG4gICAgICByaW5zZVcsXG4gICAgICByaW5zZUgsXG4gICAgfTtcblxuICAgIC8vIEZpdCBiYWNrZ3JvdW5kIGNvdmVyXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gc3RhdGlvbnNcbiAgICB0aGlzLnBldHJpU3ByaXRlLnNldFBvc2l0aW9uKHBldHJpWCwgcGV0cmlZKS5zZXRTY2FsZSgocGV0cmlSICogMi4xOCkgLyA1MTIpO1xuICAgIHRoaXMuYmVha2VyU3ByaXRlLnNldFBvc2l0aW9uKGJlYWtlclgsIGJlYWtlclkpLnNldFNjYWxlKChiZWFrZXJSICogMi4yKSAvIDUxMik7XG5cbiAgICB0aGlzLnNhbHRKYXJTcHJpdGUuc2V0UG9zaXRpb24oc2FsdFgsIHNhbHRZKS5zZXRTY2FsZSgoamFyUiAqIDIuMTUpIC8gMjU2KTtcbiAgICB0aGlzLnN1Z2FySmFyU3ByaXRlLnNldFBvc2l0aW9uKHN1Z2FyWCwgc3VnYXJZKS5zZXRTY2FsZSgoamFyUiAqIDIuMTUpIC8gMjU2KTtcblxuICAgIC8vIFNvYXAgdHJheSBpY29uc1xuICAgIGNvbnN0IHNvYXBTY2FsZSA9IE1hdGgubWluKDAuNDIsIChzb2FwVHJheVcgKiAwLjI3KSAvIDI1Nik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvYXBUcmF5U3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKGkgLSAxKSAqIChzb2FwVHJheVcgKiAwLjI5KTtcbiAgICAgIHRoaXMuc29hcFRyYXlTcHJpdGVzW2ldXG4gICAgICAgIC5zZXRQb3NpdGlvbihzb2FwVHJheVggKyBvZmZzZXQsIHNvYXBUcmF5WSArIDMpXG4gICAgICAgIC5zZXRTY2FsZShzb2FwU2NhbGUpXG4gICAgICAgIC5zZXRBbmdsZSgtMTIgKyBpICogMTIpO1xuICAgIH1cblxuICAgIC8vIE1pY3Jvc2NvcGljIGNlbGxzIGluc2lkZSB6b29tIHNjb3BlXG4gICAgY29uc3QgY2VsbFNjYWxlID0gKHNjb3BlUiAqIDAuNzIpIC8gNTEyO1xuICAgIGNvbnN0IGNlbGxPZmZzZXRzID0gW1xuICAgICAgeyBkeDogLXNjb3BlUiAqIDAuMzYsIGR5OiBzY29wZVIgKiAwLjE0IH0sXG4gICAgICB7IGR4OiBzY29wZVIgKiAwLjM2LCBkeTogc2NvcGVSICogMC4xNCB9LFxuICAgICAgeyBkeDogMCwgZHk6IC1zY29wZVIgKiAwLjMyIH0sXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2VsbFNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuY2VsbFNwcml0ZXNbaV1cbiAgICAgICAgLnNldFBvc2l0aW9uKHNjb3BlWCArIGNlbGxPZmZzZXRzW2ldLmR4LCBzY29wZVkgKyBjZWxsT2Zmc2V0c1tpXS5keSlcbiAgICAgICAgLnNldFNjYWxlKGNlbGxTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gTGFiZWxzXG4gICAgY29uc3QgZm9udFNjYWxlID0gdyA8IDc2MCA/IDAuODQgOiAxLjA7XG4gICAgdGhpcy5wZXRyaUhlYWRlclRleHQuc2V0UG9zaXRpb24ocGV0cmlYLCBwZXRyaVkgLSBwZXRyaVIgLSAyNikuc2V0U2NhbGUoZm9udFNjYWxlKTtcbiAgICB0aGlzLnNvYXBUcmF5TGFiZWwuc2V0UG9zaXRpb24oc29hcFRyYXlYLCBzb2FwVHJheVkgKyBzb2FwVHJheUggKiAwLjUgKyAxMikuc2V0U2NhbGUoZm9udFNjYWxlKTtcbiAgICB0aGlzLmJlYWtlckhlYWRlclRleHQuc2V0UG9zaXRpb24oYmVha2VyWCwgYmVha2VyWSAtIGJlYWtlclIgLSAyNikuc2V0U2NhbGUoZm9udFNjYWxlKTtcbiAgICB0aGlzLnJhdGlvVGV4dC5zZXRQb3NpdGlvbihiZWFrZXJYLCBiZWFrZXJZICsgYmVha2VyUiAqIDAuNTYpLnNldFNjYWxlKGZvbnRTY2FsZSk7XG4gICAgdGhpcy5zYWx0TGFiZWwuc2V0UG9zaXRpb24oc2FsdFgsIHNhbHRZICsgamFyUiArIDEzKS5zZXRTY2FsZShmb250U2NhbGUpO1xuICAgIHRoaXMuc3VnYXJMYWJlbC5zZXRQb3NpdGlvbihzdWdhclgsIHN1Z2FyWSArIGphclIgKyAxMykuc2V0U2NhbGUoZm9udFNjYWxlKTtcbiAgICB0aGlzLnJpbnNlTGFiZWwuc2V0UG9zaXRpb24ocmluc2VYLCByaW5zZVkpLnNldFNjYWxlKGZvbnRTY2FsZSk7XG4gICAgdGhpcy5zY29wZUxhYmVsLnNldFBvc2l0aW9uKHNjb3BlWCwgc2NvcGVZICsgc2NvcGVSICsgMTMpLnNldFNjYWxlKGZvbnRTY2FsZSk7XG5cbiAgICAvLyBEYXJrbmVzcyByZWN0YW5nbGVcbiAgICB0aGlzLmRhcmtuZXNzUmVjdC5zZXRQb3NpdGlvbigwLCAwKS5zZXREaXNwbGF5U2l6ZSh3LCBoKTtcblxuICAgIC8vIEtlZXAgdmlydXNlcyBpbnNpZGUgbmV3IHBldHJpIGJvdW5kc1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZpcnVzZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0gdi54IC0gcGV0cmlYO1xuICAgICAgY29uc3QgZHkgPSB2LnkgLSBwZXRyaVk7XG4gICAgICBjb25zdCBtYXhEID0gTWF0aC5tYXgoMTAsIHBldHJpUiAqIDAuNjggLSB2LnJhZGl1cyk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiBtYXhEKSB7XG4gICAgICAgIHYueCA9IHBldHJpWCArIChkeCAvIChkaXN0IHx8IDEpKSAqIG1heEQ7XG4gICAgICAgIHYueSA9IHBldHJpWSArIChkeSAvIChkaXN0IHx8IDEpKSAqIG1heEQ7XG4gICAgICB9XG4gICAgICB2LnJhZGl1cyA9IE1hdGgubWluKHBldHJpUiAqIDAuMzQsIDQ4KTtcbiAgICAgIHYuc3ByaXRlLnNldFNjYWxlKCh2LnJhZGl1cyAqIDIuMjUpIC8gMjU2KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdCZW5jaENocm9tZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmVuY2hDaHJvbWUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmVuY2hHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNvZnQgbWF0IHVuZGVyIFZpcmFsIFN0YXRpb25cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC40NSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDYyYjdiMiwgMC43KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIEwuc29hcFRyYXlYIC0gTC5zb2FwVHJheVcgKiAwLjUsXG4gICAgICBMLnNvYXBUcmF5WSAtIEwuc29hcFRyYXlIICogMC41LFxuICAgICAgTC5zb2FwVHJheVcsXG4gICAgICBMLnNvYXBUcmF5SCxcbiAgICAgIDE2LFxuICAgICk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIEwuc29hcFRyYXlYIC0gTC5zb2FwVHJheVcgKiAwLjUsXG4gICAgICBMLnNvYXBUcmF5WSAtIEwuc29hcFRyYXlIICogMC41LFxuICAgICAgTC5zb2FwVHJheVcsXG4gICAgICBMLnNvYXBUcmF5SCxcbiAgICAgIDE2LFxuICAgICk7XG5cbiAgICAvLyBSaW5zZSBidXR0b24gcGlsbFxuICAgIGcuZmlsbFN0eWxlKDB4MTY5Y2I1LCAwLjk0KTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDBmNGM1YywgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoTC5yaW5zZVggLSBMLnJpbnNlVyAqIDAuNSwgTC5yaW5zZVkgLSBMLnJpbnNlSCAqIDAuNSwgTC5yaW5zZVcsIEwucmluc2VILCAxMyk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChMLnJpbnNlWCAtIEwucmluc2VXICogMC41LCBMLnJpbnNlWSAtIEwucmluc2VIICogMC41LCBMLnJpbnNlVywgTC5yaW5zZUgsIDEzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgICAgY29uc3QgeyB4LCB5IH0gPSBwb2ludGVyO1xuICAgICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgICAvLyAxLiBDaGVjayBSaW5zZSBidXR0b25cbiAgICAgIGlmIChcbiAgICAgICAgTWF0aC5hYnMoeCAtIEwucmluc2VYKSA8PSBMLnJpbnNlVyAqIDAuNTUgJiZcbiAgICAgICAgTWF0aC5hYnMoeSAtIEwucmluc2VZKSA8PSBMLnJpbnNlSCAqIDAuNjVcbiAgICAgICkge1xuICAgICAgICB0aGlzLnJpbnNlQmVha2VyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gQ2hlY2sgU29hcCBUcmF5XG4gICAgICBpZiAoXG4gICAgICAgIE1hdGguYWJzKHggLSBMLnNvYXBUcmF5WCkgPD0gTC5zb2FwVHJheVcgKiAwLjU0ICYmXG4gICAgICAgIE1hdGguYWJzKHkgLSBMLnNvYXBUcmF5WSkgPD0gTC5zb2FwVHJheUggKiAwLjY1XG4gICAgICApIHtcbiAgICAgICAgdGhpcy5zdGFydERyYWcoJ3NvYXAnLCB4LCB5KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBDaGVjayBTYWx0IEphclxuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgTC5zYWx0WCwgTC5zYWx0WSkgPD0gTC5qYXJSICogMS4yNSkge1xuICAgICAgICB0aGlzLnN0YXJ0RHJhZygnc2FsdCcsIHgsIHkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIDQuIENoZWNrIFN1Z2FyIEphclxuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgTC5zdWdhclgsIEwuc3VnYXJZKSA8PSBMLmphclIgKiAxLjI1KSB7XG4gICAgICAgIHRoaXMuc3RhcnREcmFnKCdzdWdhcicsIHgsIHkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIDUuIERpcmVjdCB0YXAgb24gYSB2aXJ1cyBpbiB0aGUgcGV0cmkgZGlzaCBhbHNvIHN0YXJ0cyBhIHNvYXAgc25hcCBpZiBwbGF5ZXIgdGFwcyBpdCFcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZpcnVzZXMpIHtcbiAgICAgICAgaWYgKCF2LnJpcHBpbmcgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCB2LngsIHYueSkgPD0gdi5yYWRpdXMgKiAxLjM1KSB7XG4gICAgICAgICAgdGhpcy5hdHRhY2hTb2FwVG9WaXJ1cyh2KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnS2luZCA9PT0gJ25vbmUnKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnWSA9IHBvaW50ZXIueTtcblxuICAgICAgaWYgKHRoaXMuZHJhZ1Nwcml0ZSkge1xuICAgICAgICB0aGlzLmRyYWdTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5kcmFnWCwgdGhpcy5kcmFnWSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRyYWdLaW5kID09PSAnc29hcCcpIHtcbiAgICAgICAgdGhpcy51cGRhdGVTb2FwSG92ZXJUYXJnZXQodGhpcy5kcmFnWCwgdGhpcy5kcmFnWSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdLaW5kID09PSAnbm9uZScpIHJldHVybjtcbiAgICAgIGNvbnN0IG1vdmVkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLmRyYWdTdGFydFgsIHRoaXMuZHJhZ1N0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3Qga2luZCA9IHRoaXMuZHJhZ0tpbmQ7XG4gICAgICB0aGlzLmVuZERyYWcoKTtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgICAgaWYgKGtpbmQgPT09ICdzb2FwJykge1xuICAgICAgICBpZiAodGhpcy5ob3ZlclZpcnVzSWQgIT09IG51bGwpIHtcbiAgICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnZpcnVzZXMuZmluZCgodikgPT4gdi5pZCA9PT0gdGhpcy5ob3ZlclZpcnVzSWQgJiYgIXYucmlwcGluZyk7XG4gICAgICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICAgICAgdGhpcy5hdHRhY2hTb2FwVG9WaXJ1cyh0YXJnZXQsIHRoaXMuaG92ZXJTbG90SW5kZXgpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICAvLyBRdWljayB0YXAgb24gc29hcCB0cmF5IC0+IHNuYXAgdG8gY2xvc2VzdCBhY3RpdmUgdmlydXNcbiAgICAgICAgaWYgKG1vdmVkIDwgMTgpIHtcbiAgICAgICAgICB0aGlzLmF0dGFjaFNvYXBBdXRvKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3NhbHQnKSB7XG4gICAgICAgIGNvbnN0IGRpc3RCZWFrZXIgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCBMLmJlYWtlclgsIEwuYmVha2VyWSk7XG4gICAgICAgIGlmIChkaXN0QmVha2VyIDw9IEwuYmVha2VyUiAqIDEuMzUgfHwgbW92ZWQgPCAxOCkge1xuICAgICAgICAgIHRoaXMuYWRkU2FsdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdzdWdhcicpIHtcbiAgICAgICAgY29uc3QgZGlzdEJlYWtlciA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIEwuYmVha2VyWCwgTC5iZWFrZXJZKTtcbiAgICAgICAgaWYgKGRpc3RCZWFrZXIgPD0gTC5iZWFrZXJSICogMS4zNSB8fCBtb3ZlZCA8IDE4KSB7XG4gICAgICAgICAgdGhpcy5hZGRTdWdhcigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hZGRTYWx0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVFdPJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuYWRkU3VnYXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucmluc2VCZWFrZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmF0dGFjaFNvYXBBdXRvKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUCcsICgpID0+IHRoaXMudG9nZ2xlUGF1c2UoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRVNDJywgKCkgPT4gdGhpcy50b2dnbGVQYXVzZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1NJywgKCkgPT4gdGhpcy50b2dnbGVNdXRlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydERyYWcoa2luZDogJ3NvYXAnIHwgJ3NhbHQnIHwgJ3N1Z2FyJywgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdLaW5kID0ga2luZDtcbiAgICB0aGlzLmRyYWdTdGFydFggPSB4O1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHk7XG4gICAgdGhpcy5kcmFnWCA9IHg7XG4gICAgdGhpcy5kcmFnWSA9IHk7XG4gICAgdGhpcy5ob3ZlclZpcnVzSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJTbG90SW5kZXggPSAtMTtcblxuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuXG4gICAgaWYgKGtpbmQgPT09ICdzb2FwJykge1xuICAgICAgdGhpcy5kcmFnU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ3NvYXBfbW9sZWN1bGUnKS5zZXRTY2FsZSgwLjM2KS5zZXREZXB0aCg0OCk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnc2FsdCcpIHtcbiAgICAgIHRoaXMuZHJhZ1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdzYWx0X2phcicpLnNldFNjYWxlKDAuMjQpLnNldERlcHRoKDQ4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFnU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ3N1Z2FyX2phcicpLnNldFNjYWxlKDAuMjQpLnNldERlcHRoKDQ4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVuZERyYWcoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnS2luZCA9ICdub25lJztcbiAgICBpZiAodGhpcy5kcmFnU3ByaXRlKSB7XG4gICAgICB0aGlzLmRyYWdTcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5kcmFnU3ByaXRlID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNvYXBIb3ZlclRhcmdldCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBiZXN0VmlydXM6IFZpcnVzRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmlydXNlcykge1xuICAgICAgaWYgKHYucmlwcGluZykgY29udGludWU7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCB2LngsIHYueSk7XG4gICAgICBpZiAoZCA8IHYucmFkaXVzICogMi4xNSAmJiBkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0VmlydXMgPSB2O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghYmVzdFZpcnVzKSB7XG4gICAgICB0aGlzLmhvdmVyVmlydXNJZCA9IG51bGw7XG4gICAgICB0aGlzLmhvdmVyU2xvdEluZGV4ID0gLTE7XG4gICAgICBpZiAodGhpcy5kcmFnU3ByaXRlKSB0aGlzLmRyYWdTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5ob3ZlclZpcnVzSWQgPSBiZXN0VmlydXMuaWQ7XG4gICAgLy8gRmluZCBuZWFyZXN0IG9wZW4gc2xvdCBvbiB0aGlzIHZpcnVzXG4gICAgbGV0IGJlc3RTbG90ID0gLTE7XG4gICAgbGV0IGJlc3RTbG90RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmVzdFZpcnVzLnNsb3RDb3VudDsgaSsrKSB7XG4gICAgICBpZiAoYmVzdFZpcnVzLmZpbGxlZFNsb3RzW2ldKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGEgPSBiZXN0VmlydXMuYW5nbGUgKyAoaSAvIGJlc3RWaXJ1cy5zbG90Q291bnQpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzeCA9IGJlc3RWaXJ1cy54ICsgTWF0aC5jb3MoYSkgKiAoYmVzdFZpcnVzLnJhZGl1cyAqIDEuMTUpO1xuICAgICAgY29uc3Qgc3kgPSBiZXN0VmlydXMueSArIE1hdGguc2luKGEpICogKGJlc3RWaXJ1cy5yYWRpdXMgKiAxLjE1KTtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHN4LCBzeSk7XG4gICAgICBpZiAoZCA8IGJlc3RTbG90RGlzdCkge1xuICAgICAgICBiZXN0U2xvdERpc3QgPSBkO1xuICAgICAgICBiZXN0U2xvdCA9IGk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaG92ZXJTbG90SW5kZXggPSBiZXN0U2xvdDtcblxuICAgIC8vIE9yaWVudCBkcmFnZ2VkIHNvYXAgdGFpbCB0b3dhcmQgdmlydXMgY2VudGVyIVxuICAgIGlmICh0aGlzLmRyYWdTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGFuZ2xlVG9WaXJ1cyA9IE1hdGguYXRhbjIoYmVzdFZpcnVzLnkgLSB5LCBiZXN0VmlydXMueCAtIHgpO1xuICAgICAgdGhpcy5kcmFnU3ByaXRlLnNldFJvdGF0aW9uKGFuZ2xlVG9WaXJ1cyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT0gUFVCTElDIEdBTUUgQ09OVFJPTFMgPT09PT1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJyk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnN0YXJ0Um91bmQoMCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0Um91bmQoKTogdm9pZCB7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJyk7XG4gICAgaWYgKHRoaXMucm91bmRJbmRleCArIDEgPCBST1VORFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnN0YXJ0Um91bmQodGhpcy5yb3VuZEluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwYXVzZUdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXN1bWVHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBsYWJBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGN1cnJlbnRSb3VuZCgpOiBSb3VuZENvbmZpZyB7XG4gICAgcmV0dXJuIFJPVU5EU1tNYXRoLm1pbih0aGlzLnJvdW5kSW5kZXgsIFJPVU5EUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50UmVjaXBlKCk6IHsgc2FsdDogbnVtYmVyOyBzdWdhcjogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY2lwZXMgPSB0aGlzLmN1cnJlbnRSb3VuZC5vcnNSZWNpcGVzO1xuICAgIHJldHVybiByZWNpcGVzW01hdGgubWluKHRoaXMub3JzQ29tcGxldGVkLCByZWNpcGVzLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSb3VuZChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5jdXJyZW50Um91bmQ7XG5cbiAgICAvLyBDbGVhciBleGlzdGluZyB2aXJ1c2VzXG4gICAgdGhpcy5jbGVhclZpcnVzZXMoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuYmVha2VyQ3J5c3RhbHMgPSBbXTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHlkcmF0aW9uID0gMTAwO1xuICAgIHRoaXMudGltZUxlZnQgPSBjZmcudGltZUxpbWl0O1xuICAgIHRoaXMucm91bmRFbGFwc2VkID0gMDtcbiAgICB0aGlzLnZpcnVzZXNDbGVhcmVkID0gMDtcbiAgICB0aGlzLnZpcnVzZXNTcGF3bmVkID0gMDtcbiAgICB0aGlzLm9yc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5zYWx0Q291bnQgPSAwO1xuICAgIHRoaXMuc3VnYXJDb3VudCA9IDA7XG4gICAgdGhpcy5vc21vdGljU3RhdGUgPSAnZW1wdHknO1xuICAgIHRoaXMub3JzQ2VsZWJyYXRlVGltZXIgPSAwO1xuICAgIHRoaXMud2FybkNvb2xkb3duID0gMDtcbiAgICB0aGlzLnRyaWdnZXJlZFBvd2VyQ3V0cy5jbGVhcigpO1xuICAgIHRoaXMucG93ZXJDdXRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBvd2VyQ3V0VGltZXIgPSAwO1xuICAgIHRoaXMucG93ZXJGbGlja2VyVGltZXIgPSAwO1xuICAgIHRoaXMuZGFya25lc3NBbHBoYSA9IDA7XG4gICAgdGhpcy5kYXJrbmVzc1JlY3Quc2V0QWxwaGEoMCk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIHZpcnVzKGVzKSBcdTIwMTQgdXAgdG8gMiBzaW11bHRhbmVvdXNseSBpbiBwZXRyaSBkaXNoXG4gICAgY29uc3QgaW5pdGlhbENvdW50ID0gTWF0aC5taW4oY2ZnLnZpcnVzZXNUYXJnZXQsIGNmZy5yb3VuZCA+PSA0ID8gMiA6IDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaW5pdGlhbENvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25WaXJ1cyhjZmcudmlydXNTbG90cywgY2ZnLnZpcnVzU3BlZWQpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlTGFiZWxzKCk7XG4gICAgdGhpcy5ob29rcz8ub25CYW5uZXIoYENBU0UgJHtjZmcucm91bmR9OiAke2NmZy50aXRsZS50b1VwcGVyQ2FzZSgpfWAsICdpbmZvJywgMjYwMCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJWaXJ1c2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZpcnVzZXMpIHtcbiAgICAgIHYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB2LmF0dGFjaGVkU29hcHMpIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy52aXJ1c2VzID0gW107XG4gIH1cblxuICBwcml2YXRlIHNwYXduVmlydXMoc2xvdENvdW50OiBudW1iZXIsIHNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4oTC5wZXRyaVIgKiAwLjMzLCA0Nik7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgZGlzdCA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLm1heCg4LCBMLnBldHJpUiAqIDAuMzUpO1xuICAgIGNvbnN0IHggPSBMLnBldHJpWCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3Q7XG4gICAgY29uc3QgeSA9IEwucGV0cmlZICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdDtcbiAgICBjb25zdCBtb3ZlQW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAndmlydXNfbGlwaWQnKS5zZXREZXB0aCgxNSk7XG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSAocmFkaXVzICogMi4yNSkgLyAyNTY7XG4gICAgc3ByaXRlLnNldFNjYWxlKDAuMDUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzcHJpdGUsXG4gICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnZpcnVzZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy52aXJ1c0lkU2VxKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiBNYXRoLmNvcyhtb3ZlQW5nbGUpICogc3BlZWQsXG4gICAgICB2eTogTWF0aC5zaW4obW92ZUFuZ2xlKSAqIHNwZWVkLFxuICAgICAgcmFkaXVzLFxuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHNwaW5TcGVlZDogKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTEpICogKDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSksXG4gICAgICBwdWxzZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBzbG90Q291bnQsXG4gICAgICBmaWxsZWRTbG90czogQXJyYXkoc2xvdENvdW50KS5maWxsKGZhbHNlKSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGF0dGFjaGVkU29hcHM6IFtdLFxuICAgICAgcmlwcGluZzogZmFsc2UsXG4gICAgICByaXBUaW1lcjogMCxcbiAgICB9KTtcbiAgICB0aGlzLnZpcnVzZXNTcGF3bmVkKys7XG4gIH1cblxuICAvLyA9PT09PSBTT0FQLU1JQ0VMTEUgTUVDSEFOSUMgPT09PT1cblxuICBwdWJsaWMgYXR0YWNoU29hcEF1dG8oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnZpcnVzZXMuZmluZCgodikgPT4gIXYucmlwcGluZyk7XG4gICAgaWYgKHRhcmdldCkge1xuICAgICAgdGhpcy5hdHRhY2hTb2FwVG9WaXJ1cyh0YXJnZXQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXR0YWNoU29hcFRvVmlydXModmlydXM6IFZpcnVzRW50aXR5LCBwcmVmZXJyZWRTbG90ID0gLTEpOiB2b2lkIHtcbiAgICBpZiAodmlydXMucmlwcGluZykgcmV0dXJuO1xuICAgIGxldCBzbG90ID0gcHJlZmVycmVkU2xvdDtcbiAgICBpZiAoc2xvdCA8IDAgfHwgc2xvdCA+PSB2aXJ1cy5zbG90Q291bnQgfHwgdmlydXMuZmlsbGVkU2xvdHNbc2xvdF0pIHtcbiAgICAgIHNsb3QgPSB2aXJ1cy5maWxsZWRTbG90cy5maW5kSW5kZXgoKGYpID0+ICFmKTtcbiAgICB9XG4gICAgaWYgKHNsb3QgPT09IC0xKSByZXR1cm47XG5cbiAgICB2aXJ1cy5maWxsZWRTbG90c1tzbG90XSA9IHRydWU7XG4gICAgY29uc3Qgc29hcFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHZpcnVzLngsIHZpcnVzLnksICdzb2FwX21vbGVjdWxlJykuc2V0RGVwdGgoMTcpO1xuICAgIGNvbnN0IHNvYXBTY2FsZSA9ICh2aXJ1cy5yYWRpdXMgKiAxLjE1KSAvIDI1NjtcbiAgICBzb2FwU3ByaXRlLnNldFNjYWxlKHNvYXBTY2FsZSAqIDEuMjUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzb2FwU3ByaXRlLFxuICAgICAgc2NhbGU6IHNvYXBTY2FsZSxcbiAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHZpcnVzLmF0dGFjaGVkU29hcHMucHVzaCh7IHNsb3RJbmRleDogc2xvdCwgc3ByaXRlOiBzb2FwU3ByaXRlIH0pO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF9zbmFwJywgeyByYXRlOiAwLjk1ICsgdmlydXMuYXR0YWNoZWRTb2Fwcy5sZW5ndGggKiAwLjA4IH0pO1xuICAgIHRoaXMuc2NvcmUgKz0gMzU7XG5cbiAgICAvLyBTbmFwIGJ1cnN0IHNwYXJrbGVzXG4gICAgY29uc3QgYSA9IHZpcnVzLmFuZ2xlICsgKHNsb3QgLyB2aXJ1cy5zbG90Q291bnQpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgcHggPSB2aXJ1cy54ICsgTWF0aC5jb3MoYSkgKiB2aXJ1cy5yYWRpdXM7XG4gICAgY29uc3QgcHkgPSB2aXJ1cy55ICsgTWF0aC5zaW4oYSkgKiB2aXJ1cy5yYWRpdXM7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHB4LCBweSwgUEFMRVRURS50ZWFsR2xvdywgOCwgOTUpO1xuXG4gICAgLy8gQ2hlY2sgaWYgbWljZWxsZSBjYWdlIGlzIGNvbXBsZXRlIVxuICAgIGlmICh2aXJ1cy5maWxsZWRTbG90cy5ldmVyeShCb29sZWFuKSkge1xuICAgICAgdmlydXMucmlwcGluZyA9IHRydWU7XG4gICAgICB2aXJ1cy5yaXBUaW1lciA9IDAuMzA7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVWaXJ1c1JpcCh2aXJ1czogVmlydXNFbnRpdHkpOiB2b2lkIHtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdzZnhfcG9wJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICB0aGlzLnNwYXduQnVyc3QodmlydXMueCwgdmlydXMueSwgUEFMRVRURS52aXJ1c0NvcmFsLCAxOCwgMTc1KTtcbiAgICB0aGlzLnNwYXduQnVyc3QodmlydXMueCwgdmlydXMueSwgUEFMRVRURS50ZWFsR2xvdywgMTQsIDE0MCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHZpcnVzLngsIHZpcnVzLnksIFBBTEVUVEUuc3VnYXJHb2xkLCAxMCwgMTIwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHZpcnVzLngsIHZpcnVzLnkgLSAxMiwgJ01JQ0VMTEUgUklQISArMjUwJywgJyMwZmI5YTgnKTtcblxuICAgIHZpcnVzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHZpcnVzLmF0dGFjaGVkU29hcHMpIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLnZpcnVzZXMgPSB0aGlzLnZpcnVzZXMuZmlsdGVyKCh2KSA9PiB2LmlkICE9PSB2aXJ1cy5pZCk7XG5cbiAgICB0aGlzLnZpcnVzZXNDbGVhcmVkKys7XG4gICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgdGhpcy5oeWRyYXRpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMuaHlkcmF0aW9uICsgMTApO1xuXG4gICAgY29uc3QgY2ZnID0gdGhpcy5jdXJyZW50Um91bmQ7XG4gICAgaWYgKHRoaXMudmlydXNlc1NwYXduZWQgPCBjZmcudmlydXNlc1RhcmdldCkge1xuICAgICAgdGhpcy5zcGF3blZpcnVzKGNmZy52aXJ1c1Nsb3RzLCBjZmcudmlydXNTcGVlZCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVMYWJlbHMoKTtcbiAgICB0aGlzLmNoZWNrUm91bmRXaW4oKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gPT09PT0gRVhBQ1QgU0FMVC1TVUdBUiBPUlMgTUVDSEFOSUMgPT09PT1cblxuICBwdWJsaWMgYWRkU2FsdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLm9yc0NvbXBsZXRlZCA+PSB0aGlzLmN1cnJlbnRSb3VuZC5vcnNSZWNpcGVzLmxlbmd0aCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLm9yc0NlbGVicmF0ZVRpbWVyID4gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zYWx0Q291bnQrKztcbiAgICB0aGlzLmJlYWtlckNyeXN0YWxzLnB1c2goe1xuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGRpc3RGcmFjOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuNTIsXG4gICAgICBzcGVlZDogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgIGtpbmQ6ICdzYWx0JyxcbiAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICB9KTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdzZnhfcG91cl9zYWx0JywgeyBqaXR0ZXI6IDAuMDYgfSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGF5b3V0LmJlYWtlclgsIHRoaXMubGF5b3V0LmJlYWtlclksIFBBTEVUVEUuc2FsdEJsdWUsIDEwLCA5MCk7XG4gICAgdGhpcy5ldmFsdWF0ZU9SUygpO1xuICB9XG5cbiAgcHVibGljIGFkZFN1Z2FyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMub3JzQ29tcGxldGVkID49IHRoaXMuY3VycmVudFJvdW5kLm9yc1JlY2lwZXMubGVuZ3RoKSByZXR1cm47XG4gICAgaWYgKHRoaXMub3JzQ2VsZWJyYXRlVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLnN1Z2FyQ291bnQrKztcbiAgICB0aGlzLmJlYWtlckNyeXN0YWxzLnB1c2goe1xuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGRpc3RGcmFjOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuNTIsXG4gICAgICBzcGVlZDogLTAuOCAtIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICBraW5kOiAnc3VnYXInLFxuICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgIH0pO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF9wb3VyX3N1Z2FyJywgeyBqaXR0ZXI6IDAuMDYgfSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGF5b3V0LmJlYWtlclgsIHRoaXMubGF5b3V0LmJlYWtlclksIFBBTEVUVEUuc3VnYXJHb2xkLCAxMCwgOTApO1xuICAgIHRoaXMuZXZhbHVhdGVPUlMoKTtcbiAgfVxuXG4gIHB1YmxpYyByaW5zZUJlYWtlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNhbHRDb3VudCA9PT0gMCAmJiB0aGlzLnN1Z2FyQ291bnQgPT09IDApIHJldHVybjtcbiAgICB0aGlzLnNhbHRDb3VudCA9IDA7XG4gICAgdGhpcy5zdWdhckNvdW50ID0gMDtcbiAgICB0aGlzLmJlYWtlckNyeXN0YWxzID0gW107XG4gICAgdGhpcy5vc21vdGljU3RhdGUgPSAnZW1wdHknO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF9mbHVzaCcpO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxheW91dC5iZWFrZXJYLCB0aGlzLmxheW91dC5iZWFrZXJZLCBQQUxFVFRFLndhdGVyQ2xlYXIsIDE0LCAxMjApO1xuICAgIHRoaXMudXBkYXRlTGFiZWxzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVPUlMoKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5jdXJyZW50UmVjaXBlO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLm9zbW90aWNTdGF0ZTtcblxuICAgIGlmICh0aGlzLnNhbHRDb3VudCA9PT0gMCAmJiB0aGlzLnN1Z2FyQ291bnQgPT09IDApIHtcbiAgICAgIHRoaXMub3Ntb3RpY1N0YXRlID0gJ2VtcHR5JztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2FsdENvdW50ID09PSB0YXJnZXQuc2FsdCAmJiB0aGlzLnN1Z2FyQ291bnQgPT09IHRhcmdldC5zdWdhcikge1xuICAgICAgdGhpcy5vc21vdGljU3RhdGUgPSAnYmFsYW5jZWQnO1xuICAgICAgdGhpcy5vbk9yc0V4YWN0TWF0Y2goKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2FsdENvdW50ID4gdGFyZ2V0LnNhbHQgfHwgdGhpcy5zYWx0Q291bnQgPiB0aGlzLnN1Z2FyQ291bnQgKyAxKSB7XG4gICAgICB0aGlzLm9zbW90aWNTdGF0ZSA9ICdzYWx0eSc7XG4gICAgICBpZiAocHJldiAhPT0gJ3NhbHR5JyB8fCB0aGlzLndhcm5Db29sZG93biA8PSAwKSB7XG4gICAgICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF93YXJuJyk7XG4gICAgICAgIHRoaXMud2FybkNvb2xkb3duID0gMi4wO1xuICAgICAgICB0aGlzLmhvb2tzPy5vbkJhbm5lcignVE9PIFNBTFRZISBDRUxMUyBTSFJJVkVMSU5HIFx1MjAxNCBCQUxBTkNFIE9SIFJJTlNFJywgJ2RhbmdlcicsIDI0MDApO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGF5b3V0LmJlYWtlclgsIHRoaXMubGF5b3V0LmJlYWtlclkgLSAyNCwgJ0hZUEVSVE9OSUMhJywgJyNmZjRiM2UnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3VnYXJDb3VudCA+IHRhcmdldC5zdWdhciB8fCB0aGlzLnN1Z2FyQ291bnQgPiB0aGlzLnNhbHRDb3VudCArIDEpIHtcbiAgICAgIHRoaXMub3Ntb3RpY1N0YXRlID0gJ3N1Z2FyeSc7XG4gICAgICBpZiAocHJldiAhPT0gJ3N1Z2FyeScpIHtcbiAgICAgICAgdGhpcy5ob29rcz8ub25CYW5uZXIoJ1RPTyBNVUNIIFNVR0FSIFx1MjAxNCBBREQgU0FMVCBPUiBSSU5TRScsICdpbmZvJywgMjAwMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3Ntb3RpY1N0YXRlID0gJ2J1aWxkaW5nJztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUxhYmVscygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9uT3JzRXhhY3RNYXRjaCgpOiB2b2lkIHtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdzZnhfY2hlZXInKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgMzAsIDIwXSk7XG5cbiAgICB0aGlzLm9yc0NlbGVicmF0ZVRpbWVyID0gMS40NTtcbiAgICB0aGlzLnNjb3JlICs9IDM1MDtcbiAgICB0aGlzLmh5ZHJhdGlvbiA9IE1hdGgubWluKDEwMCwgdGhpcy5oeWRyYXRpb24gKyAyNCk7XG5cbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5sYXlvdXQuYmVha2VyWCwgdGhpcy5sYXlvdXQuYmVha2VyWSwgUEFMRVRURS5taW50U3VjY2VzcywgMjIsIDE2NSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGF5b3V0LnNjb3BlWCwgdGhpcy5sYXlvdXQuc2NvcGVZLCBQQUxFVFRFLm1pbnRTdWNjZXNzLCAxNiwgMTEwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMubGF5b3V0LnNjb3BlWCwgdGhpcy5sYXlvdXQuc2NvcGVZIC0gdGhpcy5sYXlvdXQuc2NvcGVSICogMC43LCAnQ0VMTFMgQ0hFRVIhICszNTAnLCAnIzEyYjg4NicpO1xuICAgIHRoaXMuaG9va3M/Lm9uQmFubmVyKCdFWEFDVCAxOjEgT1JTISBDTy1UUkFOU1BPUlRFUlMgVU5MT0NLRUQhJywgJ3N1Y2Nlc3MnLCAyMjAwKTtcbiAgfVxuXG4gIC8vID09PT09IFBPV0VSIENVVFMgPT09PT1cblxuICBwdWJsaWMgdHJpZ2dlclBvd2VyQ3V0KGR1cmF0aW9uU2VjID0gOCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBvd2VyQ3V0QWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5wb3dlckN1dEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5wb3dlckN1dFRpbWVyID0gZHVyYXRpb25TZWM7XG4gICAgdGhpcy5wb3dlckZsaWNrZXJUaW1lciA9IDAuNTU7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnc2Z4X3Bvd2VyY3V0Jyk7XG4gICAgdGhpcy5ob29rcz8ub25CYW5uZXIoJ1BPV0VSIENVVCEgRk9MTE9XIEdMT1dJTkcgQ0hFTUlDQUwgQ1VFUycsICdwb3dlcmN1dCcsIDMwMDApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RvcmVQb3dlcigpOiB2b2lkIHtcbiAgICB0aGlzLnBvd2VyQ3V0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wb3dlckN1dFRpbWVyID0gMDtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdzZnhfcG93ZXJvbicpO1xuICAgIHRoaXMuaG9va3M/Lm9uQmFubmVyKCdMQUIgUE9XRVIgUkVTVE9SRUQhJywgJ2luZm8nLCAxODAwKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gPT09PT0gU0lNVUxBVElPTiBMT09QIChERVRFUk1JTklTVElDKSA9PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRDbG9jayArPSBkdDtcblxuICAgIC8vIEV2ZW4gb24gdGl0bGUgc2NyZWVuLCBhbmltYXRlIGdlbnRsZSBhbWJpZW50IHZpcnVzIGRyaWZ0ICYgY2VsbCBib2JiaW5nXG4gICAgdGhpcy51cGRhdGVWaXJ1c2VzKGR0LCB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVDZWxsc0FuaW1hdGlvbigpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucm91bmRFbGFwc2VkICs9IGR0O1xuICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudGltZUxlZnQgLSBkdCk7XG4gICAgICBpZiAodGhpcy53YXJuQ29vbGRvd24gPiAwKSB0aGlzLndhcm5Db29sZG93biAtPSBkdDtcblxuICAgICAgLy8gT1JTIGNlbGVicmF0aW9uIHJlc2V0IHRvIG5leHQgYmF0Y2hcbiAgICAgIGlmICh0aGlzLm9yc0NlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLm9yc0NlbGVicmF0ZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5vcnNDZWxlYnJhdGVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5vcnNDb21wbGV0ZWQrKztcbiAgICAgICAgICB0aGlzLnNhbHRDb3VudCA9IDA7XG4gICAgICAgICAgdGhpcy5zdWdhckNvdW50ID0gMDtcbiAgICAgICAgICB0aGlzLmJlYWtlckNyeXN0YWxzID0gW107XG4gICAgICAgICAgdGhpcy5vc21vdGljU3RhdGUgPSAnZW1wdHknO1xuICAgICAgICAgIHRoaXMudXBkYXRlTGFiZWxzKCk7XG4gICAgICAgICAgdGhpcy5jaGVja1JvdW5kV2luKCk7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBIeWRyYXRpb24gZHJhaW4gZnJvbSBhY3RpdmUgdmlydXNlcyArIGh5cGVydG9uaWMgc2FsdCBwZW5hbHR5XG4gICAgICBjb25zdCBhY3RpdmVWaXJ1c2VzID0gdGhpcy52aXJ1c2VzLmZpbHRlcigodikgPT4gIXYucmlwcGluZykubGVuZ3RoO1xuICAgICAgbGV0IGRyYWluUmF0ZSA9IGFjdGl2ZVZpcnVzZXMgKiAoMS4yNSArIHRoaXMucm91bmRJbmRleCAqIDAuMjUpO1xuICAgICAgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnc2FsdHknKSB7XG4gICAgICAgIGRyYWluUmF0ZSArPSA0LjI7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnc3VnYXJ5Jykge1xuICAgICAgICBkcmFpblJhdGUgKz0gMS4wO1xuICAgICAgfVxuICAgICAgdGhpcy5oeWRyYXRpb24gPSBNYXRoLm1heCgwLCB0aGlzLmh5ZHJhdGlvbiAtIGRyYWluUmF0ZSAqIGR0KTtcblxuICAgICAgLy8gU2NoZWR1bGVkIFBvd2VyIEN1dHNcbiAgICAgIGNvbnN0IGNmZyA9IHRoaXMuY3VycmVudFJvdW5kO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZmcucG93ZXJDdXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHBjID0gY2ZnLnBvd2VyQ3V0c1tpXTtcbiAgICAgICAgaWYgKCF0aGlzLnRyaWdnZXJlZFBvd2VyQ3V0cy5oYXMoaSkgJiYgdGhpcy5yb3VuZEVsYXBzZWQgPj0gcGMudHJpZ2dlckF0RWxhcHNlZCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlcmVkUG93ZXJDdXRzLmFkZChpKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJQb3dlckN1dChwYy5kdXJhdGlvbik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucG93ZXJDdXRBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5wb3dlckN1dFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5wb3dlckZsaWNrZXJUaW1lciA+IDApIHtcbiAgICAgICAgICB0aGlzLnBvd2VyRmxpY2tlclRpbWVyIC09IGR0O1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnBvd2VyQ3V0VGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMucmVzdG9yZVBvd2VyKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgZmFpbHVyZSBjb25kaXRpb25zXG4gICAgICBpZiAodGhpcy5oeWRyYXRpb24gPD0gMCB8fCB0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVHYW1lT3ZlcigpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN5bmNUaHJvdHRsZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN5bmNUaHJvdHRsZSA+PSAwLjEyKSB7XG4gICAgICAgIHRoaXMuc3luY1Rocm90dGxlID0gMDtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggZGFya25lc3Mgb3ZlcmxheSBhbHBoYVxuICAgIGxldCB0YXJnZXREYXJrID0gMDtcbiAgICBpZiAodGhpcy5wb3dlckN1dEFjdGl2ZSkge1xuICAgICAgaWYgKHRoaXMucG93ZXJGbGlja2VyVGltZXIgPiAwKSB7XG4gICAgICAgIHRhcmdldERhcmsgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRDbG9jayAqIDU1KSA+IDAgPyAwLjg1IDogMC4yMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhcmdldERhcmsgPSAwLjg4O1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmRhcmtuZXNzQWxwaGEgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5kYXJrbmVzc0FscGhhLCB0YXJnZXREYXJrLCBNYXRoLm1pbigxLCBkdCAqIDgpKTtcbiAgICB0aGlzLmRhcmtuZXNzUmVjdC5zZXRBbHBoYSh0aGlzLmRhcmtuZXNzQWxwaGEpO1xuXG4gICAgLy8gUmVkcmF3IGR5bmFtaWMgbGlxdWlkLCBtaWNyb3Njb3BlIHpvb20sIEZYIHBhcnRpY2xlcywgYW5kIGJpb2x1bWluZXNjZW50IGN1ZXNcbiAgICB0aGlzLnJlbmRlckJlYWtlckxpcXVpZChkdCk7XG4gICAgdGhpcy5yZW5kZXJTY29wZUxlbnMoKTtcbiAgICB0aGlzLnJlbmRlclBhcnRpY2xlcygpO1xuICAgIHRoaXMucmVuZGVyQmlvbHVtaW5lc2NlbnRMYXllcigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWaXJ1c2VzKGR0OiBudW1iZXIsIGFsbG93UmlwQ29tcGxldGlvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBtYXhEaXN0ID0gTWF0aC5tYXgoMTIsIEwucGV0cmlSICogMC43Mik7XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgWy4uLnRoaXMudmlydXNlc10pIHtcbiAgICAgIHYucHVsc2VQaGFzZSArPSBkdCAqIDMuMjtcblxuICAgICAgaWYgKHYucmlwcGluZykge1xuICAgICAgICB2LmFuZ2xlICs9IGR0ICogMTE7XG4gICAgICAgIHYucmlwVGltZXIgLT0gZHQ7XG4gICAgICAgIGNvbnN0IHNocmluayA9IE1hdGgubWF4KDAuMiwgdi5yaXBUaW1lciAvIDAuMyk7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9ICh2LnJhZGl1cyAqIDIuMjUpIC8gMjU2O1xuICAgICAgICB2LnNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAoMC43NSArIDAuMzUgKiBNYXRoLnNpbih2LnJpcFRpbWVyICogNDApKSk7XG4gICAgICAgIHYuc3ByaXRlLnNldFJvdGF0aW9uKHYuYW5nbGUpO1xuICAgICAgICB0aGlzLnBvc2l0aW9uQXR0YWNoZWRTb2Fwcyh2LCAwLjg1ICsgMC4yNSAqIHNocmluayk7XG4gICAgICAgIGlmIChhbGxvd1JpcENvbXBsZXRpb24gJiYgdi5yaXBUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZVZpcnVzUmlwKHYpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICB2LnggKz0gdi52eCAqIGR0O1xuICAgICAgdi55ICs9IHYudnkgKiBkdDtcbiAgICAgIHYuYW5nbGUgKz0gdi5zcGluU3BlZWQgKiBkdDtcblxuICAgICAgLy8gS2VlcCBpbnNpZGUgY2lyY3VsYXIgcGV0cmkgZGlzaFxuICAgICAgY29uc3QgZHggPSB2LnggLSBMLnBldHJpWDtcbiAgICAgIGNvbnN0IGR5ID0gdi55IC0gTC5wZXRyaVk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbGltaXQgPSBNYXRoLm1heCg4LCBtYXhEaXN0IC0gdi5yYWRpdXMpO1xuICAgICAgaWYgKGRpc3QgPiBsaW1pdCAmJiBkaXN0ID4gMC4wMDEpIHtcbiAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICB2LnggPSBMLnBldHJpWCArIG54ICogbGltaXQ7XG4gICAgICAgIHYueSA9IEwucGV0cmlZICsgbnkgKiBsaW1pdDtcbiAgICAgICAgY29uc3QgZG90ID0gdi52eCAqIG54ICsgdi52eSAqIG55O1xuICAgICAgICBpZiAoZG90ID4gMCkge1xuICAgICAgICAgIHYudnggLT0gMiAqIGRvdCAqIG54O1xuICAgICAgICAgIHYudnkgLT0gMiAqIGRvdCAqIG55O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHYucHVsc2VQaGFzZSkgKiAwLjA0O1xuICAgICAgdi5zcHJpdGUuc2V0UG9zaXRpb24odi54LCB2LnkpLnNldFJvdGF0aW9uKHYuYW5nbGUpLnNldFNjYWxlKCgodi5yYWRpdXMgKiAyLjI1KSAvIDI1NikgKiBwdWxzZSk7XG4gICAgICB0aGlzLnBvc2l0aW9uQXR0YWNoZWRTb2Fwcyh2LCAxLjApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25BdHRhY2hlZFNvYXBzKHY6IFZpcnVzRW50aXR5LCByYWRpYWxNdWx0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdi5yYWRpdXMgKiAxLjE4ICogcmFkaWFsTXVsdDtcbiAgICBmb3IgKGNvbnN0IHMgb2Ygdi5hdHRhY2hlZFNvYXBzKSB7XG4gICAgICBjb25zdCBhID0gdi5hbmdsZSArIChzLnNsb3RJbmRleCAvIHYuc2xvdENvdW50KSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3ggPSB2LnggKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICBjb25zdCBzeSA9IHYueSArIE1hdGguc2luKGEpICogcjtcbiAgICAgIC8vIEh5ZHJvcGhvYmljIHRhaWwgKHJpZ2h0IHNpZGUgb2Ygc3ByaXRlKSBwb2ludHMgSU5XQVJEIHRvd2FyZCB2aXJ1cyBjZW50ZXIgKGEgKyBQSSlcbiAgICAgIHMuc3ByaXRlLnNldFBvc2l0aW9uKHN4LCBzeSkuc2V0Um90YXRpb24oYSArIE1hdGguUEkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2VsbHNBbmltYXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGJhc2VPZmZzZXRzID0gW1xuICAgICAgeyBkeDogLUwuc2NvcGVSICogMC4zNiwgZHk6IEwuc2NvcGVSICogMC4xNCB9LFxuICAgICAgeyBkeDogTC5zY29wZVIgKiAwLjM2LCBkeTogTC5zY29wZVIgKiAwLjE0IH0sXG4gICAgICB7IGR4OiAwLCBkeTogLUwuc2NvcGVSICogMC4zMiB9LFxuICAgIF07XG4gICAgY29uc3QgYmFzZVNjYWxlID0gKEwuc2NvcGVSICogMC43MikgLyA1MTI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2VsbFNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNlbGxTcHJpdGVzW2ldO1xuICAgICAgY29uc3Qgb2ZmID0gYmFzZU9mZnNldHNbaV07XG4gICAgICBpZiAodGhpcy5vc21vdGljU3RhdGUgPT09ICdiYWxhbmNlZCcgfHwgdGhpcy5vcnNDZWxlYnJhdGVUaW1lciA+IDApIHtcbiAgICAgICAgYy5zZXRGcmFtZSgyKTsgLy8gQ2hlZXJpbmchXG4gICAgICAgIGNvbnN0IGp1bXAgPSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmVsYXBzZWRDbG9jayAqIDkgKyBpICogMS4yKSkgKiA4O1xuICAgICAgICBjLnNldFBvc2l0aW9uKEwuc2NvcGVYICsgb2ZmLmR4LCBMLnNjb3BlWSArIG9mZi5keSAtIGp1bXApO1xuICAgICAgICBjLnNldFNjYWxlKGJhc2VTY2FsZSAqIDEuMTIpO1xuICAgICAgICBjLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZENsb2NrICogMTAgKyBpKSAqIDkpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm9zbW90aWNTdGF0ZSA9PT0gJ3NhbHR5Jykge1xuICAgICAgICBjLnNldEZyYW1lKDEpOyAvLyBTaHJpdmVsZWQgZGl6enkhXG4gICAgICAgIGNvbnN0IHNoYWtlID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkQ2xvY2sgKiAyNiArIGkgKiAyKSAqIDIuNTtcbiAgICAgICAgYy5zZXRQb3NpdGlvbihMLnNjb3BlWCArIG9mZi5keCArIHNoYWtlLCBMLnNjb3BlWSArIG9mZi5keSk7XG4gICAgICAgIGMuc2V0U2NhbGUoYmFzZVNjYWxlICogMC44Nik7XG4gICAgICAgIGMuc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5lbGFwc2VkQ2xvY2sgKiAxNCArIGkpICogNik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjLnNldEZyYW1lKDApOyAvLyBDYWxtIGhlYWx0aHlcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkQ2xvY2sgKiAyLjUgKyBpICogMS42KSAqIDIuNTtcbiAgICAgICAgYy5zZXRQb3NpdGlvbihMLnNjb3BlWCArIG9mZi5keCwgTC5zY29wZVkgKyBvZmYuZHkgKyBib2IpO1xuICAgICAgICBjLnNldFNjYWxlKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnc3VnYXJ5JyA/IGJhc2VTY2FsZSAqIDAuOTQgOiBiYXNlU2NhbGUpO1xuICAgICAgICBjLnNldEFuZ2xlKDApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmVha2VyTGlxdWlkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZWFrZXJMaXF1aWRHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGlubmVyUiA9IEwuYmVha2VyUiAqIDAuNzg7XG4gICAgbGV0IHRpbnRDb2xvcjogbnVtYmVyID0gUEFMRVRURS53YXRlckNsZWFyO1xuICAgIGxldCB0aW50QWxwaGEgPSAwLjIyO1xuXG4gICAgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnYmFsYW5jZWQnIHx8IHRoaXMub3JzQ2VsZWJyYXRlVGltZXIgPiAwKSB7XG4gICAgICB0aW50Q29sb3IgPSBQQUxFVFRFLm1pbnRTdWNjZXNzO1xuICAgICAgdGludEFscGhhID0gMC40NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZENsb2NrICogOCkgKiAwLjA4O1xuICAgIH0gZWxzZSBpZiAodGhpcy5vc21vdGljU3RhdGUgPT09ICdzYWx0eScpIHtcbiAgICAgIHRpbnRDb2xvciA9IFBBTEVUVEUud2FyblJlZDtcbiAgICAgIHRpbnRBbHBoYSA9IDAuMzYgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRDbG9jayAqIDEwKSAqIDAuMTtcbiAgICB9IGVsc2UgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnc3VnYXJ5Jykge1xuICAgICAgdGludENvbG9yID0gUEFMRVRURS5zdWdhckdvbGQ7XG4gICAgICB0aW50QWxwaGEgPSAwLjM4O1xuICAgIH0gZWxzZSBpZiAodGhpcy5vc21vdGljU3RhdGUgPT09ICdidWlsZGluZycpIHtcbiAgICAgIHRpbnRDb2xvciA9IHRoaXMuc2FsdENvdW50ID49IHRoaXMuc3VnYXJDb3VudCA/IFBBTEVUVEUuc2FsdEJsdWUgOiBQQUxFVFRFLnN1Z2FyR29sZDtcbiAgICAgIHRpbnRBbHBoYSA9IDAuMjY7XG4gICAgfVxuXG4gICAgZy5maWxsU3R5bGUodGludENvbG9yLCB0aW50QWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZShMLmJlYWtlclgsIEwuYmVha2VyWSwgaW5uZXJSKTtcblxuICAgIC8vIFN3aXJsaW5nIGRpc3NvbHZlZCBjcnlzdGFscyBpbnNpZGUgYmVha2VyXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuYmVha2VyQ3J5c3RhbHMpIHtcbiAgICAgIGMuYW5nbGUgKz0gYy5zcGVlZCAqIGR0O1xuICAgICAgY29uc3QgY3ggPSBMLmJlYWtlclggKyBNYXRoLmNvcyhjLmFuZ2xlKSAqIGlubmVyUiAqIGMuZGlzdEZyYWM7XG4gICAgICBjb25zdCBjeSA9IEwuYmVha2VyWSArIE1hdGguc2luKGMuYW5nbGUpICogaW5uZXJSICogYy5kaXN0RnJhYztcbiAgICAgIGNvbnN0IGNvbCA9IGMua2luZCA9PT0gJ3NhbHQnID8gUEFMRVRURS5zYWx0Qmx1ZSA6IFBBTEVUVEUuc3VnYXJHb2xkO1xuICAgICAgZy5maWxsU3R5bGUoY29sLCAwLjkyKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuODUpO1xuICAgICAgaWYgKGMua2luZCA9PT0gJ3NhbHQnKSB7XG4gICAgICAgIGcuZmlsbFJlY3QoY3ggLSBjLnNpemUgKiAwLjUsIGN5IC0gYy5zaXplICogMC41LCBjLnNpemUsIGMuc2l6ZSk7XG4gICAgICAgIGcuc3Ryb2tlUmVjdChjeCAtIGMuc2l6ZSAqIDAuNSwgY3kgLSBjLnNpemUgKiAwLjUsIGMuc2l6ZSwgYy5zaXplKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIGMuc2l6ZSAqIDAuNTgpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIGMuc2l6ZSAqIDAuNTgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1vbGFyIHJhdGlvIGluZGljYXRvciBkb3RzIHJpZ2h0IGluc2lkZSBiZWFrZXIgdG9wLWFyY1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuY3VycmVudFJlY2lwZTtcbiAgICBjb25zdCBvcnNEb25lID0gdGhpcy5vcnNDb21wbGV0ZWQgPj0gdGhpcy5jdXJyZW50Um91bmQub3JzUmVjaXBlcy5sZW5ndGg7XG4gICAgaWYgKCFvcnNEb25lKSB7XG4gICAgICBjb25zdCBkb3RSID0gTWF0aC5tYXgoNSwgTC5iZWFrZXJSICogMC4wNTUpO1xuICAgICAgY29uc3Qgc3BhY2luZyA9IGRvdFIgKiAyLjc7XG4gICAgICAvLyBTYWx0IGRvdHMgKGxlZnQgcm93KVxuICAgICAgY29uc3Qgc2FsdFJvd1kgPSBMLmJlYWtlclkgLSBMLmJlYWtlclIgKiAwLjI0O1xuICAgICAgY29uc3Qgc2FsdFN0YXJ0WCA9IEwuYmVha2VyWCAtICgodGFyZ2V0LnNhbHQgLSAxKSAqIHNwYWNpbmcpICogMC41O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0YXJnZXQuc2FsdDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLnNhbHRDb3VudDtcbiAgICAgICAgZy5maWxsU3R5bGUoZmlsbGVkID8gUEFMRVRURS5zYWx0Qmx1ZSA6IDB4ZmZmZmZmLCBmaWxsZWQgPyAwLjk1IDogMC41NSk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4MGYzNTQyLCAwLjg1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHNhbHRTdGFydFggKyBpICogc3BhY2luZywgc2FsdFJvd1ksIGRvdFIpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShzYWx0U3RhcnRYICsgaSAqIHNwYWNpbmcsIHNhbHRSb3dZLCBkb3RSKTtcbiAgICAgIH1cbiAgICAgIC8vIFN1Z2FyIGRvdHMgKHJpZ2h0L2xvd2VyIHJvdylcbiAgICAgIGNvbnN0IHN1Z2FyUm93WSA9IEwuYmVha2VyWSArIEwuYmVha2VyUiAqIDAuMTQ7XG4gICAgICBjb25zdCBzdWdhclN0YXJ0WCA9IEwuYmVha2VyWCAtICgodGFyZ2V0LnN1Z2FyIC0gMSkgKiBzcGFjaW5nKSAqIDAuNTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0LnN1Z2FyOyBpKyspIHtcbiAgICAgICAgY29uc3QgZmlsbGVkID0gaSA8IHRoaXMuc3VnYXJDb3VudDtcbiAgICAgICAgZy5maWxsU3R5bGUoZmlsbGVkID8gUEFMRVRURS5zdWdhckdvbGQgOiAweGZmZmZmZiwgZmlsbGVkID8gMC45NSA6IDAuNTUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDBmMzU0MiwgMC44NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzdWdhclN0YXJ0WCArIGkgKiBzcGFjaW5nLCBzdWdhclJvd1ksIGRvdFIpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShzdWdhclN0YXJ0WCArIGkgKiBzcGFjaW5nLCBzdWdhclJvd1ksIGRvdFIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NvcGVMZW5zKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnNjb3BlR2Z4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBNaWNyb3Njb3BlIGNpcmN1bGFyIHZpZXdwb3J0IGJhY2tkcm9wXG4gICAgbGV0IGJnQ29sID0gMHhkZmZjZjc7XG4gICAgbGV0IHJpbUNvbCA9IDB4MTU3YThjO1xuICAgIGlmICh0aGlzLm9zbW90aWNTdGF0ZSA9PT0gJ2JhbGFuY2VkJyB8fCB0aGlzLm9yc0NlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgYmdDb2wgPSAweGI5ZmZlYTtcbiAgICAgIHJpbUNvbCA9IDB4MTBiOTgxO1xuICAgIH0gZWxzZSBpZiAodGhpcy5vc21vdGljU3RhdGUgPT09ICdzYWx0eScpIHtcbiAgICAgIGJnQ29sID0gMHhmZmUwZGM7XG4gICAgICByaW1Db2wgPSAweGU1M2UzZTtcbiAgICB9XG5cbiAgICBnLmZpbGxTdHlsZShiZ0NvbCwgMC45NCk7XG4gICAgZy5maWxsQ2lyY2xlKEwuc2NvcGVYLCBMLnNjb3BlWSwgTC5zY29wZVIpO1xuICAgIGcubGluZVN0eWxlKDQsIHJpbUNvbCwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoTC5zY29wZVgsIEwuc2NvcGVZLCBMLnNjb3BlUik7XG5cbiAgICAvLyBTR0xUMSB3YXRlciBydXNoIGxpbmVzIHdoZW4gY2hlZXJpbmchXG4gICAgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnYmFsYW5jZWQnIHx8IHRoaXMub3JzQ2VsZWJyYXRlVGltZXIgPiAwKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MWFkNmM0LCAwLjg1KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAvIDYpICogTWF0aC5QSSAqIDIgKyB0aGlzLmVsYXBzZWRDbG9jayAqIDIuMjtcbiAgICAgICAgY29uc3QgcjEgPSBMLnNjb3BlUiAqIDAuOTI7XG4gICAgICAgIGNvbnN0IHIyID0gTC5zY29wZVIgKiAwLjUyO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhMLnNjb3BlWCArIE1hdGguY29zKGEpICogcjEsIEwuc2NvcGVZICsgTWF0aC5zaW4oYSkgKiByMSk7XG4gICAgICAgIGcubGluZVRvKEwuc2NvcGVYICsgTWF0aC5jb3MoYSkgKiByMiwgTC5zY29wZVkgKyBNYXRoLnNpbihhKSAqIHIyKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCaW9sdW1pbmVzY2VudExheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdsb3dHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGRhcmtCb29zdCA9IHRoaXMuZGFya25lc3NBbHBoYTtcblxuICAgIC8vIDEuIE9wZW4gc29hcCBhdHRhY2htZW50IHNsb3RzIGFyb3VuZCBlYWNoIHZpcnVzIChhbHdheXMgc3VidGx5IHZpc2libGUsIGJyaWdodCBuZW9uIGluIHBvd2VyIGN1dCEpXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmlydXNlcykge1xuICAgICAgaWYgKHYucmlwcGluZykgY29udGludWU7XG5cbiAgICAgIGlmIChkYXJrQm9vc3QgPiAwLjA4KSB7XG4gICAgICAgIC8vIEJpb2x1bWluZXNjZW50IHZpcmFsIGxpcGlkIGNvYXQgaGFsbyBpbiB0aGUgZGFya1xuICAgICAgICBnLmxpbmVTdHlsZSg0LCBQQUxFVFRFLnZpcnVzQ29yYWwsIGRhcmtCb29zdCAqIDAuOTUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZSh2LngsIHYueSwgdi5yYWRpdXMgKiAwLjk4KTtcbiAgICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS52aXJ1c0NvcmFsLCBkYXJrQm9vc3QgKiAwLjI0KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHYueCwgdi55LCB2LnJhZGl1cyAqIDAuODUpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmRyYWdLaW5kID09PSAnc29hcCcgJiYgdGhpcy5ob3ZlclZpcnVzSWQgPT09IHYuaWQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHYuc2xvdENvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHYuYW5nbGUgKyAoaSAvIHYuc2xvdENvdW50KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBzeCA9IHYueCArIE1hdGguY29zKGEpICogKHYucmFkaXVzICogMS4xOCk7XG4gICAgICAgIGNvbnN0IHN5ID0gdi55ICsgTWF0aC5zaW4oYSkgKiAodi5yYWRpdXMgKiAxLjE4KTtcblxuICAgICAgICBpZiAodi5maWxsZWRTbG90c1tpXSkge1xuICAgICAgICAgIC8vIEdsb3dpbmcgYXR0YWNoZWQgc29hcCBoZWFkIGR1cmluZyBwb3dlciBjdXRcbiAgICAgICAgICBpZiAoZGFya0Jvb3N0ID4gMC4wOCkge1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS50ZWFsR2xvdywgZGFya0Jvb3N0ICogMC45NSk7XG4gICAgICAgICAgICBnLmZpbGxDaXJjbGUoc3gsIHN5LCA4KTtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDMsIFBBTEVUVEUuc3VnYXJHb2xkLCBkYXJrQm9vc3QgKiAwLjkpO1xuICAgICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGcubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgICAgICBnLmxpbmVUbyh2LnggKyBNYXRoLmNvcyhhKSAqICh2LnJhZGl1cyAqIDAuNzIpLCB2LnkgKyBNYXRoLnNpbihhKSAqICh2LnJhZGl1cyAqIDAuNzIpKTtcbiAgICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBpc1RhcmdldFNsb3QgPSBpc0hvdmVyZWQgJiYgdGhpcy5ob3ZlclNsb3RJbmRleCA9PT0gaTtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRDbG9jayAqIDYgKyBpKSAqIDAuMTg7XG4gICAgICAgICAgY29uc3Qgc2xvdFIgPSAoaXNUYXJnZXRTbG90ID8gMTAgOiA2LjUpICogcHVsc2U7XG4gICAgICAgICAgY29uc3QgYWxwaGEgPSBpc1RhcmdldFNsb3QgPyAwLjk4IDogTWF0aC5tYXgoMC41NSwgZGFya0Jvb3N0ICogMC45NSk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMi41LCBpc1RhcmdldFNsb3QgPyBQQUxFVFRFLnRlYWxHbG93IDogMHhmZjZlOWMsIGFscGhhKTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShzeCwgc3ksIHNsb3RSKTtcbiAgICAgICAgICBpZiAoaXNUYXJnZXRTbG90IHx8IGRhcmtCb29zdCA+IDAuMikge1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoaXNUYXJnZXRTbG90ID8gUEFMRVRURS50ZWFsR2xvdyA6IDB4ZmY5ZWMwLCBhbHBoYSAqIDAuNDUpO1xuICAgICAgICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgc2xvdFIgKiAwLjY1KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBEcmFnIGd1aWRlIGxpbmUgJiBoaWdobGlnaHRcbiAgICBpZiAodGhpcy5kcmFnS2luZCA9PT0gJ3NvYXAnICYmIHRoaXMuaG92ZXJWaXJ1c0lkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnZpcnVzZXMuZmluZCgodikgPT4gdi5pZCA9PT0gdGhpcy5ob3ZlclZpcnVzSWQpO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCBQQUxFVFRFLnRlYWxHbG93LCAwLjg1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8odGhpcy5kcmFnWCwgdGhpcy5kcmFnWSk7XG4gICAgICAgIGcubGluZVRvKHRhcmdldC54LCB0YXJnZXQueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnS2luZCA9PT0gJ3NhbHQnIHx8IHRoaXMuZHJhZ0tpbmQgPT09ICdzdWdhcicpIHtcbiAgICAgIGNvbnN0IGNvbCA9IHRoaXMuZHJhZ0tpbmQgPT09ICdzYWx0JyA/IFBBTEVUVEUuc2FsdEJsdWUgOiBQQUxFVFRFLnN1Z2FyR29sZDtcbiAgICAgIGcubGluZVN0eWxlKDMsIGNvbCwgMC43NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShMLmJlYWtlclgsIEwuYmVha2VyWSwgTC5iZWFrZXJSICogMC45NSk7XG4gICAgfVxuXG4gICAgLy8gMy4gRnVsbCBiaW9sdW1pbmVzY2VudCBjaGVtaWNhbCBjdWVzIHdoZW4gcG93ZXIgY3V0IGlzIGFjdGl2ZSFcbiAgICBpZiAoZGFya0Jvb3N0ID4gMC4wOCkge1xuICAgICAgLy8gUGV0cmkgZGlzaCByaW0gZ2xvd1xuICAgICAgZy5saW5lU3R5bGUoMywgUEFMRVRURS52aXJ1c0NvcmFsLCBkYXJrQm9vc3QgKiAwLjU1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKEwucGV0cmlYLCBMLnBldHJpWSwgTC5wZXRyaVIgKiAwLjk4KTtcblxuICAgICAgLy8gU29hcCB0cmF5IGdsb3dcbiAgICAgIGcubGluZVN0eWxlKDMuNSwgUEFMRVRURS50ZWFsR2xvdywgZGFya0Jvb3N0ICogMC45Mik7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICBMLnNvYXBUcmF5WCAtIEwuc29hcFRyYXlXICogMC41LFxuICAgICAgICBMLnNvYXBUcmF5WSAtIEwuc29hcFRyYXlIICogMC41LFxuICAgICAgICBMLnNvYXBUcmF5VyxcbiAgICAgICAgTC5zb2FwVHJheUgsXG4gICAgICAgIDE2LFxuICAgICAgKTtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNvYXBUcmF5U3ByaXRlcykge1xuICAgICAgICBnLmZpbGxTdHlsZShQQUxFVFRFLnRlYWxHbG93LCBkYXJrQm9vc3QgKiAwLjc1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHMueCAtIDE0LCBzLnksIDkpO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCBQQUxFVFRFLnN1Z2FyR29sZCwgZGFya0Jvb3N0ICogMC43NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHMueCAtIDUsIHMueSk7XG4gICAgICAgIGcubGluZVRvKHMueCArIDE4LCBzLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2FsdCBqYXIgZWxlY3RyaWMtYmx1ZSBnbG93XG4gICAgICBnLmxpbmVTdHlsZSg0LCBQQUxFVFRFLnNhbHRCbHVlLCBkYXJrQm9vc3QgKiAwLjk2KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKEwuc2FsdFgsIEwuc2FsdFksIEwuamFyUiAqIDEuMDUpO1xuICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS5zYWx0Qmx1ZSwgZGFya0Jvb3N0ICogMC4zNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoTC5zYWx0WCwgTC5zYWx0WSwgTC5qYXJSICogMC44NSk7XG5cbiAgICAgIC8vIFN1Z2FyIGphciB3YXJtLWdvbGQgZ2xvd1xuICAgICAgZy5saW5lU3R5bGUoNCwgUEFMRVRURS5zdWdhckdvbGQsIGRhcmtCb29zdCAqIDAuOTYpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoTC5zdWdhclgsIEwuc3VnYXJZLCBMLmphclIgKiAxLjA1KTtcbiAgICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUuc3VnYXJHb2xkLCBkYXJrQm9vc3QgKiAwLjM1KTtcbiAgICAgIGcuZmlsbENpcmNsZShMLnN1Z2FyWCwgTC5zdWdhclksIEwuamFyUiAqIDAuODUpO1xuXG4gICAgICAvLyBSaW5zZSBidXR0b24gZ2xvd1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBQQUxFVFRFLndhdGVyQ2xlYXIsIGRhcmtCb29zdCAqIDAuOCk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwucmluc2VYIC0gTC5yaW5zZVcgKiAwLjUsIEwucmluc2VZIC0gTC5yaW5zZUggKiAwLjUsIEwucmluc2VXLCBMLnJpbnNlSCwgMTMpO1xuXG4gICAgICAvLyBCZWFrZXIgb3Ntb3RpYyBnbG93ICYgZ2xvd2luZyBtb2xhciByYXRpbyBkb3RzIChyZWFkYWJsZSBpbiB0b3RhbCBkYXJrbmVzcyEpXG4gICAgICBsZXQgYmVha2VyR2xvd0NvbDogbnVtYmVyID0gUEFMRVRURS53YXRlckNsZWFyO1xuICAgICAgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnYmFsYW5jZWQnIHx8IHRoaXMub3JzQ2VsZWJyYXRlVGltZXIgPiAwKSBiZWFrZXJHbG93Q29sID0gUEFMRVRURS5taW50U3VjY2VzcztcbiAgICAgIGVsc2UgaWYgKHRoaXMub3Ntb3RpY1N0YXRlID09PSAnc2FsdHknKSBiZWFrZXJHbG93Q29sID0gUEFMRVRURS53YXJuUmVkO1xuICAgICAgZWxzZSBpZiAodGhpcy5vc21vdGljU3RhdGUgPT09ICdzdWdhcnknKSBiZWFrZXJHbG93Q29sID0gUEFMRVRURS5zdWdhckdvbGQ7XG5cbiAgICAgIGcubGluZVN0eWxlKDQsIGJlYWtlckdsb3dDb2wsIGRhcmtCb29zdCAqIDAuOTIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoTC5iZWFrZXJYLCBMLmJlYWtlclksIEwuYmVha2VyUiAqIDAuOTUpO1xuICAgICAgZy5maWxsU3R5bGUoYmVha2VyR2xvd0NvbCwgZGFya0Jvb3N0ICogMC4yKTtcbiAgICAgIGcuZmlsbENpcmNsZShMLmJlYWtlclgsIEwuYmVha2VyWSwgTC5iZWFrZXJSICogMC43OCk7XG5cbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuY3VycmVudFJlY2lwZTtcbiAgICAgIGNvbnN0IG9yc0RvbmUgPSB0aGlzLm9yc0NvbXBsZXRlZCA+PSB0aGlzLmN1cnJlbnRSb3VuZC5vcnNSZWNpcGVzLmxlbmd0aDtcbiAgICAgIGlmICghb3JzRG9uZSkge1xuICAgICAgICBjb25zdCBkb3RSID0gTWF0aC5tYXgoNiwgTC5iZWFrZXJSICogMC4wNik7XG4gICAgICAgIGNvbnN0IHNwYWNpbmcgPSBkb3RSICogMi44O1xuICAgICAgICBjb25zdCBzYWx0Um93WSA9IEwuYmVha2VyWSAtIEwuYmVha2VyUiAqIDAuMjQ7XG4gICAgICAgIGNvbnN0IHNhbHRTdGFydFggPSBMLmJlYWtlclggLSAoKHRhcmdldC5zYWx0IC0gMSkgKiBzcGFjaW5nKSAqIDAuNTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0YXJnZXQuc2FsdDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgZmlsbGVkID0gaSA8IHRoaXMuc2FsdENvdW50O1xuICAgICAgICAgIGcubGluZVN0eWxlKDIuNSwgUEFMRVRURS5zYWx0Qmx1ZSwgZGFya0Jvb3N0ICogMC45NSk7XG4gICAgICAgICAgaWYgKGZpbGxlZCkge1xuICAgICAgICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS5zYWx0Qmx1ZSwgZGFya0Jvb3N0ICogMC45OCk7XG4gICAgICAgICAgICBnLmZpbGxDaXJjbGUoc2FsdFN0YXJ0WCArIGkgKiBzcGFjaW5nLCBzYWx0Um93WSwgZG90Uik7XG4gICAgICAgICAgfVxuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHNhbHRTdGFydFggKyBpICogc3BhY2luZywgc2FsdFJvd1ksIGRvdFIpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc3VnYXJSb3dZID0gTC5iZWFrZXJZICsgTC5iZWFrZXJSICogMC4xNDtcbiAgICAgICAgY29uc3Qgc3VnYXJTdGFydFggPSBMLmJlYWtlclggLSAoKHRhcmdldC5zdWdhciAtIDEpICogc3BhY2luZykgKiAwLjU7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0LnN1Z2FyOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBmaWxsZWQgPSBpIDwgdGhpcy5zdWdhckNvdW50O1xuICAgICAgICAgIGcubGluZVN0eWxlKDIuNSwgUEFMRVRURS5zdWdhckdvbGQsIGRhcmtCb29zdCAqIDAuOTUpO1xuICAgICAgICAgIGlmIChmaWxsZWQpIHtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUuc3VnYXJHb2xkLCBkYXJrQm9vc3QgKiAwLjk4KTtcbiAgICAgICAgICAgIGcuZmlsbENpcmNsZShzdWdhclN0YXJ0WCArIGkgKiBzcGFjaW5nLCBzdWdhclJvd1ksIGRvdFIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShzdWdhclN0YXJ0WCArIGkgKiBzcGFjaW5nLCBzdWdhclJvd1ksIGRvdFIpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE1pY3Jvc2NvcGUgY2VsbCB6b29tIGJpb2x1bWluZXNjZW50IHJpbmdcbiAgICAgIGcubGluZVN0eWxlKDMuNSwgYmVha2VyR2xvd0NvbCwgZGFya0Jvb3N0ICogMC44OCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShMLnNjb3BlWCwgTC5zY29wZVksIEwuc2NvcGVSKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSBzcGVlZCAqICgwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUpO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zNTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgcmFkaXVzOiAzICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICBnbG93OiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIHAuYWxwaGEgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzICogKDAuNSArIDAuNSAqIHAuYWxwaGEpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxhYmVscygpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmN1cnJlbnRSb3VuZDtcbiAgICB0aGlzLnBldHJpSGVhZGVyVGV4dC5zZXRUZXh0KGBWSVJBTCBESVNIICBcdTIwMjIgICR7dGhpcy52aXJ1c2VzQ2xlYXJlZH0vJHtjZmcudmlydXNlc1RhcmdldH0gQ0FHRURgKTtcblxuICAgIGNvbnN0IG9yc1RvdGFsID0gY2ZnLm9yc1JlY2lwZXMubGVuZ3RoO1xuICAgIGlmICh0aGlzLm9yc0NvbXBsZXRlZCA+PSBvcnNUb3RhbCkge1xuICAgICAgdGhpcy5iZWFrZXJIZWFkZXJUZXh0LnNldFRleHQoYE9SUyBCRUFLRVIgIFx1MjAyMiAgJHtvcnNUb3RhbH0vJHtvcnNUb3RhbH0gRE9ORSFgKTtcbiAgICAgIHRoaXMucmF0aW9UZXh0LnNldFRleHQoJ0hZRFJBVElPTiBMT0NLRUQgSU4hJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHJlYyA9IHRoaXMuY3VycmVudFJlY2lwZTtcbiAgICAgIHRoaXMuYmVha2VySGVhZGVyVGV4dC5zZXRUZXh0KGBPUlMgQkVBS0VSICBcdTIwMjIgIEJBVENIICR7dGhpcy5vcnNDb21wbGV0ZWQgKyAxfS8ke29yc1RvdGFsfWApO1xuICAgICAgdGhpcy5yYXRpb1RleHQuc2V0VGV4dChgTmErICR7dGhpcy5zYWx0Q291bnR9LyR7cmVjLnNhbHR9ICAgXHUyMDIyICAgR0xVICR7dGhpcy5zdWdhckNvdW50fS8ke3JlYy5zdWdhcn1gKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrUm91bmRXaW4oKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5jdXJyZW50Um91bmQ7XG4gICAgaWYgKHRoaXMudmlydXNlc0NsZWFyZWQgPj0gY2ZnLnZpcnVzZXNUYXJnZXQgJiYgdGhpcy5vcnNDb21wbGV0ZWQgPj0gY2ZnLm9yc1JlY2lwZXMubGVuZ3RoKSB7XG4gICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCkgKiAxMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGltZUJvbnVzO1xuICAgICAgdGhpcy5wb3dlckN1dEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kYXJrbmVzc0FscGhhID0gMDtcbiAgICAgIHRoaXMuZGFya25lc3NSZWN0LnNldEFscGhhKDApO1xuXG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHsgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSB9KTtcbiAgICAgIH1cblxuICAgICAgbGFiQXVkaW8ucGxheVNmeCgnc2Z4X2NoZWVyJyk7XG4gICAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA+PSBST1VORFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncm91bmRjbGVhcic7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucG93ZXJDdXRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmRhcmtuZXNzQWxwaGEgPSAwO1xuICAgIHRoaXMuZGFya25lc3NSZWN0LnNldEFscGhhKDApO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3NmeF93YXJuJyk7XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgeyBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlIH0pO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYSA9ICEhcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQ7IC8vIEF0dGFjaCBzb2FwXG4gICAgY29uc3QgeCA9ICEhcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQ7IC8vIFNhbHRcbiAgICBjb25zdCB5ID0gISFwYWQuYnV0dG9uc1szXT8ucHJlc3NlZDsgLy8gU3VnYXJcbiAgICBjb25zdCBiID0gISFwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZDsgLy8gUmluc2VcblxuICAgIGlmIChhICYmICF0aGlzLmdhbWVwYWRQcmV2QSkgdGhpcy5hdHRhY2hTb2FwQXV0bygpO1xuICAgIGlmICh4ICYmICF0aGlzLmdhbWVwYWRQcmV2WCkgdGhpcy5hZGRTYWx0KCk7XG4gICAgaWYgKHkgJiYgIXRoaXMuZ2FtZXBhZFByZXZZKSB0aGlzLmFkZFN1Z2FyKCk7XG4gICAgaWYgKGIgJiYgIXRoaXMuZ2FtZXBhZFByZXZCKSB0aGlzLnJpbnNlQmVha2VyKCk7XG5cbiAgICB0aGlzLmdhbWVwYWRQcmV2QSA9IGE7XG4gICAgdGhpcy5nYW1lcGFkUHJldlggPSB4O1xuICAgIHRoaXMuZ2FtZXBhZFByZXZZID0geTtcbiAgICB0aGlzLmdhbWVwYWRQcmV2QiA9IGI7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmN1cnJlbnRSb3VuZDtcbiAgICBjb25zdCByZWMgPSB0aGlzLmN1cnJlbnRSZWNpcGU7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHJvdW5kOiBjZmcucm91bmQsXG4gICAgICB0b3RhbFJvdW5kczogUk9VTkRTLmxlbmd0aCxcbiAgICAgIGh5ZHJhdGlvbjogdGhpcy5oeWRyYXRpb24sXG4gICAgICB0aW1lTGVmdDogdGhpcy50aW1lTGVmdCxcbiAgICAgIHZpcnVzZXNDbGVhcmVkOiB0aGlzLnZpcnVzZXNDbGVhcmVkLFxuICAgICAgdmlydXNlc1RhcmdldDogY2ZnLnZpcnVzZXNUYXJnZXQsXG4gICAgICBvcnNDb21wbGV0ZWQ6IHRoaXMub3JzQ29tcGxldGVkLFxuICAgICAgb3JzVGFyZ2V0OiBjZmcub3JzUmVjaXBlcy5sZW5ndGgsXG4gICAgICBzYWx0Q291bnQ6IHRoaXMuc2FsdENvdW50LFxuICAgICAgc3VnYXJDb3VudDogdGhpcy5zdWdhckNvdW50LFxuICAgICAgdGFyZ2V0U2FsdDogcmVjLnNhbHQsXG4gICAgICB0YXJnZXRTdWdhcjogcmVjLnN1Z2FyLFxuICAgICAgb3Ntb3RpY1N0YXRlOiB0aGlzLm9zbW90aWNTdGF0ZSxcbiAgICAgIHBvd2VyQ3V0QWN0aXZlOiB0aGlzLnBvd2VyQ3V0QWN0aXZlLFxuICAgICAgbXV0ZWQ6IGxhYkF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMubGF5b3V0Py5wZXRyaVggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5sYXlvdXQ/LnBldHJpWSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2UodGhpcy5nZXRTbmFwc2hvdCgpLCB0aGlzLmN1cnJlbnRSb3VuZC50aXRsZSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJvdW5kQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQQUxFVFRFID0ge1xuICBpbmtEYXJrOiAweDBmMzU0MixcbiAgdGVhbEdsb3c6IDB4MDBmNWM0LFxuICBzYWx0Qmx1ZTogMHgyOWM1ZmYsXG4gIHN1Z2FyR29sZDogMHhmZmM4M2QsXG4gIHZpcnVzQ29yYWw6IDB4ZmYzYjdmLFxuICBtaW50U3VjY2VzczogMHgzZGZmYjgsXG4gIHdhcm5SZWQ6IDB4ZmY0YjNlLFxuICB3YXRlckNsZWFyOiAweDYyZTVmNSxcbiAgZGFya25lc3M6IDB4MDYxMDIyLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IEFVRElPX1RSQUNLUyA9IHtcbiAgYmdtX2xhYjogJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycsXG4gIHNmeF9zbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicsXG4gIHNmeF9wb3A6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcC53YXYnLFxuICBzZnhfcG91cl9zYWx0OiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3VyX3NhbHQud2F2JyxcbiAgc2Z4X3BvdXJfc3VnYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3BvdXJfc3VnYXIud2F2JyxcbiAgc2Z4X2NoZWVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGVlci53YXYnLFxuICBzZnhfd2FybjogJ2Fzc2V0cy9hdWRpby9zZnhfd2Fybi53YXYnLFxuICBzZnhfcG93ZXJjdXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VyY3V0LndhdicsXG4gIHNmeF9wb3dlcm9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3dlcm9uLndhdicsXG4gIHNmeF9mbHVzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZmx1c2gud2F2JyxcbiAgc2Z4X2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFJPVU5EUzogUm91bmRDb25maWdbXSA9IFtcbiAge1xuICAgIHJvdW5kOiAxLFxuICAgIHRpdGxlOiAnTW9ybmluZyBDbGluaWMnLFxuICAgIHN1YnRpdGxlOiAnQ2FnZSAxIGxpcGlkIHZpcnVzIHdpdGggc29hcCBhbmQgbWl4IDEgZXhhY3QgMjoyIE9SUyBiYXRjaC4nLFxuICAgIHRpbWVMaW1pdDogNzUsXG4gICAgdmlydXNlc1RhcmdldDogMSxcbiAgICB2aXJ1c1Nsb3RzOiA0LFxuICAgIHZpcnVzU3BlZWQ6IDI4LFxuICAgIG9yc1JlY2lwZXM6IFt7IHNhbHQ6IDIsIHN1Z2FyOiAyIH1dLFxuICAgIHBvd2VyQ3V0czogW10sXG4gIH0sXG4gIHtcbiAgICByb3VuZDogMixcbiAgICB0aXRsZTogJ1N0b3JteSBPdXRicmVhaycsXG4gICAgc3VidGl0bGU6ICdXYXRjaCBmb3IgYSBzdWRkZW4gcG93ZXIgY3V0ISBSZWx5IG9uIGdsb3dpbmcgY2hlbWljYWwgY3Vlcy4nLFxuICAgIHRpbWVMaW1pdDogODAsXG4gICAgdmlydXNlc1RhcmdldDogMixcbiAgICB2aXJ1c1Nsb3RzOiA0LFxuICAgIHZpcnVzU3BlZWQ6IDM4LFxuICAgIG9yc1JlY2lwZXM6IFt7IHNhbHQ6IDMsIHN1Z2FyOiAzIH1dLFxuICAgIHBvd2VyQ3V0czogW3sgdHJpZ2dlckF0RWxhcHNlZDogMTQsIGR1cmF0aW9uOiA4IH1dLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDMsXG4gICAgdGl0bGU6ICdGaWVsZCBMYWIgUnVzaCcsXG4gICAgc3VidGl0bGU6ICcyIGxhcmdlciB2aXJ1c2VzICYgMiBPUlMgYmF0Y2hlcy4gS2VlcCBzb2RpdW0gYmFsYW5jZWQhJyxcbiAgICB0aW1lTGltaXQ6IDkwLFxuICAgIHZpcnVzZXNUYXJnZXQ6IDIsXG4gICAgdmlydXNTbG90czogNSxcbiAgICB2aXJ1c1NwZWVkOiA0NixcbiAgICBvcnNSZWNpcGVzOiBbXG4gICAgICB7IHNhbHQ6IDIsIHN1Z2FyOiAyIH0sXG4gICAgICB7IHNhbHQ6IDMsIHN1Z2FyOiAzIH0sXG4gICAgXSxcbiAgICBwb3dlckN1dHM6IFt7IHRyaWdnZXJBdEVsYXBzZWQ6IDE2LCBkdXJhdGlvbjogOSB9XSxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiA0LFxuICAgIHRpdGxlOiAnQmxhY2tvdXQgRW1lcmdlbmN5JyxcbiAgICBzdWJ0aXRsZTogJ0ZyZXF1ZW50IGdyaWQgZmFpbHVyZXMgXHUyMDE0IGZvbGxvdyBiaW9sdW1pbmVzY2VudCBjb2xvcnMgaW4gdGhlIGRhcmshJyxcbiAgICB0aW1lTGltaXQ6IDk1LFxuICAgIHZpcnVzZXNUYXJnZXQ6IDMsXG4gICAgdmlydXNTbG90czogNSxcbiAgICB2aXJ1c1NwZWVkOiA1NCxcbiAgICBvcnNSZWNpcGVzOiBbXG4gICAgICB7IHNhbHQ6IDMsIHN1Z2FyOiAzIH0sXG4gICAgICB7IHNhbHQ6IDMsIHN1Z2FyOiAzIH0sXG4gICAgXSxcbiAgICBwb3dlckN1dHM6IFtcbiAgICAgIHsgdHJpZ2dlckF0RWxhcHNlZDogMTAsIGR1cmF0aW9uOiA5IH0sXG4gICAgICB7IHRyaWdnZXJBdEVsYXBzZWQ6IDM2LCBkdXJhdGlvbjogOSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNSxcbiAgICB0aXRsZTogJ0dsb2JhbCBSZXNjdWUgRmluYWxlJyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBiaW9jaGVtaXN0IHRlc3Q6IDMgZm9ydGlmaWVkIHZpcnVzZXMgJiAyIGxhcmdlIDQ6NCBPUlMgbWl4ZXMhJyxcbiAgICB0aW1lTGltaXQ6IDExMCxcbiAgICB2aXJ1c2VzVGFyZ2V0OiAzLFxuICAgIHZpcnVzU2xvdHM6IDYsXG4gICAgdmlydXNTcGVlZDogNjIsXG4gICAgb3JzUmVjaXBlczogW1xuICAgICAgeyBzYWx0OiA0LCBzdWdhcjogNCB9LFxuICAgICAgeyBzYWx0OiA0LCBzdWdhcjogNCB9LFxuICAgIF0sXG4gICAgcG93ZXJDdXRzOiBbXG4gICAgICB7IHRyaWdnZXJBdEVsYXBzZWQ6IDEyLCBkdXJhdGlvbjogOSB9LFxuICAgICAgeyB0cmlnZ2VyQXRFbGFwc2VkOiA0MiwgZHVyYXRpb246IDEwIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTQVZFX0tFWSA9ICdtb2xlY3VsYXJfa2l0Y2hlbl9yZXNjdWVfdjEnO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IEFVRElPX1RSQUNLUyB9IGZyb20gJy4vY29uZmlnJztcblxuY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdta3JfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWdyLmxvYWQoQVVESU9fVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHZvaWQgdGhpcy5wcmVsb2FkKCkudGhlbigoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ21fbGFiJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBrZXlvZiB0eXBlb2YgQVVESU9fVFJBQ0tTLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25OZXh0Um91bmQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVQYXVzZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkT3ZlcmxheSB7XG4gIHByaXZhdGUgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb3VuZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoeWRyYXRpb25QY3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHlkcmF0aW9uQmFyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBhdXNlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc0hpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxEZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Nb2RhbFByaW1hcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYmFubmVyVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTY3JlZW46IHN0cmluZyA9ICcnO1xuICBwcml2YXRlIG1vZGFsQWN0aW9uOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5odWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgICB0aGlzLnJvdW5kRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykhO1xuICAgIHRoaXMuaHlkcmF0aW9uUGN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWh5ZHJhdGlvbi1wY3QnKSE7XG4gICAgdGhpcy5oeWRyYXRpb25CYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaHlkcmF0aW9uLWJhcicpITtcbiAgICB0aGlzLnRpbWVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJykhO1xuICAgIHRoaXMuc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykhO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudGl0bGVDb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktbW9kYWwnKSE7XG4gICAgdGhpcy5tb2RhbFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10YWcnKSE7XG4gICAgdGhpcy5tb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICAgIHRoaXMubW9kYWxEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWRlc2MnKSE7XG4gICAgdGhpcy5tb2RhbFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXRzJykhO1xuICAgIHRoaXMuYnRuTW9kYWxQcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1wcmltYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgJiBkcm9wIG9yIHRhcCBqYXJzIGFuZCBzb2FwIG1vbGVjdWxlcyB0byBtaXggYW5kIGN1cmUhJztcbiAgICB9XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTW9kYWxQcmltYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxBY3Rpb24pIHtcbiAgICAgICAgdGhpcy5tb2RhbEFjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG1hcmtSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBSZXNjdWUgTGFiJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93QmFubmVyKG1lc3NhZ2U6IHN0cmluZywgdmFyaWFudDogJ2luZm8nIHwgJ2RhbmdlcicgfCAnc3VjY2VzcycgfCAncG93ZXJjdXQnID0gJ2luZm8nLCBkdXJhdGlvbk1zID0gMjYwMCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc05hbWUgPSBgc2hvdyAke3ZhcmlhbnR9YDtcbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmJhbm5lclRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoc3RhdGU6IEdhbWVTbmFwc2hvdCwgcm91bmRUaXRsZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZ09yUGF1c2VkID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgfHwgc3RhdGUuc2NyZWVuID09PSAncGF1c2VkJztcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcblxuICAgIHRoaXMucm91bmRFbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnJvdW5kfS8ke3N0YXRlLnRvdGFsUm91bmRzfWA7XG4gICAgY29uc3QgaHlkUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHN0YXRlLmh5ZHJhdGlvbikpKTtcbiAgICB0aGlzLmh5ZHJhdGlvblBjdEVsLnRleHRDb250ZW50ID0gYCR7aHlkUGN0fSVgO1xuICAgIHRoaXMuaHlkcmF0aW9uQmFyRWwuc3R5bGUud2lkdGggPSBgJHtoeWRQY3R9JWA7XG4gICAgdGhpcy5oeWRyYXRpb25CYXJFbC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgaHlkUGN0IDw9IDM1IHx8IHN0YXRlLm9zbW90aWNTdGF0ZSA9PT0gJ3NhbHR5Jyk7XG5cbiAgICB0aGlzLnRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLmNlaWwoc3RhdGUudGltZUxlZnQpKX1zYDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZX1gO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHN0YXRlLm11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHN0YXRlLnNjcmVlbiA9PT0gJ3BhdXNlZCcgPyAnUExBWScgOiAnSUknO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gdGhpcy5sYXN0U2NyZWVuICYmIGlzUGxheWluZ09yUGF1c2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGFzdFNjcmVlbiA9IHN0YXRlLnNjcmVlbjtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5vcGVuTW9kYWwoXG4gICAgICAgICdMYWIgUGF1c2VkJyxcbiAgICAgICAgYENhc2UgJHtzdGF0ZS5yb3VuZH06ICR7cm91bmRUaXRsZSA/PyAnJ31gLFxuICAgICAgICAnVGFrZSBhIGJyZWF0aGVyISBZb3VyIHJlYWdlbnRzIGFuZCBwZXRyaSBkaXNoIGFyZSBzYWZlbHkgaGVsZCBpbiBzdGFzaXMuJyxcbiAgICAgICAgW1xuICAgICAgICAgIHsgbGFiZWw6ICdTY29yZScsIHZhbHVlOiBgJHtzdGF0ZS5zY29yZX1gIH0sXG4gICAgICAgICAgeyBsYWJlbDogJ0h5ZHJhdGlvbicsIHZhbHVlOiBgJHtoeWRQY3R9JWAgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnVGltZSBMZWZ0JywgdmFsdWU6IGAke01hdGguY2VpbChzdGF0ZS50aW1lTGVmdCl9c2AgfSxcbiAgICAgICAgXSxcbiAgICAgICAgJ1Jlc3VtZSBMYWInLFxuICAgICAgICAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVBhdXNlKCksXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2NyZWVuID09PSAncm91bmRjbGVhcicpIHtcbiAgICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgICAnUGF0aWVudCBTdGFiaWxpemVkIScsXG4gICAgICAgIGBDYXNlICR7c3RhdGUucm91bmR9IENsZWFyZWRgLFxuICAgICAgICAnU29hcCBtaWNlbGxlcyB0b3JlIG9wZW4gZXZlcnkgdmlyYWwgbGlwaWQgY29hdCBhbmQgeW91ciBleGFjdCAxOjEgT1JTIG1peCB1bmxvY2tlZCByYXBpZCBjZWxsdWxhciBoeWRyYXRpb24hJyxcbiAgICAgICAgW1xuICAgICAgICAgIHsgbGFiZWw6ICdTY29yZScsIHZhbHVlOiBgJHtzdGF0ZS5zY29yZX1gIH0sXG4gICAgICAgICAgeyBsYWJlbDogJ0h5ZHJhdGlvbicsIHZhbHVlOiBgJHtoeWRQY3R9JWAgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnVGltZSBCb251cycsIHZhbHVlOiBgKyR7TWF0aC5jZWlsKHN0YXRlLnRpbWVMZWZ0KSAqIDEwfWAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgYFN0YXJ0IENhc2UgJHtzdGF0ZS5yb3VuZCArIDF9YCxcbiAgICAgICAgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25OZXh0Um91bmQoKSxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IHJlYXNvbiA9XG4gICAgICAgIHN0YXRlLmh5ZHJhdGlvbiA8PSAwXG4gICAgICAgICAgPyAnUGF0aWVudCBoeWRyYXRpb24gZHJvcHBlZCB0byBjcml0aWNhbCBsZXZlbHMuIFdhdGNoIG91dCBmb3IgaHlwZXJ0b25pYyAodG9vIHNhbHR5KSBtaXhlcyBhbmQgbGluZ2VyaW5nIHZpcnVzZXMhJ1xuICAgICAgICAgIDogJ1RpbWUgcmFuIG91dCBiZWZvcmUgYWxsIHZpcnVzZXMgd2VyZSBjYWdlZCBhbmQgT1JTIGJhdGNoZXMgY29tcGxldGVkLic7XG4gICAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgICAgJ0VtZXJnZW5jeSBBbGVydCcsXG4gICAgICAgICdQYXRpZW50IE5lZWRzIFJldHJ5JyxcbiAgICAgICAgcmVhc29uLFxuICAgICAgICBbXG4gICAgICAgICAgeyBsYWJlbDogJ1JlYWNoZWQnLCB2YWx1ZTogYENhc2UgJHtzdGF0ZS5yb3VuZH1gIH0sXG4gICAgICAgICAgeyBsYWJlbDogJ1Njb3JlJywgdmFsdWU6IGAke3N0YXRlLnNjb3JlfWAgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnQmVzdCcsIHZhbHVlOiBgJHtzdGF0ZS5oaWdoU2NvcmV9YCB9LFxuICAgICAgICBdLFxuICAgICAgICAnVHJ5IEFnYWluJyxcbiAgICAgICAgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCksXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgICAnR2xvYmFsIEhlYWx0aCBIZXJvIScsXG4gICAgICAgICdBbGwgNSBDYXNlcyBSZXNjdWVkIScsXG4gICAgICAgICdZb3UgbWFzdGVyZWQgYW1waGlwaGlsaWMgc29hcCBwaHlzaWNzIGFuZCBleGFjdCBzb2RpdW0tZ2x1Y29zZSBPcmFsIFJlaHlkcmF0aW9uIFRoZXJhcHkgXHUyMDE0IGV2ZW4gdGhyb3VnaCBzdWRkZW4gbGFiIGJsYWNrb3V0cyEnLFxuICAgICAgICBbXG4gICAgICAgICAgeyBsYWJlbDogJ0ZpbmFsIFNjb3JlJywgdmFsdWU6IGAke3N0YXRlLnNjb3JlfWAgfSxcbiAgICAgICAgICB7IGxhYmVsOiAnQmVzdCBTY29yZScsIHZhbHVlOiBgJHtzdGF0ZS5oaWdoU2NvcmV9YCB9LFxuICAgICAgICAgIHsgbGFiZWw6ICdDYXNlcyBTYXZlZCcsIHZhbHVlOiBgJHtzdGF0ZS50b3RhbFJvdW5kc30vJHtzdGF0ZS50b3RhbFJvdW5kc31gIH0sXG4gICAgICAgIF0sXG4gICAgICAgICdQbGF5IEFnYWluJyxcbiAgICAgICAgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCksXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxBY3Rpb24gPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKFxuICAgIHRhZzogc3RyaW5nLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgZGVzYzogc3RyaW5nLFxuICAgIHN0YXRzOiBBcnJheTx7IGxhYmVsOiBzdHJpbmc7IHZhbHVlOiBzdHJpbmcgfT4sXG4gICAgYnV0dG9uTGFiZWw6IHN0cmluZyxcbiAgICBhY3Rpb246ICgpID0+IHZvaWQsXG4gICk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxUYWcudGV4dENvbnRlbnQgPSB0YWc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5tb2RhbERlc2MudGV4dENvbnRlbnQgPSBkZXNjO1xuICAgIHRoaXMubW9kYWxTdGF0cy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc3RhdHMpIHtcbiAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYm94LmNsYXNzTmFtZSA9ICdzdGF0LWJveCc7XG4gICAgICBib3guaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+JHtzLmxhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cImh1ZC12YWxcIj4ke3MudmFsdWV9PC9zcGFuPmA7XG4gICAgICB0aGlzLm1vZGFsU3RhdHMuYXBwZW5kQ2hpbGQoYm94KTtcbiAgICB9XG4gICAgdGhpcy5idG5Nb2RhbFByaW1hcnkudGV4dENvbnRlbnQgPSBidXR0b25MYWJlbDtcbiAgICB0aGlzLm1vZGFsQWN0aW9uID0gYWN0aW9uO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7OztBQ3RLTyxNQUFNLFVBQVU7QUFBQSxJQUNyQixTQUFTO0FBQUEsSUFDVCxVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsSUFDWCxZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFDYixTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsRUFDWjtBQUVPLE1BQU0sZUFBZTtBQUFBLElBQzFCLFNBQVM7QUFBQSxJQUNULFVBQVU7QUFBQSxJQUNWLFNBQVM7QUFBQSxJQUNULGVBQWU7QUFBQSxJQUNmLGdCQUFnQjtBQUFBLElBQ2hCLFdBQVc7QUFBQSxJQUNYLFVBQVU7QUFBQSxJQUNWLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLFdBQVc7QUFBQSxJQUNYLFdBQVc7QUFBQSxFQUNiO0FBRU8sTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixZQUFZLENBQUMsRUFBRSxNQUFNLEdBQUcsT0FBTyxFQUFFLENBQUM7QUFBQSxNQUNsQyxXQUFXLENBQUM7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osWUFBWSxDQUFDLEVBQUUsTUFBTSxHQUFHLE9BQU8sRUFBRSxDQUFDO0FBQUEsTUFDbEMsV0FBVyxDQUFDLEVBQUUsa0JBQWtCLElBQUksVUFBVSxFQUFFLENBQUM7QUFBQSxJQUNuRDtBQUFBLElBQ0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxRQUNWLEVBQUUsTUFBTSxHQUFHLE9BQU8sRUFBRTtBQUFBLFFBQ3BCLEVBQUUsTUFBTSxHQUFHLE9BQU8sRUFBRTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxXQUFXLENBQUMsRUFBRSxrQkFBa0IsSUFBSSxVQUFVLEVBQUUsQ0FBQztBQUFBLElBQ25EO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLFFBQ1YsRUFBRSxNQUFNLEdBQUcsT0FBTyxFQUFFO0FBQUEsUUFDcEIsRUFBRSxNQUFNLEdBQUcsT0FBTyxFQUFFO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULEVBQUUsa0JBQWtCLElBQUksVUFBVSxFQUFFO0FBQUEsUUFDcEMsRUFBRSxrQkFBa0IsSUFBSSxVQUFVLEVBQUU7QUFBQSxNQUN0QztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsUUFDVixFQUFFLE1BQU0sR0FBRyxPQUFPLEVBQUU7QUFBQSxRQUNwQixFQUFFLE1BQU0sR0FBRyxPQUFPLEVBQUU7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsRUFBRSxrQkFBa0IsSUFBSSxVQUFVLEVBQUU7QUFBQSxRQUNwQyxFQUFFLGtCQUFrQixJQUFJLFVBQVUsR0FBRztBQUFBLE1BQ3ZDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFdBQVc7OztBQ3JCeEIsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDemJBLE1BQU0sV0FBTixNQUFlO0FBQUEsSUFDTDtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsaUJBQXVDO0FBQUEsSUFDdkMsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLE1BQU0sWUFBWTtBQUFBLFFBQ3JCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxVQUF5QjtBQUM5QixVQUFJLEtBQUssT0FBUSxRQUFPLFFBQVEsUUFBUTtBQUN4QyxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsYUFBSyxpQkFBaUIsS0FBSyxJQUFJLEtBQUssWUFBWSxFQUFFLEtBQUssTUFBTTtBQUMzRCxlQUFLLFNBQVM7QUFBQSxRQUNoQixDQUFDO0FBQUEsTUFDSDtBQUNBLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLElBQUksT0FBTztBQUNoQixXQUFLLEtBQUssUUFBUSxFQUFFLEtBQUssTUFBTTtBQUM3QixZQUFJLENBQUMsS0FBSyxZQUFZO0FBQ3BCLGVBQUssYUFBYTtBQUNsQixlQUFLLElBQUksUUFBUSxXQUFXLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFFBQ3ZFO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sUUFBUSxLQUFnQyxNQUFrRTtBQUMvRyxXQUFLLElBQUksT0FBTztBQUNoQixXQUFLLElBQUksUUFBUSxLQUFLLElBQUk7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsYUFBTyxLQUFLLElBQUksV0FBVztBQUFBLElBQzdCO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUFXLElBQUksU0FBUzs7O0FKK0I5QixNQUFNLFdBQU4sY0FBdUIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDakM7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0Esa0JBQThDLENBQUM7QUFBQSxJQUMvQyxjQUEyQyxDQUFDO0FBQUE7QUFBQSxJQUc1QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxXQUErQztBQUFBLElBQy9DLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGFBQThDO0FBQUEsSUFDOUMsZUFBOEI7QUFBQSxJQUM5QixpQkFBaUI7QUFBQTtBQUFBLElBR2pCLFNBQXNCO0FBQUEsSUFDdEIsYUFBYTtBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBLElBQ1osUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsZUFBZTtBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsaUJBQWlCO0FBQUEsSUFDakIsYUFBYTtBQUFBLElBQ2IsVUFBeUIsQ0FBQztBQUFBLElBRTFCLGVBQWU7QUFBQSxJQUNmLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGVBQTZCO0FBQUEsSUFDN0IsaUJBQWtDLENBQUM7QUFBQSxJQUNuQyxvQkFBb0I7QUFBQSxJQUNwQixlQUFlO0FBQUE7QUFBQSxJQUdmLHFCQUFrQyxvQkFBSSxJQUFJO0FBQUEsSUFDMUMsaUJBQWlCO0FBQUEsSUFDakIsZ0JBQWdCO0FBQUEsSUFDaEIsb0JBQW9CO0FBQUEsSUFDcEIsZ0JBQWdCO0FBQUE7QUFBQSxJQUdoQixZQUFnQyxDQUFDO0FBQUEsSUFDakMsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBRXZCLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxXQUFXLENBQUM7QUFBQSxJQUMzQjtBQUFBLElBRU8sU0FBUyxPQUE0QjtBQUMxQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLEtBQUssTUFBTSxhQUFhLGtDQUFrQztBQUMvRCxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUMvRCxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQ25FLFdBQUssS0FBSyxNQUFNLFlBQVksNkJBQTZCO0FBQ3pELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxZQUFZLGVBQWUsc0NBQXNDO0FBQUEsUUFDekUsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFNBQWU7QUFFcEIsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxZQUFZLENBQUM7QUFDbEIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLGtCQUFrQixDQUFDO0FBQ3hCLFdBQUssY0FBYyxDQUFDO0FBQ3BCLFdBQUssV0FBVztBQUNoQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUTtBQUNiLFdBQUssWUFBWTtBQUNqQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGdCQUFnQjtBQUdyQixXQUFLLFVBQWtDLFVBQVUsRUFBRSxXQUFXLEVBQUUsQ0FBQyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pGLFlBQUksU0FBUyxPQUFPLE1BQU0sY0FBYyxVQUFVO0FBQ2hELGVBQUssWUFBWSxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sU0FBUztBQUN6RCxlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsV0FBVyxFQUFFLFNBQVMsQ0FBQztBQUczRCxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHOUMsV0FBSyxjQUFjLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxZQUFZLEVBQUUsU0FBUyxDQUFDO0FBQ2hFLFdBQUssZUFBZSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsWUFBWSxFQUFFLFNBQVMsQ0FBQztBQUdqRSxXQUFLLGtCQUFrQixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUd0RCxXQUFLLGdCQUFnQixLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsVUFBVSxFQUFFLFNBQVMsRUFBRTtBQUNqRSxXQUFLLGlCQUFpQixLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsV0FBVyxFQUFFLFNBQVMsRUFBRTtBQUVuRSxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLElBQUksS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGVBQWUsRUFBRSxTQUFTLEVBQUU7QUFDM0QsYUFBSyxnQkFBZ0IsS0FBSyxDQUFDO0FBQUEsTUFDN0I7QUFHQSxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDL0MsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxlQUFlLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDaEUsYUFBSyxZQUFZLEtBQUssSUFBSTtBQUFBLE1BQzVCO0FBR0EsWUFBTSxhQUFzRDtBQUFBLFFBQzFELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLFFBQ2pCLE9BQU87QUFBQSxNQUNUO0FBQ0EsWUFBTSxXQUFvRDtBQUFBLFFBQ3hELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLFFBQ2pCLE9BQU87QUFBQSxNQUNUO0FBRUEsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLG9CQUFvQixVQUFVLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQ3JHLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxpQ0FBaUMsUUFBUSxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUM5RyxXQUFLLG1CQUFtQixLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcscUJBQXFCLFVBQVUsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDdkcsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyw0QkFBdUI7QUFBQSxRQUMxRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQzdCLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsY0FBYyxRQUFRLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQ3ZGLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsZUFBZSxRQUFRLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQ3pGLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsU0FBUztBQUFBLFFBQzdDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDN0IsV0FBSyxhQUFhLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxhQUFhO0FBQUEsUUFDakQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUc3QixXQUFLLFFBQVEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHNUMsV0FBSyxlQUFlLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxLQUFLLEtBQUssUUFBUSxVQUFVLENBQUMsRUFBRSxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUUsRUFBRSxTQUFTLENBQUM7QUFHaEgsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBRzlDLFdBQUssY0FBYyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUN0RCxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssY0FBYyxJQUFJO0FBQy9DLFdBQUssT0FBTyxLQUFLLGNBQUFBLFFBQU8sT0FBTyxPQUFPLFVBQVUsS0FBSyxnQkFBZ0IsSUFBSTtBQUd6RSxXQUFLLFVBQVU7QUFHZixXQUFLLFdBQVcsR0FBRyxFQUFFO0FBQ3JCLFdBQUssYUFBYTtBQUVsQixVQUFJLEtBQUssT0FBTztBQUNkLGFBQUssTUFBTSxRQUFRO0FBQ25CLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFBQSxJQUNsRDtBQUFBLElBRVEsYUFBYSxVQUFxQztBQUN4RCxVQUFJLENBQUMsS0FBSyxXQUFXLENBQUMsS0FBSyxRQUFRLE1BQU87QUFDMUMsV0FBSyxjQUFjLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxJQUNwRDtBQUFBLElBRVEsY0FBYyxHQUFXLEdBQWlCO0FBQ2hELFlBQU0sYUFBYSxJQUFJLElBQUk7QUFDM0IsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ25ELFlBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxJQUFJLFVBQVUsRUFBRTtBQUM1QyxZQUFNLFVBQVU7QUFFaEIsVUFBSSxRQUFnQixRQUFnQjtBQUNwQyxVQUFJLFdBQW1CLFdBQW1CLFdBQW1CO0FBQzdELFVBQUksU0FBaUIsU0FBaUI7QUFDdEMsVUFBSSxRQUFnQixRQUFnQjtBQUNwQyxVQUFJLE9BQWUsT0FBZSxRQUFnQixRQUFnQjtBQUNsRSxVQUFJLFFBQWdCLFFBQWdCLFFBQWdCO0FBRXBELFVBQUksQ0FBQyxZQUFZO0FBRWYsY0FBTSxjQUFjLElBQUk7QUFDeEIsY0FBTSxlQUFlLElBQUk7QUFDekIsaUJBQVMsS0FBSyxJQUFJLElBQUksT0FBTyxRQUFRLE1BQU0sR0FBRztBQUM5QyxpQkFBUztBQUNULGlCQUFTLFVBQVUsUUFBUTtBQUUzQixvQkFBWSxLQUFLLElBQUksSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLFNBQVMsR0FBRyxDQUFDO0FBQzFELG9CQUFZLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxDQUFDO0FBQ3BELG9CQUFZO0FBQ1osb0JBQVksS0FBSyxJQUFJLElBQUksWUFBWSxNQUFNLElBQUksU0FBUyxTQUFTLFlBQVksSUFBSTtBQUVqRixrQkFBVSxLQUFLLElBQUksSUFBSSxPQUFPLFFBQVEsTUFBTSxHQUFHO0FBQy9DLGtCQUFVLGVBQWUsVUFBVTtBQUNuQyxrQkFBVSxVQUFVLFFBQVE7QUFFNUIsaUJBQVMsS0FBSyxJQUFJLFVBQVUsTUFBTSxJQUFJLE9BQU8sRUFBRTtBQUMvQyxpQkFBUyxLQUFLLElBQUksSUFBSSxTQUFTLElBQUksVUFBVSxVQUFVLFNBQVMsSUFBSTtBQUNwRSxpQkFBUyxVQUFVLFVBQVU7QUFFN0IsZUFBTyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxRQUFRLE9BQU8sSUFBSSxLQUFLLENBQUM7QUFDMUQsY0FBTSxVQUFVLEtBQUssSUFBSSxJQUFJLE9BQU8sSUFBSSxVQUFVLFVBQVUsT0FBTyxJQUFJO0FBQ3ZFLGdCQUFRLGVBQWUsT0FBTztBQUM5QixnQkFBUTtBQUNSLGlCQUFTLGVBQWUsT0FBTztBQUMvQixpQkFBUztBQUVULGlCQUFTLEtBQUssSUFBSSxJQUFJLE9BQU8sSUFBSTtBQUNqQyxpQkFBUyxLQUFLLElBQUksSUFBSSxPQUFPLEdBQUc7QUFDaEMsaUJBQVMsS0FBSyxJQUFJLElBQUksU0FBUyxNQUFNLElBQUksU0FBUyxPQUFPLFNBQVMsSUFBSTtBQUN0RSxpQkFBUztBQUFBLE1BQ1gsT0FBTztBQUVMLGlCQUFTLEtBQUssSUFBSSxJQUFJLEtBQU0sUUFBUSxPQUFPLEdBQUc7QUFDOUMsaUJBQVMsSUFBSTtBQUNiLGlCQUFTLFVBQVUsUUFBUTtBQUUzQixvQkFBWSxLQUFLLElBQUksSUFBSSxNQUFNLEdBQUc7QUFDbEMsb0JBQVk7QUFDWixvQkFBWSxJQUFJO0FBQ2hCLG9CQUFZLFNBQVMsU0FBUztBQUU5QixrQkFBVSxLQUFLLElBQUksSUFBSSxNQUFNLFFBQVEsT0FBTyxHQUFHO0FBQy9DLGtCQUFVLElBQUk7QUFDZCxrQkFBVSxVQUFVLFFBQVE7QUFFNUIsaUJBQVMsS0FBSyxJQUFJLFVBQVUsTUFBTSxFQUFFO0FBQ3BDLGlCQUFTLEtBQUssSUFBSSxJQUFJLFNBQVMsSUFBSSxVQUFVLFVBQVUsU0FBUyxJQUFJO0FBQ3BFLGlCQUFTO0FBRVQsZUFBTyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssQ0FBQztBQUMzQyxjQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksT0FBTyxJQUFJLFVBQVUsVUFBVSxPQUFPLElBQUk7QUFDdkUsZ0JBQVEsSUFBSTtBQUNaLGdCQUFRO0FBQ1IsaUJBQVMsSUFBSTtBQUNiLGlCQUFTO0FBQ1QsaUJBQVM7QUFDVCxpQkFBUztBQUNULGlCQUFTLElBQUk7QUFDYixpQkFBUztBQUFBLE1BQ1g7QUFFQSxXQUFLLFNBQVM7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUdBLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksSUFBSTtBQUMzQyxXQUFLLFFBQVEsWUFBWSxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsU0FBUyxPQUFPO0FBRzNELFdBQUssWUFBWSxZQUFZLFFBQVEsTUFBTSxFQUFFLFNBQVUsU0FBUyxPQUFRLEdBQUc7QUFDM0UsV0FBSyxhQUFhLFlBQVksU0FBUyxPQUFPLEVBQUUsU0FBVSxVQUFVLE1BQU8sR0FBRztBQUU5RSxXQUFLLGNBQWMsWUFBWSxPQUFPLEtBQUssRUFBRSxTQUFVLE9BQU8sT0FBUSxHQUFHO0FBQ3pFLFdBQUssZUFBZSxZQUFZLFFBQVEsTUFBTSxFQUFFLFNBQVUsT0FBTyxPQUFRLEdBQUc7QUFHNUUsWUFBTSxZQUFZLEtBQUssSUFBSSxNQUFPLFlBQVksT0FBUSxHQUFHO0FBQ3pELGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxnQkFBZ0IsUUFBUSxLQUFLO0FBQ3BELGNBQU0sVUFBVSxJQUFJLE1BQU0sWUFBWTtBQUN0QyxhQUFLLGdCQUFnQixDQUFDLEVBQ25CLFlBQVksWUFBWSxRQUFRLFlBQVksQ0FBQyxFQUM3QyxTQUFTLFNBQVMsRUFDbEIsU0FBUyxNQUFNLElBQUksRUFBRTtBQUFBLE1BQzFCO0FBR0EsWUFBTSxZQUFhLFNBQVMsT0FBUTtBQUNwQyxZQUFNLGNBQWM7QUFBQSxRQUNsQixFQUFFLElBQUksQ0FBQyxTQUFTLE1BQU0sSUFBSSxTQUFTLEtBQUs7QUFBQSxRQUN4QyxFQUFFLElBQUksU0FBUyxNQUFNLElBQUksU0FBUyxLQUFLO0FBQUEsUUFDdkMsRUFBRSxJQUFJLEdBQUcsSUFBSSxDQUFDLFNBQVMsS0FBSztBQUFBLE1BQzlCO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELGFBQUssWUFBWSxDQUFDLEVBQ2YsWUFBWSxTQUFTLFlBQVksQ0FBQyxFQUFFLElBQUksU0FBUyxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQ2xFLFNBQVMsU0FBUztBQUFBLE1BQ3ZCO0FBR0EsWUFBTSxZQUFZLElBQUksTUFBTSxPQUFPO0FBQ25DLFdBQUssZ0JBQWdCLFlBQVksUUFBUSxTQUFTLFNBQVMsRUFBRSxFQUFFLFNBQVMsU0FBUztBQUNqRixXQUFLLGNBQWMsWUFBWSxXQUFXLFlBQVksWUFBWSxNQUFNLEVBQUUsRUFBRSxTQUFTLFNBQVM7QUFDOUYsV0FBSyxpQkFBaUIsWUFBWSxTQUFTLFVBQVUsVUFBVSxFQUFFLEVBQUUsU0FBUyxTQUFTO0FBQ3JGLFdBQUssVUFBVSxZQUFZLFNBQVMsVUFBVSxVQUFVLElBQUksRUFBRSxTQUFTLFNBQVM7QUFDaEYsV0FBSyxVQUFVLFlBQVksT0FBTyxRQUFRLE9BQU8sRUFBRSxFQUFFLFNBQVMsU0FBUztBQUN2RSxXQUFLLFdBQVcsWUFBWSxRQUFRLFNBQVMsT0FBTyxFQUFFLEVBQUUsU0FBUyxTQUFTO0FBQzFFLFdBQUssV0FBVyxZQUFZLFFBQVEsTUFBTSxFQUFFLFNBQVMsU0FBUztBQUM5RCxXQUFLLFdBQVcsWUFBWSxRQUFRLFNBQVMsU0FBUyxFQUFFLEVBQUUsU0FBUyxTQUFTO0FBRzVFLFdBQUssYUFBYSxZQUFZLEdBQUcsQ0FBQyxFQUFFLGVBQWUsR0FBRyxDQUFDO0FBR3ZELGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEVBQUUsSUFBSTtBQUNqQixjQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksU0FBUyxPQUFPLEVBQUUsTUFBTTtBQUNsRCxjQUFNLE9BQU8sS0FBSyxNQUFNLElBQUksRUFBRTtBQUM5QixZQUFJLE9BQU8sTUFBTTtBQUNmLFlBQUUsSUFBSSxTQUFVLE1BQU0sUUFBUSxLQUFNO0FBQ3BDLFlBQUUsSUFBSSxTQUFVLE1BQU0sUUFBUSxLQUFNO0FBQUEsUUFDdEM7QUFDQSxVQUFFLFNBQVMsS0FBSyxJQUFJLFNBQVMsTUFBTSxFQUFFO0FBQ3JDLFVBQUUsT0FBTyxTQUFVLEVBQUUsU0FBUyxPQUFRLEdBQUc7QUFBQSxNQUMzQztBQUVBLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsUUFBRSxVQUFVLFVBQVUsSUFBSTtBQUMxQixRQUFFLFVBQVUsS0FBSyxTQUFVLEdBQUc7QUFDOUIsUUFBRTtBQUFBLFFBQ0EsRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUFBLFFBQzVCLEVBQUUsWUFBWSxFQUFFLFlBQVk7QUFBQSxRQUM1QixFQUFFO0FBQUEsUUFDRixFQUFFO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxRQUFFO0FBQUEsUUFDQSxFQUFFLFlBQVksRUFBRSxZQUFZO0FBQUEsUUFDNUIsRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUFBLFFBQzVCLEVBQUU7QUFBQSxRQUNGLEVBQUU7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFFBQUUsVUFBVSxTQUFVLElBQUk7QUFDMUIsUUFBRSxVQUFVLEdBQUcsU0FBVSxDQUFDO0FBQzFCLFFBQUUsZ0JBQWdCLEVBQUUsU0FBUyxFQUFFLFNBQVMsS0FBSyxFQUFFLFNBQVMsRUFBRSxTQUFTLEtBQUssRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFO0FBQzlGLFFBQUUsa0JBQWtCLEVBQUUsU0FBUyxFQUFFLFNBQVMsS0FBSyxFQUFFLFNBQVMsRUFBRSxTQUFTLEtBQUssRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFO0FBQUEsSUFDbEc7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLGlCQUFTLGtCQUFrQjtBQUUzQixjQUFNLEVBQUUsR0FBRyxFQUFFLElBQUk7QUFDakIsY0FBTSxJQUFJLEtBQUs7QUFHZixZQUNFLEtBQUssSUFBSSxJQUFJLEVBQUUsTUFBTSxLQUFLLEVBQUUsU0FBUyxRQUNyQyxLQUFLLElBQUksSUFBSSxFQUFFLE1BQU0sS0FBSyxFQUFFLFNBQVMsTUFDckM7QUFDQSxlQUFLLFlBQVk7QUFDakI7QUFBQSxRQUNGO0FBR0EsWUFDRSxLQUFLLElBQUksSUFBSSxFQUFFLFNBQVMsS0FBSyxFQUFFLFlBQVksUUFDM0MsS0FBSyxJQUFJLElBQUksRUFBRSxTQUFTLEtBQUssRUFBRSxZQUFZLE1BQzNDO0FBQ0EsZUFBSyxVQUFVLFFBQVEsR0FBRyxDQUFDO0FBQzNCO0FBQUEsUUFDRjtBQUdBLFlBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxHQUFHLEdBQUcsRUFBRSxPQUFPLEVBQUUsS0FBSyxLQUFLLEVBQUUsT0FBTyxNQUFNO0FBQ3pFLGVBQUssVUFBVSxRQUFRLEdBQUcsQ0FBQztBQUMzQjtBQUFBLFFBQ0Y7QUFHQSxZQUFJLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsR0FBRyxHQUFHLEVBQUUsUUFBUSxFQUFFLE1BQU0sS0FBSyxFQUFFLE9BQU8sTUFBTTtBQUMzRSxlQUFLLFVBQVUsU0FBUyxHQUFHLENBQUM7QUFDNUI7QUFBQSxRQUNGO0FBR0EsbUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsY0FBSSxDQUFDLEVBQUUsV0FBVyxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDLEtBQUssRUFBRSxTQUFTLE1BQU07QUFDakYsaUJBQUssa0JBQWtCLENBQUM7QUFDeEI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLEtBQUssYUFBYSxPQUFRO0FBQzlCLGFBQUssUUFBUSxRQUFRO0FBQ3JCLGFBQUssUUFBUSxRQUFRO0FBRXJCLFlBQUksS0FBSyxZQUFZO0FBQ25CLGVBQUssV0FBVyxZQUFZLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFBQSxRQUNwRDtBQUVBLFlBQUksS0FBSyxhQUFhLFFBQVE7QUFDNUIsZUFBSyxzQkFBc0IsS0FBSyxPQUFPLEtBQUssS0FBSztBQUFBLFFBQ25EO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxDQUFDLFlBQWtDO0FBQzVELFlBQUksS0FBSyxhQUFhLE9BQVE7QUFDOUIsY0FBTSxRQUFRLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsS0FBSyxZQUFZLEtBQUssWUFBWSxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQ2pHLGNBQU0sT0FBTyxLQUFLO0FBQ2xCLGFBQUssUUFBUTtBQUViLFlBQUksS0FBSyxXQUFXLFVBQVc7QUFFL0IsY0FBTSxJQUFJLEtBQUs7QUFDZixZQUFJLFNBQVMsUUFBUTtBQUNuQixjQUFJLEtBQUssaUJBQWlCLE1BQU07QUFDOUIsa0JBQU0sU0FBUyxLQUFLLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssZ0JBQWdCLENBQUMsRUFBRSxPQUFPO0FBQ2hGLGdCQUFJLFFBQVE7QUFDVixtQkFBSyxrQkFBa0IsUUFBUSxLQUFLLGNBQWM7QUFDbEQ7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUVBLGNBQUksUUFBUSxJQUFJO0FBQ2QsaUJBQUssZUFBZTtBQUFBLFVBQ3RCO0FBQUEsUUFDRixXQUFXLFNBQVMsUUFBUTtBQUMxQixnQkFBTSxhQUFhLGNBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsUUFBUSxHQUFHLFFBQVEsR0FBRyxFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQzFGLGNBQUksY0FBYyxFQUFFLFVBQVUsUUFBUSxRQUFRLElBQUk7QUFDaEQsaUJBQUssUUFBUTtBQUFBLFVBQ2Y7QUFBQSxRQUNGLFdBQVcsU0FBUyxTQUFTO0FBQzNCLGdCQUFNLGFBQWEsY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxRQUFRLEdBQUcsUUFBUSxHQUFHLEVBQUUsU0FBUyxFQUFFLE9BQU87QUFDMUYsY0FBSSxjQUFjLEVBQUUsVUFBVSxRQUFRLFFBQVEsSUFBSTtBQUNoRCxpQkFBSyxTQUFTO0FBQUEsVUFDaEI7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBR0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxlQUFlLE1BQU07QUFDM0MsWUFBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFFBQVE7QUFBQSxNQUM5QyxDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxlQUFlLE1BQU07QUFDM0MsWUFBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFNBQVM7QUFBQSxNQUMvQyxDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxhQUFhLE1BQU07QUFDekMsWUFBSSxLQUFLLFdBQVcsVUFBVyxNQUFLLFlBQVk7QUFBQSxNQUNsRCxDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTTtBQUM3QyxZQUFJLEtBQUssV0FBVyxVQUFXLE1BQUssZUFBZTtBQUFBLE1BQ3JELENBQUM7QUFDRCxXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTSxLQUFLLFlBQVksQ0FBQztBQUM3RCxXQUFLLE1BQU0sVUFBVSxHQUFHLGVBQWUsTUFBTSxLQUFLLFlBQVksQ0FBQztBQUMvRCxXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUFBLElBQzlEO0FBQUEsSUFFUSxVQUFVLE1BQWlDLEdBQVcsR0FBaUI7QUFDN0UsV0FBSyxXQUFXO0FBQ2hCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssaUJBQWlCO0FBRXRCLGVBQVMsUUFBUSxhQUFhLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFFOUMsVUFBSSxTQUFTLFFBQVE7QUFDbkIsYUFBSyxhQUFhLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQUEsTUFDcEYsV0FBVyxTQUFTLFFBQVE7QUFDMUIsYUFBSyxhQUFhLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxVQUFVLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQUEsTUFDL0UsT0FBTztBQUNMLGFBQUssYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsV0FBVyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUFBLE1BQ2hGO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBZ0I7QUFDdEIsV0FBSyxXQUFXO0FBQ2hCLFVBQUksS0FBSyxZQUFZO0FBQ25CLGFBQUssV0FBVyxRQUFRO0FBQ3hCLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLEdBQVcsR0FBaUI7QUFDeEQsVUFBSSxZQUFnQztBQUNwQyxVQUFJLFdBQVc7QUFDZixpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixZQUFJLEVBQUUsUUFBUztBQUNmLGNBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ3JELFlBQUksSUFBSSxFQUFFLFNBQVMsUUFBUSxJQUFJLFVBQVU7QUFDdkMscUJBQVc7QUFDWCxzQkFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLFdBQVc7QUFDZCxhQUFLLGVBQWU7QUFDcEIsYUFBSyxpQkFBaUI7QUFDdEIsWUFBSSxLQUFLLFdBQVksTUFBSyxXQUFXLFlBQVksQ0FBQztBQUNsRDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGVBQWUsVUFBVTtBQUU5QixVQUFJLFdBQVc7QUFDZixVQUFJLGVBQWU7QUFDbkIsZUFBUyxJQUFJLEdBQUcsSUFBSSxVQUFVLFdBQVcsS0FBSztBQUM1QyxZQUFJLFVBQVUsWUFBWSxDQUFDLEVBQUc7QUFDOUIsY0FBTSxJQUFJLFVBQVUsUUFBUyxJQUFJLFVBQVUsWUFBYSxLQUFLLEtBQUs7QUFDbEUsY0FBTSxLQUFLLFVBQVUsSUFBSSxLQUFLLElBQUksQ0FBQyxLQUFLLFVBQVUsU0FBUztBQUMzRCxjQUFNLEtBQUssVUFBVSxJQUFJLEtBQUssSUFBSSxDQUFDLEtBQUssVUFBVSxTQUFTO0FBQzNELGNBQU0sSUFBSSxjQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEdBQUcsR0FBRyxJQUFJLEVBQUU7QUFDbkQsWUFBSSxJQUFJLGNBQWM7QUFDcEIseUJBQWU7QUFDZixxQkFBVztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQ0EsV0FBSyxpQkFBaUI7QUFHdEIsVUFBSSxLQUFLLFlBQVk7QUFDbkIsY0FBTSxlQUFlLEtBQUssTUFBTSxVQUFVLElBQUksR0FBRyxVQUFVLElBQUksQ0FBQztBQUNoRSxhQUFLLFdBQVcsWUFBWSxZQUFZO0FBQUEsTUFDMUM7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUlPLGVBQXFCO0FBQzFCLGVBQVMsa0JBQWtCO0FBQzNCLGVBQVMsUUFBUSxXQUFXO0FBQzVCLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssYUFBYTtBQUNsQixXQUFLLFdBQVcsQ0FBQztBQUFBLElBQ25CO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsZUFBUyxRQUFRLFdBQVc7QUFDNUIsVUFBSSxLQUFLLGFBQWEsSUFBSSxPQUFPLFFBQVE7QUFDdkMsYUFBSyxXQUFXLEtBQUssYUFBYSxDQUFDO0FBQUEsTUFDckMsT0FBTztBQUNMLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQUEsSUFDRjtBQUFBLElBRU8sY0FBb0I7QUFDekIsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixhQUFLLFNBQVM7QUFDZCxhQUFLLFVBQVU7QUFBQSxNQUNqQixXQUFXLEtBQUssV0FBVyxVQUFVO0FBQ25DLGFBQUssU0FBUztBQUNkLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixhQUFLLFNBQVM7QUFDZCxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQW1CO0FBQ3hCLFVBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsYUFBSyxTQUFTO0FBQ2QsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixlQUFTLFdBQVc7QUFDcEIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVBLElBQVksZUFBNEI7QUFDdEMsYUFBTyxPQUFPLEtBQUssSUFBSSxLQUFLLFlBQVksT0FBTyxTQUFTLENBQUMsQ0FBQztBQUFBLElBQzVEO0FBQUEsSUFFQSxJQUFZLGdCQUFpRDtBQUMzRCxZQUFNLFVBQVUsS0FBSyxhQUFhO0FBQ2xDLGFBQU8sUUFBUSxLQUFLLElBQUksS0FBSyxjQUFjLFFBQVEsU0FBUyxDQUFDLENBQUM7QUFBQSxJQUNoRTtBQUFBLElBRVEsV0FBVyxPQUFxQjtBQUN0QyxXQUFLLGFBQWE7QUFDbEIsWUFBTSxNQUFNLEtBQUs7QUFHakIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssaUJBQWlCLENBQUM7QUFFdkIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxZQUFZO0FBQ2pCLFdBQUssV0FBVyxJQUFJO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYTtBQUNsQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssbUJBQW1CLE1BQU07QUFDOUIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxhQUFhLFNBQVMsQ0FBQztBQUc1QixZQUFNLGVBQWUsS0FBSyxJQUFJLElBQUksZUFBZSxJQUFJLFNBQVMsSUFBSSxJQUFJLENBQUM7QUFDdkUsZUFBUyxJQUFJLEdBQUcsSUFBSSxjQUFjLEtBQUs7QUFDckMsYUFBSyxXQUFXLElBQUksWUFBWSxJQUFJLFVBQVU7QUFBQSxNQUNoRDtBQUVBLFdBQUssYUFBYTtBQUNsQixXQUFLLE9BQU8sU0FBUyxRQUFRLElBQUksS0FBSyxLQUFLLElBQUksTUFBTSxZQUFZLENBQUMsSUFBSSxRQUFRLElBQUk7QUFDbEYsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLFVBQUUsT0FBTyxRQUFRO0FBQ2pCLG1CQUFXLEtBQUssRUFBRSxjQUFlLEdBQUUsT0FBTyxRQUFRO0FBQUEsTUFDcEQ7QUFDQSxXQUFLLFVBQVUsQ0FBQztBQUFBLElBQ2xCO0FBQUEsSUFFUSxXQUFXLFdBQW1CLE9BQXFCO0FBQ3pELFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxTQUFTLEtBQUssSUFBSSxFQUFFLFNBQVMsTUFBTSxFQUFFO0FBQzNDLFlBQU0sUUFBUSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDeEMsWUFBTSxPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsU0FBUyxJQUFJO0FBQ3hELFlBQU0sSUFBSSxFQUFFLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUN2QyxZQUFNLElBQUksRUFBRSxTQUFTLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDdkMsWUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUU1QyxZQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxTQUFTLEVBQUU7QUFDOUQsWUFBTSxjQUFlLFNBQVMsT0FBUTtBQUN0QyxhQUFPLFNBQVMsSUFBSTtBQUNwQixXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUVELFdBQUssUUFBUSxLQUFLO0FBQUEsUUFDaEIsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxRQUNBLElBQUksS0FBSyxJQUFJLFNBQVMsSUFBSTtBQUFBLFFBQzFCLElBQUksS0FBSyxJQUFJLFNBQVMsSUFBSTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ2pDLFlBQVksS0FBSyxPQUFPLElBQUksTUFBTSxJQUFJLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ3BFLFlBQVksS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDdEM7QUFBQSxRQUNBLGFBQWEsTUFBTSxTQUFTLEVBQUUsS0FBSyxLQUFLO0FBQUEsUUFDeEM7QUFBQSxRQUNBLGVBQWUsQ0FBQztBQUFBLFFBQ2hCLFNBQVM7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaLENBQUM7QUFDRCxXQUFLO0FBQUEsSUFDUDtBQUFBO0FBQUEsSUFJTyxpQkFBdUI7QUFDNUIsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixZQUFNLFNBQVMsS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLENBQUMsRUFBRSxPQUFPO0FBQ2xELFVBQUksUUFBUTtBQUNWLGFBQUssa0JBQWtCLE1BQU07QUFBQSxNQUMvQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUFrQixPQUFvQixnQkFBZ0IsSUFBVTtBQUN0RSxVQUFJLE1BQU0sUUFBUztBQUNuQixVQUFJLE9BQU87QUFDWCxVQUFJLE9BQU8sS0FBSyxRQUFRLE1BQU0sYUFBYSxNQUFNLFlBQVksSUFBSSxHQUFHO0FBQ2xFLGVBQU8sTUFBTSxZQUFZLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQztBQUFBLE1BQzlDO0FBQ0EsVUFBSSxTQUFTLEdBQUk7QUFFakIsWUFBTSxZQUFZLElBQUksSUFBSTtBQUMxQixZQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sTUFBTSxHQUFHLE1BQU0sR0FBRyxlQUFlLEVBQUUsU0FBUyxFQUFFO0FBQ2hGLFlBQU0sWUFBYSxNQUFNLFNBQVMsT0FBUTtBQUMxQyxpQkFBVyxTQUFTLFlBQVksSUFBSTtBQUNwQyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUVELFlBQU0sY0FBYyxLQUFLLEVBQUUsV0FBVyxNQUFNLFFBQVEsV0FBVyxDQUFDO0FBQ2hFLGVBQVMsUUFBUSxZQUFZLEVBQUUsTUFBTSxPQUFPLE1BQU0sY0FBYyxTQUFTLEtBQUssQ0FBQztBQUMvRSxXQUFLLFNBQVM7QUFHZCxZQUFNLElBQUksTUFBTSxRQUFTLE9BQU8sTUFBTSxZQUFhLEtBQUssS0FBSztBQUM3RCxZQUFNLEtBQUssTUFBTSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksTUFBTTtBQUN6QyxZQUFNLEtBQUssTUFBTSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksTUFBTTtBQUN6QyxXQUFLLFdBQVcsSUFBSSxJQUFJLFFBQVEsVUFBVSxHQUFHLEVBQUU7QUFHL0MsVUFBSSxNQUFNLFlBQVksTUFBTSxPQUFPLEdBQUc7QUFDcEMsY0FBTSxVQUFVO0FBQ2hCLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBRUEsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGlCQUFpQixPQUEwQjtBQUNqRCxlQUFTLFFBQVEsU0FBUztBQUMxQixnQkFBVSxVQUFVLEVBQUU7QUFFdEIsV0FBSyxXQUFXLE1BQU0sR0FBRyxNQUFNLEdBQUcsUUFBUSxZQUFZLElBQUksR0FBRztBQUM3RCxXQUFLLFdBQVcsTUFBTSxHQUFHLE1BQU0sR0FBRyxRQUFRLFVBQVUsSUFBSSxHQUFHO0FBQzNELFdBQUssV0FBVyxNQUFNLEdBQUcsTUFBTSxHQUFHLFFBQVEsV0FBVyxJQUFJLEdBQUc7QUFDNUQsV0FBSyxrQkFBa0IsTUFBTSxHQUFHLE1BQU0sSUFBSSxJQUFJLHFCQUFxQixTQUFTO0FBRTVFLFlBQU0sT0FBTyxRQUFRO0FBQ3JCLGlCQUFXLEtBQUssTUFBTSxjQUFlLEdBQUUsT0FBTyxRQUFRO0FBQ3RELFdBQUssVUFBVSxLQUFLLFFBQVEsT0FBTyxDQUFDLE1BQU0sRUFBRSxPQUFPLE1BQU0sRUFBRTtBQUUzRCxXQUFLO0FBQ0wsV0FBSyxTQUFTO0FBQ2QsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssWUFBWSxFQUFFO0FBRWxELFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSyxpQkFBaUIsSUFBSSxlQUFlO0FBQzNDLGFBQUssV0FBVyxJQUFJLFlBQVksSUFBSSxVQUFVO0FBQUEsTUFDaEQ7QUFFQSxXQUFLLGFBQWE7QUFDbEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUE7QUFBQSxJQUlPLFVBQWdCO0FBQ3JCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsVUFBSSxLQUFLLGdCQUFnQixLQUFLLGFBQWEsV0FBVyxPQUFRO0FBQzlELFVBQUksS0FBSyxvQkFBb0IsRUFBRztBQUVoQyxXQUFLO0FBQ0wsV0FBSyxlQUFlLEtBQUs7QUFBQSxRQUN2QixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ2pDLFVBQVUsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2pDLE9BQU8sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQzdCLE1BQU07QUFBQSxRQUNOLE1BQU0sSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLE1BQzVCLENBQUM7QUFDRCxlQUFTLFFBQVEsaUJBQWlCLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDbEQsV0FBSyxXQUFXLEtBQUssT0FBTyxTQUFTLEtBQUssT0FBTyxTQUFTLFFBQVEsVUFBVSxJQUFJLEVBQUU7QUFDbEYsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVPLFdBQWlCO0FBQ3RCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsVUFBSSxLQUFLLGdCQUFnQixLQUFLLGFBQWEsV0FBVyxPQUFRO0FBQzlELFVBQUksS0FBSyxvQkFBb0IsRUFBRztBQUVoQyxXQUFLO0FBQ0wsV0FBSyxlQUFlLEtBQUs7QUFBQSxRQUN2QixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ2pDLFVBQVUsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2pDLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQzlCLE1BQU07QUFBQSxRQUNOLE1BQU0sSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLE1BQzVCLENBQUM7QUFDRCxlQUFTLFFBQVEsa0JBQWtCLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDbkQsV0FBSyxXQUFXLEtBQUssT0FBTyxTQUFTLEtBQUssT0FBTyxTQUFTLFFBQVEsV0FBVyxJQUFJLEVBQUU7QUFDbkYsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVPLGNBQW9CO0FBQ3pCLFVBQUksS0FBSyxXQUFXLFVBQVc7QUFDL0IsVUFBSSxLQUFLLGNBQWMsS0FBSyxLQUFLLGVBQWUsRUFBRztBQUNuRCxXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssaUJBQWlCLENBQUM7QUFDdkIsV0FBSyxlQUFlO0FBQ3BCLGVBQVMsUUFBUSxXQUFXO0FBQzVCLFdBQUssV0FBVyxLQUFLLE9BQU8sU0FBUyxLQUFLLE9BQU8sU0FBUyxRQUFRLFlBQVksSUFBSSxHQUFHO0FBQ3JGLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsWUFBTSxPQUFPLEtBQUs7QUFFbEIsVUFBSSxLQUFLLGNBQWMsS0FBSyxLQUFLLGVBQWUsR0FBRztBQUNqRCxhQUFLLGVBQWU7QUFBQSxNQUN0QixXQUFXLEtBQUssY0FBYyxPQUFPLFFBQVEsS0FBSyxlQUFlLE9BQU8sT0FBTztBQUM3RSxhQUFLLGVBQWU7QUFDcEIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixXQUFXLEtBQUssWUFBWSxPQUFPLFFBQVEsS0FBSyxZQUFZLEtBQUssYUFBYSxHQUFHO0FBQy9FLGFBQUssZUFBZTtBQUNwQixZQUFJLFNBQVMsV0FBVyxLQUFLLGdCQUFnQixHQUFHO0FBQzlDLG1CQUFTLFFBQVEsVUFBVTtBQUMzQixlQUFLLGVBQWU7QUFDcEIsZUFBSyxPQUFPLFNBQVMsdURBQWtELFVBQVUsSUFBSTtBQUNyRixlQUFLLGtCQUFrQixLQUFLLE9BQU8sU0FBUyxLQUFLLE9BQU8sVUFBVSxJQUFJLGVBQWUsU0FBUztBQUFBLFFBQ2hHO0FBQUEsTUFDRixXQUFXLEtBQUssYUFBYSxPQUFPLFNBQVMsS0FBSyxhQUFhLEtBQUssWUFBWSxHQUFHO0FBQ2pGLGFBQUssZUFBZTtBQUNwQixZQUFJLFNBQVMsVUFBVTtBQUNyQixlQUFLLE9BQU8sU0FBUywyQ0FBc0MsUUFBUSxHQUFJO0FBQUEsUUFDekU7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUVBLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLGVBQVMsUUFBUSxXQUFXO0FBQzVCLGdCQUFVLFVBQVUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBRWhDLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssU0FBUztBQUNkLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVksRUFBRTtBQUVsRCxXQUFLLFdBQVcsS0FBSyxPQUFPLFNBQVMsS0FBSyxPQUFPLFNBQVMsUUFBUSxhQUFhLElBQUksR0FBRztBQUN0RixXQUFLLFdBQVcsS0FBSyxPQUFPLFFBQVEsS0FBSyxPQUFPLFFBQVEsUUFBUSxhQUFhLElBQUksR0FBRztBQUNwRixXQUFLLGtCQUFrQixLQUFLLE9BQU8sUUFBUSxLQUFLLE9BQU8sU0FBUyxLQUFLLE9BQU8sU0FBUyxLQUFLLHFCQUFxQixTQUFTO0FBQ3hILFdBQUssT0FBTyxTQUFTLDRDQUE0QyxXQUFXLElBQUk7QUFBQSxJQUNsRjtBQUFBO0FBQUEsSUFJTyxnQkFBZ0IsY0FBYyxHQUFTO0FBQzVDLFVBQUksS0FBSyxlQUFnQjtBQUN6QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLG9CQUFvQjtBQUN6QixlQUFTLFFBQVEsY0FBYztBQUMvQixXQUFLLE9BQU8sU0FBUywyQ0FBMkMsWUFBWSxHQUFJO0FBQ2hGLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixlQUFTLFFBQVEsYUFBYTtBQUM5QixXQUFLLE9BQU8sU0FBUyx1QkFBdUIsUUFBUSxJQUFJO0FBQ3hELFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUE7QUFBQSxJQUlPLE9BQU8sT0FBZSxTQUF1QjtBQUNsRCxZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sVUFBVSxHQUFJO0FBQ3hDLFdBQUssWUFBWTtBQUNqQixXQUFLLGVBQWUsRUFBRTtBQUFBLElBQ3hCO0FBQUEsSUFFTyxlQUFlLElBQWtCO0FBQ3RDLFdBQUssZ0JBQWdCO0FBR3JCLFdBQUssY0FBYyxJQUFJLEtBQUssV0FBVyxTQUFTO0FBQ2hELFdBQUssZ0JBQWdCLEVBQUU7QUFDdkIsV0FBSyxxQkFBcUI7QUFFMUIsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLFdBQVcsS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLEVBQUU7QUFDOUMsWUFBSSxLQUFLLGVBQWUsRUFBRyxNQUFLLGdCQUFnQjtBQUdoRCxZQUFJLEtBQUssb0JBQW9CLEdBQUc7QUFDOUIsZUFBSyxxQkFBcUI7QUFDMUIsY0FBSSxLQUFLLHFCQUFxQixHQUFHO0FBQy9CLGlCQUFLO0FBQ0wsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLGlCQUFLLGVBQWU7QUFDcEIsaUJBQUssYUFBYTtBQUNsQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLFVBQVU7QUFBQSxVQUNqQjtBQUFBLFFBQ0Y7QUFHQSxjQUFNLGdCQUFnQixLQUFLLFFBQVEsT0FBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLE9BQU8sRUFBRTtBQUM3RCxZQUFJLFlBQVksaUJBQWlCLE9BQU8sS0FBSyxhQUFhO0FBQzFELFlBQUksS0FBSyxpQkFBaUIsU0FBUztBQUNqQyx1QkFBYTtBQUFBLFFBQ2YsV0FBVyxLQUFLLGlCQUFpQixVQUFVO0FBQ3pDLHVCQUFhO0FBQUEsUUFDZjtBQUNBLGFBQUssWUFBWSxLQUFLLElBQUksR0FBRyxLQUFLLFlBQVksWUFBWSxFQUFFO0FBRzVELGNBQU0sTUFBTSxLQUFLO0FBQ2pCLGlCQUFTLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxRQUFRLEtBQUs7QUFDN0MsZ0JBQU0sS0FBSyxJQUFJLFVBQVUsQ0FBQztBQUMxQixjQUFJLENBQUMsS0FBSyxtQkFBbUIsSUFBSSxDQUFDLEtBQUssS0FBSyxnQkFBZ0IsR0FBRyxrQkFBa0I7QUFDL0UsaUJBQUssbUJBQW1CLElBQUksQ0FBQztBQUM3QixpQkFBSyxnQkFBZ0IsR0FBRyxRQUFRO0FBQUEsVUFDbEM7QUFBQSxRQUNGO0FBRUEsWUFBSSxLQUFLLGdCQUFnQjtBQUN2QixlQUFLLGlCQUFpQjtBQUN0QixjQUFJLEtBQUssb0JBQW9CLEdBQUc7QUFDOUIsaUJBQUsscUJBQXFCO0FBQUEsVUFDNUI7QUFDQSxjQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsaUJBQUssYUFBYTtBQUFBLFVBQ3BCO0FBQUEsUUFDRjtBQUdBLFlBQUksS0FBSyxhQUFhLEtBQUssS0FBSyxZQUFZLEdBQUc7QUFDN0MsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFFQSxhQUFLLGdCQUFnQjtBQUNyQixZQUFJLEtBQUssZ0JBQWdCLE1BQU07QUFDN0IsZUFBSyxlQUFlO0FBQ3BCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUdBLFVBQUksYUFBYTtBQUNqQixVQUFJLEtBQUssZ0JBQWdCO0FBQ3ZCLFlBQUksS0FBSyxvQkFBb0IsR0FBRztBQUM5Qix1QkFBYSxLQUFLLElBQUksS0FBSyxlQUFlLEVBQUUsSUFBSSxJQUFJLE9BQU87QUFBQSxRQUM3RCxPQUFPO0FBQ0wsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUNBLFdBQUssZ0JBQWdCLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEtBQUssZUFBZSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssQ0FBQyxDQUFDO0FBQzNGLFdBQUssYUFBYSxTQUFTLEtBQUssYUFBYTtBQUc3QyxXQUFLLG1CQUFtQixFQUFFO0FBQzFCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssMEJBQTBCO0FBQUEsSUFDakM7QUFBQSxJQUVRLGNBQWMsSUFBWSxvQkFBbUM7QUFDbkUsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksRUFBRSxTQUFTLElBQUk7QUFFNUMsaUJBQVcsS0FBSyxDQUFDLEdBQUcsS0FBSyxPQUFPLEdBQUc7QUFDakMsVUFBRSxjQUFjLEtBQUs7QUFFckIsWUFBSSxFQUFFLFNBQVM7QUFDYixZQUFFLFNBQVMsS0FBSztBQUNoQixZQUFFLFlBQVk7QUFDZCxnQkFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEVBQUUsV0FBVyxHQUFHO0FBQzdDLGdCQUFNLFlBQWEsRUFBRSxTQUFTLE9BQVE7QUFDdEMsWUFBRSxPQUFPLFNBQVMsYUFBYSxPQUFPLE9BQU8sS0FBSyxJQUFJLEVBQUUsV0FBVyxFQUFFLEVBQUU7QUFDdkUsWUFBRSxPQUFPLFlBQVksRUFBRSxLQUFLO0FBQzVCLGVBQUssc0JBQXNCLEdBQUcsT0FBTyxPQUFPLE1BQU07QUFDbEQsY0FBSSxzQkFBc0IsRUFBRSxZQUFZLEdBQUc7QUFDekMsaUJBQUssaUJBQWlCLENBQUM7QUFBQSxVQUN6QjtBQUNBO0FBQUEsUUFDRjtBQUVBLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxTQUFTLEVBQUUsWUFBWTtBQUd6QixjQUFNLEtBQUssRUFBRSxJQUFJLEVBQUU7QUFDbkIsY0FBTSxLQUFLLEVBQUUsSUFBSSxFQUFFO0FBQ25CLGNBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzlCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxVQUFVLEVBQUUsTUFBTTtBQUM1QyxZQUFJLE9BQU8sU0FBUyxPQUFPLE1BQU87QUFDaEMsZ0JBQU0sS0FBSyxLQUFLO0FBQ2hCLGdCQUFNLEtBQUssS0FBSztBQUNoQixZQUFFLElBQUksRUFBRSxTQUFTLEtBQUs7QUFDdEIsWUFBRSxJQUFJLEVBQUUsU0FBUyxLQUFLO0FBQ3RCLGdCQUFNLE1BQU0sRUFBRSxLQUFLLEtBQUssRUFBRSxLQUFLO0FBQy9CLGNBQUksTUFBTSxHQUFHO0FBQ1gsY0FBRSxNQUFNLElBQUksTUFBTTtBQUNsQixjQUFFLE1BQU0sSUFBSSxNQUFNO0FBQUEsVUFDcEI7QUFBQSxRQUNGO0FBRUEsY0FBTSxRQUFRLElBQUksS0FBSyxJQUFJLEVBQUUsVUFBVSxJQUFJO0FBQzNDLFVBQUUsT0FBTyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUMsRUFBRSxZQUFZLEVBQUUsS0FBSyxFQUFFLFNBQVcsRUFBRSxTQUFTLE9BQVEsTUFBTyxLQUFLO0FBQzlGLGFBQUssc0JBQXNCLEdBQUcsQ0FBRztBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLEdBQWdCLFlBQTBCO0FBQ3RFLFlBQU0sSUFBSSxFQUFFLFNBQVMsT0FBTztBQUM1QixpQkFBVyxLQUFLLEVBQUUsZUFBZTtBQUMvQixjQUFNLElBQUksRUFBRSxRQUFTLEVBQUUsWUFBWSxFQUFFLFlBQWEsS0FBSyxLQUFLO0FBQzVELGNBQU0sS0FBSyxFQUFFLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSTtBQUMvQixjQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUk7QUFFL0IsVUFBRSxPQUFPLFlBQVksSUFBSSxFQUFFLEVBQUUsWUFBWSxJQUFJLEtBQUssRUFBRTtBQUFBLE1BQ3REO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxjQUFjO0FBQUEsUUFDbEIsRUFBRSxJQUFJLENBQUMsRUFBRSxTQUFTLE1BQU0sSUFBSSxFQUFFLFNBQVMsS0FBSztBQUFBLFFBQzVDLEVBQUUsSUFBSSxFQUFFLFNBQVMsTUFBTSxJQUFJLEVBQUUsU0FBUyxLQUFLO0FBQUEsUUFDM0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxDQUFDLEVBQUUsU0FBUyxLQUFLO0FBQUEsTUFDaEM7QUFDQSxZQUFNLFlBQWEsRUFBRSxTQUFTLE9BQVE7QUFFdEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLO0FBQ2hELGNBQU0sSUFBSSxLQUFLLFlBQVksQ0FBQztBQUM1QixjQUFNLE1BQU0sWUFBWSxDQUFDO0FBQ3pCLFlBQUksS0FBSyxpQkFBaUIsY0FBYyxLQUFLLG9CQUFvQixHQUFHO0FBQ2xFLFlBQUUsU0FBUyxDQUFDO0FBQ1osZ0JBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssZUFBZSxJQUFJLElBQUksR0FBRyxDQUFDLElBQUk7QUFDbkUsWUFBRSxZQUFZLEVBQUUsU0FBUyxJQUFJLElBQUksRUFBRSxTQUFTLElBQUksS0FBSyxJQUFJO0FBQ3pELFlBQUUsU0FBUyxZQUFZLElBQUk7QUFDM0IsWUFBRSxTQUFTLEtBQUssSUFBSSxLQUFLLGVBQWUsS0FBSyxDQUFDLElBQUksQ0FBQztBQUFBLFFBQ3JELFdBQVcsS0FBSyxpQkFBaUIsU0FBUztBQUN4QyxZQUFFLFNBQVMsQ0FBQztBQUNaLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssZUFBZSxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQ3pELFlBQUUsWUFBWSxFQUFFLFNBQVMsSUFBSSxLQUFLLE9BQU8sRUFBRSxTQUFTLElBQUksRUFBRTtBQUMxRCxZQUFFLFNBQVMsWUFBWSxJQUFJO0FBQzNCLFlBQUUsU0FBUyxLQUFLLElBQUksS0FBSyxlQUFlLEtBQUssQ0FBQyxJQUFJLENBQUM7QUFBQSxRQUNyRCxPQUFPO0FBQ0wsWUFBRSxTQUFTLENBQUM7QUFDWixnQkFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLGVBQWUsTUFBTSxJQUFJLEdBQUcsSUFBSTtBQUMxRCxZQUFFLFlBQVksRUFBRSxTQUFTLElBQUksSUFBSSxFQUFFLFNBQVMsSUFBSSxLQUFLLEdBQUc7QUFDeEQsWUFBRSxTQUFTLEtBQUssaUJBQWlCLFdBQVcsWUFBWSxPQUFPLFNBQVM7QUFDeEUsWUFBRSxTQUFTLENBQUM7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUFtQixJQUFrQjtBQUMzQyxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBRVIsWUFBTSxTQUFTLEVBQUUsVUFBVTtBQUMzQixVQUFJLFlBQW9CLFFBQVE7QUFDaEMsVUFBSSxZQUFZO0FBRWhCLFVBQUksS0FBSyxpQkFBaUIsY0FBYyxLQUFLLG9CQUFvQixHQUFHO0FBQ2xFLG9CQUFZLFFBQVE7QUFDcEIsb0JBQVksT0FBTyxLQUFLLElBQUksS0FBSyxlQUFlLENBQUMsSUFBSTtBQUFBLE1BQ3ZELFdBQVcsS0FBSyxpQkFBaUIsU0FBUztBQUN4QyxvQkFBWSxRQUFRO0FBQ3BCLG9CQUFZLE9BQU8sS0FBSyxJQUFJLEtBQUssZUFBZSxFQUFFLElBQUk7QUFBQSxNQUN4RCxXQUFXLEtBQUssaUJBQWlCLFVBQVU7QUFDekMsb0JBQVksUUFBUTtBQUNwQixvQkFBWTtBQUFBLE1BQ2QsV0FBVyxLQUFLLGlCQUFpQixZQUFZO0FBQzNDLG9CQUFZLEtBQUssYUFBYSxLQUFLLGFBQWEsUUFBUSxXQUFXLFFBQVE7QUFDM0Usb0JBQVk7QUFBQSxNQUNkO0FBRUEsUUFBRSxVQUFVLFdBQVcsU0FBUztBQUNoQyxRQUFFLFdBQVcsRUFBRSxTQUFTLEVBQUUsU0FBUyxNQUFNO0FBR3pDLGlCQUFXLEtBQUssS0FBSyxnQkFBZ0I7QUFDbkMsVUFBRSxTQUFTLEVBQUUsUUFBUTtBQUNyQixjQUFNLEtBQUssRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSSxTQUFTLEVBQUU7QUFDdEQsY0FBTSxLQUFLLEVBQUUsVUFBVSxLQUFLLElBQUksRUFBRSxLQUFLLElBQUksU0FBUyxFQUFFO0FBQ3RELGNBQU0sTUFBTSxFQUFFLFNBQVMsU0FBUyxRQUFRLFdBQVcsUUFBUTtBQUMzRCxVQUFFLFVBQVUsS0FBSyxJQUFJO0FBQ3JCLFVBQUUsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMvQixZQUFJLEVBQUUsU0FBUyxRQUFRO0FBQ3JCLFlBQUUsU0FBUyxLQUFLLEVBQUUsT0FBTyxLQUFLLEtBQUssRUFBRSxPQUFPLEtBQUssRUFBRSxNQUFNLEVBQUUsSUFBSTtBQUMvRCxZQUFFLFdBQVcsS0FBSyxFQUFFLE9BQU8sS0FBSyxLQUFLLEVBQUUsT0FBTyxLQUFLLEVBQUUsTUFBTSxFQUFFLElBQUk7QUFBQSxRQUNuRSxPQUFPO0FBQ0wsWUFBRSxXQUFXLElBQUksSUFBSSxFQUFFLE9BQU8sSUFBSTtBQUNsQyxZQUFFLGFBQWEsSUFBSSxJQUFJLEVBQUUsT0FBTyxJQUFJO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBR0EsWUFBTSxTQUFTLEtBQUs7QUFDcEIsWUFBTSxVQUFVLEtBQUssZ0JBQWdCLEtBQUssYUFBYSxXQUFXO0FBQ2xFLFVBQUksQ0FBQyxTQUFTO0FBQ1osY0FBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEVBQUUsVUFBVSxLQUFLO0FBQzFDLGNBQU0sVUFBVSxPQUFPO0FBRXZCLGNBQU0sV0FBVyxFQUFFLFVBQVUsRUFBRSxVQUFVO0FBQ3pDLGNBQU0sYUFBYSxFQUFFLFdBQVksT0FBTyxPQUFPLEtBQUssVUFBVztBQUMvRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLE1BQU0sS0FBSztBQUNwQyxnQkFBTSxTQUFTLElBQUksS0FBSztBQUN4QixZQUFFLFVBQVUsU0FBUyxRQUFRLFdBQVcsVUFBVSxTQUFTLE9BQU8sSUFBSTtBQUN0RSxZQUFFLFVBQVUsR0FBRyxRQUFVLElBQUk7QUFDN0IsWUFBRSxXQUFXLGFBQWEsSUFBSSxTQUFTLFVBQVUsSUFBSTtBQUNyRCxZQUFFLGFBQWEsYUFBYSxJQUFJLFNBQVMsVUFBVSxJQUFJO0FBQUEsUUFDekQ7QUFFQSxjQUFNLFlBQVksRUFBRSxVQUFVLEVBQUUsVUFBVTtBQUMxQyxjQUFNLGNBQWMsRUFBRSxXQUFZLE9BQU8sUUFBUSxLQUFLLFVBQVc7QUFDakUsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxPQUFPLEtBQUs7QUFDckMsZ0JBQU0sU0FBUyxJQUFJLEtBQUs7QUFDeEIsWUFBRSxVQUFVLFNBQVMsUUFBUSxZQUFZLFVBQVUsU0FBUyxPQUFPLElBQUk7QUFDdkUsWUFBRSxVQUFVLEdBQUcsUUFBVSxJQUFJO0FBQzdCLFlBQUUsV0FBVyxjQUFjLElBQUksU0FBUyxXQUFXLElBQUk7QUFDdkQsWUFBRSxhQUFhLGNBQWMsSUFBSSxTQUFTLFdBQVcsSUFBSTtBQUFBLFFBQzNEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsVUFBSSxRQUFRO0FBQ1osVUFBSSxTQUFTO0FBQ2IsVUFBSSxLQUFLLGlCQUFpQixjQUFjLEtBQUssb0JBQW9CLEdBQUc7QUFDbEUsZ0JBQVE7QUFDUixpQkFBUztBQUFBLE1BQ1gsV0FBVyxLQUFLLGlCQUFpQixTQUFTO0FBQ3hDLGdCQUFRO0FBQ1IsaUJBQVM7QUFBQSxNQUNYO0FBRUEsUUFBRSxVQUFVLE9BQU8sSUFBSTtBQUN2QixRQUFFLFdBQVcsRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFLE1BQU07QUFDekMsUUFBRSxVQUFVLEdBQUcsUUFBUSxDQUFDO0FBQ3hCLFFBQUUsYUFBYSxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUUsTUFBTTtBQUczQyxVQUFJLEtBQUssaUJBQWlCLGNBQWMsS0FBSyxvQkFBb0IsR0FBRztBQUNsRSxVQUFFLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDL0IsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLElBQUssSUFBSSxJQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssZUFBZTtBQUN0RCxnQkFBTSxLQUFLLEVBQUUsU0FBUztBQUN0QixnQkFBTSxLQUFLLEVBQUUsU0FBUztBQUN0QixZQUFFLFVBQVU7QUFDWixZQUFFLE9BQU8sRUFBRSxTQUFTLEtBQUssSUFBSSxDQUFDLElBQUksSUFBSSxFQUFFLFNBQVMsS0FBSyxJQUFJLENBQUMsSUFBSSxFQUFFO0FBQ2pFLFlBQUUsT0FBTyxFQUFFLFNBQVMsS0FBSyxJQUFJLENBQUMsSUFBSSxJQUFJLEVBQUUsU0FBUyxLQUFLLElBQUksQ0FBQyxJQUFJLEVBQUU7QUFDakUsWUFBRSxXQUFXO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSw0QkFBa0M7QUFDeEMsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFlBQU0sWUFBWSxLQUFLO0FBR3ZCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLFlBQUksRUFBRSxRQUFTO0FBRWYsWUFBSSxZQUFZLE1BQU07QUFFcEIsWUFBRSxVQUFVLEdBQUcsUUFBUSxZQUFZLFlBQVksSUFBSTtBQUNuRCxZQUFFLGFBQWEsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFNBQVMsSUFBSTtBQUN4QyxZQUFFLFVBQVUsUUFBUSxZQUFZLFlBQVksSUFBSTtBQUNoRCxZQUFFLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFNBQVMsSUFBSTtBQUFBLFFBQ3hDO0FBRUEsY0FBTSxZQUFZLEtBQUssYUFBYSxVQUFVLEtBQUssaUJBQWlCLEVBQUU7QUFDdEUsaUJBQVMsSUFBSSxHQUFHLElBQUksRUFBRSxXQUFXLEtBQUs7QUFDcEMsZ0JBQU0sSUFBSSxFQUFFLFFBQVMsSUFBSSxFQUFFLFlBQWEsS0FBSyxLQUFLO0FBQ2xELGdCQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssSUFBSSxDQUFDLEtBQUssRUFBRSxTQUFTO0FBQzNDLGdCQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssSUFBSSxDQUFDLEtBQUssRUFBRSxTQUFTO0FBRTNDLGNBQUksRUFBRSxZQUFZLENBQUMsR0FBRztBQUVwQixnQkFBSSxZQUFZLE1BQU07QUFDcEIsZ0JBQUUsVUFBVSxRQUFRLFVBQVUsWUFBWSxJQUFJO0FBQzlDLGdCQUFFLFdBQVcsSUFBSSxJQUFJLENBQUM7QUFDdEIsZ0JBQUUsVUFBVSxHQUFHLFFBQVEsV0FBVyxZQUFZLEdBQUc7QUFDakQsZ0JBQUUsVUFBVTtBQUNaLGdCQUFFLE9BQU8sSUFBSSxFQUFFO0FBQ2YsZ0JBQUUsT0FBTyxFQUFFLElBQUksS0FBSyxJQUFJLENBQUMsS0FBSyxFQUFFLFNBQVMsT0FBTyxFQUFFLElBQUksS0FBSyxJQUFJLENBQUMsS0FBSyxFQUFFLFNBQVMsS0FBSztBQUNyRixnQkFBRSxXQUFXO0FBQUEsWUFDZjtBQUFBLFVBQ0YsT0FBTztBQUNMLGtCQUFNLGVBQWUsYUFBYSxLQUFLLG1CQUFtQjtBQUMxRCxrQkFBTSxRQUFRLElBQUksS0FBSyxJQUFJLEtBQUssZUFBZSxJQUFJLENBQUMsSUFBSTtBQUN4RCxrQkFBTSxTQUFTLGVBQWUsS0FBSyxPQUFPO0FBQzFDLGtCQUFNLFFBQVEsZUFBZSxPQUFPLEtBQUssSUFBSSxNQUFNLFlBQVksSUFBSTtBQUNuRSxjQUFFLFVBQVUsS0FBSyxlQUFlLFFBQVEsV0FBVyxVQUFVLEtBQUs7QUFDbEUsY0FBRSxhQUFhLElBQUksSUFBSSxLQUFLO0FBQzVCLGdCQUFJLGdCQUFnQixZQUFZLEtBQUs7QUFDbkMsZ0JBQUUsVUFBVSxlQUFlLFFBQVEsV0FBVyxVQUFVLFFBQVEsSUFBSTtBQUNwRSxnQkFBRSxXQUFXLElBQUksSUFBSSxRQUFRLElBQUk7QUFBQSxZQUNuQztBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxhQUFhLFVBQVUsS0FBSyxpQkFBaUIsTUFBTTtBQUMxRCxjQUFNLFNBQVMsS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLFlBQVk7QUFDbEUsWUFBSSxRQUFRO0FBQ1YsWUFBRSxVQUFVLEdBQUcsUUFBUSxVQUFVLElBQUk7QUFDckMsWUFBRSxVQUFVO0FBQ1osWUFBRSxPQUFPLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFDL0IsWUFBRSxPQUFPLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDM0IsWUFBRSxXQUFXO0FBQUEsUUFDZjtBQUFBLE1BQ0YsV0FBVyxLQUFLLGFBQWEsVUFBVSxLQUFLLGFBQWEsU0FBUztBQUNoRSxjQUFNLE1BQU0sS0FBSyxhQUFhLFNBQVMsUUFBUSxXQUFXLFFBQVE7QUFDbEUsVUFBRSxVQUFVLEdBQUcsS0FBSyxJQUFJO0FBQ3hCLFVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsVUFBVSxJQUFJO0FBQUEsTUFDdkQ7QUFHQSxVQUFJLFlBQVksTUFBTTtBQUVwQixVQUFFLFVBQVUsR0FBRyxRQUFRLFlBQVksWUFBWSxJQUFJO0FBQ25ELFVBQUUsYUFBYSxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUUsU0FBUyxJQUFJO0FBR2xELFVBQUUsVUFBVSxLQUFLLFFBQVEsVUFBVSxZQUFZLElBQUk7QUFDbkQsVUFBRTtBQUFBLFVBQ0EsRUFBRSxZQUFZLEVBQUUsWUFBWTtBQUFBLFVBQzVCLEVBQUUsWUFBWSxFQUFFLFlBQVk7QUFBQSxVQUM1QixFQUFFO0FBQUEsVUFDRixFQUFFO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFDQSxtQkFBVyxLQUFLLEtBQUssaUJBQWlCO0FBQ3BDLFlBQUUsVUFBVSxRQUFRLFVBQVUsWUFBWSxJQUFJO0FBQzlDLFlBQUUsV0FBVyxFQUFFLElBQUksSUFBSSxFQUFFLEdBQUcsQ0FBQztBQUM3QixZQUFFLFVBQVUsR0FBRyxRQUFRLFdBQVcsWUFBWSxJQUFJO0FBQ2xELFlBQUUsVUFBVTtBQUNaLFlBQUUsT0FBTyxFQUFFLElBQUksR0FBRyxFQUFFLENBQUM7QUFDckIsWUFBRSxPQUFPLEVBQUUsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUN0QixZQUFFLFdBQVc7QUFBQSxRQUNmO0FBR0EsVUFBRSxVQUFVLEdBQUcsUUFBUSxVQUFVLFlBQVksSUFBSTtBQUNqRCxVQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLE9BQU8sSUFBSTtBQUM5QyxVQUFFLFVBQVUsUUFBUSxVQUFVLFlBQVksSUFBSTtBQUM5QyxVQUFFLFdBQVcsRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLE9BQU8sSUFBSTtBQUc1QyxVQUFFLFVBQVUsR0FBRyxRQUFRLFdBQVcsWUFBWSxJQUFJO0FBQ2xELFVBQUUsYUFBYSxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUUsT0FBTyxJQUFJO0FBQ2hELFVBQUUsVUFBVSxRQUFRLFdBQVcsWUFBWSxJQUFJO0FBQy9DLFVBQUUsV0FBVyxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUUsT0FBTyxJQUFJO0FBRzlDLFVBQUUsVUFBVSxLQUFLLFFBQVEsWUFBWSxZQUFZLEdBQUc7QUFDcEQsVUFBRSxrQkFBa0IsRUFBRSxTQUFTLEVBQUUsU0FBUyxLQUFLLEVBQUUsU0FBUyxFQUFFLFNBQVMsS0FBSyxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUU7QUFHaEcsWUFBSSxnQkFBd0IsUUFBUTtBQUNwQyxZQUFJLEtBQUssaUJBQWlCLGNBQWMsS0FBSyxvQkFBb0IsRUFBRyxpQkFBZ0IsUUFBUTtBQUFBLGlCQUNuRixLQUFLLGlCQUFpQixRQUFTLGlCQUFnQixRQUFRO0FBQUEsaUJBQ3ZELEtBQUssaUJBQWlCLFNBQVUsaUJBQWdCLFFBQVE7QUFFakUsVUFBRSxVQUFVLEdBQUcsZUFBZSxZQUFZLElBQUk7QUFDOUMsVUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLFNBQVMsRUFBRSxVQUFVLElBQUk7QUFDckQsVUFBRSxVQUFVLGVBQWUsWUFBWSxHQUFHO0FBQzFDLFVBQUUsV0FBVyxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsVUFBVSxJQUFJO0FBRW5ELGNBQU0sU0FBUyxLQUFLO0FBQ3BCLGNBQU0sVUFBVSxLQUFLLGdCQUFnQixLQUFLLGFBQWEsV0FBVztBQUNsRSxZQUFJLENBQUMsU0FBUztBQUNaLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsRUFBRSxVQUFVLElBQUk7QUFDekMsZ0JBQU0sVUFBVSxPQUFPO0FBQ3ZCLGdCQUFNLFdBQVcsRUFBRSxVQUFVLEVBQUUsVUFBVTtBQUN6QyxnQkFBTSxhQUFhLEVBQUUsV0FBWSxPQUFPLE9BQU8sS0FBSyxVQUFXO0FBQy9ELG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sTUFBTSxLQUFLO0FBQ3BDLGtCQUFNLFNBQVMsSUFBSSxLQUFLO0FBQ3hCLGNBQUUsVUFBVSxLQUFLLFFBQVEsVUFBVSxZQUFZLElBQUk7QUFDbkQsZ0JBQUksUUFBUTtBQUNWLGdCQUFFLFVBQVUsUUFBUSxVQUFVLFlBQVksSUFBSTtBQUM5QyxnQkFBRSxXQUFXLGFBQWEsSUFBSSxTQUFTLFVBQVUsSUFBSTtBQUFBLFlBQ3ZEO0FBQ0EsY0FBRSxhQUFhLGFBQWEsSUFBSSxTQUFTLFVBQVUsSUFBSTtBQUFBLFVBQ3pEO0FBRUEsZ0JBQU0sWUFBWSxFQUFFLFVBQVUsRUFBRSxVQUFVO0FBQzFDLGdCQUFNLGNBQWMsRUFBRSxXQUFZLE9BQU8sUUFBUSxLQUFLLFVBQVc7QUFDakUsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxPQUFPLEtBQUs7QUFDckMsa0JBQU0sU0FBUyxJQUFJLEtBQUs7QUFDeEIsY0FBRSxVQUFVLEtBQUssUUFBUSxXQUFXLFlBQVksSUFBSTtBQUNwRCxnQkFBSSxRQUFRO0FBQ1YsZ0JBQUUsVUFBVSxRQUFRLFdBQVcsWUFBWSxJQUFJO0FBQy9DLGdCQUFFLFdBQVcsY0FBYyxJQUFJLFNBQVMsV0FBVyxJQUFJO0FBQUEsWUFDekQ7QUFDQSxjQUFFLGFBQWEsY0FBYyxJQUFJLFNBQVMsV0FBVyxJQUFJO0FBQUEsVUFDM0Q7QUFBQSxRQUNGO0FBR0EsVUFBRSxVQUFVLEtBQUssZUFBZSxZQUFZLElBQUk7QUFDaEQsVUFBRSxhQUFhLEVBQUUsUUFBUSxFQUFFLFFBQVEsRUFBRSxNQUFNO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFXLEdBQVcsR0FBVyxPQUFlLE9BQWUsT0FBcUI7QUFDMUYsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUNwQyxjQUFNLE1BQU0sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQzVDLGNBQU0sVUFBVSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQ3ZDLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEI7QUFBQSxVQUNBO0FBQUEsVUFDQSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxVQUNsQixJQUFJLEtBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxVQUNsQixRQUFRLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM1QjtBQUFBLFVBQ0EsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ047QUFBQSxVQUNBLE1BQU07QUFBQSxRQUNSLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLElBQWtCO0FBQ3hDLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUMxQixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxHQUFHO0FBQ2YsZUFBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQzFCO0FBQUEsUUFDRjtBQUNBLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQ1IsVUFBRSxRQUFRLEVBQUUsT0FBTyxFQUFFO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFDUixpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixVQUFFLFVBQVUsRUFBRSxPQUFPLEVBQUUsS0FBSztBQUM1QixVQUFFLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFVBQVUsTUFBTSxNQUFNLEVBQUUsTUFBTTtBQUFBLE1BQ3pEO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLEdBQVcsR0FBVyxNQUFjLE9BQXFCO0FBQ2pGLFlBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsSUFBSTtBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLEVBQUUsUUFBUTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLE1BQU0sS0FBSztBQUNqQixXQUFLLGdCQUFnQixRQUFRLHVCQUFrQixLQUFLLGNBQWMsSUFBSSxJQUFJLGFBQWEsUUFBUTtBQUUvRixZQUFNLFdBQVcsSUFBSSxXQUFXO0FBQ2hDLFVBQUksS0FBSyxnQkFBZ0IsVUFBVTtBQUNqQyxhQUFLLGlCQUFpQixRQUFRLHVCQUFrQixRQUFRLElBQUksUUFBUSxRQUFRO0FBQzVFLGFBQUssVUFBVSxRQUFRLHNCQUFzQjtBQUFBLE1BQy9DLE9BQU87QUFDTCxjQUFNLE1BQU0sS0FBSztBQUNqQixhQUFLLGlCQUFpQixRQUFRLDZCQUF3QixLQUFLLGVBQWUsQ0FBQyxJQUFJLFFBQVEsRUFBRTtBQUN6RixhQUFLLFVBQVUsUUFBUSxPQUFPLEtBQUssU0FBUyxJQUFJLElBQUksSUFBSSxtQkFBYyxLQUFLLFVBQVUsSUFBSSxJQUFJLEtBQUssRUFBRTtBQUFBLE1BQ3RHO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSyxrQkFBa0IsSUFBSSxpQkFBaUIsS0FBSyxnQkFBZ0IsSUFBSSxXQUFXLFFBQVE7QUFDMUYsY0FBTSxZQUFZLEtBQUssS0FBSyxLQUFLLFFBQVEsSUFBSTtBQUM3QyxhQUFLLFNBQVM7QUFDZCxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGFBQWEsU0FBUyxDQUFDO0FBRTVCLFlBQUksS0FBSyxRQUFRLEtBQUssV0FBVztBQUMvQixlQUFLLFlBQVksS0FBSztBQUN0QixlQUFLLFVBQVUsVUFBVSxFQUFFLFdBQVcsS0FBSyxVQUFVLENBQUM7QUFBQSxRQUN4RDtBQUVBLGlCQUFTLFFBQVEsV0FBVztBQUM1QixZQUFJLEtBQUssYUFBYSxLQUFLLE9BQU8sUUFBUTtBQUN4QyxlQUFLLFNBQVM7QUFBQSxRQUNoQixPQUFPO0FBQ0wsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFDQSxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLFNBQVM7QUFDZCxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGFBQWEsU0FBUyxDQUFDO0FBQzVCLGVBQVMsUUFBUSxVQUFVO0FBRTNCLFVBQUksS0FBSyxRQUFRLEtBQUssV0FBVztBQUMvQixhQUFLLFlBQVksS0FBSztBQUN0QixhQUFLLFVBQVUsVUFBVSxFQUFFLFdBQVcsS0FBSyxVQUFVLENBQUM7QUFBQSxNQUN4RDtBQUNBLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixVQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsVUFBVSxZQUFhO0FBQ3pELFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxNQUFNLE9BQU8sQ0FBQztBQUNwQixVQUFJLENBQUMsSUFBSztBQUVWLFlBQU0sSUFBSSxDQUFDLENBQUMsSUFBSSxRQUFRLENBQUMsR0FBRztBQUM1QixZQUFNLElBQUksQ0FBQyxDQUFDLElBQUksUUFBUSxDQUFDLEdBQUc7QUFDNUIsWUFBTSxJQUFJLENBQUMsQ0FBQyxJQUFJLFFBQVEsQ0FBQyxHQUFHO0FBQzVCLFlBQU0sSUFBSSxDQUFDLENBQUMsSUFBSSxRQUFRLENBQUMsR0FBRztBQUU1QixVQUFJLEtBQUssQ0FBQyxLQUFLLGFBQWMsTUFBSyxlQUFlO0FBQ2pELFVBQUksS0FBSyxDQUFDLEtBQUssYUFBYyxNQUFLLFFBQVE7QUFDMUMsVUFBSSxLQUFLLENBQUMsS0FBSyxhQUFjLE1BQUssU0FBUztBQUMzQyxVQUFJLEtBQUssQ0FBQyxLQUFLLGFBQWMsTUFBSyxZQUFZO0FBRTlDLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFTyxjQUE0QjtBQUNqQyxZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLE1BQU0sS0FBSztBQUNqQixhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLElBQUk7QUFBQSxRQUNYLGFBQWEsT0FBTztBQUFBLFFBQ3BCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFVBQVUsS0FBSztBQUFBLFFBQ2YsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixlQUFlLElBQUk7QUFBQSxRQUNuQixjQUFjLEtBQUs7QUFBQSxRQUNuQixXQUFXLElBQUksV0FBVztBQUFBLFFBQzFCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFlBQVksS0FBSztBQUFBLFFBQ2pCLFlBQVksSUFBSTtBQUFBLFFBQ2hCLGFBQWEsSUFBSTtBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLFFBQ25CLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsT0FBTyxTQUFTLFFBQVE7QUFBQSxRQUN4QixRQUFRO0FBQUEsVUFDTixHQUFHLEtBQUssTUFBTSxLQUFLLFFBQVEsVUFBVSxDQUFDO0FBQUEsVUFDdEMsR0FBRyxLQUFLLE1BQU0sS0FBSyxRQUFRLFVBQVUsQ0FBQztBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFdBQUssT0FBTyxjQUFjLEtBQUssWUFBWSxHQUFHLEtBQUssYUFBYSxLQUFLO0FBQUEsSUFDdkU7QUFBQSxFQUNGOzs7QUt4bkRPLE1BQU0sYUFBTixNQUFpQjtBQUFBLElBMEJ0QixZQUFvQixXQUF5QjtBQUF6QjtBQUNsQixXQUFLLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDL0MsV0FBSyxVQUFVLFNBQVMsZUFBZSxXQUFXO0FBQ2xELFdBQUssaUJBQWlCLFNBQVMsZUFBZSxtQkFBbUI7QUFDakUsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLG1CQUFtQjtBQUNqRSxXQUFLLFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFDbEQsV0FBSyxVQUFVLFNBQVMsZUFBZSxXQUFXO0FBQ2xELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDbkQsV0FBSyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBRTNELFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDbkQsV0FBSyxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUV0RSxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUN2RCxXQUFLLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFDckQsV0FBSyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3ZELFdBQUssa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFFbEUsVUFBSSxPQUFPLGFBQWEsbUJBQW1CLEVBQUUsU0FBUztBQUNwRCxhQUFLLGtCQUFrQixjQUFjO0FBQUEsTUFDdkM7QUFFQSxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxZQUFJLENBQUMsS0FBSyxTQUFTLFVBQVU7QUFDM0IsZUFBSyxVQUFVLFFBQVE7QUFBQSxRQUN6QjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssVUFBVSxhQUFhO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVDLGFBQUssVUFBVSxjQUFjO0FBQUEsTUFDL0IsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUE3Q29CO0FBQUEsSUF6Qlo7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUEsY0FBNkI7QUFBQSxJQUM3QixhQUFxQjtBQUFBLElBQ3JCLGNBQW1DO0FBQUEsSUFpRHBDLFlBQWtCO0FBQ3ZCLFdBQUssU0FBUyxXQUFXO0FBQ3pCLFdBQUssU0FBUyxjQUFjO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFdBQVcsU0FBaUIsVUFBc0QsUUFBUSxhQUFhLE1BQVk7QUFDeEgsV0FBSyxhQUFhLGNBQWM7QUFDaEMsV0FBSyxhQUFhLFlBQVksUUFBUSxPQUFPO0FBQzdDLFVBQUksS0FBSyxnQkFBZ0IsTUFBTTtBQUM3QixlQUFPLGFBQWEsS0FBSyxXQUFXO0FBQUEsTUFDdEM7QUFDQSxXQUFLLGNBQWMsT0FBTyxXQUFXLE1BQU07QUFDekMsYUFBSyxhQUFhLFVBQVUsT0FBTyxNQUFNO0FBQ3pDLGFBQUssY0FBYztBQUFBLE1BQ3JCLEdBQUcsVUFBVTtBQUFBLElBQ2Y7QUFBQSxJQUVPLEtBQUssT0FBcUIsWUFBMkI7QUFDMUQsWUFBTSxvQkFBb0IsTUFBTSxXQUFXLGFBQWEsTUFBTSxXQUFXO0FBQ3pFLFdBQUssT0FBTyxVQUFVLE9BQU8sV0FBVyxNQUFNLFdBQVcsT0FBTztBQUVoRSxXQUFLLFFBQVEsY0FBYyxHQUFHLE1BQU0sS0FBSyxJQUFJLE1BQU0sV0FBVztBQUM5RCxZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLE1BQU0sU0FBUyxDQUFDLENBQUM7QUFDckUsV0FBSyxlQUFlLGNBQWMsR0FBRyxNQUFNO0FBQzNDLFdBQUssZUFBZSxNQUFNLFFBQVEsR0FBRyxNQUFNO0FBQzNDLFdBQUssZUFBZSxVQUFVLE9BQU8sUUFBUSxVQUFVLE1BQU0sTUFBTSxpQkFBaUIsT0FBTztBQUUzRixXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQ3BFLFdBQUssUUFBUSxjQUFjLEdBQUcsTUFBTSxLQUFLO0FBQ3pDLFdBQUssUUFBUSxjQUFjLE1BQU0sUUFBUSxTQUFTO0FBQ2xELFdBQUssU0FBUyxjQUFjLE1BQU0sV0FBVyxXQUFXLFNBQVM7QUFFakUsVUFBSSxNQUFNLFdBQVcsS0FBSyxjQUFjLG1CQUFtQjtBQUN6RDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGFBQWEsTUFBTTtBQUV4QixXQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVUsTUFBTSxXQUFXLE9BQU87QUFFckUsVUFBSSxNQUFNLFdBQVcsVUFBVTtBQUM3QixhQUFLO0FBQUEsVUFDSDtBQUFBLFVBQ0EsUUFBUSxNQUFNLEtBQUssS0FBSyxjQUFjLEVBQUU7QUFBQSxVQUN4QztBQUFBLFVBQ0E7QUFBQSxZQUNFLEVBQUUsT0FBTyxTQUFTLE9BQU8sR0FBRyxNQUFNLEtBQUssR0FBRztBQUFBLFlBQzFDLEVBQUUsT0FBTyxhQUFhLE9BQU8sR0FBRyxNQUFNLElBQUk7QUFBQSxZQUMxQyxFQUFFLE9BQU8sYUFBYSxPQUFPLEdBQUcsS0FBSyxLQUFLLE1BQU0sUUFBUSxDQUFDLElBQUk7QUFBQSxVQUMvRDtBQUFBLFVBQ0E7QUFBQSxVQUNBLE1BQU0sS0FBSyxVQUFVLGNBQWM7QUFBQSxRQUNyQztBQUFBLE1BQ0YsV0FBVyxNQUFNLFdBQVcsY0FBYztBQUN4QyxhQUFLO0FBQUEsVUFDSDtBQUFBLFVBQ0EsUUFBUSxNQUFNLEtBQUs7QUFBQSxVQUNuQjtBQUFBLFVBQ0E7QUFBQSxZQUNFLEVBQUUsT0FBTyxTQUFTLE9BQU8sR0FBRyxNQUFNLEtBQUssR0FBRztBQUFBLFlBQzFDLEVBQUUsT0FBTyxhQUFhLE9BQU8sR0FBRyxNQUFNLElBQUk7QUFBQSxZQUMxQyxFQUFFLE9BQU8sY0FBYyxPQUFPLElBQUksS0FBSyxLQUFLLE1BQU0sUUFBUSxJQUFJLEVBQUUsR0FBRztBQUFBLFVBQ3JFO0FBQUEsVUFDQSxjQUFjLE1BQU0sUUFBUSxDQUFDO0FBQUEsVUFDN0IsTUFBTSxLQUFLLFVBQVUsWUFBWTtBQUFBLFFBQ25DO0FBQUEsTUFDRixXQUFXLE1BQU0sV0FBVyxZQUFZO0FBQ3RDLGNBQU0sU0FDSixNQUFNLGFBQWEsSUFDZixvSEFDQTtBQUNOLGFBQUs7QUFBQSxVQUNIO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsWUFDRSxFQUFFLE9BQU8sV0FBVyxPQUFPLFFBQVEsTUFBTSxLQUFLLEdBQUc7QUFBQSxZQUNqRCxFQUFFLE9BQU8sU0FBUyxPQUFPLEdBQUcsTUFBTSxLQUFLLEdBQUc7QUFBQSxZQUMxQyxFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUcsTUFBTSxTQUFTLEdBQUc7QUFBQSxVQUMvQztBQUFBLFVBQ0E7QUFBQSxVQUNBLE1BQU0sS0FBSyxVQUFVLFVBQVU7QUFBQSxRQUNqQztBQUFBLE1BQ0YsV0FBVyxNQUFNLFdBQVcsV0FBVztBQUNyQyxhQUFLO0FBQUEsVUFDSDtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFlBQ0UsRUFBRSxPQUFPLGVBQWUsT0FBTyxHQUFHLE1BQU0sS0FBSyxHQUFHO0FBQUEsWUFDaEQsRUFBRSxPQUFPLGNBQWMsT0FBTyxHQUFHLE1BQU0sU0FBUyxHQUFHO0FBQUEsWUFDbkQsRUFBRSxPQUFPLGVBQWUsT0FBTyxHQUFHLE1BQU0sV0FBVyxJQUFJLE1BQU0sV0FBVyxHQUFHO0FBQUEsVUFDN0U7QUFBQSxVQUNBO0FBQUEsVUFDQSxNQUFNLEtBQUssVUFBVSxVQUFVO0FBQUEsUUFDakM7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUNOLEtBQ0EsT0FDQSxNQUNBLE9BQ0EsYUFDQSxRQUNNO0FBQ04sV0FBSyxTQUFTLGNBQWM7QUFDNUIsV0FBSyxXQUFXLGNBQWM7QUFDOUIsV0FBSyxVQUFVLGNBQWM7QUFDN0IsV0FBSyxXQUFXLFlBQVk7QUFDNUIsaUJBQVcsS0FBSyxPQUFPO0FBQ3JCLGNBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZLDJCQUEyQixFQUFFLEtBQUssZ0NBQWdDLEVBQUUsS0FBSztBQUN6RixhQUFLLFdBQVcsWUFBWSxHQUFHO0FBQUEsTUFDakM7QUFDQSxXQUFLLGdCQUFnQixjQUFjO0FBQ25DLFdBQUssY0FBYztBQUNuQixXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLEVBQ0Y7OztBTnhNQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxRQUFRLEtBQUs7QUFBQSxVQUNqQixTQUFTLE1BQU07QUFBQSxVQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLElBQUksQ0FBQztBQUFBLFFBQ3BELENBQUM7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFNBQUssU0FBUyxRQUFRO0FBRXRCLFVBQU0sV0FBVyxJQUFJLFNBQVM7QUFFOUIsVUFBTSxNQUFNLElBQUksV0FBVztBQUFBLE1BQ3pCLFNBQVMsTUFBTSxTQUFTLGFBQWE7QUFBQSxNQUNyQyxhQUFhLE1BQU0sU0FBUyxlQUFlO0FBQUEsTUFDM0MsV0FBVyxNQUFNLFNBQVMsYUFBYTtBQUFBLE1BQ3ZDLGVBQWUsTUFBTSxTQUFTLFlBQVk7QUFBQSxNQUMxQyxjQUFjLE1BQU0sU0FBUyxXQUFXO0FBQUEsSUFDMUMsQ0FBQztBQUVELGFBQVMsU0FBUztBQUFBLE1BQ2hCLFNBQVMsTUFBTSxJQUFJLFVBQVU7QUFBQSxNQUM3QixlQUFlLENBQUMsTUFBTSxlQUFlLElBQUksS0FBSyxNQUFNLFVBQVU7QUFBQSxNQUM5RCxVQUFVLENBQUMsS0FBSyxTQUFTLGVBQWUsSUFBSSxXQUFXLEtBQUssU0FBUyxVQUFVO0FBQUEsSUFDakYsQ0FBQztBQUVELFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsUUFBUTtBQUFBLElBQ2xCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsYUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxTQUFTLFlBQVk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixtQkFBUyxlQUFlLEVBQUU7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFDVixpQkFBUyxhQUFhO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFlBQVk7QUFDVixpQkFBUyxlQUFlO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUyxVQUFVO0FBQUEsTUFDckI7QUFBQSxNQUNBLFNBQVM7QUFDUCxpQkFBUyxXQUFXO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFVBQVU7QUFDUixpQkFBUyxRQUFRO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFdBQVc7QUFDVCxpQkFBUyxTQUFTO0FBQUEsTUFDcEI7QUFBQSxNQUNBLGNBQWM7QUFDWixpQkFBUyxZQUFZO0FBQUEsTUFDdkI7QUFBQSxNQUNBLGlCQUFpQjtBQUNmLGlCQUFTLGVBQWU7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsZ0JBQWdCLGFBQXNCO0FBQ3BDLGlCQUFTLGdCQUFnQixXQUFXO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
