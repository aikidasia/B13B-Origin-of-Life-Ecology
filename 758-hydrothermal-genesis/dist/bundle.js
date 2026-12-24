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

  // ../tmp/pf-build-phaser-shim-vgUSyn/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-vgUSyn/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm_abyss: "assets/audio/bgm_abyss.mp3",
    sfx_valve: "assets/audio/sfx_valve.wav",
    sfx_bubble: "assets/audio/sfx_bubble.wav",
    sfx_rna: "assets/audio/sfx_rna.wav",
    sfx_encapsulate: "assets/audio/sfx_encapsulate.wav",
    sfx_pulse: "assets/audio/sfx_pulse.wav",
    sfx_replicate: "assets/audio/sfx_replicate.wav",
    sfx_sulfur_warn: "assets/audio/sfx_sulfur_warn.wav",
    sfx_harden: "assets/audio/sfx_harden.wav",
    sfx_sulfur_hit: "assets/audio/sfx_sulfur_hit.wav",
    sfx_milestone: "assets/audio/sfx_milestone.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "hydrothermal_genesis_mute",
        defaultSfxMinGapMs: 65
      });
    }
    async preload() {
      if (this.loaded) return;
      await this.audio.load(TRACKS);
      this.loaded = true;
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm_abyss", { loop: true, volume: 0.36, fadeMs: 700 });
      }
    }
    play(key, rate = 1, jitter = 0.04) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { rate, jitter });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/config.ts
  var SIM_CONFIG = {
    // Proton gradient (delta pH) sweet spot
    OPTIMAL_DELTA_MIN: 3.4,
    OPTIMAL_DELTA_MAX: 4.9,
    MAX_DELTA_PH: 6,
    // Starting state
    START_ATP: 24,
    MAX_ATP: 150,
    START_INTEGRITY: 100,
    // Membrane hardening
    HARDEN_COST: 25,
    HARDEN_DURATION: 5.5,
    // Rates
    ATP_RATE_OPTIMAL: 6.8,
    ATP_RATE_SUBOPTIMAL: 1.5,
    RNA_SYNTH_COST: 12,
    RNA_RATE_BASE: 0.24,
    LIPID_SPAWN_INTERVAL: 2.3,
    MAX_RNA: 6,
    MAX_LIPIDS: 7,
    MAX_PROTOCELLS: 5,
    // Protocell energy
    PROTOCELL_CHARGE_RATE: 11.5,
    PULSING_THRESHOLD: 78,
    AUTO_REPLICATE_THRESHOLD: 100,
    // Sulfur spikes
    FIRST_SULFUR_DELAY: 14,
    SULFUR_COOLDOWN_MIN: 14,
    SULFUR_COOLDOWN_MAX: 20,
    SULFUR_WARNING_DURATION: 3.8,
    SULFUR_ERUPT_DURATION: 2,
    SULFUR_DAMAGE: 24,
    // Milestone targets
    MS_GRADIENT_SECONDS: 4,
    MS_RNA_COUNT: 3,
    MS_ENCAPSULATE_COUNT: 2,
    MS_REPLICATE_COUNT: 3
  };
  var COLORS = {
    TEAL: "#14f1d9",
    CYAN: "#38bdf8",
    AMBER: "#f59e0b",
    MAGENTA: "#ff4d94",
    GOLD: "#ffd166",
    SULFUR: "#bef264",
    DANGER: "#fb7185",
    WHITE: "#ecfeff"
  };

  // src/hud.ts
  var HudController = class {
    hudTop;
    hudBottom;
    titleScreen;
    victoryScreen;
    gameoverScreen;
    startBtn;
    muteBtn;
    phValue;
    phBar;
    integrityValue;
    integrityBar;
    atpValue;
    repValue;
    sulfurBanner;
    sulfurTimer;
    msCount;
    msList;
    alkVal;
    acidVal;
    focusVal;
    hardenBtn;
    winTime;
    winReps;
    winDeflects;
    loseMs;
    loseRna;
    loseReps;
    lastScreen = "";
    constructor(callbacks) {
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.titleScreen = document.getElementById("title-screen");
      this.victoryScreen = document.getElementById("victory-screen");
      this.gameoverScreen = document.getElementById("gameover-screen");
      this.startBtn = document.getElementById("start-btn");
      this.muteBtn = document.getElementById("mute-btn");
      this.phValue = document.getElementById("ph-value");
      this.phBar = document.getElementById("ph-bar");
      this.integrityValue = document.getElementById("integrity-value");
      this.integrityBar = document.getElementById("integrity-bar");
      this.atpValue = document.getElementById("atp-value");
      this.repValue = document.getElementById("rep-value");
      this.sulfurBanner = document.getElementById("sulfur-banner");
      this.sulfurTimer = document.getElementById("sulfur-timer");
      this.msCount = document.getElementById("ms-count");
      this.msList = document.getElementById("milestone-list");
      this.alkVal = document.getElementById("alk-val");
      this.acidVal = document.getElementById("acid-val");
      this.focusVal = document.getElementById("focus-val");
      this.hardenBtn = document.getElementById("harden-btn");
      this.winTime = document.getElementById("win-time");
      this.winReps = document.getElementById("win-reps");
      this.winDeflects = document.getElementById("win-deflects");
      this.loseMs = document.getElementById("lose-ms");
      this.loseRna = document.getElementById("lose-rna");
      this.loseReps = document.getElementById("lose-reps");
      const hintEl = document.getElementById("control-hint");
      if (hintEl && window.matchMedia?.("(pointer: coarse)").matches) {
        hintEl.textContent = "Tap chimney valves, lipid bubbles, and pulsing protocells \xB7 Tap HARDEN to block sulfur";
      }
      this.startBtn.addEventListener("click", () => callbacks.onStart());
      document.getElementById("reset-btn")?.addEventListener("click", () => callbacks.onRestart());
      document.getElementById("win-replay-btn")?.addEventListener("click", () => callbacks.onRestart());
      document.getElementById("retry-btn")?.addEventListener("click", () => callbacks.onRestart());
      document.getElementById("continue-btn")?.addEventListener("click", () => callbacks.onContinue());
      this.muteBtn.addEventListener("click", () => {
        const muted = callbacks.onToggleMute();
        this.setMutedVisual(muted);
      });
      document.getElementById("alk-dec")?.addEventListener("click", () => callbacks.onAdjustAlkaline(-0.1));
      document.getElementById("alk-inc")?.addEventListener("click", () => callbacks.onAdjustAlkaline(0.1));
      document.getElementById("acid-dec")?.addEventListener("click", () => callbacks.onAdjustSeawater(-0.1));
      document.getElementById("acid-inc")?.addEventListener("click", () => callbacks.onAdjustSeawater(0.1));
      document.getElementById("focus-cycle")?.addEventListener("click", () => callbacks.onCycleFocus());
      this.hardenBtn.addEventListener("click", () => callbacks.onHarden());
    }
    setReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "IGNITE EXPERIMENT";
    }
    setMutedVisual(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507} MUTED" : "\u{1F50A} AUDIO";
    }
    sync(sim) {
      if (this.lastScreen !== sim.screen) {
        this.lastScreen = sim.screen;
        this.titleScreen.classList.toggle("hidden", sim.screen !== "title");
        this.victoryScreen.classList.toggle("hidden", sim.screen !== "victory");
        this.gameoverScreen.classList.toggle("hidden", sim.screen !== "gameover");
        const showHud = sim.screen === "playing";
        this.hudTop.classList.toggle("hidden", !showHud);
        this.hudBottom.classList.toggle("hidden", !showHud);
        if (sim.screen === "victory") {
          const mins = Math.floor(sim.elapsed / 60);
          const secs = Math.floor(sim.elapsed % 60).toString().padStart(2, "0");
          this.winTime.textContent = `${mins}:${secs}`;
          this.winReps.textContent = `${sim.replications}`;
          this.winDeflects.textContent = `${sim.spikesDeflected}`;
        } else if (sim.screen === "gameover") {
          this.loseMs.textContent = `${sim.milestonesDoneCount} / 5`;
          this.loseRna.textContent = `${sim.rnaSynthesized}`;
          this.loseReps.textContent = `${sim.replications}`;
        }
      }
      if (sim.screen !== "playing") return;
      const phState = sim.gradientOptimal ? "OPTIMAL" : sim.deltaPh < SIM_CONFIG.OPTIMAL_DELTA_MIN ? "LOW" : "HIGH";
      this.phValue.textContent = `${sim.deltaPh.toFixed(1)} \xB7 ${phState}`;
      this.phValue.className = `stat-value ${sim.gradientOptimal ? "optimal" : "warn"}`;
      const phPct = Math.min(100, Math.max(0, sim.deltaPh / SIM_CONFIG.MAX_DELTA_PH * 100));
      this.phBar.style.width = `${phPct.toFixed(1)}%`;
      const integ = Math.round(sim.integrity);
      if (sim.hardenTimer > 0) {
        this.integrityValue.textContent = `${integ}% \xB7 SHIELD ${sim.hardenTimer.toFixed(1)}s`;
        this.integrityValue.className = "stat-value gold";
        this.integrityBar.className = "bar-fill hardened";
      } else {
        this.integrityValue.textContent = `${integ}%`;
        this.integrityValue.className = `stat-value ${integ <= 35 ? "danger" : ""}`;
        this.integrityBar.className = `bar-fill ${integ <= 35 ? "low" : ""}`;
      }
      this.integrityBar.style.width = `${integ}%`;
      this.atpValue.textContent = `${Math.floor(sim.atp)}`;
      this.repValue.textContent = sim.endlessMode ? `${sim.replications} \u221E` : `${sim.replications} / ${SIM_CONFIG.MS_REPLICATE_COUNT}`;
      this.alkVal.textContent = `pH ${sim.alkalinePh.toFixed(1)}`;
      this.acidVal.textContent = `pH ${sim.seawaterPh.toFixed(1)}`;
      this.focusVal.textContent = sim.flowFocus === "rna" ? "RNA" : sim.flowFocus === "protocell" ? "CELL CORE" : "BALANCED";
      const canHarden = sim.atp >= SIM_CONFIG.HARDEN_COST && sim.hardenTimer <= 0.25;
      this.hardenBtn.disabled = !canHarden;
      const urgent = sim.sulfur.phase === "warning" && sim.hardenTimer <= 0.25;
      this.hardenBtn.classList.toggle("urgent", urgent);
      this.hardenBtn.textContent = sim.hardenTimer > 0.25 ? `\u{1F6E1} HARDENED (${sim.hardenTimer.toFixed(1)}s)` : `\u{1F6E1} HARDEN (${SIM_CONFIG.HARDEN_COST} ATP)`;
      const showSulfur = sim.sulfur.phase === "warning" || sim.sulfur.phase === "erupting";
      this.sulfurBanner.classList.toggle("hidden", !showSulfur);
      if (showSulfur) {
        const titleEl = document.getElementById("sulfur-banner-title");
        if (titleEl) {
          titleEl.textContent = sim.sulfur.phase === "warning" ? "\u26A0 TOXIC SULFUR SPIKE INCOMING" : sim.sulfur.deflectedCurrent ? "\u{1F6E1} SULFUR SPIKE DEFLECTED!" : "\u2620 CORROSIVE SULFUR ERUPTION!";
        }
        this.sulfurTimer.textContent = `${Math.max(0, sim.sulfur.timer).toFixed(1)}s`;
      }
      const milestones = sim.getMilestones();
      this.msCount.textContent = `${sim.milestonesDoneCount} / ${milestones.length}`;
      let foundActive = false;
      let html = "";
      for (const m of milestones) {
        const isActive = !m.done && !foundActive;
        if (isActive) foundActive = true;
        const cls = m.done ? "done" : isActive ? "active" : "";
        html += `<div class="ms-item ${cls}"><span class="ms-dot"></span><span>${m.label}</span><span class="ms-prog">${m.progressText}</span></div>`;
      }
      this.msList.innerHTML = html;
    }
  };

  // src/scenes/AbyssScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AbyssScene = class extends import_phaser.default.Scene {
    sim;
    soundCtrl;
    hud;
    onReadyCallback;
    bg;
    chimney;
    fxBack;
    fxFront;
    valveAlk;
    valveAcid;
    valveFocus;
    valveLabels = [];
    sulfurLeft;
    sulfurRight;
    rnaSprites = /* @__PURE__ */ new Map();
    lipidSprites = /* @__PURE__ */ new Map();
    protoSprites = /* @__PURE__ */ new Map();
    particles = [];
    popups = [];
    // Layout coordinates for the chimney center & height
    cx = 640;
    cy = 380;
    chimneyH = 520;
    chimneyW = 360;
    shakeTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "AbyssScene" });
    }
    init(data) {
      this.sim = data.sim;
      this.soundCtrl = data.soundCtrl;
      this.hud = data.hud;
      this.onReadyCallback = data.onReady;
    }
    preload() {
      this.load.image("abyss_bg", "assets/backgrounds/abyss_bg.png");
      this.load.image("chimney", "assets/sprites/chimney_structure.png");
      this.load.image("valve", "assets/sprites/valve_wheel.png");
      this.load.image("lipid", "assets/sprites/lipid_bubble.png");
      this.load.image("rna", "assets/sprites/rna_strand.png");
      this.load.image("protocell", "assets/sprites/protocell_base.png");
      this.load.image("protocell_energized", "assets/sprites/protocell_energized.png");
      this.load.image("sulfur", "assets/sprites/sulfur_plume.png");
    }
    create() {
      this.rnaSprites.clear();
      this.lipidSprites.clear();
      this.protoSprites.clear();
      this.particles = [];
      this.popups = [];
      this.valveLabels = [];
      this.bg = this.add.image(0, 0, "abyss_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.fxBack = this.add.graphics().setDepth(2);
      this.chimney = this.add.image(0, 0, "chimney").setOrigin(0.5, 0.5).setDepth(4);
      this.sulfurLeft = this.add.image(0, 0, "sulfur").setOrigin(0.5, 0.85).setDepth(5).setAlpha(0).setScale(0.1);
      this.sulfurRight = this.add.image(0, 0, "sulfur").setOrigin(0.5, 0.85).setDepth(5).setAlpha(0).setScale(0.1);
      this.valveAlk = this.createValve("ALKALINE\nVENT", COLORS.TEAL, () => {
        this.soundCtrl.unlockAndStartBgm();
        const next = this.sim.alkalineValve >= 0.9 ? 0.35 : this.sim.alkalineValve + 0.12;
        this.sim.setValves(next, this.sim.seawaterValve);
        this.soundCtrl.play("sfx_valve");
        this.tweens.add({ targets: this.valveAlk, angle: this.valveAlk.angle + 45, duration: 160, ease: "Back.easeOut" });
      });
      this.valveAcid = this.createValve("ACIDIC\nSEAWATER", COLORS.AMBER, () => {
        this.soundCtrl.unlockAndStartBgm();
        const next = this.sim.seawaterValve >= 0.9 ? 0.3 : this.sim.seawaterValve + 0.12;
        this.sim.setValves(this.sim.alkalineValve, next);
        this.soundCtrl.play("sfx_valve");
        this.tweens.add({ targets: this.valveAcid, angle: this.valveAcid.angle - 45, duration: 160, ease: "Back.easeOut" });
      });
      this.valveFocus = this.createValve("FLUX\nBAFFLE", COLORS.MAGENTA, () => {
        this.soundCtrl.unlockAndStartBgm();
        this.sim.cycleFocus();
        this.tweens.add({ targets: this.valveFocus, angle: this.valveFocus.angle + 60, duration: 180, ease: "Back.easeOut" });
      });
      this.fxFront = this.add.graphics().setDepth(14);
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height,
          vx: (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 18,
          r: 1.5 + Math.random() * 2.2,
          color: Math.random() > 0.35 ? 1372633 : 16096779,
          alpha: 0.25 + Math.random() * 0.4,
          life: Math.random() * 4,
          maxLife: 4 + Math.random() * 3
        });
      }
      this.onReadyCallback?.();
    }
    createValve(label, color, onClick) {
      const img = this.add.image(0, 0, "valve").setDepth(12).setInteractive({ useHandCursor: true });
      img.on("pointerdown", () => {
        if (this.sim.screen !== "playing") return;
        onClick();
      });
      img.on("pointerover", () => img.setTint(13630206));
      img.on("pointerout", () => img.clearTint());
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color,
        align: "center",
        stroke: "#040a1a",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(13);
      this.valveLabels.push(txt);
      return img;
    }
    layout(w, h) {
      const coverScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(coverScale);
      this.cx = w * 0.5;
      this.cy = h * 0.49;
      this.chimneyH = Math.min(h * 0.78, w * 0.62, 580);
      const chimneyScale = this.chimneyH / 512;
      this.chimneyW = 302 * chimneyScale;
      this.chimney.setPosition(this.cx, this.cy).setScale(chimneyScale);
      const valveScale = import_phaser.default.Math.Clamp(this.chimneyH / 1650, 0.22, 0.36);
      const valveOffsetX = this.chimneyW * 0.74;
      this.valveAlk.setPosition(this.cx - valveOffsetX, this.cy + this.chimneyH * 0.22).setScale(valveScale);
      this.valveLabels[0]?.setPosition(this.valveAlk.x, this.valveAlk.y + 42 * (valveScale / 0.3));
      this.valveAcid.setPosition(this.cx + valveOffsetX, this.cy + this.chimneyH * 0.04).setScale(valveScale);
      this.valveLabels[1]?.setPosition(this.valveAcid.x, this.valveAcid.y + 42 * (valveScale / 0.3));
      this.valveFocus.setPosition(this.cx - valveOffsetX, this.cy - this.chimneyH * 0.14).setScale(valveScale * 0.92);
      this.valveLabels[2]?.setPosition(this.valveFocus.x, this.valveFocus.y + 38 * (valveScale / 0.3));
      const sulfurScale = import_phaser.default.Math.Clamp(this.chimneyH / 1080, 0.36, 0.54);
      const sulfurX = Math.min(w * 0.41, this.chimneyW * 1.18);
      this.sulfurLeft.setPosition(this.cx - sulfurX, this.cy + this.chimneyH * 0.35);
      this.sulfurRight.setPosition(this.cx + sulfurX, this.cy + this.chimneyH * 0.35);
      this.sulfurLeft.setData("baseScale", sulfurScale);
      this.sulfurRight.setData("baseScale", sulfurScale);
    }
    /** Convert normalized chimney chamber coords (-1..1 X, 0..1 Y bottom-to-top) to screen pixels */
    normToWorld(nx, ny) {
      const x = this.cx + nx * (this.chimneyW * 0.44);
      const bottomY = this.cy + this.chimneyH * 0.31;
      const topY = this.cy - this.chimneyH * 0.33;
      const y = import_phaser.default.Math.Linear(bottomY, topY, ny);
      return { x, y };
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.sim.step(dt);
      const showInWorldLabels = this.sim.screen === "playing";
      for (const lbl of this.valveLabels) {
        lbl.setVisible(showInWorldLabels);
      }
      const events = this.sim.consumeEvents();
      for (const ev of events) {
        this.handleSimEvent(ev);
      }
      this.hud.sync(this.sim);
      this.renderEffects(dt);
      this.syncEntities(dt);
      this.updatePopups(dt);
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        const mag = this.shakeTime / 0.35 * 6;
        this.cameras.main.setScroll((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      } else {
        this.cameras.main.setScroll(0, 0);
      }
    }
    handleSimEvent(ev) {
      if (ev.type === "sfx" && ev.sfx) {
        this.soundCtrl.play(ev.sfx);
        return;
      }
      if (ev.type === "popup" && ev.text) {
        const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.5);
        this.spawnPopup(ev.text, ev.color ?? COLORS.TEAL, pos.x, pos.y);
        return;
      }
      if (ev.type === "replicate_burst") {
        const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.72);
        this.spawnBurst(pos.x, pos.y, 16765286, 22);
        this.spawnBurst(pos.x, pos.y, 16731540, 14);
        return;
      }
      if (ev.type === "encapsulate") {
        const pos = this.normToWorld(ev.nx ?? 0, ev.ny ?? 0.6);
        this.spawnBurst(pos.x, pos.y, 1372633, 14);
        return;
      }
      if (ev.type === "sulfur_hit") {
        this.shakeTime = 0.35;
        this.spawnBurst(this.cx, this.cy, 12513892, 24);
        return;
      }
      if (ev.type === "sulfur_deflect") {
        this.spawnBurst(this.cx, this.cy, 1372633, 20);
        this.spawnBurst(this.cx, this.cy, 16765286, 16);
        return;
      }
      if (ev.type === "harden") {
        this.spawnBurst(this.cx, this.cy, 16765286, 16);
      }
    }
    spawnPopup(message, color, x, y) {
      while (this.popups.length >= 4) {
        const oldest = this.popups.shift();
        oldest?.text.destroy();
      }
      let adjustedY = y;
      for (let pass = 0; pass < 4; pass++) {
        const tooClose = this.popups.some(
          (p) => Math.abs(p.text.x - x) < 180 && Math.abs(p.text.y - adjustedY) < 28
        );
        if (!tooClose) break;
        adjustedY -= 30;
      }
      adjustedY = import_phaser.default.Math.Clamp(adjustedY, 96, this.scale.height - 120);
      const text = this.add.text(x, adjustedY, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#040918",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.popups.push({ text, vy: -32, life: 0, maxLife: 1.4 });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.3;
        const spd = 45 + Math.random() * 115;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.2 + Math.random() * 3,
          color,
          alpha: 0.95,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45
        });
      }
    }
    renderEffects(dt) {
      const t = this.sim.elapsed;
      this.fxBack.clear();
      this.fxFront.clear();
      const alkFlow = this.sim.alkalineValve;
      const alkStart = { x: this.valveAlk.x + 26, y: this.valveAlk.y };
      const alkEnd = this.normToWorld(-0.18, 0.18);
      this.fxBack.lineStyle(5 + alkFlow * 8, 1372633, 0.25 + alkFlow * 0.35);
      this.fxBack.beginPath();
      this.fxBack.moveTo(alkStart.x, alkStart.y);
      this.fxBack.lineTo(alkEnd.x, alkEnd.y);
      this.fxBack.strokePath();
      const acidFlow = this.sim.seawaterValve;
      const acidStart = { x: this.valveAcid.x - 26, y: this.valveAcid.y };
      const acidEnd = this.normToWorld(0.22, 0.44);
      this.fxBack.lineStyle(5 + acidFlow * 8, 16096779, 0.22 + acidFlow * 0.35);
      this.fxBack.beginPath();
      this.fxBack.moveTo(acidStart.x, acidStart.y);
      this.fxBack.lineTo(acidEnd.x, acidEnd.y);
      this.fxBack.strokePath();
      if (Math.random() < 0.35 + alkFlow * 0.4) {
        this.particles.push({
          x: alkStart.x + (Math.random() - 0.5) * 14,
          y: alkStart.y + (Math.random() - 0.5) * 14,
          vx: (alkEnd.x - alkStart.x) * 1.4,
          vy: (alkEnd.y - alkStart.y) * 1.4 - 18,
          r: 2.5 + Math.random() * 2.5,
          color: 1372633,
          alpha: 0.78,
          life: 0,
          maxLife: 0.75
        });
      }
      if (Math.random() < 0.35 + acidFlow * 0.4) {
        this.particles.push({
          x: acidStart.x + (Math.random() - 0.5) * 14,
          y: acidStart.y + (Math.random() - 0.5) * 14,
          vx: (acidEnd.x - acidStart.x) * 1.4,
          vy: (acidEnd.y - acidStart.y) * 1.4,
          r: 2.4 + Math.random() * 2.4,
          color: 16096779,
          alpha: 0.72,
          life: 0,
          maxLife: 0.75
        });
      }
      if (this.sim.gradientEfficiency > 0.65) {
        const arcAlpha = this.sim.gradientOptimal ? 0.55 + Math.sin(t * 10) * 0.2 : 0.22;
        const p1 = this.normToWorld(-0.28, 0.26);
        const p2 = this.normToWorld(0.28, 0.26);
        const p3 = this.normToWorld(-0.25, 0.54);
        const p4 = this.normToWorld(0.25, 0.54);
        this.fxFront.lineStyle(2.2, this.sim.gradientOptimal ? 1372633 : 3718648, arcAlpha);
        this.drawZigZagArc(this.fxFront, p1.x, p1.y, p2.x, p2.y, t * 8);
        this.drawZigZagArc(this.fxFront, p3.x, p3.y, p4.x, p4.y, t * 8 + 2.1);
      }
      if (this.sim.hardenTimer > 0) {
        const pulse = 0.65 + Math.sin(t * 12) * 0.2;
        const rx = this.chimneyW * 0.62;
        const ry = this.chimneyH * 0.46;
        this.fxFront.lineStyle(4, 16765286, pulse);
        this.fxFront.strokeEllipse(this.cx, this.cy + 8, rx * 2, ry * 2);
        this.fxFront.fillStyle(1372633, 0.09);
        this.fxFront.fillEllipse(this.cx, this.cy + 8, rx * 2, ry * 2);
      }
      const s = this.sim.sulfur;
      const activeSprite = s.side === "left" ? this.sulfurLeft : this.sulfurRight;
      const inactiveSprite = s.side === "left" ? this.sulfurRight : this.sulfurLeft;
      inactiveSprite.setAlpha(0);
      if (s.phase === "warning" || s.phase === "erupting") {
        const baseScale = activeSprite.getData("baseScale") || 0.45;
        const isErupt = s.phase === "erupting";
        activeSprite.setAlpha(isErupt ? 0.98 : 0.45 + Math.sin(t * 14) * 0.25);
        activeSprite.setScale(isErupt ? baseScale * 1.18 : baseScale * 0.72);
        if (isErupt) {
          const dir = s.side === "left" ? 1 : -1;
          this.particles.push({
            x: activeSprite.x,
            y: activeSprite.y - 40,
            vx: dir * (130 + Math.random() * 80),
            vy: -30 - Math.random() * 50,
            r: 4 + Math.random() * 4,
            color: 12513892,
            alpha: 0.85,
            life: 0,
            maxLife: 0.65
          });
        }
      } else {
        activeSprite.setAlpha(0);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const fade = 1 - p.life / p.maxLife;
        this.fxFront.fillStyle(p.color, p.alpha * fade);
        this.fxFront.fillCircle(p.x, p.y, p.r);
      }
    }
    drawZigZagArc(g, x1, y1, x2, y2, phase) {
      const steps = 6;
      g.beginPath();
      g.moveTo(x1, y1);
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        const x = import_phaser.default.Math.Linear(x1, x2, u);
        const y = import_phaser.default.Math.Linear(y1, y2, u) + Math.sin(phase + i * 2.4) * 7;
        g.lineTo(x, y);
      }
      g.lineTo(x2, y2);
      g.strokePath();
    }
    syncEntities(_dt) {
      const baseScale = import_phaser.default.Math.Clamp(this.chimneyH / 2300, 0.16, 0.27);
      const activeRnaIds = /* @__PURE__ */ new Set();
      for (const r of this.sim.rnas) {
        activeRnaIds.add(r.id);
        let spr = this.rnaSprites.get(r.id);
        if (!spr) {
          spr = this.add.image(0, 0, "rna").setDepth(8);
          this.rnaSprites.set(r.id, spr);
        }
        const pos = this.normToWorld(r.nx, r.ny);
        spr.setPosition(pos.x, pos.y);
        spr.setScale(baseScale * (0.7 + r.maturity * 0.45));
        spr.setAngle(Math.sin(this.sim.elapsed * 2.2 + r.id) * 18);
      }
      for (const [id, spr] of this.rnaSprites) {
        if (!activeRnaIds.has(id)) {
          spr.destroy();
          this.rnaSprites.delete(id);
        }
      }
      const activeLipidIds = /* @__PURE__ */ new Set();
      for (const l of this.sim.lipids) {
        activeLipidIds.add(l.id);
        let spr = this.lipidSprites.get(l.id);
        if (!spr) {
          spr = this.add.image(0, 0, "lipid").setDepth(9).setInteractive({ useHandCursor: true });
          spr.on("pointerdown", () => {
            this.soundCtrl.unlockAndStartBgm();
            this.sim.interactLipid(l.id);
          });
          this.lipidSprites.set(l.id, spr);
        }
        const pos = this.normToWorld(l.nx, l.ny);
        spr.setPosition(pos.x, pos.y);
        spr.setScale(baseScale * 0.92 * l.radius);
        spr.setAlpha(0.88);
      }
      for (const [id, spr] of this.lipidSprites) {
        if (!activeLipidIds.has(id)) {
          spr.destroy();
          this.lipidSprites.delete(id);
        }
      }
      const activeProtoIds = /* @__PURE__ */ new Set();
      for (const p of this.sim.protocells) {
        activeProtoIds.add(p.id);
        let spr = this.protoSprites.get(p.id);
        if (!spr) {
          spr = this.add.image(0, 0, "protocell").setDepth(10).setInteractive({ useHandCursor: true });
          spr.on("pointerdown", () => {
            this.soundCtrl.unlockAndStartBgm();
            this.sim.interactProtocell(p.id);
          });
          this.protoSprites.set(p.id, spr);
        }
        const pos = this.normToWorld(p.nx, p.ny);
        spr.setPosition(pos.x, pos.y);
        const targetKey = p.pulsing ? "protocell_energized" : "protocell";
        if (spr.texture.key !== targetKey) {
          spr.setTexture(targetKey);
        }
        const pulseBeat = p.pulsing ? 1 + Math.sin(p.pulsePhase) * 0.14 : 1 + Math.sin(p.pulsePhase) * 0.03;
        spr.setScale(baseScale * 1.18 * pulseBeat);
        const ringRadius = 256 * baseScale * 0.62;
        if (p.pulsing) {
          const wave = p.pulsePhase * 0.35 % 1;
          this.fxFront.lineStyle(3, 16765286, (1 - wave) * 0.9);
          this.fxFront.strokeCircle(pos.x, pos.y, ringRadius * (0.9 + wave * 0.75));
          this.fxFront.lineStyle(2.5, 16731540, 0.75);
          this.fxFront.strokeCircle(pos.x, pos.y, ringRadius * (0.7 + Math.sin(p.pulsePhase) * 0.12));
        } else {
          const pct = p.energy / 100;
          this.fxFront.lineStyle(2.5, 1372633, 0.6);
          this.fxFront.beginPath();
          this.fxFront.arc(pos.x, pos.y, ringRadius * 1.06, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
          this.fxFront.strokePath();
        }
      }
      for (const [id, spr] of this.protoSprites) {
        if (!activeProtoIds.has(id)) {
          spr.destroy();
          this.protoSprites.delete(id);
        }
      }
    }
    updatePopups(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        pop.text.y += pop.vy * dt;
        const t = pop.life / pop.maxLife;
        pop.text.setAlpha(t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3));
        if (pop.life >= pop.maxLife) {
          pop.text.destroy();
          this.popups.splice(i, 1);
        }
      }
    }
  };

  // src/sim.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var HydrothermalSim = class {
    screen = "title";
    elapsed = 0;
    score = 0;
    endlessMode = false;
    // Player controls (valve positions 0..1)
    alkalineValve = 0.62;
    // controls alkaline vent pH (8.4 .. 11.4)
    seawaterValve = 0.55;
    // controls acidic seawater pH (4.8 .. 7.4)
    flowFocus = "balanced";
    // Effective live chemistry (with gentle natural ocean pressure drift)
    alkalinePh = 10.2;
    seawaterPh = 6;
    deltaPh = 4.2;
    gradientOptimal = true;
    gradientEfficiency = 1;
    // Resources
    atp = SIM_CONFIG.START_ATP;
    integrity = SIM_CONFIG.START_INTEGRITY;
    hardenTimer = 0;
    // Progress & stats
    optimalGradientSeconds = 0;
    rnaSynthesized = 0;
    rnaProgress = 0;
    encapsulations = 0;
    pulsingReached = false;
    replications = 0;
    spikesDeflected = 0;
    // Entities inside the porous chimney
    rnas = [];
    lipids = [];
    protocells = [];
    // Sulfur spike state machine
    sulfur = {
      phase: "idle",
      timer: 0,
      cooldown: SIM_CONFIG.FIRST_SULFUR_DELAY,
      side: "right",
      deflectedCurrent: false
    };
    nextId = 1;
    lipidSpawnTimer = 0.9;
    pulseSoundTimer = 0;
    milestonesDoneSet = /* @__PURE__ */ new Set();
    events = [];
    constructor() {
      this.seedAmbientPreview();
    }
    seedAmbientPreview() {
      this.rnas = [
        { id: this.nextId++, nx: -0.18, ny: 0.42, vx: 0.04, vy: 0.03, maturity: 0.85, age: 1 },
        { id: this.nextId++, nx: 0.2, ny: 0.52, vx: -0.03, vy: 0.02, maturity: 1, age: 2 }
      ];
      this.lipids = [
        { id: this.nextId++, nx: -0.22, ny: 0.18, vx: 0.03, vy: 0.12, radius: 1, age: 0 },
        { id: this.nextId++, nx: 0.24, ny: 0.64, vx: -0.02, vy: 0.11, radius: 0.9, age: 1 }
      ];
      this.protocells = [
        {
          id: this.nextId++,
          nx: 0.02,
          ny: 0.78,
          vx: 0.02,
          vy: 0.015,
          energy: 65,
          pulsing: false,
          pulsePhase: 0,
          replicatedCount: 0,
          age: 0
        }
      ];
    }
    startNewExperiment() {
      this.screen = "playing";
      this.elapsed = 0;
      this.score = 0;
      this.endlessMode = false;
      this.alkalineValve = 0.62;
      this.seawaterValve = 0.55;
      this.flowFocus = "balanced";
      this.atp = SIM_CONFIG.START_ATP;
      this.integrity = SIM_CONFIG.START_INTEGRITY;
      this.hardenTimer = 0;
      this.optimalGradientSeconds = 0;
      this.rnaSynthesized = 0;
      this.rnaProgress = 0.35;
      this.encapsulations = 0;
      this.pulsingReached = false;
      this.replications = 0;
      this.spikesDeflected = 0;
      this.milestonesDoneSet.clear();
      this.rnas = [];
      this.lipids = [
        { id: this.nextId++, nx: -0.16, ny: 0.22, vx: 0.02, vy: 0.11, radius: 0.95, age: 0 },
        { id: this.nextId++, nx: 0.18, ny: 0.54, vx: -0.02, vy: 0.1, radius: 1.05, age: 0 }
      ];
      this.protocells = [];
      this.sulfur = {
        phase: "idle",
        timer: 0,
        cooldown: SIM_CONFIG.FIRST_SULFUR_DELAY,
        side: "right",
        deflectedCurrent: false
      };
      this.lipidSpawnTimer = 1.2;
      this.pulseSoundTimer = 0;
      this.recalcChemistry();
      this.emit({ type: "popup", text: "VENT ACTIVE \xB7 BALANCE \u0394pH", color: COLORS.TEAL, nx: 0, ny: 0.25 });
    }
    continueEndless() {
      this.endlessMode = true;
      this.screen = "playing";
      this.emit({ type: "popup", text: "ENDLESS ABIOGENESIS MODE", color: COLORS.GOLD, nx: 0, ny: 0.72 });
    }
    adjustAlkaline(delta) {
      const next = clamp(Math.round((this.alkalineValve + delta) * 20) / 20, 0.05, 1);
      if (next !== this.alkalineValve) {
        this.alkalineValve = next;
        this.recalcChemistry();
        this.emit({ type: "sfx", sfx: "sfx_valve" });
      }
    }
    adjustSeawater(delta) {
      const next = clamp(Math.round((this.seawaterValve + delta) * 20) / 20, 0.05, 1);
      if (next !== this.seawaterValve) {
        this.seawaterValve = next;
        this.recalcChemistry();
        this.emit({ type: "sfx", sfx: "sfx_valve" });
      }
    }
    cycleFocus() {
      const order = ["rna", "balanced", "protocell"];
      const idx = order.indexOf(this.flowFocus);
      this.flowFocus = order[(idx + 1) % order.length];
      this.emit({ type: "sfx", sfx: "sfx_valve" });
      const label = this.flowFocus === "rna" ? "FLUX \u2192 RNA SYNTHESIS" : this.flowFocus === "protocell" ? "FLUX \u2192 PROTOCELL CORE" : "FLUX \u2192 BALANCED";
      this.emit({ type: "popup", text: label, color: COLORS.MAGENTA, nx: 0, ny: 0.56 });
    }
    setValves(alkaline, seawater, focus) {
      this.alkalineValve = clamp(alkaline, 0.05, 1);
      this.seawaterValve = clamp(seawater, 0.05, 1);
      if (focus) this.flowFocus = focus;
      this.recalcChemistry();
    }
    hardenMembrane() {
      if (this.screen !== "playing") return false;
      if (this.hardenTimer > 0.25) return false;
      if (this.atp < SIM_CONFIG.HARDEN_COST) {
        this.emit({ type: "popup", text: "NEED 25 ATP!", color: COLORS.DANGER, nx: 0, ny: 0.5 });
        return false;
      }
      this.atp = Math.max(0, this.atp - SIM_CONFIG.HARDEN_COST);
      this.hardenTimer = SIM_CONFIG.HARDEN_DURATION;
      this.emit({ type: "harden" });
      this.emit({ type: "sfx", sfx: "sfx_harden" });
      this.emit({ type: "popup", text: "MEMBRANE HARDENED!", color: COLORS.GOLD, nx: 0, ny: 0.52 });
      return true;
    }
    triggerSulfurNow() {
      if (this.screen !== "playing") return;
      if (this.sulfur.phase === "idle") {
        this.sulfur.cooldown = 0.05;
      }
    }
    /** Player clicks/taps a floating lipid bubble to guide it toward an RNA strand */
    interactLipid(id) {
      if (this.screen !== "playing") return false;
      const lipid = this.lipids.find((l) => l.id === id);
      if (!lipid) return false;
      this.emit({ type: "sfx", sfx: "sfx_bubble" });
      const targetRna = this.rnas.find((r) => r.maturity >= 0.75);
      if (targetRna && this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
        this.encapsulate(lipid, targetRna);
        this.atp = clamp(this.atp + 4, 0, SIM_CONFIG.MAX_ATP);
        return true;
      }
      lipid.vy = Math.min(0.26, lipid.vy + 0.09);
      this.atp = clamp(this.atp + 2, 0, SIM_CONFIG.MAX_ATP);
      this.emit({ type: "popup", text: "+2 ATP", color: COLORS.TEAL, nx: lipid.nx, ny: lipid.ny });
      return true;
    }
    /** Player clicks/taps a protocell — if pulsing, triggers immediate self-replication! */
    interactProtocell(id) {
      if (this.screen !== "playing") return false;
      const cell = this.protocells.find((p) => p.id === id);
      if (!cell) return false;
      if (cell.pulsing) {
        this.triggerReplication(cell);
        return true;
      }
      cell.energy = clamp(cell.energy + 12, 0, SIM_CONFIG.AUTO_REPLICATE_THRESHOLD);
      this.emit({ type: "sfx", sfx: "sfx_bubble" });
      this.emit({ type: "popup", text: "CORE +12%", color: COLORS.MAGENTA, nx: cell.nx, ny: cell.ny });
      return true;
    }
    consumeEvents() {
      if (this.events.length === 0) return [];
      const copy = this.events;
      this.events = [];
      return copy;
    }
    getMilestones() {
      const m1 = this.milestonesDoneSet.has("gradient");
      const m2 = this.milestonesDoneSet.has("polymerize");
      const m3 = this.milestonesDoneSet.has("encapsulate");
      const m4 = this.milestonesDoneSet.has("pulsing");
      const m5 = this.milestonesDoneSet.has("replicate");
      return [
        {
          id: "gradient",
          label: "Proton Gradient",
          done: m1,
          progressText: m1 ? "DONE" : `${Math.min(SIM_CONFIG.MS_GRADIENT_SECONDS, this.optimalGradientSeconds).toFixed(1)}/${SIM_CONFIG.MS_GRADIENT_SECONDS}s`
        },
        {
          id: "polymerize",
          label: "RNA Chains",
          done: m2,
          progressText: m2 ? "DONE" : `${Math.min(SIM_CONFIG.MS_RNA_COUNT, this.rnaSynthesized)}/${SIM_CONFIG.MS_RNA_COUNT}`
        },
        {
          id: "encapsulate",
          label: "Lipid Protocells",
          done: m3,
          progressText: m3 ? "DONE" : `${Math.min(SIM_CONFIG.MS_ENCAPSULATE_COUNT, this.encapsulations)}/${SIM_CONFIG.MS_ENCAPSULATE_COUNT}`
        },
        {
          id: "pulsing",
          label: "Pulsing Core",
          done: m4,
          progressText: m4 ? "DONE" : this.protocells.length > 0 ? `${Math.round(Math.max(...this.protocells.map((p) => p.energy)))}%` : "0%"
        },
        {
          id: "replicate",
          label: "Self-Replication",
          done: m5,
          progressText: m5 ? "DONE" : `${Math.min(SIM_CONFIG.MS_REPLICATE_COUNT, this.replications)}/${SIM_CONFIG.MS_REPLICATE_COUNT}`
        }
      ];
    }
    get milestonesDoneCount() {
      return this.milestonesDoneSet.size;
    }
    step(dt) {
      const safeDt = clamp(dt, 0, 0.1);
      if (this.screen === "title") {
        this.stepAmbient(safeDt);
        return;
      }
      if (this.screen !== "playing") return;
      this.elapsed += safeDt;
      if (this.hardenTimer > 0) {
        this.hardenTimer = Math.max(0, this.hardenTimer - safeDt);
      }
      this.recalcChemistry();
      this.stepProtonPumps(safeDt);
      this.stepLipidsAndEncapsulation(safeDt);
      this.stepProtocells(safeDt);
      this.stepSulfur(safeDt);
      this.checkMilestones();
    }
    stepAmbient(dt) {
      this.elapsed += dt;
      this.recalcChemistry();
      for (const l of this.lipids) {
        l.age += dt;
        l.ny += l.vy * dt * 0.7;
        l.nx += Math.sin(this.elapsed * 1.4 + l.id) * 0.08 * dt;
        if (l.ny > 0.98) {
          l.ny = 0.08;
          l.nx = Math.sin(this.elapsed * 3.1 + l.id) * 0.35;
        }
      }
      for (const r of this.rnas) {
        r.age += dt;
        r.nx = clamp(r.nx + Math.sin(this.elapsed + r.id) * 0.04 * dt, -0.42, 0.42);
      }
      for (const p of this.protocells) {
        p.age += dt;
        p.pulsePhase += dt * 3.2;
        p.nx = clamp(p.nx + Math.cos(this.elapsed * 0.8 + p.id) * 0.04 * dt, -0.36, 0.36);
      }
    }
    recalcChemistry() {
      const ventDrift = Math.sin(this.elapsed * 0.23) * 0.55 + Math.cos(this.elapsed * 0.11) * 0.25;
      const seaDrift = Math.cos(this.elapsed * 0.19) * 0.45;
      this.alkalinePh = clamp(8.3 + this.alkalineValve * 3.1 + ventDrift, 7.6, 11.8);
      this.seawaterPh = clamp(7.5 - this.seawaterValve * 2.6 + seaDrift, 4.4, 7.8);
      this.deltaPh = clamp(this.alkalinePh - this.seawaterPh, 0, SIM_CONFIG.MAX_DELTA_PH);
      const inSweetSpot = this.deltaPh >= SIM_CONFIG.OPTIMAL_DELTA_MIN && this.deltaPh <= SIM_CONFIG.OPTIMAL_DELTA_MAX;
      this.gradientOptimal = inSweetSpot;
      if (inSweetSpot) {
        this.gradientEfficiency = 1;
      } else if (this.deltaPh < SIM_CONFIG.OPTIMAL_DELTA_MIN) {
        this.gradientEfficiency = clamp(this.deltaPh / SIM_CONFIG.OPTIMAL_DELTA_MIN, 0.1, 0.85);
      } else {
        const over = this.deltaPh - SIM_CONFIG.OPTIMAL_DELTA_MAX;
        this.gradientEfficiency = clamp(1 - over * 0.45, 0.2, 0.85);
      }
    }
    stepProtonPumps(dt) {
      if (this.gradientOptimal) {
        this.optimalGradientSeconds += dt;
        this.atp = clamp(this.atp + SIM_CONFIG.ATP_RATE_OPTIMAL * dt, 0, SIM_CONFIG.MAX_ATP);
        this.score += Math.round(dt * 12);
        if (this.sulfur.phase !== "erupting" && this.integrity < 100) {
          this.integrity = clamp(this.integrity + dt * 0.8, 0, 100);
        }
      } else {
        this.atp = clamp(
          this.atp + SIM_CONFIG.ATP_RATE_SUBOPTIMAL * this.gradientEfficiency * dt,
          0,
          SIM_CONFIG.MAX_ATP
        );
      }
      const rnaMult = this.flowFocus === "rna" ? 1.55 : this.flowFocus === "balanced" ? 1.05 : 0.65;
      if (this.rnas.length < SIM_CONFIG.MAX_RNA && this.atp >= 6) {
        this.rnaProgress += SIM_CONFIG.RNA_RATE_BASE * this.gradientEfficiency * rnaMult * dt;
        if (this.rnaProgress >= 1) {
          this.rnaProgress -= 1;
          const nx = Math.sin(this.elapsed * 5.7 + this.nextId) * 0.34;
          const ny = 0.34 + Math.cos(this.elapsed * 3.3 + this.nextId) * 0.08;
          this.rnas.push({
            id: this.nextId++,
            nx,
            ny,
            vx: Math.sin(this.nextId * 2.1) * 0.06,
            vy: 0.025,
            maturity: 0.4,
            age: 0
          });
          this.rnaSynthesized += 1;
          this.score += 50;
          this.emit({ type: "sfx", sfx: "sfx_rna" });
          this.emit({ type: "popup", text: "RNA POLYMERIZED!", color: COLORS.MAGENTA, nx, ny });
        }
      }
      for (const r of this.rnas) {
        r.age += dt;
        r.maturity = clamp(r.maturity + dt * 0.28 * this.gradientEfficiency, 0, 1);
        r.nx += r.vx * dt;
        r.ny += r.vy * dt;
        if (r.nx < -0.38 || r.nx > 0.38) r.vx *= -1;
        if (r.ny > 0.68) r.vy = -Math.abs(r.vy) * 0.5;
        if (r.ny < 0.28) r.vy = Math.abs(r.vy) * 0.6;
      }
    }
    stepLipidsAndEncapsulation(dt) {
      this.lipidSpawnTimer -= dt;
      if (this.lipidSpawnTimer <= 0 && this.lipids.length < SIM_CONFIG.MAX_LIPIDS) {
        this.lipidSpawnTimer = SIM_CONFIG.LIPID_SPAWN_INTERVAL * (0.85 + this.nextId % 3 * 0.12);
        const nx = Math.sin(this.elapsed * 4.3 + this.nextId) * 0.36;
        this.lipids.push({
          id: this.nextId++,
          nx,
          ny: 0.08,
          vx: Math.cos(this.nextId * 1.7) * 0.05,
          vy: 0.11 + this.nextId % 3 * 0.02,
          radius: 0.85 + this.nextId % 3 * 0.12,
          age: 0
        });
      }
      const toRemoveLipids = /* @__PURE__ */ new Set();
      for (const l of this.lipids) {
        l.age += dt;
        l.nx = clamp(l.nx + (l.vx + Math.sin(this.elapsed * 1.9 + l.id) * 0.06) * dt, -0.45, 0.45);
        l.ny += l.vy * dt;
        if (this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
          for (const r of this.rnas) {
            if (r.maturity < 0.72) continue;
            const dx = l.nx - r.nx;
            const dy = l.ny - r.ny;
            if (dx * dx + dy * dy < 0.024) {
              this.encapsulate(l, r);
              toRemoveLipids.add(l.id);
              break;
            }
          }
        }
        if (l.ny > 1.04) {
          toRemoveLipids.add(l.id);
        }
      }
      if (toRemoveLipids.size > 0) {
        this.lipids = this.lipids.filter((l) => !toRemoveLipids.has(l.id));
      }
    }
    encapsulate(lipid, rna) {
      this.rnas = this.rnas.filter((r) => r.id !== rna.id);
      this.lipids = this.lipids.filter((l) => l.id !== lipid.id);
      const cell = {
        id: this.nextId++,
        nx: clamp((lipid.nx + rna.nx) * 0.5, -0.34, 0.34),
        ny: clamp(Math.max(0.58, rna.ny + 0.12), 0.56, 0.86),
        vx: Math.sin(this.nextId * 2.5) * 0.05,
        vy: 0.02,
        energy: 18,
        pulsing: false,
        pulsePhase: 0,
        replicatedCount: 0,
        age: 0
      };
      this.protocells.push(cell);
      this.encapsulations += 1;
      this.score += 120;
      this.emit({ type: "encapsulate", nx: cell.nx, ny: cell.ny });
      this.emit({ type: "sfx", sfx: "sfx_encapsulate" });
      this.emit({ type: "popup", text: "PROTOCELL ENCAPSULATED!", color: COLORS.TEAL, nx: cell.nx, ny: cell.ny });
    }
    stepProtocells(dt) {
      const cellMult = this.flowFocus === "protocell" ? 1.6 : this.flowFocus === "balanced" ? 1.05 : 0.65;
      let anyPulsing = false;
      const readyToAutoReplicate = [];
      for (const p of this.protocells) {
        p.age += dt;
        p.nx += p.vx * dt;
        p.ny += p.vy * dt;
        if (p.nx < -0.35 || p.nx > 0.35) p.vx *= -1;
        if (p.ny < 0.58 || p.ny > 0.88) p.vy *= -1;
        const charge = SIM_CONFIG.PROTOCELL_CHARGE_RATE * this.gradientEfficiency * cellMult * dt;
        p.energy = clamp(p.energy + charge, 0, SIM_CONFIG.AUTO_REPLICATE_THRESHOLD);
        const wasPulsing = p.pulsing;
        p.pulsing = p.energy >= SIM_CONFIG.PULSING_THRESHOLD;
        if (p.pulsing) {
          anyPulsing = true;
          p.pulsePhase += dt * 7.5;
          if (!wasPulsing) {
            this.pulsingReached = true;
            this.emit({ type: "sfx", sfx: "sfx_pulse" });
            this.emit({ type: "popup", text: "CORE PULSING \xB7 TAP TO DIVIDE!", color: COLORS.GOLD, nx: p.nx, ny: p.ny });
          }
          if (p.energy >= SIM_CONFIG.AUTO_REPLICATE_THRESHOLD) {
            readyToAutoReplicate.push(p);
          }
        } else {
          p.pulsePhase += dt * 2;
        }
      }
      if (anyPulsing) {
        this.pulseSoundTimer -= dt;
        if (this.pulseSoundTimer <= 0) {
          this.pulseSoundTimer = 1.65;
          this.emit({ type: "sfx", sfx: "sfx_pulse" });
        }
      }
      for (const cell of readyToAutoReplicate) {
        this.triggerReplication(cell);
      }
    }
    triggerReplication(cell) {
      cell.energy = 24;
      cell.pulsing = false;
      cell.replicatedCount += 1;
      this.replications += 1;
      this.score += 300;
      this.atp = clamp(this.atp + 12, 0, SIM_CONFIG.MAX_ATP);
      if (this.protocells.length < SIM_CONFIG.MAX_PROTOCELLS) {
        this.protocells.push({
          id: this.nextId++,
          nx: clamp(cell.nx + (cell.nx >= 0 ? -0.18 : 0.18), -0.35, 0.35),
          ny: clamp(cell.ny + 0.04, 0.58, 0.88),
          vx: -cell.vx || 0.04,
          vy: -cell.vy || 0.02,
          energy: 22,
          pulsing: false,
          pulsePhase: 0,
          replicatedCount: 0,
          age: 0
        });
      }
      this.emit({ type: "replicate_burst", nx: cell.nx, ny: cell.ny });
      this.emit({ type: "sfx", sfx: "sfx_replicate" });
      this.emit({ type: "popup", text: "SELF-REPLICATION IGNITED!", color: COLORS.GOLD, nx: cell.nx, ny: cell.ny });
    }
    stepSulfur(dt) {
      if (this.sulfur.phase === "idle") {
        this.sulfur.cooldown -= dt;
        if (this.sulfur.cooldown <= 0) {
          this.sulfur.phase = "warning";
          this.sulfur.timer = SIM_CONFIG.SULFUR_WARNING_DURATION;
          this.sulfur.side = this.sulfur.side === "right" ? "left" : "right";
          this.sulfur.deflectedCurrent = false;
          this.emit({ type: "sfx", sfx: "sfx_sulfur_warn" });
          this.emit({
            type: "popup",
            text: "\u26A0 SULFUR SPIKE INCOMING!",
            color: COLORS.SULFUR,
            nx: this.sulfur.side === "left" ? -0.52 : 0.52,
            ny: 0.46
          });
        }
        return;
      }
      this.sulfur.timer -= dt;
      if (this.sulfur.phase === "warning" && this.sulfur.timer <= 0) {
        this.sulfur.phase = "erupting";
        this.sulfur.timer = SIM_CONFIG.SULFUR_ERUPT_DURATION;
        if (this.hardenTimer > 0) {
          this.sulfur.deflectedCurrent = true;
          this.spikesDeflected += 1;
          this.score += 180;
          this.atp = clamp(this.atp + 10, 0, SIM_CONFIG.MAX_ATP);
          this.emit({ type: "sulfur_deflect", nx: 0, ny: 0.48 });
          this.emit({ type: "sfx", sfx: "sfx_harden" });
          this.emit({ type: "popup", text: "SULFUR DEFLECTED! +10 ATP", color: COLORS.TEAL, nx: 0, ny: 0.56 });
        } else {
          this.integrity = clamp(this.integrity - SIM_CONFIG.SULFUR_DAMAGE, 0, 100);
          for (const p of this.protocells) {
            p.energy = Math.max(0, p.energy - 22);
            p.pulsing = p.energy >= SIM_CONFIG.PULSING_THRESHOLD;
          }
          this.emit({ type: "sulfur_hit", nx: 0, ny: 0.48 });
          this.emit({ type: "sfx", sfx: "sfx_sulfur_hit" });
          this.emit({
            type: "popup",
            text: `CORROSION -${SIM_CONFIG.SULFUR_DAMAGE}%`,
            color: COLORS.DANGER,
            nx: 0,
            ny: 0.48
          });
          if (this.integrity <= 0) {
            this.screen = "gameover";
          }
        }
        return;
      }
      if (this.sulfur.phase === "erupting" && this.sulfur.timer <= 0) {
        this.sulfur.phase = "idle";
        this.sulfur.cooldown = SIM_CONFIG.SULFUR_COOLDOWN_MIN + this.nextId * 1.37 % (SIM_CONFIG.SULFUR_COOLDOWN_MAX - SIM_CONFIG.SULFUR_COOLDOWN_MIN);
      }
    }
    checkMilestones() {
      const unlock = (id, text) => {
        if (this.milestonesDoneSet.has(id)) return;
        this.milestonesDoneSet.add(id);
        this.score += 200;
        this.emit({ type: "milestone", milestoneId: id });
        this.emit({ type: "sfx", sfx: "sfx_milestone" });
        this.emit({ type: "popup", text: `\u2605 ${text}`, color: COLORS.GOLD, nx: 0, ny: 0.86 });
      };
      if (this.optimalGradientSeconds >= SIM_CONFIG.MS_GRADIENT_SECONDS) {
        unlock("gradient", "MILESTONE: PROTON GRADIENT!");
      }
      if (this.rnaSynthesized >= SIM_CONFIG.MS_RNA_COUNT) {
        unlock("polymerize", "MILESTONE: RNA POLYMERIZATION!");
      }
      if (this.encapsulations >= SIM_CONFIG.MS_ENCAPSULATE_COUNT) {
        unlock("encapsulate", "MILESTONE: LIPID ENCAPSULATION!");
      }
      if (this.pulsingReached) {
        unlock("pulsing", "MILESTONE: PULSING CORE!");
      }
      if (this.replications >= SIM_CONFIG.MS_REPLICATE_COUNT) {
        unlock("replicate", "ABIOGENESIS ACHIEVED!");
        if (!this.endlessMode) {
          this.screen = "victory";
        }
      }
    }
    emit(ev) {
      this.events.push(ev);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new HydrothermalSim();
    const soundCtrl = new SoundController();
    void soundCtrl.preload();
    const startExperiment = () => {
      soundCtrl.unlockAndStartBgm();
      sim.startNewExperiment();
      hud.sync(sim);
    };
    const hud = new HudController({
      onStart: startExperiment,
      onRestart: startExperiment,
      onContinue: () => {
        soundCtrl.unlockAndStartBgm();
        sim.continueEndless();
        hud.sync(sim);
      },
      onToggleMute: () => soundCtrl.toggleMute(),
      onAdjustAlkaline: (delta) => {
        soundCtrl.unlockAndStartBgm();
        sim.adjustAlkaline(delta);
      },
      onAdjustSeawater: (delta) => {
        soundCtrl.unlockAndStartBgm();
        sim.adjustSeawater(delta);
      },
      onCycleFocus: () => {
        soundCtrl.unlockAndStartBgm();
        sim.cycleFocus();
      },
      onHarden: () => {
        soundCtrl.unlockAndStartBgm();
        sim.hardenMembrane();
      }
    });
    hud.setMutedVisual(soundCtrl.isMuted());
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050a1c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [AbyssScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.scene.start("AbyssScene", {
      sim,
      soundCtrl,
      hud,
      onReady: () => {
        hud.setReady();
        hud.sync(sim);
      }
    });
    game.events.once("ready", () => {
      game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (sim.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        startExperiment();
        return;
      }
      if (sim.screen !== "playing") return;
      switch (e.code) {
        case "KeyA":
        case "ArrowLeft":
          soundCtrl.unlockAndStartBgm();
          sim.adjustAlkaline(-0.1);
          break;
        case "KeyD":
        case "ArrowRight":
          soundCtrl.unlockAndStartBgm();
          sim.adjustAlkaline(0.1);
          break;
        case "KeyQ":
          soundCtrl.unlockAndStartBgm();
          sim.adjustSeawater(-0.1);
          break;
        case "KeyE":
          soundCtrl.unlockAndStartBgm();
          sim.adjustSeawater(0.1);
          break;
        case "KeyW":
        case "Digit3":
          soundCtrl.unlockAndStartBgm();
          sim.cycleFocus();
          break;
        case "Space":
          e.preventDefault();
          soundCtrl.unlockAndStartBgm();
          sim.hardenMembrane();
          break;
        case "KeyM":
          hud.setMutedVisual(soundCtrl.toggleMute());
          break;
        case "KeyR":
          startExperiment();
          break;
      }
    });
    const handle = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.score,
          lives: Math.ceil(sim.integrity / 25),
          atp: Math.floor(sim.atp),
          deltaPh: Number(sim.deltaPh.toFixed(2)),
          integrity: Math.round(sim.integrity),
          replications: sim.replications,
          milestonesDone: sim.milestonesDoneCount,
          hardened: sim.hardenTimer > 0,
          sulfurPhase: sim.sulfur.phase,
          endlessMode: sim.endlessMode,
          player: {
            alkalineValve: sim.alkalineValve,
            seawaterValve: sim.seawaterValve,
            flowFocus: sim.flowFocus
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        hud.sync(sim);
      },
      pause() {
        game.scene.pause("AbyssScene");
      },
      resume() {
        game.scene.resume("AbyssScene");
      },
      startGame: startExperiment,
      restartGame: startExperiment,
      setValves(alkaline, seawater, focus) {
        sim.setValves(alkaline, seawater, focus);
        hud.sync(sim);
      },
      hardenMembrane() {
        const ok = sim.hardenMembrane();
        hud.sync(sim);
        return ok;
      },
      triggerSulfurNow() {
        sim.triggerSulfurNow();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXZnVVN5bi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9zY2VuZXMvQWJ5c3NTY2VuZS50cyIsICIuLi9zcmMvc2ltLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IEFieXNzU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9BYnlzc1NjZW5lJztcbmltcG9ydCB7IEh5ZHJvdGhlcm1hbFNpbSB9IGZyb20gJy4vc2ltJztcbmltcG9ydCB0eXBlIHsgRmxvd0ZvY3VzLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250IGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgSHlkcm90aGVybWFsU2ltKCk7XG4gIGNvbnN0IHNvdW5kQ3RybCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiAgdm9pZCBzb3VuZEN0cmwucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHN0YXJ0RXhwZXJpbWVudCA9ICgpID0+IHtcbiAgICBzb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzaW0uc3RhcnROZXdFeHBlcmltZW50KCk7XG4gICAgaHVkLnN5bmMoc2ltKTtcbiAgfTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogc3RhcnRFeHBlcmltZW50LFxuICAgIG9uUmVzdGFydDogc3RhcnRFeHBlcmltZW50LFxuICAgIG9uQ29udGludWU6ICgpID0+IHtcbiAgICAgIHNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLmNvbnRpbnVlRW5kbGVzcygpO1xuICAgICAgaHVkLnN5bmMoc2ltKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gc291bmRDdHJsLnRvZ2dsZU11dGUoKSxcbiAgICBvbkFkanVzdEFsa2FsaW5lOiAoZGVsdGEpID0+IHtcbiAgICAgIHNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLmFkanVzdEFsa2FsaW5lKGRlbHRhKTtcbiAgICB9LFxuICAgIG9uQWRqdXN0U2Vhd2F0ZXI6IChkZWx0YSkgPT4ge1xuICAgICAgc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uYWRqdXN0U2Vhd2F0ZXIoZGVsdGEpO1xuICAgIH0sXG4gICAgb25DeWNsZUZvY3VzOiAoKSA9PiB7XG4gICAgICBzb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5jeWNsZUZvY3VzKCk7XG4gICAgfSxcbiAgICBvbkhhcmRlbjogKCkgPT4ge1xuICAgICAgc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uaGFyZGVuTWVtYnJhbmUoKTtcbiAgICB9LFxuICB9KTtcbiAgaHVkLnNldE11dGVkVmlzdWFsKHNvdW5kQ3RybC5pc011dGVkKCkpO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGExYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtBYnlzc1NjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gIGdhbWUuc2NlbmUuc3RhcnQoJ0FieXNzU2NlbmUnLCB7XG4gICAgc2ltLFxuICAgIHNvdW5kQ3RybCxcbiAgICBodWQsXG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgaHVkLnNldFJlYWR5KCk7XG4gICAgICBodWQuc3luYyhzaW0pO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIFdlYkdMIGNvbnRleHQgbG9zcyByZXNpbGllbmNlXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0RXhwZXJpbWVudCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBzd2l0Y2ggKGUuY29kZSkge1xuICAgICAgY2FzZSAnS2V5QSc6XG4gICAgICBjYXNlICdBcnJvd0xlZnQnOlxuICAgICAgICBzb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc2ltLmFkanVzdEFsa2FsaW5lKC0wLjEpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleUQnOlxuICAgICAgY2FzZSAnQXJyb3dSaWdodCc6XG4gICAgICAgIHNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uYWRqdXN0QWxrYWxpbmUoMC4xKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlRJzpcbiAgICAgICAgc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHNpbS5hZGp1c3RTZWF3YXRlcigtMC4xKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlFJzpcbiAgICAgICAgc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHNpbS5hZGp1c3RTZWF3YXRlcigwLjEpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleVcnOlxuICAgICAgY2FzZSAnRGlnaXQzJzpcbiAgICAgICAgc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHNpbS5jeWNsZUZvY3VzKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnU3BhY2UnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uaGFyZGVuTWVtYnJhbmUoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlNJzpcbiAgICAgICAgaHVkLnNldE11dGVkVmlzdWFsKHNvdW5kQ3RybC50b2dnbGVNdXRlKCkpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleVInOlxuICAgICAgICBzdGFydEV4cGVyaW1lbnQoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgICAgICBzY29yZTogc2ltLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5jZWlsKHNpbS5pbnRlZ3JpdHkgLyAyNSksXG4gICAgICAgIGF0cDogTWF0aC5mbG9vcihzaW0uYXRwKSxcbiAgICAgICAgZGVsdGFQaDogTnVtYmVyKHNpbS5kZWx0YVBoLnRvRml4ZWQoMikpLFxuICAgICAgICBpbnRlZ3JpdHk6IE1hdGgucm91bmQoc2ltLmludGVncml0eSksXG4gICAgICAgIHJlcGxpY2F0aW9uczogc2ltLnJlcGxpY2F0aW9ucyxcbiAgICAgICAgbWlsZXN0b25lc0RvbmU6IHNpbS5taWxlc3RvbmVzRG9uZUNvdW50LFxuICAgICAgICBoYXJkZW5lZDogc2ltLmhhcmRlblRpbWVyID4gMCxcbiAgICAgICAgc3VsZnVyUGhhc2U6IHNpbS5zdWxmdXIucGhhc2UsXG4gICAgICAgIGVuZGxlc3NNb2RlOiBzaW0uZW5kbGVzc01vZGUsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGFsa2FsaW5lVmFsdmU6IHNpbS5hbGthbGluZVZhbHZlLFxuICAgICAgICAgIHNlYXdhdGVyVmFsdmU6IHNpbS5zZWF3YXRlclZhbHZlLFxuICAgICAgICAgIGZsb3dGb2N1czogc2ltLmZsb3dGb2N1cyxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBEdCk7XG4gICAgICB9XG4gICAgICBodWQuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdBYnlzc1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnQWJ5c3NTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lOiBzdGFydEV4cGVyaW1lbnQsXG4gICAgcmVzdGFydEdhbWU6IHN0YXJ0RXhwZXJpbWVudCxcbiAgICBzZXRWYWx2ZXMoYWxrYWxpbmU6IG51bWJlciwgc2Vhd2F0ZXI6IG51bWJlciwgZm9jdXM/OiBGbG93Rm9jdXMpIHtcbiAgICAgIHNpbS5zZXRWYWx2ZXMoYWxrYWxpbmUsIHNlYXdhdGVyLCBmb2N1cyk7XG4gICAgICBodWQuc3luYyhzaW0pO1xuICAgIH0sXG4gICAgaGFyZGVuTWVtYnJhbmUoKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5oYXJkZW5NZW1icmFuZSgpO1xuICAgICAgaHVkLnN5bmMoc2ltKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIHRyaWdnZXJTdWxmdXJOb3coKSB7XG4gICAgICBzaW0udHJpZ2dlclN1bGZ1ck5vdygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbV9hYnlzczogJ2Fzc2V0cy9hdWRpby9iZ21fYWJ5c3MubXAzJyxcbiAgc2Z4X3ZhbHZlOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWx2ZS53YXYnLFxuICBzZnhfYnViYmxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWJibGUud2F2JyxcbiAgc2Z4X3JuYTogJ2Fzc2V0cy9hdWRpby9zZnhfcm5hLndhdicsXG4gIHNmeF9lbmNhcHN1bGF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfZW5jYXBzdWxhdGUud2F2JyxcbiAgc2Z4X3B1bHNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWxzZS53YXYnLFxuICBzZnhfcmVwbGljYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXBsaWNhdGUud2F2JyxcbiAgc2Z4X3N1bGZ1cl93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWxmdXJfd2Fybi53YXYnLFxuICBzZnhfaGFyZGVuOiAnYXNzZXRzL2F1ZGlvL3NmeF9oYXJkZW4ud2F2JyxcbiAgc2Z4X3N1bGZ1cl9oaXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3N1bGZ1cl9oaXQud2F2JyxcbiAgc2Z4X21pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdoeWRyb3RoZXJtYWxfZ2VuZXNpc19tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKTtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtX2FieXNzJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogc3RyaW5nLCByYXRlID0gMS4wLCBqaXR0ZXIgPSAwLjA0KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJleHBvcnQgY29uc3QgU0lNX0NPTkZJRyA9IHtcbiAgLy8gUHJvdG9uIGdyYWRpZW50IChkZWx0YSBwSCkgc3dlZXQgc3BvdFxuICBPUFRJTUFMX0RFTFRBX01JTjogMy40LFxuICBPUFRJTUFMX0RFTFRBX01BWDogNC45LFxuICBNQVhfREVMVEFfUEg6IDYuMCxcblxuICAvLyBTdGFydGluZyBzdGF0ZVxuICBTVEFSVF9BVFA6IDI0LFxuICBNQVhfQVRQOiAxNTAsXG4gIFNUQVJUX0lOVEVHUklUWTogMTAwLFxuXG4gIC8vIE1lbWJyYW5lIGhhcmRlbmluZ1xuICBIQVJERU5fQ09TVDogMjUsXG4gIEhBUkRFTl9EVVJBVElPTjogNS41LFxuXG4gIC8vIFJhdGVzXG4gIEFUUF9SQVRFX09QVElNQUw6IDYuOCxcbiAgQVRQX1JBVEVfU1VCT1BUSU1BTDogMS41LFxuICBSTkFfU1lOVEhfQ09TVDogMTIsXG4gIFJOQV9SQVRFX0JBU0U6IDAuMjQsXG4gIExJUElEX1NQQVdOX0lOVEVSVkFMOiAyLjMsXG4gIE1BWF9STkE6IDYsXG4gIE1BWF9MSVBJRFM6IDcsXG4gIE1BWF9QUk9UT0NFTExTOiA1LFxuXG4gIC8vIFByb3RvY2VsbCBlbmVyZ3lcbiAgUFJPVE9DRUxMX0NIQVJHRV9SQVRFOiAxMS41LFxuICBQVUxTSU5HX1RIUkVTSE9MRDogNzgsXG4gIEFVVE9fUkVQTElDQVRFX1RIUkVTSE9MRDogMTAwLFxuXG4gIC8vIFN1bGZ1ciBzcGlrZXNcbiAgRklSU1RfU1VMRlVSX0RFTEFZOiAxNC4wLFxuICBTVUxGVVJfQ09PTERPV05fTUlOOiAxNC4wLFxuICBTVUxGVVJfQ09PTERPV05fTUFYOiAyMC4wLFxuICBTVUxGVVJfV0FSTklOR19EVVJBVElPTjogMy44LFxuICBTVUxGVVJfRVJVUFRfRFVSQVRJT046IDIuMCxcbiAgU1VMRlVSX0RBTUFHRTogMjQsXG5cbiAgLy8gTWlsZXN0b25lIHRhcmdldHNcbiAgTVNfR1JBRElFTlRfU0VDT05EUzogNC4wLFxuICBNU19STkFfQ09VTlQ6IDMsXG4gIE1TX0VOQ0FQU1VMQVRFX0NPVU5UOiAyLFxuICBNU19SRVBMSUNBVEVfQ09VTlQ6IDMsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBURUFMOiAnIzE0ZjFkOScsXG4gIENZQU46ICcjMzhiZGY4JyxcbiAgQU1CRVI6ICcjZjU5ZTBiJyxcbiAgTUFHRU5UQTogJyNmZjRkOTQnLFxuICBHT0xEOiAnI2ZmZDE2NicsXG4gIFNVTEZVUjogJyNiZWYyNjQnLFxuICBEQU5HRVI6ICcjZmI3MTg1JyxcbiAgV0hJVEU6ICcjZWNmZWZmJyxcbn0gYXMgY29uc3Q7XG4iLCAiaW1wb3J0IHsgU0lNX0NPTkZJRyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgSHlkcm90aGVybWFsU2ltIH0gZnJvbSAnLi9zaW0nO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvbkFkanVzdEFsa2FsaW5lOiAoZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25BZGp1c3RTZWF3YXRlcjogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ3ljbGVGb2N1czogKCkgPT4gdm9pZDtcbiAgb25IYXJkZW46ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW46IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlTY3JlZW46IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwaFZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW50ZWdyaXR5VmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGludGVncml0eUJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYXRwVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcFZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWxmdXJCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bGZ1clRpbWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtc0NvdW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtc0xpc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYWxrVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY2lkVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb2N1c1ZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGFyZGVuQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHdpblRpbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpblJlcHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpbkRlZmxlY3RzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsb3NlTXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxvc2VSbmE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxvc2VSZXBzOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RTY3JlZW4gPSAnJztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5odWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgICB0aGlzLnRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgICB0aGlzLnZpY3RvcnlTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zY3JlZW4nKSE7XG4gICAgdGhpcy5nYW1lb3ZlclNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zY3JlZW4nKSE7XG4gICAgdGhpcy5zdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucGhWYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaC12YWx1ZScpITtcbiAgICB0aGlzLnBoQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoLWJhcicpITtcbiAgICB0aGlzLmludGVncml0eVZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludGVncml0eS12YWx1ZScpITtcbiAgICB0aGlzLmludGVncml0eUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnRlZ3JpdHktYmFyJykhO1xuICAgIHRoaXMuYXRwVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXRwLXZhbHVlJykhO1xuICAgIHRoaXMucmVwVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXZhbHVlJykhO1xuICAgIHRoaXMuc3VsZnVyQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bGZ1ci1iYW5uZXInKSE7XG4gICAgdGhpcy5zdWxmdXJUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWxmdXItdGltZXInKSE7XG4gICAgdGhpcy5tc0NvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21zLWNvdW50JykhO1xuICAgIHRoaXMubXNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbGVzdG9uZS1saXN0JykhO1xuXG4gICAgdGhpcy5hbGtWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxrLXZhbCcpITtcbiAgICB0aGlzLmFjaWRWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWNpZC12YWwnKSE7XG4gICAgdGhpcy5mb2N1c1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2N1cy12YWwnKSE7XG4gICAgdGhpcy5oYXJkZW5CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyZGVuLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy53aW5UaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi10aW1lJykhO1xuICAgIHRoaXMud2luUmVwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tcmVwcycpITtcbiAgICB0aGlzLndpbkRlZmxlY3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1kZWZsZWN0cycpITtcbiAgICB0aGlzLmxvc2VNcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb3NlLW1zJykhO1xuICAgIHRoaXMubG9zZVJuYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb3NlLXJuYScpITtcbiAgICB0aGlzLmxvc2VSZXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvc2UtcmVwcycpITtcblxuICAgIC8vIFVwZGF0ZSBjb250cm9sIGhpbnQgZm9yIHRvdWNoIGRldmljZXNcbiAgICBjb25zdCBoaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1oaW50Jyk7XG4gICAgaWYgKGhpbnRFbCAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIGhpbnRFbC50ZXh0Q29udGVudCA9ICdUYXAgY2hpbW5leSB2YWx2ZXMsIGxpcGlkIGJ1YmJsZXMsIGFuZCBwdWxzaW5nIHByb3RvY2VsbHMgXHUwMEI3IFRhcCBIQVJERU4gdG8gYmxvY2sgc3VsZnVyJztcbiAgICB9XG5cbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc2V0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1yZXBsYXktYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uUmVzdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV0cnktYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uUmVzdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udGludWUtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uQ29udGludWUoKSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fsay1kZWMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25BZGp1c3RBbGthbGluZSgtMC4xKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fsay1pbmMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25BZGp1c3RBbGthbGluZSgwLjEpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWNpZC1kZWMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25BZGp1c3RTZWF3YXRlcigtMC4xKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjaWQtaW5jJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uQWRqdXN0U2Vhd2F0ZXIoMC4xKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvY3VzLWN5Y2xlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uQ3ljbGVGb2N1cygpKTtcbiAgICB0aGlzLmhhcmRlbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vbkhhcmRlbigpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdJR05JVEUgRVhQRVJJTUVOVCc7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTVVURUQnIDogJ1x1RDgzRFx1REQwQSBBVURJTyc7XG4gIH1cblxuICBwdWJsaWMgc3luYyhzaW06IEh5ZHJvdGhlcm1hbFNpbSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhc3RTY3JlZW4gIT09IHNpbS5zY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHNpbS5zY3JlZW47XG4gICAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNpbS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgdGhpcy52aWN0b3J5U2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNpbS5zY3JlZW4gIT09ICd2aWN0b3J5Jyk7XG4gICAgICB0aGlzLmdhbWVvdmVyU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNpbS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgICAgY29uc3Qgc2hvd0h1ZCA9IHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcblxuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihzaW0uZWxhcHNlZCAvIDYwKTtcbiAgICAgICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3Ioc2ltLmVsYXBzZWQgJSA2MCkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgICAgICB0aGlzLndpblRpbWUudGV4dENvbnRlbnQgPSBgJHttaW5zfToke3NlY3N9YDtcbiAgICAgICAgdGhpcy53aW5SZXBzLnRleHRDb250ZW50ID0gYCR7c2ltLnJlcGxpY2F0aW9uc31gO1xuICAgICAgICB0aGlzLndpbkRlZmxlY3RzLnRleHRDb250ZW50ID0gYCR7c2ltLnNwaWtlc0RlZmxlY3RlZH1gO1xuICAgICAgfSBlbHNlIGlmIChzaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMubG9zZU1zLnRleHRDb250ZW50ID0gYCR7c2ltLm1pbGVzdG9uZXNEb25lQ291bnR9IC8gNWA7XG4gICAgICAgIHRoaXMubG9zZVJuYS50ZXh0Q29udGVudCA9IGAke3NpbS5ybmFTeW50aGVzaXplZH1gO1xuICAgICAgICB0aGlzLmxvc2VSZXBzLnRleHRDb250ZW50ID0gYCR7c2ltLnJlcGxpY2F0aW9uc31gO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIERlbHRhIHBIIHJlYWRvdXRcbiAgICBjb25zdCBwaFN0YXRlID0gc2ltLmdyYWRpZW50T3B0aW1hbFxuICAgICAgPyAnT1BUSU1BTCdcbiAgICAgIDogc2ltLmRlbHRhUGggPCBTSU1fQ09ORklHLk9QVElNQUxfREVMVEFfTUlOXG4gICAgICAgID8gJ0xPVydcbiAgICAgICAgOiAnSElHSCc7XG4gICAgdGhpcy5waFZhbHVlLnRleHRDb250ZW50ID0gYCR7c2ltLmRlbHRhUGgudG9GaXhlZCgxKX0gXHUwMEI3ICR7cGhTdGF0ZX1gO1xuICAgIHRoaXMucGhWYWx1ZS5jbGFzc05hbWUgPSBgc3RhdC12YWx1ZSAke3NpbS5ncmFkaWVudE9wdGltYWwgPyAnb3B0aW1hbCcgOiAnd2Fybid9YDtcbiAgICBjb25zdCBwaFBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgKHNpbS5kZWx0YVBoIC8gU0lNX0NPTkZJRy5NQVhfREVMVEFfUEgpICogMTAwKSk7XG4gICAgdGhpcy5waEJhci5zdHlsZS53aWR0aCA9IGAke3BoUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICAvLyBJbnRlZ3JpdHkgcmVhZG91dFxuICAgIGNvbnN0IGludGVnID0gTWF0aC5yb3VuZChzaW0uaW50ZWdyaXR5KTtcbiAgICBpZiAoc2ltLmhhcmRlblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5pbnRlZ3JpdHlWYWx1ZS50ZXh0Q29udGVudCA9IGAke2ludGVnfSUgXHUwMEI3IFNISUVMRCAke3NpbS5oYXJkZW5UaW1lci50b0ZpeGVkKDEpfXNgO1xuICAgICAgdGhpcy5pbnRlZ3JpdHlWYWx1ZS5jbGFzc05hbWUgPSAnc3RhdC12YWx1ZSBnb2xkJztcbiAgICAgIHRoaXMuaW50ZWdyaXR5QmFyLmNsYXNzTmFtZSA9ICdiYXItZmlsbCBoYXJkZW5lZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW50ZWdyaXR5VmFsdWUudGV4dENvbnRlbnQgPSBgJHtpbnRlZ30lYDtcbiAgICAgIHRoaXMuaW50ZWdyaXR5VmFsdWUuY2xhc3NOYW1lID0gYHN0YXQtdmFsdWUgJHtpbnRlZyA8PSAzNSA/ICdkYW5nZXInIDogJyd9YDtcbiAgICAgIHRoaXMuaW50ZWdyaXR5QmFyLmNsYXNzTmFtZSA9IGBiYXItZmlsbCAke2ludGVnIDw9IDM1ID8gJ2xvdycgOiAnJ31gO1xuICAgIH1cbiAgICB0aGlzLmludGVncml0eUJhci5zdHlsZS53aWR0aCA9IGAke2ludGVnfSVgO1xuXG4gICAgdGhpcy5hdHBWYWx1ZS50ZXh0Q29udGVudCA9IGAke01hdGguZmxvb3Ioc2ltLmF0cCl9YDtcbiAgICB0aGlzLnJlcFZhbHVlLnRleHRDb250ZW50ID0gc2ltLmVuZGxlc3NNb2RlXG4gICAgICA/IGAke3NpbS5yZXBsaWNhdGlvbnN9IFx1MjIxRWBcbiAgICAgIDogYCR7c2ltLnJlcGxpY2F0aW9uc30gLyAke1NJTV9DT05GSUcuTVNfUkVQTElDQVRFX0NPVU5UfWA7XG5cbiAgICAvLyBWYWx2ZSByZWFkb3V0c1xuICAgIHRoaXMuYWxrVmFsLnRleHRDb250ZW50ID0gYHBIICR7c2ltLmFsa2FsaW5lUGgudG9GaXhlZCgxKX1gO1xuICAgIHRoaXMuYWNpZFZhbC50ZXh0Q29udGVudCA9IGBwSCAke3NpbS5zZWF3YXRlclBoLnRvRml4ZWQoMSl9YDtcbiAgICB0aGlzLmZvY3VzVmFsLnRleHRDb250ZW50ID1cbiAgICAgIHNpbS5mbG93Rm9jdXMgPT09ICdybmEnID8gJ1JOQScgOiBzaW0uZmxvd0ZvY3VzID09PSAncHJvdG9jZWxsJyA/ICdDRUxMIENPUkUnIDogJ0JBTEFOQ0VEJztcblxuICAgIC8vIEhhcmRlbiBidXR0b24gc3RhdGVcbiAgICBjb25zdCBjYW5IYXJkZW4gPSBzaW0uYXRwID49IFNJTV9DT05GSUcuSEFSREVOX0NPU1QgJiYgc2ltLmhhcmRlblRpbWVyIDw9IDAuMjU7XG4gICAgdGhpcy5oYXJkZW5CdG4uZGlzYWJsZWQgPSAhY2FuSGFyZGVuO1xuICAgIGNvbnN0IHVyZ2VudCA9IHNpbS5zdWxmdXIucGhhc2UgPT09ICd3YXJuaW5nJyAmJiBzaW0uaGFyZGVuVGltZXIgPD0gMC4yNTtcbiAgICB0aGlzLmhhcmRlbkJ0bi5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCB1cmdlbnQpO1xuICAgIHRoaXMuaGFyZGVuQnRuLnRleHRDb250ZW50ID1cbiAgICAgIHNpbS5oYXJkZW5UaW1lciA+IDAuMjVcbiAgICAgICAgPyBgXHVEODNEXHVERUUxIEhBUkRFTkVEICgke3NpbS5oYXJkZW5UaW1lci50b0ZpeGVkKDEpfXMpYFxuICAgICAgICA6IGBcdUQ4M0RcdURFRTEgSEFSREVOICgke1NJTV9DT05GSUcuSEFSREVOX0NPU1R9IEFUUClgO1xuXG4gICAgLy8gU3VsZnVyIGJhbm5lclxuICAgIGNvbnN0IHNob3dTdWxmdXIgPSBzaW0uc3VsZnVyLnBoYXNlID09PSAnd2FybmluZycgfHwgc2ltLnN1bGZ1ci5waGFzZSA9PT0gJ2VydXB0aW5nJztcbiAgICB0aGlzLnN1bGZ1ckJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1N1bGZ1cik7XG4gICAgaWYgKHNob3dTdWxmdXIpIHtcbiAgICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VsZnVyLWJhbm5lci10aXRsZScpO1xuICAgICAgaWYgKHRpdGxlRWwpIHtcbiAgICAgICAgdGl0bGVFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgc2ltLnN1bGZ1ci5waGFzZSA9PT0gJ3dhcm5pbmcnXG4gICAgICAgICAgICA/ICdcdTI2QTAgVE9YSUMgU1VMRlVSIFNQSUtFIElOQ09NSU5HJ1xuICAgICAgICAgICAgOiBzaW0uc3VsZnVyLmRlZmxlY3RlZEN1cnJlbnRcbiAgICAgICAgICAgICAgPyAnXHVEODNEXHVERUUxIFNVTEZVUiBTUElLRSBERUZMRUNURUQhJ1xuICAgICAgICAgICAgICA6ICdcdTI2MjAgQ09SUk9TSVZFIFNVTEZVUiBFUlVQVElPTiEnO1xuICAgICAgfVxuICAgICAgdGhpcy5zdWxmdXJUaW1lci50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIHNpbS5zdWxmdXIudGltZXIpLnRvRml4ZWQoMSl9c2A7XG4gICAgfVxuXG4gICAgLy8gTWlsZXN0b25lc1xuICAgIGNvbnN0IG1pbGVzdG9uZXMgPSBzaW0uZ2V0TWlsZXN0b25lcygpO1xuICAgIHRoaXMubXNDb3VudC50ZXh0Q29udGVudCA9IGAke3NpbS5taWxlc3RvbmVzRG9uZUNvdW50fSAvICR7bWlsZXN0b25lcy5sZW5ndGh9YDtcbiAgICBsZXQgZm91bmRBY3RpdmUgPSBmYWxzZTtcbiAgICBsZXQgaHRtbCA9ICcnO1xuICAgIGZvciAoY29uc3QgbSBvZiBtaWxlc3RvbmVzKSB7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9ICFtLmRvbmUgJiYgIWZvdW5kQWN0aXZlO1xuICAgICAgaWYgKGlzQWN0aXZlKSBmb3VuZEFjdGl2ZSA9IHRydWU7XG4gICAgICBjb25zdCBjbHMgPSBtLmRvbmUgPyAnZG9uZScgOiBpc0FjdGl2ZSA/ICdhY3RpdmUnIDogJyc7XG4gICAgICBodG1sICs9IGA8ZGl2IGNsYXNzPVwibXMtaXRlbSAke2Nsc31cIj48c3BhbiBjbGFzcz1cIm1zLWRvdFwiPjwvc3Bhbj48c3Bhbj4ke20ubGFiZWx9PC9zcGFuPjxzcGFuIGNsYXNzPVwibXMtcHJvZ1wiPiR7bS5wcm9ncmVzc1RleHR9PC9zcGFuPjwvZGl2PmA7XG4gICAgfVxuICAgIHRoaXMubXNMaXN0LmlubmVySFRNTCA9IGh0bWw7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT0xPUlMgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuLi9odWQnO1xuaW1wb3J0IHR5cGUgeyBIeWRyb3RoZXJtYWxTaW0gfSBmcm9tICcuLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBTaW1FdmVudCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBvcHVwVGV4dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEFieXNzU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEh5ZHJvdGhlcm1hbFNpbTtcbiAgcHJpdmF0ZSBzb3VuZEN0cmwhOiBTb3VuZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgaHVkITogSHVkQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hpbW5leSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEJhY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHZhbHZlQWxrITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZhbHZlQWNpZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2YWx2ZUZvY3VzITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZhbHZlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBzdWxmdXJMZWZ0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN1bGZ1clJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgcm5hU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgbGlwaWRTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBwcm90b1Nwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuXG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwb3B1cHM6IFBvcHVwVGV4dFtdID0gW107XG5cbiAgLy8gTGF5b3V0IGNvb3JkaW5hdGVzIGZvciB0aGUgY2hpbW5leSBjZW50ZXIgJiBoZWlnaHRcbiAgcHJpdmF0ZSBjeCA9IDY0MDtcbiAgcHJpdmF0ZSBjeSA9IDM4MDtcbiAgcHJpdmF0ZSBjaGltbmV5SCA9IDUyMDtcbiAgcHJpdmF0ZSBjaGltbmV5VyA9IDM2MDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0FieXNzU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YToge1xuICAgIHNpbTogSHlkcm90aGVybWFsU2ltO1xuICAgIHNvdW5kQ3RybDogU291bmRDb250cm9sbGVyO1xuICAgIGh1ZDogSHVkQ29udHJvbGxlcjtcbiAgICBvblJlYWR5PzogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgdGhpcy5zb3VuZEN0cmwgPSBkYXRhLnNvdW5kQ3RybDtcbiAgICB0aGlzLmh1ZCA9IGRhdGEuaHVkO1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gZGF0YS5vblJlYWR5O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhYnlzc19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYWJ5c3NfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGltbmV5JywgJ2Fzc2V0cy9zcHJpdGVzL2NoaW1uZXlfc3RydWN0dXJlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsdmUnLCAnYXNzZXRzL3Nwcml0ZXMvdmFsdmVfd2hlZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsaXBpZCcsICdhc3NldHMvc3ByaXRlcy9saXBpZF9idWJibGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdybmEnLCAnYXNzZXRzL3Nwcml0ZXMvcm5hX3N0cmFuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3RvY2VsbCcsICdhc3NldHMvc3ByaXRlcy9wcm90b2NlbGxfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3RvY2VsbF9lbmVyZ2l6ZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvdG9jZWxsX2VuZXJnaXplZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1bGZ1cicsICdhc3NldHMvc3ByaXRlcy9zdWxmdXJfcGx1bWUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucm5hU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMubGlwaWRTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5wcm90b1Nwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy52YWx2ZUxhYmVscyA9IFtdO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhYnlzc19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5meEJhY2sgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgdGhpcy5jaGltbmV5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NoaW1uZXknKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gU3VsZnVyIGZpc3N1cmUgc3ByaXRlcyAobGVmdCBhbmQgcmlnaHQgb2YgY2hpbW5leSBiYXNlKVxuICAgIHRoaXMuc3VsZnVyTGVmdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3N1bGZ1cicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0U2NhbGUoMC4xKTtcbiAgICB0aGlzLnN1bGZ1clJpZ2h0ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3VsZnVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg1KVxuICAgICAgLnNldERlcHRoKDUpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRTY2FsZSgwLjEpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgaW4td29ybGQgbWluZXJhbCB2YWx2ZSBkaWFscyBtb3VudGVkIGFyb3VuZCBjaGltbmV5IHBvcnRzXG4gICAgdGhpcy52YWx2ZUFsayA9IHRoaXMuY3JlYXRlVmFsdmUoJ0FMS0FMSU5FXFxuVkVOVCcsIENPTE9SUy5URUFMLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgLy8gQ3ljbGUgdXB3YXJkIG9yIHdyYXAgY2xlYW5seSBvbiBjbGlja1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuc2ltLmFsa2FsaW5lVmFsdmUgPj0gMC45ID8gMC4zNSA6IHRoaXMuc2ltLmFsa2FsaW5lVmFsdmUgKyAwLjEyO1xuICAgICAgdGhpcy5zaW0uc2V0VmFsdmVzKG5leHQsIHRoaXMuc2ltLnNlYXdhdGVyVmFsdmUpO1xuICAgICAgdGhpcy5zb3VuZEN0cmwucGxheSgnc2Z4X3ZhbHZlJyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiB0aGlzLnZhbHZlQWxrLCBhbmdsZTogdGhpcy52YWx2ZUFsay5hbmdsZSArIDQ1LCBkdXJhdGlvbjogMTYwLCBlYXNlOiAnQmFjay5lYXNlT3V0JyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudmFsdmVBY2lkID0gdGhpcy5jcmVhdGVWYWx2ZSgnQUNJRElDXFxuU0VBV0FURVInLCBDT0xPUlMuQU1CRVIsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5zaW0uc2Vhd2F0ZXJWYWx2ZSA+PSAwLjkgPyAwLjMgOiB0aGlzLnNpbS5zZWF3YXRlclZhbHZlICsgMC4xMjtcbiAgICAgIHRoaXMuc2ltLnNldFZhbHZlcyh0aGlzLnNpbS5hbGthbGluZVZhbHZlLCBuZXh0KTtcbiAgICAgIHRoaXMuc291bmRDdHJsLnBsYXkoJ3NmeF92YWx2ZScpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy52YWx2ZUFjaWQsIGFuZ2xlOiB0aGlzLnZhbHZlQWNpZC5hbmdsZSAtIDQ1LCBkdXJhdGlvbjogMTYwLCBlYXNlOiAnQmFjay5lYXNlT3V0JyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudmFsdmVGb2N1cyA9IHRoaXMuY3JlYXRlVmFsdmUoJ0ZMVVhcXG5CQUZGTEUnLCBDT0xPUlMuTUFHRU5UQSwgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmN5Y2xlRm9jdXMoKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IHRoaXMudmFsdmVGb2N1cywgYW5nbGU6IHRoaXMudmFsdmVGb2N1cy5hbmdsZSArIDYwLCBkdXJhdGlvbjogMTgwLCBlYXNlOiAnQmFjay5lYXNlT3V0JyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZnhGcm9udCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gSW5pdGlhbCBsYXlvdXQgJiByZXNpemUgaG9va1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTZWVkIGFtYmllbnQgZGVlcC1zZWEgbWFyaW5lIHNub3cgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLmhlaWdodCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eTogLTggLSBNYXRoLnJhbmRvbSgpICogMTgsXG4gICAgICAgIHI6IDEuNSArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC4zNSA/IDB4MTRmMWQ5IDogMHhmNTllMGIsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgbGlmZTogTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIG1heExpZmU6IDQgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVmFsdmUobGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZywgb25DbGljazogKCkgPT4gdm9pZCk6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB7XG4gICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAndmFsdmUnKVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBpbWcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgaW1nLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGltZy5zZXRUaW50KDB4Y2ZmYWZlKSk7XG4gICAgaW1nLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gaW1nLmNsZWFyVGludCgpKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDEzKTtcbiAgICB0aGlzLnZhbHZlTGFiZWxzLnB1c2godHh0KTtcbiAgICByZXR1cm4gaW1nO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgLy8gQ2VudGVyIGNoaW1uZXkgY2xlYW5seSBiZXR3ZWVuIEhVRCB0b3AgYW5kIGJvdHRvbSBkb2NrXG4gICAgdGhpcy5jeCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jeSA9IGggKiAwLjQ5O1xuICAgIHRoaXMuY2hpbW5leUggPSBNYXRoLm1pbihoICogMC43OCwgdyAqIDAuNjIsIDU4MCk7XG4gICAgY29uc3QgY2hpbW5leVNjYWxlID0gdGhpcy5jaGltbmV5SCAvIDUxMjtcbiAgICB0aGlzLmNoaW1uZXlXID0gMzAyICogY2hpbW5leVNjYWxlO1xuICAgIHRoaXMuY2hpbW5leS5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KS5zZXRTY2FsZShjaGltbmV5U2NhbGUpO1xuXG4gICAgY29uc3QgdmFsdmVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2hpbW5leUggLyAxNjUwLCAwLjIyLCAwLjM2KTtcbiAgICBjb25zdCB2YWx2ZU9mZnNldFggPSB0aGlzLmNoaW1uZXlXICogMC43NDtcblxuICAgIC8vIExvd2VyLWxlZnQgQWxrYWxpbmUgVmVudCBWYWx2ZVxuICAgIHRoaXMudmFsdmVBbGsuc2V0UG9zaXRpb24odGhpcy5jeCAtIHZhbHZlT2Zmc2V0WCwgdGhpcy5jeSArIHRoaXMuY2hpbW5leUggKiAwLjIyKS5zZXRTY2FsZSh2YWx2ZVNjYWxlKTtcbiAgICB0aGlzLnZhbHZlTGFiZWxzWzBdPy5zZXRQb3NpdGlvbih0aGlzLnZhbHZlQWxrLngsIHRoaXMudmFsdmVBbGsueSArIDQyICogKHZhbHZlU2NhbGUgLyAwLjMpKTtcblxuICAgIC8vIE1pZC1yaWdodCBBY2lkaWMgU2Vhd2F0ZXIgSW50YWtlIEdhdGVcbiAgICB0aGlzLnZhbHZlQWNpZC5zZXRQb3NpdGlvbih0aGlzLmN4ICsgdmFsdmVPZmZzZXRYLCB0aGlzLmN5ICsgdGhpcy5jaGltbmV5SCAqIDAuMDQpLnNldFNjYWxlKHZhbHZlU2NhbGUpO1xuICAgIHRoaXMudmFsdmVMYWJlbHNbMV0/LnNldFBvc2l0aW9uKHRoaXMudmFsdmVBY2lkLngsIHRoaXMudmFsdmVBY2lkLnkgKyA0MiAqICh2YWx2ZVNjYWxlIC8gMC4zKSk7XG5cbiAgICAvLyBVcHBlci1sZWZ0IEZsdXggQmFmZmxlIFZhbHZlXG4gICAgdGhpcy52YWx2ZUZvY3VzLnNldFBvc2l0aW9uKHRoaXMuY3ggLSB2YWx2ZU9mZnNldFgsIHRoaXMuY3kgLSB0aGlzLmNoaW1uZXlIICogMC4xNCkuc2V0U2NhbGUodmFsdmVTY2FsZSAqIDAuOTIpO1xuICAgIHRoaXMudmFsdmVMYWJlbHNbMl0/LnNldFBvc2l0aW9uKHRoaXMudmFsdmVGb2N1cy54LCB0aGlzLnZhbHZlRm9jdXMueSArIDM4ICogKHZhbHZlU2NhbGUgLyAwLjMpKTtcblxuICAgIC8vIFN1bGZ1ciBmaXNzdXJlIHBvc2l0aW9ucyAoY2xlYXIgb2Ygc2lkZSB2YWx2ZXMpXG4gICAgY29uc3Qgc3VsZnVyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNoaW1uZXlIIC8gMTA4MCwgMC4zNiwgMC41NCk7XG4gICAgY29uc3Qgc3VsZnVyWCA9IE1hdGgubWluKHcgKiAwLjQxLCB0aGlzLmNoaW1uZXlXICogMS4xOCk7XG4gICAgdGhpcy5zdWxmdXJMZWZ0LnNldFBvc2l0aW9uKHRoaXMuY3ggLSBzdWxmdXJYLCB0aGlzLmN5ICsgdGhpcy5jaGltbmV5SCAqIDAuMzUpO1xuICAgIHRoaXMuc3VsZnVyUmlnaHQuc2V0UG9zaXRpb24odGhpcy5jeCArIHN1bGZ1clgsIHRoaXMuY3kgKyB0aGlzLmNoaW1uZXlIICogMC4zNSk7XG4gICAgdGhpcy5zdWxmdXJMZWZ0LnNldERhdGEoJ2Jhc2VTY2FsZScsIHN1bGZ1clNjYWxlKTtcbiAgICB0aGlzLnN1bGZ1clJpZ2h0LnNldERhdGEoJ2Jhc2VTY2FsZScsIHN1bGZ1clNjYWxlKTtcbiAgfVxuXG4gIC8qKiBDb252ZXJ0IG5vcm1hbGl6ZWQgY2hpbW5leSBjaGFtYmVyIGNvb3JkcyAoLTEuLjEgWCwgMC4uMSBZIGJvdHRvbS10by10b3ApIHRvIHNjcmVlbiBwaXhlbHMgKi9cbiAgcHJpdmF0ZSBub3JtVG9Xb3JsZChueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB4ID0gdGhpcy5jeCArIG54ICogKHRoaXMuY2hpbW5leVcgKiAwLjQ0KTtcbiAgICBjb25zdCBib3R0b21ZID0gdGhpcy5jeSArIHRoaXMuY2hpbW5leUggKiAwLjMxO1xuICAgIGNvbnN0IHRvcFkgPSB0aGlzLmN5IC0gdGhpcy5jaGltbmV5SCAqIDAuMzM7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihib3R0b21ZLCB0b3BZLCBueSk7XG4gICAgcmV0dXJuIHsgeCwgeSB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIC8vIEhpZGUgaW4td29ybGQgdmFsdmUgbGFiZWxzIG9uIHRpdGxlIG92ZXJsYXkgc28gdGhleSBkb24ndCBwZWVrIGJlaGluZCB0aGUgbW9kYWwgY2FyZFxuICAgIGNvbnN0IHNob3dJbldvcmxkTGFiZWxzID0gdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy52YWx2ZUxhYmVscykge1xuICAgICAgbGJsLnNldFZpc2libGUoc2hvd0luV29ybGRMYWJlbHMpO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBlbWl0dGVkIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uY29uc3VtZUV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50KGV2KTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZC5zeW5jKHRoaXMuc2ltKTtcbiAgICB0aGlzLnJlbmRlckVmZmVjdHMoZHQpO1xuICAgIHRoaXMuc3luY0VudGl0aWVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBvcHVwcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gZHQpO1xuICAgICAgY29uc3QgbWFnID0gKHRoaXMuc2hha2VUaW1lIC8gMC4zNSkgKiA2O1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZywgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKDAsIDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2ltRXZlbnQoZXY6IFNpbUV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGV2LnR5cGUgPT09ICdzZngnICYmIGV2LnNmeCkge1xuICAgICAgdGhpcy5zb3VuZEN0cmwucGxheShldi5zZngpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZXYudHlwZSA9PT0gJ3BvcHVwJyAmJiBldi50ZXh0KSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKGV2Lm54ID8/IDAsIGV2Lm55ID8/IDAuNSk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoZXYudGV4dCwgZXYuY29sb3IgPz8gQ09MT1JTLlRFQUwsIHBvcy54LCBwb3MueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChldi50eXBlID09PSAncmVwbGljYXRlX2J1cnN0Jykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9Xb3JsZChldi5ueCA/PyAwLCBldi5ueSA/PyAwLjcyKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4ZmZkMTY2LCAyMik7XG4gICAgICB0aGlzLnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAweGZmNGQ5NCwgMTQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZXYudHlwZSA9PT0gJ2VuY2Fwc3VsYXRlJykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9Xb3JsZChldi5ueCA/PyAwLCBldi5ueSA/PyAwLjYpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHgxNGYxZDksIDE0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGV2LnR5cGUgPT09ICdzdWxmdXJfaGl0Jykge1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSAwLjM1O1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuY3gsIHRoaXMuY3ksIDB4YmVmMjY0LCAyNCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChldi50eXBlID09PSAnc3VsZnVyX2RlZmxlY3QnKSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5jeCwgdGhpcy5jeSwgMHgxNGYxZDksIDIwKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmN4LCB0aGlzLmN5LCAweGZmZDE2NiwgMTYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZXYudHlwZSA9PT0gJ2hhcmRlbicpIHtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmN4LCB0aGlzLmN5LCAweGZmZDE2NiwgMTYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Qb3B1cChtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gS2VlcCBhdCBtb3N0IDQgYWN0aXZlIHBvcHVwcyBhbmQgcHVzaCBvdmVybGFwcGluZyBwb3B1cHMgYXBhcnQgdmVydGljYWxseVxuICAgIHdoaWxlICh0aGlzLnBvcHVwcy5sZW5ndGggPj0gNCkge1xuICAgICAgY29uc3Qgb2xkZXN0ID0gdGhpcy5wb3B1cHMuc2hpZnQoKTtcbiAgICAgIG9sZGVzdD8udGV4dC5kZXN0cm95KCk7XG4gICAgfVxuICAgIGxldCBhZGp1c3RlZFkgPSB5O1xuICAgIGZvciAobGV0IHBhc3MgPSAwOyBwYXNzIDwgNDsgcGFzcysrKSB7XG4gICAgICBjb25zdCB0b29DbG9zZSA9IHRoaXMucG9wdXBzLnNvbWUoXG4gICAgICAgIChwKSA9PiBNYXRoLmFicyhwLnRleHQueCAtIHgpIDwgMTgwICYmIE1hdGguYWJzKHAudGV4dC55IC0gYWRqdXN0ZWRZKSA8IDI4LFxuICAgICAgKTtcbiAgICAgIGlmICghdG9vQ2xvc2UpIGJyZWFrO1xuICAgICAgYWRqdXN0ZWRZIC09IDMwO1xuICAgIH1cbiAgICBhZGp1c3RlZFkgPSBQaGFzZXIuTWF0aC5DbGFtcChhZGp1c3RlZFksIDk2LCB0aGlzLnNjYWxlLmhlaWdodCAtIDEyMCk7XG5cbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIGFkanVzdGVkWSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MDkxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dCwgdnk6IC0zMiwgbGlmZTogMCwgbWF4TGlmZTogMS40IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDExNTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHI6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAzLjAsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5zaW0uZWxhcHNlZDtcbiAgICB0aGlzLmZ4QmFjay5jbGVhcigpO1xuICAgIHRoaXMuZnhGcm9udC5jbGVhcigpO1xuXG4gICAgLy8gMS4gQWxrYWxpbmUgVGVhbCBQbHVtZSByaXNpbmcgZnJvbSBsb3dlci1sZWZ0IHZhbHZlIGludG8gdGhlIGNoaW1uZXkgYmFzZVxuICAgIGNvbnN0IGFsa0Zsb3cgPSB0aGlzLnNpbS5hbGthbGluZVZhbHZlO1xuICAgIGNvbnN0IGFsa1N0YXJ0ID0geyB4OiB0aGlzLnZhbHZlQWxrLnggKyAyNiwgeTogdGhpcy52YWx2ZUFsay55IH07XG4gICAgY29uc3QgYWxrRW5kID0gdGhpcy5ub3JtVG9Xb3JsZCgtMC4xOCwgMC4xOCk7XG4gICAgdGhpcy5meEJhY2subGluZVN0eWxlKDUgKyBhbGtGbG93ICogOCwgMHgxNGYxZDksIDAuMjUgKyBhbGtGbG93ICogMC4zNSk7XG4gICAgdGhpcy5meEJhY2suYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5meEJhY2subW92ZVRvKGFsa1N0YXJ0LngsIGFsa1N0YXJ0LnkpO1xuICAgIHRoaXMuZnhCYWNrLmxpbmVUbyhhbGtFbmQueCwgYWxrRW5kLnkpO1xuICAgIHRoaXMuZnhCYWNrLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIDIuIEFjaWRpYyBBbWJlci1WaW9sZXQgU2Vhd2F0ZXIgc3RyZWFtIHN3ZWVwaW5nIGZyb20gcmlnaHQgdmFsdmUgaW50byBtaWQtY2hhbWJlclxuICAgIGNvbnN0IGFjaWRGbG93ID0gdGhpcy5zaW0uc2Vhd2F0ZXJWYWx2ZTtcbiAgICBjb25zdCBhY2lkU3RhcnQgPSB7IHg6IHRoaXMudmFsdmVBY2lkLnggLSAyNiwgeTogdGhpcy52YWx2ZUFjaWQueSB9O1xuICAgIGNvbnN0IGFjaWRFbmQgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuMjIsIDAuNDQpO1xuICAgIHRoaXMuZnhCYWNrLmxpbmVTdHlsZSg1ICsgYWNpZEZsb3cgKiA4LCAweGY1OWUwYiwgMC4yMiArIGFjaWRGbG93ICogMC4zNSk7XG4gICAgdGhpcy5meEJhY2suYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5meEJhY2subW92ZVRvKGFjaWRTdGFydC54LCBhY2lkU3RhcnQueSk7XG4gICAgdGhpcy5meEJhY2subGluZVRvKGFjaWRFbmQueCwgYWNpZEVuZC55KTtcbiAgICB0aGlzLmZ4QmFjay5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBTcGF3biBsaXZlIGZsdWlkIGRyb3BsZXRzIGFsb25nIGJvdGggaW50YWtlIHN0cmVhbXNcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMzUgKyBhbGtGbG93ICogMC40KSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogYWxrU3RhcnQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB5OiBhbGtTdGFydC55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ4OiAoYWxrRW5kLnggLSBhbGtTdGFydC54KSAqIDEuNCxcbiAgICAgICAgdnk6IChhbGtFbmQueSAtIGFsa1N0YXJ0LnkpICogMS40IC0gMTgsXG4gICAgICAgIHI6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yOiAweDE0ZjFkOSxcbiAgICAgICAgYWxwaGE6IDAuNzgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjM1ICsgYWNpZEZsb3cgKiAwLjQpIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBhY2lkU3RhcnQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB5OiBhY2lkU3RhcnQueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eDogKGFjaWRFbmQueCAtIGFjaWRTdGFydC54KSAqIDEuNCxcbiAgICAgICAgdnk6IChhY2lkRW5kLnkgLSBhY2lkU3RhcnQueSkgKiAxLjQsXG4gICAgICAgIHI6IDIuNCArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIGNvbG9yOiAweGY1OWUwYixcbiAgICAgICAgYWxwaGE6IDAuNzIsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBQcm90b24gUHVtcCBFbGVjdHJpYyBBcmNzIGluc2lkZSB0aGUgY2hpbW5leSBjaGFtYmVycyB3aGVuIFx1MDM5NHBIIGlzIHN0cm9uZ1xuICAgIGlmICh0aGlzLnNpbS5ncmFkaWVudEVmZmljaWVuY3kgPiAwLjY1KSB7XG4gICAgICBjb25zdCBhcmNBbHBoYSA9IHRoaXMuc2ltLmdyYWRpZW50T3B0aW1hbCA/IDAuNTUgKyBNYXRoLnNpbih0ICogMTApICogMC4yIDogMC4yMjtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5ub3JtVG9Xb3JsZCgtMC4yOCwgMC4yNik7XG4gICAgICBjb25zdCBwMiA9IHRoaXMubm9ybVRvV29ybGQoMC4yOCwgMC4yNik7XG4gICAgICBjb25zdCBwMyA9IHRoaXMubm9ybVRvV29ybGQoLTAuMjUsIDAuNTQpO1xuICAgICAgY29uc3QgcDQgPSB0aGlzLm5vcm1Ub1dvcmxkKDAuMjUsIDAuNTQpO1xuXG4gICAgICB0aGlzLmZ4RnJvbnQubGluZVN0eWxlKDIuMiwgdGhpcy5zaW0uZ3JhZGllbnRPcHRpbWFsID8gMHgxNGYxZDkgOiAweDM4YmRmOCwgYXJjQWxwaGEpO1xuICAgICAgdGhpcy5kcmF3WmlnWmFnQXJjKHRoaXMuZnhGcm9udCwgcDEueCwgcDEueSwgcDIueCwgcDIueSwgdCAqIDgpO1xuICAgICAgdGhpcy5kcmF3WmlnWmFnQXJjKHRoaXMuZnhGcm9udCwgcDMueCwgcDMueSwgcDQueCwgcDQueSwgdCAqIDggKyAyLjEpO1xuICAgIH1cblxuICAgIC8vIDQuIE1lbWJyYW5lIEhhcmRlbmluZyBDcnlzdGFsbGluZSBTaGllbGQgRG9tZSBhcm91bmQgY2hpbW5leVxuICAgIGlmICh0aGlzLnNpbS5oYXJkZW5UaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC42NSArIE1hdGguc2luKHQgKiAxMikgKiAwLjI7XG4gICAgICBjb25zdCByeCA9IHRoaXMuY2hpbW5leVcgKiAwLjYyO1xuICAgICAgY29uc3QgcnkgPSB0aGlzLmNoaW1uZXlIICogMC40NjtcbiAgICAgIHRoaXMuZnhGcm9udC5saW5lU3R5bGUoNCwgMHhmZmQxNjYsIHB1bHNlKTtcbiAgICAgIHRoaXMuZnhGcm9udC5zdHJva2VFbGxpcHNlKHRoaXMuY3gsIHRoaXMuY3kgKyA4LCByeCAqIDIsIHJ5ICogMik7XG4gICAgICB0aGlzLmZ4RnJvbnQuZmlsbFN0eWxlKDB4MTRmMWQ5LCAwLjA5KTtcbiAgICAgIHRoaXMuZnhGcm9udC5maWxsRWxsaXBzZSh0aGlzLmN4LCB0aGlzLmN5ICsgOCwgcnggKiAyLCByeSAqIDIpO1xuICAgIH1cblxuICAgIC8vIDUuIFN1bGZ1ciBTcGlrZSBUZWxlZ3JhcGggJiBFcnVwdGlvbiBWaXN1YWxzXG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN1bGZ1cjtcbiAgICBjb25zdCBhY3RpdmVTcHJpdGUgPSBzLnNpZGUgPT09ICdsZWZ0JyA/IHRoaXMuc3VsZnVyTGVmdCA6IHRoaXMuc3VsZnVyUmlnaHQ7XG4gICAgY29uc3QgaW5hY3RpdmVTcHJpdGUgPSBzLnNpZGUgPT09ICdsZWZ0JyA/IHRoaXMuc3VsZnVyUmlnaHQgOiB0aGlzLnN1bGZ1ckxlZnQ7XG4gICAgaW5hY3RpdmVTcHJpdGUuc2V0QWxwaGEoMCk7XG5cbiAgICBpZiAocy5waGFzZSA9PT0gJ3dhcm5pbmcnIHx8IHMucGhhc2UgPT09ICdlcnVwdGluZycpIHtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IChhY3RpdmVTcHJpdGUuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjQ1O1xuICAgICAgY29uc3QgaXNFcnVwdCA9IHMucGhhc2UgPT09ICdlcnVwdGluZyc7XG4gICAgICBhY3RpdmVTcHJpdGUuc2V0QWxwaGEoaXNFcnVwdCA/IDAuOTggOiAwLjQ1ICsgTWF0aC5zaW4odCAqIDE0KSAqIDAuMjUpO1xuICAgICAgYWN0aXZlU3ByaXRlLnNldFNjYWxlKGlzRXJ1cHQgPyBiYXNlU2NhbGUgKiAxLjE4IDogYmFzZVNjYWxlICogMC43Mik7XG5cbiAgICAgIC8vIFRveGljIHZhcG9yIHN0cmVhbSBydXNoaW5nIHRvd2FyZCBjaGltbmV5XG4gICAgICBpZiAoaXNFcnVwdCkge1xuICAgICAgICBjb25zdCBkaXIgPSBzLnNpZGUgPT09ICdsZWZ0JyA/IDEgOiAtMTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogYWN0aXZlU3ByaXRlLngsXG4gICAgICAgICAgeTogYWN0aXZlU3ByaXRlLnkgLSA0MCxcbiAgICAgICAgICB2eDogZGlyICogKDEzMCArIE1hdGgucmFuZG9tKCkgKiA4MCksXG4gICAgICAgICAgdnk6IC0zMCAtIE1hdGgucmFuZG9tKCkgKiA1MCxcbiAgICAgICAgICByOiA0ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgICAgY29sb3I6IDB4YmVmMjY0LFxuICAgICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGFjdGl2ZVNwcml0ZS5zZXRBbHBoYSgwKTtcbiAgICB9XG5cbiAgICAvLyA2LiBVcGRhdGUgJiBkcmF3IGZsb2F0aW5nIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgY29uc3QgZmFkZSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB0aGlzLmZ4RnJvbnQuZmlsbFN0eWxlKHAuY29sb3IsIHAuYWxwaGEgKiBmYWRlKTtcbiAgICAgIHRoaXMuZnhGcm9udC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ppZ1phZ0FyYyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBwaGFzZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IDY7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4MSwgeTEpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB1KTtcbiAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoeTEsIHkyLCB1KSArIE1hdGguc2luKHBoYXNlICsgaSAqIDIuNCkgKiA3O1xuICAgICAgZy5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGcubGluZVRvKHgyLCB5Mik7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNFbnRpdGllcyhfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2hpbW5leUggLyAyMzAwLCAwLjE2LCAwLjI3KTtcblxuICAgIC8vIFN5bmMgUk5BIHN0cmFuZHNcbiAgICBjb25zdCBhY3RpdmVSbmFJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5zaW0ucm5hcykge1xuICAgICAgYWN0aXZlUm5hSWRzLmFkZChyLmlkKTtcbiAgICAgIGxldCBzcHIgPSB0aGlzLnJuYVNwcml0ZXMuZ2V0KHIuaWQpO1xuICAgICAgaWYgKCFzcHIpIHtcbiAgICAgICAgc3ByID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JuYScpLnNldERlcHRoKDgpO1xuICAgICAgICB0aGlzLnJuYVNwcml0ZXMuc2V0KHIuaWQsIHNwcik7XG4gICAgICB9XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1dvcmxkKHIubngsIHIubnkpO1xuICAgICAgc3ByLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICBzcHIuc2V0U2NhbGUoYmFzZVNjYWxlICogKDAuNyArIHIubWF0dXJpdHkgKiAwLjQ1KSk7XG4gICAgICBzcHIuc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5zaW0uZWxhcHNlZCAqIDIuMiArIHIuaWQpICogMTgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ByXSBvZiB0aGlzLnJuYVNwcml0ZXMpIHtcbiAgICAgIGlmICghYWN0aXZlUm5hSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5ybmFTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBMaXBpZCBCdWJibGVzIChjbGlja2FibGUvdGFwcGFibGUhKVxuICAgIGNvbnN0IGFjdGl2ZUxpcGlkSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMuc2ltLmxpcGlkcykge1xuICAgICAgYWN0aXZlTGlwaWRJZHMuYWRkKGwuaWQpO1xuICAgICAgbGV0IHNwciA9IHRoaXMubGlwaWRTcHJpdGVzLmdldChsLmlkKTtcbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsICdsaXBpZCcpXG4gICAgICAgICAgLnNldERlcHRoKDkpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgc3ByLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc2ltLmludGVyYWN0TGlwaWQobC5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmxpcGlkU3ByaXRlcy5zZXQobC5pZCwgc3ByKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQobC5ueCwgbC5ueSk7XG4gICAgICBzcHIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHNwci5zZXRTY2FsZShiYXNlU2NhbGUgKiAwLjkyICogbC5yYWRpdXMpO1xuICAgICAgc3ByLnNldEFscGhhKDAuODgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ByXSBvZiB0aGlzLmxpcGlkU3ByaXRlcykge1xuICAgICAgaWYgKCFhY3RpdmVMaXBpZElkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubGlwaWRTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBQcm90b2NlbGxzICsgUHVsc2luZyBDb3JlIHZpc3VhbCBjdWUhXG4gICAgY29uc3QgYWN0aXZlUHJvdG9JZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW0ucHJvdG9jZWxscykge1xuICAgICAgYWN0aXZlUHJvdG9JZHMuYWRkKHAuaWQpO1xuICAgICAgbGV0IHNwciA9IHRoaXMucHJvdG9TcHJpdGVzLmdldChwLmlkKTtcbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsICdwcm90b2NlbGwnKVxuICAgICAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBzcHIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zaW0uaW50ZXJhY3RQcm90b2NlbGwocC5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnByb3RvU3ByaXRlcy5zZXQocC5pZCwgc3ByKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvV29ybGQocC5ueCwgcC5ueSk7XG4gICAgICBzcHIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcblxuICAgICAgY29uc3QgdGFyZ2V0S2V5ID0gcC5wdWxzaW5nID8gJ3Byb3RvY2VsbF9lbmVyZ2l6ZWQnIDogJ3Byb3RvY2VsbCc7XG4gICAgICBpZiAoc3ByLnRleHR1cmUua2V5ICE9PSB0YXJnZXRLZXkpIHtcbiAgICAgICAgc3ByLnNldFRleHR1cmUodGFyZ2V0S2V5KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHVsc2VCZWF0ID0gcC5wdWxzaW5nID8gMSArIE1hdGguc2luKHAucHVsc2VQaGFzZSkgKiAwLjE0IDogMSArIE1hdGguc2luKHAucHVsc2VQaGFzZSkgKiAwLjAzO1xuICAgICAgc3ByLnNldFNjYWxlKGJhc2VTY2FsZSAqIDEuMTggKiBwdWxzZUJlYXQpO1xuXG4gICAgICAvLyBEcmF3IHJoeXRobWljIHB1bHNpbmcgY29yZSByaW5ncyAmIGVuZXJneSBhcmMgYXJvdW5kIHByb3RvY2VsbFxuICAgICAgY29uc3QgcmluZ1JhZGl1cyA9IDI1NiAqIGJhc2VTY2FsZSAqIDAuNjI7XG4gICAgICBpZiAocC5wdWxzaW5nKSB7XG4gICAgICAgIGNvbnN0IHdhdmUgPSAocC5wdWxzZVBoYXNlICogMC4zNSkgJSAxO1xuICAgICAgICB0aGlzLmZ4RnJvbnQubGluZVN0eWxlKDMsIDB4ZmZkMTY2LCAoMSAtIHdhdmUpICogMC45KTtcbiAgICAgICAgdGhpcy5meEZyb250LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHJpbmdSYWRpdXMgKiAoMC45ICsgd2F2ZSAqIDAuNzUpKTtcbiAgICAgICAgdGhpcy5meEZyb250LmxpbmVTdHlsZSgyLjUsIDB4ZmY0ZDk0LCAwLjc1KTtcbiAgICAgICAgdGhpcy5meEZyb250LnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHJpbmdSYWRpdXMgKiAoMC43ICsgTWF0aC5zaW4ocC5wdWxzZVBoYXNlKSAqIDAuMTIpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN1YnRsZSBlbmVyZ3kgcHJvZ3Jlc3MgYXJjXG4gICAgICAgIGNvbnN0IHBjdCA9IHAuZW5lcmd5IC8gMTAwO1xuICAgICAgICB0aGlzLmZ4RnJvbnQubGluZVN0eWxlKDIuNSwgMHgxNGYxZDksIDAuNik7XG4gICAgICAgIHRoaXMuZnhGcm9udC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEZyb250LmFyYyhwb3MueCwgcG9zLnksIHJpbmdSYWRpdXMgKiAxLjA2LCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogcGN0KTtcbiAgICAgICAgdGhpcy5meEZyb250LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBbaWQsIHNwcl0gb2YgdGhpcy5wcm90b1Nwcml0ZXMpIHtcbiAgICAgIGlmICghYWN0aXZlUHJvdG9JZHMuaGFzKGlkKSkge1xuICAgICAgICBzcHIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnByb3RvU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUG9wdXBzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wb3B1cHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHBvcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcG9wLmxpZmUgKz0gZHQ7XG4gICAgICBwb3AudGV4dC55ICs9IHBvcC52eSAqIGR0O1xuICAgICAgY29uc3QgdCA9IHBvcC5saWZlIC8gcG9wLm1heExpZmU7XG4gICAgICBwb3AudGV4dC5zZXRBbHBoYSh0IDwgMC43ID8gMSA6IE1hdGgubWF4KDAsIDEgLSAodCAtIDAuNykgLyAwLjMpKTtcbiAgICAgIGlmIChwb3AubGlmZSA+PSBwb3AubWF4TGlmZSkge1xuICAgICAgICBwb3AudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucG9wdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT0xPUlMsIFNJTV9DT05GSUcgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgdHlwZSB7XG4gIEZsb3dGb2N1cyxcbiAgR2FtZVNjcmVlbixcbiAgTGlwaWRFbnRpdHksXG4gIE1pbGVzdG9uZUlkLFxuICBNaWxlc3RvbmVJbmZvLFxuICBQcm90b2NlbGxFbnRpdHksXG4gIFJuYUVudGl0eSxcbiAgU2ltRXZlbnQsXG4gIFN1bGZ1clN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGNsYXNzIEh5ZHJvdGhlcm1hbFNpbSB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBlbmRsZXNzTW9kZSA9IGZhbHNlO1xuXG4gIC8vIFBsYXllciBjb250cm9scyAodmFsdmUgcG9zaXRpb25zIDAuLjEpXG4gIHB1YmxpYyBhbGthbGluZVZhbHZlID0gMC42MjsgLy8gY29udHJvbHMgYWxrYWxpbmUgdmVudCBwSCAoOC40IC4uIDExLjQpXG4gIHB1YmxpYyBzZWF3YXRlclZhbHZlID0gMC41NTsgLy8gY29udHJvbHMgYWNpZGljIHNlYXdhdGVyIHBIICg0LjggLi4gNy40KVxuICBwdWJsaWMgZmxvd0ZvY3VzOiBGbG93Rm9jdXMgPSAnYmFsYW5jZWQnO1xuXG4gIC8vIEVmZmVjdGl2ZSBsaXZlIGNoZW1pc3RyeSAod2l0aCBnZW50bGUgbmF0dXJhbCBvY2VhbiBwcmVzc3VyZSBkcmlmdClcbiAgcHVibGljIGFsa2FsaW5lUGggPSAxMC4yO1xuICBwdWJsaWMgc2Vhd2F0ZXJQaCA9IDYuMDtcbiAgcHVibGljIGRlbHRhUGggPSA0LjI7XG4gIHB1YmxpYyBncmFkaWVudE9wdGltYWwgPSB0cnVlO1xuICBwdWJsaWMgZ3JhZGllbnRFZmZpY2llbmN5ID0gMS4wO1xuXG4gIC8vIFJlc291cmNlc1xuICBwdWJsaWMgYXRwOiBudW1iZXIgPSBTSU1fQ09ORklHLlNUQVJUX0FUUDtcbiAgcHVibGljIGludGVncml0eTogbnVtYmVyID0gU0lNX0NPTkZJRy5TVEFSVF9JTlRFR1JJVFk7XG4gIHB1YmxpYyBoYXJkZW5UaW1lciA9IDA7XG5cbiAgLy8gUHJvZ3Jlc3MgJiBzdGF0c1xuICBwdWJsaWMgb3B0aW1hbEdyYWRpZW50U2Vjb25kcyA9IDA7XG4gIHB1YmxpYyBybmFTeW50aGVzaXplZCA9IDA7XG4gIHB1YmxpYyBybmFQcm9ncmVzcyA9IDA7XG4gIHB1YmxpYyBlbmNhcHN1bGF0aW9ucyA9IDA7XG4gIHB1YmxpYyBwdWxzaW5nUmVhY2hlZCA9IGZhbHNlO1xuICBwdWJsaWMgcmVwbGljYXRpb25zID0gMDtcbiAgcHVibGljIHNwaWtlc0RlZmxlY3RlZCA9IDA7XG5cbiAgLy8gRW50aXRpZXMgaW5zaWRlIHRoZSBwb3JvdXMgY2hpbW5leVxuICBwdWJsaWMgcm5hczogUm5hRW50aXR5W10gPSBbXTtcbiAgcHVibGljIGxpcGlkczogTGlwaWRFbnRpdHlbXSA9IFtdO1xuICBwdWJsaWMgcHJvdG9jZWxsczogUHJvdG9jZWxsRW50aXR5W10gPSBbXTtcblxuICAvLyBTdWxmdXIgc3Bpa2Ugc3RhdGUgbWFjaGluZVxuICBwdWJsaWMgc3VsZnVyOiBTdWxmdXJTdGF0ZSA9IHtcbiAgICBwaGFzZTogJ2lkbGUnLFxuICAgIHRpbWVyOiAwLFxuICAgIGNvb2xkb3duOiBTSU1fQ09ORklHLkZJUlNUX1NVTEZVUl9ERUxBWSxcbiAgICBzaWRlOiAncmlnaHQnLFxuICAgIGRlZmxlY3RlZEN1cnJlbnQ6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSBsaXBpZFNwYXduVGltZXIgPSAwLjk7XG4gIHByaXZhdGUgcHVsc2VTb3VuZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVzRG9uZVNldCA9IG5ldyBTZXQ8TWlsZXN0b25lSWQ+KCk7XG4gIHByaXZhdGUgZXZlbnRzOiBTaW1FdmVudFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zZWVkQW1iaWVudFByZXZpZXcoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEFtYmllbnRQcmV2aWV3KCk6IHZvaWQge1xuICAgIHRoaXMucm5hcyA9IFtcbiAgICAgIHsgaWQ6IHRoaXMubmV4dElkKyssIG54OiAtMC4xOCwgbnk6IDAuNDIsIHZ4OiAwLjA0LCB2eTogMC4wMywgbWF0dXJpdHk6IDAuODUsIGFnZTogMSB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgbng6IDAuMiwgbnk6IDAuNTIsIHZ4OiAtMC4wMywgdnk6IDAuMDIsIG1hdHVyaXR5OiAxLjAsIGFnZTogMiB9LFxuICAgIF07XG4gICAgdGhpcy5saXBpZHMgPSBbXG4gICAgICB7IGlkOiB0aGlzLm5leHRJZCsrLCBueDogLTAuMjIsIG55OiAwLjE4LCB2eDogMC4wMywgdnk6IDAuMTIsIHJhZGl1czogMSwgYWdlOiAwIH0sXG4gICAgICB7IGlkOiB0aGlzLm5leHRJZCsrLCBueDogMC4yNCwgbnk6IDAuNjQsIHZ4OiAtMC4wMiwgdnk6IDAuMTEsIHJhZGl1czogMC45LCBhZ2U6IDEgfSxcbiAgICBdO1xuICAgIHRoaXMucHJvdG9jZWxscyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIG54OiAwLjAyLFxuICAgICAgICBueTogMC43OCxcbiAgICAgICAgdng6IDAuMDIsXG4gICAgICAgIHZ5OiAwLjAxNSxcbiAgICAgICAgZW5lcmd5OiA2NSxcbiAgICAgICAgcHVsc2luZzogZmFsc2UsXG4gICAgICAgIHB1bHNlUGhhc2U6IDAsXG4gICAgICAgIHJlcGxpY2F0ZWRDb3VudDogMCxcbiAgICAgICAgYWdlOiAwLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3RXhwZXJpbWVudCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICAgIHRoaXMuYWxrYWxpbmVWYWx2ZSA9IDAuNjI7XG4gICAgdGhpcy5zZWF3YXRlclZhbHZlID0gMC41NTtcbiAgICB0aGlzLmZsb3dGb2N1cyA9ICdiYWxhbmNlZCc7XG5cbiAgICB0aGlzLmF0cCA9IFNJTV9DT05GSUcuU1RBUlRfQVRQO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gU0lNX0NPTkZJRy5TVEFSVF9JTlRFR1JJVFk7XG4gICAgdGhpcy5oYXJkZW5UaW1lciA9IDA7XG5cbiAgICB0aGlzLm9wdGltYWxHcmFkaWVudFNlY29uZHMgPSAwO1xuICAgIHRoaXMucm5hU3ludGhlc2l6ZWQgPSAwO1xuICAgIHRoaXMucm5hUHJvZ3Jlc3MgPSAwLjM1O1xuICAgIHRoaXMuZW5jYXBzdWxhdGlvbnMgPSAwO1xuICAgIHRoaXMucHVsc2luZ1JlYWNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlcGxpY2F0aW9ucyA9IDA7XG4gICAgdGhpcy5zcGlrZXNEZWZsZWN0ZWQgPSAwO1xuXG4gICAgdGhpcy5taWxlc3RvbmVzRG9uZVNldC5jbGVhcigpO1xuICAgIHRoaXMucm5hcyA9IFtdO1xuICAgIHRoaXMubGlwaWRzID0gW1xuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgbng6IC0wLjE2LCBueTogMC4yMiwgdng6IDAuMDIsIHZ5OiAwLjExLCByYWRpdXM6IDAuOTUsIGFnZTogMCB9LFxuICAgICAgeyBpZDogdGhpcy5uZXh0SWQrKywgbng6IDAuMTgsIG55OiAwLjU0LCB2eDogLTAuMDIsIHZ5OiAwLjEsIHJhZGl1czogMS4wNSwgYWdlOiAwIH0sXG4gICAgXTtcbiAgICB0aGlzLnByb3RvY2VsbHMgPSBbXTtcblxuICAgIHRoaXMuc3VsZnVyID0ge1xuICAgICAgcGhhc2U6ICdpZGxlJyxcbiAgICAgIHRpbWVyOiAwLFxuICAgICAgY29vbGRvd246IFNJTV9DT05GSUcuRklSU1RfU1VMRlVSX0RFTEFZLFxuICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgIGRlZmxlY3RlZEN1cnJlbnQ6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmxpcGlkU3Bhd25UaW1lciA9IDEuMjtcbiAgICB0aGlzLnB1bHNlU291bmRUaW1lciA9IDA7XG4gICAgdGhpcy5yZWNhbGNDaGVtaXN0cnkoKTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncG9wdXAnLCB0ZXh0OiAnVkVOVCBBQ1RJVkUgXHUwMEI3IEJBTEFOQ0UgXHUwMzk0cEgnLCBjb2xvcjogQ09MT1JTLlRFQUwsIG54OiAwLCBueTogMC4yNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogJ0VORExFU1MgQUJJT0dFTkVTSVMgTU9ERScsIGNvbG9yOiBDT0xPUlMuR09MRCwgbng6IDAsIG55OiAwLjcyIH0pO1xuICB9XG5cbiAgcHVibGljIGFkanVzdEFsa2FsaW5lKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gY2xhbXAoTWF0aC5yb3VuZCgodGhpcy5hbGthbGluZVZhbHZlICsgZGVsdGEpICogMjApIC8gMjAsIDAuMDUsIDEuMCk7XG4gICAgaWYgKG5leHQgIT09IHRoaXMuYWxrYWxpbmVWYWx2ZSkge1xuICAgICAgdGhpcy5hbGthbGluZVZhbHZlID0gbmV4dDtcbiAgICAgIHRoaXMucmVjYWxjQ2hlbWlzdHJ5KCk7XG4gICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X3ZhbHZlJyB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0U2Vhd2F0ZXIoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBjbGFtcChNYXRoLnJvdW5kKCh0aGlzLnNlYXdhdGVyVmFsdmUgKyBkZWx0YSkgKiAyMCkgLyAyMCwgMC4wNSwgMS4wKTtcbiAgICBpZiAobmV4dCAhPT0gdGhpcy5zZWF3YXRlclZhbHZlKSB7XG4gICAgICB0aGlzLnNlYXdhdGVyVmFsdmUgPSBuZXh0O1xuICAgICAgdGhpcy5yZWNhbGNDaGVtaXN0cnkoKTtcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfdmFsdmUnIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjeWNsZUZvY3VzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyOiBGbG93Rm9jdXNbXSA9IFsncm5hJywgJ2JhbGFuY2VkJywgJ3Byb3RvY2VsbCddO1xuICAgIGNvbnN0IGlkeCA9IG9yZGVyLmluZGV4T2YodGhpcy5mbG93Rm9jdXMpO1xuICAgIHRoaXMuZmxvd0ZvY3VzID0gb3JkZXJbKGlkeCArIDEpICUgb3JkZXIubGVuZ3RoXTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X3ZhbHZlJyB9KTtcbiAgICBjb25zdCBsYWJlbCA9XG4gICAgICB0aGlzLmZsb3dGb2N1cyA9PT0gJ3JuYSdcbiAgICAgICAgPyAnRkxVWCBcdTIxOTIgUk5BIFNZTlRIRVNJUydcbiAgICAgICAgOiB0aGlzLmZsb3dGb2N1cyA9PT0gJ3Byb3RvY2VsbCdcbiAgICAgICAgICA/ICdGTFVYIFx1MjE5MiBQUk9UT0NFTEwgQ09SRSdcbiAgICAgICAgICA6ICdGTFVYIFx1MjE5MiBCQUxBTkNFRCc7XG4gICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogbGFiZWwsIGNvbG9yOiBDT0xPUlMuTUFHRU5UQSwgbng6IDAsIG55OiAwLjU2IH0pO1xuICB9XG5cbiAgcHVibGljIHNldFZhbHZlcyhhbGthbGluZTogbnVtYmVyLCBzZWF3YXRlcjogbnVtYmVyLCBmb2N1cz86IEZsb3dGb2N1cyk6IHZvaWQge1xuICAgIHRoaXMuYWxrYWxpbmVWYWx2ZSA9IGNsYW1wKGFsa2FsaW5lLCAwLjA1LCAxLjApO1xuICAgIHRoaXMuc2Vhd2F0ZXJWYWx2ZSA9IGNsYW1wKHNlYXdhdGVyLCAwLjA1LCAxLjApO1xuICAgIGlmIChmb2N1cykgdGhpcy5mbG93Rm9jdXMgPSBmb2N1cztcbiAgICB0aGlzLnJlY2FsY0NoZW1pc3RyeSgpO1xuICB9XG5cbiAgcHVibGljIGhhcmRlbk1lbWJyYW5lKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuaGFyZGVuVGltZXIgPiAwLjI1KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYXRwIDwgU0lNX0NPTkZJRy5IQVJERU5fQ09TVCkge1xuICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogJ05FRUQgMjUgQVRQIScsIGNvbG9yOiBDT0xPUlMuREFOR0VSLCBueDogMCwgbnk6IDAuNSB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5hdHAgPSBNYXRoLm1heCgwLCB0aGlzLmF0cCAtIFNJTV9DT05GSUcuSEFSREVOX0NPU1QpO1xuICAgIHRoaXMuaGFyZGVuVGltZXIgPSBTSU1fQ09ORklHLkhBUkRFTl9EVVJBVElPTjtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnaGFyZGVuJyB9KTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X2hhcmRlbicgfSk7XG4gICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogJ01FTUJSQU5FIEhBUkRFTkVEIScsIGNvbG9yOiBDT0xPUlMuR09MRCwgbng6IDAsIG55OiAwLjUyIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdWxmdXJOb3coKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdWxmdXIucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgdGhpcy5zdWxmdXIuY29vbGRvd24gPSAwLjA1O1xuICAgIH1cbiAgfVxuXG4gIC8qKiBQbGF5ZXIgY2xpY2tzL3RhcHMgYSBmbG9hdGluZyBsaXBpZCBidWJibGUgdG8gZ3VpZGUgaXQgdG93YXJkIGFuIFJOQSBzdHJhbmQgKi9cbiAgcHVibGljIGludGVyYWN0TGlwaWQoaWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbGlwaWQgPSB0aGlzLmxpcGlkcy5maW5kKChsKSA9PiBsLmlkID09PSBpZCk7XG4gICAgaWYgKCFsaXBpZCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfYnViYmxlJyB9KTtcblxuICAgIC8vIElmIHRoZXJlIGlzIGEgbWF0dXJlIFJOQSBzdHJhbmQsIHNuYXAtZW5jYXBzdWxhdGUgaXQhXG4gICAgY29uc3QgdGFyZ2V0Um5hID0gdGhpcy5ybmFzLmZpbmQoKHIpID0+IHIubWF0dXJpdHkgPj0gMC43NSk7XG4gICAgaWYgKHRhcmdldFJuYSAmJiB0aGlzLnByb3RvY2VsbHMubGVuZ3RoIDwgU0lNX0NPTkZJRy5NQVhfUFJPVE9DRUxMUykge1xuICAgICAgdGhpcy5lbmNhcHN1bGF0ZShsaXBpZCwgdGFyZ2V0Um5hKTtcbiAgICAgIHRoaXMuYXRwID0gY2xhbXAodGhpcy5hdHAgKyA0LCAwLCBTSU1fQ09ORklHLk1BWF9BVFApO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIC8vIE90aGVyd2lzZSBib29zdCB1cHdhcmQgZHJpZnQgJiBhd2FyZCB0aW55IEFUUCBzcGFya1xuICAgIGxpcGlkLnZ5ID0gTWF0aC5taW4oMC4yNiwgbGlwaWQudnkgKyAwLjA5KTtcbiAgICB0aGlzLmF0cCA9IGNsYW1wKHRoaXMuYXRwICsgMiwgMCwgU0lNX0NPTkZJRy5NQVhfQVRQKTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncG9wdXAnLCB0ZXh0OiAnKzIgQVRQJywgY29sb3I6IENPTE9SUy5URUFMLCBueDogbGlwaWQubngsIG55OiBsaXBpZC5ueSB9KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKiBQbGF5ZXIgY2xpY2tzL3RhcHMgYSBwcm90b2NlbGwgXHUyMDE0IGlmIHB1bHNpbmcsIHRyaWdnZXJzIGltbWVkaWF0ZSBzZWxmLXJlcGxpY2F0aW9uISAqL1xuICBwdWJsaWMgaW50ZXJhY3RQcm90b2NlbGwoaWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMucHJvdG9jZWxscy5maW5kKChwKSA9PiBwLmlkID09PSBpZCk7XG4gICAgaWYgKCFjZWxsKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoY2VsbC5wdWxzaW5nKSB7XG4gICAgICB0aGlzLnRyaWdnZXJSZXBsaWNhdGlvbihjZWxsKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICAvLyBFbmVyZ2l6ZSBib29zdCBvbiB0YXBcbiAgICBjZWxsLmVuZXJneSA9IGNsYW1wKGNlbGwuZW5lcmd5ICsgMTIsIDAsIFNJTV9DT05GSUcuQVVUT19SRVBMSUNBVEVfVEhSRVNIT0xEKTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X2J1YmJsZScsIH0pO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdwb3B1cCcsIHRleHQ6ICdDT1JFICsxMiUnLCBjb2xvcjogQ09MT1JTLk1BR0VOVEEsIG54OiBjZWxsLm54LCBueTogY2VsbC5ueSB9KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjb25zdW1lRXZlbnRzKCk6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLmV2ZW50cy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcbiAgICBjb25zdCBjb3B5ID0gdGhpcy5ldmVudHM7XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcbiAgICByZXR1cm4gY29weTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNaWxlc3RvbmVzKCk6IE1pbGVzdG9uZUluZm9bXSB7XG4gICAgY29uc3QgbTEgPSB0aGlzLm1pbGVzdG9uZXNEb25lU2V0LmhhcygnZ3JhZGllbnQnKTtcbiAgICBjb25zdCBtMiA9IHRoaXMubWlsZXN0b25lc0RvbmVTZXQuaGFzKCdwb2x5bWVyaXplJyk7XG4gICAgY29uc3QgbTMgPSB0aGlzLm1pbGVzdG9uZXNEb25lU2V0LmhhcygnZW5jYXBzdWxhdGUnKTtcbiAgICBjb25zdCBtNCA9IHRoaXMubWlsZXN0b25lc0RvbmVTZXQuaGFzKCdwdWxzaW5nJyk7XG4gICAgY29uc3QgbTUgPSB0aGlzLm1pbGVzdG9uZXNEb25lU2V0LmhhcygncmVwbGljYXRlJyk7XG4gICAgcmV0dXJuIFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdncmFkaWVudCcsXG4gICAgICAgIGxhYmVsOiAnUHJvdG9uIEdyYWRpZW50JyxcbiAgICAgICAgZG9uZTogbTEsXG4gICAgICAgIHByb2dyZXNzVGV4dDogbTFcbiAgICAgICAgICA/ICdET05FJ1xuICAgICAgICAgIDogYCR7TWF0aC5taW4oU0lNX0NPTkZJRy5NU19HUkFESUVOVF9TRUNPTkRTLCB0aGlzLm9wdGltYWxHcmFkaWVudFNlY29uZHMpLnRvRml4ZWQoMSl9LyR7U0lNX0NPTkZJRy5NU19HUkFESUVOVF9TRUNPTkRTfXNgLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwb2x5bWVyaXplJyxcbiAgICAgICAgbGFiZWw6ICdSTkEgQ2hhaW5zJyxcbiAgICAgICAgZG9uZTogbTIsXG4gICAgICAgIHByb2dyZXNzVGV4dDogbTIgPyAnRE9ORScgOiBgJHtNYXRoLm1pbihTSU1fQ09ORklHLk1TX1JOQV9DT1VOVCwgdGhpcy5ybmFTeW50aGVzaXplZCl9LyR7U0lNX0NPTkZJRy5NU19STkFfQ09VTlR9YCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZW5jYXBzdWxhdGUnLFxuICAgICAgICBsYWJlbDogJ0xpcGlkIFByb3RvY2VsbHMnLFxuICAgICAgICBkb25lOiBtMyxcbiAgICAgICAgcHJvZ3Jlc3NUZXh0OiBtMyA/ICdET05FJyA6IGAke01hdGgubWluKFNJTV9DT05GSUcuTVNfRU5DQVBTVUxBVEVfQ09VTlQsIHRoaXMuZW5jYXBzdWxhdGlvbnMpfS8ke1NJTV9DT05GSUcuTVNfRU5DQVBTVUxBVEVfQ09VTlR9YCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncHVsc2luZycsXG4gICAgICAgIGxhYmVsOiAnUHVsc2luZyBDb3JlJyxcbiAgICAgICAgZG9uZTogbTQsXG4gICAgICAgIHByb2dyZXNzVGV4dDogbTQgPyAnRE9ORScgOiB0aGlzLnByb3RvY2VsbHMubGVuZ3RoID4gMCA/IGAke01hdGgucm91bmQoTWF0aC5tYXgoLi4udGhpcy5wcm90b2NlbGxzLm1hcCgocCkgPT4gcC5lbmVyZ3kpKSl9JWAgOiAnMCUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZXBsaWNhdGUnLFxuICAgICAgICBsYWJlbDogJ1NlbGYtUmVwbGljYXRpb24nLFxuICAgICAgICBkb25lOiBtNSxcbiAgICAgICAgcHJvZ3Jlc3NUZXh0OiBtNSA/ICdET05FJyA6IGAke01hdGgubWluKFNJTV9DT05GSUcuTVNfUkVQTElDQVRFX0NPVU5ULCB0aGlzLnJlcGxpY2F0aW9ucyl9LyR7U0lNX0NPTkZJRy5NU19SRVBMSUNBVEVfQ09VTlR9YCxcbiAgICAgIH0sXG4gICAgXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgbWlsZXN0b25lc0RvbmVDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLm1pbGVzdG9uZXNEb25lU2V0LnNpemU7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gY2xhbXAoZHQsIDAsIDAuMSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0ZXBBbWJpZW50KHNhZmVEdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLmVsYXBzZWQgKz0gc2FmZUR0O1xuICAgIGlmICh0aGlzLmhhcmRlblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oYXJkZW5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGFyZGVuVGltZXIgLSBzYWZlRHQpO1xuICAgIH1cblxuICAgIHRoaXMucmVjYWxjQ2hlbWlzdHJ5KCk7XG4gICAgdGhpcy5zdGVwUHJvdG9uUHVtcHMoc2FmZUR0KTtcbiAgICB0aGlzLnN0ZXBMaXBpZHNBbmRFbmNhcHN1bGF0aW9uKHNhZmVEdCk7XG4gICAgdGhpcy5zdGVwUHJvdG9jZWxscyhzYWZlRHQpO1xuICAgIHRoaXMuc3RlcFN1bGZ1cihzYWZlRHQpO1xuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVzKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBBbWJpZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5yZWNhbGNDaGVtaXN0cnkoKTtcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5saXBpZHMpIHtcbiAgICAgIGwuYWdlICs9IGR0O1xuICAgICAgbC5ueSArPSBsLnZ5ICogZHQgKiAwLjc7XG4gICAgICBsLm54ICs9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNCArIGwuaWQpICogMC4wOCAqIGR0O1xuICAgICAgaWYgKGwubnkgPiAwLjk4KSB7XG4gICAgICAgIGwubnkgPSAwLjA4O1xuICAgICAgICBsLm54ID0gKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMSArIGwuaWQpICogMC4zNSk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJuYXMpIHtcbiAgICAgIHIuYWdlICs9IGR0O1xuICAgICAgci5ueCA9IGNsYW1wKHIubnggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKyByLmlkKSAqIDAuMDQgKiBkdCwgLTAuNDIsIDAuNDIpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm90b2NlbGxzKSB7XG4gICAgICBwLmFnZSArPSBkdDtcbiAgICAgIHAucHVsc2VQaGFzZSArPSBkdCAqIDMuMjtcbiAgICAgIHAubnggPSBjbGFtcChwLm54ICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMC44ICsgcC5pZCkgKiAwLjA0ICogZHQsIC0wLjM2LCAwLjM2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlY2FsY0NoZW1pc3RyeSgpOiB2b2lkIHtcbiAgICAvLyBHZW50bGUgaHlkcm90aGVybWFsIHBsdW1lICYgb2NlYW4gY3VycmVudCBkcmlmdCBzbyB2YWx2ZXMgcmVxdWlyZSBwZXJpb2RpYyB0dW5pbmdcbiAgICBjb25zdCB2ZW50RHJpZnQgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjIzKSAqIDAuNTUgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAwLjExKSAqIDAuMjU7XG4gICAgY29uc3Qgc2VhRHJpZnQgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAwLjE5KSAqIDAuNDU7XG5cbiAgICB0aGlzLmFsa2FsaW5lUGggPSBjbGFtcCg4LjMgKyB0aGlzLmFsa2FsaW5lVmFsdmUgKiAzLjEgKyB2ZW50RHJpZnQsIDcuNiwgMTEuOCk7XG4gICAgLy8gSGlnaGVyIHNlYXdhdGVyIHZhbHZlIGJyaW5ncyBNT1JFIGFjaWRpYyBhbmNpZW50IENPMi1yaWNoIHdhdGVyIChsb3dlciBwSClcbiAgICB0aGlzLnNlYXdhdGVyUGggPSBjbGFtcCg3LjUgLSB0aGlzLnNlYXdhdGVyVmFsdmUgKiAyLjYgKyBzZWFEcmlmdCwgNC40LCA3LjgpO1xuICAgIHRoaXMuZGVsdGFQaCA9IGNsYW1wKHRoaXMuYWxrYWxpbmVQaCAtIHRoaXMuc2Vhd2F0ZXJQaCwgMCwgU0lNX0NPTkZJRy5NQVhfREVMVEFfUEgpO1xuXG4gICAgY29uc3QgaW5Td2VldFNwb3QgPVxuICAgICAgdGhpcy5kZWx0YVBoID49IFNJTV9DT05GSUcuT1BUSU1BTF9ERUxUQV9NSU4gJiZcbiAgICAgIHRoaXMuZGVsdGFQaCA8PSBTSU1fQ09ORklHLk9QVElNQUxfREVMVEFfTUFYO1xuICAgIHRoaXMuZ3JhZGllbnRPcHRpbWFsID0gaW5Td2VldFNwb3Q7XG5cbiAgICBpZiAoaW5Td2VldFNwb3QpIHtcbiAgICAgIHRoaXMuZ3JhZGllbnRFZmZpY2llbmN5ID0gMS4wO1xuICAgIH0gZWxzZSBpZiAodGhpcy5kZWx0YVBoIDwgU0lNX0NPTkZJRy5PUFRJTUFMX0RFTFRBX01JTikge1xuICAgICAgdGhpcy5ncmFkaWVudEVmZmljaWVuY3kgPSBjbGFtcCh0aGlzLmRlbHRhUGggLyBTSU1fQ09ORklHLk9QVElNQUxfREVMVEFfTUlOLCAwLjEsIDAuODUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPdmVyLWFsa2FsaW5lIC8gdW5zdGFibGUgZ3JhZGllbnQgbG9zZXMgZWZmaWNpZW5jeSBzbW9vdGhseVxuICAgICAgY29uc3Qgb3ZlciA9IHRoaXMuZGVsdGFQaCAtIFNJTV9DT05GSUcuT1BUSU1BTF9ERUxUQV9NQVg7XG4gICAgICB0aGlzLmdyYWRpZW50RWZmaWNpZW5jeSA9IGNsYW1wKDEuMCAtIG92ZXIgKiAwLjQ1LCAwLjIsIDAuODUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFByb3RvblB1bXBzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ncmFkaWVudE9wdGltYWwpIHtcbiAgICAgIHRoaXMub3B0aW1hbEdyYWRpZW50U2Vjb25kcyArPSBkdDtcbiAgICAgIHRoaXMuYXRwID0gY2xhbXAodGhpcy5hdHAgKyBTSU1fQ09ORklHLkFUUF9SQVRFX09QVElNQUwgKiBkdCwgMCwgU0lNX0NPTkZJRy5NQVhfQVRQKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZChkdCAqIDEyKTtcbiAgICAgIC8vIFNsaWdodCBuYXR1cmFsIG1pbmVyYWwgaGVhbGluZyB3aGVuIGdyYWRpZW50IGlzIG9wdGltYWwgJiBub3QgZXJ1cHRpbmdcbiAgICAgIGlmICh0aGlzLnN1bGZ1ci5waGFzZSAhPT0gJ2VydXB0aW5nJyAmJiB0aGlzLmludGVncml0eSA8IDEwMCkge1xuICAgICAgICB0aGlzLmludGVncml0eSA9IGNsYW1wKHRoaXMuaW50ZWdyaXR5ICsgZHQgKiAwLjgsIDAsIDEwMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXRwID0gY2xhbXAoXG4gICAgICAgIHRoaXMuYXRwICsgU0lNX0NPTkZJRy5BVFBfUkFURV9TVUJPUFRJTUFMICogdGhpcy5ncmFkaWVudEVmZmljaWVuY3kgKiBkdCxcbiAgICAgICAgMCxcbiAgICAgICAgU0lNX0NPTkZJRy5NQVhfQVRQLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBSTkEgUG9seW1lcml6YXRpb24gaW4gQ2hhbWJlciAyIChNaWQgUG9yZSlcbiAgICBjb25zdCBybmFNdWx0ID0gdGhpcy5mbG93Rm9jdXMgPT09ICdybmEnID8gMS41NSA6IHRoaXMuZmxvd0ZvY3VzID09PSAnYmFsYW5jZWQnID8gMS4wNSA6IDAuNjU7XG4gICAgaWYgKHRoaXMucm5hcy5sZW5ndGggPCBTSU1fQ09ORklHLk1BWF9STkEgJiYgdGhpcy5hdHAgPj0gNikge1xuICAgICAgdGhpcy5ybmFQcm9ncmVzcyArPSBTSU1fQ09ORklHLlJOQV9SQVRFX0JBU0UgKiB0aGlzLmdyYWRpZW50RWZmaWNpZW5jeSAqIHJuYU11bHQgKiBkdDtcbiAgICAgIGlmICh0aGlzLnJuYVByb2dyZXNzID49IDEuMCkge1xuICAgICAgICB0aGlzLnJuYVByb2dyZXNzIC09IDEuMDtcbiAgICAgICAgY29uc3QgbnggPSAoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS43ICsgdGhpcy5uZXh0SWQpICogMC4zNCk7XG4gICAgICAgIGNvbnN0IG55ID0gMC4zNCArIChNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAzLjMgKyB0aGlzLm5leHRJZCkgKiAwLjA4KTtcbiAgICAgICAgdGhpcy5ybmFzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIG54LFxuICAgICAgICAgIG55LFxuICAgICAgICAgIHZ4OiAoTWF0aC5zaW4odGhpcy5uZXh0SWQgKiAyLjEpICogMC4wNiksXG4gICAgICAgICAgdnk6IDAuMDI1LFxuICAgICAgICAgIG1hdHVyaXR5OiAwLjQsXG4gICAgICAgICAgYWdlOiAwLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5ybmFTeW50aGVzaXplZCArPSAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X3JuYScgfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdwb3B1cCcsIHRleHQ6ICdSTkEgUE9MWU1FUklaRUQhJywgY29sb3I6IENPTE9SUy5NQUdFTlRBLCBueCwgbnkgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGV4aXN0aW5nIFJOQSBzdHJhbmRzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucm5hcykge1xuICAgICAgci5hZ2UgKz0gZHQ7XG4gICAgICByLm1hdHVyaXR5ID0gY2xhbXAoci5tYXR1cml0eSArIGR0ICogMC4yOCAqIHRoaXMuZ3JhZGllbnRFZmZpY2llbmN5LCAwLCAxKTtcbiAgICAgIHIubnggKz0gci52eCAqIGR0O1xuICAgICAgci5ueSArPSByLnZ5ICogZHQ7XG4gICAgICBpZiAoci5ueCA8IC0wLjM4IHx8IHIubnggPiAwLjM4KSByLnZ4ICo9IC0xO1xuICAgICAgaWYgKHIubnkgPiAwLjY4KSByLnZ5ID0gLU1hdGguYWJzKHIudnkpICogMC41O1xuICAgICAgaWYgKHIubnkgPCAwLjI4KSByLnZ5ID0gTWF0aC5hYnMoci52eSkgKiAwLjY7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwTGlwaWRzQW5kRW5jYXBzdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5saXBpZFNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMubGlwaWRTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5saXBpZHMubGVuZ3RoIDwgU0lNX0NPTkZJRy5NQVhfTElQSURTKSB7XG4gICAgICB0aGlzLmxpcGlkU3Bhd25UaW1lciA9IFNJTV9DT05GSUcuTElQSURfU1BBV05fSU5URVJWQUwgKiAoMC44NSArICh0aGlzLm5leHRJZCAlIDMpICogMC4xMik7XG4gICAgICBjb25zdCBueCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuMyArIHRoaXMubmV4dElkKSAqIDAuMzY7XG4gICAgICB0aGlzLmxpcGlkcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIG54LFxuICAgICAgICBueTogMC4wOCxcbiAgICAgICAgdng6IE1hdGguY29zKHRoaXMubmV4dElkICogMS43KSAqIDAuMDUsXG4gICAgICAgIHZ5OiAwLjExICsgKHRoaXMubmV4dElkICUgMykgKiAwLjAyLFxuICAgICAgICByYWRpdXM6IDAuODUgKyAodGhpcy5uZXh0SWQgJSAzKSAqIDAuMTIsXG4gICAgICAgIGFnZTogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHRvUmVtb3ZlTGlwaWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubGlwaWRzKSB7XG4gICAgICBsLmFnZSArPSBkdDtcbiAgICAgIGwubnggPSBjbGFtcChsLm54ICsgKGwudnggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjkgKyBsLmlkKSAqIDAuMDYpICogZHQsIC0wLjQ1LCAwLjQ1KTtcbiAgICAgIGwubnkgKz0gbC52eSAqIGR0O1xuXG4gICAgICAvLyBBdXRvLWVuY2Fwc3VsYXRpb24gd2hlbiBhIHJpc2luZyBsaXBpZCBidWJibGUgbWVldHMgYSBtYXR1cmUgUk5BIHN0cmFuZFxuICAgICAgaWYgKHRoaXMucHJvdG9jZWxscy5sZW5ndGggPCBTSU1fQ09ORklHLk1BWF9QUk9UT0NFTExTKSB7XG4gICAgICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJuYXMpIHtcbiAgICAgICAgICBpZiAoci5tYXR1cml0eSA8IDAuNzIpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGR4ID0gbC5ueCAtIHIubng7XG4gICAgICAgICAgY29uc3QgZHkgPSBsLm55IC0gci5ueTtcbiAgICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPCAwLjAyNCkge1xuICAgICAgICAgICAgdGhpcy5lbmNhcHN1bGF0ZShsLCByKTtcbiAgICAgICAgICAgIHRvUmVtb3ZlTGlwaWRzLmFkZChsLmlkKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAobC5ueSA+IDEuMDQpIHtcbiAgICAgICAgdG9SZW1vdmVMaXBpZHMuYWRkKGwuaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0b1JlbW92ZUxpcGlkcy5zaXplID4gMCkge1xuICAgICAgdGhpcy5saXBpZHMgPSB0aGlzLmxpcGlkcy5maWx0ZXIoKGwpID0+ICF0b1JlbW92ZUxpcGlkcy5oYXMobC5pZCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5jYXBzdWxhdGUobGlwaWQ6IExpcGlkRW50aXR5LCBybmE6IFJuYUVudGl0eSk6IHZvaWQge1xuICAgIHRoaXMucm5hcyA9IHRoaXMucm5hcy5maWx0ZXIoKHIpID0+IHIuaWQgIT09IHJuYS5pZCk7XG4gICAgdGhpcy5saXBpZHMgPSB0aGlzLmxpcGlkcy5maWx0ZXIoKGwpID0+IGwuaWQgIT09IGxpcGlkLmlkKTtcblxuICAgIGNvbnN0IGNlbGw6IFByb3RvY2VsbEVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgbng6IGNsYW1wKChsaXBpZC5ueCArIHJuYS5ueCkgKiAwLjUsIC0wLjM0LCAwLjM0KSxcbiAgICAgIG55OiBjbGFtcChNYXRoLm1heCgwLjU4LCBybmEubnkgKyAwLjEyKSwgMC41NiwgMC44NiksXG4gICAgICB2eDogKE1hdGguc2luKHRoaXMubmV4dElkICogMi41KSAqIDAuMDUpLFxuICAgICAgdnk6IDAuMDIsXG4gICAgICBlbmVyZ3k6IDE4LFxuICAgICAgcHVsc2luZzogZmFsc2UsXG4gICAgICBwdWxzZVBoYXNlOiAwLFxuICAgICAgcmVwbGljYXRlZENvdW50OiAwLFxuICAgICAgYWdlOiAwLFxuICAgIH07XG4gICAgdGhpcy5wcm90b2NlbGxzLnB1c2goY2VsbCk7XG4gICAgdGhpcy5lbmNhcHN1bGF0aW9ucyArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdlbmNhcHN1bGF0ZScsIG54OiBjZWxsLm54LCBueTogY2VsbC5ueSB9KTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X2VuY2Fwc3VsYXRlJyB9KTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncG9wdXAnLCB0ZXh0OiAnUFJPVE9DRUxMIEVOQ0FQU1VMQVRFRCEnLCBjb2xvcjogQ09MT1JTLlRFQUwsIG54OiBjZWxsLm54LCBueTogY2VsbC5ueSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFByb3RvY2VsbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNlbGxNdWx0ID1cbiAgICAgIHRoaXMuZmxvd0ZvY3VzID09PSAncHJvdG9jZWxsJyA/IDEuNiA6IHRoaXMuZmxvd0ZvY3VzID09PSAnYmFsYW5jZWQnID8gMS4wNSA6IDAuNjU7XG4gICAgbGV0IGFueVB1bHNpbmcgPSBmYWxzZTtcbiAgICBjb25zdCByZWFkeVRvQXV0b1JlcGxpY2F0ZTogUHJvdG9jZWxsRW50aXR5W10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3RvY2VsbHMpIHtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC5ueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLm55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLm54IDwgLTAuMzUgfHwgcC5ueCA+IDAuMzUpIHAudnggKj0gLTE7XG4gICAgICBpZiAocC5ueSA8IDAuNTggfHwgcC5ueSA+IDAuODgpIHAudnkgKj0gLTE7XG5cbiAgICAgIGNvbnN0IGNoYXJnZSA9IFNJTV9DT05GSUcuUFJPVE9DRUxMX0NIQVJHRV9SQVRFICogdGhpcy5ncmFkaWVudEVmZmljaWVuY3kgKiBjZWxsTXVsdCAqIGR0O1xuICAgICAgcC5lbmVyZ3kgPSBjbGFtcChwLmVuZXJneSArIGNoYXJnZSwgMCwgU0lNX0NPTkZJRy5BVVRPX1JFUExJQ0FURV9USFJFU0hPTEQpO1xuXG4gICAgICBjb25zdCB3YXNQdWxzaW5nID0gcC5wdWxzaW5nO1xuICAgICAgcC5wdWxzaW5nID0gcC5lbmVyZ3kgPj0gU0lNX0NPTkZJRy5QVUxTSU5HX1RIUkVTSE9MRDtcbiAgICAgIGlmIChwLnB1bHNpbmcpIHtcbiAgICAgICAgYW55UHVsc2luZyA9IHRydWU7XG4gICAgICAgIHAucHVsc2VQaGFzZSArPSBkdCAqIDcuNTtcbiAgICAgICAgaWYgKCF3YXNQdWxzaW5nKSB7XG4gICAgICAgICAgdGhpcy5wdWxzaW5nUmVhY2hlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3NmeCcsIHNmeDogJ3NmeF9wdWxzZScgfSk7XG4gICAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogJ0NPUkUgUFVMU0lORyBcdTAwQjcgVEFQIFRPIERJVklERSEnLCBjb2xvcjogQ09MT1JTLkdPTEQsIG54OiBwLm54LCBueTogcC5ueSB9KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocC5lbmVyZ3kgPj0gU0lNX0NPTkZJRy5BVVRPX1JFUExJQ0FURV9USFJFU0hPTEQpIHtcbiAgICAgICAgICByZWFkeVRvQXV0b1JlcGxpY2F0ZS5wdXNoKHApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLnB1bHNlUGhhc2UgKz0gZHQgKiAyLjA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGFueVB1bHNpbmcpIHtcbiAgICAgIHRoaXMucHVsc2VTb3VuZFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucHVsc2VTb3VuZFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5wdWxzZVNvdW5kVGltZXIgPSAxLjY1O1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2Z4Jywgc2Z4OiAnc2Z4X3B1bHNlJyB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgcmVhZHlUb0F1dG9SZXBsaWNhdGUpIHtcbiAgICAgIHRoaXMudHJpZ2dlclJlcGxpY2F0aW9uKGNlbGwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclJlcGxpY2F0aW9uKGNlbGw6IFByb3RvY2VsbEVudGl0eSk6IHZvaWQge1xuICAgIGNlbGwuZW5lcmd5ID0gMjQ7XG4gICAgY2VsbC5wdWxzaW5nID0gZmFsc2U7XG4gICAgY2VsbC5yZXBsaWNhdGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLnJlcGxpY2F0aW9ucyArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgIHRoaXMuYXRwID0gY2xhbXAodGhpcy5hdHAgKyAxMiwgMCwgU0lNX0NPTkZJRy5NQVhfQVRQKTtcblxuICAgIC8vIFNwYXduIGEgZGF1Z2h0ZXIgcHJvdG9jZWxsIGlmIGJlbG93IG1heCBjYXBcbiAgICBpZiAodGhpcy5wcm90b2NlbGxzLmxlbmd0aCA8IFNJTV9DT05GSUcuTUFYX1BST1RPQ0VMTFMpIHtcbiAgICAgIHRoaXMucHJvdG9jZWxscy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIG54OiBjbGFtcChjZWxsLm54ICsgKGNlbGwubnggPj0gMCA/IC0wLjE4IDogMC4xOCksIC0wLjM1LCAwLjM1KSxcbiAgICAgICAgbnk6IGNsYW1wKGNlbGwubnkgKyAwLjA0LCAwLjU4LCAwLjg4KSxcbiAgICAgICAgdng6IC1jZWxsLnZ4IHx8IDAuMDQsXG4gICAgICAgIHZ5OiAtY2VsbC52eSB8fCAwLjAyLFxuICAgICAgICBlbmVyZ3k6IDIyLFxuICAgICAgICBwdWxzaW5nOiBmYWxzZSxcbiAgICAgICAgcHVsc2VQaGFzZTogMCxcbiAgICAgICAgcmVwbGljYXRlZENvdW50OiAwLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncmVwbGljYXRlX2J1cnN0Jywgbng6IGNlbGwubngsIG55OiBjZWxsLm55IH0pO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfcmVwbGljYXRlJyB9KTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncG9wdXAnLCB0ZXh0OiAnU0VMRi1SRVBMSUNBVElPTiBJR05JVEVEIScsIGNvbG9yOiBDT0xPUlMuR09MRCwgbng6IGNlbGwubngsIG55OiBjZWxsLm55IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU3VsZnVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdWxmdXIucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgdGhpcy5zdWxmdXIuY29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zdWxmdXIuY29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnN1bGZ1ci5waGFzZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdGhpcy5zdWxmdXIudGltZXIgPSBTSU1fQ09ORklHLlNVTEZVUl9XQVJOSU5HX0RVUkFUSU9OO1xuICAgICAgICB0aGlzLnN1bGZ1ci5zaWRlID0gdGhpcy5zdWxmdXIuc2lkZSA9PT0gJ3JpZ2h0JyA/ICdsZWZ0JyA6ICdyaWdodCc7XG4gICAgICAgIHRoaXMuc3VsZnVyLmRlZmxlY3RlZEN1cnJlbnQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3NmeCcsIHNmeDogJ3NmeF9zdWxmdXJfd2FybicgfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgICAgdHlwZTogJ3BvcHVwJyxcbiAgICAgICAgICB0ZXh0OiAnXHUyNkEwIFNVTEZVUiBTUElLRSBJTkNPTUlORyEnLFxuICAgICAgICAgIGNvbG9yOiBDT0xPUlMuU1VMRlVSLFxuICAgICAgICAgIG54OiB0aGlzLnN1bGZ1ci5zaWRlID09PSAnbGVmdCcgPyAtMC41MiA6IDAuNTIsXG4gICAgICAgICAgbnk6IDAuNDYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3VsZnVyLnRpbWVyIC09IGR0O1xuXG4gICAgaWYgKHRoaXMuc3VsZnVyLnBoYXNlID09PSAnd2FybmluZycgJiYgdGhpcy5zdWxmdXIudGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zdWxmdXIucGhhc2UgPSAnZXJ1cHRpbmcnO1xuICAgICAgdGhpcy5zdWxmdXIudGltZXIgPSBTSU1fQ09ORklHLlNVTEZVUl9FUlVQVF9EVVJBVElPTjtcblxuICAgICAgaWYgKHRoaXMuaGFyZGVuVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuc3VsZnVyLmRlZmxlY3RlZEN1cnJlbnQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNwaWtlc0RlZmxlY3RlZCArPSAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICAgICAgdGhpcy5hdHAgPSBjbGFtcCh0aGlzLmF0cCArIDEwLCAwLCBTSU1fQ09ORklHLk1BWF9BVFApO1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc3VsZnVyX2RlZmxlY3QnLCBueDogMCwgbnk6IDAuNDggfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfaGFyZGVuJyB9KTtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvcHVwJywgdGV4dDogJ1NVTEZVUiBERUZMRUNURUQhICsxMCBBVFAnLCBjb2xvcjogQ09MT1JTLlRFQUwsIG54OiAwLCBueTogMC41NiB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaW50ZWdyaXR5ID0gY2xhbXAodGhpcy5pbnRlZ3JpdHkgLSBTSU1fQ09ORklHLlNVTEZVUl9EQU1BR0UsIDAsIDEwMCk7XG4gICAgICAgIC8vIFVuaGFyZGVuZWQgcHJvdG9jZWxscyBsb3NlIHNvbWUgY2hhcmdlXG4gICAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3RvY2VsbHMpIHtcbiAgICAgICAgICBwLmVuZXJneSA9IE1hdGgubWF4KDAsIHAuZW5lcmd5IC0gMjIpO1xuICAgICAgICAgIHAucHVsc2luZyA9IHAuZW5lcmd5ID49IFNJTV9DT05GSUcuUFVMU0lOR19USFJFU0hPTEQ7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3N1bGZ1cl9oaXQnLCBueDogMCwgbnk6IDAuNDggfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfc3VsZnVyX2hpdCcgfSk7XG4gICAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgICAgdHlwZTogJ3BvcHVwJyxcbiAgICAgICAgICB0ZXh0OiBgQ09SUk9TSU9OIC0ke1NJTV9DT05GSUcuU1VMRlVSX0RBTUFHRX0lYCxcbiAgICAgICAgICBjb2xvcjogQ09MT1JTLkRBTkdFUixcbiAgICAgICAgICBueDogMCxcbiAgICAgICAgICBueTogMC40OCxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHRoaXMuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdWxmdXIucGhhc2UgPT09ICdlcnVwdGluZycgJiYgdGhpcy5zdWxmdXIudGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zdWxmdXIucGhhc2UgPSAnaWRsZSc7XG4gICAgICB0aGlzLnN1bGZ1ci5jb29sZG93biA9XG4gICAgICAgIFNJTV9DT05GSUcuU1VMRlVSX0NPT0xET1dOX01JTiArXG4gICAgICAgICgodGhpcy5uZXh0SWQgKiAxLjM3KSAlIChTSU1fQ09ORklHLlNVTEZVUl9DT09MRE9XTl9NQVggLSBTSU1fQ09ORklHLlNVTEZVUl9DT09MRE9XTl9NSU4pKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTWlsZXN0b25lcygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2sgPSAoaWQ6IE1pbGVzdG9uZUlkLCB0ZXh0OiBzdHJpbmcpID0+IHtcbiAgICAgIGlmICh0aGlzLm1pbGVzdG9uZXNEb25lU2V0LmhhcyhpZCkpIHJldHVybjtcbiAgICAgIHRoaXMubWlsZXN0b25lc0RvbmVTZXQuYWRkKGlkKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ21pbGVzdG9uZScsIG1pbGVzdG9uZUlkOiBpZCB9KTtcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzZngnLCBzZng6ICdzZnhfbWlsZXN0b25lJyB9KTtcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdwb3B1cCcsIHRleHQ6IGBcdTI2MDUgJHt0ZXh0fWAsIGNvbG9yOiBDT0xPUlMuR09MRCwgbng6IDAsIG55OiAwLjg2IH0pO1xuICAgIH07XG5cbiAgICBpZiAodGhpcy5vcHRpbWFsR3JhZGllbnRTZWNvbmRzID49IFNJTV9DT05GSUcuTVNfR1JBRElFTlRfU0VDT05EUykge1xuICAgICAgdW5sb2NrKCdncmFkaWVudCcsICdNSUxFU1RPTkU6IFBST1RPTiBHUkFESUVOVCEnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucm5hU3ludGhlc2l6ZWQgPj0gU0lNX0NPTkZJRy5NU19STkFfQ09VTlQpIHtcbiAgICAgIHVubG9jaygncG9seW1lcml6ZScsICdNSUxFU1RPTkU6IFJOQSBQT0xZTUVSSVpBVElPTiEnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZW5jYXBzdWxhdGlvbnMgPj0gU0lNX0NPTkZJRy5NU19FTkNBUFNVTEFURV9DT1VOVCkge1xuICAgICAgdW5sb2NrKCdlbmNhcHN1bGF0ZScsICdNSUxFU1RPTkU6IExJUElEIEVOQ0FQU1VMQVRJT04hJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnB1bHNpbmdSZWFjaGVkKSB7XG4gICAgICB1bmxvY2soJ3B1bHNpbmcnLCAnTUlMRVNUT05FOiBQVUxTSU5HIENPUkUhJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnJlcGxpY2F0aW9ucyA+PSBTSU1fQ09ORklHLk1TX1JFUExJQ0FURV9DT1VOVCkge1xuICAgICAgdW5sb2NrKCdyZXBsaWNhdGUnLCAnQUJJT0dFTkVTSVMgQUNISUVWRUQhJyk7XG4gICAgICBpZiAoIXRoaXMuZW5kbGVzc01vZGUpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0KGV2OiBTaW1FdmVudCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzLnB1c2goZXYpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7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
