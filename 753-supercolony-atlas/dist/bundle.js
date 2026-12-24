(() => {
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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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
    bgm: "assets/audio/bgm_atlas.mp3",
    connect: "assets/audio/sfx_connect.wav",
    disconnect: "assets/audio/sfx_disconnect.wav",
    skirmish: "assets/audio/sfx_skirmish.wav",
    rain: "assets/audio/sfx_rain.wav",
    pave: "assets/audio/sfx_pave.wav",
    evolve: "assets/audio/sfx_evolve.wav",
    capture: "assets/audio/sfx_capture.wav",
    ui: "assets/audio/sfx_ui.wav",
    victory: "assets/audio/sfx_victory.wav",
    defeat: "assets/audio/sfx_defeat.wav"
  };
  var AtlasAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "supercolony_atlas_muted",
        defaultSfxMinGapMs: 75
      });
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      if (!this.loaded) return;
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/maps.ts
  var ATLAS_WIDTH = 1e3;
  var ATLAS_HEIGHT = 600;
  var SECTORS = [
    {
      id: "mediterranean",
      index: 0,
      name: "Sector I \xB7 Mediterranean Arc",
      subtitle: "Coastal citrus groves & limestone ridges. Ideal for establishing initial supercolony scent networks.",
      targetCoverage: 70,
      startingFood: 135,
      baseTrailRange: 235,
      rainInterval: 34,
      paveInterval: 46,
      landmasses: [
        {
          id: "iberian-coast",
          name: "CITRUS LITTORAL",
          biome: "coastal",
          fill: "#2b3d3e",
          stroke: "#587877",
          labelPos: { x: 245, y: 155 },
          points: [
            { x: 90, y: 170 },
            { x: 175, y: 110 },
            { x: 340, y: 105 },
            { x: 420, y: 175 },
            { x: 390, y: 315 },
            { x: 280, y: 365 },
            { x: 135, y: 340 },
            { x: 80, y: 255 }
          ]
        },
        {
          id: "provence-ridge",
          name: "LIMESTONE SCRUB",
          biome: "scrub",
          fill: "#33423c",
          stroke: "#678273",
          labelPos: { x: 565, y: 145 },
          points: [
            { x: 405, y: 155 },
            { x: 530, y: 95 },
            { x: 700, y: 120 },
            { x: 745, y: 230 },
            { x: 650, y: 320 },
            { x: 465, y: 310 },
            { x: 410, y: 245 }
          ]
        },
        {
          id: "tyrrhenian-peninsula",
          name: "HARBOR BASIN",
          biome: "urban",
          fill: "#2e3942",
          stroke: "#627687",
          labelPos: { x: 750, y: 455 },
          points: [
            { x: 560, y: 335 },
            { x: 735, y: 295 },
            { x: 895, y: 325 },
            { x: 920, y: 450 },
            { x: 825, y: 525 },
            { x: 615, y: 515 },
            { x: 515, y: 430 }
          ]
        },
        {
          id: "southern-isle",
          name: "OLIVE TERRACE",
          biome: "valley",
          fill: "#35453c",
          stroke: "#6c8976",
          labelPos: { x: 270, y: 422 },
          points: [
            { x: 165, y: 415 },
            { x: 345, y: 395 },
            { x: 445, y: 455 },
            { x: 405, y: 535 },
            { x: 210, y: 540 },
            { x: 135, y: 480 }
          ]
        }
      ],
      nodes: [
        { id: "m-hub", label: "Port Origin", x: 190, y: 245, kind: "hub", yieldFood: 4.2, coverageWeight: 10, defense: "none", defenseStrength: 0 },
        { id: "m-s1", label: "Citrus Orchard", x: 315, y: 175, kind: "sugar", yieldFood: 4.5, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "m-p1", label: "Marsh Insects", x: 275, y: 305, kind: "protein", yieldFood: 3.4, coverageWeight: 7, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "m-n1", label: "Terrace Nest", x: 445, y: 235, kind: "nest", yieldFood: 1.5, coverageWeight: 12, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "m-nat1", label: "Tapinoma Ridge", x: 575, y: 180, kind: "native", yieldFood: 3.2, coverageWeight: 11, defense: "territorial", defenseStrength: 0.55 },
        { id: "m-s2", label: "Vineyard Slope", x: 675, y: 230, kind: "sugar", yieldFood: 4.8, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "m-p2", label: "Cliff Crickets", x: 545, y: 280, kind: "protein", yieldFood: 3.8, coverageWeight: 7, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "m-n2", label: "Olive Hollow", x: 295, y: 460, kind: "nest", yieldFood: 1.6, coverageWeight: 12, defense: "none", defenseStrength: 0 },
        { id: "m-s3", label: "Fig Grove", x: 185, y: 465, kind: "sugar", yieldFood: 4, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "m-nat2", label: "Crematogaster", x: 410, y: 475, kind: "native", yieldFood: 3, coverageWeight: 10, defense: "venom", defenseStrength: 0.6 },
        { id: "m-p3", label: "Harbor Docks", x: 615, y: 400, kind: "protein", yieldFood: 4.2, coverageWeight: 8, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "m-n3", label: "Aqueduct Arch", x: 760, y: 360, kind: "nest", yieldFood: 1.8, coverageWeight: 13, defense: "none", defenseStrength: 0 },
        { id: "m-nat3", label: "Pheidole Bastion", x: 845, y: 430, kind: "native", yieldFood: 4, coverageWeight: 12, defense: "ambush", defenseStrength: 0.72 },
        { id: "m-s4", label: "Coastal Pines", x: 720, y: 485, kind: "sugar", yieldFood: 4.6, coverageWeight: 8, defense: "none", defenseStrength: 0 }
      ]
    },
    {
      id: "pacific",
      index: 1,
      name: "Sector II \xB7 Pacific Rim Corridor",
      subtitle: "Foggy redwood valleys, predatory ambush zones, and expanding coastal highways.",
      targetCoverage: 75,
      startingFood: 130,
      baseTrailRange: 225,
      rainInterval: 26,
      paveInterval: 36,
      landmasses: [
        {
          id: "redwood-north",
          name: "FOGGY REDWOODS",
          biome: "forest",
          fill: "#263b38",
          stroke: "#517a72",
          labelPos: { x: 230, y: 125 },
          points: [
            { x: 75, y: 125 },
            { x: 255, y: 80 },
            { x: 430, y: 115 },
            { x: 455, y: 245 },
            { x: 325, y: 290 },
            { x: 120, y: 265 }
          ]
        },
        {
          id: "orchard-central",
          name: "ORCHARD VALLEY",
          biome: "valley",
          fill: "#33443a",
          stroke: "#6a8a73",
          labelPos: { x: 560, y: 245 },
          points: [
            { x: 415, y: 145 },
            { x: 645, y: 100 },
            { x: 875, y: 145 },
            { x: 910, y: 295 },
            { x: 725, y: 350 },
            { x: 450, y: 330 }
          ]
        },
        {
          id: "metro-south",
          name: "METRO SPRAWL",
          biome: "urban",
          fill: "#2c3742",
          stroke: "#5e7387",
          labelPos: { x: 485, y: 505 },
          points: [
            { x: 145, y: 335 },
            { x: 440, y: 355 },
            { x: 810, y: 375 },
            { x: 870, y: 515 },
            { x: 625, y: 545 },
            { x: 215, y: 530 },
            { x: 105, y: 440 }
          ]
        }
      ],
      nodes: [
        { id: "p-hub", label: "Bay Estuary", x: 165, y: 195, kind: "hub", yieldFood: 4, coverageWeight: 9, defense: "none", defenseStrength: 0 },
        { id: "p-s1", label: "Aphid Canopy", x: 295, y: 155, kind: "sugar", yieldFood: 4.6, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "p-p1", label: "Fern Litter", x: 255, y: 250, kind: "protein", yieldFood: 3.6, coverageWeight: 6, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "p-nat1", label: "Velvety Tree Ant", x: 415, y: 185, kind: "native", yieldFood: 3.4, coverageWeight: 10, defense: "territorial", defenseStrength: 0.65 },
        { id: "p-n1", label: "Valley Culvert", x: 540, y: 160, kind: "nest", yieldFood: 1.5, coverageWeight: 11, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "p-s2", label: "Almond Grove", x: 685, y: 155, kind: "sugar", yieldFood: 5, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "p-nat2", label: "Harvester Nest", x: 810, y: 215, kind: "native", yieldFood: 3.8, coverageWeight: 11, defense: "venom", defenseStrength: 0.78 },
        { id: "p-p2", label: "Irrigation Canal", x: 655, y: 275, kind: "protein", yieldFood: 4, coverageWeight: 7, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "p-n2", label: "Foothill Creek", x: 495, y: 295, kind: "nest", yieldFood: 1.7, coverageWeight: 11, defense: "none", defenseStrength: 0 },
        { id: "p-s3", label: "Coastal Gardens", x: 190, y: 405, kind: "sugar", yieldFood: 4.2, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "p-nat3", label: "Spider Ambush", x: 345, y: 420, kind: "native", yieldFood: 3.5, coverageWeight: 10, defense: "ambush", defenseStrength: 0.72 },
        { id: "p-p3", label: "Rail Corridor", x: 495, y: 430, kind: "protein", yieldFood: 4, coverageWeight: 7, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "p-n3", label: "Botanic Park", x: 650, y: 435, kind: "nest", yieldFood: 1.8, coverageWeight: 12, defense: "none", defenseStrength: 0 },
        { id: "p-s4", label: "Avocado Hills", x: 790, y: 455, kind: "sugar", yieldFood: 5.2, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "p-nat4", label: "Fire Ant Border", x: 280, y: 500, kind: "native", yieldFood: 4, coverageWeight: 11, defense: "venom", defenseStrength: 0.85 },
        { id: "p-n4", label: "South Viaduct", x: 560, y: 510, kind: "nest", yieldFood: 1.5, coverageWeight: 10, defense: "none", defenseStrength: 0, paveCandidate: true }
      ]
    },
    {
      id: "continental",
      index: 2,
      name: "Sector III \xB7 Trans-Continental Span",
      subtitle: "Full continental logistics across monsoon river deltas, fierce native fortresses, and megacity paving.",
      targetCoverage: 80,
      startingFood: 125,
      baseTrailRange: 215,
      rainInterval: 22,
      paveInterval: 30,
      landmasses: [
        {
          id: "west-steppe",
          name: "HIGHLAND STEPPE",
          biome: "steppe",
          fill: "#38413a",
          stroke: "#758574",
          labelPos: { x: 210, y: 135 },
          points: [
            { x: 65, y: 130 },
            { x: 280, y: 85 },
            { x: 435, y: 140 },
            { x: 410, y: 315 },
            { x: 215, y: 345 },
            { x: 70, y: 260 }
          ]
        },
        {
          id: "delta-core",
          name: "MONSOON DELTA",
          biome: "coastal",
          fill: "#263a3e",
          stroke: "#4e7780",
          labelPos: { x: 545, y: 125 },
          points: [
            { x: 435, y: 105 },
            { x: 700, y: 90 },
            { x: 915, y: 155 },
            { x: 925, y: 325 },
            { x: 745, y: 355 },
            { x: 435, y: 325 }
          ]
        },
        {
          id: "megacity-basin",
          name: "MEGACITY CORE",
          biome: "urban",
          fill: "#2b3440",
          stroke: "#5b6e84",
          labelPos: { x: 530, y: 525 },
          points: [
            { x: 115, y: 365 },
            { x: 455, y: 355 },
            { x: 865, y: 365 },
            { x: 905, y: 505 },
            { x: 660, y: 550 },
            { x: 210, y: 540 },
            { x: 95, y: 455 }
          ]
        }
      ],
      nodes: [
        { id: "c-hub", label: "Delta Port", x: 500, y: 295, kind: "hub", yieldFood: 4.5, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "c-s1", label: "River Reeds", x: 375, y: 230, kind: "sugar", yieldFood: 4.6, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "c-p1", label: "Silt Flats", x: 625, y: 245, kind: "protein", yieldFood: 4, coverageWeight: 6, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "c-n1", label: "Canal Lock", x: 495, y: 175, kind: "nest", yieldFood: 1.6, coverageWeight: 9, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "c-nat1", label: "Army Ant Trail", x: 260, y: 170, kind: "native", yieldFood: 3.6, coverageWeight: 9, defense: "ambush", defenseStrength: 0.78 },
        { id: "c-s2", label: "Steppe Nectar", x: 135, y: 185, kind: "sugar", yieldFood: 5, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "c-p2", label: "Gorge Beetles", x: 210, y: 280, kind: "protein", yieldFood: 4, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "c-nat2", label: "Weaver Canopy", x: 650, y: 145, kind: "native", yieldFood: 3.8, coverageWeight: 9, defense: "territorial", defenseStrength: 0.8 },
        { id: "c-s3", label: "Mango Estate", x: 815, y: 180, kind: "sugar", yieldFood: 5.2, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "c-n2", label: "East Floodwall", x: 840, y: 285, kind: "nest", yieldFood: 1.8, coverageWeight: 10, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "c-nat3", label: "Bullet Ant Den", x: 725, y: 315, kind: "native", yieldFood: 4.2, coverageWeight: 10, defense: "venom", defenseStrength: 0.88 },
        { id: "c-n3", label: "West Overpass", x: 365, y: 395, kind: "nest", yieldFood: 1.6, coverageWeight: 9, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "c-p3", label: "Market District", x: 525, y: 420, kind: "protein", yieldFood: 4.4, coverageWeight: 7, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "c-s4", label: "Rooftop Flora", x: 675, y: 425, kind: "sugar", yieldFood: 4.8, coverageWeight: 7, defense: "none", defenseStrength: 0 },
        { id: "c-nat4", label: "Termite Mound", x: 225, y: 435, kind: "native", yieldFood: 3.8, coverageWeight: 9, defense: "territorial", defenseStrength: 0.82 },
        { id: "c-n4", label: "South Suburb", x: 165, y: 495, kind: "nest", yieldFood: 1.8, coverageWeight: 10, defense: "none", defenseStrength: 0 },
        { id: "c-nat5", label: "Urban Fire Ants", x: 815, y: 455, kind: "native", yieldFood: 4.5, coverageWeight: 10, defense: "venom", defenseStrength: 0.9 },
        { id: "c-s5", label: "Botanical Dome", x: 435, y: 505, kind: "sugar", yieldFood: 5, coverageWeight: 8, defense: "none", defenseStrength: 0 }
      ]
    },
    {
      id: "endless",
      index: 3,
      name: "Endless \xB7 Global Supercolony",
      subtitle: "Continuous expansion telemetry. Reach 100% coverage and endure escalating storms & paving for high score.",
      targetCoverage: 100,
      startingFood: 145,
      baseTrailRange: 230,
      rainInterval: 24,
      paveInterval: 34,
      endless: true,
      landmasses: [
        {
          id: "pangea-west",
          name: "WESTERN BASIN",
          biome: "forest",
          fill: "#283d3b",
          stroke: "#557d79",
          labelPos: { x: 230, y: 150 },
          points: [
            { x: 75, y: 120 },
            { x: 350, y: 85 },
            { x: 480, y: 160 },
            { x: 440, y: 470 },
            { x: 240, y: 530 },
            { x: 85, y: 420 }
          ]
        },
        {
          id: "pangea-east",
          name: "EASTERN ARCHIPELAGO",
          biome: "valley",
          fill: "#31423b",
          stroke: "#638275",
          labelPos: { x: 745, y: 150 },
          points: [
            { x: 515, y: 115 },
            { x: 880, y: 100 },
            { x: 930, y: 320 },
            { x: 865, y: 520 },
            { x: 545, y: 530 },
            { x: 495, y: 310 }
          ]
        }
      ],
      nodes: [
        { id: "e-hub", label: "Primary Nest", x: 490, y: 300, kind: "hub", yieldFood: 4.8, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "e-s1", label: "Pine Honeydew", x: 355, y: 215, kind: "sugar", yieldFood: 4.8, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "e-p1", label: "Creek Larvae", x: 355, y: 385, kind: "protein", yieldFood: 4.2, coverageWeight: 6, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "e-s2", label: "Orchard Belt", x: 635, y: 215, kind: "sugar", yieldFood: 4.8, coverageWeight: 6, defense: "none", defenseStrength: 0 },
        { id: "e-p2", label: "Harbor Cargo", x: 635, y: 385, kind: "protein", yieldFood: 4.2, coverageWeight: 6, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "e-n1", label: "North Ridge", x: 490, y: 145, kind: "nest", yieldFood: 1.8, coverageWeight: 10, defense: "none", defenseStrength: 0 },
        { id: "e-n2", label: "South Causeway", x: 490, y: 465, kind: "nest", yieldFood: 1.8, coverageWeight: 10, defense: "none", defenseStrength: 0, paveCandidate: true },
        { id: "e-nat1", label: "Woodland Ants", x: 215, y: 185, kind: "native", yieldFood: 3.8, coverageWeight: 10, defense: "territorial", defenseStrength: 0.7 },
        { id: "e-nat2", label: "Canyon Predators", x: 205, y: 425, kind: "native", yieldFood: 4, coverageWeight: 10, defense: "ambush", defenseStrength: 0.78 },
        { id: "e-nat3", label: "Coastal Stingers", x: 775, y: 185, kind: "native", yieldFood: 4, coverageWeight: 10, defense: "venom", defenseStrength: 0.78 },
        { id: "e-nat4", label: "Urban Stronghold", x: 785, y: 425, kind: "native", yieldFood: 4.2, coverageWeight: 10, defense: "territorial", defenseStrength: 0.84 },
        { id: "e-s3", label: "West Canopy", x: 135, y: 300, kind: "sugar", yieldFood: 5.2, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "e-s4", label: "East Terrace", x: 865, y: 300, kind: "sugar", yieldFood: 5.2, coverageWeight: 8, defense: "none", defenseStrength: 0 },
        { id: "e-n3", label: "Highland Relay", x: 315, y: 495, kind: "nest", yieldFood: 1.8, coverageWeight: 9, defense: "none", defenseStrength: 0 },
        { id: "e-n4", label: "Delta Relay", x: 695, y: 495, kind: "nest", yieldFood: 1.8, coverageWeight: 9, defense: "none", defenseStrength: 0 }
      ]
    }
  ];
  function getSectorById(id) {
    return SECTORS.find((s) => s.id === id) ?? SECTORS[0];
  }

  // src/hud.ts
  var AtlasHud = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    statFood = document.getElementById("stat-food");
    statFoodRate = document.getElementById("stat-food-rate");
    statCoverage = document.getElementById("stat-coverage");
    statSkirmishes = document.getElementById("stat-skirmishes");
    statResistance = document.getElementById("stat-resistance");
    hudSectorName = document.getElementById("hud-sector-name");
    hudSectorHint = document.getElementById("hud-sector-hint");
    alertBanner = document.getElementById("alert-banner");
    overlayTitle = document.getElementById("overlay-title");
    overlayGuide = document.getElementById("overlay-guide");
    overlayPause = document.getElementById("overlay-pause");
    overlayEnd = document.getElementById("overlay-end");
    sectorSelector = document.getElementById("sector-selector");
    btnStart = document.getElementById("btn-start");
    btnTitleGuide = document.getElementById("btn-title-guide");
    btnGuideClose = document.getElementById("btn-guide-close");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    btnPause = document.getElementById("btn-pause");
    btnResume = document.getElementById("btn-resume");
    btnRestartPause = document.getElementById("btn-restart-pause");
    btnMenuPause = document.getElementById("btn-menu-pause");
    endEyebrow = document.getElementById("end-eyebrow");
    endTitle = document.getElementById("end-title");
    endSubtitle = document.getElementById("end-subtitle");
    endCoverage = document.getElementById("end-coverage");
    endFood = document.getElementById("end-food");
    endScore = document.getElementById("end-score");
    btnEndPrimary = document.getElementById("btn-end-primary");
    btnEndRetry = document.getElementById("btn-end-retry");
    btnEndMenu = document.getElementById("btn-end-menu");
    evoButtons = {
      shift: document.getElementById("evo-shift"),
      mask: document.getElementById("evo-mask"),
      resilience: document.getElementById("evo-resilience")
    };
    evoCosts = {
      shift: document.getElementById("evo-shift-cost"),
      mask: document.getElementById("evo-mask-cost"),
      resilience: document.getElementById("evo-resilience-cost")
    };
    evoPips = {
      shift: document.getElementById("evo-shift-pips"),
      mask: document.getElementById("evo-mask-pips"),
      resilience: document.getElementById("evo-resilience-pips")
    };
    selectedSectorId = SECTORS[0].id;
    alertTimer = 0;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.btnStart.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onStart(this.selectedSectorId);
      });
      this.btnTitleGuide.addEventListener("click", () => {
        callbacks.onUiClick();
        this.overlayGuide.classList.remove("hidden");
      });
      this.btnHelp.addEventListener("click", () => {
        callbacks.onUiClick();
        this.overlayGuide.classList.remove("hidden");
      });
      this.btnGuideClose.addEventListener("click", () => {
        callbacks.onUiClick();
        this.overlayGuide.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        callbacks.onToggleMute();
      });
      this.btnPause.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onTogglePause();
      });
      this.btnResume.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onTogglePause();
      });
      this.btnRestartPause.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onRestart();
      });
      this.btnMenuPause.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onReturnToMenu();
      });
      this.btnEndPrimary.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onNextSector();
      });
      this.btnEndRetry.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onRestart();
      });
      this.btnEndMenu.addEventListener("click", () => {
        callbacks.onUiClick();
        callbacks.onReturnToMenu();
      });
      ["shift", "mask", "resilience"].forEach((key) => {
        this.evoButtons[key].addEventListener("click", () => {
          callbacks.onEvolve(key);
        });
      });
      if (window.matchMedia("(pointer: coarse)").matches) {
        this.hudSectorHint.textContent = "Tap or drag between nodes to link scent corridors. Tap a trail to prune.";
      }
    }
    renderSectorSelector(progress) {
      this.selectedSectorId = progress.selectedSectorId;
      this.sectorSelector.innerHTML = "";
      for (const s of SECTORS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `sector-opt${s.id === this.selectedSectorId ? " selected" : ""}`;
        const cleared = progress.clearedSectors.includes(s.id);
        const best = progress.bestScores[s.id];
        btn.innerHTML = `
        <div class="sector-opt-name">
          <span>${s.name.replace(/^Sector [IVX]+ · /, "")}</span>
          ${cleared ? '<span class="sector-cleared">CLEARED</span>' : ""}
        </div>
        <div class="sector-opt-meta">
          Target: ${s.endless ? "Endless" : `${s.targetCoverage}%`}${best ? ` \xB7 Best ${best}` : ""}
        </div>
      `;
        btn.addEventListener("click", () => {
          this.callbacks.onUiClick();
          this.selectedSectorId = s.id;
          this.callbacks.onSelectSector(s.id);
          this.renderSectorSelector({ ...progress, selectedSectorId: s.id });
        });
        this.sectorSelector.appendChild(btn);
      }
    }
    showAlert(message, tone = "info", duration = 4.2) {
      this.alertBanner.textContent = message;
      this.alertBanner.classList.remove("danger", "rain");
      if (tone === "danger") this.alertBanner.classList.add("danger");
      if (tone === "rain") this.alertBanner.classList.add("rain");
      this.alertBanner.classList.add("visible");
      this.alertTimer = duration;
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
    }
    isGuideOpen() {
      return !this.overlayGuide.classList.contains("hidden");
    }
    closeGuide() {
      this.overlayGuide.classList.add("hidden");
    }
    sync(sim, dt) {
      if (this.alertTimer > 0) {
        this.alertTimer -= dt;
        if (this.alertTimer <= 0) {
          this.alertBanner.classList.remove("visible");
        }
      }
      const inGame = sim.screen === "playing";
      this.hudTop.classList.toggle("hud-hidden", !inGame);
      this.hudBottom.classList.toggle("hud-hidden", !inGame);
      this.overlayTitle.classList.toggle("hidden", sim.screen !== "title");
      this.overlayPause.classList.toggle("hidden", sim.screen !== "paused");
      const isEnd = sim.screen === "victory" || sim.screen === "gameover";
      this.overlayEnd.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        if (sim.screen === "victory") {
          this.endEyebrow.textContent = "Sector Unified";
          this.endTitle.textContent = "Mega-Colony Unity";
          this.endSubtitle.textContent = `Scent-signature cohesion reached across ${sim.sector.name}.`;
          this.btnEndPrimary.style.display = "";
          const hasNext = sim.sector.index < SECTORS.length - 1;
          this.btnEndPrimary.textContent = hasNext ? "Next Sector" : "Endless Atlas";
        } else {
          this.endEyebrow.textContent = "Logistics Collapsed";
          this.endTitle.textContent = "Colony Fragmented";
          this.endSubtitle.textContent = sim.resistance >= 100 ? "Native biodiversity defenses sealed the corridor network before unity was achieved." : "Food reserves ran dry under corridor upkeep and border skirmishes.";
          this.btnEndPrimary.style.display = "none";
        }
        this.endCoverage.textContent = `${Math.round(sim.coverage)}%`;
        this.endFood.textContent = `${Math.round(sim.food)}`;
        this.endScore.textContent = `${Math.round(sim.score)}`;
      }
      if (!inGame) return;
      this.statFood.textContent = `${Math.floor(sim.food)}`;
      const rate = sim.foodNetRate;
      this.statFoodRate.textContent = `${rate >= 0 ? "+" : ""}${rate.toFixed(1)}/s`;
      this.statFoodRate.classList.toggle("neg", rate < -0.05);
      this.statCoverage.textContent = sim.sector.endless ? `${Math.round(sim.coverage)}%` : `${Math.round(sim.coverage)}% / ${sim.sector.targetCoverage}%`;
      this.statSkirmishes.textContent = `${sim.activeSkirmishes}`;
      this.statSkirmishes.classList.toggle("coral", sim.activeSkirmishes > 0);
      this.statResistance.textContent = `${Math.round(sim.resistance)}%`;
      this.hudSectorName.textContent = sim.sector.name;
      ["shift", "mask", "resilience"].forEach((key) => {
        const lv = sim.evolutions[key];
        const cost = sim.getEvolutionCost(key);
        const btn = this.evoButtons[key];
        const costEl = this.evoCosts[key];
        const pipsEl = this.evoPips[key];
        if (cost === null) {
          costEl.textContent = "MAX";
          btn.disabled = true;
          btn.classList.remove("ready");
          btn.classList.add("maxed");
        } else {
          costEl.textContent = `${cost} F`;
          const canAfford = sim.food >= cost;
          btn.disabled = !canAfford;
          btn.classList.toggle("ready", canAfford);
          btn.classList.remove("maxed");
        }
        const pips = pipsEl.querySelectorAll(".evo-pip");
        pips.forEach((pip, idx) => {
          pip.classList.toggle("filled", idx < lv);
        });
      });
    }
  };

  // src/renderer.ts
  var AtlasRenderer = class {
    canvas;
    ctx;
    backdropImg;
    backdropLoaded = false;
    // Viewport transform (world 1000x600 -> screen pixels)
    scale = 1;
    offsetX = 0;
    offsetY = 0;
    dpr = 1;
    width = 1280;
    height = 720;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.backdropImg = new Image();
      this.backdropImg.onload = () => {
        this.backdropLoaded = true;
      };
      this.backdropImg.src = "assets/textures/atlas_backdrop.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      const padTop = this.height < 500 ? 52 : 68;
      const padBottom = this.height < 500 ? 64 : 88;
      const padX = this.width < 600 ? 14 : 28;
      const availW = Math.max(200, this.width - padX * 2);
      const availH = Math.max(160, this.height - padTop - padBottom);
      this.scale = Math.min(availW / ATLAS_WIDTH, availH / ATLAS_HEIGHT);
      this.offsetX = (this.width - ATLAS_WIDTH * this.scale) * 0.5;
      this.offsetY = padTop + (availH - ATLAS_HEIGHT * this.scale) * 0.5;
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.offsetX) / this.scale,
        y: (sy - this.offsetY) / this.scale
      };
    }
    findNodeAt(sim, world, hitRadius = 26) {
      let best = null;
      let bestDist = hitRadius;
      for (const n of sim.nodes) {
        const d = Math.hypot(n.x - world.x, n.y - world.y);
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
      return best;
    }
    findCorridorAt(sim, world, threshold = 13) {
      let best = null;
      let bestDist = threshold;
      for (const c of sim.corridors) {
        const a = sim.getNode(c.fromId);
        const b = sim.getNode(c.toId);
        if (!a || !b) continue;
        if (Math.hypot(world.x - a.x, world.y - a.y) < 26) continue;
        if (Math.hypot(world.x - b.x, world.y - b.y) < 26) continue;
        const d = distPointToSegment(world.x, world.y, a.x, a.y, b.x, b.y);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      return best;
    }
    render(sim, preview, timeSec) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.drawBackdrop(ctx);
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);
      this.drawAtlasGrid(ctx);
      this.drawLandmasses(ctx, sim);
      this.drawScentTerritories(ctx, sim, timeSec);
      if (preview.fromNodeId) {
        const src = sim.getNode(preview.fromNodeId);
        if (src) {
          this.drawRangeRing(ctx, src, sim.getMaxTrailRange(), timeSec);
        }
      }
      this.drawCorridors(ctx, sim, preview, timeSec);
      this.drawLinkPreview(ctx, sim, preview);
      this.drawNodes(ctx, sim, preview, timeSec);
      this.drawParticles(ctx, sim);
      this.drawRainFronts(ctx, sim, timeSec);
      ctx.restore();
    }
    drawBackdrop(ctx) {
      ctx.fillStyle = "#1b2a30";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.backdropLoaded) {
        const imgRatio = this.backdropImg.width / this.backdropImg.height;
        const viewRatio = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          drawH = this.width / imgRatio;
          dy = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgRatio;
          dx = (this.width - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.drawImage(this.backdropImg, dx, dy, drawW, drawH);
        ctx.restore();
      }
    }
    drawAtlasGrid(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(154, 198, 194, 0.09)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= ATLAS_WIDTH; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ATLAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ATLAS_HEIGHT; y += 100) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(ATLAS_WIDTH, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(154, 198, 194, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(12, 12, ATLAS_WIDTH - 24, ATLAS_HEIGHT - 24);
      ctx.restore();
    }
    drawLandmasses(ctx, sim) {
      for (const land of sim.sector.landmasses) {
        if (land.points.length < 3) continue;
        ctx.save();
        ctx.beginPath();
        traceRoundedPolygon(ctx, land.points, 24);
        ctx.fillStyle = "rgba(88, 201, 185, 0.06)";
        ctx.lineWidth = 14;
        ctx.strokeStyle = "rgba(88, 201, 185, 0.06)";
        ctx.stroke();
        ctx.beginPath();
        traceRoundedPolygon(ctx, land.points, 24);
        ctx.fillStyle = land.fill;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = land.stroke;
        ctx.stroke();
        const cx = land.points.reduce((s, p) => s + p.x, 0) / land.points.length;
        const cy = land.points.reduce((s, p) => s + p.y, 0) / land.points.length;
        const innerPts = land.points.map((p) => ({
          x: cx + (p.x - cx) * 0.76,
          y: cy + (p.y - cy) * 0.76
        }));
        ctx.beginPath();
        traceRoundedPolygon(ctx, innerPts, 18);
        ctx.strokeStyle = "rgba(237, 243, 241, 0.08)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = "700 11px AtlasDisplay, sans-serif";
        ctx.fillStyle = "rgba(202, 224, 220, 0.34)";
        ctx.textAlign = "center";
        ctx.fillText(land.name, land.labelPos.x, land.labelPos.y);
        ctx.restore();
      }
    }
    drawScentTerritories(ctx, sim, timeSec) {
      ctx.save();
      for (const n of sim.nodes) {
        if (n.kind === "paved") continue;
        if (n.colonized > 0.15) {
          const pulse = 0.5 + 0.5 * Math.sin(n.pulsePhase + timeSec * 0.8);
          const baseR = (n.kind === "hub" ? 92 : n.kind === "nest" ? 84 : 64) * (0.45 + 0.55 * n.colonized);
          const r = baseR + pulse * 8;
          const grad = ctx.createRadialGradient(n.x, n.y, 6, n.x, n.y, r);
          const strength = 0.12 + n.supply * 0.16;
          if (n.supply > 0.15) {
            grad.addColorStop(0, `rgba(240, 179, 84, ${strength.toFixed(3)})`);
            grad.addColorStop(0.65, `rgba(88, 201, 185, ${(strength * 0.45).toFixed(3)})`);
            grad.addColorStop(1, "rgba(88, 201, 185, 0)");
          } else {
            grad.addColorStop(0, "rgba(154, 178, 176, 0.14)");
            grad.addColorStop(1, "rgba(154, 178, 176, 0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(n.x, n.y, baseR * 0.82 + pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = n.supply > 0.15 ? `rgba(240, 179, 84, ${(0.18 + pulse * 0.14).toFixed(3)})` : "rgba(154, 178, 176, 0.18)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 7]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (n.kind === "native") {
          const pulse = 0.5 + 0.5 * Math.sin(timeSec * 2.2 + n.pulsePhase);
          const r = 52 + pulse * 5;
          const grad = ctx.createRadialGradient(n.x, n.y, 6, n.x, n.y, r);
          grad.addColorStop(0, "rgba(232, 106, 88, 0.18)");
          grad.addColorStop(1, "rgba(232, 106, 88, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawRangeRing(ctx, src, range, timeSec) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(src.x, src.y, range, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(88, 201, 185, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(88, 201, 185, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -timeSec * 16;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawCorridors(ctx, sim, preview, timeSec) {
      ctx.save();
      for (const c of sim.corridors) {
        const a = sim.getNode(c.fromId);
        const b = sim.getNode(c.toId);
        if (!a || !b) continue;
        const isHovered = preview.hoverCorridorId === c.id;
        const throb = 0.5 + 0.5 * Math.sin(timeSec * 3.2 + c.pulseOffset);
        const supply = c.supply;
        let baseColor;
        let glowColor;
        if (c.skirmishing) {
          baseColor = `rgba(238, 102, 86, ${(0.62 + throb * 0.32).toFixed(2)})`;
          glowColor = "rgba(238, 102, 86, 0.28)";
        } else if (supply > 0.55) {
          baseColor = `rgba(240, 179, 84, ${(0.65 + throb * 0.3).toFixed(2)})`;
          glowColor = "rgba(240, 179, 84, 0.24)";
        } else if (supply > 0.15) {
          baseColor = `rgba(88, 201, 185, ${(0.55 + throb * 0.25).toFixed(2)})`;
          glowColor = "rgba(88, 201, 185, 0.18)";
        } else {
          baseColor = "rgba(154, 178, 176, 0.38)";
          glowColor = "rgba(154, 178, 176, 0.08)";
        }
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isHovered ? "rgba(255, 110, 96, 0.45)" : glowColor;
        ctx.lineWidth = (isHovered ? 12 : 8 + throb * 4) * (0.4 + 0.6 * c.integrity);
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isHovered ? "#ff8577" : baseColor;
        ctx.lineWidth = (isHovered ? 3.5 : 2.2 + supply * 1.8) * (0.5 + 0.5 * c.integrity);
        if (c.integrity < 0.72) {
          ctx.setLineDash([8 * c.integrity + 3, 6]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (supply > 0.12) {
          const count = Math.max(2, Math.floor(c.length / 55));
          for (let i = 0; i < count; i++) {
            const t = ((c.pulseOffset * 0.22 + i / count) % 1 + 1) % 1;
            const px = a.x + (b.x - a.x) * t;
            const py = a.y + (b.y - a.y) * t;
            ctx.beginPath();
            ctx.arc(px, py, 2.3 + supply * 1.1, 0, Math.PI * 2);
            ctx.fillStyle = c.skirmishing ? "#ffd5cf" : "#fff2cf";
            ctx.fill();
          }
        }
        if (c.skirmishing) {
          const sx = a.x + (b.x - a.x) * c.skirmishPos;
          const sy = a.y + (b.y - a.y) * c.skirmishPos;
          const clashScale = 0.9 + 0.25 * Math.sin(timeSec * 12);
          this.drawClashIcon(ctx, sx, sy, clashScale);
        }
        if (isHovered) {
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          ctx.fillStyle = "rgba(17, 27, 32, 0.92)";
          ctx.beginPath();
          ctx.roundRect(mx - 34, my - 12, 68, 22, 6);
          ctx.fill();
          ctx.strokeStyle = "#e86a58";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.font = "700 10px AtlasDisplay, sans-serif";
          ctx.fillStyle = "#ff9c8e";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("PRUNE \xD7", mx, my - 1);
        }
      }
      ctx.restore();
    }
    drawClashIcon(ctx, x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(11, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-11, 0);
      ctx.closePath();
      ctx.fillStyle = "#d93d34";
      ctx.fill();
      ctx.strokeStyle = "#ffe5e2";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, 4);
      ctx.moveTo(4, -4);
      ctx.lineTo(-4, 4);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    drawLinkPreview(ctx, sim, preview) {
      if (!preview.fromNodeId || !preview.pointerWorld) return;
      const src = sim.getNode(preview.fromNodeId);
      if (!src) return;
      const target = preview.hoverNodeId ? sim.getNode(preview.hoverNodeId) : null;
      const endX = target ? target.x : preview.pointerWorld.x;
      const endY = target ? target.y : preview.pointerWorld.y;
      const check = target ? sim.canConnect(src.id, target.id) : null;
      const dist = Math.hypot(endX - src.x, endY - src.y);
      const inRange = dist <= sim.getMaxTrailRange();
      const valid = target ? Boolean(check?.ok) : inRange;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = valid ? check?.skirmish ? "rgba(232, 106, 88, 0.9)" : "rgba(240, 179, 84, 0.9)" : "rgba(180, 195, 195, 0.4)";
      ctx.lineWidth = valid ? 3 : 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (target && check) {
        const mx = (src.x + endX) * 0.5;
        const my = (src.y + endY) * 0.5 - 14;
        const label = check.ok ? check.skirmish ? `LINK -${check.cost} \xB7 CLASH` : `LINK -${check.cost} FOOD` : (check.reason ?? "UNAVAILABLE").toUpperCase();
        ctx.font = "700 10px AtlasDisplay, sans-serif";
        const w = Math.max(76, ctx.measureText(label).width + 16);
        ctx.fillStyle = "rgba(15, 24, 29, 0.94)";
        ctx.beginPath();
        ctx.roundRect(mx - w * 0.5, my - 11, w, 22, 6);
        ctx.fill();
        ctx.strokeStyle = check.ok ? check.skirmish ? "#e86a58" : "#f0b354" : "#7f9694";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = check.ok ? check.skirmish ? "#ffb0a5" : "#f6d18a" : "#b8cac8";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, mx, my);
      }
      ctx.restore();
    }
    drawNodes(ctx, sim, preview, timeSec) {
      for (const n of sim.nodes) {
        ctx.save();
        ctx.translate(n.x, n.y);
        const isSelected = preview.fromNodeId === n.id;
        const isHovered = preview.hoverNodeId === n.id;
        const colonized = n.colonized >= 0.99;
        if (n.captureFlash > 0) {
          ctx.beginPath();
          ctx.arc(0, 0, 22 + (1 - n.captureFlash) * 28, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(240, 179, 84, ${n.captureFlash.toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        if (n.paveWarning > 0 && n.kind !== "paved") {
          const blink = 0.55 + 0.45 * Math.sin(timeSec * 9);
          ctx.beginPath();
          ctx.arc(0, 0, 25, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 168, 60, ${blink.toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = "700 10px AtlasDisplay, sans-serif";
          ctx.fillStyle = "#ffb85c";
          ctx.textAlign = "center";
          ctx.fillText(`PAVING ${Math.ceil(n.paveWarning)}s`, 0, -29);
        }
        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.strokeStyle = isSelected ? "#f0b354" : "#58c9b9";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        if (n.colonized > 0.01 && n.colonized < 0.99 && n.kind !== "paved") {
          ctx.beginPath();
          ctx.arc(0, 0, 19, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * n.colonized);
          ctx.strokeStyle = n.kind === "native" ? "#ff8577" : "#f0b354";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        this.drawNodeShape(ctx, n, colonized);
        ctx.font = "700 10px AtlasDisplay, sans-serif";
        const label = n.label;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = "rgba(13, 21, 25, 0.78)";
        ctx.beginPath();
        ctx.roundRect(-tw * 0.5 - 5, 19, tw + 10, 15, 4);
        ctx.fill();
        ctx.fillStyle = n.kind === "paved" ? "#8c9ba3" : colonized ? "#f4e3c1" : "#c6d8d6";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, 26.5);
        ctx.restore();
      }
    }
    drawNodeShape(ctx, n, colonized) {
      const fillDark = "#152227";
      if (n.kind === "hub") {
        drawPolygon(ctx, 6, 17, -Math.PI / 6);
        ctx.fillStyle = "#f0b354";
        ctx.fill();
        ctx.strokeStyle = "#fff5dc";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        drawPolygon(ctx, 6, 8, -Math.PI / 6);
        ctx.fillStyle = "#18272d";
        ctx.fill();
      } else if (n.kind === "sugar") {
        drawPolygon(ctx, 6, 14, 0);
        ctx.fillStyle = colonized ? "#e6a944" : fillDark;
        ctx.fill();
        ctx.strokeStyle = "#f0b354";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fillStyle = colonized ? "#152227" : "#f0b354";
        ctx.fill();
      } else if (n.kind === "protein") {
        drawPolygon(ctx, 4, 15, 0);
        ctx.fillStyle = colonized ? "#df7563" : fillDark;
        ctx.fill();
        ctx.strokeStyle = "#ef8d7d";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = colonized ? "#152227" : "#ef8d7d";
        ctx.fill();
      } else if (n.kind === "nest") {
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = colonized ? "#44b8a8" : fillDark;
        ctx.fill();
        ctx.strokeStyle = "#6fe0cf";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.strokeStyle = colonized ? "#152227" : "#6fe0cf";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (n.kind === "native") {
        drawPolygon(ctx, 5, 15, -Math.PI / 2);
        ctx.fillStyle = colonized ? "#d69c46" : "#3d1f24";
        ctx.fill();
        ctx.strokeStyle = colonized ? "#f4d38c" : "#e86a58";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.lineTo(0, -4);
        ctx.lineTo(4, 2);
        ctx.strokeStyle = colonized ? "#152227" : "#ff9c8e";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (n.kind === "paved") {
        drawPolygon(ctx, 8, 15, Math.PI / 8);
        ctx.fillStyle = "#36414a";
        ctx.fill();
        ctx.strokeStyle = "#758794";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(6, 6);
        ctx.moveTo(6, -6);
        ctx.lineTo(-6, 6);
        ctx.strokeStyle = "#9aaab6";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
    drawParticles(ctx, sim) {
      ctx.save();
      for (const p of sim.particles) {
        const t = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1.3 - t * 0.6), 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = t * 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRainFronts(ctx, sim, timeSec) {
      for (const r of sim.rainFronts) {
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.angle);
        const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, r.radiusX);
        grad.addColorStop(0, "rgba(90, 172, 224, 0.28)");
        grad.addColorStop(0.7, "rgba(72, 146, 200, 0.16)");
        grad.addColorStop(1, "rgba(72, 146, 200, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, r.radiusX, r.radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(135, 208, 255, 0.42)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(0, 0, r.radiusX * 0.92, r.radiusY * 0.92, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = "rgba(176, 226, 255, 0.42)";
        ctx.lineWidth = 1.3;
        const offset = timeSec * 140 % 28;
        for (let x = -r.radiusX; x <= r.radiusX; x += 22) {
          for (let y = -r.radiusY; y <= r.radiusY; y += 28) {
            const yy = y + offset;
            ctx.beginPath();
            ctx.moveTo(x, yy);
            ctx.lineTo(x - 6, yy + 12);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
  };
  function drawPolygon(ctx, sides, radius, rot) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + i / sides * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function traceRoundedPolygon(ctx, pts, cornerRadius) {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const v1x = prev.x - curr.x;
      const v1y = prev.y - curr.y;
      const d1 = Math.hypot(v1x, v1y) || 1;
      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const d2 = Math.hypot(v2x, v2y) || 1;
      const r = Math.min(cornerRadius, d1 * 0.35, d2 * 0.35);
      const p1x = curr.x + v1x / d1 * r;
      const p1y = curr.y + v1y / d1 * r;
      const p2x = curr.x + v2x / d2 * r;
      const p2y = curr.y + v2y / d2 * r;
      if (i === 0) ctx.moveTo(p1x, p1y);
      else ctx.lineTo(p1x, p1y);
      ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
    }
    ctx.closePath();
  }
  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // src/simulation.ts
  var EVOLUTION_COSTS = {
    shift: [45, 85, 135],
    mask: [40, 75, 125],
    resilience: [50, 90, 140]
  };
  var AtlasSimulation = class {
    sector;
    screen = "title";
    nodes = [];
    corridors = [];
    rainFronts = [];
    particles = [];
    food = 130;
    foodNetRate = 0;
    coverage = 0;
    resistance = 0;
    // 0..100 native biodiversity lockout
    activeSkirmishes = 0;
    score = 0;
    elapsed = 0;
    starvationTimer = 0;
    evolutions = { shift: 0, mask: 0, resilience: 0 };
    rainCooldown = 18;
    paveCooldown = 28;
    rainIdSeq = 1;
    skirmishSfxCooldown = 0;
    events = [];
    constructor(sectorId = "mediterranean") {
      this.sector = getSectorById(sectorId);
      this.loadSector(sectorId, "title");
    }
    loadSector(sectorId, nextScreen = "playing") {
      this.sector = getSectorById(sectorId);
      this.screen = nextScreen;
      this.food = this.sector.startingFood;
      this.foodNetRate = 0;
      this.coverage = 0;
      this.resistance = 0;
      this.activeSkirmishes = 0;
      this.score = 0;
      this.elapsed = 0;
      this.starvationTimer = 0;
      this.evolutions = { shift: 0, mask: 0, resilience: 0 };
      this.corridors = [];
      this.rainFronts = [];
      this.particles = [];
      this.rainCooldown = Math.max(14, this.sector.rainInterval * 0.65);
      this.paveCooldown = Math.max(22, this.sector.paveInterval * 0.78);
      this.events = [];
      this.nodes = this.sector.nodes.map((def, i) => ({
        ...def,
        colonized: def.kind === "hub" ? 1 : 0,
        supply: def.kind === "hub" ? 1 : 0,
        skirmishIntensity: 0,
        paveWarning: 0,
        pulsePhase: i * 0.85,
        captureFlash: 0
      }));
      this.recomputeSupplyAndCoverage();
    }
    drainEvents() {
      if (this.events.length === 0) return [];
      const out = this.events;
      this.events = [];
      return out;
    }
    getMaxTrailRange() {
      return this.sector.baseTrailRange * (1 + this.evolutions.mask * 0.19);
    }
    getEvolutionCost(key) {
      const lv = this.evolutions[key];
      if (lv >= 3) return null;
      return EVOLUTION_COSTS[key][lv];
    }
    evolve(key) {
      if (this.screen !== "playing") return false;
      const cost = this.getEvolutionCost(key);
      if (cost === null || this.food < cost) return false;
      this.food -= cost;
      this.evolutions[key] += 1;
      this.score += 120 * this.evolutions[key];
      const labels = {
        shift: "Cuticular Shift",
        mask: "Pheromone Masking",
        resilience: "Trail Resilience"
      };
      this.events.push({
        type: "evolve",
        message: `${labels[key]} Lv.${this.evolutions[key]} evolved`,
        tone: "info"
      });
      return true;
    }
    getNode(id) {
      return this.nodes.find((n) => n.id === id);
    }
    canConnect(fromId, toId) {
      if (fromId === toId) return { ok: false, reason: "Same node" };
      const a = this.getNode(fromId);
      const b = this.getNode(toId);
      if (!a || !b) return { ok: false, reason: "Missing node" };
      if (a.kind === "paved" || b.kind === "paved") return { ok: false, reason: "Node paved over" };
      const aActive = a.colonized >= 0.99 || a.kind === "hub";
      const bActive = b.colonized >= 0.99 || b.kind === "hub";
      if (!aActive && !bActive) return { ok: false, reason: "Link from colonized node" };
      const exists = this.corridors.some(
        (c) => c.fromId === fromId && c.toId === toId || c.fromId === toId && c.toId === fromId
      );
      if (exists) return { ok: false, reason: "Corridor already active" };
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist > this.getMaxTrailRange()) return { ok: false, reason: "Out of scent range" };
      const cost = Math.max(8, Math.round(dist * 0.065 * (1 - this.evolutions.mask * 0.14)));
      if (this.food < cost) return { ok: false, reason: `Need ${cost} food`, cost };
      const skirmish = b.kind === "native" && b.colonized < 0.99 || a.kind === "native" && a.colonized < 0.99;
      return { ok: true, cost, skirmish };
    }
    connectNodes(fromId, toId) {
      if (this.screen !== "playing") return false;
      const check = this.canConnect(fromId, toId);
      if (!check.ok || check.cost === void 0) return false;
      const a = this.getNode(fromId);
      const b = this.getNode(toId);
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      this.food = Math.max(0, this.food - check.cost);
      this.corridors.push({
        id: `${fromId}__${toId}`,
        fromId,
        toId,
        length: dist,
        supply: Math.max(a.supply, b.supply) * 0.85,
        integrity: 1,
        skirmishing: Boolean(check.skirmish),
        skirmishPos: b.kind === "native" ? 0.72 : 0.28,
        pulseOffset: Math.random() * 10,
        age: 0
      });
      this.recomputeSupplyAndCoverage();
      this.events.push({
        type: "connect",
        x: (a.x + b.x) * 0.5,
        y: (a.y + b.y) * 0.5
      });
      return true;
    }
    severCorridor(corridorId) {
      if (this.screen !== "playing") return false;
      const idx = this.corridors.findIndex((c) => c.id === corridorId);
      if (idx === -1) return false;
      const removed = this.corridors[idx];
      this.corridors.splice(idx, 1);
      const a = this.getNode(removed.fromId);
      const b = this.getNode(removed.toId);
      this.recomputeSupplyAndCoverage();
      this.events.push({
        type: "disconnect",
        x: a && b ? (a.x + b.x) * 0.5 : ATLAS_WIDTH * 0.5,
        y: a && b ? (a.y + b.y) * 0.5 : ATLAS_HEIGHT * 0.5
      });
      return true;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      for (const n of this.nodes) {
        n.pulsePhase += clampedDt * 2.1;
        if (n.captureFlash > 0) n.captureFlash = Math.max(0, n.captureFlash - clampedDt * 1.4);
      }
      for (const c of this.corridors) {
        c.pulseOffset += clampedDt * (1.2 + c.supply * 2.4);
        c.age += clampedDt;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clampedDt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      if (this.screen !== "playing") return;
      this.elapsed += clampedDt;
      if (this.skirmishSfxCooldown > 0) this.skirmishSfxCooldown -= clampedDt;
      this.updateRainFronts(clampedDt);
      this.updateInfrastructurePaving(clampedDt);
      this.recomputeSupplyAndCoverage();
      this.updateEconomyAndColonization(clampedDt);
      this.checkWinLoss(clampedDt);
    }
    updateRainFronts(dt) {
      this.rainCooldown -= dt;
      if (this.rainCooldown <= 0) {
        const intervalScale = this.sector.endless ? Math.max(0.55, 1 - this.elapsed / 420) : 1;
        this.rainCooldown = this.sector.rainInterval * intervalScale;
        const fromLeft = Math.random() < 0.5;
        const y = 130 + Math.random() * 340;
        const speed = 42 + Math.random() * 18;
        this.rainFronts.push({
          id: this.rainIdSeq++,
          x: fromLeft ? -110 : ATLAS_WIDTH + 110,
          y,
          vx: fromLeft ? speed : -speed,
          vy: (Math.random() - 0.5) * 12,
          radiusX: 135 + Math.random() * 45,
          radiusY: 95 + Math.random() * 35,
          angle: fromLeft ? -0.22 : 0.22,
          life: 0,
          maxLife: 28,
          intensity: 0.85
        });
        this.events.push({
          type: "rain_start",
          message: `Seasonal rainfront sweeping from ${fromLeft ? "west" : "east"} \u2014 trails at risk`,
          tone: "rain"
        });
      }
      const rainShield = [1, 0.52, 0.24, 0.08][this.evolutions.resilience];
      for (let i = this.rainFronts.length - 1; i >= 0; i--) {
        const r = this.rainFronts[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.life += dt;
        if (r.life > r.maxLife || r.x < -260 || r.x > ATLAS_WIDTH + 260) {
          this.rainFronts.splice(i, 1);
        }
      }
      for (let i = this.corridors.length - 1; i >= 0; i--) {
        const c = this.corridors[i];
        const a = this.getNode(c.fromId);
        const b = this.getNode(c.toId);
        if (!a || !b) {
          this.corridors.splice(i, 1);
          continue;
        }
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        let inRain = false;
        for (const r of this.rainFronts) {
          const dx = (mx - r.x) / r.radiusX;
          const dy = (my - r.y) / r.radiusY;
          if (dx * dx + dy * dy <= 1) {
            inRain = true;
            break;
          }
        }
        if (inRain) {
          const washRate = 0.24 * rainShield;
          c.integrity = Math.max(0, c.integrity - washRate * dt);
          if (c.integrity <= 0.02) {
            this.corridors.splice(i, 1);
            this.events.push({
              type: "disconnect",
              x: mx,
              y: my,
              message: "Rainstorm washed away a scent corridor!",
              tone: "rain"
            });
          }
        } else {
          c.integrity = Math.min(1, c.integrity + (0.08 + c.supply * 0.1) * dt);
        }
      }
    }
    updateInfrastructurePaving(dt) {
      for (const n of this.nodes) {
        if (n.paveWarning > 0 && n.kind !== "paved") {
          n.paveWarning -= dt;
          if (n.paveWarning <= 0) {
            n.paveWarning = 0;
            n.kind = "paved";
            n.colonized = 0;
            n.supply = 0;
            n.skirmishIntensity = 0;
            n.yieldFood = 0;
            this.corridors = this.corridors.filter((c) => c.fromId !== n.id && c.toId !== n.id);
            this.events.push({
              type: "pave_complete",
              x: n.x,
              y: n.y,
              message: `Urban paving sealed ${n.label} \u2014 reroute trails!`,
              tone: "danger"
            });
          }
        }
      }
      this.paveCooldown -= dt;
      if (this.paveCooldown <= 0) {
        this.paveCooldown = this.sector.paveInterval;
        const candidates = this.nodes.filter(
          (n) => n.paveCandidate && n.kind !== "paved" && n.kind !== "hub" && n.paveWarning <= 0
        );
        if (candidates.length > 0) {
          candidates.sort((a, b) => b.colonized - a.colonized);
          const target = candidates[Math.floor(Math.random() * Math.min(2, candidates.length))];
          target.paveWarning = 10;
          this.events.push({
            type: "pave_warn",
            x: target.x,
            y: target.y,
            message: `Urban paving alert: ${target.label} (10s) \u2014 plan detour`,
            tone: "danger"
          });
        }
      }
    }
    recomputeSupplyAndCoverage() {
      const nodeMap = /* @__PURE__ */ new Map();
      for (const n of this.nodes) {
        n.supply = n.kind === "hub" ? 1 : 0;
        nodeMap.set(n.id, n);
      }
      const adj = /* @__PURE__ */ new Map();
      for (const c of this.corridors) {
        if (!adj.has(c.fromId)) adj.set(c.fromId, []);
        if (!adj.has(c.toId)) adj.set(c.toId, []);
        adj.get(c.fromId).push({ to: c.toId, corridor: c });
        adj.get(c.toId).push({ to: c.fromId, corridor: c });
      }
      const queue = this.nodes.filter((n) => n.kind === "hub");
      while (queue.length > 0) {
        queue.sort((a, b) => b.supply - a.supply);
        const curr = queue.shift();
        const edges = adj.get(curr.id);
        if (!edges) continue;
        const relayBoost = curr.kind === "nest" && curr.colonized >= 0.99 ? 0.96 : 0.86;
        for (const { to, corridor } of edges) {
          const next = nodeMap.get(to);
          if (!next || next.kind === "paved") continue;
          const distPenalty = Math.max(0.55, 1 - corridor.length / 460 * (1 - this.evolutions.mask * 0.14));
          const nextSupply = curr.supply * relayBoost * distPenalty * (0.45 + 0.55 * corridor.integrity);
          if (nextSupply > next.supply + 5e-3) {
            next.supply = Math.min(1, nextSupply);
            if (next.colonized >= 0.99 || next.kind === "hub") {
              queue.push(next);
            }
          }
        }
      }
      for (const c of this.corridors) {
        const a = nodeMap.get(c.fromId);
        const b = nodeMap.get(c.toId);
        if (!a || !b) continue;
        c.supply = Math.max(a.supply, b.supply) * (0.5 + 0.5 * c.integrity);
      }
      let totalWeight = 0;
      let coveredWeight = 0;
      for (const n of this.nodes) {
        if (n.kind === "paved") continue;
        totalWeight += n.coverageWeight;
        coveredWeight += n.coverageWeight * n.colonized;
      }
      this.coverage = totalWeight > 0 ? Math.min(100, coveredWeight / totalWeight * 100) : 0;
    }
    updateEconomyAndColonization(dt) {
      const shiftMitigation = [1, 0.65, 0.38, 0.18][this.evolutions.shift];
      const upkeepDiscount = 1 - this.evolutions.mask * 0.18;
      let income = 0;
      let upkeep = 0;
      let skirmishDrain = 0;
      let skirmishCount = 0;
      const proteinNodes = this.nodes.filter((n) => n.kind === "protein" && n.colonized >= 0.99 && n.supply > 0.15).length;
      const proteinBoost = 1 + proteinNodes * 0.12;
      for (const n of this.nodes) {
        if (n.kind === "paved") continue;
        n.skirmishIntensity = 0;
        if (n.colonized >= 0.99) {
          if (n.supply > 0.08) {
            income += n.yieldFood * (0.45 + 0.55 * n.supply);
          } else if (n.kind !== "hub") {
            n.colonized = Math.max(0.25, n.colonized - 0.045 * dt);
          }
        } else if (n.supply > 0.08) {
          const isNative = n.kind === "native";
          const effectiveDefense = isNative ? n.defenseStrength * shiftMitigation : 0;
          const speed = 0.14 * n.supply * proteinBoost / (1 + effectiveDefense * 2.2);
          n.colonized = Math.min(1, n.colonized + speed * dt);
          if (isNative) {
            n.skirmishIntensity = Math.min(1, effectiveDefense * 1.15);
            skirmishDrain += (2.4 + n.defenseStrength * 3.8) * shiftMitigation;
            skirmishCount += 1;
          }
          if (n.colonized >= 0.99) {
            n.colonized = 1;
            n.captureFlash = 1;
            this.score += isNative ? 250 : 120;
            this.events.push({
              type: "capture",
              x: n.x,
              y: n.y,
              message: isNative ? `${n.label} assimilated into supercolony!` : `${n.label} linked to network`,
              tone: "info"
            });
          }
        }
      }
      for (const c of this.corridors) {
        const a = this.getNode(c.fromId);
        const b = this.getNode(c.toId);
        if (!a || !b) continue;
        const hasRelay = a.kind === "nest" && a.colonized >= 0.99 || b.kind === "nest" && b.colonized >= 0.99;
        const relayFactor = hasRelay ? 0.65 : 1;
        upkeep += c.length / 260 * 0.95 * upkeepDiscount * relayFactor;
        const contested = b.kind === "native" && b.colonized < 0.99 && b.supply > 0.08 || a.kind === "native" && a.colonized < 0.99 && a.supply > 0.08;
        c.skirmishing = contested;
        if (contested) {
          c.skirmishPos = b.kind === "native" ? 0.74 : 0.26;
          if (Math.random() < dt * 4.5) {
            const px = a.x + (b.x - a.x) * c.skirmishPos + (Math.random() - 0.5) * 14;
            const py = a.y + (b.y - a.y) * c.skirmishPos + (Math.random() - 0.5) * 14;
            this.particles.push({
              x: px,
              y: py,
              life: 0.45,
              maxLife: 0.45,
              color: "#ff5d52",
              radius: 7 + Math.random() * 6
            });
          }
          if (this.skirmishSfxCooldown <= 0) {
            this.skirmishSfxCooldown = 1.65;
            this.events.push({ type: "skirmish", x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 });
          }
        }
      }
      this.activeSkirmishes = skirmishCount;
      this.foodNetRate = income - upkeep - skirmishDrain;
      this.food = Math.max(0, Math.min(999, this.food + this.foodNetRate * dt));
      const baseResistRate = this.sector.endless ? 0.14 : 0.11;
      const skirmishResist = skirmishCount * 0.52 * shiftMitigation;
      const cooling = skirmishCount === 0 && this.coverage > 40 ? 0.05 : 0;
      this.resistance = Math.max(0, Math.min(100, this.resistance + (baseResistRate + skirmishResist - cooling) * dt));
      this.score += this.coverage * 0.08 * dt;
    }
    checkWinLoss(dt) {
      if (this.food <= 0.1) {
        this.starvationTimer += dt;
        if (this.starvationTimer >= 3.5) {
          this.screen = "gameover";
          this.events.push({
            type: "gameover",
            message: "Food reserves collapsed \u2014 supercolony fragmented.",
            tone: "danger"
          });
          return;
        }
      } else {
        this.starvationTimer = Math.max(0, this.starvationTimer - dt * 2);
      }
      if (this.resistance >= 100) {
        this.screen = "gameover";
        this.events.push({
          type: "gameover",
          message: "Native biodiversity defenses sealed the remaining corridors.",
          tone: "danger"
        });
        return;
      }
      if (!this.sector.endless && this.coverage >= this.sector.targetCoverage) {
        this.screen = "victory";
        this.score += Math.round(this.food * 3 + (100 - this.resistance) * 6);
        this.events.push({
          type: "victory",
          message: `Mega-colony unity achieved at ${Math.round(this.coverage)}% coverage!`,
          tone: "info"
        });
      }
    }
  };

  // src/storage.ts
  var STORAGE_KEY = "supercolony_atlas_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    clearedSectors: [],
    bestScores: {},
    selectedSectorId: "mediterranean"
  };
  async function loadProgress() {
    try {
      const raw = await loadState(STORAGE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return structuredClone(DEFAULT_PROGRESS);
      }
      return {
        schemaVersion: 1,
        clearedSectors: Array.isArray(raw.clearedSectors) ? raw.clearedSectors.filter((s) => typeof s === "string") : [],
        bestScores: raw.bestScores && typeof raw.bestScores === "object" ? { ...raw.bestScores } : {},
        selectedSectorId: typeof raw.selectedSectorId === "string" ? raw.selectedSectorId : DEFAULT_PROGRESS.selectedSectorId
      };
    } catch {
      return structuredClone(DEFAULT_PROGRESS);
    }
  }
  async function persistProgress(progress) {
    try {
      await saveState(STORAGE_KEY, progress);
    } catch {
    }
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
      intervalMs: 15e3
    });
  }

  // src/main.ts
  async function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    const renderer = new AtlasRenderer(canvas);
    const audio = new AtlasAudio();
    const sim = new AtlasSimulation(SECTORS[0].id);
    let progress = await loadProgress();
    sim.loadSector(progress.selectedSectorId, "title");
    const preview = {
      fromNodeId: null,
      hoverNodeId: null,
      hoverCorridorId: null,
      pointerWorld: null,
      dragging: false
    };
    let pointerDownNodeId = null;
    let pointerDownPos = { x: 0, y: 0 };
    let didDrag = false;
    let timeSec = 0;
    let lastFrameMs = performance.now();
    const unlockAudio = () => {
      void audio.unlockAndStartBgm();
    };
    const startSector = (sectorId) => {
      unlockAudio();
      progress.selectedSectorId = sectorId;
      sim.loadSector(sectorId, "playing");
      preview.fromNodeId = null;
      preview.hoverNodeId = null;
      preview.hoverCorridorId = null;
      preview.dragging = false;
      hud.showAlert(`${sim.sector.name} \u2014 Link resource nodes to reach ${sim.sector.targetCoverage}% coverage`, "info", 4.5);
      void persistProgress(progress);
    };
    const triggerEvolve = (key) => {
      unlockAudio();
      const ok = sim.evolve(key);
      if (ok) {
        audio.playSfx("evolve", { volume: 0.72 });
        processSimEvents();
      }
      return ok;
    };
    const hud = new AtlasHud({
      onStart: (sectorId) => startSector(sectorId),
      onSelectSector: (sectorId) => {
        progress.selectedSectorId = sectorId;
        sim.loadSector(sectorId, "title");
      },
      onEvolve: (key) => {
        triggerEvolve(key);
      },
      onTogglePause: () => {
        if (sim.screen === "playing") sim.screen = "paused";
        else if (sim.screen === "paused") sim.screen = "playing";
      },
      onToggleMute: () => {
        unlockAudio();
        const muted = audio.toggleMute();
        hud.updateMuteLabel(muted);
      },
      onRestart: () => {
        startSector(sim.sector.id);
      },
      onReturnToMenu: () => {
        sim.loadSector(progress.selectedSectorId, "title");
        hud.renderSectorSelector(progress);
      },
      onNextSector: () => {
        const nextIdx = Math.min(SECTORS.length - 1, sim.sector.index + 1);
        startSector(SECTORS[nextIdx].id);
      },
      onUiClick: () => {
        unlockAudio();
        audio.playSfx("ui", { volume: 0.5 });
      }
    });
    hud.renderSectorSelector(progress);
    hud.updateMuteLabel(audio.isMuted());
    const processSimEvents = () => {
      const events = sim.drainEvents();
      for (const ev of events) {
        if (ev.type === "connect") {
          audio.playSfx("connect", { volume: 0.7, jitter: 0.08 });
        } else if (ev.type === "disconnect") {
          audio.playSfx("disconnect", { volume: 0.65 });
          if (ev.message) hud.showAlert(ev.message, ev.tone ?? "info", 3.6);
        } else if (ev.type === "capture") {
          audio.playSfx("capture", { volume: 0.65 });
          if (ev.message) hud.showAlert(ev.message, "info", 3.2);
        } else if (ev.type === "skirmish") {
          audio.playSfx("skirmish", { volume: 0.55, jitter: 0.12, minGapMs: 850 });
        } else if (ev.type === "rain_start") {
          audio.playSfx("rain", { volume: 0.6 });
          if (ev.message) hud.showAlert(ev.message, "rain", 4.5);
        } else if (ev.type === "pave_warn") {
          audio.playSfx("ui", { volume: 0.65, rate: 0.85 });
          if (ev.message) hud.showAlert(ev.message, "danger", 5);
        } else if (ev.type === "pave_complete") {
          audio.playSfx("pave", { volume: 0.75 });
          if (ev.message) hud.showAlert(ev.message, "danger", 4.5);
        } else if (ev.type === "evolve") {
          if (ev.message) hud.showAlert(ev.message, "info", 3.4);
        } else if (ev.type === "victory") {
          audio.playSfx("victory", { volume: 0.78 });
          if (!progress.clearedSectors.includes(sim.sector.id)) {
            progress.clearedSectors.push(sim.sector.id);
          }
          const prevBest = progress.bestScores[sim.sector.id] ?? 0;
          progress.bestScores[sim.sector.id] = Math.max(prevBest, Math.round(sim.score));
          hud.renderSectorSelector(progress);
          void persistProgress(progress);
        } else if (ev.type === "gameover") {
          audio.playSfx("defeat", { volume: 0.75 });
          const prevBest = progress.bestScores[sim.sector.id] ?? 0;
          progress.bestScores[sim.sector.id] = Math.max(prevBest, Math.round(sim.score));
          void persistProgress(progress);
        }
      }
    };
    const getPointerWorld = (e) => {
      const rect = canvas.getBoundingClientRect();
      return renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    };
    canvas.addEventListener("pointerdown", (e) => {
      unlockAudio();
      if (sim.screen !== "playing" || hud.isGuideOpen()) return;
      const world = getPointerWorld(e);
      preview.pointerWorld = world;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      didDrag = false;
      const hitNode = renderer.findNodeAt(sim, world, 28);
      if (hitNode && hitNode.kind !== "paved") {
        pointerDownNodeId = hitNode.id;
        if (hitNode.colonized >= 0.99 || hitNode.kind === "hub") {
          if (preview.fromNodeId && preview.fromNodeId !== hitNode.id) {
            const check = sim.canConnect(preview.fromNodeId, hitNode.id);
            if (check.ok) {
              sim.connectNodes(preview.fromNodeId, hitNode.id);
              processSimEvents();
              preview.fromNodeId = null;
              pointerDownNodeId = null;
              return;
            }
          }
          preview.fromNodeId = hitNode.id;
          preview.dragging = true;
        } else if (preview.fromNodeId) {
          const ok = sim.connectNodes(preview.fromNodeId, hitNode.id);
          processSimEvents();
          if (ok) {
            preview.fromNodeId = null;
            pointerDownNodeId = null;
          } else {
            const check = sim.canConnect(preview.fromNodeId, hitNode.id);
            if (check.reason) hud.showAlert(check.reason, "info", 2.2);
          }
        } else {
          hud.showAlert("Start corridors from a colonized amber node or the Hub", "info", 2.4);
        }
        return;
      }
      const hitCorridor = renderer.findCorridorAt(sim, world, 14);
      if (hitCorridor) {
        sim.severCorridor(hitCorridor.id);
        processSimEvents();
        preview.fromNodeId = null;
        return;
      }
      preview.fromNodeId = null;
      preview.dragging = false;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (sim.screen !== "playing") return;
      const world = getPointerWorld(e);
      preview.pointerWorld = world;
      if (preview.dragging && Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 10) {
        didDrag = true;
      }
      const hitNode = renderer.findNodeAt(sim, world, 28);
      preview.hoverNodeId = hitNode ? hitNode.id : null;
      preview.hoverCorridorId = !preview.dragging && !hitNode ? renderer.findCorridorAt(sim, world, 13)?.id ?? null : null;
    });
    canvas.addEventListener("pointerup", (e) => {
      if (sim.screen !== "playing") return;
      const world = getPointerWorld(e);
      preview.pointerWorld = world;
      if (preview.dragging && preview.fromNodeId) {
        const target = renderer.findNodeAt(sim, world, 30);
        if (target && target.id !== preview.fromNodeId) {
          const ok = sim.connectNodes(preview.fromNodeId, target.id);
          processSimEvents();
          if (!ok) {
            const check = sim.canConnect(preview.fromNodeId, target.id);
            if (check.reason) hud.showAlert(check.reason, "info", 2.2);
          }
          preview.fromNodeId = null;
        } else if (didDrag) {
          preview.fromNodeId = null;
        } else if (pointerDownNodeId === preview.fromNodeId) {
        }
      }
      preview.dragging = false;
      pointerDownNodeId = null;
    });
    window.addEventListener("keydown", (e) => {
      unlockAudio();
      if (e.key === "Escape") {
        if (hud.isGuideOpen()) {
          hud.closeGuide();
        } else if (preview.fromNodeId) {
          preview.fromNodeId = null;
          preview.dragging = false;
        } else if (sim.screen === "playing") {
          sim.screen = "paused";
        } else if (sim.screen === "paused") {
          sim.screen = "playing";
        }
      } else if (e.key.toLowerCase() === "p" && (sim.screen === "playing" || sim.screen === "paused")) {
        sim.screen = sim.screen === "playing" ? "paused" : "playing";
      } else if (e.key === "1") {
        triggerEvolve("shift");
      } else if (e.key === "2") {
        triggerEvolve("mask");
      } else if (e.key === "3") {
        triggerEvolve("resilience");
      } else if (e.key.toLowerCase() === "m") {
        const muted = audio.toggleMute();
        hud.updateMuteLabel(muted);
      }
    });
    let gamepadCursor = { x: 500, y: 300 };
    let prevButtons = [];
    const pollGamepad = (dt) => {
      if (sim.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
      const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
      if (ax !== 0 || ay !== 0) {
        gamepadCursor.x = Math.max(20, Math.min(980, gamepadCursor.x + ax * 420 * dt));
        gamepadCursor.y = Math.max(20, Math.min(580, gamepadCursor.y + ay * 420 * dt));
        preview.pointerWorld = { ...gamepadCursor };
        const hit = renderer.findNodeAt(sim, gamepadCursor, 30);
        preview.hoverNodeId = hit ? hit.id : null;
      }
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed) && !prevButtons[idx];
      if (pressed(0)) {
        const hit = renderer.findNodeAt(sim, gamepadCursor, 32);
        if (hit) {
          if (!preview.fromNodeId && (hit.colonized >= 0.99 || hit.kind === "hub")) {
            preview.fromNodeId = hit.id;
          } else if (preview.fromNodeId && preview.fromNodeId !== hit.id) {
            sim.connectNodes(preview.fromNodeId, hit.id);
            processSimEvents();
            preview.fromNodeId = null;
          }
        }
      }
      if (pressed(2)) triggerEvolve("shift");
      if (pressed(3)) triggerEvolve("mask");
      if (pressed(1)) triggerEvolve("resilience");
      if (pressed(9)) sim.screen = "paused";
      prevButtons = gp.buttons.map((b) => b.pressed);
    };
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    const unbindAutoSave = bindAutoSave(() => progress);
    const getHubPos = () => {
      const hub = sim.nodes.find((n) => n.kind === "hub");
      return hub ? { x: hub.x, y: hub.y } : { x: 500, y: 300 };
    };
    const gameHandle = {
      get state() {
        const mappedScreen = sim.screen === "title" ? "title" : sim.screen === "victory" || sim.screen === "gameover" ? "gameover" : "playing";
        return {
          screen: mappedScreen,
          modeScreen: sim.screen,
          sectorId: sim.sector.id,
          score: Math.round(sim.score),
          lives: sim.screen === "gameover" ? 0 : 1,
          food: Math.round(sim.food * 10) / 10,
          coverage: Math.round(sim.coverage * 10) / 10,
          targetCoverage: sim.sector.targetCoverage,
          skirmishes: sim.activeSkirmishes,
          resistance: Math.round(sim.resistance * 10) / 10,
          corridors: sim.corridors.length,
          evolutions: { ...sim.evolutions },
          player: getHubPos()
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
          processSimEvents();
        }
        hud.sync(sim, seconds);
        renderer.render(sim, preview, timeSec);
      },
      pause() {
        if (sim.screen === "playing") sim.screen = "paused";
      },
      resume() {
        if (sim.screen === "paused") sim.screen = "playing";
      },
      startSector(sectorId) {
        startSector(sectorId ?? progress.selectedSectorId);
      },
      connectNodes(fromId, toId) {
        const ok = sim.connectNodes(fromId, toId);
        processSimEvents();
        return ok;
      },
      evolve(key) {
        return triggerEvolve(key);
      }
    };
    window.game = gameHandle;
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const frame = (nowMs) => {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - lastFrameMs) / 1e3));
      lastFrameMs = nowMs;
      timeSec += dt;
      pollGamepad(dt);
      sim.step(dt);
      processSimEvents();
      hud.sync(sim, dt);
      renderer.render(sim, preview, timeSec);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    window.addEventListener("beforeunload", () => {
      window.removeEventListener("resize", onResize);
      unbindAutoSave();
      audio.dispose();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWFwcy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYXRsYXMubXAzJyxcbiAgY29ubmVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfY29ubmVjdC53YXYnLFxuICBkaXNjb25uZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9kaXNjb25uZWN0LndhdicsXG4gIHNraXJtaXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9za2lybWlzaC53YXYnLFxuICByYWluOiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWluLndhdicsXG4gIHBhdmU6ICdhc3NldHMvYXVkaW8vc2Z4X3BhdmUud2F2JyxcbiAgZXZvbHZlOiAnYXNzZXRzL2F1ZGlvL3NmeF9ldm9sdmUud2F2JyxcbiAgY2FwdHVyZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FwdHVyZS53YXYnLFxuICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICBkZWZlYXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2RlZmVhdC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF0bGFzQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdXBlcmNvbG9ueV9hdGxhc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDc1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiBFeGNsdWRlPGtleW9mIHR5cGVvZiBUUkFDS1MsICdiZ20nPixcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgbWluR2FwTXM/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTZWN0b3JEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFUTEFTX1dJRFRIID0gMTAwMDtcbmV4cG9ydCBjb25zdCBBVExBU19IRUlHSFQgPSA2MDA7XG5cbmV4cG9ydCBjb25zdCBTRUNUT1JTOiBTZWN0b3JEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbWVkaXRlcnJhbmVhbicsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ1NlY3RvciBJIFx1MDBCNyBNZWRpdGVycmFuZWFuIEFyYycsXG4gICAgc3VidGl0bGU6ICdDb2FzdGFsIGNpdHJ1cyBncm92ZXMgJiBsaW1lc3RvbmUgcmlkZ2VzLiBJZGVhbCBmb3IgZXN0YWJsaXNoaW5nIGluaXRpYWwgc3VwZXJjb2xvbnkgc2NlbnQgbmV0d29ya3MuJyxcbiAgICB0YXJnZXRDb3ZlcmFnZTogNzAsXG4gICAgc3RhcnRpbmdGb29kOiAxMzUsXG4gICAgYmFzZVRyYWlsUmFuZ2U6IDIzNSxcbiAgICByYWluSW50ZXJ2YWw6IDM0LFxuICAgIHBhdmVJbnRlcnZhbDogNDYsXG4gICAgbGFuZG1hc3NlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2liZXJpYW4tY29hc3QnLFxuICAgICAgICBuYW1lOiAnQ0lUUlVTIExJVFRPUkFMJyxcbiAgICAgICAgYmlvbWU6ICdjb2FzdGFsJyxcbiAgICAgICAgZmlsbDogJyMyYjNkM2UnLFxuICAgICAgICBzdHJva2U6ICcjNTg3ODc3JyxcbiAgICAgICAgbGFiZWxQb3M6IHsgeDogMjQ1LCB5OiAxNTUgfSxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA5MCwgeTogMTcwIH0sIHsgeDogMTc1LCB5OiAxMTAgfSwgeyB4OiAzNDAsIHk6IDEwNSB9LFxuICAgICAgICAgIHsgeDogNDIwLCB5OiAxNzUgfSwgeyB4OiAzOTAsIHk6IDMxNSB9LCB7IHg6IDI4MCwgeTogMzY1IH0sXG4gICAgICAgICAgeyB4OiAxMzUsIHk6IDM0MCB9LCB7IHg6IDgwLCB5OiAyNTUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncHJvdmVuY2UtcmlkZ2UnLFxuICAgICAgICBuYW1lOiAnTElNRVNUT05FIFNDUlVCJyxcbiAgICAgICAgYmlvbWU6ICdzY3J1YicsXG4gICAgICAgIGZpbGw6ICcjMzM0MjNjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzY3ODI3MycsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDU2NSwgeTogMTQ1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNDA1LCB5OiAxNTUgfSwgeyB4OiA1MzAsIHk6IDk1IH0sIHsgeDogNzAwLCB5OiAxMjAgfSxcbiAgICAgICAgICB7IHg6IDc0NSwgeTogMjMwIH0sIHsgeDogNjUwLCB5OiAzMjAgfSwgeyB4OiA0NjUsIHk6IDMxMCB9LFxuICAgICAgICAgIHsgeDogNDEwLCB5OiAyNDUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHlycmhlbmlhbi1wZW5pbnN1bGEnLFxuICAgICAgICBuYW1lOiAnSEFSQk9SIEJBU0lOJyxcbiAgICAgICAgYmlvbWU6ICd1cmJhbicsXG4gICAgICAgIGZpbGw6ICcjMmUzOTQyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzYyNzY4NycsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDc1MCwgeTogNDU1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNTYwLCB5OiAzMzUgfSwgeyB4OiA3MzUsIHk6IDI5NSB9LCB7IHg6IDg5NSwgeTogMzI1IH0sXG4gICAgICAgICAgeyB4OiA5MjAsIHk6IDQ1MCB9LCB7IHg6IDgyNSwgeTogNTI1IH0sIHsgeDogNjE1LCB5OiA1MTUgfSxcbiAgICAgICAgICB7IHg6IDUxNSwgeTogNDMwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NvdXRoZXJuLWlzbGUnLFxuICAgICAgICBuYW1lOiAnT0xJVkUgVEVSUkFDRScsXG4gICAgICAgIGJpb21lOiAndmFsbGV5JyxcbiAgICAgICAgZmlsbDogJyMzNTQ1M2MnLFxuICAgICAgICBzdHJva2U6ICcjNmM4OTc2JyxcbiAgICAgICAgbGFiZWxQb3M6IHsgeDogMjcwLCB5OiA0MjIgfSxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAxNjUsIHk6IDQxNSB9LCB7IHg6IDM0NSwgeTogMzk1IH0sIHsgeDogNDQ1LCB5OiA0NTUgfSxcbiAgICAgICAgICB7IHg6IDQwNSwgeTogNTM1IH0sIHsgeDogMjEwLCB5OiA1NDAgfSwgeyB4OiAxMzUsIHk6IDQ4MCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG5vZGVzOiBbXG4gICAgICB7IGlkOiAnbS1odWInLCBsYWJlbDogJ1BvcnQgT3JpZ2luJywgeDogMTkwLCB5OiAyNDUsIGtpbmQ6ICdodWInLCB5aWVsZEZvb2Q6IDQuMiwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ20tczEnLCBsYWJlbDogJ0NpdHJ1cyBPcmNoYXJkJywgeDogMzE1LCB5OiAxNzUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNC41LCBjb3ZlcmFnZVdlaWdodDogNywgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdtLXAxJywgbGFiZWw6ICdNYXJzaCBJbnNlY3RzJywgeDogMjc1LCB5OiAzMDUsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiAzLjQsIGNvdmVyYWdlV2VpZ2h0OiA3LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ20tbjEnLCBsYWJlbDogJ1RlcnJhY2UgTmVzdCcsIHg6IDQ0NSwgeTogMjM1LCBraW5kOiAnbmVzdCcsIHlpZWxkRm9vZDogMS41LCBjb3ZlcmFnZVdlaWdodDogMTIsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwLCBwYXZlQ2FuZGlkYXRlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnbS1uYXQxJywgbGFiZWw6ICdUYXBpbm9tYSBSaWRnZScsIHg6IDU3NSwgeTogMTgwLCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiAzLjIsIGNvdmVyYWdlV2VpZ2h0OiAxMSwgZGVmZW5zZTogJ3RlcnJpdG9yaWFsJywgZGVmZW5zZVN0cmVuZ3RoOiAwLjU1IH0sXG4gICAgICB7IGlkOiAnbS1zMicsIGxhYmVsOiAnVmluZXlhcmQgU2xvcGUnLCB4OiA2NzUsIHk6IDIzMCwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA0LjgsIGNvdmVyYWdlV2VpZ2h0OiA4LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ20tcDInLCBsYWJlbDogJ0NsaWZmIENyaWNrZXRzJywgeDogNTQ1LCB5OiAyODAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiAzLjgsIGNvdmVyYWdlV2VpZ2h0OiA3LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ20tbjInLCBsYWJlbDogJ09saXZlIEhvbGxvdycsIHg6IDI5NSwgeTogNDYwLCBraW5kOiAnbmVzdCcsIHlpZWxkRm9vZDogMS42LCBjb3ZlcmFnZVdlaWdodDogMTIsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAnbS1zMycsIGxhYmVsOiAnRmlnIEdyb3ZlJywgeDogMTg1LCB5OiA0NjUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNC4wLCBjb3ZlcmFnZVdlaWdodDogNywgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdtLW5hdDInLCBsYWJlbDogJ0NyZW1hdG9nYXN0ZXInLCB4OiA0MTAsIHk6IDQ3NSwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogMy4wLCBjb3ZlcmFnZVdlaWdodDogMTAsIGRlZmVuc2U6ICd2ZW5vbScsIGRlZmVuc2VTdHJlbmd0aDogMC42IH0sXG4gICAgICB7IGlkOiAnbS1wMycsIGxhYmVsOiAnSGFyYm9yIERvY2tzJywgeDogNjE1LCB5OiA0MDAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiA0LjIsIGNvdmVyYWdlV2VpZ2h0OiA4LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ20tbjMnLCBsYWJlbDogJ0FxdWVkdWN0IEFyY2gnLCB4OiA3NjAsIHk6IDM2MCwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuOCwgY292ZXJhZ2VXZWlnaHQ6IDEzLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ20tbmF0MycsIGxhYmVsOiAnUGhlaWRvbGUgQmFzdGlvbicsIHg6IDg0NSwgeTogNDMwLCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiA0LjAsIGNvdmVyYWdlV2VpZ2h0OiAxMiwgZGVmZW5zZTogJ2FtYnVzaCcsIGRlZmVuc2VTdHJlbmd0aDogMC43MiB9LFxuICAgICAgeyBpZDogJ20tczQnLCBsYWJlbDogJ0NvYXN0YWwgUGluZXMnLCB4OiA3MjAsIHk6IDQ4NSwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA0LjYsIGNvdmVyYWdlV2VpZ2h0OiA4LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhY2lmaWMnLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdTZWN0b3IgSUkgXHUwMEI3IFBhY2lmaWMgUmltIENvcnJpZG9yJyxcbiAgICBzdWJ0aXRsZTogJ0ZvZ2d5IHJlZHdvb2QgdmFsbGV5cywgcHJlZGF0b3J5IGFtYnVzaCB6b25lcywgYW5kIGV4cGFuZGluZyBjb2FzdGFsIGhpZ2h3YXlzLicsXG4gICAgdGFyZ2V0Q292ZXJhZ2U6IDc1LFxuICAgIHN0YXJ0aW5nRm9vZDogMTMwLFxuICAgIGJhc2VUcmFpbFJhbmdlOiAyMjUsXG4gICAgcmFpbkludGVydmFsOiAyNixcbiAgICBwYXZlSW50ZXJ2YWw6IDM2LFxuICAgIGxhbmRtYXNzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZWR3b29kLW5vcnRoJyxcbiAgICAgICAgbmFtZTogJ0ZPR0dZIFJFRFdPT0RTJyxcbiAgICAgICAgYmlvbWU6ICdmb3Jlc3QnLFxuICAgICAgICBmaWxsOiAnIzI2M2IzOCcsXG4gICAgICAgIHN0cm9rZTogJyM1MTdhNzInLFxuICAgICAgICBsYWJlbFBvczogeyB4OiAyMzAsIHk6IDEyNSB9LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDc1LCB5OiAxMjUgfSwgeyB4OiAyNTUsIHk6IDgwIH0sIHsgeDogNDMwLCB5OiAxMTUgfSxcbiAgICAgICAgICB7IHg6IDQ1NSwgeTogMjQ1IH0sIHsgeDogMzI1LCB5OiAyOTAgfSwgeyB4OiAxMjAsIHk6IDI2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcmNoYXJkLWNlbnRyYWwnLFxuICAgICAgICBuYW1lOiAnT1JDSEFSRCBWQUxMRVknLFxuICAgICAgICBiaW9tZTogJ3ZhbGxleScsXG4gICAgICAgIGZpbGw6ICcjMzM0NDNhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzZhOGE3MycsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDU2MCwgeTogMjQ1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNDE1LCB5OiAxNDUgfSwgeyB4OiA2NDUsIHk6IDEwMCB9LCB7IHg6IDg3NSwgeTogMTQ1IH0sXG4gICAgICAgICAgeyB4OiA5MTAsIHk6IDI5NSB9LCB7IHg6IDcyNSwgeTogMzUwIH0sIHsgeDogNDUwLCB5OiAzMzAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWV0cm8tc291dGgnLFxuICAgICAgICBuYW1lOiAnTUVUUk8gU1BSQVdMJyxcbiAgICAgICAgYmlvbWU6ICd1cmJhbicsXG4gICAgICAgIGZpbGw6ICcjMmMzNzQyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzVlNzM4NycsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDQ4NSwgeTogNTA1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMTQ1LCB5OiAzMzUgfSwgeyB4OiA0NDAsIHk6IDM1NSB9LCB7IHg6IDgxMCwgeTogMzc1IH0sXG4gICAgICAgICAgeyB4OiA4NzAsIHk6IDUxNSB9LCB7IHg6IDYyNSwgeTogNTQ1IH0sIHsgeDogMjE1LCB5OiA1MzAgfSxcbiAgICAgICAgICB7IHg6IDEwNSwgeTogNDQwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgaWQ6ICdwLWh1YicsIGxhYmVsOiAnQmF5IEVzdHVhcnknLCB4OiAxNjUsIHk6IDE5NSwga2luZDogJ2h1YicsIHlpZWxkRm9vZDogNC4wLCBjb3ZlcmFnZVdlaWdodDogOSwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdwLXMxJywgbGFiZWw6ICdBcGhpZCBDYW5vcHknLCB4OiAyOTUsIHk6IDE1NSwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA0LjYsIGNvdmVyYWdlV2VpZ2h0OiA2LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ3AtcDEnLCBsYWJlbDogJ0Zlcm4gTGl0dGVyJywgeDogMjU1LCB5OiAyNTAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiAzLjYsIGNvdmVyYWdlV2VpZ2h0OiA2LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AtbmF0MScsIGxhYmVsOiAnVmVsdmV0eSBUcmVlIEFudCcsIHg6IDQxNSwgeTogMTg1LCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiAzLjQsIGNvdmVyYWdlV2VpZ2h0OiAxMCwgZGVmZW5zZTogJ3RlcnJpdG9yaWFsJywgZGVmZW5zZVN0cmVuZ3RoOiAwLjY1IH0sXG4gICAgICB7IGlkOiAncC1uMScsIGxhYmVsOiAnVmFsbGV5IEN1bHZlcnQnLCB4OiA1NDAsIHk6IDE2MCwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuNSwgY292ZXJhZ2VXZWlnaHQ6IDExLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AtczInLCBsYWJlbDogJ0FsbW9uZCBHcm92ZScsIHg6IDY4NSwgeTogMTU1LCBraW5kOiAnc3VnYXInLCB5aWVsZEZvb2Q6IDUuMCwgY292ZXJhZ2VXZWlnaHQ6IDcsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAncC1uYXQyJywgbGFiZWw6ICdIYXJ2ZXN0ZXIgTmVzdCcsIHg6IDgxMCwgeTogMjE1LCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiAzLjgsIGNvdmVyYWdlV2VpZ2h0OiAxMSwgZGVmZW5zZTogJ3Zlbm9tJywgZGVmZW5zZVN0cmVuZ3RoOiAwLjc4IH0sXG4gICAgICB7IGlkOiAncC1wMicsIGxhYmVsOiAnSXJyaWdhdGlvbiBDYW5hbCcsIHg6IDY1NSwgeTogMjc1LCBraW5kOiAncHJvdGVpbicsIHlpZWxkRm9vZDogNC4wLCBjb3ZlcmFnZVdlaWdodDogNywgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAsIHBhdmVDYW5kaWRhdGU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwLW4yJywgbGFiZWw6ICdGb290aGlsbCBDcmVlaycsIHg6IDQ5NSwgeTogMjk1LCBraW5kOiAnbmVzdCcsIHlpZWxkRm9vZDogMS43LCBjb3ZlcmFnZVdlaWdodDogMTEsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAncC1zMycsIGxhYmVsOiAnQ29hc3RhbCBHYXJkZW5zJywgeDogMTkwLCB5OiA0MDUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNC4yLCBjb3ZlcmFnZVdlaWdodDogNiwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdwLW5hdDMnLCBsYWJlbDogJ1NwaWRlciBBbWJ1c2gnLCB4OiAzNDUsIHk6IDQyMCwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogMy41LCBjb3ZlcmFnZVdlaWdodDogMTAsIGRlZmVuc2U6ICdhbWJ1c2gnLCBkZWZlbnNlU3RyZW5ndGg6IDAuNzIgfSxcbiAgICAgIHsgaWQ6ICdwLXAzJywgbGFiZWw6ICdSYWlsIENvcnJpZG9yJywgeDogNDk1LCB5OiA0MzAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiA0LjAsIGNvdmVyYWdlV2VpZ2h0OiA3LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AtbjMnLCBsYWJlbDogJ0JvdGFuaWMgUGFyaycsIHg6IDY1MCwgeTogNDM1LCBraW5kOiAnbmVzdCcsIHlpZWxkRm9vZDogMS44LCBjb3ZlcmFnZVdlaWdodDogMTIsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAncC1zNCcsIGxhYmVsOiAnQXZvY2FkbyBIaWxscycsIHg6IDc5MCwgeTogNDU1LCBraW5kOiAnc3VnYXInLCB5aWVsZEZvb2Q6IDUuMiwgY292ZXJhZ2VXZWlnaHQ6IDgsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAncC1uYXQ0JywgbGFiZWw6ICdGaXJlIEFudCBCb3JkZXInLCB4OiAyODAsIHk6IDUwMCwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogNC4wLCBjb3ZlcmFnZVdlaWdodDogMTEsIGRlZmVuc2U6ICd2ZW5vbScsIGRlZmVuc2VTdHJlbmd0aDogMC44NSB9LFxuICAgICAgeyBpZDogJ3AtbjQnLCBsYWJlbDogJ1NvdXRoIFZpYWR1Y3QnLCB4OiA1NjAsIHk6IDUxMCwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuNSwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnRpbmVudGFsJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnU2VjdG9yIElJSSBcdTAwQjcgVHJhbnMtQ29udGluZW50YWwgU3BhbicsXG4gICAgc3VidGl0bGU6ICdGdWxsIGNvbnRpbmVudGFsIGxvZ2lzdGljcyBhY3Jvc3MgbW9uc29vbiByaXZlciBkZWx0YXMsIGZpZXJjZSBuYXRpdmUgZm9ydHJlc3NlcywgYW5kIG1lZ2FjaXR5IHBhdmluZy4nLFxuICAgIHRhcmdldENvdmVyYWdlOiA4MCxcbiAgICBzdGFydGluZ0Zvb2Q6IDEyNSxcbiAgICBiYXNlVHJhaWxSYW5nZTogMjE1LFxuICAgIHJhaW5JbnRlcnZhbDogMjIsXG4gICAgcGF2ZUludGVydmFsOiAzMCxcbiAgICBsYW5kbWFzc2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnd2VzdC1zdGVwcGUnLFxuICAgICAgICBuYW1lOiAnSElHSExBTkQgU1RFUFBFJyxcbiAgICAgICAgYmlvbWU6ICdzdGVwcGUnLFxuICAgICAgICBmaWxsOiAnIzM4NDEzYScsXG4gICAgICAgIHN0cm9rZTogJyM3NTg1NzQnLFxuICAgICAgICBsYWJlbFBvczogeyB4OiAyMTAsIHk6IDEzNSB9LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDY1LCB5OiAxMzAgfSwgeyB4OiAyODAsIHk6IDg1IH0sIHsgeDogNDM1LCB5OiAxNDAgfSxcbiAgICAgICAgICB7IHg6IDQxMCwgeTogMzE1IH0sIHsgeDogMjE1LCB5OiAzNDUgfSwgeyB4OiA3MCwgeTogMjYwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RlbHRhLWNvcmUnLFxuICAgICAgICBuYW1lOiAnTU9OU09PTiBERUxUQScsXG4gICAgICAgIGJpb21lOiAnY29hc3RhbCcsXG4gICAgICAgIGZpbGw6ICcjMjYzYTNlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzRlNzc4MCcsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDU0NSwgeTogMTI1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNDM1LCB5OiAxMDUgfSwgeyB4OiA3MDAsIHk6IDkwIH0sIHsgeDogOTE1LCB5OiAxNTUgfSxcbiAgICAgICAgICB7IHg6IDkyNSwgeTogMzI1IH0sIHsgeDogNzQ1LCB5OiAzNTUgfSwgeyB4OiA0MzUsIHk6IDMyNSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZWdhY2l0eS1iYXNpbicsXG4gICAgICAgIG5hbWU6ICdNRUdBQ0lUWSBDT1JFJyxcbiAgICAgICAgYmlvbWU6ICd1cmJhbicsXG4gICAgICAgIGZpbGw6ICcjMmIzNDQwJyxcbiAgICAgICAgc3Ryb2tlOiAnIzViNmU4NCcsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDUzMCwgeTogNTI1IH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMTE1LCB5OiAzNjUgfSwgeyB4OiA0NTUsIHk6IDM1NSB9LCB7IHg6IDg2NSwgeTogMzY1IH0sXG4gICAgICAgICAgeyB4OiA5MDUsIHk6IDUwNSB9LCB7IHg6IDY2MCwgeTogNTUwIH0sIHsgeDogMjEwLCB5OiA1NDAgfSxcbiAgICAgICAgICB7IHg6IDk1LCB5OiA0NTUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2MtaHViJywgbGFiZWw6ICdEZWx0YSBQb3J0JywgeDogNTAwLCB5OiAyOTUsIGtpbmQ6ICdodWInLCB5aWVsZEZvb2Q6IDQuNSwgY292ZXJhZ2VXZWlnaHQ6IDgsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAnYy1zMScsIGxhYmVsOiAnUml2ZXIgUmVlZHMnLCB4OiAzNzUsIHk6IDIzMCwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA0LjYsIGNvdmVyYWdlV2VpZ2h0OiA2LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2MtcDEnLCBsYWJlbDogJ1NpbHQgRmxhdHMnLCB4OiA2MjUsIHk6IDI0NSwga2luZDogJ3Byb3RlaW4nLCB5aWVsZEZvb2Q6IDQuMCwgY292ZXJhZ2VXZWlnaHQ6IDYsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwLCBwYXZlQ2FuZGlkYXRlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYy1uMScsIGxhYmVsOiAnQ2FuYWwgTG9jaycsIHg6IDQ5NSwgeTogMTc1LCBraW5kOiAnbmVzdCcsIHlpZWxkRm9vZDogMS42LCBjb3ZlcmFnZVdlaWdodDogOSwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAsIHBhdmVDYW5kaWRhdGU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdjLW5hdDEnLCBsYWJlbDogJ0FybXkgQW50IFRyYWlsJywgeDogMjYwLCB5OiAxNzAsIGtpbmQ6ICduYXRpdmUnLCB5aWVsZEZvb2Q6IDMuNiwgY292ZXJhZ2VXZWlnaHQ6IDksIGRlZmVuc2U6ICdhbWJ1c2gnLCBkZWZlbnNlU3RyZW5ndGg6IDAuNzggfSxcbiAgICAgIHsgaWQ6ICdjLXMyJywgbGFiZWw6ICdTdGVwcGUgTmVjdGFyJywgeDogMTM1LCB5OiAxODUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNS4wLCBjb3ZlcmFnZVdlaWdodDogNywgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdjLXAyJywgbGFiZWw6ICdHb3JnZSBCZWV0bGVzJywgeDogMjEwLCB5OiAyODAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiA0LjAsIGNvdmVyYWdlV2VpZ2h0OiA2LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2MtbmF0MicsIGxhYmVsOiAnV2VhdmVyIENhbm9weScsIHg6IDY1MCwgeTogMTQ1LCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiAzLjgsIGNvdmVyYWdlV2VpZ2h0OiA5LCBkZWZlbnNlOiAndGVycml0b3JpYWwnLCBkZWZlbnNlU3RyZW5ndGg6IDAuOCB9LFxuICAgICAgeyBpZDogJ2MtczMnLCBsYWJlbDogJ01hbmdvIEVzdGF0ZScsIHg6IDgxNSwgeTogMTgwLCBraW5kOiAnc3VnYXInLCB5aWVsZEZvb2Q6IDUuMiwgY292ZXJhZ2VXZWlnaHQ6IDcsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwIH0sXG4gICAgICB7IGlkOiAnYy1uMicsIGxhYmVsOiAnRWFzdCBGbG9vZHdhbGwnLCB4OiA4NDAsIHk6IDI4NSwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuOCwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2MtbmF0MycsIGxhYmVsOiAnQnVsbGV0IEFudCBEZW4nLCB4OiA3MjUsIHk6IDMxNSwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogNC4yLCBjb3ZlcmFnZVdlaWdodDogMTAsIGRlZmVuc2U6ICd2ZW5vbScsIGRlZmVuc2VTdHJlbmd0aDogMC44OCB9LFxuICAgICAgeyBpZDogJ2MtbjMnLCBsYWJlbDogJ1dlc3QgT3ZlcnBhc3MnLCB4OiAzNjUsIHk6IDM5NSwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuNiwgY292ZXJhZ2VXZWlnaHQ6IDksIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwLCBwYXZlQ2FuZGlkYXRlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYy1wMycsIGxhYmVsOiAnTWFya2V0IERpc3RyaWN0JywgeDogNTI1LCB5OiA0MjAsIGtpbmQ6ICdwcm90ZWluJywgeWllbGRGb29kOiA0LjQsIGNvdmVyYWdlV2VpZ2h0OiA3LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCwgcGF2ZUNhbmRpZGF0ZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2MtczQnLCBsYWJlbDogJ1Jvb2Z0b3AgRmxvcmEnLCB4OiA2NzUsIHk6IDQyNSwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA0LjgsIGNvdmVyYWdlV2VpZ2h0OiA3LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2MtbmF0NCcsIGxhYmVsOiAnVGVybWl0ZSBNb3VuZCcsIHg6IDIyNSwgeTogNDM1LCBraW5kOiAnbmF0aXZlJywgeWllbGRGb29kOiAzLjgsIGNvdmVyYWdlV2VpZ2h0OiA5LCBkZWZlbnNlOiAndGVycml0b3JpYWwnLCBkZWZlbnNlU3RyZW5ndGg6IDAuODIgfSxcbiAgICAgIHsgaWQ6ICdjLW40JywgbGFiZWw6ICdTb3V0aCBTdWJ1cmInLCB4OiAxNjUsIHk6IDQ5NSwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuOCwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2MtbmF0NScsIGxhYmVsOiAnVXJiYW4gRmlyZSBBbnRzJywgeDogODE1LCB5OiA0NTUsIGtpbmQ6ICduYXRpdmUnLCB5aWVsZEZvb2Q6IDQuNSwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAndmVub20nLCBkZWZlbnNlU3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBpZDogJ2MtczUnLCBsYWJlbDogJ0JvdGFuaWNhbCBEb21lJywgeDogNDM1LCB5OiA1MDUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNS4wLCBjb3ZlcmFnZVdlaWdodDogOCwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbmRsZXNzJyxcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnRW5kbGVzcyBcdTAwQjcgR2xvYmFsIFN1cGVyY29sb255JyxcbiAgICBzdWJ0aXRsZTogJ0NvbnRpbnVvdXMgZXhwYW5zaW9uIHRlbGVtZXRyeS4gUmVhY2ggMTAwJSBjb3ZlcmFnZSBhbmQgZW5kdXJlIGVzY2FsYXRpbmcgc3Rvcm1zICYgcGF2aW5nIGZvciBoaWdoIHNjb3JlLicsXG4gICAgdGFyZ2V0Q292ZXJhZ2U6IDEwMCxcbiAgICBzdGFydGluZ0Zvb2Q6IDE0NSxcbiAgICBiYXNlVHJhaWxSYW5nZTogMjMwLFxuICAgIHJhaW5JbnRlcnZhbDogMjQsXG4gICAgcGF2ZUludGVydmFsOiAzNCxcbiAgICBlbmRsZXNzOiB0cnVlLFxuICAgIGxhbmRtYXNzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwYW5nZWEtd2VzdCcsXG4gICAgICAgIG5hbWU6ICdXRVNURVJOIEJBU0lOJyxcbiAgICAgICAgYmlvbWU6ICdmb3Jlc3QnLFxuICAgICAgICBmaWxsOiAnIzI4M2QzYicsXG4gICAgICAgIHN0cm9rZTogJyM1NTdkNzknLFxuICAgICAgICBsYWJlbFBvczogeyB4OiAyMzAsIHk6IDE1MCB9LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDc1LCB5OiAxMjAgfSwgeyB4OiAzNTAsIHk6IDg1IH0sIHsgeDogNDgwLCB5OiAxNjAgfSxcbiAgICAgICAgICB7IHg6IDQ0MCwgeTogNDcwIH0sIHsgeDogMjQwLCB5OiA1MzAgfSwgeyB4OiA4NSwgeTogNDIwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BhbmdlYS1lYXN0JyxcbiAgICAgICAgbmFtZTogJ0VBU1RFUk4gQVJDSElQRUxBR08nLFxuICAgICAgICBiaW9tZTogJ3ZhbGxleScsXG4gICAgICAgIGZpbGw6ICcjMzE0MjNiJyxcbiAgICAgICAgc3Ryb2tlOiAnIzYzODI3NScsXG4gICAgICAgIGxhYmVsUG9zOiB7IHg6IDc0NSwgeTogMTUwIH0sXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNTE1LCB5OiAxMTUgfSwgeyB4OiA4ODAsIHk6IDEwMCB9LCB7IHg6IDkzMCwgeTogMzIwIH0sXG4gICAgICAgICAgeyB4OiA4NjUsIHk6IDUyMCB9LCB7IHg6IDU0NSwgeTogNTMwIH0sIHsgeDogNDk1LCB5OiAzMTAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2UtaHViJywgbGFiZWw6ICdQcmltYXJ5IE5lc3QnLCB4OiA0OTAsIHk6IDMwMCwga2luZDogJ2h1YicsIHlpZWxkRm9vZDogNC44LCBjb3ZlcmFnZVdlaWdodDogOCwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdlLXMxJywgbGFiZWw6ICdQaW5lIEhvbmV5ZGV3JywgeDogMzU1LCB5OiAyMTUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNC44LCBjb3ZlcmFnZVdlaWdodDogNiwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdlLXAxJywgbGFiZWw6ICdDcmVlayBMYXJ2YWUnLCB4OiAzNTUsIHk6IDM4NSwga2luZDogJ3Byb3RlaW4nLCB5aWVsZEZvb2Q6IDQuMiwgY292ZXJhZ2VXZWlnaHQ6IDYsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwLCBwYXZlQ2FuZGlkYXRlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnZS1zMicsIGxhYmVsOiAnT3JjaGFyZCBCZWx0JywgeDogNjM1LCB5OiAyMTUsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNC44LCBjb3ZlcmFnZVdlaWdodDogNiwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdlLXAyJywgbGFiZWw6ICdIYXJib3IgQ2FyZ28nLCB4OiA2MzUsIHk6IDM4NSwga2luZDogJ3Byb3RlaW4nLCB5aWVsZEZvb2Q6IDQuMiwgY292ZXJhZ2VXZWlnaHQ6IDYsIGRlZmVuc2U6ICdub25lJywgZGVmZW5zZVN0cmVuZ3RoOiAwLCBwYXZlQ2FuZGlkYXRlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnZS1uMScsIGxhYmVsOiAnTm9ydGggUmlkZ2UnLCB4OiA0OTAsIHk6IDE0NSwga2luZDogJ25lc3QnLCB5aWVsZEZvb2Q6IDEuOCwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2UtbjInLCBsYWJlbDogJ1NvdXRoIENhdXNld2F5JywgeDogNDkwLCB5OiA0NjUsIGtpbmQ6ICduZXN0JywgeWllbGRGb29kOiAxLjgsIGNvdmVyYWdlV2VpZ2h0OiAxMCwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAsIHBhdmVDYW5kaWRhdGU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdlLW5hdDEnLCBsYWJlbDogJ1dvb2RsYW5kIEFudHMnLCB4OiAyMTUsIHk6IDE4NSwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogMy44LCBjb3ZlcmFnZVdlaWdodDogMTAsIGRlZmVuc2U6ICd0ZXJyaXRvcmlhbCcsIGRlZmVuc2VTdHJlbmd0aDogMC43IH0sXG4gICAgICB7IGlkOiAnZS1uYXQyJywgbGFiZWw6ICdDYW55b24gUHJlZGF0b3JzJywgeDogMjA1LCB5OiA0MjUsIGtpbmQ6ICduYXRpdmUnLCB5aWVsZEZvb2Q6IDQuMCwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAnYW1idXNoJywgZGVmZW5zZVN0cmVuZ3RoOiAwLjc4IH0sXG4gICAgICB7IGlkOiAnZS1uYXQzJywgbGFiZWw6ICdDb2FzdGFsIFN0aW5nZXJzJywgeDogNzc1LCB5OiAxODUsIGtpbmQ6ICduYXRpdmUnLCB5aWVsZEZvb2Q6IDQuMCwgY292ZXJhZ2VXZWlnaHQ6IDEwLCBkZWZlbnNlOiAndmVub20nLCBkZWZlbnNlU3RyZW5ndGg6IDAuNzggfSxcbiAgICAgIHsgaWQ6ICdlLW5hdDQnLCBsYWJlbDogJ1VyYmFuIFN0cm9uZ2hvbGQnLCB4OiA3ODUsIHk6IDQyNSwga2luZDogJ25hdGl2ZScsIHlpZWxkRm9vZDogNC4yLCBjb3ZlcmFnZVdlaWdodDogMTAsIGRlZmVuc2U6ICd0ZXJyaXRvcmlhbCcsIGRlZmVuc2VTdHJlbmd0aDogMC44NCB9LFxuICAgICAgeyBpZDogJ2UtczMnLCBsYWJlbDogJ1dlc3QgQ2Fub3B5JywgeDogMTM1LCB5OiAzMDAsIGtpbmQ6ICdzdWdhcicsIHlpZWxkRm9vZDogNS4yLCBjb3ZlcmFnZVdlaWdodDogOCwgZGVmZW5zZTogJ25vbmUnLCBkZWZlbnNlU3RyZW5ndGg6IDAgfSxcbiAgICAgIHsgaWQ6ICdlLXM0JywgbGFiZWw6ICdFYXN0IFRlcnJhY2UnLCB4OiA4NjUsIHk6IDMwMCwga2luZDogJ3N1Z2FyJywgeWllbGRGb29kOiA1LjIsIGNvdmVyYWdlV2VpZ2h0OiA4LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2UtbjMnLCBsYWJlbDogJ0hpZ2hsYW5kIFJlbGF5JywgeDogMzE1LCB5OiA0OTUsIGtpbmQ6ICduZXN0JywgeWllbGRGb29kOiAxLjgsIGNvdmVyYWdlV2VpZ2h0OiA5LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgICAgeyBpZDogJ2UtbjQnLCBsYWJlbDogJ0RlbHRhIFJlbGF5JywgeDogNjk1LCB5OiA0OTUsIGtpbmQ6ICduZXN0JywgeWllbGRGb29kOiAxLjgsIGNvdmVyYWdlV2VpZ2h0OiA5LCBkZWZlbnNlOiAnbm9uZScsIGRlZmVuc2VTdHJlbmd0aDogMCB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2VjdG9yQnlJZChpZDogc3RyaW5nKTogU2VjdG9yRGVmIHtcbiAgcmV0dXJuIFNFQ1RPUlMuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpID8/IFNFQ1RPUlNbMF07XG59XG4iLCAiaW1wb3J0IHsgU0VDVE9SUyB9IGZyb20gJy4vbWFwcyc7XG5pbXBvcnQgdHlwZSB7IEF0bGFzU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEV2b2x1dGlvbktleSwgU2F2ZVByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKHNlY3RvcklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U2VjdG9yOiAoc2VjdG9ySWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25Fdm9sdmU6IChrZXk6IEV2b2x1dGlvbktleSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVQYXVzZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmV0dXJuVG9NZW51OiAoKSA9PiB2b2lkO1xuICBvbk5leHRTZWN0b3I6ICgpID0+IHZvaWQ7XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEF0bGFzSHVkIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBzdGF0Rm9vZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWZvb2QnKSE7XG4gIHByaXZhdGUgc3RhdEZvb2RSYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZm9vZC1yYXRlJykhO1xuICBwcml2YXRlIHN0YXRDb3ZlcmFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNvdmVyYWdlJykhO1xuICBwcml2YXRlIHN0YXRTa2lybWlzaGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2tpcm1pc2hlcycpITtcbiAgcHJpdmF0ZSBzdGF0UmVzaXN0YW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXJlc2lzdGFuY2UnKSE7XG4gIHByaXZhdGUgaHVkU2VjdG9yTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VjdG9yLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkU2VjdG9ySGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VjdG9yLWhpbnQnKSE7XG4gIHByaXZhdGUgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgb3ZlcmxheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktdGl0bGUnKSE7XG4gIHByaXZhdGUgb3ZlcmxheUd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZ3VpZGUnKSE7XG4gIHByaXZhdGUgb3ZlcmxheVBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktcGF1c2UnKSE7XG4gIHByaXZhdGUgb3ZlcmxheUVuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWVuZCcpITtcbiAgcHJpdmF0ZSBzZWN0b3JTZWxlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3Itc2VsZWN0b3InKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UaXRsZUd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnRQYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1lbnVQYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudS1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZW5kRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kU3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1YnRpdGxlJykhO1xuICBwcml2YXRlIGVuZENvdmVyYWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1jb3ZlcmFnZScpITtcbiAgcHJpdmF0ZSBlbmRGb29kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1mb29kJykhO1xuICBwcml2YXRlIGVuZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5FbmRQcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtcHJpbWFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVuZFJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtcmV0cnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5FbmRNZW51ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtbWVudScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZXZvQnV0dG9uczogUmVjb3JkPEV2b2x1dGlvbktleSwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0ge1xuICAgIHNoaWZ0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZvLXNoaWZ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgbWFzazogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2by1tYXNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgcmVzaWxpZW5jZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2by1yZXNpbGllbmNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gIH07XG4gIHByaXZhdGUgZXZvQ29zdHM6IFJlY29yZDxFdm9sdXRpb25LZXksIEhUTUxFbGVtZW50PiA9IHtcbiAgICBzaGlmdDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2by1zaGlmdC1jb3N0JykhLFxuICAgIG1hc2s6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldm8tbWFzay1jb3N0JykhLFxuICAgIHJlc2lsaWVuY2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldm8tcmVzaWxpZW5jZS1jb3N0JykhLFxuICB9O1xuICBwcml2YXRlIGV2b1BpcHM6IFJlY29yZDxFdm9sdXRpb25LZXksIEhUTUxFbGVtZW50PiA9IHtcbiAgICBzaGlmdDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2by1zaGlmdC1waXBzJykhLFxuICAgIG1hc2s6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldm8tbWFzay1waXBzJykhLFxuICAgIHJlc2lsaWVuY2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldm8tcmVzaWxpZW5jZS1waXBzJykhLFxuICB9O1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRTZWN0b3JJZCA9IFNFQ1RPUlNbMF0uaWQ7XG4gIHByaXZhdGUgYWxlcnRUaW1lciA9IDA7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICBjYWxsYmFja3Mub25TdGFydCh0aGlzLnNlbGVjdGVkU2VjdG9ySWQpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVGl0bGVHdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuR3VpZGVDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlc3VtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIGNhbGxiYWNrcy5vblRvZ2dsZVBhdXNlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXN0YXJ0UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICBjYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NZW51UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICBjYWxsYmFja3Mub25SZXR1cm5Ub01lbnUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkVuZFByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICBjYWxsYmFja3Mub25OZXh0U2VjdG9yKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5FbmRSZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIGNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkVuZE1lbnUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICBjYWxsYmFja3Mub25SZXR1cm5Ub01lbnUoKTtcbiAgICB9KTtcblxuICAgIChbJ3NoaWZ0JywgJ21hc2snLCAncmVzaWxpZW5jZSddIGFzIEV2b2x1dGlvbktleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIHRoaXMuZXZvQnV0dG9uc1trZXldLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjYWxsYmFja3Mub25Fdm9sdmUoa2V5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVG91Y2gtYXdhcmUgY29udHJvbCBoaW50XG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRoaXMuaHVkU2VjdG9ySGludC50ZXh0Q29udGVudCA9ICdUYXAgb3IgZHJhZyBiZXR3ZWVuIG5vZGVzIHRvIGxpbmsgc2NlbnQgY29ycmlkb3JzLiBUYXAgYSB0cmFpbCB0byBwcnVuZS4nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTZWN0b3JTZWxlY3Rvcihwcm9ncmVzczogU2F2ZVByb2dyZXNzKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFNlY3RvcklkID0gcHJvZ3Jlc3Muc2VsZWN0ZWRTZWN0b3JJZDtcbiAgICB0aGlzLnNlY3RvclNlbGVjdG9yLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIFNFQ1RPUlMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgc2VjdG9yLW9wdCR7cy5pZCA9PT0gdGhpcy5zZWxlY3RlZFNlY3RvcklkID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgY29uc3QgY2xlYXJlZCA9IHByb2dyZXNzLmNsZWFyZWRTZWN0b3JzLmluY2x1ZGVzKHMuaWQpO1xuICAgICAgY29uc3QgYmVzdCA9IHByb2dyZXNzLmJlc3RTY29yZXNbcy5pZF07XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0b3Itb3B0LW5hbWVcIj5cbiAgICAgICAgICA8c3Bhbj4ke3MubmFtZS5yZXBsYWNlKC9eU2VjdG9yIFtJVlhdKyBcdTAwQjcgLywgJycpfTwvc3Bhbj5cbiAgICAgICAgICAke2NsZWFyZWQgPyAnPHNwYW4gY2xhc3M9XCJzZWN0b3ItY2xlYXJlZFwiPkNMRUFSRUQ8L3NwYW4+JyA6ICcnfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rvci1vcHQtbWV0YVwiPlxuICAgICAgICAgIFRhcmdldDogJHtzLmVuZGxlc3MgPyAnRW5kbGVzcycgOiBgJHtzLnRhcmdldENvdmVyYWdlfSVgfSR7YmVzdCA/IGAgXHUwMEI3IEJlc3QgJHtiZXN0fWAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkU2VjdG9ySWQgPSBzLmlkO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFNlY3RvcihzLmlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJTZWN0b3JTZWxlY3Rvcih7IC4uLnByb2dyZXNzLCBzZWxlY3RlZFNlY3RvcklkOiBzLmlkIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2VjdG9yU2VsZWN0b3IuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0FsZXJ0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ2RhbmdlcicgfCAncmFpbicgPSAnaW5mbycsIGR1cmF0aW9uID0gNC4yKTogdm9pZCB7XG4gICAgdGhpcy5hbGVydEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdkYW5nZXInLCAncmFpbicpO1xuICAgIGlmICh0b25lID09PSAnZGFuZ2VyJykgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICBpZiAodG9uZSA9PT0gJ3JhaW4nKSB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3JhaW4nKTtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmFsZXJ0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICB9XG5cbiAgcHVibGljIGlzR3VpZGVPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5vdmVybGF5R3VpZGUuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoc2ltOiBBdGxhc1NpbXVsYXRpb24sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hbGVydFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5hbGVydFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWxlcnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGluR2FtZSA9IHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIWluR2FtZSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFpbkdhbWUpO1xuXG4gICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5vdmVybGF5UGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2ltLnNjcmVlbiAhPT0gJ3BhdXNlZCcpO1xuXG4gICAgY29uc3QgaXNFbmQgPSBzaW0uc2NyZWVuID09PSAndmljdG9yeScgfHwgc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLm92ZXJsYXlFbmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRW5kKTtcblxuICAgIGlmIChpc0VuZCkge1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLmVuZEV5ZWJyb3cudGV4dENvbnRlbnQgPSAnU2VjdG9yIFVuaWZpZWQnO1xuICAgICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ01lZ2EtQ29sb255IFVuaXR5JztcbiAgICAgICAgdGhpcy5lbmRTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGBTY2VudC1zaWduYXR1cmUgY29oZXNpb24gcmVhY2hlZCBhY3Jvc3MgJHtzaW0uc2VjdG9yLm5hbWV9LmA7XG4gICAgICAgIHRoaXMuYnRuRW5kUHJpbWFyeS5zdHlsZS5kaXNwbGF5ID0gJyc7XG4gICAgICAgIGNvbnN0IGhhc05leHQgPSBzaW0uc2VjdG9yLmluZGV4IDwgU0VDVE9SUy5sZW5ndGggLSAxO1xuICAgICAgICB0aGlzLmJ0bkVuZFByaW1hcnkudGV4dENvbnRlbnQgPSBoYXNOZXh0ID8gJ05leHQgU2VjdG9yJyA6ICdFbmRsZXNzIEF0bGFzJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW5kRXllYnJvdy50ZXh0Q29udGVudCA9ICdMb2dpc3RpY3MgQ29sbGFwc2VkJztcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdDb2xvbnkgRnJhZ21lbnRlZCc7XG4gICAgICAgIHRoaXMuZW5kU3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICAgIHNpbS5yZXNpc3RhbmNlID49IDEwMFxuICAgICAgICAgICAgPyAnTmF0aXZlIGJpb2RpdmVyc2l0eSBkZWZlbnNlcyBzZWFsZWQgdGhlIGNvcnJpZG9yIG5ldHdvcmsgYmVmb3JlIHVuaXR5IHdhcyBhY2hpZXZlZC4nXG4gICAgICAgICAgICA6ICdGb29kIHJlc2VydmVzIHJhbiBkcnkgdW5kZXIgY29ycmlkb3IgdXBrZWVwIGFuZCBib3JkZXIgc2tpcm1pc2hlcy4nO1xuICAgICAgICB0aGlzLmJ0bkVuZFByaW1hcnkuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIH1cbiAgICAgIHRoaXMuZW5kQ292ZXJhZ2UudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNpbS5jb3ZlcmFnZSl9JWA7XG4gICAgICB0aGlzLmVuZEZvb2QudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNpbS5mb29kKX1gO1xuICAgICAgdGhpcy5lbmRTY29yZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc2ltLnNjb3JlKX1gO1xuICAgIH1cblxuICAgIGlmICghaW5HYW1lKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRGb29kLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzaW0uZm9vZCl9YDtcbiAgICBjb25zdCByYXRlID0gc2ltLmZvb2ROZXRSYXRlO1xuICAgIHRoaXMuc3RhdEZvb2RSYXRlLnRleHRDb250ZW50ID0gYCR7cmF0ZSA+PSAwID8gJysnIDogJyd9JHtyYXRlLnRvRml4ZWQoMSl9L3NgO1xuICAgIHRoaXMuc3RhdEZvb2RSYXRlLmNsYXNzTGlzdC50b2dnbGUoJ25lZycsIHJhdGUgPCAtMC4wNSk7XG5cbiAgICB0aGlzLnN0YXRDb3ZlcmFnZS50ZXh0Q29udGVudCA9IHNpbS5zZWN0b3IuZW5kbGVzc1xuICAgICAgPyBgJHtNYXRoLnJvdW5kKHNpbS5jb3ZlcmFnZSl9JWBcbiAgICAgIDogYCR7TWF0aC5yb3VuZChzaW0uY292ZXJhZ2UpfSUgLyAke3NpbS5zZWN0b3IudGFyZ2V0Q292ZXJhZ2V9JWA7XG5cbiAgICB0aGlzLnN0YXRTa2lybWlzaGVzLnRleHRDb250ZW50ID0gYCR7c2ltLmFjdGl2ZVNraXJtaXNoZXN9YDtcbiAgICB0aGlzLnN0YXRTa2lybWlzaGVzLmNsYXNzTGlzdC50b2dnbGUoJ2NvcmFsJywgc2ltLmFjdGl2ZVNraXJtaXNoZXMgPiAwKTtcbiAgICB0aGlzLnN0YXRSZXNpc3RhbmNlLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzaW0ucmVzaXN0YW5jZSl9JWA7XG4gICAgdGhpcy5odWRTZWN0b3JOYW1lLnRleHRDb250ZW50ID0gc2ltLnNlY3Rvci5uYW1lO1xuXG4gICAgKFsnc2hpZnQnLCAnbWFzaycsICdyZXNpbGllbmNlJ10gYXMgRXZvbHV0aW9uS2V5W10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgY29uc3QgbHYgPSBzaW0uZXZvbHV0aW9uc1trZXldO1xuICAgICAgY29uc3QgY29zdCA9IHNpbS5nZXRFdm9sdXRpb25Db3N0KGtleSk7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmV2b0J1dHRvbnNba2V5XTtcbiAgICAgIGNvbnN0IGNvc3RFbCA9IHRoaXMuZXZvQ29zdHNba2V5XTtcbiAgICAgIGNvbnN0IHBpcHNFbCA9IHRoaXMuZXZvUGlwc1trZXldO1xuXG4gICAgICBpZiAoY29zdCA9PT0gbnVsbCkge1xuICAgICAgICBjb3N0RWwudGV4dENvbnRlbnQgPSAnTUFYJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5Jyk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdtYXhlZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29zdEVsLnRleHRDb250ZW50ID0gYCR7Y29zdH0gRmA7XG4gICAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHNpbS5mb29kID49IGNvc3Q7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9ICFjYW5BZmZvcmQ7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIGNhbkFmZm9yZCk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdtYXhlZCcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBwaXBzID0gcGlwc0VsLnF1ZXJ5U2VsZWN0b3JBbGwoJy5ldm8tcGlwJyk7XG4gICAgICBwaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICAgIHBpcC5jbGFzc0xpc3QudG9nZ2xlKCdmaWxsZWQnLCBpZHggPCBsdik7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEFUTEFTX0hFSUdIVCwgQVRMQVNfV0lEVEggfSBmcm9tICcuL21hcHMnO1xuaW1wb3J0IHR5cGUgeyBBdGxhc1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBBdGxhc05vZGUsIFNjZW50Q29ycmlkb3IsIFZlYzIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBJbnRlcmFjdGlvblByZXZpZXcge1xuICBmcm9tTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICBob3Zlck5vZGVJZDogc3RyaW5nIHwgbnVsbDtcbiAgaG92ZXJDb3JyaWRvcklkOiBzdHJpbmcgfCBudWxsO1xuICBwb2ludGVyV29ybGQ6IFZlYzIgfCBudWxsO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEF0bGFzUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmFja2Ryb3BJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmFja2Ryb3BMb2FkZWQgPSBmYWxzZTtcblxuICAvLyBWaWV3cG9ydCB0cmFuc2Zvcm0gKHdvcmxkIDEwMDB4NjAwIC0+IHNjcmVlbiBwaXhlbHMpXG4gIHB1YmxpYyBzY2FsZSA9IDE7XG4gIHB1YmxpYyBvZmZzZXRYID0gMDtcbiAgcHVibGljIG9mZnNldFkgPSAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgQ2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmFja2Ryb3BJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJhY2tkcm9wSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmFja2Ryb3BMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iYWNrZHJvcEltZy5zcmMgPSAnYXNzZXRzL3RleHR1cmVzL2F0bGFzX2JhY2tkcm9wLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG5cbiAgICAvLyBGaXQgMTAwMHg2MDAgYXRsYXMgY29tZm9ydGFibHkgYmV0d2VlbiB0b3AgJiBib3R0b20gSFVEIGJhcnNcbiAgICBjb25zdCBwYWRUb3AgPSB0aGlzLmhlaWdodCA8IDUwMCA/IDUyIDogNjg7XG4gICAgY29uc3QgcGFkQm90dG9tID0gdGhpcy5oZWlnaHQgPCA1MDAgPyA2NCA6IDg4O1xuICAgIGNvbnN0IHBhZFggPSB0aGlzLndpZHRoIDwgNjAwID8gMTQgOiAyODtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHRoaXMud2lkdGggLSBwYWRYICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCB0aGlzLmhlaWdodCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG5cbiAgICB0aGlzLnNjYWxlID0gTWF0aC5taW4oYXZhaWxXIC8gQVRMQVNfV0lEVEgsIGF2YWlsSCAvIEFUTEFTX0hFSUdIVCk7XG4gICAgdGhpcy5vZmZzZXRYID0gKHRoaXMud2lkdGggLSBBVExBU19XSURUSCAqIHRoaXMuc2NhbGUpICogMC41O1xuICAgIHRoaXMub2Zmc2V0WSA9IHBhZFRvcCArIChhdmFpbEggLSBBVExBU19IRUlHSFQgKiB0aGlzLnNjYWxlKSAqIDAuNTtcbiAgfVxuXG4gIHB1YmxpYyBzY3JlZW5Ub1dvcmxkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiBWZWMyIHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gdGhpcy5vZmZzZXRYKSAvIHRoaXMuc2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLm9mZnNldFkpIC8gdGhpcy5zY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGZpbmROb2RlQXQoc2ltOiBBdGxhc1NpbXVsYXRpb24sIHdvcmxkOiBWZWMyLCBoaXRSYWRpdXMgPSAyNik6IEF0bGFzTm9kZSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBBdGxhc05vZGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBoaXRSYWRpdXM7XG4gICAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qobi54IC0gd29ybGQueCwgbi55IC0gd29ybGQueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IG47XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIGZpbmRDb3JyaWRvckF0KHNpbTogQXRsYXNTaW11bGF0aW9uLCB3b3JsZDogVmVjMiwgdGhyZXNob2xkID0gMTMpOiBTY2VudENvcnJpZG9yIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFNjZW50Q29ycmlkb3IgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSB0aHJlc2hvbGQ7XG4gICAgZm9yIChjb25zdCBjIG9mIHNpbS5jb3JyaWRvcnMpIHtcbiAgICAgIGNvbnN0IGEgPSBzaW0uZ2V0Tm9kZShjLmZyb21JZCk7XG4gICAgICBjb25zdCBiID0gc2ltLmdldE5vZGUoYy50b0lkKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICAvLyBFeGNsdWRlIGVuZHBvaW50cyBuZWFyIG5vZGVzIHNvIG5vZGUgY2xpY2tzIHRha2UgcHJpb3JpdHlcbiAgICAgIGlmIChNYXRoLmh5cG90KHdvcmxkLnggLSBhLngsIHdvcmxkLnkgLSBhLnkpIDwgMjYpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3Qod29ybGQueCAtIGIueCwgd29ybGQueSAtIGIueSkgPCAyNikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGQgPSBkaXN0UG9pbnRUb1NlZ21lbnQod29ybGQueCwgd29ybGQueSwgYS54LCBhLnksIGIueCwgYi55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogQXRsYXNTaW11bGF0aW9uLCBwcmV2aWV3OiBJbnRlcmFjdGlvblByZXZpZXcsIHRpbWVTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuXG4gICAgLy8gMS4gRnVsbC1ibGVlZCBjYXJ0b2dyYXBoaWMgb2NlYW4gYmFja2Ryb3BcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgpO1xuXG4gICAgLy8gVHJhbnNmb3JtIGludG8gMTAwMHg2MDAgQXRsYXMgd29ybGQgc3BhY2VcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMub2Zmc2V0WCwgdGhpcy5vZmZzZXRZKTtcbiAgICBjdHguc2NhbGUodGhpcy5zY2FsZSwgdGhpcy5zY2FsZSk7XG5cbiAgICAvLyAyLiBDYXJ0b2dyYXBoaWMgY29vcmRpbmF0ZSBmcmFtZSAmIHN1YnRsZSBncmlkXG4gICAgdGhpcy5kcmF3QXRsYXNHcmlkKGN0eCk7XG5cbiAgICAvLyAzLiBTdHlsaXplZCBjb250aW5lbnRhbCBsYW5kbWFzc2VzICYgZWxldmF0aW9uIGNvbnRvdXJzXG4gICAgdGhpcy5kcmF3TGFuZG1hc3NlcyhjdHgsIHNpbSk7XG5cbiAgICAvLyA0LiBQdWxzaW5nIGh5ZHJvY2FyYm9uIHNjZW50LXNpZ25hdHVyZSB0ZXJyaXRvcnkgZmllbGRzXG4gICAgdGhpcy5kcmF3U2NlbnRUZXJyaXRvcmllcyhjdHgsIHNpbSwgdGltZVNlYyk7XG5cbiAgICAvLyA1LiBSYW5nZSByaW5nIGZvciBzZWxlY3RlZC9kcmFnZ2luZyBzb3VyY2Ugbm9kZVxuICAgIGlmIChwcmV2aWV3LmZyb21Ob2RlSWQpIHtcbiAgICAgIGNvbnN0IHNyYyA9IHNpbS5nZXROb2RlKHByZXZpZXcuZnJvbU5vZGVJZCk7XG4gICAgICBpZiAoc3JjKSB7XG4gICAgICAgIHRoaXMuZHJhd1JhbmdlUmluZyhjdHgsIHNyYywgc2ltLmdldE1heFRyYWlsUmFuZ2UoKSwgdGltZVNlYyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gU2NlbnQgY29ycmlkb3JzICYgYW5pbWF0ZWQgc3VwcGx5IHB1bHNlc1xuICAgIHRoaXMuZHJhd0NvcnJpZG9ycyhjdHgsIHNpbSwgcHJldmlldywgdGltZVNlYyk7XG5cbiAgICAvLyA3LiBJbnRlcmFjdGl2ZSBkcmFnL2xpbmsgcHJldmlldyBsaW5lXG4gICAgdGhpcy5kcmF3TGlua1ByZXZpZXcoY3R4LCBzaW0sIHByZXZpZXcpO1xuXG4gICAgLy8gOC4gTWFwIG5vZGVzIChyZXNvdXJjZXMsIG5lc3RzLCBuYXRpdmUgc3Ryb25naG9sZHMsIHBhdmVkIGNvbmNyZXRlKVxuICAgIHRoaXMuZHJhd05vZGVzKGN0eCwgc2ltLCBwcmV2aWV3LCB0aW1lU2VjKTtcblxuICAgIC8vIDkuIENsYXNoIGJ1cnN0IHBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHNpbSk7XG5cbiAgICAvLyAxMC4gU3dlZXBpbmcgc2Vhc29uYWwgcmFpbmZyb250c1xuICAgIHRoaXMuZHJhd1JhaW5Gcm9udHMoY3R4LCBzaW0sIHRpbWVTZWMpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMWIyYTMwJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmFja2Ryb3BMb2FkZWQpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iYWNrZHJvcEltZy53aWR0aCAvIHRoaXMuYmFja2Ryb3BJbWcuaGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdGhpcy53aWR0aCAvIHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGRyYXdXID0gdGhpcy53aWR0aDtcbiAgICAgIGxldCBkcmF3SCA9IHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZHJhd0ggPSB0aGlzLndpZHRoIC8gaW1nUmF0aW87XG4gICAgICAgIGR5ID0gKHRoaXMuaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSB0aGlzLmhlaWdodCAqIGltZ1JhdGlvO1xuICAgICAgICBkeCA9ICh0aGlzLndpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmFja2Ryb3BJbWcsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXRsYXNHcmlkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTQsIDE5OCwgMTk0LCAwLjA5KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG5cbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBBVExBU19XSURUSDsgeCArPSAxMDApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIEFUTEFTX0hFSUdIVCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IEFUTEFTX0hFSUdIVDsgeSArPSAxMDApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKEFUTEFTX1dJRFRILCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY2FydG9ncmFwaGljIGJvcmRlciBmcmFtZSB3aXRoIGNvcm5lciBicmFja2V0c1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE1NCwgMTk4LCAxOTQsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2VSZWN0KDEyLCAxMiwgQVRMQVNfV0lEVEggLSAyNCwgQVRMQVNfSEVJR0hUIC0gMjQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYW5kbWFzc2VzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEF0bGFzU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbGFuZCBvZiBzaW0uc2VjdG9yLmxhbmRtYXNzZXMpIHtcbiAgICAgIGlmIChsYW5kLnBvaW50cy5sZW5ndGggPCAzKSBjb250aW51ZTtcbiAgICAgIGN0eC5zYXZlKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBiYXRoeW1ldHJpYyBvdXRlciBoYWxvXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICB0cmFjZVJvdW5kZWRQb2x5Z29uKGN0eCwgbGFuZC5wb2ludHMsIDI0KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4OCwgMjAxLCAxODUsIDAuMDYpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDg4LCAyMDEsIDE4NSwgMC4wNiknO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMYW5kbWFzcyBiYXNlIGZpbGxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIHRyYWNlUm91bmRlZFBvbHlnb24oY3R4LCBsYW5kLnBvaW50cywgMjQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGxhbmQuZmlsbDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGxhbmQuc3Ryb2tlO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBJbm5lciBnZW9tZXRyaWMgZWxldmF0aW9uIGNvbnRvdXIgcmluZ1xuICAgICAgY29uc3QgY3ggPSBsYW5kLnBvaW50cy5yZWR1Y2UoKHMsIHApID0+IHMgKyBwLngsIDApIC8gbGFuZC5wb2ludHMubGVuZ3RoO1xuICAgICAgY29uc3QgY3kgPSBsYW5kLnBvaW50cy5yZWR1Y2UoKHMsIHApID0+IHMgKyBwLnksIDApIC8gbGFuZC5wb2ludHMubGVuZ3RoO1xuICAgICAgY29uc3QgaW5uZXJQdHMgPSBsYW5kLnBvaW50cy5tYXAoKHApID0+ICh7XG4gICAgICAgIHg6IGN4ICsgKHAueCAtIGN4KSAqIDAuNzYsXG4gICAgICAgIHk6IGN5ICsgKHAueSAtIGN5KSAqIDAuNzYsXG4gICAgICB9KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICB0cmFjZVJvdW5kZWRQb2x5Z29uKGN0eCwgaW5uZXJQdHMsIDE4KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzNywgMjQzLCAyNDEsIDAuMDgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIEJpb21lIGNhcnRvZ3JhcGhpYyB3YXRlcm1hcmsgbGFiZWxcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IEF0bGFzRGlzcGxheSwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAyLCAyMjQsIDIyMCwgMC4zNCknO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhbmQubmFtZSwgbGFuZC5sYWJlbFBvcy54LCBsYW5kLmxhYmVsUG9zLnkpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjZW50VGVycml0b3JpZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQXRsYXNTaW11bGF0aW9uLCB0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgbiBvZiBzaW0ubm9kZXMpIHtcbiAgICAgIGlmIChuLmtpbmQgPT09ICdwYXZlZCcpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAobi5jb2xvbml6ZWQgPiAwLjE1KSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4obi5wdWxzZVBoYXNlICsgdGltZVNlYyAqIDAuOCk7XG4gICAgICAgIGNvbnN0IGJhc2VSID0gKG4ua2luZCA9PT0gJ2h1YicgPyA5MiA6IG4ua2luZCA9PT0gJ25lc3QnID8gODQgOiA2NCkgKiAoMC40NSArIDAuNTUgKiBuLmNvbG9uaXplZCk7XG4gICAgICAgIGNvbnN0IHIgPSBiYXNlUiArIHB1bHNlICogODtcblxuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KG4ueCwgbi55LCA2LCBuLngsIG4ueSwgcik7XG4gICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gMC4xMiArIG4uc3VwcGx5ICogMC4xNjtcbiAgICAgICAgaWYgKG4uc3VwcGx5ID4gMC4xNSkge1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0MCwgMTc5LCA4NCwgJHtzdHJlbmd0aC50b0ZpeGVkKDMpfSlgKTtcbiAgICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCBgcmdiYSg4OCwgMjAxLCAxODUsICR7KHN0cmVuZ3RoICogMC40NSkudG9GaXhlZCgzKX0pYCk7XG4gICAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoODgsIDIwMSwgMTg1LCAwKScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEN1dCBvZmYgLyBvcnBoYW5lZCB0ZXJyaXRvcnkgZGltc1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE1NCwgMTc4LCAxNzYsIDAuMTQpJyk7XG4gICAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTU0LCAxNzgsIDE3NiwgMCknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMobi54LCBuLnksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBDcmlzcCBwdWxzaW5nIHNjZW50LXNpZ25hdHVyZSBwZXJpbWV0ZXIgcmluZ1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMobi54LCBuLnksIGJhc2VSICogMC44MiArIHB1bHNlICogNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgIG4uc3VwcGx5ID4gMC4xNVxuICAgICAgICAgICAgPyBgcmdiYSgyNDAsIDE3OSwgODQsICR7KDAuMTggKyBwdWxzZSAqIDAuMTQpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgICAgIDogJ3JnYmEoMTU0LCAxNzgsIDE3NiwgMC4xOCknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDddKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfSBlbHNlIGlmIChuLmtpbmQgPT09ICduYXRpdmUnKSB7XG4gICAgICAgIC8vIFN1YnRsZSBjcmltc29uIG5hdGl2ZSBkZWZlbnNlIHpvbmVcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lU2VjICogMi4yICsgbi5wdWxzZVBoYXNlKTtcbiAgICAgICAgY29uc3QgciA9IDUyICsgcHVsc2UgKiA1O1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KG4ueCwgbi55LCA2LCBuLngsIG4ueSwgcik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIzMiwgMTA2LCA4OCwgMC4xOCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjMyLCAxMDYsIDg4LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKG4ueCwgbi55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYW5nZVJpbmcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNyYzogQXRsYXNOb2RlLCByYW5nZTogbnVtYmVyLCB0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHNyYy54LCBzcmMueSwgcmFuZ2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoODgsIDIwMSwgMTg1LCAwLjA0NSknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoODgsIDIwMSwgMTg1LCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzgsIDZdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGltZVNlYyAqIDE2O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3JyaWRvcnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBdGxhc1NpbXVsYXRpb24sXG4gICAgcHJldmlldzogSW50ZXJhY3Rpb25QcmV2aWV3LFxuICAgIHRpbWVTZWM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgYyBvZiBzaW0uY29ycmlkb3JzKSB7XG4gICAgICBjb25zdCBhID0gc2ltLmdldE5vZGUoYy5mcm9tSWQpO1xuICAgICAgY29uc3QgYiA9IHNpbS5nZXROb2RlKGMudG9JZCk7XG4gICAgICBpZiAoIWEgfHwgIWIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBwcmV2aWV3LmhvdmVyQ29ycmlkb3JJZCA9PT0gYy5pZDtcbiAgICAgIGNvbnN0IHRocm9iID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZVNlYyAqIDMuMiArIGMucHVsc2VPZmZzZXQpO1xuICAgICAgY29uc3Qgc3VwcGx5ID0gYy5zdXBwbHk7XG5cbiAgICAgIC8vIENvbG9yIHNoaWZ0cyBpbnRlbnNpdHkgd2l0aCBzdXBwbHkgc3RyZW5ndGggKG9yIGNyaW1zb24gd2hlbiBza2lybWlzaGluZylcbiAgICAgIGxldCBiYXNlQ29sb3I6IHN0cmluZztcbiAgICAgIGxldCBnbG93Q29sb3I6IHN0cmluZztcbiAgICAgIGlmIChjLnNraXJtaXNoaW5nKSB7XG4gICAgICAgIGJhc2VDb2xvciA9IGByZ2JhKDIzOCwgMTAyLCA4NiwgJHsoMC42MiArIHRocm9iICogMC4zMikudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgZ2xvd0NvbG9yID0gJ3JnYmEoMjM4LCAxMDIsIDg2LCAwLjI4KSc7XG4gICAgICB9IGVsc2UgaWYgKHN1cHBseSA+IDAuNTUpIHtcbiAgICAgICAgYmFzZUNvbG9yID0gYHJnYmEoMjQwLCAxNzksIDg0LCAkeygwLjY1ICsgdGhyb2IgKiAwLjMpLnRvRml4ZWQoMil9KWA7XG4gICAgICAgIGdsb3dDb2xvciA9ICdyZ2JhKDI0MCwgMTc5LCA4NCwgMC4yNCknO1xuICAgICAgfSBlbHNlIGlmIChzdXBwbHkgPiAwLjE1KSB7XG4gICAgICAgIGJhc2VDb2xvciA9IGByZ2JhKDg4LCAyMDEsIDE4NSwgJHsoMC41NSArIHRocm9iICogMC4yNSkudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgZ2xvd0NvbG9yID0gJ3JnYmEoODgsIDIwMSwgMTg1LCAwLjE4KSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBiYXNlQ29sb3IgPSAncmdiYSgxNTQsIDE3OCwgMTc2LCAwLjM4KSc7XG4gICAgICAgIGdsb3dDb2xvciA9ICdyZ2JhKDE1NCwgMTc4LCAxNzYsIDAuMDgpJztcbiAgICAgIH1cblxuICAgICAgLy8gU29mdCB0aHJvYmJpbmcgb3V0ZXIgcGhlcm9tb25lIGdsb3dcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgPyAncmdiYSgyNTUsIDExMCwgOTYsIDAuNDUpJyA6IGdsb3dDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAoaXNIb3ZlcmVkID8gMTIgOiA4ICsgdGhyb2IgKiA0KSAqICgwLjQgKyAwLjYgKiBjLmludGVncml0eSk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENvcmUgY29ycmlkb3IgbGluZSAoZGFzaGVzIGlmIHJhaW4tZGFtYWdlZClcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgPyAnI2ZmODU3NycgOiBiYXNlQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gKGlzSG92ZXJlZCA/IDMuNSA6IDIuMiArIHN1cHBseSAqIDEuOCkgKiAoMC41ICsgMC41ICogYy5pbnRlZ3JpdHkpO1xuICAgICAgaWYgKGMuaW50ZWdyaXR5IDwgMC43Mikge1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzggKiBjLmludGVncml0eSArIDMsIDZdKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIE1vdmluZyB3b3JrZXItZmxvdyBzdXBwbHkgcHVsc2VzIGFsb25nIGNvcnJpZG9yXG4gICAgICBpZiAoc3VwcGx5ID4gMC4xMikge1xuICAgICAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDIsIE1hdGguZmxvb3IoYy5sZW5ndGggLyA1NSkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gKChjLnB1bHNlT2Zmc2V0ICogMC4yMiArIGkgLyBjb3VudCkgJSAxICsgMSkgJSAxO1xuICAgICAgICAgIGNvbnN0IHB4ID0gYS54ICsgKGIueCAtIGEueCkgKiB0O1xuICAgICAgICAgIGNvbnN0IHB5ID0gYS55ICsgKGIueSAtIGEueSkgKiB0O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHB4LCBweSwgMi4zICsgc3VwcGx5ICogMS4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuc2tpcm1pc2hpbmcgPyAnI2ZmZDVjZicgOiAnI2ZmZjJjZic7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZWQgY2xhc2ggaWNvbiBvbiBhY3RpdmUgYm9yZGVyIHNraXJtaXNoZXNcbiAgICAgIGlmIChjLnNraXJtaXNoaW5nKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gYS54ICsgKGIueCAtIGEueCkgKiBjLnNraXJtaXNoUG9zO1xuICAgICAgICBjb25zdCBzeSA9IGEueSArIChiLnkgLSBhLnkpICogYy5za2lybWlzaFBvcztcbiAgICAgICAgY29uc3QgY2xhc2hTY2FsZSA9IDAuOSArIDAuMjUgKiBNYXRoLnNpbih0aW1lU2VjICogMTIpO1xuICAgICAgICB0aGlzLmRyYXdDbGFzaEljb24oY3R4LCBzeCwgc3ksIGNsYXNoU2NhbGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBIb3ZlciBwcnVuZSBoaW50XG4gICAgICBpZiAoaXNIb3ZlcmVkKSB7XG4gICAgICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNywgMjcsIDMyLCAwLjkyKSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LnJvdW5kUmVjdChteCAtIDM0LCBteSAtIDEyLCA2OCwgMjIsIDYpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U4NmE1OCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggQXRsYXNEaXNwbGF5LCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY5YzhlJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnUFJVTkUgXHUwMEQ3JywgbXgsIG15IC0gMSk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbGFzaEljb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCBzY2FsZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuXG4gICAgLy8gUHVsc2luZyBjcmltc29uIGRpYW1vbmQgYmFkZ2VcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtMTEpO1xuICAgIGN0eC5saW5lVG8oMTEsIDApO1xuICAgIGN0eC5saW5lVG8oMCwgMTEpO1xuICAgIGN0eC5saW5lVG8oLTExLCAwKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDkzZDM0JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZlNWUyJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyaXNwIFggY2xhc2ggbWFya1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKC00LCAtNCk7XG4gICAgY3R4LmxpbmVUbyg0LCA0KTtcbiAgICBjdHgubW92ZVRvKDQsIC00KTtcbiAgICBjdHgubGluZVRvKC00LCA0KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaW5rUHJldmlldyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBBdGxhc1NpbXVsYXRpb24sIHByZXZpZXc6IEludGVyYWN0aW9uUHJldmlldyk6IHZvaWQge1xuICAgIGlmICghcHJldmlldy5mcm9tTm9kZUlkIHx8ICFwcmV2aWV3LnBvaW50ZXJXb3JsZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNyYyA9IHNpbS5nZXROb2RlKHByZXZpZXcuZnJvbU5vZGVJZCk7XG4gICAgaWYgKCFzcmMpIHJldHVybjtcblxuICAgIGNvbnN0IHRhcmdldCA9IHByZXZpZXcuaG92ZXJOb2RlSWQgPyBzaW0uZ2V0Tm9kZShwcmV2aWV3LmhvdmVyTm9kZUlkKSA6IG51bGw7XG4gICAgY29uc3QgZW5kWCA9IHRhcmdldCA/IHRhcmdldC54IDogcHJldmlldy5wb2ludGVyV29ybGQueDtcbiAgICBjb25zdCBlbmRZID0gdGFyZ2V0ID8gdGFyZ2V0LnkgOiBwcmV2aWV3LnBvaW50ZXJXb3JsZC55O1xuXG4gICAgY29uc3QgY2hlY2sgPSB0YXJnZXQgPyBzaW0uY2FuQ29ubmVjdChzcmMuaWQsIHRhcmdldC5pZCkgOiBudWxsO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGVuZFggLSBzcmMueCwgZW5kWSAtIHNyYy55KTtcbiAgICBjb25zdCBpblJhbmdlID0gZGlzdCA8PSBzaW0uZ2V0TWF4VHJhaWxSYW5nZSgpO1xuICAgIGNvbnN0IHZhbGlkID0gdGFyZ2V0ID8gQm9vbGVhbihjaGVjaz8ub2spIDogaW5SYW5nZTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc3JjLngsIHNyYy55KTtcbiAgICBjdHgubGluZVRvKGVuZFgsIGVuZFkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHZhbGlkXG4gICAgICA/IGNoZWNrPy5za2lybWlzaFxuICAgICAgICA/ICdyZ2JhKDIzMiwgMTA2LCA4OCwgMC45KSdcbiAgICAgICAgOiAncmdiYSgyNDAsIDE3OSwgODQsIDAuOSknXG4gICAgICA6ICdyZ2JhKDE4MCwgMTk1LCAxOTUsIDAuNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSB2YWxpZCA/IDMgOiAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQ29zdCAvIHN0YXR1cyBwaWxsIG5lYXIgbWlkcG9pbnRcbiAgICBpZiAodGFyZ2V0ICYmIGNoZWNrKSB7XG4gICAgICBjb25zdCBteCA9IChzcmMueCArIGVuZFgpICogMC41O1xuICAgICAgY29uc3QgbXkgPSAoc3JjLnkgKyBlbmRZKSAqIDAuNSAtIDE0O1xuICAgICAgY29uc3QgbGFiZWwgPSBjaGVjay5va1xuICAgICAgICA/IGNoZWNrLnNraXJtaXNoXG4gICAgICAgICAgPyBgTElOSyAtJHtjaGVjay5jb3N0fSBcdTAwQjcgQ0xBU0hgXG4gICAgICAgICAgOiBgTElOSyAtJHtjaGVjay5jb3N0fSBGT09EYFxuICAgICAgICA6IChjaGVjay5yZWFzb24gPz8gJ1VOQVZBSUxBQkxFJykudG9VcHBlckNhc2UoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggQXRsYXNEaXNwbGF5LCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHcgPSBNYXRoLm1heCg3NiwgY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCArIDE2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjQsIDI5LCAwLjk0KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KG14IC0gdyAqIDAuNSwgbXkgLSAxMSwgdywgMjIsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNoZWNrLm9rID8gKGNoZWNrLnNraXJtaXNoID8gJyNlODZhNTgnIDogJyNmMGIzNTQnKSA6ICcjN2Y5Njk0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY2hlY2sub2sgPyAoY2hlY2suc2tpcm1pc2ggPyAnI2ZmYjBhNScgOiAnI2Y2ZDE4YScpIDogJyNiOGNhYzgnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBteCwgbXkpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Tm9kZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBdGxhc1NpbXVsYXRpb24sXG4gICAgcHJldmlldzogSW50ZXJhY3Rpb25QcmV2aWV3LFxuICAgIHRpbWVTZWM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShuLngsIG4ueSk7XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBwcmV2aWV3LmZyb21Ob2RlSWQgPT09IG4uaWQ7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBwcmV2aWV3LmhvdmVyTm9kZUlkID09PSBuLmlkO1xuICAgICAgY29uc3QgY29sb25pemVkID0gbi5jb2xvbml6ZWQgPj0gMC45OTtcblxuICAgICAgLy8gQ2FwdHVyZSBmbGFzaCBidXJzdFxuICAgICAgaWYgKG4uY2FwdHVyZUZsYXNoID4gMCkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgMjIgKyAoMSAtIG4uY2FwdHVyZUZsYXNoKSAqIDI4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0MCwgMTc5LCA4NCwgJHtuLmNhcHR1cmVGbGFzaC50b0ZpeGVkKDIpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBQYXZpbmcgY291bnRkb3duIGhhemFyZCByaW5nXG4gICAgICBpZiAobi5wYXZlV2FybmluZyA+IDAgJiYgbi5raW5kICE9PSAncGF2ZWQnKSB7XG4gICAgICAgIGNvbnN0IGJsaW5rID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aW1lU2VjICogOSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAyNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDE2OCwgNjAsICR7YmxpbmsudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggQXRsYXNEaXNwbGF5LCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZiODVjJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoYFBBVklORyAke01hdGguY2VpbChuLnBhdmVXYXJuaW5nKX1zYCwgMCwgLTI5KTtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0aW9uIC8gaG92ZXIgaGFsb1xuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gJyNmMGIzNTQnIDogJyM1OGM5YjknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb2xvbml6YXRpb24gcHJvZ3Jlc3MgcmluZyAod2hlbiBhY3RpdmVseSBmaWxsaW5nIDAgPCBjb2xvbml6ZWQgPCAxKVxuICAgICAgaWYgKG4uY29sb25pemVkID4gMC4wMSAmJiBuLmNvbG9uaXplZCA8IDAuOTkgJiYgbi5raW5kICE9PSAncGF2ZWQnKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAxOSwgLU1hdGguUEkgKiAwLjUsIC1NYXRoLlBJICogMC41ICsgTWF0aC5QSSAqIDIgKiBuLmNvbG9uaXplZCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG4ua2luZCA9PT0gJ25hdGl2ZScgPyAnI2ZmODU3NycgOiAnI2YwYjM1NCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE5vZGUgZ2VvbWV0cmljIHN5bWJvbCBieSB0eXBlXG4gICAgICB0aGlzLmRyYXdOb2RlU2hhcGUoY3R4LCBuLCBjb2xvbml6ZWQpO1xuXG4gICAgICAvLyBDbGVhbiBoaWdoLWNvbnRyYXN0IG5vZGUgbGFiZWwgYmVsb3dcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IEF0bGFzRGlzcGxheSwgc2Fucy1zZXJpZic7XG4gICAgICBjb25zdCBsYWJlbCA9IG4ubGFiZWw7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTMsIDIxLCAyNSwgMC43OCknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCgtdHcgKiAwLjUgLSA1LCAxOSwgdHcgKyAxMCwgMTUsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBuLmtpbmQgPT09ICdwYXZlZCcgPyAnIzhjOWJhMycgOiBjb2xvbml6ZWQgPyAnI2Y0ZTNjMScgOiAnI2M2ZDhkNic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIDAsIDI2LjUpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd05vZGVTaGFwZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbjogQXRsYXNOb2RlLCBjb2xvbml6ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBmaWxsRGFyayA9ICcjMTUyMjI3JztcblxuICAgIGlmIChuLmtpbmQgPT09ICdodWInKSB7XG4gICAgICBkcmF3UG9seWdvbihjdHgsIDYsIDE3LCAtTWF0aC5QSSAvIDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjBiMzU0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZjVkYyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBkcmF3UG9seWdvbihjdHgsIDYsIDgsIC1NYXRoLlBJIC8gNik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxODI3MmQnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2UgaWYgKG4ua2luZCA9PT0gJ3N1Z2FyJykge1xuICAgICAgZHJhd1BvbHlnb24oY3R4LCA2LCAxNCwgMCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb25pemVkID8gJyNlNmE5NDQnIDogZmlsbERhcms7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmMGIzNTQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9uaXplZCA/ICcjMTUyMjI3JyA6ICcjZjBiMzU0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIGlmIChuLmtpbmQgPT09ICdwcm90ZWluJykge1xuICAgICAgZHJhd1BvbHlnb24oY3R4LCA0LCAxNSwgMCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb25pemVkID8gJyNkZjc1NjMnIDogZmlsbERhcms7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlZjhkN2QnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb25pemVkID8gJyMxNTIyMjcnIDogJyNlZjhkN2QnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2UgaWYgKG4ua2luZCA9PT0gJ25lc3QnKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb25pemVkID8gJyM0NGI4YTgnIDogZmlsbERhcms7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2ZmUwY2YnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvbml6ZWQgPyAnIzE1MjIyNycgOiAnIzZmZTBjZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAobi5raW5kID09PSAnbmF0aXZlJykge1xuICAgICAgZHJhd1BvbHlnb24oY3R4LCA1LCAxNSwgLU1hdGguUEkgLyAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvbml6ZWQgPyAnI2Q2OWM0NicgOiAnIzNkMWYyNCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb25pemVkID8gJyNmNGQzOGMnIDogJyNlODZhNTgnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgY2hldnJvbiAvIHNoaWVsZCBnbHlwaFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtNCwgMik7XG4gICAgICBjdHgubGluZVRvKDAsIC00KTtcbiAgICAgIGN0eC5saW5lVG8oNCwgMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvbml6ZWQgPyAnIzE1MjIyNycgOiAnI2ZmOWM4ZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2UgaWYgKG4ua2luZCA9PT0gJ3BhdmVkJykge1xuICAgICAgZHJhd1BvbHlnb24oY3R4LCA4LCAxNSwgTWF0aC5QSSAvIDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzY0MTRhJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzc1ODc5NCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ3Jvc3NoYXRjaCB1cmJhbiBjb25jcmV0ZSBtYXJrXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC02LCAtNik7XG4gICAgICBjdHgubGluZVRvKDYsIDYpO1xuICAgICAgY3R4Lm1vdmVUbyg2LCAtNik7XG4gICAgICBjdHgubGluZVRvKC02LCA2KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOWFhYWI2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEF0bGFzU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnJhZGl1cyAqICgxLjMgLSB0ICogMC42KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHQgKiAwLjg1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWluRnJvbnRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEF0bGFzU2ltdWxhdGlvbiwgdGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHNpbS5yYWluRnJvbnRzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShyLngsIHIueSk7XG4gICAgICBjdHgucm90YXRlKHIuYW5nbGUpO1xuXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDEyLCAwLCAwLCByLnJhZGl1c1gpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoOTAsIDE3MiwgMjI0LCAwLjI4KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43LCAncmdiYSg3MiwgMTQ2LCAyMDAsIDAuMTYpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg3MiwgMTQ2LCAyMDAsIDApJyk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgci5yYWRpdXNYLCByLnJhZGl1c1ksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN0eWxpemVkIGNhcnRvZ3JhcGhpYyByYWluZnJvbnQgYm9yZGVyXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzUsIDIwOCwgMjU1LCAwLjQyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsxMCwgNl0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZGlhZ29uYWwgcmFpbiBzdHJlYWtzIGNsaXBwZWQgaW5zaWRlIGVsbGlwc2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIHIucmFkaXVzWCAqIDAuOTIsIHIucmFkaXVzWSAqIDAuOTIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5jbGlwKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE3NiwgMjI2LCAyNTUsIDAuNDIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gICAgICBjb25zdCBvZmZzZXQgPSAodGltZVNlYyAqIDE0MCkgJSAyODtcbiAgICAgIGZvciAobGV0IHggPSAtci5yYWRpdXNYOyB4IDw9IHIucmFkaXVzWDsgeCArPSAyMikge1xuICAgICAgICBmb3IgKGxldCB5ID0gLXIucmFkaXVzWTsgeSA8PSByLnJhZGl1c1k7IHkgKz0gMjgpIHtcbiAgICAgICAgICBjb25zdCB5eSA9IHkgKyBvZmZzZXQ7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oeCwgeXkpO1xuICAgICAgICAgIGN0eC5saW5lVG8oeCAtIDYsIHl5ICsgMTIpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3UG9seWdvbihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2lkZXM6IG51bWJlciwgcmFkaXVzOiBudW1iZXIsIHJvdDogbnVtYmVyKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaWRlczsgaSsrKSB7XG4gICAgY29uc3QgYSA9IHJvdCArIChpIC8gc2lkZXMpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgeCA9IE1hdGguY29zKGEpICogcmFkaXVzO1xuICAgIGNvbnN0IHkgPSBNYXRoLnNpbihhKSAqIHJhZGl1cztcbiAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5mdW5jdGlvbiB0cmFjZVJvdW5kZWRQb2x5Z29uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwdHM6IFZlYzJbXSwgY29ybmVyUmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgbiA9IHB0cy5sZW5ndGg7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgY29uc3QgcHJldiA9IHB0c1soaSAtIDEgKyBuKSAlIG5dO1xuICAgIGNvbnN0IGN1cnIgPSBwdHNbaV07XG4gICAgY29uc3QgbmV4dCA9IHB0c1soaSArIDEpICUgbl07XG5cbiAgICBjb25zdCB2MXggPSBwcmV2LnggLSBjdXJyLng7XG4gICAgY29uc3QgdjF5ID0gcHJldi55IC0gY3Vyci55O1xuICAgIGNvbnN0IGQxID0gTWF0aC5oeXBvdCh2MXgsIHYxeSkgfHwgMTtcbiAgICBjb25zdCB2MnggPSBuZXh0LnggLSBjdXJyLng7XG4gICAgY29uc3QgdjJ5ID0gbmV4dC55IC0gY3Vyci55O1xuICAgIGNvbnN0IGQyID0gTWF0aC5oeXBvdCh2MngsIHYyeSkgfHwgMTtcblxuICAgIGNvbnN0IHIgPSBNYXRoLm1pbihjb3JuZXJSYWRpdXMsIGQxICogMC4zNSwgZDIgKiAwLjM1KTtcbiAgICBjb25zdCBwMXggPSBjdXJyLnggKyAodjF4IC8gZDEpICogcjtcbiAgICBjb25zdCBwMXkgPSBjdXJyLnkgKyAodjF5IC8gZDEpICogcjtcbiAgICBjb25zdCBwMnggPSBjdXJyLnggKyAodjJ4IC8gZDIpICogcjtcbiAgICBjb25zdCBwMnkgPSBjdXJyLnkgKyAodjJ5IC8gZDIpICogcjtcblxuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHAxeCwgcDF5KTtcbiAgICBlbHNlIGN0eC5saW5lVG8ocDF4LCBwMXkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN1cnIueCwgY3Vyci55LCBwMngsIHAyeSk7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5mdW5jdGlvbiBkaXN0UG9pbnRUb1NlZ21lbnQocHg6IG51bWJlciwgcHk6IG51bWJlciwgeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgY29uc3QgZHkgPSB5MiAtIHkxO1xuICBjb25zdCBsZW5TcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICBpZiAobGVuU3EgPT09IDApIHJldHVybiBNYXRoLmh5cG90KHB4IC0geDEsIHB5IC0geTEpO1xuICBsZXQgdCA9ICgocHggLSB4MSkgKiBkeCArIChweSAtIHkxKSAqIGR5KSAvIGxlblNxO1xuICB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICByZXR1cm4gTWF0aC5oeXBvdChweCAtICh4MSArIHQgKiBkeCksIHB5IC0gKHkxICsgdCAqIGR5KSk7XG59XG4iLCAiaW1wb3J0IHsgQVRMQVNfSEVJR0hULCBBVExBU19XSURUSCwgZ2V0U2VjdG9yQnlJZCB9IGZyb20gJy4vbWFwcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEF0bGFzTm9kZSxcbiAgQ2xhc2hQYXJ0aWNsZSxcbiAgRXZvbHV0aW9uS2V5LFxuICBFdm9sdXRpb25zU3RhdGUsXG4gIEdhbWVTY3JlZW4sXG4gIFJhaW5Gcm9udCxcbiAgU2NlbnRDb3JyaWRvcixcbiAgU2VjdG9yRGVmLFxuICBTaW1FdmVudCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBFVk9MVVRJT05fQ09TVFM6IFJlY29yZDxFdm9sdXRpb25LZXksIFtudW1iZXIsIG51bWJlciwgbnVtYmVyXT4gPSB7XG4gIHNoaWZ0OiBbNDUsIDg1LCAxMzVdLFxuICBtYXNrOiBbNDAsIDc1LCAxMjVdLFxuICByZXNpbGllbmNlOiBbNTAsIDkwLCAxNDBdLFxufTtcblxuZXhwb3J0IGNsYXNzIEF0bGFzU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzZWN0b3I6IFNlY3RvckRlZjtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBub2RlczogQXRsYXNOb2RlW10gPSBbXTtcbiAgcHVibGljIGNvcnJpZG9yczogU2NlbnRDb3JyaWRvcltdID0gW107XG4gIHB1YmxpYyByYWluRnJvbnRzOiBSYWluRnJvbnRbXSA9IFtdO1xuICBwdWJsaWMgcGFydGljbGVzOiBDbGFzaFBhcnRpY2xlW10gPSBbXTtcblxuICBwdWJsaWMgZm9vZCA9IDEzMDtcbiAgcHVibGljIGZvb2ROZXRSYXRlID0gMDtcbiAgcHVibGljIGNvdmVyYWdlID0gMDtcbiAgcHVibGljIHJlc2lzdGFuY2UgPSAwOyAvLyAwLi4xMDAgbmF0aXZlIGJpb2RpdmVyc2l0eSBsb2Nrb3V0XG4gIHB1YmxpYyBhY3RpdmVTa2lybWlzaGVzID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwdWJsaWMgc3RhcnZhdGlvblRpbWVyID0gMDtcblxuICBwdWJsaWMgZXZvbHV0aW9uczogRXZvbHV0aW9uc1N0YXRlID0geyBzaGlmdDogMCwgbWFzazogMCwgcmVzaWxpZW5jZTogMCB9O1xuXG4gIHByaXZhdGUgcmFpbkNvb2xkb3duID0gMTg7XG4gIHByaXZhdGUgcGF2ZUNvb2xkb3duID0gMjg7XG4gIHByaXZhdGUgcmFpbklkU2VxID0gMTtcbiAgcHJpdmF0ZSBza2lybWlzaFNmeENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihzZWN0b3JJZCA9ICdtZWRpdGVycmFuZWFuJykge1xuICAgIHRoaXMuc2VjdG9yID0gZ2V0U2VjdG9yQnlJZChzZWN0b3JJZCk7XG4gICAgdGhpcy5sb2FkU2VjdG9yKHNlY3RvcklkLCAndGl0bGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU2VjdG9yKHNlY3RvcklkOiBzdHJpbmcsIG5leHRTY3JlZW46IEdhbWVTY3JlZW4gPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNlY3RvciA9IGdldFNlY3RvckJ5SWQoc2VjdG9ySWQpO1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dFNjcmVlbjtcbiAgICB0aGlzLmZvb2QgPSB0aGlzLnNlY3Rvci5zdGFydGluZ0Zvb2Q7XG4gICAgdGhpcy5mb29kTmV0UmF0ZSA9IDA7XG4gICAgdGhpcy5jb3ZlcmFnZSA9IDA7XG4gICAgdGhpcy5yZXNpc3RhbmNlID0gMDtcbiAgICB0aGlzLmFjdGl2ZVNraXJtaXNoZXMgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zdGFydmF0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMuZXZvbHV0aW9ucyA9IHsgc2hpZnQ6IDAsIG1hc2s6IDAsIHJlc2lsaWVuY2U6IDAgfTtcbiAgICB0aGlzLmNvcnJpZG9ycyA9IFtdO1xuICAgIHRoaXMucmFpbkZyb250cyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5yYWluQ29vbGRvd24gPSBNYXRoLm1heCgxNCwgdGhpcy5zZWN0b3IucmFpbkludGVydmFsICogMC42NSk7XG4gICAgdGhpcy5wYXZlQ29vbGRvd24gPSBNYXRoLm1heCgyMiwgdGhpcy5zZWN0b3IucGF2ZUludGVydmFsICogMC43OCk7XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcblxuICAgIHRoaXMubm9kZXMgPSB0aGlzLnNlY3Rvci5ub2Rlcy5tYXAoKGRlZiwgaSkgPT4gKHtcbiAgICAgIC4uLmRlZixcbiAgICAgIGNvbG9uaXplZDogZGVmLmtpbmQgPT09ICdodWInID8gMSA6IDAsXG4gICAgICBzdXBwbHk6IGRlZi5raW5kID09PSAnaHViJyA/IDEgOiAwLFxuICAgICAgc2tpcm1pc2hJbnRlbnNpdHk6IDAsXG4gICAgICBwYXZlV2FybmluZzogMCxcbiAgICAgIHB1bHNlUGhhc2U6IGkgKiAwLjg1LFxuICAgICAgY2FwdHVyZUZsYXNoOiAwLFxuICAgIH0pKTtcblxuICAgIHRoaXMucmVjb21wdXRlU3VwcGx5QW5kQ292ZXJhZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBkcmFpbkV2ZW50cygpOiBTaW1FdmVudFtdIHtcbiAgICBpZiAodGhpcy5ldmVudHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5ldmVudHM7XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgcHVibGljIGdldE1heFRyYWlsUmFuZ2UoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zZWN0b3IuYmFzZVRyYWlsUmFuZ2UgKiAoMSArIHRoaXMuZXZvbHV0aW9ucy5tYXNrICogMC4xOSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0RXZvbHV0aW9uQ29zdChrZXk6IEV2b2x1dGlvbktleSk6IG51bWJlciB8IG51bGwge1xuICAgIGNvbnN0IGx2ID0gdGhpcy5ldm9sdXRpb25zW2tleV07XG4gICAgaWYgKGx2ID49IDMpIHJldHVybiBudWxsO1xuICAgIHJldHVybiBFVk9MVVRJT05fQ09TVFNba2V5XVtsdl07XG4gIH1cblxuICBwdWJsaWMgZXZvbHZlKGtleTogRXZvbHV0aW9uS2V5KTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRFdm9sdXRpb25Db3N0KGtleSk7XG4gICAgaWYgKGNvc3QgPT09IG51bGwgfHwgdGhpcy5mb29kIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuZm9vZCAtPSBjb3N0O1xuICAgIHRoaXMuZXZvbHV0aW9uc1trZXldICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSAxMjAgKiB0aGlzLmV2b2x1dGlvbnNba2V5XTtcbiAgICBjb25zdCBsYWJlbHM6IFJlY29yZDxFdm9sdXRpb25LZXksIHN0cmluZz4gPSB7XG4gICAgICBzaGlmdDogJ0N1dGljdWxhciBTaGlmdCcsXG4gICAgICBtYXNrOiAnUGhlcm9tb25lIE1hc2tpbmcnLFxuICAgICAgcmVzaWxpZW5jZTogJ1RyYWlsIFJlc2lsaWVuY2UnLFxuICAgIH07XG4gICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICB0eXBlOiAnZXZvbHZlJyxcbiAgICAgIG1lc3NhZ2U6IGAke2xhYmVsc1trZXldfSBMdi4ke3RoaXMuZXZvbHV0aW9uc1trZXldfSBldm9sdmVkYCxcbiAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICB9KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROb2RlKGlkOiBzdHJpbmcpOiBBdGxhc05vZGUgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGlkKTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5Db25uZWN0KGZyb21JZDogc3RyaW5nLCB0b0lkOiBzdHJpbmcpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmc7IGNvc3Q/OiBudW1iZXI7IHNraXJtaXNoPzogYm9vbGVhbiB9IHtcbiAgICBpZiAoZnJvbUlkID09PSB0b0lkKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ1NhbWUgbm9kZScgfTtcbiAgICBjb25zdCBhID0gdGhpcy5nZXROb2RlKGZyb21JZCk7XG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZSh0b0lkKTtcbiAgICBpZiAoIWEgfHwgIWIpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTWlzc2luZyBub2RlJyB9O1xuICAgIGlmIChhLmtpbmQgPT09ICdwYXZlZCcgfHwgYi5raW5kID09PSAncGF2ZWQnKSByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ05vZGUgcGF2ZWQgb3ZlcicgfTtcblxuICAgIGNvbnN0IGFBY3RpdmUgPSBhLmNvbG9uaXplZCA+PSAwLjk5IHx8IGEua2luZCA9PT0gJ2h1Yic7XG4gICAgY29uc3QgYkFjdGl2ZSA9IGIuY29sb25pemVkID49IDAuOTkgfHwgYi5raW5kID09PSAnaHViJztcbiAgICBpZiAoIWFBY3RpdmUgJiYgIWJBY3RpdmUpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnTGluayBmcm9tIGNvbG9uaXplZCBub2RlJyB9O1xuXG4gICAgY29uc3QgZXhpc3RzID0gdGhpcy5jb3JyaWRvcnMuc29tZShcbiAgICAgIChjKSA9PiAoYy5mcm9tSWQgPT09IGZyb21JZCAmJiBjLnRvSWQgPT09IHRvSWQpIHx8IChjLmZyb21JZCA9PT0gdG9JZCAmJiBjLnRvSWQgPT09IGZyb21JZClcbiAgICApO1xuICAgIGlmIChleGlzdHMpIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnQ29ycmlkb3IgYWxyZWFkeSBhY3RpdmUnIH07XG5cbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChiLnggLSBhLngsIGIueSAtIGEueSk7XG4gICAgaWYgKGRpc3QgPiB0aGlzLmdldE1heFRyYWlsUmFuZ2UoKSkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdPdXQgb2Ygc2NlbnQgcmFuZ2UnIH07XG5cbiAgICBjb25zdCBjb3N0ID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZChkaXN0ICogMC4wNjUgKiAoMSAtIHRoaXMuZXZvbHV0aW9ucy5tYXNrICogMC4xNCkpKTtcbiAgICBpZiAodGhpcy5mb29kIDwgY29zdCkgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246IGBOZWVkICR7Y29zdH0gZm9vZGAsIGNvc3QgfTtcblxuICAgIGNvbnN0IHNraXJtaXNoID1cbiAgICAgIChiLmtpbmQgPT09ICduYXRpdmUnICYmIGIuY29sb25pemVkIDwgMC45OSkgfHxcbiAgICAgIChhLmtpbmQgPT09ICduYXRpdmUnICYmIGEuY29sb25pemVkIDwgMC45OSk7XG5cbiAgICByZXR1cm4geyBvazogdHJ1ZSwgY29zdCwgc2tpcm1pc2ggfTtcbiAgfVxuXG4gIHB1YmxpYyBjb25uZWN0Tm9kZXMoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2hlY2sgPSB0aGlzLmNhbkNvbm5lY3QoZnJvbUlkLCB0b0lkKTtcbiAgICBpZiAoIWNoZWNrLm9rIHx8IGNoZWNrLmNvc3QgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShmcm9tSWQpITtcbiAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKHRvSWQpITtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChiLnggLSBhLngsIGIueSAtIGEueSk7XG5cbiAgICB0aGlzLmZvb2QgPSBNYXRoLm1heCgwLCB0aGlzLmZvb2QgLSBjaGVjay5jb3N0KTtcbiAgICB0aGlzLmNvcnJpZG9ycy5wdXNoKHtcbiAgICAgIGlkOiBgJHtmcm9tSWR9X18ke3RvSWR9YCxcbiAgICAgIGZyb21JZCxcbiAgICAgIHRvSWQsXG4gICAgICBsZW5ndGg6IGRpc3QsXG4gICAgICBzdXBwbHk6IE1hdGgubWF4KGEuc3VwcGx5LCBiLnN1cHBseSkgKiAwLjg1LFxuICAgICAgaW50ZWdyaXR5OiAxLFxuICAgICAgc2tpcm1pc2hpbmc6IEJvb2xlYW4oY2hlY2suc2tpcm1pc2gpLFxuICAgICAgc2tpcm1pc2hQb3M6IGIua2luZCA9PT0gJ25hdGl2ZScgPyAwLjcyIDogMC4yOCxcbiAgICAgIHB1bHNlT2Zmc2V0OiBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICBhZ2U6IDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlY29tcHV0ZVN1cHBseUFuZENvdmVyYWdlKCk7XG4gICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICB0eXBlOiAnY29ubmVjdCcsXG4gICAgICB4OiAoYS54ICsgYi54KSAqIDAuNSxcbiAgICAgIHk6IChhLnkgKyBiLnkpICogMC41LFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNldmVyQ29ycmlkb3IoY29ycmlkb3JJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLmNvcnJpZG9ycy5maW5kSW5kZXgoKGMpID0+IGMuaWQgPT09IGNvcnJpZG9ySWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuY29ycmlkb3JzW2lkeF07XG4gICAgdGhpcy5jb3JyaWRvcnMuc3BsaWNlKGlkeCwgMSk7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShyZW1vdmVkLmZyb21JZCk7XG4gICAgY29uc3QgYiA9IHRoaXMuZ2V0Tm9kZShyZW1vdmVkLnRvSWQpO1xuICAgIHRoaXMucmVjb21wdXRlU3VwcGx5QW5kQ292ZXJhZ2UoKTtcbiAgICB0aGlzLmV2ZW50cy5wdXNoKHtcbiAgICAgIHR5cGU6ICdkaXNjb25uZWN0JyxcbiAgICAgIHg6IGEgJiYgYiA/IChhLnggKyBiLngpICogMC41IDogQVRMQVNfV0lEVEggKiAwLjUsXG4gICAgICB5OiBhICYmIGIgPyAoYS55ICsgYi55KSAqIDAuNSA6IEFUTEFTX0hFSUdIVCAqIDAuNSxcbiAgICB9KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBwdWxzZXMgZ2VudGx5IGV2ZW4gb24gdGl0bGUgc2NyZWVuIGZvciBsaXZpbmcgYmFja2dyb3VuZFxuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBuLnB1bHNlUGhhc2UgKz0gY2xhbXBlZER0ICogMi4xO1xuICAgICAgaWYgKG4uY2FwdHVyZUZsYXNoID4gMCkgbi5jYXB0dXJlRmxhc2ggPSBNYXRoLm1heCgwLCBuLmNhcHR1cmVGbGFzaCAtIGNsYW1wZWREdCAqIDEuNCk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvcnJpZG9ycykge1xuICAgICAgYy5wdWxzZU9mZnNldCArPSBjbGFtcGVkRHQgKiAoMS4yICsgYy5zdXBwbHkgKiAyLjQpO1xuICAgICAgYy5hZ2UgKz0gY2xhbXBlZER0O1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5lbGFwc2VkICs9IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5za2lybWlzaFNmeENvb2xkb3duID4gMCkgdGhpcy5za2lybWlzaFNmeENvb2xkb3duIC09IGNsYW1wZWREdDtcblxuICAgIHRoaXMudXBkYXRlUmFpbkZyb250cyhjbGFtcGVkRHQpO1xuICAgIHRoaXMudXBkYXRlSW5mcmFzdHJ1Y3R1cmVQYXZpbmcoY2xhbXBlZER0KTtcbiAgICB0aGlzLnJlY29tcHV0ZVN1cHBseUFuZENvdmVyYWdlKCk7XG4gICAgdGhpcy51cGRhdGVFY29ub215QW5kQ29sb25pemF0aW9uKGNsYW1wZWREdCk7XG4gICAgdGhpcy5jaGVja1dpbkxvc3MoY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmFpbkZyb250cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yYWluQ29vbGRvd24gLT0gZHQ7XG4gICAgaWYgKHRoaXMucmFpbkNvb2xkb3duIDw9IDApIHtcbiAgICAgIGNvbnN0IGludGVydmFsU2NhbGUgPSB0aGlzLnNlY3Rvci5lbmRsZXNzID8gTWF0aC5tYXgoMC41NSwgMSAtIHRoaXMuZWxhcHNlZCAvIDQyMCkgOiAxO1xuICAgICAgdGhpcy5yYWluQ29vbGRvd24gPSB0aGlzLnNlY3Rvci5yYWluSW50ZXJ2YWwgKiBpbnRlcnZhbFNjYWxlO1xuICAgICAgY29uc3QgZnJvbUxlZnQgPSBNYXRoLnJhbmRvbSgpIDwgMC41O1xuICAgICAgY29uc3QgeSA9IDEzMCArIE1hdGgucmFuZG9tKCkgKiAzNDA7XG4gICAgICBjb25zdCBzcGVlZCA9IDQyICsgTWF0aC5yYW5kb20oKSAqIDE4O1xuICAgICAgdGhpcy5yYWluRnJvbnRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5yYWluSWRTZXErKyxcbiAgICAgICAgeDogZnJvbUxlZnQgPyAtMTEwIDogQVRMQVNfV0lEVEggKyAxMTAsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBmcm9tTGVmdCA/IHNwZWVkIDogLXNwZWVkLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTIsXG4gICAgICAgIHJhZGl1c1g6IDEzNSArIE1hdGgucmFuZG9tKCkgKiA0NSxcbiAgICAgICAgcmFkaXVzWTogOTUgKyBNYXRoLnJhbmRvbSgpICogMzUsXG4gICAgICAgIGFuZ2xlOiBmcm9tTGVmdCA/IC0wLjIyIDogMC4yMixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMjgsXG4gICAgICAgIGludGVuc2l0eTogMC44NSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICAgIHR5cGU6ICdyYWluX3N0YXJ0JyxcbiAgICAgICAgbWVzc2FnZTogYFNlYXNvbmFsIHJhaW5mcm9udCBzd2VlcGluZyBmcm9tICR7ZnJvbUxlZnQgPyAnd2VzdCcgOiAnZWFzdCd9IFx1MjAxNCB0cmFpbHMgYXQgcmlza2AsXG4gICAgICAgIHRvbmU6ICdyYWluJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHJhaW5TaGllbGQgPSBbMS4wLCAwLjUyLCAwLjI0LCAwLjA4XVt0aGlzLmV2b2x1dGlvbnMucmVzaWxpZW5jZV07XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5yYWluRnJvbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yYWluRnJvbnRzW2ldO1xuICAgICAgci54ICs9IHIudnggKiBkdDtcbiAgICAgIHIueSArPSByLnZ5ICogZHQ7XG4gICAgICByLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoci5saWZlID4gci5tYXhMaWZlIHx8IHIueCA8IC0yNjAgfHwgci54ID4gQVRMQVNfV0lEVEggKyAyNjApIHtcbiAgICAgICAgdGhpcy5yYWluRnJvbnRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBcHBseSByYWluIHdhc2hvdXQgdG8gY29ycmlkb3JzIGluc2lkZSByYWluIGZyb250c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvcnJpZG9ycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29ycmlkb3JzW2ldO1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShjLmZyb21JZCk7XG4gICAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKGMudG9JZCk7XG4gICAgICBpZiAoIWEgfHwgIWIpIHtcbiAgICAgICAgdGhpcy5jb3JyaWRvcnMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpICogMC41O1xuICAgICAgbGV0IGluUmFpbiA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCByIG9mIHRoaXMucmFpbkZyb250cykge1xuICAgICAgICBjb25zdCBkeCA9IChteCAtIHIueCkgLyByLnJhZGl1c1g7XG4gICAgICAgIGNvbnN0IGR5ID0gKG15IC0gci55KSAvIHIucmFkaXVzWTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IDEuMCkge1xuICAgICAgICAgIGluUmFpbiA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGluUmFpbikge1xuICAgICAgICBjb25zdCB3YXNoUmF0ZSA9IDAuMjQgKiByYWluU2hpZWxkO1xuICAgICAgICBjLmludGVncml0eSA9IE1hdGgubWF4KDAsIGMuaW50ZWdyaXR5IC0gd2FzaFJhdGUgKiBkdCk7XG4gICAgICAgIGlmIChjLmludGVncml0eSA8PSAwLjAyKSB7XG4gICAgICAgICAgdGhpcy5jb3JyaWRvcnMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ2Rpc2Nvbm5lY3QnLFxuICAgICAgICAgICAgeDogbXgsXG4gICAgICAgICAgICB5OiBteSxcbiAgICAgICAgICAgIG1lc3NhZ2U6ICdSYWluc3Rvcm0gd2FzaGVkIGF3YXkgYSBzY2VudCBjb3JyaWRvciEnLFxuICAgICAgICAgICAgdG9uZTogJ3JhaW4nLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbG93bHkgZHJ5ICYgcmVpbmZvcmNlIGludGFjdCBjb3JyaWRvcnMgd2hlbiBzdXBwbGllZFxuICAgICAgICBjLmludGVncml0eSA9IE1hdGgubWluKDEsIGMuaW50ZWdyaXR5ICsgKDAuMDggKyBjLnN1cHBseSAqIDAuMSkgKiBkdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVJbmZyYXN0cnVjdHVyZVBhdmluZyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gVGljayBkb3duIGFjdGl2ZSB3YXJuaW5nc1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBpZiAobi5wYXZlV2FybmluZyA+IDAgJiYgbi5raW5kICE9PSAncGF2ZWQnKSB7XG4gICAgICAgIG4ucGF2ZVdhcm5pbmcgLT0gZHQ7XG4gICAgICAgIGlmIChuLnBhdmVXYXJuaW5nIDw9IDApIHtcbiAgICAgICAgICBuLnBhdmVXYXJuaW5nID0gMDtcbiAgICAgICAgICBuLmtpbmQgPSAncGF2ZWQnO1xuICAgICAgICAgIG4uY29sb25pemVkID0gMDtcbiAgICAgICAgICBuLnN1cHBseSA9IDA7XG4gICAgICAgICAgbi5za2lybWlzaEludGVuc2l0eSA9IDA7XG4gICAgICAgICAgbi55aWVsZEZvb2QgPSAwO1xuICAgICAgICAgIC8vIFNldmVyIGFsbCBjb3JyaWRvcnMgYXR0YWNoZWQgdG8gcGF2ZWQgbm9kZVxuICAgICAgICAgIHRoaXMuY29ycmlkb3JzID0gdGhpcy5jb3JyaWRvcnMuZmlsdGVyKChjKSA9PiBjLmZyb21JZCAhPT0gbi5pZCAmJiBjLnRvSWQgIT09IG4uaWQpO1xuICAgICAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ3BhdmVfY29tcGxldGUnLFxuICAgICAgICAgICAgeDogbi54LFxuICAgICAgICAgICAgeTogbi55LFxuICAgICAgICAgICAgbWVzc2FnZTogYFVyYmFuIHBhdmluZyBzZWFsZWQgJHtuLmxhYmVsfSBcdTIwMTQgcmVyb3V0ZSB0cmFpbHMhYCxcbiAgICAgICAgICAgIHRvbmU6ICdkYW5nZXInLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wYXZlQ29vbGRvd24gLT0gZHQ7XG4gICAgaWYgKHRoaXMucGF2ZUNvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMucGF2ZUNvb2xkb3duID0gdGhpcy5zZWN0b3IucGF2ZUludGVydmFsO1xuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMubm9kZXMuZmlsdGVyKFxuICAgICAgICAobikgPT4gbi5wYXZlQ2FuZGlkYXRlICYmIG4ua2luZCAhPT0gJ3BhdmVkJyAmJiBuLmtpbmQgIT09ICdodWInICYmIG4ucGF2ZVdhcm5pbmcgPD0gMFxuICAgICAgKTtcbiAgICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgLy8gUHJlZmVyIGEgY2FuZGlkYXRlIHRoYXQgaXMgY3VycmVudGx5IGNvbG9uaXplZCBvciBuZWFyIGNvbG9uaXplZCBub2RlcyBmb3IgdGFjdGljYWwgZGV0b3VyIGRyYW1hXG4gICAgICAgIGNhbmRpZGF0ZXMuc29ydCgoYSwgYikgPT4gYi5jb2xvbml6ZWQgLSBhLmNvbG9uaXplZCk7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogTWF0aC5taW4oMiwgY2FuZGlkYXRlcy5sZW5ndGgpKV07XG4gICAgICAgIHRhcmdldC5wYXZlV2FybmluZyA9IDEwLjA7XG4gICAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICAgIHR5cGU6ICdwYXZlX3dhcm4nLFxuICAgICAgICAgIHg6IHRhcmdldC54LFxuICAgICAgICAgIHk6IHRhcmdldC55LFxuICAgICAgICAgIG1lc3NhZ2U6IGBVcmJhbiBwYXZpbmcgYWxlcnQ6ICR7dGFyZ2V0LmxhYmVsfSAoMTBzKSBcdTIwMTQgcGxhbiBkZXRvdXJgLFxuICAgICAgICAgIHRvbmU6ICdkYW5nZXInLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVN1cHBseUFuZENvdmVyYWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVNYXAgPSBuZXcgTWFwPHN0cmluZywgQXRsYXNOb2RlPigpO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBuLnN1cHBseSA9IG4ua2luZCA9PT0gJ2h1YicgPyAxIDogMDtcbiAgICAgIG5vZGVNYXAuc2V0KG4uaWQsIG4pO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIGFkamFjZW5jeSBsaXN0XG4gICAgY29uc3QgYWRqID0gbmV3IE1hcDxzdHJpbmcsIHsgdG86IHN0cmluZzsgY29ycmlkb3I6IFNjZW50Q29ycmlkb3IgfVtdPigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvcnJpZG9ycykge1xuICAgICAgaWYgKCFhZGouaGFzKGMuZnJvbUlkKSkgYWRqLnNldChjLmZyb21JZCwgW10pO1xuICAgICAgaWYgKCFhZGouaGFzKGMudG9JZCkpIGFkai5zZXQoYy50b0lkLCBbXSk7XG4gICAgICBhZGouZ2V0KGMuZnJvbUlkKSEucHVzaCh7IHRvOiBjLnRvSWQsIGNvcnJpZG9yOiBjIH0pO1xuICAgICAgYWRqLmdldChjLnRvSWQpIS5wdXNoKHsgdG86IGMuZnJvbUlkLCBjb3JyaWRvcjogYyB9KTtcbiAgICB9XG5cbiAgICAvLyBEaWprc3RyYS1saWtlIG1heC1zdXBwbHkgcHJvcGFnYXRpb24gZnJvbSBodWJzXG4gICAgY29uc3QgcXVldWU6IEF0bGFzTm9kZVtdID0gdGhpcy5ub2Rlcy5maWx0ZXIoKG4pID0+IG4ua2luZCA9PT0gJ2h1YicpO1xuICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBxdWV1ZS5zb3J0KChhLCBiKSA9PiBiLnN1cHBseSAtIGEuc3VwcGx5KTtcbiAgICAgIGNvbnN0IGN1cnIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgIGNvbnN0IGVkZ2VzID0gYWRqLmdldChjdXJyLmlkKTtcbiAgICAgIGlmICghZWRnZXMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCByZWxheUJvb3N0ID0gY3Vyci5raW5kID09PSAnbmVzdCcgJiYgY3Vyci5jb2xvbml6ZWQgPj0gMC45OSA/IDAuOTYgOiAwLjg2O1xuICAgICAgZm9yIChjb25zdCB7IHRvLCBjb3JyaWRvciB9IG9mIGVkZ2VzKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBub2RlTWFwLmdldCh0byk7XG4gICAgICAgIGlmICghbmV4dCB8fCBuZXh0LmtpbmQgPT09ICdwYXZlZCcpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0UGVuYWx0eSA9IE1hdGgubWF4KDAuNTUsIDEgLSAoY29ycmlkb3IubGVuZ3RoIC8gNDYwKSAqICgxIC0gdGhpcy5ldm9sdXRpb25zLm1hc2sgKiAwLjE0KSk7XG4gICAgICAgIGNvbnN0IG5leHRTdXBwbHkgPSBjdXJyLnN1cHBseSAqIHJlbGF5Qm9vc3QgKiBkaXN0UGVuYWx0eSAqICgwLjQ1ICsgMC41NSAqIGNvcnJpZG9yLmludGVncml0eSk7XG4gICAgICAgIGlmIChuZXh0U3VwcGx5ID4gbmV4dC5zdXBwbHkgKyAwLjAwNSkge1xuICAgICAgICAgIG5leHQuc3VwcGx5ID0gTWF0aC5taW4oMSwgbmV4dFN1cHBseSk7XG4gICAgICAgICAgLy8gT25seSBmdWxseSBjb2xvbml6ZWQgbm9kZXMgcHJvcGFnYXRlIHN0cm9uZyBzdXBwbHkgb253YXJkOyBwYXJ0aWFsbHkgY29sb25pemVkIG5vZGVzIHByb3BhZ2F0ZSB3ZWFrbHlcbiAgICAgICAgICBpZiAobmV4dC5jb2xvbml6ZWQgPj0gMC45OSB8fCBuZXh0LmtpbmQgPT09ICdodWInKSB7XG4gICAgICAgICAgICBxdWV1ZS5wdXNoKG5leHQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjb3JyaWRvciBzdXBwbHkgc3RyZW5ndGhcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb3JyaWRvcnMpIHtcbiAgICAgIGNvbnN0IGEgPSBub2RlTWFwLmdldChjLmZyb21JZCk7XG4gICAgICBjb25zdCBiID0gbm9kZU1hcC5nZXQoYy50b0lkKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICBjLnN1cHBseSA9IE1hdGgubWF4KGEuc3VwcGx5LCBiLnN1cHBseSkgKiAoMC41ICsgMC41ICogYy5pbnRlZ3JpdHkpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgY292ZXJhZ2UgJSBhY3Jvc3Mgbm9uLXBhdmVkIG5vZGVzXG4gICAgbGV0IHRvdGFsV2VpZ2h0ID0gMDtcbiAgICBsZXQgY292ZXJlZFdlaWdodCA9IDA7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChuLmtpbmQgPT09ICdwYXZlZCcpIGNvbnRpbnVlO1xuICAgICAgdG90YWxXZWlnaHQgKz0gbi5jb3ZlcmFnZVdlaWdodDtcbiAgICAgIGNvdmVyZWRXZWlnaHQgKz0gbi5jb3ZlcmFnZVdlaWdodCAqIG4uY29sb25pemVkO1xuICAgIH1cbiAgICB0aGlzLmNvdmVyYWdlID0gdG90YWxXZWlnaHQgPiAwID8gTWF0aC5taW4oMTAwLCAoY292ZXJlZFdlaWdodCAvIHRvdGFsV2VpZ2h0KSAqIDEwMCkgOiAwO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFY29ub215QW5kQ29sb25pemF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzaGlmdE1pdGlnYXRpb24gPSBbMS4wLCAwLjY1LCAwLjM4LCAwLjE4XVt0aGlzLmV2b2x1dGlvbnMuc2hpZnRdO1xuICAgIGNvbnN0IHVwa2VlcERpc2NvdW50ID0gMSAtIHRoaXMuZXZvbHV0aW9ucy5tYXNrICogMC4xODtcblxuICAgIGxldCBpbmNvbWUgPSAwO1xuICAgIGxldCB1cGtlZXAgPSAwO1xuICAgIGxldCBza2lybWlzaERyYWluID0gMDtcbiAgICBsZXQgc2tpcm1pc2hDb3VudCA9IDA7XG5cbiAgICAvLyBDb3VudCBwcm90ZWluIGJvbnVzIGZvciBjb2xvbml6YXRpb24gc3BlZWRcbiAgICBjb25zdCBwcm90ZWluTm9kZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5raW5kID09PSAncHJvdGVpbicgJiYgbi5jb2xvbml6ZWQgPj0gMC45OSAmJiBuLnN1cHBseSA+IDAuMTUpLmxlbmd0aDtcbiAgICBjb25zdCBwcm90ZWluQm9vc3QgPSAxICsgcHJvdGVpbk5vZGVzICogMC4xMjtcblxuICAgIC8vIE5vZGUgaW5jb21lICYgY29sb25pemF0aW9uIHByb2dyZXNzXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGlmIChuLmtpbmQgPT09ICdwYXZlZCcpIGNvbnRpbnVlO1xuICAgICAgbi5za2lybWlzaEludGVuc2l0eSA9IDA7XG5cbiAgICAgIGlmIChuLmNvbG9uaXplZCA+PSAwLjk5KSB7XG4gICAgICAgIGlmIChuLnN1cHBseSA+IDAuMDgpIHtcbiAgICAgICAgICBpbmNvbWUgKz0gbi55aWVsZEZvb2QgKiAoMC40NSArIDAuNTUgKiBuLnN1cHBseSk7XG4gICAgICAgIH0gZWxzZSBpZiAobi5raW5kICE9PSAnaHViJykge1xuICAgICAgICAgIC8vIEN1dCBvZmYgZnJvbSBzdXBwbHkgXHUyMDE0IHNsb3dseSBkZWNheXNcbiAgICAgICAgICBuLmNvbG9uaXplZCA9IE1hdGgubWF4KDAuMjUsIG4uY29sb25pemVkIC0gMC4wNDUgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobi5zdXBwbHkgPiAwLjA4KSB7XG4gICAgICAgIC8vIENvbG9uaXppbmcgaW4gcHJvZ3Jlc3NcbiAgICAgICAgY29uc3QgaXNOYXRpdmUgPSBuLmtpbmQgPT09ICduYXRpdmUnO1xuICAgICAgICBjb25zdCBlZmZlY3RpdmVEZWZlbnNlID0gaXNOYXRpdmUgPyBuLmRlZmVuc2VTdHJlbmd0aCAqIHNoaWZ0TWl0aWdhdGlvbiA6IDA7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gKDAuMTQgKiBuLnN1cHBseSAqIHByb3RlaW5Cb29zdCkgLyAoMSArIGVmZmVjdGl2ZURlZmVuc2UgKiAyLjIpO1xuICAgICAgICBuLmNvbG9uaXplZCA9IE1hdGgubWluKDEsIG4uY29sb25pemVkICsgc3BlZWQgKiBkdCk7XG5cbiAgICAgICAgaWYgKGlzTmF0aXZlKSB7XG4gICAgICAgICAgbi5za2lybWlzaEludGVuc2l0eSA9IE1hdGgubWluKDEsIGVmZmVjdGl2ZURlZmVuc2UgKiAxLjE1KTtcbiAgICAgICAgICBza2lybWlzaERyYWluICs9ICgyLjQgKyBuLmRlZmVuc2VTdHJlbmd0aCAqIDMuOCkgKiBzaGlmdE1pdGlnYXRpb247XG4gICAgICAgICAgc2tpcm1pc2hDb3VudCArPSAxO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKG4uY29sb25pemVkID49IDAuOTkpIHtcbiAgICAgICAgICBuLmNvbG9uaXplZCA9IDE7XG4gICAgICAgICAgbi5jYXB0dXJlRmxhc2ggPSAxO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gaXNOYXRpdmUgPyAyNTAgOiAxMjA7XG4gICAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAnY2FwdHVyZScsXG4gICAgICAgICAgICB4OiBuLngsXG4gICAgICAgICAgICB5OiBuLnksXG4gICAgICAgICAgICBtZXNzYWdlOiBpc05hdGl2ZSA/IGAke24ubGFiZWx9IGFzc2ltaWxhdGVkIGludG8gc3VwZXJjb2xvbnkhYCA6IGAke24ubGFiZWx9IGxpbmtlZCB0byBuZXR3b3JrYCxcbiAgICAgICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvcnJpZG9yIHVwa2VlcCAmIGFjdGl2ZSBib3JkZXIgc2tpcm1pc2ggbWFya2Vyc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvcnJpZG9ycykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZShjLmZyb21JZCk7XG4gICAgICBjb25zdCBiID0gdGhpcy5nZXROb2RlKGMudG9JZCk7XG4gICAgICBpZiAoIWEgfHwgIWIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBoYXNSZWxheSA9IChhLmtpbmQgPT09ICduZXN0JyAmJiBhLmNvbG9uaXplZCA+PSAwLjk5KSB8fCAoYi5raW5kID09PSAnbmVzdCcgJiYgYi5jb2xvbml6ZWQgPj0gMC45OSk7XG4gICAgICBjb25zdCByZWxheUZhY3RvciA9IGhhc1JlbGF5ID8gMC42NSA6IDEuMDtcbiAgICAgIHVwa2VlcCArPSAoYy5sZW5ndGggLyAyNjApICogMC45NSAqIHVwa2VlcERpc2NvdW50ICogcmVsYXlGYWN0b3I7XG5cbiAgICAgIGNvbnN0IGNvbnRlc3RlZCA9XG4gICAgICAgIChiLmtpbmQgPT09ICduYXRpdmUnICYmIGIuY29sb25pemVkIDwgMC45OSAmJiBiLnN1cHBseSA+IDAuMDgpIHx8XG4gICAgICAgIChhLmtpbmQgPT09ICduYXRpdmUnICYmIGEuY29sb25pemVkIDwgMC45OSAmJiBhLnN1cHBseSA+IDAuMDgpO1xuICAgICAgYy5za2lybWlzaGluZyA9IGNvbnRlc3RlZDtcblxuICAgICAgaWYgKGNvbnRlc3RlZCkge1xuICAgICAgICBjLnNraXJtaXNoUG9zID0gYi5raW5kID09PSAnbmF0aXZlJyA/IDAuNzQgOiAwLjI2O1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogNC41KSB7XG4gICAgICAgICAgY29uc3QgcHggPSBhLnggKyAoYi54IC0gYS54KSAqIGMuc2tpcm1pc2hQb3MgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNDtcbiAgICAgICAgICBjb25zdCBweSA9IGEueSArIChiLnkgLSBhLnkpICogYy5za2lybWlzaFBvcyArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0O1xuICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogcHgsXG4gICAgICAgICAgICB5OiBweSxcbiAgICAgICAgICAgIGxpZmU6IDAuNDUsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICAgICAgY29sb3I6ICcjZmY1ZDUyJyxcbiAgICAgICAgICAgIHJhZGl1czogNyArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNraXJtaXNoU2Z4Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHRoaXMuc2tpcm1pc2hTZnhDb29sZG93biA9IDEuNjU7XG4gICAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7IHR5cGU6ICdza2lybWlzaCcsIHg6IChhLnggKyBiLngpICogMC41LCB5OiAoYS55ICsgYi55KSAqIDAuNSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlU2tpcm1pc2hlcyA9IHNraXJtaXNoQ291bnQ7XG4gICAgdGhpcy5mb29kTmV0UmF0ZSA9IGluY29tZSAtIHVwa2VlcCAtIHNraXJtaXNoRHJhaW47XG4gICAgdGhpcy5mb29kID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oOTk5LCB0aGlzLmZvb2QgKyB0aGlzLmZvb2ROZXRSYXRlICogZHQpKTtcblxuICAgIC8vIE5hdGl2ZSBiaW9kaXZlcnNpdHkgcmVzaXN0YW5jZSByaXNlcyBzbG93bHkgb3ZlciB0aW1lIGFuZCBmYXN0ZXIgZHVyaW5nIHVubWl0aWdhdGVkIHNraXJtaXNoZXNcbiAgICBjb25zdCBiYXNlUmVzaXN0UmF0ZSA9IHRoaXMuc2VjdG9yLmVuZGxlc3MgPyAwLjE0IDogMC4xMTtcbiAgICBjb25zdCBza2lybWlzaFJlc2lzdCA9IHNraXJtaXNoQ291bnQgKiAwLjUyICogc2hpZnRNaXRpZ2F0aW9uO1xuICAgIGNvbnN0IGNvb2xpbmcgPSBza2lybWlzaENvdW50ID09PSAwICYmIHRoaXMuY292ZXJhZ2UgPiA0MCA/IDAuMDUgOiAwO1xuICAgIHRoaXMucmVzaXN0YW5jZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5yZXNpc3RhbmNlICsgKGJhc2VSZXNpc3RSYXRlICsgc2tpcm1pc2hSZXNpc3QgLSBjb29saW5nKSAqIGR0KSk7XG5cbiAgICAvLyBQYXNzaXZlIHNjb3JlIHRyaWNrbGUgZnJvbSBjb3ZlcmFnZVxuICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5jb3ZlcmFnZSAqIDAuMDggKiBkdDtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tXaW5Mb3NzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mb29kIDw9IDAuMSkge1xuICAgICAgdGhpcy5zdGFydmF0aW9uVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGFydmF0aW9uVGltZXIgPj0gMy41KSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7XG4gICAgICAgICAgdHlwZTogJ2dhbWVvdmVyJyxcbiAgICAgICAgICBtZXNzYWdlOiAnRm9vZCByZXNlcnZlcyBjb2xsYXBzZWQgXHUyMDE0IHN1cGVyY29sb255IGZyYWdtZW50ZWQuJyxcbiAgICAgICAgICB0b25lOiAnZGFuZ2VyJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydmF0aW9uVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXJ2YXRpb25UaW1lciAtIGR0ICogMik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucmVzaXN0YW5jZSA+PSAxMDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZXZlbnRzLnB1c2goe1xuICAgICAgICB0eXBlOiAnZ2FtZW92ZXInLFxuICAgICAgICBtZXNzYWdlOiAnTmF0aXZlIGJpb2RpdmVyc2l0eSBkZWZlbnNlcyBzZWFsZWQgdGhlIHJlbWFpbmluZyBjb3JyaWRvcnMuJyxcbiAgICAgICAgdG9uZTogJ2RhbmdlcicsXG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc2VjdG9yLmVuZGxlc3MgJiYgdGhpcy5jb3ZlcmFnZSA+PSB0aGlzLnNlY3Rvci50YXJnZXRDb3ZlcmFnZSkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5mb29kICogMyArICgxMDAgLSB0aGlzLnJlc2lzdGFuY2UpICogNik7XG4gICAgICB0aGlzLmV2ZW50cy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ3ZpY3RvcnknLFxuICAgICAgICBtZXNzYWdlOiBgTWVnYS1jb2xvbnkgdW5pdHkgYWNoaWV2ZWQgYXQgJHtNYXRoLnJvdW5kKHRoaXMuY292ZXJhZ2UpfSUgY292ZXJhZ2UhYCxcbiAgICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZVByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3N1cGVyY29sb255X2F0bGFzX3YxJztcblxuY29uc3QgREVGQVVMVF9QUk9HUkVTUzogU2F2ZVByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjbGVhcmVkU2VjdG9yczogW10sXG4gIGJlc3RTY29yZXM6IHt9LFxuICBzZWxlY3RlZFNlY3RvcklkOiAnbWVkaXRlcnJhbmVhbicsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZVByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKTtcbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1BST0dSRVNTKTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBjbGVhcmVkU2VjdG9yczogQXJyYXkuaXNBcnJheShyYXcuY2xlYXJlZFNlY3RvcnMpXG4gICAgICAgID8gcmF3LmNsZWFyZWRTZWN0b3JzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgICAgOiBbXSxcbiAgICAgIGJlc3RTY29yZXM6XG4gICAgICAgIHJhdy5iZXN0U2NvcmVzICYmIHR5cGVvZiByYXcuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCdcbiAgICAgICAgICA/IHsgLi4ucmF3LmJlc3RTY29yZXMgfVxuICAgICAgICAgIDoge30sXG4gICAgICBzZWxlY3RlZFNlY3RvcklkOlxuICAgICAgICB0eXBlb2YgcmF3LnNlbGVjdGVkU2VjdG9ySWQgPT09ICdzdHJpbmcnXG4gICAgICAgICAgPyByYXcuc2VsZWN0ZWRTZWN0b3JJZFxuICAgICAgICAgIDogREVGQVVMVF9QUk9HUkVTUy5zZWxlY3RlZFNlY3RvcklkLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9QUk9HUkVTUyk7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RQcm9ncmVzcyhwcm9ncmVzczogU2F2ZVByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCBwcm9ncmVzcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhL2lmcmFtZSBlcnJvcnMgc2lsZW50bHlcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlUHJvZ3Jlc3MpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwge1xuICAgIGludGVydmFsTXM6IDE1MDAwLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgeyBBdGxhc0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBBdGxhc0h1ZCB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IFNFQ1RPUlMgfSBmcm9tICcuL21hcHMnO1xuaW1wb3J0IHsgQXRsYXNSZW5kZXJlciwgdHlwZSBJbnRlcmFjdGlvblByZXZpZXcgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IEF0bGFzU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIGxvYWRQcm9ncmVzcywgcGVyc2lzdFByb2dyZXNzIH0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHsgRXZvbHV0aW9uS2V5LCBHYW1lSGFuZGxlLCBTYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgQXRsYXNSZW5kZXJlcihjYW52YXMpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdGxhc0F1ZGlvKCk7XG4gIGNvbnN0IHNpbSA9IG5ldyBBdGxhc1NpbXVsYXRpb24oU0VDVE9SU1swXS5pZCk7XG5cbiAgbGV0IHByb2dyZXNzOiBTYXZlUHJvZ3Jlc3MgPSBhd2FpdCBsb2FkUHJvZ3Jlc3MoKTtcbiAgc2ltLmxvYWRTZWN0b3IocHJvZ3Jlc3Muc2VsZWN0ZWRTZWN0b3JJZCwgJ3RpdGxlJyk7XG5cbiAgY29uc3QgcHJldmlldzogSW50ZXJhY3Rpb25QcmV2aWV3ID0ge1xuICAgIGZyb21Ob2RlSWQ6IG51bGwsXG4gICAgaG92ZXJOb2RlSWQ6IG51bGwsXG4gICAgaG92ZXJDb3JyaWRvcklkOiBudWxsLFxuICAgIHBvaW50ZXJXb3JsZDogbnVsbCxcbiAgICBkcmFnZ2luZzogZmFsc2UsXG4gIH07XG5cbiAgbGV0IHBvaW50ZXJEb3duTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IHBvaW50ZXJEb3duUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIGxldCBkaWREcmFnID0gZmFsc2U7XG4gIGxldCB0aW1lU2VjID0gMDtcbiAgbGV0IGxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG5cbiAgY29uc3QgdW5sb2NrQXVkaW8gPSAoKSA9PiB7XG4gICAgdm9pZCBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICB9O1xuXG4gIGNvbnN0IHN0YXJ0U2VjdG9yID0gKHNlY3RvcklkOiBzdHJpbmcpID0+IHtcbiAgICB1bmxvY2tBdWRpbygpO1xuICAgIHByb2dyZXNzLnNlbGVjdGVkU2VjdG9ySWQgPSBzZWN0b3JJZDtcbiAgICBzaW0ubG9hZFNlY3RvcihzZWN0b3JJZCwgJ3BsYXlpbmcnKTtcbiAgICBwcmV2aWV3LmZyb21Ob2RlSWQgPSBudWxsO1xuICAgIHByZXZpZXcuaG92ZXJOb2RlSWQgPSBudWxsO1xuICAgIHByZXZpZXcuaG92ZXJDb3JyaWRvcklkID0gbnVsbDtcbiAgICBwcmV2aWV3LmRyYWdnaW5nID0gZmFsc2U7XG4gICAgaHVkLnNob3dBbGVydChgJHtzaW0uc2VjdG9yLm5hbWV9IFx1MjAxNCBMaW5rIHJlc291cmNlIG5vZGVzIHRvIHJlYWNoICR7c2ltLnNlY3Rvci50YXJnZXRDb3ZlcmFnZX0lIGNvdmVyYWdlYCwgJ2luZm8nLCA0LjUpO1xuICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHByb2dyZXNzKTtcbiAgfTtcblxuICBjb25zdCB0cmlnZ2VyRXZvbHZlID0gKGtleTogRXZvbHV0aW9uS2V5KTogYm9vbGVhbiA9PiB7XG4gICAgdW5sb2NrQXVkaW8oKTtcbiAgICBjb25zdCBvayA9IHNpbS5ldm9sdmUoa2V5KTtcbiAgICBpZiAob2spIHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2V2b2x2ZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgcHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgIH1cbiAgICByZXR1cm4gb2s7XG4gIH07XG5cbiAgY29uc3QgaHVkID0gbmV3IEF0bGFzSHVkKHtcbiAgICBvblN0YXJ0OiAoc2VjdG9ySWQpID0+IHN0YXJ0U2VjdG9yKHNlY3RvcklkKSxcbiAgICBvblNlbGVjdFNlY3RvcjogKHNlY3RvcklkKSA9PiB7XG4gICAgICBwcm9ncmVzcy5zZWxlY3RlZFNlY3RvcklkID0gc2VjdG9ySWQ7XG4gICAgICBzaW0ubG9hZFNlY3RvcihzZWN0b3JJZCwgJ3RpdGxlJyk7XG4gICAgfSxcbiAgICBvbkV2b2x2ZTogKGtleSkgPT4ge1xuICAgICAgdHJpZ2dlckV2b2x2ZShrZXkpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4ge1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgc2ltLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgICAgZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGh1ZC51cGRhdGVNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0sXG4gICAgb25SZXN0YXJ0OiAoKSA9PiB7XG4gICAgICBzdGFydFNlY3RvcihzaW0uc2VjdG9yLmlkKTtcbiAgICB9LFxuICAgIG9uUmV0dXJuVG9NZW51OiAoKSA9PiB7XG4gICAgICBzaW0ubG9hZFNlY3Rvcihwcm9ncmVzcy5zZWxlY3RlZFNlY3RvcklkLCAndGl0bGUnKTtcbiAgICAgIGh1ZC5yZW5kZXJTZWN0b3JTZWxlY3Rvcihwcm9ncmVzcyk7XG4gICAgfSxcbiAgICBvbk5leHRTZWN0b3I6ICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1pbihTRUNUT1JTLmxlbmd0aCAtIDEsIHNpbS5zZWN0b3IuaW5kZXggKyAxKTtcbiAgICAgIHN0YXJ0U2VjdG9yKFNFQ1RPUlNbbmV4dElkeF0uaWQpO1xuICAgIH0sXG4gICAgb25VaUNsaWNrOiAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgYXVkaW8ucGxheVNmeCgndWknLCB7IHZvbHVtZTogMC41IH0pO1xuICAgIH0sXG4gIH0pO1xuXG4gIGh1ZC5yZW5kZXJTZWN0b3JTZWxlY3Rvcihwcm9ncmVzcyk7XG4gIGh1ZC51cGRhdGVNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBjb25zdCBwcm9jZXNzU2ltRXZlbnRzID0gKCkgPT4ge1xuICAgIGNvbnN0IGV2ZW50cyA9IHNpbS5kcmFpbkV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2Nvbm5lY3QnKSB7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngoJ2Nvbm5lY3QnLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdkaXNjb25uZWN0Jykge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdkaXNjb25uZWN0JywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSBodWQuc2hvd0FsZXJ0KGV2Lm1lc3NhZ2UsIGV2LnRvbmUgPz8gJ2luZm8nLCAzLjYpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnY2FwdHVyZScpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnY2FwdHVyZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgICBpZiAoZXYubWVzc2FnZSkgaHVkLnNob3dBbGVydChldi5tZXNzYWdlLCAnaW5mbycsIDMuMik7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdza2lybWlzaCcpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgnc2tpcm1pc2gnLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjEyLCBtaW5HYXBNczogODUwIH0pO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAncmFpbl9zdGFydCcpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgncmFpbicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSBodWQuc2hvd0FsZXJ0KGV2Lm1lc3NhZ2UsICdyYWluJywgNC41KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3BhdmVfd2FybicpIHtcbiAgICAgICAgYXVkaW8ucGxheVNmeCgndWknLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogMC44NSB9KTtcbiAgICAgICAgaWYgKGV2Lm1lc3NhZ2UpIGh1ZC5zaG93QWxlcnQoZXYubWVzc2FnZSwgJ2RhbmdlcicsIDUuMCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdwYXZlX2NvbXBsZXRlJykge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdwYXZlJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSBodWQuc2hvd0FsZXJ0KGV2Lm1lc3NhZ2UsICdkYW5nZXInLCA0LjUpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnZXZvbHZlJykge1xuICAgICAgICBpZiAoZXYubWVzc2FnZSkgaHVkLnNob3dBbGVydChldi5tZXNzYWdlLCAnaW5mbycsIDMuNCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCd2aWN0b3J5JywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICAgIGlmICghcHJvZ3Jlc3MuY2xlYXJlZFNlY3RvcnMuaW5jbHVkZXMoc2ltLnNlY3Rvci5pZCkpIHtcbiAgICAgICAgICBwcm9ncmVzcy5jbGVhcmVkU2VjdG9ycy5wdXNoKHNpbS5zZWN0b3IuaWQpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHByZXZCZXN0ID0gcHJvZ3Jlc3MuYmVzdFNjb3Jlc1tzaW0uc2VjdG9yLmlkXSA/PyAwO1xuICAgICAgICBwcm9ncmVzcy5iZXN0U2NvcmVzW3NpbS5zZWN0b3IuaWRdID0gTWF0aC5tYXgocHJldkJlc3QsIE1hdGgucm91bmQoc2ltLnNjb3JlKSk7XG4gICAgICAgIGh1ZC5yZW5kZXJTZWN0b3JTZWxlY3Rvcihwcm9ncmVzcyk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHByb2dyZXNzKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdkZWZlYXQnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgICAgY29uc3QgcHJldkJlc3QgPSBwcm9ncmVzcy5iZXN0U2NvcmVzW3NpbS5zZWN0b3IuaWRdID8/IDA7XG4gICAgICAgIHByb2dyZXNzLmJlc3RTY29yZXNbc2ltLnNlY3Rvci5pZF0gPSBNYXRoLm1heChwcmV2QmVzdCwgTWF0aC5yb3VuZChzaW0uc2NvcmUpKTtcbiAgICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3MocHJvZ3Jlc3MpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvLyBQb2ludGVyIGludGVyYWN0aW9ucyAoc3VwcG9ydHMgYm90aCBkcmFnLXRvLWNvbm5lY3QgYW5kIHRhcC10by1jb25uZWN0ICsgdGFwLXRvLXBydW5lKVxuICBjb25zdCBnZXRQb2ludGVyV29ybGQgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4gcmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChlLmNsaWVudFggLSByZWN0LmxlZnQsIGUuY2xpZW50WSAtIHJlY3QudG9wKTtcbiAgfTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBodWQuaXNHdWlkZU9wZW4oKSkgcmV0dXJuO1xuICAgIGNvbnN0IHdvcmxkID0gZ2V0UG9pbnRlcldvcmxkKGUpO1xuICAgIHByZXZpZXcucG9pbnRlcldvcmxkID0gd29ybGQ7XG4gICAgcG9pbnRlckRvd25Qb3MgPSB7IHg6IGUuY2xpZW50WCwgeTogZS5jbGllbnRZIH07XG4gICAgZGlkRHJhZyA9IGZhbHNlO1xuXG4gICAgY29uc3QgaGl0Tm9kZSA9IHJlbmRlcmVyLmZpbmROb2RlQXQoc2ltLCB3b3JsZCwgMjgpO1xuICAgIGlmIChoaXROb2RlICYmIGhpdE5vZGUua2luZCAhPT0gJ3BhdmVkJykge1xuICAgICAgcG9pbnRlckRvd25Ob2RlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgaWYgKGhpdE5vZGUuY29sb25pemVkID49IDAuOTkgfHwgaGl0Tm9kZS5raW5kID09PSAnaHViJykge1xuICAgICAgICAvLyBTdGFydCBwb3RlbnRpYWwgZHJhZyBmcm9tIGNvbG9uaXplZCBub2RlICh1bmxlc3MgY29tcGxldGluZyBhIHRhcC10by1jb25uZWN0KVxuICAgICAgICBpZiAocHJldmlldy5mcm9tTm9kZUlkICYmIHByZXZpZXcuZnJvbU5vZGVJZCAhPT0gaGl0Tm9kZS5pZCkge1xuICAgICAgICAgIGNvbnN0IGNoZWNrID0gc2ltLmNhbkNvbm5lY3QocHJldmlldy5mcm9tTm9kZUlkLCBoaXROb2RlLmlkKTtcbiAgICAgICAgICBpZiAoY2hlY2sub2spIHtcbiAgICAgICAgICAgIHNpbS5jb25uZWN0Tm9kZXMocHJldmlldy5mcm9tTm9kZUlkLCBoaXROb2RlLmlkKTtcbiAgICAgICAgICAgIHByb2Nlc3NTaW1FdmVudHMoKTtcbiAgICAgICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICAgICAgICBwb2ludGVyRG93bk5vZGVJZCA9IG51bGw7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IGhpdE5vZGUuaWQ7XG4gICAgICAgIHByZXZpZXcuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChwcmV2aWV3LmZyb21Ob2RlSWQpIHtcbiAgICAgICAgLy8gQ29tcGxldGluZyB0YXAtdG8tY29ubmVjdCBvbnRvIGFuIHVuY29sb25pemVkIHRhcmdldCBub2RlXG4gICAgICAgIGNvbnN0IG9rID0gc2ltLmNvbm5lY3ROb2RlcyhwcmV2aWV3LmZyb21Ob2RlSWQsIGhpdE5vZGUuaWQpO1xuICAgICAgICBwcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICAgIGlmIChvaykge1xuICAgICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICAgICAgcG9pbnRlckRvd25Ob2RlSWQgPSBudWxsO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGNoZWNrID0gc2ltLmNhbkNvbm5lY3QocHJldmlldy5mcm9tTm9kZUlkLCBoaXROb2RlLmlkKTtcbiAgICAgICAgICBpZiAoY2hlY2sucmVhc29uKSBodWQuc2hvd0FsZXJ0KGNoZWNrLnJlYXNvbiwgJ2luZm8nLCAyLjIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBodWQuc2hvd0FsZXJ0KCdTdGFydCBjb3JyaWRvcnMgZnJvbSBhIGNvbG9uaXplZCBhbWJlciBub2RlIG9yIHRoZSBIdWInLCAnaW5mbycsIDIuNCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgdGFwcGluZyBhIGNvcnJpZG9yIHRvIHBydW5lIGl0XG4gICAgY29uc3QgaGl0Q29ycmlkb3IgPSByZW5kZXJlci5maW5kQ29ycmlkb3JBdChzaW0sIHdvcmxkLCAxNCk7XG4gICAgaWYgKGhpdENvcnJpZG9yKSB7XG4gICAgICBzaW0uc2V2ZXJDb3JyaWRvcihoaXRDb3JyaWRvci5pZCk7XG4gICAgICBwcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICBwcmV2aWV3LmZyb21Ob2RlSWQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENsaWNrZWQgZW1wdHkgc3BhY2U6IGNsZWFyIHNlbGVjdGlvblxuICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgcHJldmlldy5kcmFnZ2luZyA9IGZhbHNlO1xuICB9KTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCB3b3JsZCA9IGdldFBvaW50ZXJXb3JsZChlKTtcbiAgICBwcmV2aWV3LnBvaW50ZXJXb3JsZCA9IHdvcmxkO1xuXG4gICAgaWYgKHByZXZpZXcuZHJhZ2dpbmcgJiYgTWF0aC5oeXBvdChlLmNsaWVudFggLSBwb2ludGVyRG93blBvcy54LCBlLmNsaWVudFkgLSBwb2ludGVyRG93blBvcy55KSA+IDEwKSB7XG4gICAgICBkaWREcmFnID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBjb25zdCBoaXROb2RlID0gcmVuZGVyZXIuZmluZE5vZGVBdChzaW0sIHdvcmxkLCAyOCk7XG4gICAgcHJldmlldy5ob3Zlck5vZGVJZCA9IGhpdE5vZGUgPyBoaXROb2RlLmlkIDogbnVsbDtcbiAgICBwcmV2aWV3LmhvdmVyQ29ycmlkb3JJZCA9XG4gICAgICAhcHJldmlldy5kcmFnZ2luZyAmJiAhaGl0Tm9kZSA/IChyZW5kZXJlci5maW5kQ29ycmlkb3JBdChzaW0sIHdvcmxkLCAxMyk/LmlkID8/IG51bGwpIDogbnVsbDtcbiAgfSk7XG5cbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHdvcmxkID0gZ2V0UG9pbnRlcldvcmxkKGUpO1xuICAgIHByZXZpZXcucG9pbnRlcldvcmxkID0gd29ybGQ7XG5cbiAgICBpZiAocHJldmlldy5kcmFnZ2luZyAmJiBwcmV2aWV3LmZyb21Ob2RlSWQpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHJlbmRlcmVyLmZpbmROb2RlQXQoc2ltLCB3b3JsZCwgMzApO1xuICAgICAgaWYgKHRhcmdldCAmJiB0YXJnZXQuaWQgIT09IHByZXZpZXcuZnJvbU5vZGVJZCkge1xuICAgICAgICBjb25zdCBvayA9IHNpbS5jb25uZWN0Tm9kZXMocHJldmlldy5mcm9tTm9kZUlkLCB0YXJnZXQuaWQpO1xuICAgICAgICBwcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICAgIGlmICghb2spIHtcbiAgICAgICAgICBjb25zdCBjaGVjayA9IHNpbS5jYW5Db25uZWN0KHByZXZpZXcuZnJvbU5vZGVJZCwgdGFyZ2V0LmlkKTtcbiAgICAgICAgICBpZiAoY2hlY2sucmVhc29uKSBodWQuc2hvd0FsZXJ0KGNoZWNrLnJlYXNvbiwgJ2luZm8nLCAyLjIpO1xuICAgICAgICB9XG4gICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKGRpZERyYWcpIHtcbiAgICAgICAgLy8gUmVsZWFzZWQgZHJhZyBpbiBlbXB0eSBzcGFjZSAtPiBjYW5jZWxcbiAgICAgICAgcHJldmlldy5mcm9tTm9kZUlkID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAocG9pbnRlckRvd25Ob2RlSWQgPT09IHByZXZpZXcuZnJvbU5vZGVJZCkge1xuICAgICAgICAvLyBTaW1wbGUgdGFwIG9uIGNvbG9uaXplZCBub2RlIC0+IGtlZXAgc2VsZWN0ZWQgZm9yIHRhcC10by1jb25uZWN0IVxuICAgICAgfVxuICAgIH1cblxuICAgIHByZXZpZXcuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICBwb2ludGVyRG93bk5vZGVJZCA9IG51bGw7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgdW5sb2NrQXVkaW8oKTtcbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAoaHVkLmlzR3VpZGVPcGVuKCkpIHtcbiAgICAgICAgaHVkLmNsb3NlR3VpZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAocHJldmlldy5mcm9tTm9kZUlkKSB7XG4gICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICAgIHByZXZpZXcuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIH0gZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNpbS5zY3JlZW4gPSAncGF1c2VkJztcbiAgICAgIH0gZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgICAgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdwJyAmJiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHNpbS5zY3JlZW4gPT09ICdwYXVzZWQnKSkge1xuICAgICAgc2ltLnNjcmVlbiA9IHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/ICdwYXVzZWQnIDogJ3BsYXlpbmcnO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgdHJpZ2dlckV2b2x2ZSgnc2hpZnQnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgIHRyaWdnZXJFdm9sdmUoJ21hc2snKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHtcbiAgICAgIHRyaWdnZXJFdm9sdmUoJ3Jlc2lsaWVuY2UnKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBodWQudXBkYXRlTXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZyAobGVmdCBzdGljayBtb3ZlcyBjdXJzb3IgaW4gYXRsYXMgc3BhY2UsIEEgc2VsZWN0cy9jb25uZWN0cywgWC9ZL0IgZXZvbHZlKVxuICBsZXQgZ2FtZXBhZEN1cnNvciA9IHsgeDogNTAwLCB5OiAzMDAgfTtcbiAgbGV0IHByZXZCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgY29uc3QgcG9sbEdhbWVwYWQgPSAoZHQ6IG51bWJlcikgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBncCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIWdwKSByZXR1cm47XG5cbiAgICBjb25zdCBheCA9IE1hdGguYWJzKGdwLmF4ZXNbMF0gPz8gMCkgPiAwLjIgPyBncC5heGVzWzBdIDogMDtcbiAgICBjb25zdCBheSA9IE1hdGguYWJzKGdwLmF4ZXNbMV0gPz8gMCkgPiAwLjIgPyBncC5heGVzWzFdIDogMDtcbiAgICBpZiAoYXggIT09IDAgfHwgYXkgIT09IDApIHtcbiAgICAgIGdhbWVwYWRDdXJzb3IueCA9IE1hdGgubWF4KDIwLCBNYXRoLm1pbig5ODAsIGdhbWVwYWRDdXJzb3IueCArIGF4ICogNDIwICogZHQpKTtcbiAgICAgIGdhbWVwYWRDdXJzb3IueSA9IE1hdGgubWF4KDIwLCBNYXRoLm1pbig1ODAsIGdhbWVwYWRDdXJzb3IueSArIGF5ICogNDIwICogZHQpKTtcbiAgICAgIHByZXZpZXcucG9pbnRlcldvcmxkID0geyAuLi5nYW1lcGFkQ3Vyc29yIH07XG4gICAgICBjb25zdCBoaXQgPSByZW5kZXJlci5maW5kTm9kZUF0KHNpbSwgZ2FtZXBhZEN1cnNvciwgMzApO1xuICAgICAgcHJldmlldy5ob3Zlck5vZGVJZCA9IGhpdCA/IGhpdC5pZCA6IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpICYmICFwcmV2QnV0dG9uc1tpZHhdO1xuICAgIGlmIChwcmVzc2VkKDApKSB7XG4gICAgICBjb25zdCBoaXQgPSByZW5kZXJlci5maW5kTm9kZUF0KHNpbSwgZ2FtZXBhZEN1cnNvciwgMzIpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICBpZiAoIXByZXZpZXcuZnJvbU5vZGVJZCAmJiAoaGl0LmNvbG9uaXplZCA+PSAwLjk5IHx8IGhpdC5raW5kID09PSAnaHViJykpIHtcbiAgICAgICAgICBwcmV2aWV3LmZyb21Ob2RlSWQgPSBoaXQuaWQ7XG4gICAgICAgIH0gZWxzZSBpZiAocHJldmlldy5mcm9tTm9kZUlkICYmIHByZXZpZXcuZnJvbU5vZGVJZCAhPT0gaGl0LmlkKSB7XG4gICAgICAgICAgc2ltLmNvbm5lY3ROb2RlcyhwcmV2aWV3LmZyb21Ob2RlSWQsIGhpdC5pZCk7XG4gICAgICAgICAgcHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgICAgICAgIHByZXZpZXcuZnJvbU5vZGVJZCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHByZXNzZWQoMikpIHRyaWdnZXJFdm9sdmUoJ3NoaWZ0Jyk7XG4gICAgaWYgKHByZXNzZWQoMykpIHRyaWdnZXJFdm9sdmUoJ21hc2snKTtcbiAgICBpZiAocHJlc3NlZCgxKSkgdHJpZ2dlckV2b2x2ZSgncmVzaWxpZW5jZScpO1xuICAgIGlmIChwcmVzc2VkKDkpKSBzaW0uc2NyZWVuID0gJ3BhdXNlZCc7XG5cbiAgICBwcmV2QnV0dG9ucyA9IGdwLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9O1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lclxuICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHJlbmRlcmVyLnJlc2l6ZSgpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIEF1dG8tc2F2ZSBiaW5kaW5nXG4gIGNvbnN0IHVuYmluZEF1dG9TYXZlID0gYmluZEF1dG9TYXZlKCgpID0+IHByb2dyZXNzKTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgZ2V0SHViUG9zID0gKCkgPT4ge1xuICAgIGNvbnN0IGh1YiA9IHNpbS5ub2Rlcy5maW5kKChuKSA9PiBuLmtpbmQgPT09ICdodWInKTtcbiAgICByZXR1cm4gaHViID8geyB4OiBodWIueCwgeTogaHViLnkgfSA6IHsgeDogNTAwLCB5OiAzMDAgfTtcbiAgfTtcblxuICBjb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IG1hcHBlZFNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPVxuICAgICAgICBzaW0uc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgICAgPyAndGl0bGUnXG4gICAgICAgICAgOiBzaW0uc2NyZWVuID09PSAndmljdG9yeScgfHwgc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJ1xuICAgICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgICA6ICdwbGF5aW5nJztcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogbWFwcGVkU2NyZWVuLFxuICAgICAgICBtb2RlU2NyZWVuOiBzaW0uc2NyZWVuLFxuICAgICAgICBzZWN0b3JJZDogc2ltLnNlY3Rvci5pZCxcbiAgICAgICAgc2NvcmU6IE1hdGgucm91bmQoc2ltLnNjb3JlKSxcbiAgICAgICAgbGl2ZXM6IHNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAwIDogMSxcbiAgICAgICAgZm9vZDogTWF0aC5yb3VuZChzaW0uZm9vZCAqIDEwKSAvIDEwLFxuICAgICAgICBjb3ZlcmFnZTogTWF0aC5yb3VuZChzaW0uY292ZXJhZ2UgKiAxMCkgLyAxMCxcbiAgICAgICAgdGFyZ2V0Q292ZXJhZ2U6IHNpbS5zZWN0b3IudGFyZ2V0Q292ZXJhZ2UsXG4gICAgICAgIHNraXJtaXNoZXM6IHNpbS5hY3RpdmVTa2lybWlzaGVzLFxuICAgICAgICByZXNpc3RhbmNlOiBNYXRoLnJvdW5kKHNpbS5yZXNpc3RhbmNlICogMTApIC8gMTAsXG4gICAgICAgIGNvcnJpZG9yczogc2ltLmNvcnJpZG9ycy5sZW5ndGgsXG4gICAgICAgIGV2b2x1dGlvbnM6IHsgLi4uc2ltLmV2b2x1dGlvbnMgfSxcbiAgICAgICAgcGxheWVyOiBnZXRIdWJQb3MoKSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgICBwcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgICB9XG4gICAgICBodWQuc3luYyhzaW0sIHNlY29uZHMpO1xuICAgICAgcmVuZGVyZXIucmVuZGVyKHNpbSwgcHJldmlldywgdGltZVNlYyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHNpbS5zY3JlZW4gPSAncGF1c2VkJztcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGF1c2VkJykgc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9LFxuICAgIHN0YXJ0U2VjdG9yKHNlY3RvcklkPzogc3RyaW5nKSB7XG4gICAgICBzdGFydFNlY3RvcihzZWN0b3JJZCA/PyBwcm9ncmVzcy5zZWxlY3RlZFNlY3RvcklkKTtcbiAgICB9LFxuICAgIGNvbm5lY3ROb2Rlcyhmcm9tSWQ6IHN0cmluZywgdG9JZDogc3RyaW5nKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5jb25uZWN0Tm9kZXMoZnJvbUlkLCB0b0lkKTtcbiAgICAgIHByb2Nlc3NTaW1FdmVudHMoKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIGV2b2x2ZShrZXk6IEV2b2x1dGlvbktleSkge1xuICAgICAgcmV0dXJuIHRyaWdnZXJFdm9sdmUoa2V5KTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBiZWZvcmUgZmlyc3QgcGFpbnRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBjb25zdCBmcmFtZSA9IChub3dNczogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKG5vd01zIC0gbGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIGxhc3RGcmFtZU1zID0gbm93TXM7XG4gICAgdGltZVNlYyArPSBkdDtcblxuICAgIHBvbGxHYW1lcGFkKGR0KTtcbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcHJvY2Vzc1NpbUV2ZW50cygpO1xuICAgIGh1ZC5zeW5jKHNpbSwgZHQpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzaW0sIHByZXZpZXcsIHRpbWVTZWMpO1xuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfTtcblxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB1bmJpbmRBdXRvU2F2ZSgpO1xuICAgIGF1ZGlvLmRpc3Bvc2UoKTtcbiAgfSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtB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
