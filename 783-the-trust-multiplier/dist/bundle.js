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

  // ../tmp/pf-build-phaser-shim-4FOVn0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-4FOVn0/phaser-global-shim.cjs"(exports, module) {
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
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "trust_multiplier_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_prosperity.mp3",
        click: "assets/audio/sfx_click.wav",
        invest: "assets/audio/sfx_invest.wav",
        hoard: "assets/audio/sfx_hoard.wav",
        commit: "assets/audio/sfx_commit.wav",
        trustUp: "assets/audio/sfx_trust_up.wav",
        siphon: "assets/audio/sfx_siphon.wav",
        shield: "assets/audio/sfx_shield.wav",
        ascend: "assets/audio/sfx_ascend.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(sfx, rate = 1) {
      this.audio.playSfx(sfx, { rate, jitter: 0.04 });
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

  // src/GlobeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  var PILLAR_COSTS = {
    water: 25,
    medicine: 30,
    education: 35
  };
  var HOARD_CHUNK = 25;
  var MAX_ROUNDS = 12;
  var SHOCK_EVENTS = [
    { round: 3, name: "Coastal Drought", targetId: "aquaria" },
    { round: 5, name: "Seasonal Outbreak", targetId: "verdantia" },
    { round: 7, name: "Solar Grid Surge", targetId: "aurelia" },
    { round: 9, name: "Polar Supply Freeze", targetId: "borealis" },
    { round: 11, name: "Orbital Dust Storm", targetId: "helios" }
  ];
  function getTrustTier(trust) {
    if (trust < 35) return "disgruntled";
    if (trust < 60) return "wary";
    if (trust < 80) return "cooperative";
    return "allied";
  }
  function getTrustLabel(trust) {
    const tier = getTrustTier(trust);
    switch (tier) {
      case "disgruntled":
        return "Disgruntled";
      case "wary":
        return "Wary";
      case "cooperative":
        return "Cooperative";
      case "allied":
        return "Allied";
    }
  }
  var TrustSimulation = class {
    screen = "title";
    round = 1;
    maxRounds = MAX_ROUNDS;
    budget = 100;
    hoardedThisRound = 0;
    prosperity = 100;
    zeroSumBaseline = 100;
    globalMultiplier = 1;
    peakMultiplier = 1;
    disastersRecovered = 0;
    selectedRegionId = "aquaria";
    regions = [];
    milestones = [];
    prosperityHistory = [100];
    baselineHistory = [100];
    lastSummary = null;
    constructor() {
      this.reset("title");
    }
    reset(initialScreen = "playing") {
      this.screen = initialScreen;
      this.round = 1;
      this.budget = 100;
      this.hoardedThisRound = 0;
      this.prosperity = 100;
      this.zeroSumBaseline = 100;
      this.globalMultiplier = 1;
      this.peakMultiplier = 1;
      this.disastersRecovered = 0;
      this.selectedRegionId = "aquaria";
      this.prosperityHistory = [100];
      this.baselineHistory = [100];
      this.lastSummary = null;
      this.regions = [
        {
          id: "solara",
          name: "Solara (You)",
          isPlayer: true,
          specialty: "Strategic Hub \u2022 Coordinates global treaties",
          colorHex: "#fbbf24",
          colorInt: 16498468,
          spriteFrame: 0,
          angleDeg: 180,
          trust: 100,
          water: 2,
          medicine: 2,
          education: 2,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        },
        {
          id: "aquaria",
          name: "Aquaria",
          isPlayer: false,
          specialty: "Trade Archipelago \u2022 Multiplies maritime trade",
          colorHex: "#22d3ee",
          colorInt: 2282478,
          spriteFrame: 1,
          angleDeg: 240,
          trust: 52,
          water: 0,
          medicine: 0,
          education: 0,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        },
        {
          id: "verdantia",
          name: "Verdantia",
          isPlayer: false,
          specialty: "Bio-Basin \u2022 Accelerates global medicine",
          colorHex: "#34d399",
          colorInt: 3462041,
          spriteFrame: 2,
          angleDeg: 300,
          trust: 50,
          water: 0,
          medicine: 0,
          education: 0,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        },
        {
          id: "aurelia",
          name: "Aurelia",
          isPlayer: false,
          specialty: "Highland Labs \u2022 Multiplies global researchers",
          colorHex: "#fb7185",
          colorInt: 16478597,
          spriteFrame: 3,
          angleDeg: 0,
          trust: 48,
          water: 0,
          medicine: 0,
          education: 0,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        },
        {
          id: "borealis",
          name: "Borealis",
          isPlayer: false,
          specialty: "Northern Grid \u2022 Clean energy & education",
          colorHex: "#60a5fa",
          colorInt: 6333946,
          spriteFrame: 1,
          angleDeg: 60,
          trust: 50,
          water: 0,
          medicine: 0,
          education: 0,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        },
        {
          id: "helios",
          name: "Helios",
          isPlayer: false,
          specialty: "Orbital Mesa \u2022 Boosts interstellar ascension",
          colorHex: "#a78bfa",
          colorInt: 10980346,
          spriteFrame: 3,
          angleDeg: 120,
          trust: 46,
          water: 0,
          medicine: 0,
          education: 0,
          investedThisRound: false,
          siphonedThisRound: false,
          shieldedThisRound: false
        }
      ];
      this.milestones = [
        {
          id: "telescope",
          name: "Orbital Telescope",
          shortName: "Telescope",
          reqMultiplier: 2,
          bonusMultiplier: 0.35,
          frameIndex: 0,
          unlocked: false,
          unlockedRound: null
        },
        {
          id: "lunar_hub",
          name: "Lunar Research Hub",
          shortName: "Lunar Hub",
          reqMultiplier: 3.4,
          bonusMultiplier: 0.65,
          frameIndex: 1,
          unlocked: false,
          unlockedRound: null
        },
        {
          id: "interstellar_ark",
          name: "Interstellar Ark",
          shortName: "Star Ark",
          reqMultiplier: 5.2,
          bonusMultiplier: 1.25,
          frameIndex: 2,
          unlocked: false,
          unlockedRound: null
        }
      ];
      this.recomputeMultiplier();
    }
    getNeighbors() {
      return this.regions.filter((r) => !r.isPlayer);
    }
    getRegion(id) {
      return this.regions.find((r) => r.id === id);
    }
    selectRegion(id) {
      const r = this.getRegion(id);
      if (r && !r.isPlayer) {
        this.selectedRegionId = id;
      }
    }
    getGlobalTrust() {
      const neighbors = this.getNeighbors();
      const sum = neighbors.reduce((acc, r) => acc + r.trust, 0);
      return Math.round(sum / neighbors.length);
    }
    recomputeMultiplier() {
      const neighbors = this.getNeighbors();
      let baseBonus = 0;
      let alliedCount = 0;
      let coopCount = 0;
      for (const r of neighbors) {
        const trustFactor = 0.35 + r.trust / 100 * 0.95;
        const devPower = r.water * 0.16 + r.medicine * 0.21 + r.education * 0.28;
        baseBonus += devPower * trustFactor;
        if (r.trust >= 80) alliedCount++;
        if (r.trust >= 60) coopCount++;
      }
      const networkSynergy = coopCount >= 2 ? Math.pow(coopCount - 1, 1.35) * 0.18 : 0;
      const allianceSynergy = alliedCount >= 2 ? alliedCount * 0.24 : 0;
      const milestoneBonus = this.milestones.reduce(
        (acc, m) => acc + (m.unlocked ? m.bonusMultiplier : 0),
        0
      );
      const total = Number((1 + baseBonus + networkSynergy + allianceSynergy + milestoneBonus).toFixed(2));
      this.globalMultiplier = Math.max(1, total);
      if (this.globalMultiplier > this.peakMultiplier) {
        this.peakMultiplier = this.globalMultiplier;
      }
      return this.globalMultiplier;
    }
    canInvest(regionId, pillar) {
      if (this.screen !== "playing") return false;
      const r = this.getRegion(regionId);
      if (!r || r.isPlayer) return false;
      const cost = PILLAR_COSTS[pillar];
      if (this.budget < cost) return false;
      return r[pillar] < 3;
    }
    invest(regionId, pillar) {
      if (!this.canInvest(regionId, pillar)) return false;
      const r = this.getRegion(regionId);
      const cost = PILLAR_COSTS[pillar];
      this.budget -= cost;
      r[pillar] += 1;
      r.investedThisRound = true;
      const trustGain = pillar === "water" ? 14 : pillar === "medicine" ? 16 : 18;
      r.trust = Math.min(100, r.trust + trustGain);
      if (pillar === "education") {
        for (const other of this.getNeighbors()) {
          if (other.id !== r.id) {
            other.trust = Math.min(100, other.trust + 2);
          }
        }
      }
      this.recomputeMultiplier();
      return true;
    }
    canHoard() {
      return this.screen === "playing" && this.budget >= HOARD_CHUNK;
    }
    hoard() {
      if (!this.canHoard()) return false;
      this.budget -= HOARD_CHUNK;
      this.hoardedThisRound += HOARD_CHUNK;
      for (const r of this.getNeighbors()) {
        const drop = r.investedThisRound ? 3 : 8;
        r.trust = Math.max(5, r.trust - drop);
      }
      this.recomputeMultiplier();
      return true;
    }
    commitRound() {
      if (this.screen !== "playing") return null;
      if (this.budget > 0) {
        const leftover = this.budget;
        this.hoardedThisRound += leftover;
        this.budget = 0;
        if (leftover >= 20) {
          for (const r of this.getNeighbors()) {
            if (!r.investedThisRound) {
              r.trust = Math.max(5, r.trust - 5);
            }
          }
        }
      }
      const events = [];
      const neighbors = this.getNeighbors();
      for (const r of neighbors) {
        r.siphonedThisRound = false;
        r.shieldedThisRound = false;
      }
      for (const r of neighbors) {
        if (!r.investedThisRound && r.trust < 70) {
          r.trust = Math.max(5, r.trust - 4);
        }
      }
      this.recomputeMultiplier();
      const baseOutput = 55;
      const coopReturn = Math.round(baseOutput * this.globalMultiplier);
      const hoardGain = this.hoardedThisRound;
      let siphonLoss = 0;
      const disgruntled = neighbors.filter((r) => r.trust < 35);
      for (const r of disgruntled) {
        const stolen = Math.round(18 + (35 - r.trust) * 0.9);
        siphonLoss += stolen;
        r.siphonedThisRound = true;
        events.push({
          type: "warning",
          headline: `${r.name} Siphoned -${stolen} Prosperity!`,
          detail: `Disgruntled neighbor (${r.trust}% trust) diverted trade routes.`,
          regionId: r.id
        });
      }
      let disasterPrevented = false;
      let disasterRegionId;
      let disasterName;
      let disasterPenalty = 0;
      const shock = SHOCK_EVENTS.find((s) => s.round === this.round);
      if (shock) {
        const target = this.getRegion(shock.targetId);
        if (target) {
          disasterRegionId = target.id;
          disasterName = shock.name;
          const educatedNeighbors = neighbors.filter((n) => n.education >= 2).length;
          const hasAutoRecovery = target.education >= 2 || educatedNeighbors >= 3;
          if (hasAutoRecovery) {
            disasterPrevented = true;
            target.shieldedThisRound = true;
            this.disastersRecovered += 1;
            const resilienceBonus = Math.round(28 * this.globalMultiplier);
            events.push({
              type: "positive",
              headline: `Auto-Recovery Shielded ${target.name}!`,
              detail: `Advanced Education neutralized ${shock.name} (+${resilienceBonus} resilience).`,
              regionId: target.id
            });
            disasterPenalty = -resilienceBonus;
          } else {
            disasterPenalty = 45;
            target.trust = Math.max(10, target.trust - 8);
            events.push({
              type: "warning",
              headline: `${shock.name} Hit ${target.name}!`,
              detail: `Lost -${disasterPenalty} Prosperity. Upgrade Education to Tier 2 for Auto-Recovery.`,
              regionId: target.id
            });
          }
        }
      }
      const netDelta = Math.max(10, coopReturn + hoardGain - siphonLoss - disasterPenalty);
      this.prosperity += netDelta;
      const baselineGain = shock ? 38 : 62;
      this.zeroSumBaseline += baselineGain;
      this.prosperityHistory.push(this.prosperity);
      this.baselineHistory.push(this.zeroSumBaseline);
      const newlyUnlocked = [];
      for (const m of this.milestones) {
        if (!m.unlocked && this.globalMultiplier >= m.reqMultiplier) {
          m.unlocked = true;
          m.unlockedRound = this.round;
          newlyUnlocked.push(m);
          events.push({
            type: "ascend",
            headline: `Ascension Unlocked: ${m.name}!`,
            detail: `Global cooperation reached ${this.globalMultiplier.toFixed(2)}\xD7 (+${m.bonusMultiplier.toFixed(2)}\xD7 permanent boost).`
          });
        }
      }
      if (newlyUnlocked.length > 0) {
        this.recomputeMultiplier();
      }
      if (events.length === 0) {
        events.push({
          type: "positive",
          headline: `Round ${this.round} Compounded: +${netDelta} Prosperity`,
          detail: `Global Multiplier at ${this.globalMultiplier.toFixed(2)}\xD7 \u2022 Reciprocal Trust ${this.getGlobalTrust()}%.`
        });
      }
      const summary = {
        round: this.round,
        coopReturn,
        hoardGain,
        siphonLoss,
        disasterPrevented,
        disasterRegionId,
        disasterName,
        newlyUnlockedMilestones: newlyUnlocked,
        events,
        netDelta
      };
      this.lastSummary = summary;
      for (const r of neighbors) {
        r.investedThisRound = false;
      }
      this.hoardedThisRound = 0;
      if (this.round >= this.maxRounds) {
        this.screen = "gameover";
        this.budget = 0;
      } else {
        this.round += 1;
        this.budget = Math.min(260, Math.round(95 + (this.globalMultiplier - 1) * 32));
      }
      return summary;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        round: this.round,
        maxRounds: this.maxRounds,
        budget: this.budget,
        hoardedThisRound: this.hoardedThisRound,
        prosperity: this.prosperity,
        zeroSumBaseline: this.zeroSumBaseline,
        globalMultiplier: this.globalMultiplier,
        peakMultiplier: this.peakMultiplier,
        globalTrust: this.getGlobalTrust(),
        disastersRecovered: this.disastersRecovered,
        selectedRegionId: this.selectedRegionId,
        regions: this.regions.map((r) => ({ ...r })),
        milestones: this.milestones.map((m) => ({ ...m })),
        prosperityHistory: [...this.prosperityHistory],
        baselineHistory: [...this.baselineHistory],
        lastSummary: this.lastSummary
      };
    }
  };

  // src/GlobeScene.ts
  var GlobeScene = class extends import_phaser.default.Scene {
    backdrop;
    globeSprite;
    orbitGraphics;
    arcGraphics;
    fxGraphics;
    starGraphics;
    regionVisuals = /* @__PURE__ */ new Map();
    monuments = [];
    packets = [];
    particles = [];
    stars = [];
    globeCenterX = 640;
    globeCenterY = 360;
    globeRadius = 185;
    elapsed = 0;
    snapshot = null;
    onSelectRegionCallback;
    onReadyCallback;
    boundResizeHandler;
    constructor() {
      super({ key: "GlobeScene" });
    }
    bindCallbacks(onSelectRegion, onReady) {
      this.onSelectRegionCallback = onSelectRegion;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("space_backdrop", "assets/backgrounds/space_backdrop.png");
      this.load.image("globe_core", "assets/sprites/globe_core.png");
      this.load.spritesheet("region_nodes", "assets/sprites/region_nodes_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("ascension_milestones", "assets/sprites/ascension_milestones_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("pillar_icons", "assets/sprites/pillar_icons_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.regionVisuals.clear();
      this.monuments = [];
      this.packets = [];
      this.particles = [];
      this.elapsed = 0;
      this.backdrop = this.add.image(0, 0, "space_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.starGraphics = this.add.graphics().setDepth(1);
      this.stars = [];
      const starColors = [3718648, 16498468, 3462041, 10980346, 16317180];
      for (let i = 0; i < 42; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          color: starColors[i % starColors.length]
        });
      }
      this.orbitGraphics = this.add.graphics().setDepth(2);
      this.globeSprite = this.add.image(0, 0, "globe_core").setOrigin(0.5, 0.5).setDepth(3);
      this.arcGraphics = this.add.graphics().setDepth(4);
      this.fxGraphics = this.add.graphics().setDepth(12);
      const monumentDefs = [
        { id: "telescope", frame: 0, radiusFactor: 1.56, angle: -0.9, speed: 0.22 },
        { id: "lunar_hub", frame: 1, radiusFactor: 1.72, angle: 1.1, speed: -0.17 },
        { id: "interstellar_ark", frame: 2, radiusFactor: 1.88, angle: 2.6, speed: 0.28 }
      ];
      for (const def of monumentDefs) {
        const sprite = this.add.sprite(0, 0, "ascension_milestones", def.frame).setDepth(9).setVisible(false).setScale(0.14);
        this.monuments.push({
          id: def.id,
          sprite,
          orbitRadiusFactor: def.radiusFactor,
          angle: def.angle,
          speed: def.speed,
          unlocked: false
        });
      }
      this.boundResizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
      });
      if (this.snapshot) {
        this.syncState(this.snapshot);
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.onReadyCallback?.();
    }
    syncState(snap) {
      this.snapshot = snap;
      if (!this.backdrop) return;
      if (this.regionVisuals.size === 0) {
        for (const region of snap.regions) {
          this.createRegionVisual(region);
        }
        this.layoutScene(this.scale.width, this.scale.height);
      }
      for (const region of snap.regions) {
        const vis = this.regionVisuals.get(region.id);
        if (!vis) continue;
        const isSelected = region.id === snap.selectedRegionId && snap.screen === "playing";
        vis.selectRing.setVisible(isSelected);
        const tier = getTrustTier(region.trust);
        const haloColor = region.isPlayer ? 16498468 : tier === "disgruntled" ? 16478597 : tier === "wary" ? 16498468 : tier === "cooperative" ? 2282478 : 3462041;
        vis.halo.setStrokeStyle(isSelected ? 4 : 2.5, haloColor, isSelected ? 0.95 : 0.65);
        if (region.isPlayer) {
          vis.trustText.setText(`HOME \u2022 ${snap.globalMultiplier.toFixed(2)}\xD7`);
          vis.trustText.setColor("#fbbf24");
        } else {
          vis.trustText.setText(`${region.trust}% Trust`);
          vis.trustText.setColor(
            tier === "disgruntled" ? "#fda4af" : tier === "wary" ? "#fde68a" : tier === "cooperative" ? "#67e8f9" : "#6ee7b7"
          );
        }
        vis.pipsGraphics.clear();
        if (!region.isPlayer) {
          const startX = -25;
          const y = vis.labelBg.y + 19;
          const groups = [
            { count: region.water, color: 2282478 },
            { count: region.medicine, color: 3462041 },
            { count: region.education, color: 16498468 }
          ];
          groups.forEach((g, gi) => {
            const gx = startX + gi * 20;
            for (let i = 0; i < 3; i++) {
              vis.pipsGraphics.fillStyle(i < g.count ? g.color : 3359061, i < g.count ? 1 : 0.65);
              vis.pipsGraphics.fillCircle(gx + i * 5, y, 2.2);
            }
          });
        }
      }
      for (const m of this.monuments) {
        const mData = snap.milestones.find((ms) => ms.id === m.id);
        const unlocked = Boolean(mData?.unlocked);
        if (unlocked && !m.unlocked) {
          m.unlocked = true;
          m.sprite.setVisible(true);
          m.sprite.setScale(0.02);
          this.tweens.add({
            targets: m.sprite,
            scale: Math.max(0.11, this.globeRadius / 1350),
            duration: 650,
            ease: "Back.easeOut"
          });
          this.spawnBurst(this.globeCenterX, this.globeCenterY, 16498468, 28, 170);
        } else {
          m.unlocked = unlocked;
          m.sprite.setVisible(unlocked);
        }
      }
      this.rebuildPackets(snap);
    }
    createRegionVisual(region) {
      const container = this.add.container(0, 0).setDepth(6);
      const halo = this.add.circle(0, 0, 42, region.colorInt, 0.14);
      halo.setStrokeStyle(2.5, region.colorInt, 0.7);
      const selectRing = this.add.circle(0, 0, 50, 2282478, 0.08);
      selectRing.setStrokeStyle(3, 2282478, 0.95);
      selectRing.setVisible(false);
      const sprite = this.add.sprite(0, 0, "region_nodes", region.spriteFrame);
      sprite.setScale(0.15);
      if (region.id === "borealis") {
        sprite.setTint(9684477);
      } else if (region.id === "helios") {
        sprite.setTint(14202110);
      }
      const labelBg = this.add.rectangle(0, 38, 92, 30, 462116, 0.84);
      labelBg.setStrokeStyle(1, region.colorInt, 0.55);
      const nameText = this.add.text(0, 31, region.isPlayer ? "SOLARA" : region.name.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      const trustText = this.add.text(0, 43, region.isPlayer ? "HOME" : `${region.trust}% Trust`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "9px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5);
      const pipsGraphics = this.add.graphics();
      container.add([selectRing, halo, sprite, labelBg, nameText, trustText, pipsGraphics]);
      if (!region.isPlayer) {
        sprite.setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", () => {
          this.onSelectRegionCallback?.(region.id);
          this.tweens.add({
            targets: sprite,
            scale: sprite.scale * 1.14,
            duration: 90,
            yoyo: true,
            ease: "Sine.easeOut"
          });
        });
      }
      this.regionVisuals.set(region.id, {
        id: region.id,
        container,
        halo,
        selectRing,
        sprite,
        labelBg,
        nameText,
        trustText,
        pipsGraphics,
        baseX: 0,
        baseY: 0,
        phase: region.angleDeg * Math.PI / 180
      });
    }
    rebuildPackets(snap) {
      this.packets = [];
      const neighbors = snap.regions.filter((r) => !r.isPlayer);
      for (const r of neighbors) {
        const tier = getTrustTier(r.trust);
        const count = tier === "allied" ? 4 : tier === "cooperative" ? 3 : tier === "wary" ? 1 : 1;
        const color = tier === "disgruntled" ? 16478597 : tier === "wary" ? 16498468 : tier === "cooperative" ? 2282478 : 3462041;
        for (let i = 0; i < count; i++) {
          this.packets.push({
            fromId: "solara",
            toId: r.id,
            t: i / count,
            speed: 0.24 + r.trust / 100 * 0.36 + (snap.globalMultiplier - 1) * 0.04,
            color,
            size: tier === "allied" ? 4.2 : 3.2,
            reverse: tier === "disgruntled"
          });
        }
      }
      const coopNeighbors = neighbors.filter((r) => r.trust >= 60);
      for (let i = 0; i < coopNeighbors.length; i++) {
        const a = coopNeighbors[i];
        const b = coopNeighbors[(i + 1) % coopNeighbors.length];
        if (a.id !== b.id) {
          this.packets.push({
            fromId: a.id,
            toId: b.id,
            t: Math.random(),
            speed: 0.28 + (snap.globalMultiplier - 1) * 0.05,
            color: 16498468,
            size: 3.4,
            reverse: false
          });
        }
      }
    }
    triggerInvestFx(regionId, pillar) {
      const vis = this.regionVisuals.get(regionId);
      if (!vis) return;
      const color = pillar === "water" ? 2282478 : pillar === "medicine" ? 3462041 : 16498468;
      this.spawnBurst(vis.container.x, vis.container.y, color, 18, 120);
      this.tweens.add({
        targets: vis.halo,
        scale: 1.35,
        alpha: 1,
        duration: 220,
        yoyo: true,
        ease: "Cubic.easeOut"
      });
    }
    triggerHoardFx() {
      const vis = this.regionVisuals.get("solara");
      if (!vis) return;
      this.spawnBurst(vis.container.x, vis.container.y, 16478597, 14, 95);
    }
    triggerRoundCommitFx(summary) {
      this.spawnBurst(this.globeCenterX, this.globeCenterY, 2282478, 20, 145);
      if (summary.siphonLoss > 0 && this.snapshot) {
        for (const r of this.snapshot.regions) {
          if (r.siphonedThisRound) {
            const vis = this.regionVisuals.get(r.id);
            if (vis) this.spawnBurst(vis.container.x, vis.container.y, 16478597, 22, 130);
          }
        }
      }
      if (summary.disasterPrevented && summary.disasterRegionId) {
        const vis = this.regionVisuals.get(summary.disasterRegionId);
        if (vis) this.spawnBurst(vis.container.x, vis.container.y, 3462041, 26, 150);
      }
      if (summary.newlyUnlockedMilestones.length > 0) {
        this.spawnBurst(this.globeCenterX, this.globeCenterY, 16498468, 36, 210);
      }
    }
    spawnBurst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const spd = speed * (0.45 + Math.random() * 0.7);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          size: 3 + Math.random() * 4.5,
          color,
          shape: i % 2 === 0 ? "circle" : "diamond"
        });
      }
    }
    layoutScene(width, height) {
      if (!this.backdrop || !this.globeSprite) return;
      const bgScale = Math.max(width / 2048, height / 1024) * 1.04;
      this.backdrop.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const isPortrait = height > width * 1.05;
      const isShortMobile = height <= 460;
      if (isPortrait) {
        this.globeCenterX = width * 0.5;
        this.globeCenterY = height * 0.34;
        this.globeRadius = Math.min(width * 0.34, height * 0.21);
      } else if (isShortMobile) {
        this.globeCenterX = width * 0.48;
        this.globeCenterY = height * 0.54;
        this.globeRadius = Math.min(width * 0.16, height * 0.33);
      } else {
        const leftMargin = Math.min(280, width * 0.28);
        const rightMargin = Math.min(312, width * 0.32);
        const freeWidth = Math.max(240, width - leftMargin - rightMargin);
        this.globeCenterX = leftMargin + freeWidth * 0.5;
        this.globeCenterY = height * 0.52;
        this.globeRadius = Math.min(freeWidth * 0.36, height * 0.31, 215);
      }
      const globeScale = this.globeRadius * 1.56 / 512;
      this.globeSprite.setPosition(this.globeCenterX, this.globeCenterY).setScale(globeScale);
      const nodeScale = Math.max(0.085, Math.min(0.155, this.globeRadius / 1280));
      const ringRadius = this.globeRadius * 1.04;
      if (this.snapshot) {
        for (const region of this.snapshot.regions) {
          const vis = this.regionVisuals.get(region.id);
          if (!vis) continue;
          const rad = region.angleDeg * Math.PI / 180;
          vis.baseX = this.globeCenterX + Math.cos(rad) * ringRadius;
          vis.baseY = this.globeCenterY + Math.sin(rad) * ringRadius;
          vis.container.setPosition(vis.baseX, vis.baseY);
          vis.sprite.setScale(nodeScale);
          const haloR = Math.max(24, this.globeRadius * 0.22);
          vis.halo.setRadius(haloR);
          vis.selectRing.setRadius(haloR + 7);
          const labelY = haloR + 12;
          vis.labelBg.setPosition(0, labelY);
          vis.nameText.setPosition(0, labelY - 6);
          vis.trustText.setPosition(0, labelY + 6);
        }
      }
      const monumentScale = Math.max(0.095, Math.min(0.15, this.globeRadius / 1300));
      for (const m of this.monuments) {
        m.sprite.setScale(monumentScale);
      }
    }
    stepSimulationVisuals(dtSeconds) {
      this.elapsed += dtSeconds;
      if (this.globeSprite) {
        this.globeSprite.rotation += dtSeconds * 0.045;
      }
      this.starGraphics.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const st of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.8 + st.phase));
        this.starGraphics.fillStyle(st.color, alpha);
        this.starGraphics.fillCircle(st.x * w, st.y * h, st.r);
      }
      this.orbitGraphics.clear();
      this.orbitGraphics.lineStyle(1.5, 3718648, 0.22);
      this.orbitGraphics.strokeCircle(this.globeCenterX, this.globeCenterY, this.globeRadius * 1.04);
      this.orbitGraphics.lineStyle(1, 10980346, 0.16);
      this.orbitGraphics.strokeCircle(this.globeCenterX, this.globeCenterY, this.globeRadius * 1.38);
      for (const vis of this.regionVisuals.values()) {
        const bobY = Math.sin(this.elapsed * 1.8 + vis.phase) * 3.5;
        vis.container.setPosition(vis.baseX, vis.baseY + bobY);
        if (vis.selectRing.visible) {
          const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.06;
          vis.selectRing.setScale(pulse);
        }
      }
      this.arcGraphics.clear();
      if (this.snapshot) {
        const solara = this.regionVisuals.get("solara");
        if (solara) {
          for (const region of this.snapshot.regions) {
            if (region.isPlayer) continue;
            const target = this.regionVisuals.get(region.id);
            if (!target) continue;
            const tier = getTrustTier(region.trust);
            const arcColor = tier === "disgruntled" ? 16478597 : tier === "wary" ? 16498468 : tier === "cooperative" ? 2282478 : 3462041;
            const arcAlpha = tier === "allied" ? 0.65 : tier === "cooperative" ? 0.48 : 0.26;
            const arcWidth = tier === "allied" ? 3 : tier === "cooperative" ? 2.2 : 1.5;
            this.drawQuadArc(
              solara.container.x,
              solara.container.y,
              this.globeCenterX,
              this.globeCenterY,
              target.container.x,
              target.container.y,
              arcColor,
              arcAlpha,
              arcWidth
            );
          }
        }
        for (const p of this.packets) {
          p.t = (p.t + dtSeconds * p.speed) % 1;
          const fromVis = this.regionVisuals.get(p.fromId);
          const toVis = this.regionVisuals.get(p.toId);
          if (!fromVis || !toVis) continue;
          const t = p.reverse ? 1 - p.t : p.t;
          const pos = this.sampleQuadArc(
            fromVis.container.x,
            fromVis.container.y,
            this.globeCenterX,
            this.globeCenterY,
            toVis.container.x,
            toVis.container.y,
            t
          );
          this.arcGraphics.fillStyle(p.color, 0.32);
          this.arcGraphics.fillCircle(pos.x, pos.y, p.size * 2.1);
          this.arcGraphics.fillStyle(16777215, 0.95);
          this.arcGraphics.fillCircle(pos.x, pos.y, p.size * 0.85);
        }
      }
      for (const m of this.monuments) {
        if (!m.unlocked) continue;
        m.angle += dtSeconds * m.speed;
        const r = this.globeRadius * m.orbitRadiusFactor;
        const mx = this.globeCenterX + Math.cos(m.angle) * r;
        const my = this.globeCenterY + Math.sin(m.angle) * r * 0.72;
        m.sprite.setPosition(mx, my);
        m.sprite.rotation = Math.sin(this.elapsed * 1.5 + m.angle) * 0.12;
      }
      this.fxGraphics.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dtSeconds;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dtSeconds;
        pt.y += pt.vy * dtSeconds;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        const alpha = 1 - pt.life / pt.maxLife;
        const sz = pt.size * (0.5 + 0.5 * alpha);
        this.fxGraphics.fillStyle(pt.color, alpha);
        if (pt.shape === "circle") {
          this.fxGraphics.fillCircle(pt.x, pt.y, sz);
        } else {
          this.fxGraphics.beginPath();
          this.fxGraphics.moveTo(pt.x, pt.y - sz);
          this.fxGraphics.lineTo(pt.x + sz, pt.y);
          this.fxGraphics.lineTo(pt.x, pt.y + sz);
          this.fxGraphics.lineTo(pt.x - sz, pt.y);
          this.fxGraphics.closePath();
          this.fxGraphics.fillPath();
        }
      }
    }
    sampleQuadArc(x0, y0, cx, cy, x1, y1, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
        y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1
      };
    }
    drawQuadArc(x0, y0, cx, cy, x1, y1, color, alpha, width) {
      this.arcGraphics.lineStyle(width, color, alpha);
      this.arcGraphics.beginPath();
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const p = this.sampleQuadArc(x0, y0, cx, cy, x1, y1, i / steps);
        if (i === 0) {
          this.arcGraphics.moveTo(p.x, p.y);
        } else {
          this.arcGraphics.lineTo(p.x, p.y);
        }
      }
      this.arcGraphics.strokePath();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulationVisuals(dt);
    }
  };

  // src/hud.ts
  var HudController = class {
    callbacks;
    hudRoot;
    titleOverlay;
    helpModal;
    gameoverModal;
    toastStack;
    hudRound;
    hudMultiplier;
    hudProsperity;
    hudTrust;
    hudBudget;
    regionTabs;
    selRegionName;
    selRegionTrust;
    selRegionSpec;
    btnWater;
    btnMedicine;
    btnEducation;
    btnHoard;
    btnCommit;
    btnMute;
    btnHelp;
    btnStart;
    btnCloseHelp;
    btnPlayAgain;
    pipsWater;
    pipsMedicine;
    pipsEducation;
    ascensionList;
    chartCanvas;
    chartCtx;
    currentSelectedId = "aquaria";
    showedFirstRoundTip = false;
    toastTimeout = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.hudRoot = document.getElementById("hud-root");
      this.titleOverlay = document.getElementById("title-overlay");
      this.helpModal = document.getElementById("help-modal");
      this.gameoverModal = document.getElementById("gameover-modal");
      this.toastStack = document.getElementById("center-toast-stack");
      this.hudRound = document.getElementById("hud-round");
      this.hudMultiplier = document.getElementById("hud-multiplier");
      this.hudProsperity = document.getElementById("hud-prosperity");
      this.hudTrust = document.getElementById("hud-trust");
      this.hudBudget = document.getElementById("hud-budget");
      this.regionTabs = document.getElementById("region-tabs");
      this.selRegionName = document.getElementById("sel-region-name");
      this.selRegionTrust = document.getElementById("sel-region-trust");
      this.selRegionSpec = document.getElementById("sel-region-spec");
      this.btnWater = document.getElementById("btn-water");
      this.btnMedicine = document.getElementById("btn-medicine");
      this.btnEducation = document.getElementById("btn-education");
      this.btnHoard = document.getElementById("btn-hoard");
      this.btnCommit = document.getElementById("commit-btn");
      this.btnMute = document.getElementById("btn-mute");
      this.btnHelp = document.getElementById("btn-help");
      this.btnStart = document.getElementById("btn-start");
      this.btnCloseHelp = document.getElementById("btn-close-help");
      this.btnPlayAgain = document.getElementById("btn-play-again");
      this.pipsWater = document.getElementById("pips-water");
      this.pipsMedicine = document.getElementById("pips-medicine");
      this.pipsEducation = document.getElementById("pips-education");
      this.ascensionList = document.getElementById("ascension-list");
      this.chartCanvas = document.getElementById("prosperity-chart");
      this.chartCtx = this.chartCanvas.getContext("2d");
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", () => {
        this.callbacks.onStart();
      });
      this.btnWater.addEventListener("click", () => {
        this.callbacks.onInvest(this.currentSelectedId, "water");
      });
      this.btnMedicine.addEventListener("click", () => {
        this.callbacks.onInvest(this.currentSelectedId, "medicine");
      });
      this.btnEducation.addEventListener("click", () => {
        this.callbacks.onInvest(this.currentSelectedId, "education");
      });
      this.btnHoard.addEventListener("click", () => {
        this.callbacks.onHoard();
      });
      this.btnCommit.addEventListener("click", () => {
        this.callbacks.onCommitRound();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedIcon(muted);
      });
      this.btnHelp.addEventListener("click", () => {
        this.helpModal.classList.remove("hidden");
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.helpModal.classList.add("hidden");
      });
      this.helpModal.addEventListener("click", (e) => {
        if (e.target === this.helpModal) {
          this.helpModal.classList.add("hidden");
        }
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.callbacks.onPlayAgain();
      });
    }
    setMutedIcon(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    closeHelpIfOpen() {
      this.helpModal.classList.add("hidden");
    }
    render(snap) {
      this.currentSelectedId = snap.selectedRegionId;
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.hudRoot.classList.toggle("hidden", snap.screen === "title");
      this.gameoverModal.classList.toggle("hidden", snap.screen !== "gameover");
      if (snap.screen === "playing" && snap.round === 1 && !this.showedFirstRoundTip) {
        this.showedFirstRoundTip = true;
        this.showToast(
          "info",
          "Round 1 Tip: Invest in a neighbor\u2019s Water, Medicine, or Education\u2014or Hoard locally\u2014then click Commit Round!"
        );
      }
      if (snap.screen === "title") {
        this.showedFirstRoundTip = false;
        this.toastStack.innerHTML = "";
        return;
      }
      this.hudRound.textContent = `${snap.round} / ${snap.maxRounds}`;
      this.hudMultiplier.textContent = `${snap.globalMultiplier.toFixed(2)}\xD7`;
      this.hudProsperity.textContent = `${snap.prosperity.toLocaleString()}`;
      this.hudTrust.textContent = `${snap.globalTrust}%`;
      this.hudBudget.textContent = `${snap.budget} CR`;
      const neighbors = snap.regions.filter((r) => !r.isPlayer);
      this.regionTabs.innerHTML = "";
      for (const r of neighbors) {
        const btn = document.createElement("button");
        const isDisgruntled = r.trust < 35;
        btn.className = `region-tab${r.id === snap.selectedRegionId ? " active" : ""}${isDisgruntled ? " disgruntled" : ""}`;
        btn.textContent = r.name.slice(0, 4);
        btn.title = `${r.name} (${r.trust}% Trust)`;
        btn.addEventListener("click", () => this.callbacks.onSelectRegion(r.id));
        this.regionTabs.appendChild(btn);
      }
      const sel = neighbors.find((r) => r.id === snap.selectedRegionId) || neighbors[0];
      if (sel) {
        this.selRegionName.textContent = sel.name;
        this.selRegionName.style.color = sel.colorHex;
        const tier = getTrustTier(sel.trust);
        this.selRegionTrust.textContent = `${sel.trust}% ${getTrustLabel(sel.trust)}`;
        this.selRegionTrust.className = `trust-badge trust-${tier}`;
        this.selRegionSpec.textContent = sel.specialty;
        this.renderPips(this.pipsWater, sel.water, "water");
        this.renderPips(this.pipsMedicine, sel.medicine, "medicine");
        this.renderPips(this.pipsEducation, sel.education, "education");
        this.btnWater.disabled = snap.budget < PILLAR_COSTS.water || sel.water >= 3;
        this.btnMedicine.disabled = snap.budget < PILLAR_COSTS.medicine || sel.medicine >= 3;
        this.btnEducation.disabled = snap.budget < PILLAR_COSTS.education || sel.education >= 3;
        this.btnHoard.disabled = snap.budget < HOARD_CHUNK;
      }
      this.btnCommit.textContent = snap.round >= snap.maxRounds ? "Commit Final Round \u25B6" : `Commit Round ${snap.round} \u25B6`;
      this.ascensionList.innerHTML = "";
      for (const m of snap.milestones) {
        const chip = document.createElement("div");
        chip.className = `milestone-chip${m.unlocked ? " unlocked" : ""}`;
        chip.innerHTML = `<span class="m-name">${m.shortName}</span><span class="m-req">${m.unlocked ? "ONLINE" : `${m.reqMultiplier.toFixed(1)}\xD7`}</span>`;
        this.ascensionList.appendChild(chip);
      }
      this.drawProsperityChart(snap.prosperityHistory, snap.baselineHistory);
      if (snap.screen === "gameover") {
        this.renderGameOver(snap);
      }
    }
    renderPips(container, filled, pillar) {
      container.innerHTML = "";
      for (let i = 0; i < 3; i++) {
        const pip = document.createElement("span");
        pip.className = `tier-pip${i < filled ? ` filled-${pillar}` : ""}`;
        container.appendChild(pip);
      }
    }
    showRoundSummary(summary) {
      const primary = summary.events[0];
      if (!primary) return;
      const extra = summary.events.length > 1 ? ` \u2022 ${summary.events[1].headline}` : "";
      this.showToast(primary.type, `${primary.headline} \u2014 ${primary.detail}${extra}`);
    }
    showToast(type, message) {
      this.toastStack.innerHTML = "";
      const el = document.createElement("div");
      const cls = type === "positive" ? " event-positive" : type === "warning" ? " event-warning" : type === "ascend" ? " event-ascend" : "";
      el.className = `toast-banner${cls}`;
      el.innerHTML = `<span>${message}</span><button class="toast-close" aria-label="Dismiss">OK</button>`;
      const closeBtn = el.querySelector(".toast-close");
      closeBtn.addEventListener("click", () => {
        el.remove();
      });
      this.toastStack.appendChild(el);
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        if (el.parentNode) el.remove();
      }, 6500);
    }
    drawProsperityChart(coop, baseline) {
      const canvas = this.chartCanvas;
      const ctx = this.chartCtx;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const padL = 10;
      const padR = 14;
      const padT = 14;
      const padB = 16;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const maxVal = Math.max(220, ...coop, ...baseline) * 1.1;
      const minVal = 80;
      const points = Math.max(2, coop.length);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        const y = padT + plotH * i / 3;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
      }
      const toX = (idx) => coop.length <= 1 ? padL : padL + idx / (points - 1) * plotW;
      const toY = (val) => padT + plotH - (val - minVal) / (maxVal - minVal) * plotH;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2;
      ctx.beginPath();
      baseline.forEach((v, i) => {
        const x = toX(i);
        const y = toY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
      const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
      grad.addColorStop(0, "rgba(34, 211, 238, 0.36)");
      grad.addColorStop(1, "rgba(34, 211, 238, 0.02)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      coop.forEach((v, i) => {
        const x = toX(i);
        const y = toY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(toX(coop.length - 1), h - padB);
      ctx.lineTo(toX(0), h - padB);
      ctx.closePath();
      ctx.fill();
      const strokeGrad = ctx.createLinearGradient(padL, 0, w - padR, 0);
      strokeGrad.addColorStop(0, "#22d3ee");
      strokeGrad.addColorStop(0.6, "#34d399");
      strokeGrad.addColorStop(1, "#fbbf24");
      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      coop.forEach((v, i) => {
        const x = toX(i);
        const y = toY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      const lastX = toX(coop.length - 1);
      const lastY = toY(coop[coop.length - 1]);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.fillText(`R${coop.length - 1}`, w - 26, h - 4);
      ctx.fillStyle = "#22d3ee";
      ctx.fillText(`${coop[coop.length - 1]}`, padL + 2, 11);
    }
    renderGameOver(snap) {
      const unlockedCount = snap.milestones.filter((m) => m.unlocked).length;
      const ratio = (snap.prosperity / Math.max(1, snap.zeroSumBaseline)).toFixed(2);
      const titleEl = document.getElementById("go-title");
      const subEl = document.getElementById("go-subtitle");
      if (unlockedCount === 3) {
        titleEl.textContent = "Planetary Ascension Achieved!";
        subEl.textContent = `Egoistic altruism triumphed! Your cooperative world generated ${ratio}\xD7 more prosperity than zero-sum hoarding.`;
      } else if (snap.prosperity > snap.zeroSumBaseline * 1.35) {
        titleEl.textContent = "Non-Zero-Sum Breakthrough!";
        subEl.textContent = `Reciprocal trust outperformed hoarding by ${ratio}\xD7. Invest even earlier in Education & Water to unlock all 3 Interstellar Milestones!`;
      } else {
        titleEl.textContent = "Zero-Sum Stagnation";
        subEl.textContent = `Hoarding kept your multiplier flat (${ratio}\xD7 vs baseline). Try investing in neighbors' Clean Water, Medicine, and Education to watch global innovation explode!`;
      }
      document.getElementById("go-prosperity").textContent = snap.prosperity.toLocaleString();
      document.getElementById("go-baseline").textContent = snap.zeroSumBaseline.toLocaleString();
      document.getElementById("go-multiplier").textContent = `${snap.peakMultiplier.toFixed(2)}\xD7`;
      document.getElementById("go-trust").textContent = `${snap.globalTrust}% / ${snap.disastersRecovered} Shocks`;
      const ascSummary = document.getElementById("go-ascension-summary");
      const names = snap.milestones.filter((m) => m.unlocked).map((m) => m.name);
      ascSummary.textContent = names.length > 0 ? `Interstellar Goals Unlocked (${names.length}/3): ${names.join(" \u2022 ")}` : "Interstellar Goals Unlocked: 0/3 \u2014 Build reciprocal trust to launch orbital projects!";
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const sim = new TrustSimulation();
    const audio = new GameAudio();
    const scene = new GlobeScene();
    void audio.preload();
    let phaserGame = null;
    let hud;
    const syncAll = () => {
      const snap = sim.getSnapshot();
      hud.render(snap);
      scene.syncState(snap);
      syncWindowHandle();
    };
    const handleStart = () => {
      if (sim.screen === "playing") return;
      audio.unlockAndStartBgm();
      audio.play("trustUp");
      sim.reset("playing");
      syncAll();
    };
    const handleSelectRegion = (regionId) => {
      audio.unlockAndStartBgm();
      audio.play("click");
      sim.selectRegion(regionId);
      syncAll();
    };
    const handleInvest = (regionId, pillar) => {
      audio.unlockAndStartBgm();
      const ok = sim.invest(regionId, pillar);
      if (ok) {
        const rate = pillar === "water" ? 1 : pillar === "medicine" ? 1.12 : 1.25;
        audio.play("invest", rate);
        scene.triggerInvestFx(regionId, pillar);
        syncAll();
      }
      return ok;
    };
    const handleHoard = () => {
      audio.unlockAndStartBgm();
      const ok = sim.hoard();
      if (ok) {
        audio.play("hoard");
        scene.triggerHoardFx();
        syncAll();
      }
      return ok;
    };
    const handleCommitRound = () => {
      audio.unlockAndStartBgm();
      const summary = sim.commitRound();
      if (!summary) return null;
      if (summary.newlyUnlockedMilestones.length > 0) {
        audio.play("ascend");
      } else if (summary.disasterPrevented) {
        audio.play("shield");
      } else if (summary.siphonLoss > 0) {
        audio.play("siphon");
      } else {
        audio.play("commit");
      }
      syncAll();
      scene.triggerRoundCommitFx(summary);
      hud.showRoundSummary(summary);
      return summary;
    };
    hud = new HudController({
      onStart: handleStart,
      onSelectRegion: handleSelectRegion,
      onInvest: handleInvest,
      onHoard: handleHoard,
      onCommitRound: handleCommitRound,
      onToggleMute: () => audio.toggleMute(),
      onPlayAgain: () => {
        audio.unlockAndStartBgm();
        audio.play("trustUp");
        sim.reset("playing");
        syncAll();
      }
    });
    hud.setMutedIcon(audio.isMuted());
    scene.bindCallbacks(
      (regionId) => handleSelectRegion(regionId),
      () => {
        syncAll();
      }
    );
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hud.closeHelpIfOpen();
        return;
      }
      if (sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        handleStart();
        return;
      }
      if (sim.screen !== "playing") return;
      const neighborIds = ["aquaria", "verdantia", "aurelia", "borealis", "helios"];
      const num = Number(e.key);
      if (num >= 1 && num <= 5) {
        handleSelectRegion(neighborIds[num - 1]);
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "w") handleInvest(sim.selectedRegionId, "water");
      else if (k === "m") handleInvest(sim.selectedRegionId, "medicine");
      else if (k === "e") handleInvest(sim.selectedRegionId, "education");
      else if (k === "h") handleHoard();
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCommitRound();
      }
    });
    const handle = {
      state: {
        screen: sim.screen,
        score: sim.prosperity,
        lives: 3,
        round: sim.round,
        globalMultiplier: sim.globalMultiplier,
        globalTrust: sim.getGlobalTrust(),
        budget: sim.budget,
        ascensionCount: 0,
        player: { x: 0, y: 0, prosperity: sim.prosperity }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulationVisuals(dt);
        }
        syncWindowHandle();
      },
      pause() {
        if (phaserGame?.scene.isActive("GlobeScene")) {
          phaserGame.scene.pause("GlobeScene");
        }
      },
      resume() {
        if (phaserGame?.scene.isPaused("GlobeScene")) {
          phaserGame.scene.resume("GlobeScene");
        }
      },
      startNewGame() {
        handleStart();
      },
      invest(regionId, pillar) {
        return handleInvest(regionId, pillar);
      },
      hoard() {
        return handleHoard();
      },
      commitRound() {
        return handleCommitRound();
      }
    };
    function syncWindowHandle() {
      handle.state.screen = sim.screen;
      handle.state.score = sim.prosperity;
      handle.state.round = sim.round;
      handle.state.globalMultiplier = sim.globalMultiplier;
      handle.state.globalTrust = sim.getGlobalTrust();
      handle.state.budget = sim.budget;
      handle.state.ascensionCount = sim.milestones.filter((m) => m.unlocked).length;
      handle.state.player = { x: 0, y: 0, prosperity: sim.prosperity };
    }
    window.game = handle;
    phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#070d24",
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
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame?.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTRGT1ZuMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL0dsb2JlU2NlbmUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL2h1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdsb2JlU2NlbmUgfSBmcm9tICcuL0dsb2JlU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IFRydXN0U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIFBpbGxhclR5cGUsIFJvdW5kU3VtbWFyeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IFRydXN0U2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgR2xvYmVTY2VuZSgpO1xuXG4gIC8vIFByZWxvYWQgYXVkaW8gYnVmZmVycyBpbiBiYWNrZ3JvdW5kIChwbGF5YmFjayB1bmxvY2tzIG9uIGZpcnN0IGdlc3R1cmUpXG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZSB8IG51bGwgPSBudWxsO1xuICBsZXQgaHVkOiBIdWRDb250cm9sbGVyO1xuXG4gIGNvbnN0IHN5bmNBbGwgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGh1ZC5yZW5kZXIoc25hcCk7XG4gICAgc2NlbmUuc3luY1N0YXRlKHNuYXApO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfTtcblxuICBjb25zdCBoYW5kbGVTdGFydCA9ICgpID0+IHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5KCd0cnVzdFVwJyk7XG4gICAgc2ltLnJlc2V0KCdwbGF5aW5nJyk7XG4gICAgc3luY0FsbCgpO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZVNlbGVjdFJlZ2lvbiA9IChyZWdpb25JZDogc3RyaW5nKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHNpbS5zZWxlY3RSZWdpb24ocmVnaW9uSWQpO1xuICAgIHN5bmNBbGwoKTtcbiAgfTtcblxuICBjb25zdCBoYW5kbGVJbnZlc3QgPSAocmVnaW9uSWQ6IHN0cmluZywgcGlsbGFyOiBQaWxsYXJUeXBlKTogYm9vbGVhbiA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBvayA9IHNpbS5pbnZlc3QocmVnaW9uSWQsIHBpbGxhcik7XG4gICAgaWYgKG9rKSB7XG4gICAgICBjb25zdCByYXRlID0gcGlsbGFyID09PSAnd2F0ZXInID8gMS4wIDogcGlsbGFyID09PSAnbWVkaWNpbmUnID8gMS4xMiA6IDEuMjU7XG4gICAgICBhdWRpby5wbGF5KCdpbnZlc3QnLCByYXRlKTtcbiAgICAgIHNjZW5lLnRyaWdnZXJJbnZlc3RGeChyZWdpb25JZCwgcGlsbGFyKTtcbiAgICAgIHN5bmNBbGwoKTtcbiAgICB9XG4gICAgcmV0dXJuIG9rO1xuICB9O1xuXG4gIGNvbnN0IGhhbmRsZUhvYXJkID0gKCk6IGJvb2xlYW4gPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3Qgb2sgPSBzaW0uaG9hcmQoKTtcbiAgICBpZiAob2spIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2hvYXJkJyk7XG4gICAgICBzY2VuZS50cmlnZ2VySG9hcmRGeCgpO1xuICAgICAgc3luY0FsbCgpO1xuICAgIH1cbiAgICByZXR1cm4gb2s7XG4gIH07XG5cbiAgY29uc3QgaGFuZGxlQ29tbWl0Um91bmQgPSAoKTogUm91bmRTdW1tYXJ5IHwgbnVsbCA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBzdW1tYXJ5ID0gc2ltLmNvbW1pdFJvdW5kKCk7XG4gICAgaWYgKCFzdW1tYXJ5KSByZXR1cm4gbnVsbDtcblxuICAgIGlmIChzdW1tYXJ5Lm5ld2x5VW5sb2NrZWRNaWxlc3RvbmVzLmxlbmd0aCA+IDApIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2FzY2VuZCcpO1xuICAgIH0gZWxzZSBpZiAoc3VtbWFyeS5kaXNhc3RlclByZXZlbnRlZCkge1xuICAgICAgYXVkaW8ucGxheSgnc2hpZWxkJyk7XG4gICAgfSBlbHNlIGlmIChzdW1tYXJ5LnNpcGhvbkxvc3MgPiAwKSB7XG4gICAgICBhdWRpby5wbGF5KCdzaXBob24nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheSgnY29tbWl0Jyk7XG4gICAgfVxuXG4gICAgc3luY0FsbCgpO1xuICAgIHNjZW5lLnRyaWdnZXJSb3VuZENvbW1pdEZ4KHN1bW1hcnkpO1xuICAgIGh1ZC5zaG93Um91bmRTdW1tYXJ5KHN1bW1hcnkpO1xuICAgIHJldHVybiBzdW1tYXJ5O1xuICB9O1xuXG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiBoYW5kbGVTdGFydCxcbiAgICBvblNlbGVjdFJlZ2lvbjogaGFuZGxlU2VsZWN0UmVnaW9uLFxuICAgIG9uSW52ZXN0OiBoYW5kbGVJbnZlc3QsXG4gICAgb25Ib2FyZDogaGFuZGxlSG9hcmQsXG4gICAgb25Db21taXRSb3VuZDogaGFuZGxlQ29tbWl0Um91bmQsXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBhdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25QbGF5QWdhaW46ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5KCd0cnVzdFVwJyk7XG4gICAgICBzaW0ucmVzZXQoJ3BsYXlpbmcnKTtcbiAgICAgIHN5bmNBbGwoKTtcbiAgICB9LFxuICB9KTtcblxuICBodWQuc2V0TXV0ZWRJY29uKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgc2NlbmUuYmluZENhbGxiYWNrcyhcbiAgICAocmVnaW9uSWQpID0+IGhhbmRsZVNlbGVjdFJlZ2lvbihyZWdpb25JZCksXG4gICAgKCkgPT4ge1xuICAgICAgc3luY0FsbCgpO1xuICAgIH1cbiAgKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIHNuYXBweSBkZXNrdG9wIHBsYXlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIGh1ZC5jbG9zZUhlbHBJZk9wZW4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBoYW5kbGVTdGFydCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBuZWlnaGJvcklkcyA9IFsnYXF1YXJpYScsICd2ZXJkYW50aWEnLCAnYXVyZWxpYScsICdib3JlYWxpcycsICdoZWxpb3MnXTtcbiAgICBjb25zdCBudW0gPSBOdW1iZXIoZS5rZXkpO1xuICAgIGlmIChudW0gPj0gMSAmJiBudW0gPD0gNSkge1xuICAgICAgaGFuZGxlU2VsZWN0UmVnaW9uKG5laWdoYm9ySWRzW251bSAtIDFdKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBrID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoayA9PT0gJ3cnKSBoYW5kbGVJbnZlc3Qoc2ltLnNlbGVjdGVkUmVnaW9uSWQsICd3YXRlcicpO1xuICAgIGVsc2UgaWYgKGsgPT09ICdtJykgaGFuZGxlSW52ZXN0KHNpbS5zZWxlY3RlZFJlZ2lvbklkLCAnbWVkaWNpbmUnKTtcbiAgICBlbHNlIGlmIChrID09PSAnZScpIGhhbmRsZUludmVzdChzaW0uc2VsZWN0ZWRSZWdpb25JZCwgJ2VkdWNhdGlvbicpO1xuICAgIGVsc2UgaWYgKGsgPT09ICdoJykgaGFuZGxlSG9hcmQoKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBoYW5kbGVDb21taXRSb3VuZCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB2ZXJpZmljYXRpb24gJiBwbGF5dGVzdGluZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgIHNjb3JlOiBzaW0ucHJvc3Blcml0eSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcm91bmQ6IHNpbS5yb3VuZCxcbiAgICAgIGdsb2JhbE11bHRpcGxpZXI6IHNpbS5nbG9iYWxNdWx0aXBsaWVyLFxuICAgICAgZ2xvYmFsVHJ1c3Q6IHNpbS5nZXRHbG9iYWxUcnVzdCgpLFxuICAgICAgYnVkZ2V0OiBzaW0uYnVkZ2V0LFxuICAgICAgYXNjZW5zaW9uQ291bnQ6IDAsXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgcHJvc3Blcml0eTogc2ltLnByb3NwZXJpdHkgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uVmlzdWFscyhkdCk7XG4gICAgICB9XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGlmIChwaGFzZXJHYW1lPy5zY2VuZS5pc0FjdGl2ZSgnR2xvYmVTY2VuZScpKSB7XG4gICAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ0dsb2JlU2NlbmUnKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChwaGFzZXJHYW1lPy5zY2VuZS5pc1BhdXNlZCgnR2xvYmVTY2VuZScpKSB7XG4gICAgICAgIHBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdHbG9iZVNjZW5lJyk7XG4gICAgICB9XG4gICAgfSxcbiAgICBzdGFydE5ld0dhbWUoKSB7XG4gICAgICBoYW5kbGVTdGFydCgpO1xuICAgIH0sXG4gICAgaW52ZXN0KHJlZ2lvbklkOiBzdHJpbmcsIHBpbGxhcjogUGlsbGFyVHlwZSkge1xuICAgICAgcmV0dXJuIGhhbmRsZUludmVzdChyZWdpb25JZCwgcGlsbGFyKTtcbiAgICB9LFxuICAgIGhvYXJkKCkge1xuICAgICAgcmV0dXJuIGhhbmRsZUhvYXJkKCk7XG4gICAgfSxcbiAgICBjb21taXRSb3VuZCgpIHtcbiAgICAgIHJldHVybiBoYW5kbGVDb21taXRSb3VuZCgpO1xuICAgIH0sXG4gIH07XG5cbiAgZnVuY3Rpb24gc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBoYW5kbGUuc3RhdGUuc2NyZWVuID0gc2ltLnNjcmVlbjtcbiAgICBoYW5kbGUuc3RhdGUuc2NvcmUgPSBzaW0ucHJvc3Blcml0eTtcbiAgICBoYW5kbGUuc3RhdGUucm91bmQgPSBzaW0ucm91bmQ7XG4gICAgaGFuZGxlLnN0YXRlLmdsb2JhbE11bHRpcGxpZXIgPSBzaW0uZ2xvYmFsTXVsdGlwbGllcjtcbiAgICBoYW5kbGUuc3RhdGUuZ2xvYmFsVHJ1c3QgPSBzaW0uZ2V0R2xvYmFsVHJ1c3QoKTtcbiAgICBoYW5kbGUuc3RhdGUuYnVkZ2V0ID0gc2ltLmJ1ZGdldDtcbiAgICBoYW5kbGUuc3RhdGUuYXNjZW5zaW9uQ291bnQgPSBzaW0ubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLmxlbmd0aDtcbiAgICBoYW5kbGUuc3RhdGUucGxheWVyID0geyB4OiAwLCB5OiAwLCBwcm9zcGVyaXR5OiBzaW0ucHJvc3Blcml0eSB9O1xuICB9XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgLy8gSW5pdGlhbGl6ZSBQaGFzZXIgNCBHYW1lXG4gIHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcwZDI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gR3JhY2VmdWwgV2ViR0wgY29udGV4dCBsb3NzIGhhbmRsaW5nXG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWU/LmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RydXN0X211bHRpcGxpZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9wcm9zcGVyaXR5Lm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGludmVzdDogJ2Fzc2V0cy9hdWRpby9zZnhfaW52ZXN0LndhdicsXG4gICAgICBob2FyZDogJ2Fzc2V0cy9hdWRpby9zZnhfaG9hcmQud2F2JyxcbiAgICAgIGNvbW1pdDogJ2Fzc2V0cy9hdWRpby9zZnhfY29tbWl0LndhdicsXG4gICAgICB0cnVzdFVwOiAnYXNzZXRzL2F1ZGlvL3NmeF90cnVzdF91cC53YXYnLFxuICAgICAgc2lwaG9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaXBob24ud2F2JyxcbiAgICAgIHNoaWVsZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicsXG4gICAgICBhc2NlbmQ6ICdhc3NldHMvYXVkaW8vc2Z4X2FzY2VuZC53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShcbiAgICBzZng6ICdjbGljaycgfCAnaW52ZXN0JyB8ICdob2FyZCcgfCAnY29tbWl0JyB8ICd0cnVzdFVwJyB8ICdzaXBob24nIHwgJ3NoaWVsZCcgfCAnYXNjZW5kJyxcbiAgICByYXRlID0gMS4wXG4gICk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChzZngsIHsgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IFBpbGxhclR5cGUsIFJlZ2lvblN0YXRlLCBSb3VuZFN1bW1hcnksIFNpbXVsYXRpb25TbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0VHJ1c3RUaWVyIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuaW50ZXJmYWNlIFJlZ2lvblZpc3VhbCB7XG4gIGlkOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgc2VsZWN0UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRydXN0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHBpcHNHcmFwaGljczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQXJjUGFja2V0IHtcbiAgZnJvbUlkOiBzdHJpbmc7XG4gIHRvSWQ6IHN0cmluZztcbiAgdDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHJldmVyc2U6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNoYXBlOiAnY2lyY2xlJyB8ICdkaWFtb25kJztcbn1cblxuaW50ZXJmYWNlIE9yYml0TW9udW1lbnQge1xuICBpZDogc3RyaW5nO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIG9yYml0UmFkaXVzRmFjdG9yOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHVubG9ja2VkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgR2xvYmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2xvYmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3JiaXRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhcmNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHJlZ2lvblZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgUmVnaW9uVmlzdWFsPigpO1xuICBwcml2YXRlIG1vbnVtZW50czogT3JiaXRNb251bWVudFtdID0gW107XG4gIHByaXZhdGUgcGFja2V0czogQXJjUGFja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHN0YXJzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHBoYXNlOiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfT4gPSBbXTtcblxuICBwcml2YXRlIGdsb2JlQ2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBnbG9iZUNlbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgZ2xvYmVSYWRpdXMgPSAxODU7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgcHJpdmF0ZSBzbmFwc2hvdDogU2ltdWxhdGlvblNuYXBzaG90IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb25TZWxlY3RSZWdpb25DYWxsYmFjaz86IChyZWdpb25JZDogc3RyaW5nKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2xvYmVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZENhbGxiYWNrcyhcbiAgICBvblNlbGVjdFJlZ2lvbjogKHJlZ2lvbklkOiBzdHJpbmcpID0+IHZvaWQsXG4gICAgb25SZWFkeTogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICB0aGlzLm9uU2VsZWN0UmVnaW9uQ2FsbGJhY2sgPSBvblNlbGVjdFJlZ2lvbjtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dsb2JlX2NvcmUnLCAnYXNzZXRzL3Nwcml0ZXMvZ2xvYmVfY29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3JlZ2lvbl9ub2RlcycsICdhc3NldHMvc3ByaXRlcy9yZWdpb25fbm9kZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhc2NlbnNpb25fbWlsZXN0b25lcycsICdhc3NldHMvc3ByaXRlcy9hc2NlbnNpb25fbWlsZXN0b25lc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BpbGxhcl9pY29ucycsICdhc3NldHMvc3ByaXRlcy9waWxsYXJfaWNvbnNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVnaW9uVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMubW9udW1lbnRzID0gW107XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuXG4gICAgLy8gMS4gU3BhY2UgYmFja2Ryb3BcbiAgICB0aGlzLmJhY2tkcm9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFN1YnRsZSBhbmltYXRlZCBnZW9tZXRyaWMgc3RhcmZpZWxkXG4gICAgdGhpcy5zdGFyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBjb25zdCBzdGFyQ29sb3JzID0gWzB4MzhiZGY4LCAweGZiYmYyNCwgMHgzNGQzOTksIDB4YTc4YmZhLCAweGY4ZmFmY107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBjb2xvcjogc3RhckNvbG9yc1tpICUgc3RhckNvbG9ycy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gT3JiaXRhbCB0cmVhdHkgdGFibGUgcmluZ3NcbiAgICB0aGlzLm9yYml0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gNC4gQ2VudHJhbCBnZW9tZXRyaWMgZ2xvYmVcbiAgICB0aGlzLmdsb2JlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dsb2JlX2NvcmUnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gNS4gQ29ubmVjdGlvbiBhcmNzICYgdHJhdmVsaW5nIHBhY2tldHNcbiAgICB0aGlzLmFyY0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDYuIEZsb2F0aW5nIEZYICYgcGFydGljbGUgYnVyc3RzXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyA3LiBDcmVhdGUgT3JiaXRpbmcgQXNjZW5zaW9uIE1vbnVtZW50cyAoaW5pdGlhbGx5IGhpZGRlbilcbiAgICBjb25zdCBtb251bWVudERlZnMgPSBbXG4gICAgICB7IGlkOiAndGVsZXNjb3BlJywgZnJhbWU6IDAsIHJhZGl1c0ZhY3RvcjogMS41NiwgYW5nbGU6IC0wLjksIHNwZWVkOiAwLjIyIH0sXG4gICAgICB7IGlkOiAnbHVuYXJfaHViJywgZnJhbWU6IDEsIHJhZGl1c0ZhY3RvcjogMS43MiwgYW5nbGU6IDEuMSwgc3BlZWQ6IC0wLjE3IH0sXG4gICAgICB7IGlkOiAnaW50ZXJzdGVsbGFyX2FyaycsIGZyYW1lOiAyLCByYWRpdXNGYWN0b3I6IDEuODgsIGFuZ2xlOiAyLjYsIHNwZWVkOiAwLjI4IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBtb251bWVudERlZnMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgJ2FzY2Vuc2lvbl9taWxlc3RvbmVzJywgZGVmLmZyYW1lKVxuICAgICAgICAuc2V0RGVwdGgoOSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAgIC5zZXRTY2FsZSgwLjE0KTtcbiAgICAgIHRoaXMubW9udW1lbnRzLnB1c2goe1xuICAgICAgICBpZDogZGVmLmlkLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIG9yYml0UmFkaXVzRmFjdG9yOiBkZWYucmFkaXVzRmFjdG9yLFxuICAgICAgICBhbmdsZTogZGVmLmFuZ2xlLFxuICAgICAgICBzcGVlZDogZGVmLnNwZWVkLFxuICAgICAgICB1bmxvY2tlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCaW5kIHJlc2l6ZSBsaXN0ZW5lciBjbGVhbmx5IGFuZCB1bnN1YnNjcmliZSBvbiBzaHV0ZG93blxuICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5zbmFwc2hvdCkge1xuICAgICAgdGhpcy5zeW5jU3RhdGUodGhpcy5zbmFwc2hvdCk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTdGF0ZShzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnNuYXBzaG90ID0gc25hcDtcbiAgICBpZiAoIXRoaXMuYmFja2Ryb3ApIHJldHVybjtcblxuICAgIC8vIEJ1aWxkIHJlZ2lvbiB2aXN1YWxzIG9uIGZpcnN0IHN5bmNcbiAgICBpZiAodGhpcy5yZWdpb25WaXN1YWxzLnNpemUgPT09IDApIHtcbiAgICAgIGZvciAoY29uc3QgcmVnaW9uIG9mIHNuYXAucmVnaW9ucykge1xuICAgICAgICB0aGlzLmNyZWF0ZVJlZ2lvblZpc3VhbChyZWdpb24pO1xuICAgICAgfVxuICAgICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVhY2ggcmVnaW9uIHZpc3VhbFxuICAgIGZvciAoY29uc3QgcmVnaW9uIG9mIHNuYXAucmVnaW9ucykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5yZWdpb25WaXN1YWxzLmdldChyZWdpb24uaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gcmVnaW9uLmlkID09PSBzbmFwLnNlbGVjdGVkUmVnaW9uSWQgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIHZpcy5zZWxlY3RSaW5nLnNldFZpc2libGUoaXNTZWxlY3RlZCk7XG5cbiAgICAgIGNvbnN0IHRpZXIgPSBnZXRUcnVzdFRpZXIocmVnaW9uLnRydXN0KTtcbiAgICAgIGNvbnN0IGhhbG9Db2xvciA9IHJlZ2lvbi5pc1BsYXllclxuICAgICAgICA/IDB4ZmJiZjI0XG4gICAgICAgIDogdGllciA9PT0gJ2Rpc2dydW50bGVkJ1xuICAgICAgICAgID8gMHhmYjcxODVcbiAgICAgICAgICA6IHRpZXIgPT09ICd3YXJ5J1xuICAgICAgICAgICAgPyAweGZiYmYyNFxuICAgICAgICAgICAgOiB0aWVyID09PSAnY29vcGVyYXRpdmUnXG4gICAgICAgICAgICAgID8gMHgyMmQzZWVcbiAgICAgICAgICAgICAgOiAweDM0ZDM5OTtcbiAgICAgIHZpcy5oYWxvLnNldFN0cm9rZVN0eWxlKGlzU2VsZWN0ZWQgPyA0IDogMi41LCBoYWxvQ29sb3IsIGlzU2VsZWN0ZWQgPyAwLjk1IDogMC42NSk7XG5cbiAgICAgIGlmIChyZWdpb24uaXNQbGF5ZXIpIHtcbiAgICAgICAgdmlzLnRydXN0VGV4dC5zZXRUZXh0KGBIT01FIFx1MjAyMiAke3NuYXAuZ2xvYmFsTXVsdGlwbGllci50b0ZpeGVkKDIpfVx1MDBEN2ApO1xuICAgICAgICB2aXMudHJ1c3RUZXh0LnNldENvbG9yKCcjZmJiZjI0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMudHJ1c3RUZXh0LnNldFRleHQoYCR7cmVnaW9uLnRydXN0fSUgVHJ1c3RgKTtcbiAgICAgICAgdmlzLnRydXN0VGV4dC5zZXRDb2xvcihcbiAgICAgICAgICB0aWVyID09PSAnZGlzZ3J1bnRsZWQnXG4gICAgICAgICAgICA/ICcjZmRhNGFmJ1xuICAgICAgICAgICAgOiB0aWVyID09PSAnd2FyeSdcbiAgICAgICAgICAgICAgPyAnI2ZkZTY4YSdcbiAgICAgICAgICAgICAgOiB0aWVyID09PSAnY29vcGVyYXRpdmUnXG4gICAgICAgICAgICAgICAgPyAnIzY3ZThmOSdcbiAgICAgICAgICAgICAgICA6ICcjNmVlN2I3J1xuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IHRpbnkgdGllciBwaXBzIChXYXRlciAvIE1lZGljaW5lIC8gRWR1Y2F0aW9uKSBjbGVhbmx5IGJlbG93IHRoZSBsYWJlbCBib3hcbiAgICAgIHZpcy5waXBzR3JhcGhpY3MuY2xlYXIoKTtcbiAgICAgIGlmICghcmVnaW9uLmlzUGxheWVyKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IC0yNTtcbiAgICAgICAgY29uc3QgeSA9IHZpcy5sYWJlbEJnLnkgKyAxOTtcbiAgICAgICAgY29uc3QgZ3JvdXBzOiBBcnJheTx7IGNvdW50OiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfT4gPSBbXG4gICAgICAgICAgeyBjb3VudDogcmVnaW9uLndhdGVyLCBjb2xvcjogMHgyMmQzZWUgfSxcbiAgICAgICAgICB7IGNvdW50OiByZWdpb24ubWVkaWNpbmUsIGNvbG9yOiAweDM0ZDM5OSB9LFxuICAgICAgICAgIHsgY291bnQ6IHJlZ2lvbi5lZHVjYXRpb24sIGNvbG9yOiAweGZiYmYyNCB9LFxuICAgICAgICBdO1xuICAgICAgICBncm91cHMuZm9yRWFjaCgoZywgZ2kpID0+IHtcbiAgICAgICAgICBjb25zdCBneCA9IHN0YXJ0WCArIGdpICogMjA7XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgICAgIHZpcy5waXBzR3JhcGhpY3MuZmlsbFN0eWxlKGkgPCBnLmNvdW50ID8gZy5jb2xvciA6IDB4MzM0MTU1LCBpIDwgZy5jb3VudCA/IDEgOiAwLjY1KTtcbiAgICAgICAgICAgIHZpcy5waXBzR3JhcGhpY3MuZmlsbENpcmNsZShneCArIGkgKiA1LCB5LCAyLjIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIG1vbnVtZW50c1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vbnVtZW50cykge1xuICAgICAgY29uc3QgbURhdGEgPSBzbmFwLm1pbGVzdG9uZXMuZmluZCgobXMpID0+IG1zLmlkID09PSBtLmlkKTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gQm9vbGVhbihtRGF0YT8udW5sb2NrZWQpO1xuICAgICAgaWYgKHVubG9ja2VkICYmICFtLnVubG9ja2VkKSB7XG4gICAgICAgIG0udW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICBtLnNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBtLnNwcml0ZS5zZXRTY2FsZSgwLjAyKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBtLnNwcml0ZSxcbiAgICAgICAgICBzY2FsZTogTWF0aC5tYXgoMC4xMSwgdGhpcy5nbG9iZVJhZGl1cyAvIDEzNTApLFxuICAgICAgICAgIGR1cmF0aW9uOiA2NTAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5nbG9iZUNlbnRlclgsIHRoaXMuZ2xvYmVDZW50ZXJZLCAweGZiYmYyNCwgMjgsIDE3MCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtLnVubG9ja2VkID0gdW5sb2NrZWQ7XG4gICAgICAgIG0uc3ByaXRlLnNldFZpc2libGUodW5sb2NrZWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFBhY2tldHMoc25hcCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVJlZ2lvblZpc3VhbChyZWdpb246IFJlZ2lvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYpO1xuXG4gICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0MiwgcmVnaW9uLmNvbG9ySW50LCAwLjE0KTtcbiAgICBoYWxvLnNldFN0cm9rZVN0eWxlKDIuNSwgcmVnaW9uLmNvbG9ySW50LCAwLjcpO1xuXG4gICAgY29uc3Qgc2VsZWN0UmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA1MCwgMHgyMmQzZWUsIDAuMDgpO1xuICAgIHNlbGVjdFJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgMHgyMmQzZWUsIDAuOTUpO1xuICAgIHNlbGVjdFJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3JlZ2lvbl9ub2RlcycsIHJlZ2lvbi5zcHJpdGVGcmFtZSk7XG4gICAgc3ByaXRlLnNldFNjYWxlKDAuMTUpO1xuXG4gICAgLy8gU3VidGxlIGRpc3RpbmN0IHRpbnQgZm9yIEJvcmVhbGlzICYgSGVsaW9zIHNvIGFsbCA2IG5vZGVzIHJlYWQgdW5pcXVlbHlcbiAgICBpZiAocmVnaW9uLmlkID09PSAnYm9yZWFsaXMnKSB7XG4gICAgICBzcHJpdGUuc2V0VGludCgweDkzYzVmZCk7XG4gICAgfSBlbHNlIGlmIChyZWdpb24uaWQgPT09ICdoZWxpb3MnKSB7XG4gICAgICBzcHJpdGUuc2V0VGludCgweGQ4YjRmZSk7XG4gICAgfVxuXG4gICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAzOCwgOTIsIDMwLCAweDA3MGQyNCwgMC44NCk7XG4gICAgbGFiZWxCZy5zZXRTdHJva2VTdHlsZSgxLCByZWdpb24uY29sb3JJbnQsIDAuNTUpO1xuXG4gICAgY29uc3QgbmFtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzEsIHJlZ2lvbi5pc1BsYXllciA/ICdTT0xBUkEnIDogcmVnaW9uLm5hbWUudG9VcHBlckNhc2UoKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgdHJ1c3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQzLCByZWdpb24uaXNQbGF5ZXIgPyAnSE9NRScgOiBgJHtyZWdpb24udHJ1c3R9JSBUcnVzdGAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcGlwc0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NlbGVjdFJpbmcsIGhhbG8sIHNwcml0ZSwgbGFiZWxCZywgbmFtZVRleHQsIHRydXN0VGV4dCwgcGlwc0dyYXBoaWNzXSk7XG5cbiAgICBpZiAoIXJlZ2lvbi5pc1BsYXllcikge1xuICAgICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMub25TZWxlY3RSZWdpb25DYWxsYmFjaz8uKHJlZ2lvbi5pZCk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc3ByaXRlLFxuICAgICAgICAgIHNjYWxlOiBzcHJpdGUuc2NhbGUgKiAxLjE0LFxuICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVnaW9uVmlzdWFscy5zZXQocmVnaW9uLmlkLCB7XG4gICAgICBpZDogcmVnaW9uLmlkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgaGFsbyxcbiAgICAgIHNlbGVjdFJpbmcsXG4gICAgICBzcHJpdGUsXG4gICAgICBsYWJlbEJnLFxuICAgICAgbmFtZVRleHQsXG4gICAgICB0cnVzdFRleHQsXG4gICAgICBwaXBzR3JhcGhpY3MsXG4gICAgICBiYXNlWDogMCxcbiAgICAgIGJhc2VZOiAwLFxuICAgICAgcGhhc2U6IChyZWdpb24uYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFBhY2tldHMoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5wYWNrZXRzID0gW107XG4gICAgY29uc3QgbmVpZ2hib3JzID0gc25hcC5yZWdpb25zLmZpbHRlcigocikgPT4gIXIuaXNQbGF5ZXIpO1xuXG4gICAgZm9yIChjb25zdCByIG9mIG5laWdoYm9ycykge1xuICAgICAgY29uc3QgdGllciA9IGdldFRydXN0VGllcihyLnRydXN0KTtcbiAgICAgIGNvbnN0IGNvdW50ID0gdGllciA9PT0gJ2FsbGllZCcgPyA0IDogdGllciA9PT0gJ2Nvb3BlcmF0aXZlJyA/IDMgOiB0aWVyID09PSAnd2FyeScgPyAxIDogMTtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgdGllciA9PT0gJ2Rpc2dydW50bGVkJ1xuICAgICAgICAgID8gMHhmYjcxODVcbiAgICAgICAgICA6IHRpZXIgPT09ICd3YXJ5J1xuICAgICAgICAgICAgPyAweGZiYmYyNFxuICAgICAgICAgICAgOiB0aWVyID09PSAnY29vcGVyYXRpdmUnXG4gICAgICAgICAgICAgID8gMHgyMmQzZWVcbiAgICAgICAgICAgICAgOiAweDM0ZDM5OTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFja2V0cy5wdXNoKHtcbiAgICAgICAgICBmcm9tSWQ6ICdzb2xhcmEnLFxuICAgICAgICAgIHRvSWQ6IHIuaWQsXG4gICAgICAgICAgdDogaSAvIGNvdW50LFxuICAgICAgICAgIHNwZWVkOiAwLjI0ICsgKHIudHJ1c3QgLyAxMDApICogMC4zNiArIChzbmFwLmdsb2JhbE11bHRpcGxpZXIgLSAxKSAqIDAuMDQsXG4gICAgICAgICAgY29sb3IsXG4gICAgICAgICAgc2l6ZTogdGllciA9PT0gJ2FsbGllZCcgPyA0LjIgOiAzLjIsXG4gICAgICAgICAgcmV2ZXJzZTogdGllciA9PT0gJ2Rpc2dydW50bGVkJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jvc3MtbmVpZ2hib3IgdHJhZGUgcGFja2V0cyB3aGVuIG11bHRpcGxlIG5laWdoYm9ycyBhcmUgY29vcGVyYXRpdmUvYWxsaWVkIVxuICAgIGNvbnN0IGNvb3BOZWlnaGJvcnMgPSBuZWlnaGJvcnMuZmlsdGVyKChyKSA9PiByLnRydXN0ID49IDYwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvb3BOZWlnaGJvcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBjb29wTmVpZ2hib3JzW2ldO1xuICAgICAgY29uc3QgYiA9IGNvb3BOZWlnaGJvcnNbKGkgKyAxKSAlIGNvb3BOZWlnaGJvcnMubGVuZ3RoXTtcbiAgICAgIGlmIChhLmlkICE9PSBiLmlkKSB7XG4gICAgICAgIHRoaXMucGFja2V0cy5wdXNoKHtcbiAgICAgICAgICBmcm9tSWQ6IGEuaWQsXG4gICAgICAgICAgdG9JZDogYi5pZCxcbiAgICAgICAgICB0OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICAgIHNwZWVkOiAwLjI4ICsgKHNuYXAuZ2xvYmFsTXVsdGlwbGllciAtIDEpICogMC4wNSxcbiAgICAgICAgICBjb2xvcjogMHhmYmJmMjQsXG4gICAgICAgICAgc2l6ZTogMy40LFxuICAgICAgICAgIHJldmVyc2U6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckludmVzdEZ4KHJlZ2lvbklkOiBzdHJpbmcsIHBpbGxhcjogUGlsbGFyVHlwZSk6IHZvaWQge1xuICAgIGNvbnN0IHZpcyA9IHRoaXMucmVnaW9uVmlzdWFscy5nZXQocmVnaW9uSWQpO1xuICAgIGlmICghdmlzKSByZXR1cm47XG4gICAgY29uc3QgY29sb3IgPSBwaWxsYXIgPT09ICd3YXRlcicgPyAweDIyZDNlZSA6IHBpbGxhciA9PT0gJ21lZGljaW5lJyA/IDB4MzRkMzk5IDogMHhmYmJmMjQ7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55LCBjb2xvciwgMTgsIDEyMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHZpcy5oYWxvLFxuICAgICAgc2NhbGU6IDEuMzUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIb2FyZEZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IHZpcyA9IHRoaXMucmVnaW9uVmlzdWFscy5nZXQoJ3NvbGFyYScpO1xuICAgIGlmICghdmlzKSByZXR1cm47XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55LCAweGZiNzE4NSwgMTQsIDk1KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUm91bmRDb21taXRGeChzdW1tYXJ5OiBSb3VuZFN1bW1hcnkpOiB2b2lkIHtcbiAgICAvLyBSYWRpYXRlIGVuZXJneSBmcm9tIGNlbnRlciBnbG9iZVxuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmdsb2JlQ2VudGVyWCwgdGhpcy5nbG9iZUNlbnRlclksIDB4MjJkM2VlLCAyMCwgMTQ1KTtcblxuICAgIGlmIChzdW1tYXJ5LnNpcGhvbkxvc3MgPiAwICYmIHRoaXMuc25hcHNob3QpIHtcbiAgICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNuYXBzaG90LnJlZ2lvbnMpIHtcbiAgICAgICAgaWYgKHIuc2lwaG9uZWRUaGlzUm91bmQpIHtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnJlZ2lvblZpc3VhbHMuZ2V0KHIuaWQpO1xuICAgICAgICAgIGlmICh2aXMpIHRoaXMuc3Bhd25CdXJzdCh2aXMuY29udGFpbmVyLngsIHZpcy5jb250YWluZXIueSwgMHhmYjcxODUsIDIyLCAxMzApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHN1bW1hcnkuZGlzYXN0ZXJQcmV2ZW50ZWQgJiYgc3VtbWFyeS5kaXNhc3RlclJlZ2lvbklkKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLnJlZ2lvblZpc3VhbHMuZ2V0KHN1bW1hcnkuZGlzYXN0ZXJSZWdpb25JZCk7XG4gICAgICBpZiAodmlzKSB0aGlzLnNwYXduQnVyc3QodmlzLmNvbnRhaW5lci54LCB2aXMuY29udGFpbmVyLnksIDB4MzRkMzk5LCAyNiwgMTUwKTtcbiAgICB9XG5cbiAgICBpZiAoc3VtbWFyeS5uZXdseVVubG9ja2VkTWlsZXN0b25lcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5nbG9iZUNlbnRlclgsIHRoaXMuZ2xvYmVDZW50ZXJZLCAweGZiYmYyNCwgMzYsIDIxMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBzcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BkID0gc3BlZWQgKiAoMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjcpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaGFwZTogaSAlIDIgPT09IDAgPyAnY2lyY2xlJyA6ICdkaWFtb25kJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmFja2Ryb3AgfHwgIXRoaXMuZ2xvYmVTcHJpdGUpIHJldHVybjtcblxuICAgIC8vIENvdmVyIHNwYWNlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCkgKiAxLjA0O1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBDb21wdXRlIHNhZmUgZnJhbWluZyBjZW50ZXIgZm9yIHRoZSBnbG9iZSBzbyBzaWRlIEhVRCBwYW5lbHMgZG9uJ3QgY292ZXIgaXRcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaGVpZ2h0ID4gd2lkdGggKiAxLjA1O1xuICAgIGNvbnN0IGlzU2hvcnRNb2JpbGUgPSBoZWlnaHQgPD0gNDYwO1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIHRoaXMuZ2xvYmVDZW50ZXJYID0gd2lkdGggKiAwLjU7XG4gICAgICB0aGlzLmdsb2JlQ2VudGVyWSA9IGhlaWdodCAqIDAuMzQ7XG4gICAgICB0aGlzLmdsb2JlUmFkaXVzID0gTWF0aC5taW4od2lkdGggKiAwLjM0LCBoZWlnaHQgKiAwLjIxKTtcbiAgICB9IGVsc2UgaWYgKGlzU2hvcnRNb2JpbGUpIHtcbiAgICAgIHRoaXMuZ2xvYmVDZW50ZXJYID0gd2lkdGggKiAwLjQ4O1xuICAgICAgdGhpcy5nbG9iZUNlbnRlclkgPSBoZWlnaHQgKiAwLjU0O1xuICAgICAgdGhpcy5nbG9iZVJhZGl1cyA9IE1hdGgubWluKHdpZHRoICogMC4xNiwgaGVpZ2h0ICogMC4zMyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERlc2t0b3AgLyB3aWRlIGVkaXRvciBwYW5lOiBjZW50ZXIgaG9yaXpvbnRhbGx5IHNsaWdodGx5IGxlZnQgb2YgY2VudGVyIGJlY2F1c2UgcmlnaHQgcGFuZWwgaXMgc2xpZ2h0bHkgd2lkZXJcbiAgICAgIGNvbnN0IGxlZnRNYXJnaW4gPSBNYXRoLm1pbigyODAsIHdpZHRoICogMC4yOCk7XG4gICAgICBjb25zdCByaWdodE1hcmdpbiA9IE1hdGgubWluKDMxMiwgd2lkdGggKiAwLjMyKTtcbiAgICAgIGNvbnN0IGZyZWVXaWR0aCA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSBsZWZ0TWFyZ2luIC0gcmlnaHRNYXJnaW4pO1xuICAgICAgdGhpcy5nbG9iZUNlbnRlclggPSBsZWZ0TWFyZ2luICsgZnJlZVdpZHRoICogMC41O1xuICAgICAgdGhpcy5nbG9iZUNlbnRlclkgPSBoZWlnaHQgKiAwLjUyO1xuICAgICAgdGhpcy5nbG9iZVJhZGl1cyA9IE1hdGgubWluKGZyZWVXaWR0aCAqIDAuMzYsIGhlaWdodCAqIDAuMzEsIDIxNSk7XG4gICAgfVxuXG4gICAgY29uc3QgZ2xvYmVTY2FsZSA9ICh0aGlzLmdsb2JlUmFkaXVzICogMS41NikgLyA1MTI7XG4gICAgdGhpcy5nbG9iZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmdsb2JlQ2VudGVyWCwgdGhpcy5nbG9iZUNlbnRlclkpLnNldFNjYWxlKGdsb2JlU2NhbGUpO1xuXG4gICAgY29uc3Qgbm9kZVNjYWxlID0gTWF0aC5tYXgoMC4wODUsIE1hdGgubWluKDAuMTU1LCB0aGlzLmdsb2JlUmFkaXVzIC8gMTI4MCkpO1xuICAgIGNvbnN0IHJpbmdSYWRpdXMgPSB0aGlzLmdsb2JlUmFkaXVzICogMS4wNDtcblxuICAgIGlmICh0aGlzLnNuYXBzaG90KSB7XG4gICAgICBmb3IgKGNvbnN0IHJlZ2lvbiBvZiB0aGlzLnNuYXBzaG90LnJlZ2lvbnMpIHtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy5yZWdpb25WaXN1YWxzLmdldChyZWdpb24uaWQpO1xuICAgICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICAgIGNvbnN0IHJhZCA9IChyZWdpb24uYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgICAgdmlzLmJhc2VYID0gdGhpcy5nbG9iZUNlbnRlclggKyBNYXRoLmNvcyhyYWQpICogcmluZ1JhZGl1cztcbiAgICAgICAgdmlzLmJhc2VZID0gdGhpcy5nbG9iZUNlbnRlclkgKyBNYXRoLnNpbihyYWQpICogcmluZ1JhZGl1cztcbiAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbih2aXMuYmFzZVgsIHZpcy5iYXNlWSk7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUobm9kZVNjYWxlKTtcblxuICAgICAgICBjb25zdCBoYWxvUiA9IE1hdGgubWF4KDI0LCB0aGlzLmdsb2JlUmFkaXVzICogMC4yMik7XG4gICAgICAgIHZpcy5oYWxvLnNldFJhZGl1cyhoYWxvUik7XG4gICAgICAgIHZpcy5zZWxlY3RSaW5nLnNldFJhZGl1cyhoYWxvUiArIDcpO1xuICAgICAgICBjb25zdCBsYWJlbFkgPSBoYWxvUiArIDEyO1xuICAgICAgICB2aXMubGFiZWxCZy5zZXRQb3NpdGlvbigwLCBsYWJlbFkpO1xuICAgICAgICB2aXMubmFtZVRleHQuc2V0UG9zaXRpb24oMCwgbGFiZWxZIC0gNik7XG4gICAgICAgIHZpcy50cnVzdFRleHQuc2V0UG9zaXRpb24oMCwgbGFiZWxZICsgNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgbW9udW1lbnRTY2FsZSA9IE1hdGgubWF4KDAuMDk1LCBNYXRoLm1pbigwLjE1LCB0aGlzLmdsb2JlUmFkaXVzIC8gMTMwMCkpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vbnVtZW50cykge1xuICAgICAgbS5zcHJpdGUuc2V0U2NhbGUobW9udW1lbnRTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uVmlzdWFscyhkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdFNlY29uZHM7XG5cbiAgICBpZiAodGhpcy5nbG9iZVNwcml0ZSkge1xuICAgICAgdGhpcy5nbG9iZVNwcml0ZS5yb3RhdGlvbiArPSBkdFNlY29uZHMgKiAwLjA0NTtcbiAgICB9XG5cbiAgICAvLyAxLiBUd2lua2xpbmcgZ2VvbWV0cmljIHN0YXJzXG4gICAgdGhpcy5zdGFyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMjUgKyAwLjU1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIHN0LnBoYXNlKSk7XG4gICAgICB0aGlzLnN0YXJHcmFwaGljcy5maWxsU3R5bGUoc3QuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuc3RhckdyYXBoaWNzLmZpbGxDaXJjbGUoc3QueCAqIHcsIHN0LnkgKiBoLCBzdC5yKTtcbiAgICB9XG5cbiAgICAvLyAyLiBPcmJpdGFsIHRyZWF0eSByaW5nc1xuICAgIHRoaXMub3JiaXRHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMub3JiaXRHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC4yMik7XG4gICAgdGhpcy5vcmJpdEdyYXBoaWNzLnN0cm9rZUNpcmNsZSh0aGlzLmdsb2JlQ2VudGVyWCwgdGhpcy5nbG9iZUNlbnRlclksIHRoaXMuZ2xvYmVSYWRpdXMgKiAxLjA0KTtcbiAgICB0aGlzLm9yYml0R3JhcGhpY3MubGluZVN0eWxlKDEsIDB4YTc4YmZhLCAwLjE2KTtcbiAgICB0aGlzLm9yYml0R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRoaXMuZ2xvYmVDZW50ZXJYLCB0aGlzLmdsb2JlQ2VudGVyWSwgdGhpcy5nbG9iZVJhZGl1cyAqIDEuMzgpO1xuXG4gICAgLy8gR2VudGxlIGJvYmJpbmcgb24gcmVnaW9uIG5vZGVzXG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5yZWdpb25WaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBib2JZID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS44ICsgdmlzLnBoYXNlKSAqIDMuNTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24odmlzLmJhc2VYLCB2aXMuYmFzZVkgKyBib2JZKTtcbiAgICAgIGlmICh2aXMuc2VsZWN0UmluZy52aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMikgKiAwLjA2O1xuICAgICAgICB2aXMuc2VsZWN0UmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gR2xvd2luZyBjb25uZWN0aW9uIGFyY3MgJiB0cmF2ZWxpbmcgcGFja2V0c1xuICAgIHRoaXMuYXJjR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zbmFwc2hvdCkge1xuICAgICAgY29uc3Qgc29sYXJhID0gdGhpcy5yZWdpb25WaXN1YWxzLmdldCgnc29sYXJhJyk7XG4gICAgICBpZiAoc29sYXJhKSB7XG4gICAgICAgIGZvciAoY29uc3QgcmVnaW9uIG9mIHRoaXMuc25hcHNob3QucmVnaW9ucykge1xuICAgICAgICAgIGlmIChyZWdpb24uaXNQbGF5ZXIpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMucmVnaW9uVmlzdWFscy5nZXQocmVnaW9uLmlkKTtcbiAgICAgICAgICBpZiAoIXRhcmdldCkgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCB0aWVyID0gZ2V0VHJ1c3RUaWVyKHJlZ2lvbi50cnVzdCk7XG4gICAgICAgICAgY29uc3QgYXJjQ29sb3IgPVxuICAgICAgICAgICAgdGllciA9PT0gJ2Rpc2dydW50bGVkJ1xuICAgICAgICAgICAgICA/IDB4ZmI3MTg1XG4gICAgICAgICAgICAgIDogdGllciA9PT0gJ3dhcnknXG4gICAgICAgICAgICAgICAgPyAweGZiYmYyNFxuICAgICAgICAgICAgICAgIDogdGllciA9PT0gJ2Nvb3BlcmF0aXZlJ1xuICAgICAgICAgICAgICAgICAgPyAweDIyZDNlZVxuICAgICAgICAgICAgICAgICAgOiAweDM0ZDM5OTtcbiAgICAgICAgICBjb25zdCBhcmNBbHBoYSA9IHRpZXIgPT09ICdhbGxpZWQnID8gMC42NSA6IHRpZXIgPT09ICdjb29wZXJhdGl2ZScgPyAwLjQ4IDogMC4yNjtcbiAgICAgICAgICBjb25zdCBhcmNXaWR0aCA9IHRpZXIgPT09ICdhbGxpZWQnID8gMyA6IHRpZXIgPT09ICdjb29wZXJhdGl2ZScgPyAyLjIgOiAxLjU7XG5cbiAgICAgICAgICB0aGlzLmRyYXdRdWFkQXJjKFxuICAgICAgICAgICAgc29sYXJhLmNvbnRhaW5lci54LFxuICAgICAgICAgICAgc29sYXJhLmNvbnRhaW5lci55LFxuICAgICAgICAgICAgdGhpcy5nbG9iZUNlbnRlclgsXG4gICAgICAgICAgICB0aGlzLmdsb2JlQ2VudGVyWSxcbiAgICAgICAgICAgIHRhcmdldC5jb250YWluZXIueCxcbiAgICAgICAgICAgIHRhcmdldC5jb250YWluZXIueSxcbiAgICAgICAgICAgIGFyY0NvbG9yLFxuICAgICAgICAgICAgYXJjQWxwaGEsXG4gICAgICAgICAgICBhcmNXaWR0aFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyAmIGFkdmFuY2UgcGFja2V0c1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFja2V0cykge1xuICAgICAgICBwLnQgPSAocC50ICsgZHRTZWNvbmRzICogcC5zcGVlZCkgJSAxO1xuICAgICAgICBjb25zdCBmcm9tVmlzID0gdGhpcy5yZWdpb25WaXN1YWxzLmdldChwLmZyb21JZCk7XG4gICAgICAgIGNvbnN0IHRvVmlzID0gdGhpcy5yZWdpb25WaXN1YWxzLmdldChwLnRvSWQpO1xuICAgICAgICBpZiAoIWZyb21WaXMgfHwgIXRvVmlzKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCB0ID0gcC5yZXZlcnNlID8gMSAtIHAudCA6IHAudDtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5zYW1wbGVRdWFkQXJjKFxuICAgICAgICAgIGZyb21WaXMuY29udGFpbmVyLngsXG4gICAgICAgICAgZnJvbVZpcy5jb250YWluZXIueSxcbiAgICAgICAgICB0aGlzLmdsb2JlQ2VudGVyWCxcbiAgICAgICAgICB0aGlzLmdsb2JlQ2VudGVyWSxcbiAgICAgICAgICB0b1Zpcy5jb250YWluZXIueCxcbiAgICAgICAgICB0b1Zpcy5jb250YWluZXIueSxcbiAgICAgICAgICB0XG4gICAgICAgICk7XG5cbiAgICAgICAgdGhpcy5hcmNHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgMC4zMik7XG4gICAgICAgIHRoaXMuYXJjR3JhcGhpY3MuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIHAuc2l6ZSAqIDIuMSk7XG4gICAgICAgIHRoaXMuYXJjR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgdGhpcy5hcmNHcmFwaGljcy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcC5zaXplICogMC44NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gT3JiaXRpbmcgQXNjZW5zaW9uIE1vbnVtZW50c1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vbnVtZW50cykge1xuICAgICAgaWYgKCFtLnVubG9ja2VkKSBjb250aW51ZTtcbiAgICAgIG0uYW5nbGUgKz0gZHRTZWNvbmRzICogbS5zcGVlZDtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmdsb2JlUmFkaXVzICogbS5vcmJpdFJhZGl1c0ZhY3RvcjtcbiAgICAgIGNvbnN0IG14ID0gdGhpcy5nbG9iZUNlbnRlclggKyBNYXRoLmNvcyhtLmFuZ2xlKSAqIHI7XG4gICAgICBjb25zdCBteSA9IHRoaXMuZ2xvYmVDZW50ZXJZICsgTWF0aC5zaW4obS5hbmdsZSkgKiByICogMC43MjtcbiAgICAgIG0uc3ByaXRlLnNldFBvc2l0aW9uKG14LCBteSk7XG4gICAgICBtLnNwcml0ZS5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNSArIG0uYW5nbGUpICogMC4xMjtcbiAgICB9XG5cbiAgICAvLyA1LiBQYXJ0aWNsZSBidXJzdHNcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwdC5saWZlICs9IGR0U2Vjb25kcztcbiAgICAgIGlmIChwdC5saWZlID49IHB0Lm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHB0LnggKz0gcHQudnggKiBkdFNlY29uZHM7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogZHRTZWNvbmRzO1xuICAgICAgcHQudnggKj0gMC45NjtcbiAgICAgIHB0LnZ5ICo9IDAuOTY7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwdC5saWZlIC8gcHQubWF4TGlmZTtcbiAgICAgIGNvbnN0IHN6ID0gcHQuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbFN0eWxlKHB0LmNvbG9yLCBhbHBoYSk7XG4gICAgICBpZiAocHQuc2hhcGUgPT09ICdjaXJjbGUnKSB7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHN6KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLm1vdmVUbyhwdC54LCBwdC55IC0gc3opO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVRvKHB0LnggKyBzeiwgcHQueSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lVG8ocHQueCwgcHQueSArIHN6KTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVUbyhwdC54IC0gc3osIHB0LnkpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUXVhZEFyYyhcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB0OiBudW1iZXJcbiAgKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogaW52ICogaW52ICogeDAgKyAyICogaW52ICogdCAqIGN4ICsgdCAqIHQgKiB4MSxcbiAgICAgIHk6IGludiAqIGludiAqIHkwICsgMiAqIGludiAqIHQgKiBjeSArIHQgKiB0ICogeTEsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1F1YWRBcmMoXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hcmNHcmFwaGljcy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy5hcmNHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBzdGVwcyA9IDE4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNhbXBsZVF1YWRBcmMoeDAsIHkwLCBjeCwgY3ksIHgxLCB5MSwgaSAvIHN0ZXBzKTtcbiAgICAgIGlmIChpID09PSAwKSB7XG4gICAgICAgIHRoaXMuYXJjR3JhcGhpY3MubW92ZVRvKHAueCwgcC55KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXJjR3JhcGhpY3MubGluZVRvKHAueCwgcC55KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5hcmNHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvblZpc3VhbHMoZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBc2NlbnNpb25NaWxlc3RvbmUsXG4gIFBpbGxhclR5cGUsXG4gIFJlZ2lvblN0YXRlLFxuICBSb3VuZEV2ZW50LFxuICBSb3VuZFN1bW1hcnksXG4gIFNpbXVsYXRpb25TbmFwc2hvdCxcbiAgVHJ1c3RUaWVyLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBJTExBUl9DT1NUUzogUmVjb3JkPFBpbGxhclR5cGUsIG51bWJlcj4gPSB7XG4gIHdhdGVyOiAyNSxcbiAgbWVkaWNpbmU6IDMwLFxuICBlZHVjYXRpb246IDM1LFxufTtcblxuZXhwb3J0IGNvbnN0IEhPQVJEX0NIVU5LID0gMjU7XG5leHBvcnQgY29uc3QgTUFYX1JPVU5EUyA9IDEyO1xuXG5jb25zdCBTSE9DS19FVkVOVFMgPSBbXG4gIHsgcm91bmQ6IDMsIG5hbWU6ICdDb2FzdGFsIERyb3VnaHQnLCB0YXJnZXRJZDogJ2FxdWFyaWEnIH0sXG4gIHsgcm91bmQ6IDUsIG5hbWU6ICdTZWFzb25hbCBPdXRicmVhaycsIHRhcmdldElkOiAndmVyZGFudGlhJyB9LFxuICB7IHJvdW5kOiA3LCBuYW1lOiAnU29sYXIgR3JpZCBTdXJnZScsIHRhcmdldElkOiAnYXVyZWxpYScgfSxcbiAgeyByb3VuZDogOSwgbmFtZTogJ1BvbGFyIFN1cHBseSBGcmVlemUnLCB0YXJnZXRJZDogJ2JvcmVhbGlzJyB9LFxuICB7IHJvdW5kOiAxMSwgbmFtZTogJ09yYml0YWwgRHVzdCBTdG9ybScsIHRhcmdldElkOiAnaGVsaW9zJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRydXN0VGllcih0cnVzdDogbnVtYmVyKTogVHJ1c3RUaWVyIHtcbiAgaWYgKHRydXN0IDwgMzUpIHJldHVybiAnZGlzZ3J1bnRsZWQnO1xuICBpZiAodHJ1c3QgPCA2MCkgcmV0dXJuICd3YXJ5JztcbiAgaWYgKHRydXN0IDwgODApIHJldHVybiAnY29vcGVyYXRpdmUnO1xuICByZXR1cm4gJ2FsbGllZCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUcnVzdExhYmVsKHRydXN0OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCB0aWVyID0gZ2V0VHJ1c3RUaWVyKHRydXN0KTtcbiAgc3dpdGNoICh0aWVyKSB7XG4gICAgY2FzZSAnZGlzZ3J1bnRsZWQnOlxuICAgICAgcmV0dXJuICdEaXNncnVudGxlZCc7XG4gICAgY2FzZSAnd2FyeSc6XG4gICAgICByZXR1cm4gJ1dhcnknO1xuICAgIGNhc2UgJ2Nvb3BlcmF0aXZlJzpcbiAgICAgIHJldHVybiAnQ29vcGVyYXRpdmUnO1xuICAgIGNhc2UgJ2FsbGllZCc6XG4gICAgICByZXR1cm4gJ0FsbGllZCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRydXN0U2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHVibGljIHJvdW5kID0gMTtcbiAgcHVibGljIG1heFJvdW5kcyA9IE1BWF9ST1VORFM7XG4gIHB1YmxpYyBidWRnZXQgPSAxMDA7XG4gIHB1YmxpYyBob2FyZGVkVGhpc1JvdW5kID0gMDtcbiAgcHVibGljIHByb3NwZXJpdHkgPSAxMDA7XG4gIHB1YmxpYyB6ZXJvU3VtQmFzZWxpbmUgPSAxMDA7XG4gIHB1YmxpYyBnbG9iYWxNdWx0aXBsaWVyID0gMS4wO1xuICBwdWJsaWMgcGVha011bHRpcGxpZXIgPSAxLjA7XG4gIHB1YmxpYyBkaXNhc3RlcnNSZWNvdmVyZWQgPSAwO1xuICBwdWJsaWMgc2VsZWN0ZWRSZWdpb25JZCA9ICdhcXVhcmlhJztcbiAgcHVibGljIHJlZ2lvbnM6IFJlZ2lvblN0YXRlW10gPSBbXTtcbiAgcHVibGljIG1pbGVzdG9uZXM6IEFzY2Vuc2lvbk1pbGVzdG9uZVtdID0gW107XG4gIHB1YmxpYyBwcm9zcGVyaXR5SGlzdG9yeTogbnVtYmVyW10gPSBbMTAwXTtcbiAgcHVibGljIGJhc2VsaW5lSGlzdG9yeTogbnVtYmVyW10gPSBbMTAwXTtcbiAgcHVibGljIGxhc3RTdW1tYXJ5OiBSb3VuZFN1bW1hcnkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnJlc2V0KCd0aXRsZScpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KGluaXRpYWxTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IGluaXRpYWxTY3JlZW47XG4gICAgdGhpcy5yb3VuZCA9IDE7XG4gICAgdGhpcy5idWRnZXQgPSAxMDA7XG4gICAgdGhpcy5ob2FyZGVkVGhpc1JvdW5kID0gMDtcbiAgICB0aGlzLnByb3NwZXJpdHkgPSAxMDA7XG4gICAgdGhpcy56ZXJvU3VtQmFzZWxpbmUgPSAxMDA7XG4gICAgdGhpcy5nbG9iYWxNdWx0aXBsaWVyID0gMS4wO1xuICAgIHRoaXMucGVha011bHRpcGxpZXIgPSAxLjA7XG4gICAgdGhpcy5kaXNhc3RlcnNSZWNvdmVyZWQgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRSZWdpb25JZCA9ICdhcXVhcmlhJztcbiAgICB0aGlzLnByb3NwZXJpdHlIaXN0b3J5ID0gWzEwMF07XG4gICAgdGhpcy5iYXNlbGluZUhpc3RvcnkgPSBbMTAwXTtcbiAgICB0aGlzLmxhc3RTdW1tYXJ5ID0gbnVsbDtcblxuICAgIHRoaXMucmVnaW9ucyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzb2xhcmEnLFxuICAgICAgICBuYW1lOiAnU29sYXJhIChZb3UpJyxcbiAgICAgICAgaXNQbGF5ZXI6IHRydWUsXG4gICAgICAgIHNwZWNpYWx0eTogJ1N0cmF0ZWdpYyBIdWIgXHUyMDIyIENvb3JkaW5hdGVzIGdsb2JhbCB0cmVhdGllcycsXG4gICAgICAgIGNvbG9ySGV4OiAnI2ZiYmYyNCcsXG4gICAgICAgIGNvbG9ySW50OiAweGZiYmYyNCxcbiAgICAgICAgc3ByaXRlRnJhbWU6IDAsXG4gICAgICAgIGFuZ2xlRGVnOiAxODAsXG4gICAgICAgIHRydXN0OiAxMDAsXG4gICAgICAgIHdhdGVyOiAyLFxuICAgICAgICBtZWRpY2luZTogMixcbiAgICAgICAgZWR1Y2F0aW9uOiAyLFxuICAgICAgICBpbnZlc3RlZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICAgIHNpcGhvbmVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhcXVhcmlhJyxcbiAgICAgICAgbmFtZTogJ0FxdWFyaWEnLFxuICAgICAgICBpc1BsYXllcjogZmFsc2UsXG4gICAgICAgIHNwZWNpYWx0eTogJ1RyYWRlIEFyY2hpcGVsYWdvIFx1MjAyMiBNdWx0aXBsaWVzIG1hcml0aW1lIHRyYWRlJyxcbiAgICAgICAgY29sb3JIZXg6ICcjMjJkM2VlJyxcbiAgICAgICAgY29sb3JJbnQ6IDB4MjJkM2VlLFxuICAgICAgICBzcHJpdGVGcmFtZTogMSxcbiAgICAgICAgYW5nbGVEZWc6IDI0MCxcbiAgICAgICAgdHJ1c3Q6IDUyLFxuICAgICAgICB3YXRlcjogMCxcbiAgICAgICAgbWVkaWNpbmU6IDAsXG4gICAgICAgIGVkdWNhdGlvbjogMCxcbiAgICAgICAgaW52ZXN0ZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgICBzaXBob25lZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICAgIHNoaWVsZGVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndmVyZGFudGlhJyxcbiAgICAgICAgbmFtZTogJ1ZlcmRhbnRpYScsXG4gICAgICAgIGlzUGxheWVyOiBmYWxzZSxcbiAgICAgICAgc3BlY2lhbHR5OiAnQmlvLUJhc2luIFx1MjAyMiBBY2NlbGVyYXRlcyBnbG9iYWwgbWVkaWNpbmUnLFxuICAgICAgICBjb2xvckhleDogJyMzNGQzOTknLFxuICAgICAgICBjb2xvckludDogMHgzNGQzOTksXG4gICAgICAgIHNwcml0ZUZyYW1lOiAyLFxuICAgICAgICBhbmdsZURlZzogMzAwLFxuICAgICAgICB0cnVzdDogNTAsXG4gICAgICAgIHdhdGVyOiAwLFxuICAgICAgICBtZWRpY2luZTogMCxcbiAgICAgICAgZWR1Y2F0aW9uOiAwLFxuICAgICAgICBpbnZlc3RlZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICAgIHNpcGhvbmVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhdXJlbGlhJyxcbiAgICAgICAgbmFtZTogJ0F1cmVsaWEnLFxuICAgICAgICBpc1BsYXllcjogZmFsc2UsXG4gICAgICAgIHNwZWNpYWx0eTogJ0hpZ2hsYW5kIExhYnMgXHUyMDIyIE11bHRpcGxpZXMgZ2xvYmFsIHJlc2VhcmNoZXJzJyxcbiAgICAgICAgY29sb3JIZXg6ICcjZmI3MTg1JyxcbiAgICAgICAgY29sb3JJbnQ6IDB4ZmI3MTg1LFxuICAgICAgICBzcHJpdGVGcmFtZTogMyxcbiAgICAgICAgYW5nbGVEZWc6IDAsXG4gICAgICAgIHRydXN0OiA0OCxcbiAgICAgICAgd2F0ZXI6IDAsXG4gICAgICAgIG1lZGljaW5lOiAwLFxuICAgICAgICBlZHVjYXRpb246IDAsXG4gICAgICAgIGludmVzdGVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgICAgc2lwaG9uZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgICBzaGllbGRlZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JvcmVhbGlzJyxcbiAgICAgICAgbmFtZTogJ0JvcmVhbGlzJyxcbiAgICAgICAgaXNQbGF5ZXI6IGZhbHNlLFxuICAgICAgICBzcGVjaWFsdHk6ICdOb3J0aGVybiBHcmlkIFx1MjAyMiBDbGVhbiBlbmVyZ3kgJiBlZHVjYXRpb24nLFxuICAgICAgICBjb2xvckhleDogJyM2MGE1ZmEnLFxuICAgICAgICBjb2xvckludDogMHg2MGE1ZmEsXG4gICAgICAgIHNwcml0ZUZyYW1lOiAxLFxuICAgICAgICBhbmdsZURlZzogNjAsXG4gICAgICAgIHRydXN0OiA1MCxcbiAgICAgICAgd2F0ZXI6IDAsXG4gICAgICAgIG1lZGljaW5lOiAwLFxuICAgICAgICBlZHVjYXRpb246IDAsXG4gICAgICAgIGludmVzdGVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgICAgc2lwaG9uZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgICBzaGllbGRlZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hlbGlvcycsXG4gICAgICAgIG5hbWU6ICdIZWxpb3MnLFxuICAgICAgICBpc1BsYXllcjogZmFsc2UsXG4gICAgICAgIHNwZWNpYWx0eTogJ09yYml0YWwgTWVzYSBcdTIwMjIgQm9vc3RzIGludGVyc3RlbGxhciBhc2NlbnNpb24nLFxuICAgICAgICBjb2xvckhleDogJyNhNzhiZmEnLFxuICAgICAgICBjb2xvckludDogMHhhNzhiZmEsXG4gICAgICAgIHNwcml0ZUZyYW1lOiAzLFxuICAgICAgICBhbmdsZURlZzogMTIwLFxuICAgICAgICB0cnVzdDogNDYsXG4gICAgICAgIHdhdGVyOiAwLFxuICAgICAgICBtZWRpY2luZTogMCxcbiAgICAgICAgZWR1Y2F0aW9uOiAwLFxuICAgICAgICBpbnZlc3RlZFRoaXNSb3VuZDogZmFsc2UsXG4gICAgICAgIHNpcGhvbmVkVGhpc1JvdW5kOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkZWRUaGlzUm91bmQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5taWxlc3RvbmVzID0gW1xuICAgICAge1xuICAgICAgICBpZDogJ3RlbGVzY29wZScsXG4gICAgICAgIG5hbWU6ICdPcmJpdGFsIFRlbGVzY29wZScsXG4gICAgICAgIHNob3J0TmFtZTogJ1RlbGVzY29wZScsXG4gICAgICAgIHJlcU11bHRpcGxpZXI6IDIuMCxcbiAgICAgICAgYm9udXNNdWx0aXBsaWVyOiAwLjM1LFxuICAgICAgICBmcmFtZUluZGV4OiAwLFxuICAgICAgICB1bmxvY2tlZDogZmFsc2UsXG4gICAgICAgIHVubG9ja2VkUm91bmQ6IG51bGwsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2x1bmFyX2h1YicsXG4gICAgICAgIG5hbWU6ICdMdW5hciBSZXNlYXJjaCBIdWInLFxuICAgICAgICBzaG9ydE5hbWU6ICdMdW5hciBIdWInLFxuICAgICAgICByZXFNdWx0aXBsaWVyOiAzLjQsXG4gICAgICAgIGJvbnVzTXVsdGlwbGllcjogMC42NSxcbiAgICAgICAgZnJhbWVJbmRleDogMSxcbiAgICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgICB1bmxvY2tlZFJvdW5kOiBudWxsLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnRlcnN0ZWxsYXJfYXJrJyxcbiAgICAgICAgbmFtZTogJ0ludGVyc3RlbGxhciBBcmsnLFxuICAgICAgICBzaG9ydE5hbWU6ICdTdGFyIEFyaycsXG4gICAgICAgIHJlcU11bHRpcGxpZXI6IDUuMixcbiAgICAgICAgYm9udXNNdWx0aXBsaWVyOiAxLjI1LFxuICAgICAgICBmcmFtZUluZGV4OiAyLFxuICAgICAgICB1bmxvY2tlZDogZmFsc2UsXG4gICAgICAgIHVubG9ja2VkUm91bmQ6IG51bGwsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICB0aGlzLnJlY29tcHV0ZU11bHRpcGxpZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROZWlnaGJvcnMoKTogUmVnaW9uU3RhdGVbXSB7XG4gICAgcmV0dXJuIHRoaXMucmVnaW9ucy5maWx0ZXIoKHIpID0+ICFyLmlzUGxheWVyKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSZWdpb24oaWQ6IHN0cmluZyk6IFJlZ2lvblN0YXRlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5yZWdpb25zLmZpbmQoKHIpID0+IHIuaWQgPT09IGlkKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RSZWdpb24oaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlZ2lvbihpZCk7XG4gICAgaWYgKHIgJiYgIXIuaXNQbGF5ZXIpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRSZWdpb25JZCA9IGlkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRHbG9iYWxUcnVzdCgpOiBudW1iZXIge1xuICAgIGNvbnN0IG5laWdoYm9ycyA9IHRoaXMuZ2V0TmVpZ2hib3JzKCk7XG4gICAgY29uc3Qgc3VtID0gbmVpZ2hib3JzLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyByLnRydXN0LCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChzdW0gLyBuZWlnaGJvcnMubGVuZ3RoKTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVNdWx0aXBsaWVyKCk6IG51bWJlciB7XG4gICAgY29uc3QgbmVpZ2hib3JzID0gdGhpcy5nZXROZWlnaGJvcnMoKTtcbiAgICBsZXQgYmFzZUJvbnVzID0gMDtcbiAgICBsZXQgYWxsaWVkQ291bnQgPSAwO1xuICAgIGxldCBjb29wQ291bnQgPSAwO1xuXG4gICAgZm9yIChjb25zdCByIG9mIG5laWdoYm9ycykge1xuICAgICAgY29uc3QgdHJ1c3RGYWN0b3IgPSAwLjM1ICsgKHIudHJ1c3QgLyAxMDApICogMC45NTsgLy8gMC4zNXggdG8gMS4zMHhcbiAgICAgIGNvbnN0IGRldlBvd2VyID0gci53YXRlciAqIDAuMTYgKyByLm1lZGljaW5lICogMC4yMSArIHIuZWR1Y2F0aW9uICogMC4yODtcbiAgICAgIGJhc2VCb251cyArPSBkZXZQb3dlciAqIHRydXN0RmFjdG9yO1xuXG4gICAgICBpZiAoci50cnVzdCA+PSA4MCkgYWxsaWVkQ291bnQrKztcbiAgICAgIGlmIChyLnRydXN0ID49IDYwKSBjb29wQ291bnQrKztcbiAgICB9XG5cbiAgICAvLyBNZXRjYWxmZS1pbnNwaXJlZCBuZXR3b3JrIHN5bmVyZ3kgYXMgbW9yZSByZWdpb25zIGNvb3BlcmF0ZVxuICAgIGNvbnN0IG5ldHdvcmtTeW5lcmd5ID0gY29vcENvdW50ID49IDIgPyBNYXRoLnBvdyhjb29wQ291bnQgLSAxLCAxLjM1KSAqIDAuMTggOiAwO1xuICAgIGNvbnN0IGFsbGlhbmNlU3luZXJneSA9IGFsbGllZENvdW50ID49IDIgPyBhbGxpZWRDb3VudCAqIDAuMjQgOiAwO1xuICAgIGNvbnN0IG1pbGVzdG9uZUJvbnVzID0gdGhpcy5taWxlc3RvbmVzLnJlZHVjZShcbiAgICAgIChhY2MsIG0pID0+IGFjYyArIChtLnVubG9ja2VkID8gbS5ib251c011bHRpcGxpZXIgOiAwKSxcbiAgICAgIDBcbiAgICApO1xuXG4gICAgY29uc3QgdG90YWwgPSBOdW1iZXIoKDEuMCArIGJhc2VCb251cyArIG5ldHdvcmtTeW5lcmd5ICsgYWxsaWFuY2VTeW5lcmd5ICsgbWlsZXN0b25lQm9udXMpLnRvRml4ZWQoMikpO1xuICAgIHRoaXMuZ2xvYmFsTXVsdGlwbGllciA9IE1hdGgubWF4KDEuMCwgdG90YWwpO1xuICAgIGlmICh0aGlzLmdsb2JhbE11bHRpcGxpZXIgPiB0aGlzLnBlYWtNdWx0aXBsaWVyKSB7XG4gICAgICB0aGlzLnBlYWtNdWx0aXBsaWVyID0gdGhpcy5nbG9iYWxNdWx0aXBsaWVyO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5nbG9iYWxNdWx0aXBsaWVyO1xuICB9XG5cbiAgcHVibGljIGNhbkludmVzdChyZWdpb25JZDogc3RyaW5nLCBwaWxsYXI6IFBpbGxhclR5cGUpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHIgPSB0aGlzLmdldFJlZ2lvbihyZWdpb25JZCk7XG4gICAgaWYgKCFyIHx8IHIuaXNQbGF5ZXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gUElMTEFSX0NPU1RTW3BpbGxhcl07XG4gICAgaWYgKHRoaXMuYnVkZ2V0IDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiByW3BpbGxhcl0gPCAzO1xuICB9XG5cbiAgcHVibGljIGludmVzdChyZWdpb25JZDogc3RyaW5nLCBwaWxsYXI6IFBpbGxhclR5cGUpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2FuSW52ZXN0KHJlZ2lvbklkLCBwaWxsYXIpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0UmVnaW9uKHJlZ2lvbklkKSE7XG4gICAgY29uc3QgY29zdCA9IFBJTExBUl9DT1NUU1twaWxsYXJdO1xuICAgIHRoaXMuYnVkZ2V0IC09IGNvc3Q7XG4gICAgcltwaWxsYXJdICs9IDE7XG4gICAgci5pbnZlc3RlZFRoaXNSb3VuZCA9IHRydWU7XG5cbiAgICAvLyBJbW1lZGlhdGUgdHJ1c3QgYm9vc3RcbiAgICBjb25zdCB0cnVzdEdhaW4gPSBwaWxsYXIgPT09ICd3YXRlcicgPyAxNCA6IHBpbGxhciA9PT0gJ21lZGljaW5lJyA/IDE2IDogMTg7XG4gICAgci50cnVzdCA9IE1hdGgubWluKDEwMCwgci50cnVzdCArIHRydXN0R2Fpbik7XG5cbiAgICAvLyBTbWFsbCByaXBwbGUgb2YgZ29vZHdpbGwgdG8gb3RoZXIgbmVpZ2hib3JzIHdoZW4gaW52ZXN0aW5nIGluIEVkdWNhdGlvblxuICAgIGlmIChwaWxsYXIgPT09ICdlZHVjYXRpb24nKSB7XG4gICAgICBmb3IgKGNvbnN0IG90aGVyIG9mIHRoaXMuZ2V0TmVpZ2hib3JzKCkpIHtcbiAgICAgICAgaWYgKG90aGVyLmlkICE9PSByLmlkKSB7XG4gICAgICAgICAgb3RoZXIudHJ1c3QgPSBNYXRoLm1pbigxMDAsIG90aGVyLnRydXN0ICsgMik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU11bHRpcGxpZXIoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5Ib2FyZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmJ1ZGdldCA+PSBIT0FSRF9DSFVOSztcbiAgfVxuXG4gIHB1YmxpYyBob2FyZCgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2FuSG9hcmQoKSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuYnVkZ2V0IC09IEhPQVJEX0NIVU5LO1xuICAgIHRoaXMuaG9hcmRlZFRoaXNSb3VuZCArPSBIT0FSRF9DSFVOSztcblxuICAgIC8vIEhvYXJkaW5nIGVyb2RlcyB0cnVzdCBhbW9uZyBuZWlnaGJvcnMgbm90IGludmVzdGVkIGluIHRoaXMgcm91bmRcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5nZXROZWlnaGJvcnMoKSkge1xuICAgICAgY29uc3QgZHJvcCA9IHIuaW52ZXN0ZWRUaGlzUm91bmQgPyAzIDogODtcbiAgICAgIHIudHJ1c3QgPSBNYXRoLm1heCg1LCByLnRydXN0IC0gZHJvcCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVNdWx0aXBsaWVyKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY29tbWl0Um91bmQoKTogUm91bmRTdW1tYXJ5IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuXG4gICAgLy8gQW55IGxlZnRvdmVyIHVuc3BlbnQgYnVkZ2V0IGlzIGF1dG9tYXRpY2FsbHkgaG9hcmRlZFxuICAgIGlmICh0aGlzLmJ1ZGdldCA+IDApIHtcbiAgICAgIGNvbnN0IGxlZnRvdmVyID0gdGhpcy5idWRnZXQ7XG4gICAgICB0aGlzLmhvYXJkZWRUaGlzUm91bmQgKz0gbGVmdG92ZXI7XG4gICAgICB0aGlzLmJ1ZGdldCA9IDA7XG4gICAgICBpZiAobGVmdG92ZXIgPj0gMjApIHtcbiAgICAgICAgZm9yIChjb25zdCByIG9mIHRoaXMuZ2V0TmVpZ2hib3JzKCkpIHtcbiAgICAgICAgICBpZiAoIXIuaW52ZXN0ZWRUaGlzUm91bmQpIHtcbiAgICAgICAgICAgIHIudHJ1c3QgPSBNYXRoLm1heCg1LCByLnRydXN0IC0gNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZXZlbnRzOiBSb3VuZEV2ZW50W10gPSBbXTtcbiAgICBjb25zdCBuZWlnaGJvcnMgPSB0aGlzLmdldE5laWdoYm9ycygpO1xuXG4gICAgLy8gUmVzZXQgcGVyLXJvdW5kIHZpc3VhbCBtYXJrZXJzXG4gICAgZm9yIChjb25zdCByIG9mIG5laWdoYm9ycykge1xuICAgICAgci5zaXBob25lZFRoaXNSb3VuZCA9IGZhbHNlO1xuICAgICAgci5zaGllbGRlZFRoaXNSb3VuZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFJlY2lwcm9jYWwgdHJ1c3QgZHJpZnQ6IG5lZ2xlY3RlZCByZWdpb25zIGRyaWZ0IHNsaWdodGx5IGRvd247IGFsbGllZCByZWdpb25zIHN0YWJpbGl6ZVxuICAgIGZvciAoY29uc3QgciBvZiBuZWlnaGJvcnMpIHtcbiAgICAgIGlmICghci5pbnZlc3RlZFRoaXNSb3VuZCAmJiByLnRydXN0IDwgNzApIHtcbiAgICAgICAgci50cnVzdCA9IE1hdGgubWF4KDUsIHIudHJ1c3QgLSA0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU11bHRpcGxpZXIoKTtcblxuICAgIC8vIDEuIENvbXB1dGUgQ29vcGVyYXRpdmUgRGl2aWRlbmQgdnMuIEhvYXJkIEdhaW5cbiAgICBjb25zdCBiYXNlT3V0cHV0ID0gNTU7XG4gICAgY29uc3QgY29vcFJldHVybiA9IE1hdGgucm91bmQoYmFzZU91dHB1dCAqIHRoaXMuZ2xvYmFsTXVsdGlwbGllcik7XG4gICAgY29uc3QgaG9hcmRHYWluID0gdGhpcy5ob2FyZGVkVGhpc1JvdW5kO1xuXG4gICAgLy8gMi4gQ2hlY2sgRGlzZ3J1bnRsZWQgTmVpZ2hib3IgU2lwaG9uaW5nIChUcnVzdCA8IDM1KVxuICAgIGxldCBzaXBob25Mb3NzID0gMDtcbiAgICBjb25zdCBkaXNncnVudGxlZCA9IG5laWdoYm9ycy5maWx0ZXIoKHIpID0+IHIudHJ1c3QgPCAzNSk7XG4gICAgZm9yIChjb25zdCByIG9mIGRpc2dydW50bGVkKSB7XG4gICAgICBjb25zdCBzdG9sZW4gPSBNYXRoLnJvdW5kKDE4ICsgKDM1IC0gci50cnVzdCkgKiAwLjkpO1xuICAgICAgc2lwaG9uTG9zcyArPSBzdG9sZW47XG4gICAgICByLnNpcGhvbmVkVGhpc1JvdW5kID0gdHJ1ZTtcbiAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ3dhcm5pbmcnLFxuICAgICAgICBoZWFkbGluZTogYCR7ci5uYW1lfSBTaXBob25lZCAtJHtzdG9sZW59IFByb3NwZXJpdHkhYCxcbiAgICAgICAgZGV0YWlsOiBgRGlzZ3J1bnRsZWQgbmVpZ2hib3IgKCR7ci50cnVzdH0lIHRydXN0KSBkaXZlcnRlZCB0cmFkZSByb3V0ZXMuYCxcbiAgICAgICAgcmVnaW9uSWQ6IHIuaWQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBDaGVjayBTY2hlZHVsZWQgR2xvYmFsL1JlZ2lvbmFsIFNob2NrIEV2ZW50c1xuICAgIGxldCBkaXNhc3RlclByZXZlbnRlZCA9IGZhbHNlO1xuICAgIGxldCBkaXNhc3RlclJlZ2lvbklkOiBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGRpc2FzdGVyTmFtZTogc3RyaW5nIHwgdW5kZWZpbmVkO1xuICAgIGxldCBkaXNhc3RlclBlbmFsdHkgPSAwO1xuXG4gICAgY29uc3Qgc2hvY2sgPSBTSE9DS19FVkVOVFMuZmluZCgocykgPT4gcy5yb3VuZCA9PT0gdGhpcy5yb3VuZCk7XG4gICAgaWYgKHNob2NrKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFJlZ2lvbihzaG9jay50YXJnZXRJZCk7XG4gICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgIGRpc2FzdGVyUmVnaW9uSWQgPSB0YXJnZXQuaWQ7XG4gICAgICAgIGRpc2FzdGVyTmFtZSA9IHNob2NrLm5hbWU7XG4gICAgICAgIGNvbnN0IGVkdWNhdGVkTmVpZ2hib3JzID0gbmVpZ2hib3JzLmZpbHRlcigobikgPT4gbi5lZHVjYXRpb24gPj0gMikubGVuZ3RoO1xuICAgICAgICBjb25zdCBoYXNBdXRvUmVjb3ZlcnkgPSB0YXJnZXQuZWR1Y2F0aW9uID49IDIgfHwgZWR1Y2F0ZWROZWlnaGJvcnMgPj0gMztcblxuICAgICAgICBpZiAoaGFzQXV0b1JlY292ZXJ5KSB7XG4gICAgICAgICAgZGlzYXN0ZXJQcmV2ZW50ZWQgPSB0cnVlO1xuICAgICAgICAgIHRhcmdldC5zaGllbGRlZFRoaXNSb3VuZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5kaXNhc3RlcnNSZWNvdmVyZWQgKz0gMTtcbiAgICAgICAgICBjb25zdCByZXNpbGllbmNlQm9udXMgPSBNYXRoLnJvdW5kKDI4ICogdGhpcy5nbG9iYWxNdWx0aXBsaWVyKTtcbiAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAncG9zaXRpdmUnLFxuICAgICAgICAgICAgaGVhZGxpbmU6IGBBdXRvLVJlY292ZXJ5IFNoaWVsZGVkICR7dGFyZ2V0Lm5hbWV9IWAsXG4gICAgICAgICAgICBkZXRhaWw6IGBBZHZhbmNlZCBFZHVjYXRpb24gbmV1dHJhbGl6ZWQgJHtzaG9jay5uYW1lfSAoKyR7cmVzaWxpZW5jZUJvbnVzfSByZXNpbGllbmNlKS5gLFxuICAgICAgICAgICAgcmVnaW9uSWQ6IHRhcmdldC5pZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBkaXNhc3RlclBlbmFsdHkgPSAtcmVzaWxpZW5jZUJvbnVzOyAvLyBuZWdhdGl2ZSBwZW5hbHR5ID0gYm9udXNcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkaXNhc3RlclBlbmFsdHkgPSA0NTtcbiAgICAgICAgICB0YXJnZXQudHJ1c3QgPSBNYXRoLm1heCgxMCwgdGFyZ2V0LnRydXN0IC0gOCk7XG4gICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ3dhcm5pbmcnLFxuICAgICAgICAgICAgaGVhZGxpbmU6IGAke3Nob2NrLm5hbWV9IEhpdCAke3RhcmdldC5uYW1lfSFgLFxuICAgICAgICAgICAgZGV0YWlsOiBgTG9zdCAtJHtkaXNhc3RlclBlbmFsdHl9IFByb3NwZXJpdHkuIFVwZ3JhZGUgRWR1Y2F0aW9uIHRvIFRpZXIgMiBmb3IgQXV0by1SZWNvdmVyeS5gLFxuICAgICAgICAgICAgcmVnaW9uSWQ6IHRhcmdldC5pZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEFwcGx5IG5ldCBwcm9zcGVyaXR5XG4gICAgY29uc3QgbmV0RGVsdGEgPSBNYXRoLm1heCgxMCwgY29vcFJldHVybiArIGhvYXJkR2FpbiAtIHNpcGhvbkxvc3MgLSBkaXNhc3RlclBlbmFsdHkpO1xuICAgIHRoaXMucHJvc3Blcml0eSArPSBuZXREZWx0YTtcblxuICAgIC8vIFplcm8tc3VtIGJhc2VsaW5lIHByb2dyZXNzaW9uIChzdGFnbmFudCAxLjB4IGhvYXJkaW5nIHdpdGggb2NjYXNpb25hbCBmcmljdGlvbilcbiAgICBjb25zdCBiYXNlbGluZUdhaW4gPSBzaG9jayA/IDM4IDogNjI7XG4gICAgdGhpcy56ZXJvU3VtQmFzZWxpbmUgKz0gYmFzZWxpbmVHYWluO1xuXG4gICAgdGhpcy5wcm9zcGVyaXR5SGlzdG9yeS5wdXNoKHRoaXMucHJvc3Blcml0eSk7XG4gICAgdGhpcy5iYXNlbGluZUhpc3RvcnkucHVzaCh0aGlzLnplcm9TdW1CYXNlbGluZSk7XG5cbiAgICAvLyA1LiBDaGVjayBQbGFuZXRhcnkgQXNjZW5zaW9uIE1pbGVzdG9uZXNcbiAgICBjb25zdCBuZXdseVVubG9ja2VkOiBBc2NlbnNpb25NaWxlc3RvbmVbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1pbGVzdG9uZXMpIHtcbiAgICAgIGlmICghbS51bmxvY2tlZCAmJiB0aGlzLmdsb2JhbE11bHRpcGxpZXIgPj0gbS5yZXFNdWx0aXBsaWVyKSB7XG4gICAgICAgIG0udW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICBtLnVubG9ja2VkUm91bmQgPSB0aGlzLnJvdW5kO1xuICAgICAgICBuZXdseVVubG9ja2VkLnB1c2gobSk7XG4gICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICB0eXBlOiAnYXNjZW5kJyxcbiAgICAgICAgICBoZWFkbGluZTogYEFzY2Vuc2lvbiBVbmxvY2tlZDogJHttLm5hbWV9IWAsXG4gICAgICAgICAgZGV0YWlsOiBgR2xvYmFsIGNvb3BlcmF0aW9uIHJlYWNoZWQgJHt0aGlzLmdsb2JhbE11bHRpcGxpZXIudG9GaXhlZCgyKX1cdTAwRDcgKCske20uYm9udXNNdWx0aXBsaWVyLnRvRml4ZWQoMil9XHUwMEQ3IHBlcm1hbmVudCBib29zdCkuYCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChuZXdseVVubG9ja2VkLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMucmVjb21wdXRlTXVsdGlwbGllcigpO1xuICAgIH1cblxuICAgIC8vIEFkZCBkZWZhdWx0IGNvb3BlcmF0aXZlIHN1bW1hcnkgaWYgbm8gc3BlY2lhbCBldmVudHMgZmlyZWRcbiAgICBpZiAoZXZlbnRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICB0eXBlOiAncG9zaXRpdmUnLFxuICAgICAgICBoZWFkbGluZTogYFJvdW5kICR7dGhpcy5yb3VuZH0gQ29tcG91bmRlZDogKyR7bmV0RGVsdGF9IFByb3NwZXJpdHlgLFxuICAgICAgICBkZXRhaWw6IGBHbG9iYWwgTXVsdGlwbGllciBhdCAke3RoaXMuZ2xvYmFsTXVsdGlwbGllci50b0ZpeGVkKDIpfVx1MDBENyBcdTIwMjIgUmVjaXByb2NhbCBUcnVzdCAke3RoaXMuZ2V0R2xvYmFsVHJ1c3QoKX0lLmAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBzdW1tYXJ5OiBSb3VuZFN1bW1hcnkgPSB7XG4gICAgICByb3VuZDogdGhpcy5yb3VuZCxcbiAgICAgIGNvb3BSZXR1cm4sXG4gICAgICBob2FyZEdhaW4sXG4gICAgICBzaXBob25Mb3NzLFxuICAgICAgZGlzYXN0ZXJQcmV2ZW50ZWQsXG4gICAgICBkaXNhc3RlclJlZ2lvbklkLFxuICAgICAgZGlzYXN0ZXJOYW1lLFxuICAgICAgbmV3bHlVbmxvY2tlZE1pbGVzdG9uZXM6IG5ld2x5VW5sb2NrZWQsXG4gICAgICBldmVudHMsXG4gICAgICBuZXREZWx0YSxcbiAgICB9O1xuICAgIHRoaXMubGFzdFN1bW1hcnkgPSBzdW1tYXJ5O1xuXG4gICAgLy8gNi4gQWR2YW5jZSBSb3VuZCBvciBGaW5pc2ggU2ltdWxhdGlvblxuICAgIGZvciAoY29uc3QgciBvZiBuZWlnaGJvcnMpIHtcbiAgICAgIHIuaW52ZXN0ZWRUaGlzUm91bmQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5ob2FyZGVkVGhpc1JvdW5kID0gMDtcblxuICAgIGlmICh0aGlzLnJvdW5kID49IHRoaXMubWF4Um91bmRzKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmJ1ZGdldCA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm91bmQgKz0gMTtcbiAgICAgIC8vIE5leHQgcm91bmQgYnVkZ2V0IGdyb3dzIHNtb290aGx5IHdpdGggeW91ciBtdWx0aXBsaWVyIHNvIGxhdGUtZ2FtZSBmZWVscyBlbXBvd2VyaW5nXG4gICAgICB0aGlzLmJ1ZGdldCA9IE1hdGgubWluKDI2MCwgTWF0aC5yb3VuZCg5NSArICh0aGlzLmdsb2JhbE11bHRpcGxpZXIgLSAxKSAqIDMyKSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHN1bW1hcnk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltdWxhdGlvblNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgbWF4Um91bmRzOiB0aGlzLm1heFJvdW5kcyxcbiAgICAgIGJ1ZGdldDogdGhpcy5idWRnZXQsXG4gICAgICBob2FyZGVkVGhpc1JvdW5kOiB0aGlzLmhvYXJkZWRUaGlzUm91bmQsXG4gICAgICBwcm9zcGVyaXR5OiB0aGlzLnByb3NwZXJpdHksXG4gICAgICB6ZXJvU3VtQmFzZWxpbmU6IHRoaXMuemVyb1N1bUJhc2VsaW5lLFxuICAgICAgZ2xvYmFsTXVsdGlwbGllcjogdGhpcy5nbG9iYWxNdWx0aXBsaWVyLFxuICAgICAgcGVha011bHRpcGxpZXI6IHRoaXMucGVha011bHRpcGxpZXIsXG4gICAgICBnbG9iYWxUcnVzdDogdGhpcy5nZXRHbG9iYWxUcnVzdCgpLFxuICAgICAgZGlzYXN0ZXJzUmVjb3ZlcmVkOiB0aGlzLmRpc2FzdGVyc1JlY292ZXJlZCxcbiAgICAgIHNlbGVjdGVkUmVnaW9uSWQ6IHRoaXMuc2VsZWN0ZWRSZWdpb25JZCxcbiAgICAgIHJlZ2lvbnM6IHRoaXMucmVnaW9ucy5tYXAoKHIpID0+ICh7IC4uLnIgfSkpLFxuICAgICAgbWlsZXN0b25lczogdGhpcy5taWxlc3RvbmVzLm1hcCgobSkgPT4gKHsgLi4ubSB9KSksXG4gICAgICBwcm9zcGVyaXR5SGlzdG9yeTogWy4uLnRoaXMucHJvc3Blcml0eUhpc3RvcnldLFxuICAgICAgYmFzZWxpbmVIaXN0b3J5OiBbLi4udGhpcy5iYXNlbGluZUhpc3RvcnldLFxuICAgICAgbGFzdFN1bW1hcnk6IHRoaXMubGFzdFN1bW1hcnksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUGlsbGFyVHlwZSwgUm91bmRTdW1tYXJ5LCBTaW11bGF0aW9uU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGdldFRydXN0TGFiZWwsIGdldFRydXN0VGllciwgSE9BUkRfQ0hVTkssIFBJTExBUl9DT1NUUyB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RSZWdpb246IChyZWdpb25JZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkludmVzdDogKHJlZ2lvbklkOiBzdHJpbmcsIHBpbGxhcjogUGlsbGFyVHlwZSkgPT4gdm9pZDtcbiAgb25Ib2FyZDogKCkgPT4gdm9pZDtcbiAgb25Db21taXRSb3VuZDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIGh1ZFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGVscE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3Zlck1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFN0YWNrOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFJvdW5kOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNdWx0aXBsaWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQcm9zcGVyaXR5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUcnVzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQnVkZ2V0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlZ2lvblRhYnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlbFJlZ2lvbk5hbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlbFJlZ2lvblRydXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWxSZWdpb25TcGVjOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bldhdGVyOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NZWRpY2luZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRWR1Y2F0aW9uOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ib2FyZDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29tbWl0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VIZWxwOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGlwc1dhdGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaXBzTWVkaWNpbmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBpcHNFZHVjYXRpb246IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYXNjZW5zaW9uTGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hhcnRDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGNoYXJ0Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgcHJpdmF0ZSBjdXJyZW50U2VsZWN0ZWRJZCA9ICdhcXVhcmlhJztcbiAgcHJpdmF0ZSBzaG93ZWRGaXJzdFJvdW5kVGlwID0gZmFsc2U7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgdGhpcy5odWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5oZWxwTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscC1tb2RhbCcpITtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItbW9kYWwnKSE7XG4gICAgdGhpcy50b2FzdFN0YWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbnRlci10b2FzdC1zdGFjaycpITtcblxuICAgIHRoaXMuaHVkUm91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykhO1xuICAgIHRoaXMuaHVkTXVsdGlwbGllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbXVsdGlwbGllcicpITtcbiAgICB0aGlzLmh1ZFByb3NwZXJpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb3NwZXJpdHknKSE7XG4gICAgdGhpcy5odWRUcnVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdHJ1c3QnKSE7XG4gICAgdGhpcy5odWRCdWRnZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJ1ZGdldCcpITtcblxuICAgIHRoaXMucmVnaW9uVGFicyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWdpb24tdGFicycpITtcbiAgICB0aGlzLnNlbFJlZ2lvbk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLXJlZ2lvbi1uYW1lJykhO1xuICAgIHRoaXMuc2VsUmVnaW9uVHJ1c3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLXJlZ2lvbi10cnVzdCcpITtcbiAgICB0aGlzLnNlbFJlZ2lvblNwZWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsLXJlZ2lvbi1zcGVjJykhO1xuXG4gICAgdGhpcy5idG5XYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2F0ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk1lZGljaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tZWRpY2luZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuRWR1Y2F0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHVjYXRpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkhvYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ob2FyZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQ29tbWl0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbW1pdC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkhlbHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQ2xvc2VIZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucGlwc1dhdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpcHMtd2F0ZXInKSE7XG4gICAgdGhpcy5waXBzTWVkaWNpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlwcy1tZWRpY2luZScpITtcbiAgICB0aGlzLnBpcHNFZHVjYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlwcy1lZHVjYXRpb24nKSE7XG5cbiAgICB0aGlzLmFzY2Vuc2lvbkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXNjZW5zaW9uLWxpc3QnKSE7XG4gICAgdGhpcy5jaGFydENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9zcGVyaXR5LWNoYXJ0JykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5jaGFydEN0eCA9IHRoaXMuY2hhcnRDYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSB0byBzdGFydCBjbGVhbmx5IG9uIG1vYmlsZVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5XYXRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSW52ZXN0KHRoaXMuY3VycmVudFNlbGVjdGVkSWQsICd3YXRlcicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTWVkaWNpbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkludmVzdCh0aGlzLmN1cnJlbnRTZWxlY3RlZElkLCAnbWVkaWNpbmUnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkVkdWNhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSW52ZXN0KHRoaXMuY3VycmVudFNlbGVjdGVkSWQsICdlZHVjYXRpb24nKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkhvYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ib2FyZCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQ29tbWl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Db21taXRSb3VuZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRJY29uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQ2xvc2VIZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5oZWxwTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmhlbHBNb2RhbCkge1xuICAgICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5QWdhaW4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZEljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VIZWxwSWZPcGVuKCk6IHZvaWQge1xuICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTZWxlY3RlZElkID0gc25hcC5zZWxlY3RlZFJlZ2lvbklkO1xuXG4gICAgLy8gU2NyZWVuIHZpc2liaWxpdHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgc25hcC5yb3VuZCA9PT0gMSAmJiAhdGhpcy5zaG93ZWRGaXJzdFJvdW5kVGlwKSB7XG4gICAgICB0aGlzLnNob3dlZEZpcnN0Um91bmRUaXAgPSB0cnVlO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICdpbmZvJyxcbiAgICAgICAgJ1JvdW5kIDEgVGlwOiBJbnZlc3QgaW4gYSBuZWlnaGJvclx1MjAxOXMgV2F0ZXIsIE1lZGljaW5lLCBvciBFZHVjYXRpb25cdTIwMTRvciBIb2FyZCBsb2NhbGx5XHUyMDE0dGhlbiBjbGljayBDb21taXQgUm91bmQhJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2hvd2VkRmlyc3RSb3VuZFRpcCA9IGZhbHNlO1xuICAgICAgdGhpcy50b2FzdFN0YWNrLmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRvcCBzdGF0c1xuICAgIHRoaXMuaHVkUm91bmQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJvdW5kfSAvICR7c25hcC5tYXhSb3VuZHN9YDtcbiAgICB0aGlzLmh1ZE11bHRpcGxpZXIudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbE11bHRpcGxpZXIudG9GaXhlZCgyKX1cdTAwRDdgO1xuICAgIHRoaXMuaHVkUHJvc3Blcml0eS50ZXh0Q29udGVudCA9IGAke3NuYXAucHJvc3Blcml0eS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5odWRUcnVzdC50ZXh0Q29udGVudCA9IGAke3NuYXAuZ2xvYmFsVHJ1c3R9JWA7XG4gICAgdGhpcy5odWRCdWRnZXQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJ1ZGdldH0gQ1JgO1xuXG4gICAgLy8gUmVnaW9uIHRhYnNcbiAgICBjb25zdCBuZWlnaGJvcnMgPSBzbmFwLnJlZ2lvbnMuZmlsdGVyKChyKSA9PiAhci5pc1BsYXllcik7XG4gICAgdGhpcy5yZWdpb25UYWJzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgciBvZiBuZWlnaGJvcnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY29uc3QgaXNEaXNncnVudGxlZCA9IHIudHJ1c3QgPCAzNTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgcmVnaW9uLXRhYiR7ci5pZCA9PT0gc25hcC5zZWxlY3RlZFJlZ2lvbklkID8gJyBhY3RpdmUnIDogJyd9JHtpc0Rpc2dydW50bGVkID8gJyBkaXNncnVudGxlZCcgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gci5uYW1lLnNsaWNlKDAsIDQpO1xuICAgICAgYnRuLnRpdGxlID0gYCR7ci5uYW1lfSAoJHtyLnRydXN0fSUgVHJ1c3QpYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0UmVnaW9uKHIuaWQpKTtcbiAgICAgIHRoaXMucmVnaW9uVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIFNlbGVjdGVkIHJlZ2lvbiBkZXRhaWxzXG4gICAgY29uc3Qgc2VsID0gbmVpZ2hib3JzLmZpbmQoKHIpID0+IHIuaWQgPT09IHNuYXAuc2VsZWN0ZWRSZWdpb25JZCkgfHwgbmVpZ2hib3JzWzBdO1xuICAgIGlmIChzZWwpIHtcbiAgICAgIHRoaXMuc2VsUmVnaW9uTmFtZS50ZXh0Q29udGVudCA9IHNlbC5uYW1lO1xuICAgICAgdGhpcy5zZWxSZWdpb25OYW1lLnN0eWxlLmNvbG9yID0gc2VsLmNvbG9ySGV4O1xuICAgICAgY29uc3QgdGllciA9IGdldFRydXN0VGllcihzZWwudHJ1c3QpO1xuICAgICAgdGhpcy5zZWxSZWdpb25UcnVzdC50ZXh0Q29udGVudCA9IGAke3NlbC50cnVzdH0lICR7Z2V0VHJ1c3RMYWJlbChzZWwudHJ1c3QpfWA7XG4gICAgICB0aGlzLnNlbFJlZ2lvblRydXN0LmNsYXNzTmFtZSA9IGB0cnVzdC1iYWRnZSB0cnVzdC0ke3RpZXJ9YDtcbiAgICAgIHRoaXMuc2VsUmVnaW9uU3BlYy50ZXh0Q29udGVudCA9IHNlbC5zcGVjaWFsdHk7XG5cbiAgICAgIHRoaXMucmVuZGVyUGlwcyh0aGlzLnBpcHNXYXRlciwgc2VsLndhdGVyLCAnd2F0ZXInKTtcbiAgICAgIHRoaXMucmVuZGVyUGlwcyh0aGlzLnBpcHNNZWRpY2luZSwgc2VsLm1lZGljaW5lLCAnbWVkaWNpbmUnKTtcbiAgICAgIHRoaXMucmVuZGVyUGlwcyh0aGlzLnBpcHNFZHVjYXRpb24sIHNlbC5lZHVjYXRpb24sICdlZHVjYXRpb24nKTtcblxuICAgICAgdGhpcy5idG5XYXRlci5kaXNhYmxlZCA9IHNuYXAuYnVkZ2V0IDwgUElMTEFSX0NPU1RTLndhdGVyIHx8IHNlbC53YXRlciA+PSAzO1xuICAgICAgdGhpcy5idG5NZWRpY2luZS5kaXNhYmxlZCA9IHNuYXAuYnVkZ2V0IDwgUElMTEFSX0NPU1RTLm1lZGljaW5lIHx8IHNlbC5tZWRpY2luZSA+PSAzO1xuICAgICAgdGhpcy5idG5FZHVjYXRpb24uZGlzYWJsZWQgPSBzbmFwLmJ1ZGdldCA8IFBJTExBUl9DT1NUUy5lZHVjYXRpb24gfHwgc2VsLmVkdWNhdGlvbiA+PSAzO1xuICAgICAgdGhpcy5idG5Ib2FyZC5kaXNhYmxlZCA9IHNuYXAuYnVkZ2V0IDwgSE9BUkRfQ0hVTks7XG4gICAgfVxuXG4gICAgLy8gQ29tbWl0IGJ1dHRvbiBjb3B5XG4gICAgdGhpcy5idG5Db21taXQudGV4dENvbnRlbnQgPVxuICAgICAgc25hcC5yb3VuZCA+PSBzbmFwLm1heFJvdW5kcyA/ICdDb21taXQgRmluYWwgUm91bmQgXHUyNUI2JyA6IGBDb21taXQgUm91bmQgJHtzbmFwLnJvdW5kfSBcdTI1QjZgO1xuXG4gICAgLy8gQXNjZW5zaW9uIG1pbGVzdG9uZXMgc3RyaXBcbiAgICB0aGlzLmFzY2Vuc2lvbkxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIHNuYXAubWlsZXN0b25lcykge1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2hpcC5jbGFzc05hbWUgPSBgbWlsZXN0b25lLWNoaXAke20udW5sb2NrZWQgPyAnIHVubG9ja2VkJyA6ICcnfWA7XG4gICAgICBjaGlwLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cIm0tbmFtZVwiPiR7bS5zaG9ydE5hbWV9PC9zcGFuPjxzcGFuIGNsYXNzPVwibS1yZXFcIj4ke20udW5sb2NrZWQgPyAnT05MSU5FJyA6IGAke20ucmVxTXVsdGlwbGllci50b0ZpeGVkKDEpfVx1MDBEN2B9PC9zcGFuPmA7XG4gICAgICB0aGlzLmFzY2Vuc2lvbkxpc3QuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfVxuXG4gICAgLy8gU2hhcmVkLVByb3NwZXJpdHkgQ3VydmUgY2hhcnRcbiAgICB0aGlzLmRyYXdQcm9zcGVyaXR5Q2hhcnQoc25hcC5wcm9zcGVyaXR5SGlzdG9yeSwgc25hcC5iYXNlbGluZUhpc3RvcnkpO1xuXG4gICAgLy8gR2FtZSBPdmVyIHJlcG9ydFxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5yZW5kZXJHYW1lT3ZlcihzbmFwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBpcHMoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgZmlsbGVkOiBudW1iZXIsIHBpbGxhcjogUGlsbGFyVHlwZSk6IHZvaWQge1xuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGlwLmNsYXNzTmFtZSA9IGB0aWVyLXBpcCR7aSA8IGZpbGxlZCA/IGAgZmlsbGVkLSR7cGlsbGFyfWAgOiAnJ31gO1xuICAgICAgY29udGFpbmVyLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dSb3VuZFN1bW1hcnkoc3VtbWFyeTogUm91bmRTdW1tYXJ5KTogdm9pZCB7XG4gICAgY29uc3QgcHJpbWFyeSA9IHN1bW1hcnkuZXZlbnRzWzBdO1xuICAgIGlmICghcHJpbWFyeSkgcmV0dXJuO1xuICAgIGNvbnN0IGV4dHJhID0gc3VtbWFyeS5ldmVudHMubGVuZ3RoID4gMSA/IGAgXHUyMDIyICR7c3VtbWFyeS5ldmVudHNbMV0uaGVhZGxpbmV9YCA6ICcnO1xuICAgIHRoaXMuc2hvd1RvYXN0KHByaW1hcnkudHlwZSwgYCR7cHJpbWFyeS5oZWFkbGluZX0gXHUyMDE0ICR7cHJpbWFyeS5kZXRhaWx9JHtleHRyYX1gKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QodHlwZTogJ3Bvc2l0aXZlJyB8ICd3YXJuaW5nJyB8ICdhc2NlbmQnIHwgJ2luZm8nLCBtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0U3RhY2suaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjb25zdCBjbHMgPVxuICAgICAgdHlwZSA9PT0gJ3Bvc2l0aXZlJ1xuICAgICAgICA/ICcgZXZlbnQtcG9zaXRpdmUnXG4gICAgICAgIDogdHlwZSA9PT0gJ3dhcm5pbmcnXG4gICAgICAgICAgPyAnIGV2ZW50LXdhcm5pbmcnXG4gICAgICAgICAgOiB0eXBlID09PSAnYXNjZW5kJ1xuICAgICAgICAgICAgPyAnIGV2ZW50LWFzY2VuZCdcbiAgICAgICAgICAgIDogJyc7XG4gICAgZWwuY2xhc3NOYW1lID0gYHRvYXN0LWJhbm5lciR7Y2xzfWA7XG4gICAgZWwuaW5uZXJIVE1MID0gYDxzcGFuPiR7bWVzc2FnZX08L3NwYW4+PGJ1dHRvbiBjbGFzcz1cInRvYXN0LWNsb3NlXCIgYXJpYS1sYWJlbD1cIkRpc21pc3NcIj5PSzwvYnV0dG9uPmA7XG4gICAgY29uc3QgY2xvc2VCdG4gPSBlbC5xdWVyeVNlbGVjdG9yKCcudG9hc3QtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBjbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudG9hc3RTdGFjay5hcHBlbmRDaGlsZChlbCk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChlbC5wYXJlbnROb2RlKSBlbC5yZW1vdmUoKTtcbiAgICB9LCA2NTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb3NwZXJpdHlDaGFydChjb29wOiBudW1iZXJbXSwgYmFzZWxpbmU6IG51bWJlcltdKTogdm9pZCB7XG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5jaGFydENhbnZhcztcbiAgICBjb25zdCBjdHggPSB0aGlzLmNoYXJ0Q3R4O1xuICAgIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFkTCA9IDEwO1xuICAgIGNvbnN0IHBhZFIgPSAxNDtcbiAgICBjb25zdCBwYWRUID0gMTQ7XG4gICAgY29uc3QgcGFkQiA9IDE2O1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgY29uc3QgbWF4VmFsID0gTWF0aC5tYXgoMjIwLCAuLi5jb29wLCAuLi5iYXNlbGluZSkgKiAxLjE7XG4gICAgY29uc3QgbWluVmFsID0gODA7XG4gICAgY29uc3QgcG9pbnRzID0gTWF0aC5tYXgoMiwgY29vcC5sZW5ndGgpO1xuXG4gICAgLy8gU3VidGxlIGhvcml6b250YWwgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBwYWRUICsgKHBsb3RIICogaSkgLyAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odyAtIHBhZFIsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHRvWCA9IChpZHg6IG51bWJlcikgPT5cbiAgICAgIGNvb3AubGVuZ3RoIDw9IDEgPyBwYWRMIDogcGFkTCArIChpZHggLyAocG9pbnRzIC0gMSkpICogcGxvdFc7XG4gICAgY29uc3QgdG9ZID0gKHZhbDogbnVtYmVyKSA9PlxuICAgICAgcGFkVCArIHBsb3RIIC0gKCh2YWwgLSBtaW5WYWwpIC8gKG1heFZhbCAtIG1pblZhbCkpICogcGxvdEg7XG5cbiAgICAvLyAxLiBaZXJvLVN1bSBIb2FyZGluZyBCYXNlbGluZSAoZGFzaGVkIGNvcmFsIGxpbmUpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGJhc2VsaW5lLmZvckVhY2goKHYsIGkpID0+IHtcbiAgICAgIGNvbnN0IHggPSB0b1goaSk7XG4gICAgICBjb25zdCB5ID0gdG9ZKHYpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBDb29wZXJhdGl2ZSBDdXJ2ZSBGaWxsZWQgQXJlYVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgaCAtIHBhZEIpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4zNiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzNCwgMjExLCAyMzgsIDAuMDIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvb3AuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgICAgY29uc3QgeCA9IHRvWChpKTtcbiAgICAgIGNvbnN0IHkgPSB0b1kodik7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHgubGluZVRvKHRvWChjb29wLmxlbmd0aCAtIDEpLCBoIC0gcGFkQik7XG4gICAgY3R4LmxpbmVUbyh0b1goMCksIGggLSBwYWRCKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDMuIENvb3BlcmF0aXZlIEN1cnZlIEJyaWdodCBTdHJva2VcbiAgICBjb25zdCBzdHJva2VHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHBhZEwsIDAsIHcgLSBwYWRSLCAwKTtcbiAgICBzdHJva2VHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzIyZDNlZScpO1xuICAgIHN0cm9rZUdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgJyMzNGQzOTknKTtcbiAgICBzdHJva2VHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2ZiYmYyNCcpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZUdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvb3AuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgICAgY29uc3QgeCA9IHRvWChpKTtcbiAgICAgIGNvbnN0IHkgPSB0b1kodik7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFbmQgZG90c1xuICAgIGNvbnN0IGxhc3RYID0gdG9YKGNvb3AubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgbGFzdFkgPSB0b1koY29vcFtjb29wLmxlbmd0aCAtIDFdKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGxhc3RYLCBsYXN0WSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBeGlzIGxhYmVsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dChgUiR7Y29vcC5sZW5ndGggLSAxfWAsIHcgLSAyNiwgaCAtIDQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzIyZDNlZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke2Nvb3BbY29vcC5sZW5ndGggLSAxXX1gLCBwYWRMICsgMiwgMTEpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lT3ZlcihzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gc25hcC5taWxlc3RvbmVzLmZpbHRlcigobSkgPT4gbS51bmxvY2tlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHJhdGlvID0gKHNuYXAucHJvc3Blcml0eSAvIE1hdGgubWF4KDEsIHNuYXAuemVyb1N1bUJhc2VsaW5lKSkudG9GaXhlZCgyKTtcblxuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tdGl0bGUnKSE7XG4gICAgY29uc3Qgc3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3VidGl0bGUnKSE7XG4gICAgaWYgKHVubG9ja2VkQ291bnQgPT09IDMpIHtcbiAgICAgIHRpdGxlRWwudGV4dENvbnRlbnQgPSAnUGxhbmV0YXJ5IEFzY2Vuc2lvbiBBY2hpZXZlZCEnO1xuICAgICAgc3ViRWwudGV4dENvbnRlbnQgPSBgRWdvaXN0aWMgYWx0cnVpc20gdHJpdW1waGVkISBZb3VyIGNvb3BlcmF0aXZlIHdvcmxkIGdlbmVyYXRlZCAke3JhdGlvfVx1MDBENyBtb3JlIHByb3NwZXJpdHkgdGhhbiB6ZXJvLXN1bSBob2FyZGluZy5gO1xuICAgIH0gZWxzZSBpZiAoc25hcC5wcm9zcGVyaXR5ID4gc25hcC56ZXJvU3VtQmFzZWxpbmUgKiAxLjM1KSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gJ05vbi1aZXJvLVN1bSBCcmVha3Rocm91Z2ghJztcbiAgICAgIHN1YkVsLnRleHRDb250ZW50ID0gYFJlY2lwcm9jYWwgdHJ1c3Qgb3V0cGVyZm9ybWVkIGhvYXJkaW5nIGJ5ICR7cmF0aW99XHUwMEQ3LiBJbnZlc3QgZXZlbiBlYXJsaWVyIGluIEVkdWNhdGlvbiAmIFdhdGVyIHRvIHVubG9jayBhbGwgMyBJbnRlcnN0ZWxsYXIgTWlsZXN0b25lcyFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gJ1plcm8tU3VtIFN0YWduYXRpb24nO1xuICAgICAgc3ViRWwudGV4dENvbnRlbnQgPSBgSG9hcmRpbmcga2VwdCB5b3VyIG11bHRpcGxpZXIgZmxhdCAoJHtyYXRpb31cdTAwRDcgdnMgYmFzZWxpbmUpLiBUcnkgaW52ZXN0aW5nIGluIG5laWdoYm9ycycgQ2xlYW4gV2F0ZXIsIE1lZGljaW5lLCBhbmQgRWR1Y2F0aW9uIHRvIHdhdGNoIGdsb2JhbCBpbm5vdmF0aW9uIGV4cGxvZGUhYDtcbiAgICB9XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tcHJvc3Blcml0eScpIS50ZXh0Q29udGVudCA9IHNuYXAucHJvc3Blcml0eS50b0xvY2FsZVN0cmluZygpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iYXNlbGluZScpIS50ZXh0Q29udGVudCA9IHNuYXAuemVyb1N1bUJhc2VsaW5lLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLW11bHRpcGxpZXInKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBlYWtNdWx0aXBsaWVyLnRvRml4ZWQoMil9XHUwMEQ3YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tdHJ1c3QnKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmdsb2JhbFRydXN0fSUgLyAke3NuYXAuZGlzYXN0ZXJzUmVjb3ZlcmVkfSBTaG9ja3NgO1xuXG4gICAgY29uc3QgYXNjU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1hc2NlbnNpb24tc3VtbWFyeScpITtcbiAgICBjb25zdCBuYW1lcyA9IHNuYXAubWlsZXN0b25lcy5maWx0ZXIoKG0pID0+IG0udW5sb2NrZWQpLm1hcCgobSkgPT4gbS5uYW1lKTtcbiAgICBhc2NTdW1tYXJ5LnRleHRDb250ZW50ID1cbiAgICAgIG5hbWVzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBgSW50ZXJzdGVsbGFyIEdvYWxzIFVubG9ja2VkICgke25hbWVzLmxlbmd0aH0vMyk6ICR7bmFtZXMuam9pbignIFx1MjAyMiAnKX1gXG4gICAgICAgIDogJ0ludGVyc3RlbGxhciBHb2FscyBVbmxvY2tlZDogMC8zIFx1MjAxNCBCdWlsZCByZWNpcHJvY2FsIHRydXN0IHRvIGxhdW5jaCBvcmJpdGFsIHByb2plY3RzISc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFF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
