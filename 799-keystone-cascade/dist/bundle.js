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
  var GameAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    lastPlayed = {};
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "keystone_cascade_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_biome.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    play(name) {
      if (this.manager.isMuted()) return;
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest) return;
      const nowMs = performance.now();
      const minGap = name === "cascade" ? 1400 : name === "wildfire" ? 800 : 60;
      if (this.lastPlayed[name] && nowMs - this.lastPlayed[name] < minGap) {
        return;
      }
      this.lastPlayed[name] = nowMs;
      const t = ctx.currentTime;
      switch (name) {
        case "select":
          this.tone(ctx, dest, 520, 680, 0.06, "sine", 0.14, t);
          break;
        case "rewild":
          this.tone(ctx, dest, 330, 495, 0.18, "triangle", 0.22, t);
          this.tone(ctx, dest, 495, 660, 0.24, "sine", 0.18, t + 0.07);
          this.tone(ctx, dest, 660, 990, 0.26, "sine", 0.12, t + 0.14);
          break;
        case "purge":
          this.tone(ctx, dest, 440, 140, 0.18, "sawtooth", 0.18, t);
          this.noiseBurst(ctx, dest, 0.14, 1400, 0.16, t);
          break;
        case "bridge":
          this.tone(ctx, dest, 293.66, 440, 0.14, "triangle", 0.2, t);
          this.tone(ctx, dest, 440, 587.33, 0.22, "sine", 0.18, t + 0.08);
          break;
        case "cascade":
          this.tone(ctx, dest, 220, 155, 0.28, "sawtooth", 0.16, t);
          this.tone(ctx, dest, 185, 130, 0.3, "triangle", 0.18, t + 0.16);
          break;
        case "collapse":
          this.tone(ctx, dest, 196, 72, 0.52, "sawtooth", 0.22, t);
          this.tone(ctx, dest, 146, 58, 0.55, "triangle", 0.2, t + 0.06);
          break;
        case "wildfire":
          this.noiseBurst(ctx, dest, 0.35, 950, 0.22, t);
          this.tone(ctx, dest, 160, 95, 0.3, "sawtooth", 0.12, t);
          break;
        case "migration":
          this.noiseBurst(ctx, dest, 0.28, 1800, 0.14, t);
          this.tone(ctx, dest, 340, 560, 0.26, "sine", 0.14, t);
          break;
        case "victory": {
          const notes = [392, 493.88, 587.33, 783.99];
          notes.forEach((f, idx) => {
            this.tone(ctx, dest, f, f * 1.005, 0.34, "triangle", 0.2, t + idx * 0.1);
          });
          break;
        }
        case "defeat": {
          const notes = [293.66, 261.63, 220, 164.81];
          notes.forEach((f, idx) => {
            this.tone(ctx, dest, f, f * 0.98, 0.4, "sawtooth", 0.16, t + idx * 0.13);
          });
          break;
        }
        case "error":
          this.tone(ctx, dest, 180, 140, 0.1, "square", 0.1, t);
          break;
      }
    }
    tone(ctx, dest, f0, f1, dur, type, vol, startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), startTime + dur);
      gain.gain.setValueAtTime(1e-4, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.02, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
    }
    noiseBurst(ctx, dest, dur, cutoffHz, vol, startTime) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(cutoffHz, startTime);
      filter.Q.setValueAtTime(1.4, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(1e-4, startTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(startTime);
      src.stop(startTime + dur + 0.02);
    }
  };

  // src/levels.ts
  var BIOME_LEVELS = [
    {
      id: "kelp_cove",
      index: 0,
      name: "Kelp Forest Cove",
      subtitle: "Protect Sea Otters & Phytoplankton to stop urchin overgrazing and invasive crabs.",
      cols: 7,
      rows: 5,
      durationSeconds: 65,
      collapseThreshold: 35,
      accentColor: "#2ee6a6",
      bgTint: "#0b1e2e",
      wildfireInterval: 26,
      // Marine heatwave / thermal patch in coastal zone
      invasiveInterval: 19,
      startingRp: 55,
      rpRegenRate: 3.1,
      tileTerrains: [
        ["water", "reef", "reef", "water", "reef", "water", "water"],
        ["water", "reef", "reef", "reef", "reef", "reef", "water"],
        ["water", "water", "reef", "reef", "reef", "water", "water"],
        ["water", "reef", "reef", "reef", "water", "reef", "water"],
        ["water", "water", "reef", "water", "water", "water", "water"]
      ],
      initialFragmented: [{ col: 2, row: 2 }],
      species: [
        {
          id: "phyto",
          name: "Phytoplankton",
          shortName: "Phyto",
          trophic: "producer",
          isKeystone: true,
          col: 0,
          row: 2,
          initialHealth: 86,
          description: "Keystone micro-producer anchoring the entire coastal food web.",
          mobile: false
        },
        {
          id: "kelp_n",
          name: "Giant Kelp",
          shortName: "Giant Kelp",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 1,
          initialHealth: 84,
          description: "Towering underwater forest sheltering herbivores and reef fish.",
          mobile: false
        },
        {
          id: "kelp_s",
          name: "Bull Kelp",
          shortName: "Bull Kelp",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 3,
          initialHealth: 82,
          description: "Fast-growing kelp beds feeding abalone and coastal grazers.",
          mobile: false
        },
        {
          id: "cleaner",
          name: "Cleaner Wrasse",
          shortName: "Wrasse",
          trophic: "pollinator",
          isKeystone: false,
          col: 3,
          row: 0,
          initialHealth: 85,
          description: "Mutualist reef tenders that keep kelp and fish thriving.",
          mobile: true
        },
        {
          id: "urchin",
          name: "Purple Urchins",
          shortName: "Urchins",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 1,
          initialHealth: 82,
          description: "Kelp grazers kept in balance by Keystone Sea Otters.",
          mobile: true
        },
        {
          id: "abalone",
          name: "Red Abalone",
          shortName: "Abalone",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 3,
          initialHealth: 78,
          description: "Fragile mollusks vulnerable to invasive Green Crabs.",
          mobile: true
        },
        {
          id: "rockfish",
          name: "Kelp Rockfish",
          shortName: "Rockfish",
          trophic: "herbivore",
          isKeystone: false,
          col: 4,
          row: 2,
          initialHealth: 80,
          description: "Mid-trophic reef fish linking kelp beds to top predators.",
          mobile: true
        },
        {
          id: "otter",
          name: "Sea Otters",
          shortName: "Sea Otter",
          trophic: "keystone",
          isKeystone: true,
          col: 5,
          row: 1,
          initialHealth: 74,
          description: "Keystone predator! Regulates urchins and shields kelp forests from collapse.",
          mobile: true
        },
        {
          id: "seal",
          name: "Harbor Seals",
          shortName: "Harbor Seal",
          trophic: "herbivore",
          isKeystone: false,
          col: 6,
          row: 2,
          initialHealth: 80,
          description: "Apex coastal swimmers relying on rockfish and healthy kelp bays.",
          mobile: true
        },
        {
          id: "inv_crab",
          name: "Invasive Green Crab",
          shortName: "Green Crab",
          trophic: "invasive",
          isKeystone: false,
          col: 5,
          row: 3,
          initialHealth: 80,
          description: "Invasive hoarder! Drains Abalone and Bull Kelp until purged.",
          mobile: false
        }
      ],
      edges: [
        { from: "phyto", to: "kelp_n", type: "food", strength: 0.9 },
        { from: "phyto", to: "kelp_s", type: "food", strength: 0.9 },
        { from: "cleaner", to: "kelp_n", type: "mutualism", strength: 0.85 },
        { from: "cleaner", to: "rockfish", type: "mutualism", strength: 0.8 },
        { from: "kelp_n", to: "urchin", type: "food", strength: 0.95 },
        { from: "kelp_n", to: "rockfish", type: "food", strength: 0.85 },
        { from: "kelp_s", to: "abalone", type: "food", strength: 0.95 },
        { from: "kelp_s", to: "rockfish", type: "food", strength: 0.75 },
        { from: "urchin", to: "otter", type: "food", strength: 0.9 },
        { from: "abalone", to: "otter", type: "food", strength: 0.75 },
        { from: "otter", to: "kelp_n", type: "keystone_control", strength: 0.95 },
        { from: "rockfish", to: "seal", type: "food", strength: 0.95 },
        { from: "abalone", to: "seal", type: "food", strength: 0.65 },
        { from: "inv_crab", to: "abalone", type: "invasive_drain", strength: 0.95 },
        { from: "inv_crab", to: "kelp_s", type: "invasive_drain", strength: 0.8 }
      ],
      invasivePool: [
        {
          name: "Invasive Green Crab",
          shortName: "Green Crab",
          description: "Aggressive shoreline invader hoarding shellfish and shredding kelp roots."
        },
        {
          name: "Invasive Lionfish",
          shortName: "Lionfish",
          description: "Voracious reef invader starving native rockfish and cleaner wrasse."
        }
      ]
    },
    {
      id: "river_woodland",
      index: 1,
      name: "River Woodland",
      subtitle: "Anchor Gray Wolves & Beavers while managing wildfires and fragmented valleys.",
      cols: 7,
      rows: 5,
      durationSeconds: 78,
      collapseThreshold: 35,
      accentColor: "#4cc9f0",
      bgTint: "#0e1b29",
      wildfireInterval: 19,
      invasiveInterval: 16,
      startingRp: 55,
      rpRegenRate: 3.3,
      tileTerrains: [
        ["forest", "forest", "meadow", "forest", "forest", "meadow", "forest"],
        ["forest", "meadow", "river", "river", "meadow", "forest", "forest"],
        ["meadow", "river", "river", "meadow", "river", "river", "meadow"],
        ["forest", "meadow", "meadow", "forest", "meadow", "forest", "forest"],
        ["forest", "forest", "meadow", "meadow", "forest", "forest", "forest"]
      ],
      initialFragmented: [
        { col: 2, row: 1 },
        { col: 4, row: 3 }
      ],
      species: [
        {
          id: "bees",
          name: "Native Bumblebees",
          shortName: "Native Bees",
          trophic: "pollinator",
          isKeystone: false,
          col: 0,
          row: 3,
          initialHealth: 82,
          description: "Essential pollinators sustaining wildflowers and aspen blossoms.",
          mobile: true
        },
        {
          id: "aspen",
          name: "Aspen Grove",
          shortName: "Aspen",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 0,
          initialHealth: 80,
          description: "Young woodland trees sheltering songbirds and feeding elk.",
          mobile: false
        },
        {
          id: "willow",
          name: "River Willows",
          shortName: "Willows",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 2,
          initialHealth: 84,
          description: "Riparian trees stabilizing riverbanks for beavers and trout.",
          mobile: false
        },
        {
          id: "flowers",
          name: "Wildflowers",
          shortName: "Wildflowers",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 4,
          initialHealth: 80,
          description: "Meadow blooms providing nectar for bees and seeds for birds.",
          mobile: false
        },
        {
          id: "elk",
          name: "Valley Elk",
          shortName: "Valley Elk",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 0,
          initialHealth: 82,
          description: "Large herbivores that depend on aspen and willow valleys.",
          mobile: true
        },
        {
          id: "beaver",
          name: "River Beavers",
          shortName: "Beavers",
          trophic: "keystone",
          isKeystone: true,
          col: 3,
          row: 2,
          initialHealth: 76,
          description: "Keystone ecosystem engineer! Creates wetlands sustaining willows and trout.",
          mobile: true
        },
        {
          id: "birds",
          name: "Woodland Songbirds",
          shortName: "Songbirds",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 4,
          initialHealth: 80,
          description: "Seed-dispersing birds dependent on wildflowers and healthy canopies.",
          mobile: true
        },
        {
          id: "wolf",
          name: "Gray Wolves",
          shortName: "Gray Wolf",
          trophic: "keystone",
          isKeystone: true,
          col: 5,
          row: 1,
          initialHealth: 72,
          description: "Keystone apex predator! Keeps elk balanced so aspen groves regenerate.",
          mobile: true
        },
        {
          id: "hawk",
          name: "Red-Tail Hawk",
          shortName: "Red Hawk",
          trophic: "herbivore",
          isKeystone: false,
          col: 6,
          row: 2,
          initialHealth: 78,
          description: "Aerial hunter reliant on songbirds and river wetlands.",
          mobile: true
        },
        {
          id: "inv_boar",
          name: "Invasive Wild Boar",
          shortName: "Wild Boar",
          trophic: "invasive",
          isKeystone: false,
          col: 5,
          row: 3,
          initialHealth: 85,
          description: "Invasive rooter tearing up wildflowers and starving songbirds.",
          mobile: false
        }
      ],
      edges: [
        { from: "bees", to: "flowers", type: "mutualism", strength: 0.95 },
        { from: "bees", to: "aspen", type: "mutualism", strength: 0.8 },
        { from: "aspen", to: "elk", type: "food", strength: 0.95 },
        { from: "willow", to: "beaver", type: "food", strength: 0.95 },
        { from: "willow", to: "elk", type: "food", strength: 0.7 },
        { from: "beaver", to: "willow", type: "keystone_control", strength: 0.9 },
        { from: "beaver", to: "birds", type: "keystone_control", strength: 0.8 },
        { from: "flowers", to: "birds", type: "food", strength: 0.9 },
        { from: "flowers", to: "bees", type: "food", strength: 0.85 },
        { from: "elk", to: "wolf", type: "food", strength: 0.95 },
        { from: "beaver", to: "wolf", type: "food", strength: 0.6 },
        { from: "wolf", to: "aspen", type: "keystone_control", strength: 0.9 },
        { from: "birds", to: "hawk", type: "food", strength: 0.95 },
        { from: "beaver", to: "hawk", type: "food", strength: 0.65 },
        { from: "inv_boar", to: "birds", type: "invasive_drain", strength: 0.9 },
        { from: "inv_boar", to: "flowers", type: "invasive_drain", strength: 0.85 }
      ],
      invasivePool: [
        {
          name: "Invasive Wild Boar",
          shortName: "Wild Boar",
          description: "Destructive invader uprooting meadows and starving woodland herbivores."
        },
        {
          name: "Invasive Kudzu Vine",
          shortName: "Kudzu Vine",
          description: "Smothering vine choking sunlight from native aspen and willow groves."
        }
      ]
    },
    {
      id: "emerald_canopy",
      index: 2,
      name: "Emerald Canopy",
      subtitle: "Defend Keystone Fig Wasps & Jaguars against rapid wildfires and invasive swarms.",
      cols: 8,
      rows: 5,
      durationSeconds: 90,
      collapseThreshold: 35,
      accentColor: "#c77dff",
      bgTint: "#11162c",
      wildfireInterval: 15,
      invasiveInterval: 14,
      startingRp: 60,
      rpRegenRate: 3.6,
      tileTerrains: [
        ["canopy", "canopy", "understory", "canopy", "canopy", "understory", "canopy", "canopy"],
        ["canopy", "understory", "canopy", "canopy", "understory", "canopy", "canopy", "understory"],
        ["understory", "canopy", "canopy", "understory", "canopy", "canopy", "understory", "canopy"],
        ["canopy", "canopy", "understory", "canopy", "canopy", "understory", "canopy", "canopy"],
        ["understory", "canopy", "canopy", "understory", "canopy", "canopy", "canopy", "understory"]
      ],
      initialFragmented: [
        { col: 2, row: 2 },
        { col: 4, row: 1 },
        { col: 5, row: 3 }
      ],
      species: [
        {
          id: "wasp",
          name: "Fig Wasps",
          shortName: "Fig Wasp",
          trophic: "keystone",
          isKeystone: true,
          col: 0,
          row: 2,
          initialHealth: 76,
          description: "Tiny Keystone pollinator! Only Fig Wasps can pollinate Strangler Figs.",
          mobile: true
        },
        {
          id: "fig",
          name: "Strangler Figs",
          shortName: "Strangler Fig",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 1,
          initialHealth: 82,
          description: "Year-round fruiting trees feeding bats, monkeys, and toucans.",
          mobile: false
        },
        {
          id: "orchids",
          name: "Canopy Orchids",
          shortName: "Orchids",
          trophic: "producer",
          isKeystone: false,
          col: 1,
          row: 3,
          initialHealth: 80,
          description: "Luminous epiphytes nourishing pollinators and tree-dwelling grazers.",
          mobile: false
        },
        {
          id: "bats",
          name: "Fruit Bats",
          shortName: "Fruit Bats",
          trophic: "pollinator",
          isKeystone: false,
          col: 3,
          row: 0,
          initialHealth: 80,
          description: "Nocturnal seed dispersers that regenerate fragmented canopy.",
          mobile: true
        },
        {
          id: "monkeys",
          name: "Howler Monkeys",
          shortName: "Howlers",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 2,
          initialHealth: 78,
          description: "Canopy herbivores relying directly on Strangler Figs.",
          mobile: true
        },
        {
          id: "toucans",
          name: "Emerald Toucans",
          shortName: "Toucans",
          trophic: "herbivore",
          isKeystone: false,
          col: 3,
          row: 4,
          initialHealth: 80,
          description: "Fruit-eating birds dispersing large canopy seeds.",
          mobile: true
        },
        {
          id: "sloth",
          name: "Canopy Sloths",
          shortName: "Sloths",
          trophic: "herbivore",
          isKeystone: false,
          col: 5,
          row: 2,
          initialHealth: 78,
          description: "Slow canopy browsers reliant on continuous forest corridors.",
          mobile: true
        },
        {
          id: "jaguar",
          name: "Canopy Jaguar",
          shortName: "Jaguar",
          trophic: "keystone",
          isKeystone: true,
          col: 6,
          row: 1,
          initialHealth: 74,
          description: "Keystone apex cat keeping canopy herbivores and invasives in check.",
          mobile: true
        },
        {
          id: "eagle",
          name: "Harpy Eagle",
          shortName: "Harpy Eagle",
          trophic: "herbivore",
          isKeystone: false,
          col: 7,
          row: 2,
          initialHealth: 78,
          description: "Apex canopy raptor depending on monkeys and sloths.",
          mobile: true
        },
        {
          id: "inv_toad",
          name: "Invasive Cane Toad",
          shortName: "Cane Toad",
          trophic: "invasive",
          isKeystone: false,
          col: 6,
          row: 3,
          initialHealth: 88,
          description: "Toxic invader draining understory food sources and threatening predators.",
          mobile: false
        }
      ],
      edges: [
        { from: "wasp", to: "fig", type: "keystone_control", strength: 1 },
        { from: "fig", to: "wasp", type: "food", strength: 0.9 },
        { from: "bats", to: "orchids", type: "mutualism", strength: 0.85 },
        { from: "fig", to: "bats", type: "food", strength: 0.9 },
        { from: "fig", to: "monkeys", type: "food", strength: 0.95 },
        { from: "orchids", to: "toucans", type: "food", strength: 0.9 },
        { from: "fig", to: "toucans", type: "food", strength: 0.8 },
        { from: "monkeys", to: "sloth", type: "mutualism", strength: 0.65 },
        { from: "orchids", to: "sloth", type: "food", strength: 0.8 },
        { from: "monkeys", to: "jaguar", type: "food", strength: 0.9 },
        { from: "toucans", to: "jaguar", type: "food", strength: 0.75 },
        { from: "jaguar", to: "fig", type: "keystone_control", strength: 0.85 },
        { from: "sloth", to: "eagle", type: "food", strength: 0.9 },
        { from: "monkeys", to: "eagle", type: "food", strength: 0.85 },
        { from: "inv_toad", to: "toucans", type: "invasive_drain", strength: 0.95 },
        { from: "inv_toad", to: "sloth", type: "invasive_drain", strength: 0.85 }
      ],
      invasivePool: [
        {
          name: "Invasive Cane Toad",
          shortName: "Cane Toad",
          description: "Toxic invader hoarding insect and fruit resources across the understory."
        },
        {
          name: "Invasive Fire Ants",
          shortName: "Fire Ants",
          description: "Swarming invader raiding fig wasps, orchids, and canopy nests."
        }
      ]
    }
  ];
  function computeCascadeHighlight(rootId, edges) {
    const directUpstream = /* @__PURE__ */ new Set();
    const directDownstream = /* @__PURE__ */ new Set();
    const indirectDownstream = /* @__PURE__ */ new Set();
    const indirectUpstream = /* @__PURE__ */ new Set();
    const highlightedEdges = /* @__PURE__ */ new Set();
    for (const e of edges) {
      if (e.from === rootId) {
        directDownstream.add(e.to);
        highlightedEdges.add(`${e.from}->${e.to}`);
      }
      if (e.to === rootId) {
        directUpstream.add(e.from);
        highlightedEdges.add(`${e.from}->${e.to}`);
      }
    }
    const downQueue = Array.from(directDownstream);
    const visitedDown = /* @__PURE__ */ new Set([rootId, ...directDownstream]);
    while (downQueue.length > 0) {
      const cur = downQueue.shift();
      for (const e of edges) {
        if (e.from === cur && e.type !== "invasive_drain") {
          highlightedEdges.add(`${e.from}->${e.to}`);
          if (!visitedDown.has(e.to)) {
            visitedDown.add(e.to);
            indirectDownstream.add(e.to);
            downQueue.push(e.to);
          }
        }
      }
    }
    const upQueue = Array.from(directUpstream);
    const visitedUp = /* @__PURE__ */ new Set([rootId, ...directUpstream]);
    while (upQueue.length > 0) {
      const cur = upQueue.shift();
      for (const e of edges) {
        if (e.to === cur && e.type !== "invasive_drain") {
          highlightedEdges.add(`${e.from}->${e.to}`);
          if (!visitedUp.has(e.from)) {
            visitedUp.add(e.from);
            indirectUpstream.add(e.from);
            upQueue.push(e.from);
          }
        }
      }
    }
    return {
      rootId,
      directUpstream,
      directDownstream,
      indirectDownstream,
      indirectUpstream,
      highlightedEdges
    };
  }

  // src/renderer.ts
  var TROPHIC_COLORS = {
    producer: "#2ee6a6",
    pollinator: "#ffd166",
    herbivore: "#4cc9f0",
    keystone: "#c77dff",
    invasive: "#ff3b6b"
  };
  var TERRAIN_FILLS = {
    water: "rgba(14, 42, 68, 0.56)",
    reef: "rgba(18, 62, 74, 0.62)",
    forest: "rgba(18, 46, 48, 0.62)",
    meadow: "rgba(26, 56, 50, 0.56)",
    river: "rgba(16, 52, 82, 0.66)",
    canopy: "rgba(22, 42, 64, 0.64)",
    understory: "rgba(28, 34, 62, 0.58)"
  };
  var BiomeRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");
      this.ctx = ctx;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, rect.width || window.innerWidth);
      this.height = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    getMetrics(sim) {
      const cols = sim.level.cols;
      const rows = sim.level.rows;
      const topSafe = this.height < 480 ? 64 : 88;
      const bottomSafe = this.height < 480 ? 74 : 112;
      const sideSafe = this.width < 680 ? 18 : 42;
      const availW = Math.max(240, this.width - sideSafe * 2);
      const availH = Math.max(160, this.height - topSafe - bottomSafe);
      const cellSize = Math.min(availW / (cols + 0.35), availH / (rows + 0.15), 116);
      const cellW = cellSize * 1.04;
      const cellH = cellSize * 0.94;
      const totalW = cols * cellW;
      const totalH = rows * cellH;
      const originX = (this.width - totalW) * 0.5 + cellW * 0.5;
      const originY = topSafe + (availH - totalH) * 0.5 + cellH * 0.5;
      const nodeRadius = Math.max(15, Math.min(26, cellSize * 0.255));
      return { originX, originY, cellW, cellH, nodeRadius };
    }
    gridToScreen(sim, col, row, m) {
      const metrics = m ?? this.getMetrics(sim);
      const stagger = (row % 2 === 1 ? 0.18 : -0.18) * metrics.cellW;
      return {
        x: metrics.originX + col * metrics.cellW + stagger,
        y: metrics.originY + row * metrics.cellH
      };
    }
    hitTest(sim, clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const m = this.getMetrics(sim);
      let bestNode = null;
      let bestDist = m.nodeRadius * 1.65;
      for (const n of sim.nodes) {
        const pos = this.gridToScreen(sim, n.visualX, n.visualY, m);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          bestNode = n;
        }
      }
      let bestTile = null;
      let bestTileDist = Math.max(m.cellW, m.cellH) * 0.58;
      for (const row of sim.tiles) {
        for (const t of row) {
          const pos = this.gridToScreen(sim, t.col, t.row, m);
          const d = Math.hypot(x - pos.x, y - pos.y);
          if (d < bestTileDist) {
            bestTileDist = d;
            bestTile = t;
          }
        }
      }
      return { node: bestNode, tile: bestTile };
    }
    render(sim, dt, opts) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      bgGrad.addColorStop(0, sim.level.bgTint);
      bgGrad.addColorStop(0.6, "#091020");
      bgGrad.addColorStop(1, "#050810");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      this.drawBackdropGrid(ctx, sim.level.accentColor);
      const m = this.getMetrics(sim);
      for (const row of sim.tiles) {
        for (const tile of row) {
          const isHovered = opts.hoveredTile?.col === tile.col && opts.hoveredTile?.row === tile.row;
          this.drawTile(ctx, sim, tile, m, isHovered, opts.activeTool);
        }
      }
      for (const tr of sim.migrationTrails) {
        this.drawMigrationTrail(ctx, sim, tr, m);
      }
      this.drawEdges(ctx, sim, m, opts.cascade);
      const focusId = opts.hoveredNodeId ?? opts.selectedNodeId;
      for (const node of sim.nodes) {
        const isFocused = node.id === focusId;
        const isSelected = node.id === opts.selectedNodeId;
        this.drawNode(ctx, sim, node, m, {
          isFocused,
          isSelected,
          activeTool: opts.activeTool,
          cascade: opts.cascade
        });
      }
      this.drawParticles(ctx, sim, m);
      ctx.restore();
    }
    drawBackdropGrid(ctx, accent) {
      ctx.save();
      ctx.strokeStyle = "rgba(110, 165, 255, 0.045)";
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = this.time * 4 % step; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      for (let y = this.time * 2 % step; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(
        this.width * 0.25,
        this.height * 0.3,
        10,
        this.width * 0.25,
        this.height * 0.3,
        this.width * 0.45
      );
      glow.addColorStop(0, `${accent}14`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
    drawTile(ctx, sim, tile, m, isHovered, activeTool) {
      const { x, y } = this.gridToScreen(sim, tile.col, tile.row, m);
      const rx = m.cellW * 0.455;
      const ry = m.cellH * 0.455;
      ctx.save();
      this.traceHexPath(ctx, x, y, rx, ry);
      let fill = TERRAIN_FILLS[tile.terrain];
      let stroke = "rgba(110, 175, 255, 0.18)";
      let lineWidth = 1.25;
      if (tile.state === "fragmented") {
        fill = "rgba(42, 22, 26, 0.72)";
        stroke = "rgba(255, 159, 28, 0.62)";
        lineWidth = 1.8;
      } else if (tile.state === "wildfire_warn") {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 12);
        fill = `rgba(92, 36, 18, ${0.45 + pulse * 0.3})`;
        stroke = `rgba(255, 180, 50, ${0.65 + pulse * 0.35})`;
        lineWidth = 2.2;
      } else if (tile.state === "wildfire") {
        const flicker = 0.5 + 0.5 * Math.sin(this.time * 16 + tile.col * 2);
        fill = `rgba(145, 38, 16, ${0.6 + flicker * 0.24})`;
        stroke = "#ff6b2b";
        lineWidth = 2.4;
      }
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      if (tile.state === "fragmented") {
        ctx.strokeStyle = "rgba(255, 159, 28, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - rx * 0.45, y - ry * 0.2);
        ctx.lineTo(x - rx * 0.05, y + ry * 0.08);
        ctx.lineTo(x + rx * 0.4, y - ry * 0.25);
        ctx.moveTo(x - rx * 0.05, y + ry * 0.08);
        ctx.lineTo(x + rx * 0.12, y + ry * 0.45);
        ctx.stroke();
      }
      if (tile.state === "wildfire") {
        const fireGrad = ctx.createRadialGradient(x, y, 2, x, y, rx * 0.85);
        fireGrad.addColorStop(0, "rgba(255, 220, 90, 0.58)");
        fireGrad.addColorStop(0.55, "rgba(255, 92, 28, 0.38)");
        fireGrad.addColorStop(1, "transparent");
        ctx.fillStyle = fireGrad;
        ctx.fill();
      }
      if (activeTool === "bridge" && tile.state !== "healthy") {
        const p = 0.55 + 0.45 * Math.sin(this.time * 7);
        ctx.strokeStyle = `rgba(76, 201, 240, ${p})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        this.traceHexPath(ctx, x, y, rx * 0.86, ry * 0.86);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (isHovered) {
        ctx.strokeStyle = "rgba(220, 242, 255, 0.5)";
        ctx.lineWidth = 2;
        this.traceHexPath(ctx, x, y, rx * 0.96, ry * 0.96);
        ctx.stroke();
      }
      if (tile.highlightPulse > 0) {
        ctx.strokeStyle = `rgba(76, 201, 240, ${tile.highlightPulse})`;
        ctx.lineWidth = 3;
        this.traceHexPath(ctx, x, y, rx, ry);
        ctx.stroke();
      }
      ctx.restore();
    }
    traceHexPath(ctx, cx, cy, rx, ry) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI / 3 * i - Math.PI / 6;
        const px = cx + Math.cos(angle) * rx;
        const py = cy + Math.sin(angle) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    drawEdges(ctx, sim, m, cascade) {
      const nodeMap = /* @__PURE__ */ new Map();
      for (const n of sim.nodes) nodeMap.set(n.id, n);
      for (const edge of sim.edges) {
        const from = nodeMap.get(edge.from);
        const to = nodeMap.get(edge.to);
        if (!from || !to) continue;
        const p0 = this.gridToScreen(sim, from.visualX, from.visualY, m);
        const p1 = this.gridToScreen(sim, to.visualX, to.visualY, m);
        const edgeKey = `${edge.from}->${edge.to}`;
        const isHighlighted = cascade ? cascade.highlightedEdges.has(edgeKey) : false;
        const isDirect = cascade && (edge.from === cascade.rootId || edge.to === cascade.rootId);
        const dimmed = cascade !== null && !isHighlighted;
        const mx = (p0.x + p1.x) * 0.5;
        const my = (p0.y + p1.y) * 0.5;
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const dist = Math.hypot(dx, dy) || 1;
        const curveOffset = Math.min(26, dist * 0.12) * (edge.type === "keystone_control" ? -1.2 : 1);
        const cx = mx - dy / dist * curveOffset;
        const cy = my + dx / dist * curveOffset;
        let color = "#4cc9f0";
        if (edge.type === "invasive_drain") color = "#ff3b6b";
        else if (edge.type === "mutualism") color = "#ffd166";
        else if (edge.type === "keystone_control") color = "#c77dff";
        else if (from.trophic === "producer") color = "#2ee6a6";
        const broken = from.collapsed || to.collapsed;
        const alpha = dimmed ? 0.1 : broken ? 0.22 : isDirect ? 0.92 : isHighlighted ? 0.72 : 0.36;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(cx, cy, p1.x, p1.y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = isDirect ? 3 : isHighlighted ? 2.2 : 1.55;
        if (edge.type === "keystone_control" || isHighlighted && !isDirect) {
          ctx.setLineDash([6, 5]);
          ctx.lineDashOffset = -this.time * 24;
        } else if (edge.type === "invasive_drain") {
          ctx.setLineDash([4, 4]);
          ctx.lineDashOffset = -this.time * 34;
        }
        if (isDirect) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (!broken && !dimmed) {
          const speed = edge.type === "invasive_drain" ? 0.75 : 0.42;
          const t = (this.time * speed + (from.col * 0.19 + to.row * 0.27)) % 1;
          const invT = 1 - t;
          const px = invT * invT * p0.x + 2 * invT * t * cx + t * t * p1.x;
          const py = invT * invT * p0.y + 2 * invT * t * cy + t * t * p1.y;
          ctx.beginPath();
          ctx.arc(px, py, isDirect ? 3.8 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = isDirect ? 1 : 0.78;
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawNode(ctx, sim, node, m, opts) {
      const { x, y } = this.gridToScreen(sim, node.visualX, node.visualY, m);
      const baseR = node.isKeystone ? m.nodeRadius * 1.12 : m.nodeRadius;
      const pulse = Math.sin(node.pulsePhase) * (node.health < 40 && !node.collapsed ? 2.2 : 1.1);
      const r = baseR + (opts.isFocused ? 3 : 0) + pulse * 0.5;
      const color = TROPHIC_COLORS[node.trophic];
      const isInCascade = opts.cascade && (opts.cascade.rootId === node.id || opts.cascade.directUpstream.has(node.id) || opts.cascade.directDownstream.has(node.id) || opts.cascade.indirectDownstream.has(node.id) || opts.cascade.indirectUpstream.has(node.id));
      const dimmed = opts.cascade !== null && !isInCascade;
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.35 : 1;
      if (node.isKeystone && !node.collapsed) {
        const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9);
        halo.addColorStop(0, "rgba(255, 209, 102, 0.32)");
        halo.addColorStop(0.6, "rgba(199, 125, 255, 0.16)");
        halo.addColorStop(1, "transparent");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      const validRewild = opts.activeTool === "rewild" && node.trophic !== "invasive";
      const validPurge = opts.activeTool === "purge" && node.trophic === "invasive";
      if (validRewild || validPurge) {
        const ringAlpha = 0.45 + 0.45 * Math.sin(this.time * 7);
        ctx.strokeStyle = validPurge ? `rgba(255, 59, 107, ${ringAlpha})` : `rgba(46, 230, 166, ${ringAlpha})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (opts.isSelected || opts.isFocused) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (opts.cascade && opts.cascade.indirectDownstream.has(node.id)) {
        ctx.strokeStyle = "rgba(255, 159, 28, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (!node.collapsed && node.trophic !== "invasive" && node.foodSupply < 38) {
        const warnAlpha = 0.35 + 0.55 * Math.abs(Math.sin(this.time * 8));
        ctx.strokeStyle = `rgba(255, 59, 107, ${warnAlpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, r + 7 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (node.shieldTimer > 0) {
        ctx.strokeStyle = "rgba(46, 230, 166, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      this.traceTrophicShape(ctx, node.trophic, x, y, r);
      if (node.collapsed) {
        ctx.fillStyle = "rgba(15, 22, 38, 0.85)";
        ctx.fill();
        ctx.strokeStyle = "rgba(155, 176, 209, 0.45)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.shadowColor = color;
        ctx.shadowBlur = node.isKeystone ? 18 : 12;
        ctx.fillStyle = "#0d172c";
        ctx.fill();
        ctx.save();
        ctx.clip();
        const fillH = r * 2 * (node.health / 100);
        const grad = ctx.createLinearGradient(x, y + r, x, y - r);
        grad.addColorStop(0, `${color}cc`);
        grad.addColorStop(1, `${color}55`);
        ctx.fillStyle = grad;
        ctx.fillRect(x - r - 2, y + r - fillH, r * 2 + 4, fillH + 2);
        ctx.restore();
        ctx.strokeStyle = node.isKeystone ? "#ffd166" : color;
        ctx.lineWidth = node.isKeystone ? 2.6 : 2.1;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      if (node.isKeystone) {
        ctx.fillStyle = node.collapsed ? "rgba(255,209,102,0.35)" : "#fff3c4";
        ctx.font = `700 ${Math.round(r * 0.78)}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2605", x, y + 1);
      } else if (node.trophic === "invasive") {
        ctx.fillStyle = "#ffd1dc";
        ctx.font = `700 ${Math.round(r * 0.72)}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", x, y - 1);
      }
      if (!node.collapsed) {
        const arcR = r + 3.5;
        const startA = -Math.PI * 0.5;
        const endA = startA + Math.PI * 2 * (node.health / 100);
        ctx.beginPath();
        ctx.arc(x, y, arcR, startA, endA);
        ctx.strokeStyle = node.trophic === "invasive" ? "#ff3b6b" : node.health < 35 ? "#ff3b6b" : node.health < 60 ? "#ffd166" : "#2ee6a6";
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      const labelY = y + r + 15;
      ctx.font = `700 ${this.width < 760 ? 10 : 11}px "Chakra Petch", sans-serif`;
      const labelText = node.collapsed ? `${node.shortName} (0%)` : node.shortName;
      const textW = ctx.measureText(labelText).width;
      const padX = 6;
      const pillW = textW + padX * 2;
      const pillH = 16;
      ctx.fillStyle = "rgba(7, 12, 24, 0.84)";
      ctx.beginPath();
      ctx.roundRect(x - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 5);
      ctx.fill();
      ctx.strokeStyle = node.isKeystone ? "rgba(255, 209, 102, 0.55)" : "rgba(120, 175, 255, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = node.collapsed ? "#ff8aa8" : node.trophic === "invasive" ? "#ff9eb5" : "#edf4ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, x, labelY + 0.5);
      ctx.restore();
    }
    traceTrophicShape(ctx, trophic, x, y, r) {
      switch (trophic) {
        case "producer":
          for (let i = 0; i < 6; i++) {
            const a = Math.PI / 3 * i - Math.PI / 2;
            const px = x + Math.cos(a) * r;
            const py = y + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          break;
        case "pollinator":
          ctx.moveTo(x, y - r * 1.12);
          ctx.lineTo(x + r * 1.02, y);
          ctx.lineTo(x, y + r * 1.12);
          ctx.lineTo(x - r * 1.02, y);
          ctx.closePath();
          break;
        case "herbivore":
          ctx.arc(x, y, r * 0.96, 0, Math.PI * 2);
          break;
        case "keystone":
          for (let i = 0; i < 5; i++) {
            const a = Math.PI * 2 * i / 5 - Math.PI / 2;
            const px = x + Math.cos(a) * r * 1.08;
            const py = y + Math.sin(a) * r * 1.08;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          break;
        case "invasive":
          ctx.moveTo(x - r * 1.05, y - r * 0.78);
          ctx.lineTo(x + r * 1.05, y - r * 0.78);
          ctx.lineTo(x, y + r * 1.15);
          ctx.closePath();
          break;
      }
    }
    drawMigrationTrail(ctx, sim, tr, m) {
      const p0 = this.gridToScreen(sim, tr.fromCol, tr.fromRow, m);
      const p1 = this.gridToScreen(sim, tr.toCol, tr.toRow, m);
      const alpha = Math.max(0, 1 - tr.progress);
      ctx.save();
      ctx.strokeStyle = tr.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawParticles(ctx, sim, m) {
      for (const p of sim.particles) {
        const pos = this.gridToScreen(sim, p.x, p.y, m);
        const t = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = t;
        if (p.kind === "ring") {
          const radius = m.nodeRadius * (1 + (1 - t) * 1.6);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5 * t;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "text" && p.text) {
          ctx.font = `700 ${p.size}px "Chakra Petch", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#040914";
          ctx.fillText(p.text, pos.x + 1, pos.y + 1);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, pos.x, pos.y);
        } else {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, p.size * t, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/simulation.ts
  var ACTION_COSTS = {
    rewild: 20,
    revive: 30,
    purge: 25,
    bridge: 15,
    douse: 20
  };
  function createSimState(levelIndex, screen = "playing") {
    const safeIdx = Math.max(0, Math.min(BIOME_LEVELS.length - 1, levelIndex));
    const level = BIOME_LEVELS[safeIdx];
    const tiles = [];
    for (let r = 0; r < level.rows; r++) {
      const rowTiles = [];
      for (let c = 0; c < level.cols; c++) {
        const terrain = level.tileTerrains[r]?.[c] ?? "meadow";
        rowTiles.push({
          col: c,
          row: r,
          terrain,
          state: "healthy",
          stateTimer: 0,
          highlightPulse: 0
        });
      }
      tiles.push(rowTiles);
    }
    for (const frag of level.initialFragmented) {
      if (tiles[frag.row]?.[frag.col]) {
        tiles[frag.row][frag.col].state = "fragmented";
      }
    }
    const nodes = level.species.map((tpl, idx) => ({
      ...tpl,
      health: tpl.initialHealth,
      foodSupply: 85,
      starveTimer: 0,
      shieldTimer: 0,
      pulsePhase: idx * 0.9,
      collapsed: false,
      migrating: false,
      visualX: tpl.col,
      visualY: tpl.row
    }));
    const edges = level.edges.map((e) => ({ ...e }));
    const sim = {
      levelIndex: safeIdx,
      level,
      tiles,
      nodes,
      edges,
      rp: level.startingRp,
      maxRp: 100,
      elapsed: 0,
      biodiversity: 82,
      score: 0,
      invasivesCleared: 0,
      tilesBridged: 0,
      rewildsUsed: 0,
      migrationsCount: 0,
      wildfireTimer: level.wildfireInterval > 0 ? level.wildfireInterval * 0.65 : 9999,
      invasiveTimer: level.invasiveInterval * 0.8,
      invasiveCounter: 1,
      cascadeWarningCooldown: 0,
      particles: [],
      migrationTrails: [],
      banner: null,
      collapseReason: "",
      screen
    };
    sim.biodiversity = computeBiodiversity(sim);
    return sim;
  }
  function computeBiodiversity(sim) {
    let weightedSum = 0;
    let totalWeight = 0;
    for (const n of sim.nodes) {
      if (n.trophic === "invasive") continue;
      const w = n.isKeystone ? 1.65 : 1;
      weightedSum += Math.max(0, n.health) * w;
      totalWeight += 100 * w;
    }
    if (totalWeight <= 0) return 0;
    return Math.round(weightedSum / totalWeight * 100);
  }
  function setBanner(sim, text, tone, duration = 4) {
    sim.banner = { text, tone, timer: duration };
  }
  function getTile(sim, col, row) {
    return sim.tiles[row]?.[col] ?? null;
  }
  function isTileOccupied(sim, col, row) {
    return sim.nodes.some((n) => n.col === col && n.row === row && !n.collapsed);
  }
  function spawnBurst(sim, gridCol, gridRow, color, count = 14, label) {
    sim.particles.push({
      x: gridCol,
      y: gridRow,
      vx: 0,
      vy: 0,
      life: 0.55,
      maxLife: 0.55,
      size: 1,
      color,
      kind: "ring"
    });
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
      const speed = 0.7 + Math.random() * 1.4;
      sim.particles.push({
        x: gridCol,
        y: gridRow,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2.5 + Math.random() * 3,
        color,
        kind: "spark"
      });
    }
    if (label) {
      sim.particles.push({
        x: gridCol,
        y: gridRow - 0.25,
        vx: 0,
        vy: -0.55,
        life: 1.15,
        maxLife: 1.15,
        size: 14,
        color,
        kind: "text",
        text: label
      });
    }
  }
  function stepSimulation(sim, rawDt, cb = {}) {
    const dt = Math.min(0.1, Math.max(0, rawDt));
    if (dt <= 0) return;
    for (const n of sim.nodes) {
      n.pulsePhase += dt * (n.health < 40 && !n.collapsed ? 5.5 : 2.4);
      n.visualX += (n.col - n.visualX) * Math.min(1, dt * 7);
      n.visualY += (n.row - n.visualY) * Math.min(1, dt * 7);
      if (Math.hypot(n.col - n.visualX, n.row - n.visualY) < 0.04) {
        n.migrating = false;
      }
    }
    for (let i = sim.particles.length - 1; i >= 0; i--) {
      const p = sim.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "spark") {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      if (p.life <= 0) sim.particles.splice(i, 1);
    }
    for (let i = sim.migrationTrails.length - 1; i >= 0; i--) {
      const tr = sim.migrationTrails[i];
      tr.progress += dt * 0.95;
      if (tr.progress >= 1) sim.migrationTrails.splice(i, 1);
    }
    if (sim.banner) {
      sim.banner.timer -= dt;
      if (sim.banner.timer <= 0) sim.banner = null;
    }
    if (sim.screen !== "playing") return;
    sim.elapsed += dt;
    sim.rp = Math.min(sim.maxRp, sim.rp + sim.level.rpRegenRate * dt);
    if (sim.cascadeWarningCooldown > 0) sim.cascadeWarningCooldown -= dt;
    for (const row of sim.tiles) {
      for (const tile of row) {
        if (tile.highlightPulse > 0) tile.highlightPulse = Math.max(0, tile.highlightPulse - dt * 2);
        if (tile.state === "wildfire_warn") {
          tile.stateTimer -= dt;
          if (tile.stateTimer <= 0) {
            tile.state = "wildfire";
            tile.stateTimer = 10.5;
            cb.onSfx?.("wildfire");
            setBanner(sim, "Wildfire ignited! Species fleeing the burn zone!", "danger", 4);
          }
        } else if (tile.state === "wildfire") {
          tile.stateTimer -= dt;
          if (Math.random() < dt * 4) {
            sim.particles.push({
              x: tile.col + (Math.random() - 0.5) * 0.55,
              y: tile.row + (Math.random() - 0.5) * 0.45,
              vx: (Math.random() - 0.5) * 0.35,
              vy: -0.6 - Math.random() * 0.5,
              life: 0.65,
              maxLife: 0.65,
              size: 3 + Math.random() * 2.5,
              color: Math.random() > 0.4 ? "#ff7b29" : "#ffd166",
              kind: "ember"
            });
          }
          if (tile.stateTimer <= 0) {
            tile.state = "fragmented";
            tile.stateTimer = 0;
            setBanner(sim, "Wildfire burned out, leaving fragmented habitat.", "warn", 3.2);
          }
        }
      }
    }
    if (sim.level.wildfireInterval > 0) {
      sim.wildfireTimer -= dt;
      if (sim.wildfireTimer <= 0) {
        sim.wildfireTimer = sim.level.wildfireInterval;
        triggerWildfire(sim, cb);
      }
    }
    sim.invasiveTimer -= dt;
    if (sim.invasiveTimer <= 0) {
      sim.invasiveTimer = sim.level.invasiveInterval;
      spawnInvasive(sim, cb);
    }
    const nodeMap = /* @__PURE__ */ new Map();
    for (const n of sim.nodes) nodeMap.set(n.id, n);
    let activeKeystones = 0;
    let totalKeystones = 0;
    for (const n of sim.nodes) {
      if (n.isKeystone) {
        totalKeystones++;
        if (!n.collapsed && n.health >= 25) activeKeystones++;
      }
    }
    const keystoneRatio = totalKeystones > 0 ? activeKeystones / totalKeystones : 1;
    let newlyStarving = false;
    let newlyCollapsedName = null;
    for (const n of sim.nodes) {
      if (n.shieldTimer > 0) n.shieldTimer = Math.max(0, n.shieldTimer - dt);
      if (n.trophic === "invasive") {
        if (!n.collapsed) {
          n.health = Math.min(100, n.health + 1.6 * dt);
          n.foodSupply = 100;
        }
        continue;
      }
      if (n.collapsed) {
        n.foodSupply = 0;
        continue;
      }
      const tile = getTile(sim, n.col, n.row);
      const onWildfire = tile?.state === "wildfire";
      const onFragmented = tile?.state === "fragmented";
      const incomingFood = [];
      let mutualismBoost = 0;
      let keystonePenalty = 0;
      let invasiveDrain = 0;
      for (const e of sim.edges) {
        if (e.to !== n.id) continue;
        const src = nodeMap.get(e.from);
        if (!src) continue;
        if (e.type === "food") {
          incomingFood.push(e);
        } else if (e.type === "mutualism") {
          if (!src.collapsed) {
            mutualismBoost += src.health / 100 * e.strength * 2.2;
          }
        } else if (e.type === "keystone_control") {
          if (src.collapsed || src.health < 35) {
            keystonePenalty += (1 - src.health / 35) * e.strength * 5.8;
          } else {
            mutualismBoost += src.health / 100 * e.strength * 1.4;
          }
        } else if (e.type === "invasive_drain") {
          if (!src.collapsed) {
            invasiveDrain += (0.55 + src.health / 100 * 0.45) * e.strength * 6.4;
          }
        }
      }
      let foodSupply = 88;
      if (incomingFood.length > 0) {
        let sum = 0;
        let weight = 0;
        for (const e of incomingFood) {
          const src = nodeMap.get(e.from);
          if (!src) continue;
          const srcTile = getTile(sim, src.col, src.row);
          const corridorFactor = (srcTile?.state === "fragmented" || onFragmented ? 0.72 : 1) * (srcTile?.state === "wildfire" || onWildfire ? 0.55 : 1);
          const contrib = src.collapsed ? 0 : src.health * corridorFactor;
          sum += contrib * e.strength;
          weight += e.strength;
        }
        foodSupply = weight > 0 ? Math.min(100, sum / weight * 1.08) : 85;
      } else if (n.trophic === "producer") {
        foodSupply = onWildfire ? 18 : onFragmented ? 55 : 92;
      }
      foodSupply = Math.max(0, Math.min(100, foodSupply - invasiveDrain * 5.2));
      n.foodSupply = foodSupply;
      let delta = 0;
      const ambientPressure = 0.55 + sim.levelIndex * 0.28 + (1 - keystoneRatio) * 2.4;
      delta -= ambientPressure;
      if (foodSupply < 38) {
        const deficit = (38 - foodSupply) / 38;
        delta -= 3.8 + deficit * 7.8;
        n.starveTimer += dt;
        if (n.starveTimer > 1.2 && n.health < 55) {
          newlyStarving = true;
        }
      } else if (foodSupply >= 64) {
        delta += (foodSupply - 60) / 40 * 2.3;
        n.starveTimer = Math.max(0, n.starveTimer - dt * 1.5);
      } else {
        n.starveTimer = Math.max(0, n.starveTimer - dt * 0.5);
      }
      delta += mutualismBoost;
      delta -= keystonePenalty;
      delta -= invasiveDrain;
      if (onFragmented) delta -= 1.8;
      if (onWildfire) {
        delta -= 8.5;
        n.starveTimer += dt * 2.2;
      }
      if (n.shieldTimer > 0 && delta < 0) {
        delta *= 0.2;
      }
      n.health = Math.max(0, Math.min(100, n.health + delta * dt));
      if (n.mobile && !n.collapsed && (onWildfire || n.starveTimer > 4.2 && n.health < 52)) {
        const migrated = attemptMigration(sim, n, cb);
        if (migrated) {
          n.starveTimer = 0;
        }
      }
      if (n.health <= 0 && !n.collapsed) {
        n.collapsed = true;
        n.health = 0;
        newlyCollapsedName = n.name;
        spawnBurst(sim, n.col, n.row, "#ff3b6b", 20, `${n.shortName} Collapsed!`);
      }
    }
    if (newlyCollapsedName) {
      cb.onSfx?.("collapse");
      setBanner(sim, `TROPHIC CASCADE: ${newlyCollapsedName} collapsed!`, "danger", 4.5);
    } else if (newlyStarving && sim.cascadeWarningCooldown <= 0) {
      sim.cascadeWarningCooldown = 6.5;
      cb.onSfx?.("cascade");
      setBanner(sim, "Cascade Warning: Low food supply starving dependent species!", "warn", 3.5);
    }
    sim.biodiversity = computeBiodiversity(sim);
    sim.score = Math.round(
      sim.elapsed * 8 + sim.biodiversity * 6 + sim.invasivesCleared * 120 + sim.tilesBridged * 75
    );
    if (sim.biodiversity < sim.level.collapseThreshold) {
      sim.screen = "gameover";
      const collapsedNames = sim.nodes.filter((n) => n.trophic !== "invasive" && n.collapsed).map((n) => n.name);
      sim.collapseReason = collapsedNames.length > 0 ? `Trophic cascade triggered after ${collapsedNames.slice(0, 2).join(" & ")} collapsed, plunging biodiversity below ${sim.level.collapseThreshold}%.` : `Biodiversity fell below the ${sim.level.collapseThreshold}% critical threshold.`;
      cb.onSfx?.("defeat");
      return;
    }
    if (sim.elapsed >= sim.level.durationSeconds) {
      sim.screen = "victory";
      sim.score += sim.biodiversity * 10;
      cb.onSfx?.("victory");
    }
  }
  function triggerWildfire(sim, cb) {
    const candidates = [];
    for (const row of sim.tiles) {
      for (const t of row) {
        if (t.state === "healthy") {
          candidates.push(t);
        }
      }
    }
    if (candidates.length === 0) return;
    const occupiedCandidates = candidates.filter(
      (t) => sim.nodes.some((n) => !n.collapsed && Math.abs(n.col - t.col) <= 1 && Math.abs(n.row - t.row) <= 1)
    );
    const pool = occupiedCandidates.length > 0 ? occupiedCandidates : candidates;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    pick.state = "wildfire_warn";
    pick.stateTimer = 2.8;
    if (sim.levelIndex >= 2) {
      const adj = getTile(sim, pick.col + 1, pick.row) ?? getTile(sim, pick.col, pick.row + 1);
      if (adj && adj.state === "healthy") {
        adj.state = "wildfire_warn";
        adj.stateTimer = 3.2;
      }
    }
    cb.onSfx?.("wildfire");
    setBanner(sim, "Wildfire Watch: Heat patch forming! Douse with Bridge tool.", "warn", 3.8);
  }
  function spawnInvasive(sim, cb) {
    const activeInvasives = sim.nodes.filter((n) => n.trophic === "invasive" && !n.collapsed).length;
    if (activeInvasives >= 2 + sim.levelIndex) return;
    const openTiles = [];
    for (const row of sim.tiles) {
      for (const t of row) {
        if (t.state === "healthy" && !isTileOccupied(sim, t.col, t.row)) {
          openTiles.push(t);
        }
      }
    }
    if (openTiles.length === 0) return;
    const nativeTargets = sim.nodes.filter(
      (n) => !n.collapsed && (n.trophic === "producer" || n.trophic === "herbivore" || n.trophic === "pollinator")
    );
    if (nativeTargets.length === 0) return;
    const target = nativeTargets[Math.floor(Math.random() * nativeTargets.length)];
    openTiles.sort(
      (a, b) => Math.hypot(a.col - target.col, a.row - target.row) - Math.hypot(b.col - target.col, b.row - target.row)
    );
    const spawnTile = openTiles[0];
    const pool = sim.level.invasivePool;
    const tpl = pool[sim.invasiveCounter % pool.length];
    const id = `inv_${++sim.invasiveCounter}`;
    const invNode = {
      id,
      name: tpl.name,
      shortName: tpl.shortName,
      trophic: "invasive",
      isKeystone: false,
      col: spawnTile.col,
      row: spawnTile.row,
      initialHealth: 78,
      health: 78,
      foodSupply: 100,
      starveTimer: 0,
      shieldTimer: 0,
      pulsePhase: 0,
      collapsed: false,
      migrating: false,
      visualX: spawnTile.col,
      visualY: spawnTile.row,
      description: tpl.description,
      mobile: false
    };
    sim.nodes.push(invNode);
    const nearest = [...nativeTargets].sort(
      (a, b) => Math.hypot(a.col - spawnTile.col, a.row - spawnTile.row) - Math.hypot(b.col - spawnTile.col, b.row - spawnTile.row)
    ).slice(0, 2);
    for (const victim of nearest) {
      sim.edges.push({
        from: id,
        to: victim.id,
        type: "invasive_drain",
        strength: 0.85
      });
    }
    spawnBurst(sim, spawnTile.col, spawnTile.row, "#ff3b6b", 14, `${tpl.shortName}!`);
    cb.onSfx?.("cascade");
    setBanner(sim, `Invasive Alert: ${tpl.name} is hoarding native food!`, "danger", 4);
  }
  function attemptMigration(sim, node, cb) {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1]
    ];
    let bestTile = null;
    let bestScore = -999;
    for (const [dc, dr] of dirs) {
      const t = getTile(sim, node.col + dc, node.row + dr);
      if (!t || t.state !== "healthy") continue;
      if (isTileOccupied(sim, t.col, t.row)) continue;
      let score = 10 - Math.hypot(dc, dr);
      for (const other of sim.nodes) {
        if (other.trophic === "invasive" && !other.collapsed) {
          const d = Math.hypot(other.col - t.col, other.row - t.row);
          if (d < 2) score -= 5;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestTile = t;
      }
    }
    if (!bestTile) return false;
    const oldCol = node.col;
    const oldRow = node.row;
    node.col = bestTile.col;
    node.row = bestTile.row;
    node.migrating = true;
    sim.migrationsCount++;
    sim.migrationTrails.push({
      fromCol: oldCol,
      fromRow: oldRow,
      toCol: bestTile.col,
      toRow: bestTile.row,
      color: node.isKeystone ? "#c77dff" : "#4cc9f0",
      progress: 0,
      speciesName: node.shortName
    });
    cb.onSfx?.("migration");
    setBanner(sim, `Migration Wave: ${node.name} relocated to healthier habitat!`, "warn", 3.4);
    return true;
  }
  function applyRewild(sim, nodeId, cb = {}) {
    const node = sim.nodes.find((n) => n.id === nodeId);
    if (!node || node.trophic === "invasive") return false;
    const cost = node.collapsed ? ACTION_COSTS.revive : ACTION_COSTS.rewild;
    if (sim.rp < cost) {
      cb.onSfx?.("error");
      setBanner(sim, `Need ${cost} RP to ${node.collapsed ? "revive" : "rewild"} ${node.shortName}.`, "warn", 2.2);
      return false;
    }
    sim.rp -= cost;
    sim.rewildsUsed++;
    if (node.collapsed) {
      node.collapsed = false;
      node.health = 58;
      node.shieldTimer = 5;
      spawnBurst(sim, node.col, node.row, "#2ee6a6", 20, `Revived!`);
      setBanner(sim, `Rewilded ${node.name} back into the food web!`, "good", 3);
    } else {
      const boost = node.isKeystone ? 46 : 38;
      node.health = Math.min(100, node.health + boost);
      node.shieldTimer = 4.5;
      node.starveTimer = 0;
      spawnBurst(sim, node.col, node.row, node.isKeystone ? "#ffd166" : "#2ee6a6", 16, `+${boost}%`);
    }
    sim.biodiversity = computeBiodiversity(sim);
    cb.onSfx?.("rewild");
    return true;
  }
  function applyPurgeInvasive(sim, nodeId, cb = {}) {
    const idx = sim.nodes.findIndex((n) => n.id === nodeId);
    if (idx < 0) return false;
    const node = sim.nodes[idx];
    if (node.trophic !== "invasive") return false;
    if (sim.rp < ACTION_COSTS.purge) {
      cb.onSfx?.("error");
      setBanner(sim, `Need ${ACTION_COSTS.purge} RP to purge ${node.shortName}.`, "warn", 2.2);
      return false;
    }
    sim.rp -= ACTION_COSTS.purge;
    sim.invasivesCleared++;
    spawnBurst(sim, node.col, node.row, "#ff3b6b", 22, `Purged!`);
    sim.nodes.splice(idx, 1);
    sim.edges = sim.edges.filter((e) => e.from !== nodeId && e.to !== nodeId);
    sim.rp = Math.min(sim.maxRp, sim.rp + 6);
    setBanner(sim, `Cleared ${node.name}! Native food sources stabilized.`, "good", 3);
    cb.onSfx?.("purge");
    return true;
  }
  function applyBridgeTile(sim, col, row, cb = {}) {
    const tile = getTile(sim, col, row);
    if (!tile || tile.state === "healthy") return false;
    const isFire = tile.state === "wildfire" || tile.state === "wildfire_warn";
    const cost = isFire ? ACTION_COSTS.douse : ACTION_COSTS.bridge;
    if (sim.rp < cost) {
      cb.onSfx?.("error");
      setBanner(sim, `Need ${cost} RP to ${isFire ? "douse wildfire" : "bridge corridor"}.`, "warn", 2.2);
      return false;
    }
    sim.rp -= cost;
    sim.tilesBridged++;
    tile.state = "healthy";
    tile.stateTimer = 0;
    tile.highlightPulse = 1;
    spawnBurst(sim, col, row, "#4cc9f0", 18, isFire ? "Doused!" : "Bridged!");
    for (const n of sim.nodes) {
      if (n.trophic !== "invasive" && !n.collapsed) {
        if (Math.hypot(n.col - col, n.row - row) <= 1.5) {
          n.health = Math.min(100, n.health + 8);
        }
      }
    }
    setBanner(sim, isFire ? "Wildfire doused and habitat restored!" : "Habitat corridor bridged!", "good", 2.8);
    cb.onSfx?.("bridge");
    return true;
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 2,
    // All 3 biomes selectable right away, progress tracks best scores & completions
    bestScores: {},
    completedLevels: []
  };
  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }
  var KeystoneCascadeApp = class {
    canvas;
    renderer;
    audio;
    sim;
    saveData = structuredClone(DEFAULT_SAVE);
    selectedLevelIndex = 0;
    speed = 1;
    // 0 = paused, 1 = 1x, 2 = 2x
    activeTool = "inspect";
    hoveredNodeId = null;
    selectedNodeId = null;
    hoveredTile = null;
    selectedTile = null;
    lastScreen = "title";
    lastTimestamp = 0;
    rafId = 0;
    // Gamepad cursor state
    gpCooldown = 0;
    // Cached DOM references
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    endOverlay = document.getElementById("end-overlay");
    legendPanel = document.getElementById("legend-panel");
    hudLevelTag = document.getElementById("hud-level-tag");
    hudBiomeName = document.getElementById("hud-biome-name");
    hudBioVal = document.getElementById("hud-bio-val");
    hudBioFill = document.getElementById("hud-bio-fill");
    hudTimeVal = document.getElementById("hud-time-val");
    hudStabFill = document.getElementById("hud-stab-fill");
    eventBanner = document.getElementById("event-banner");
    hudRpVal = document.getElementById("hud-rp-val");
    hudRpFill = document.getElementById("hud-rp-fill");
    inspName = document.getElementById("insp-name");
    inspBadge = document.getElementById("insp-badge");
    inspDesc = document.getElementById("insp-desc");
    inspMetrics = document.getElementById("insp-metrics");
    inspHp = document.getElementById("insp-hp");
    inspFood = document.getElementById("insp-food");
    inspDeps = document.getElementById("insp-deps");
    inspActionBtn = document.getElementById("insp-action-btn");
    btnMute = document.getElementById("btn-mute");
    btnLegend = document.getElementById("btn-legend");
    btnCloseLegend = document.getElementById("btn-close-legend");
    btnStartGame = document.getElementById("btn-start-game");
    btnEndPrimary = document.getElementById("btn-end-primary");
    btnEndMenu = document.getElementById("btn-end-menu");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    endBio = document.getElementById("end-bio");
    endKeystones = document.getElementById("end-keystones");
    endScore = document.getElementById("end-score");
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new BiomeRenderer(this.canvas);
      this.audio = new GameAudio();
      this.sim = createSimState(0, "title");
      this.bindEvents();
      this.registerWindowHandle();
    }
    async boot() {
      this.renderer.resize();
      try {
        await document.fonts.ready;
      } catch {
      }
      await this.audio.init();
      this.updateMuteButton();
      try {
        const loaded = await loadState("keystone_cascade_save", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            bestScores: loaded.bestScores && typeof loaded.bestScores === "object" ? { ...loaded.bestScores } : {},
            completedLevels: Array.isArray(loaded.completedLevels) ? [...loaded.completedLevels] : []
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      registerAutoSave(() => ({ keystone_cascade_save: this.saveData }), {
        intervalMs: 15e3
      });
      this.syncHud();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      const biomeButtons = document.querySelectorAll(".biome-choice");
      biomeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("select");
          const lvl = Number(btn.dataset.level ?? 0);
          this.selectedLevelIndex = Math.max(0, Math.min(BIOME_LEVELS.length - 1, lvl));
          biomeButtons.forEach((b) => b.classList.toggle("selected", b === btn));
          this.sim = createSimState(this.selectedLevelIndex, "title");
        });
      });
      this.btnStartGame.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("rewild");
        this.startLevel(this.selectedLevelIndex);
      });
      const speedBtns = [
        ["btn-speed-0", 0],
        ["btn-speed-1", 1],
        ["btn-speed-2", 2]
      ];
      for (const [id, spd] of speedBtns) {
        document.getElementById(id)?.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.setSpeed(spd);
          this.audio.play("select");
        });
      }
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnLegend.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.legendPanel.classList.toggle("open");
        this.btnLegend.classList.toggle("active", this.legendPanel.classList.contains("open"));
        this.audio.play("select");
      });
      this.btnCloseLegend.addEventListener("click", () => {
        this.legendPanel.classList.remove("open");
        this.btnLegend.classList.remove("active");
      });
      const toolBtns = document.querySelectorAll(".tool-btn");
      toolBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const mode = btn.dataset.tool ?? "inspect";
          this.setTool(mode);
          this.audio.play("select");
        });
      });
      this.inspActionBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing") return;
        if (this.selectedNodeId) {
          const node = this.sim.nodes.find((n) => n.id === this.selectedNodeId);
          if (node) {
            if (node.trophic === "invasive") {
              if (applyPurgeInvasive(this.sim, node.id, { onSfx: (s) => this.audio.play(s) })) {
                this.selectedNodeId = null;
              }
            } else {
              applyRewild(this.sim, node.id, { onSfx: (s) => this.audio.play(s) });
            }
            this.syncHud();
            return;
          }
        }
        if (this.selectedTile) {
          applyBridgeTile(this.sim, this.selectedTile.col, this.selectedTile.row, {
            onSfx: (s) => this.audio.play(s)
          });
          this.syncHud();
        }
      });
      this.btnEndPrimary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("select");
        if (this.sim.screen === "victory") {
          const nextIdx = (this.sim.levelIndex + 1) % BIOME_LEVELS.length;
          this.startLevel(nextIdx);
        } else {
          this.startLevel(this.sim.levelIndex);
        }
      });
      this.btnEndMenu.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("select");
        this.showTitle();
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        if (ev.pointerType === "touch") return;
        const hit = this.renderer.hitTest(this.sim, ev.clientX, ev.clientY);
        this.hoveredNodeId = hit.node?.id ?? null;
        this.hoveredTile = hit.tile ? { col: hit.tile.col, row: hit.tile.row } : null;
        this.syncInspector();
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoveredNodeId = null;
        this.hoveredTile = null;
        this.syncInspector();
      });
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing") return;
        const hit = this.renderer.hitTest(this.sim, ev.clientX, ev.clientY);
        this.handleBoardClick(hit.node, hit.tile);
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        if (this.sim.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startLevel(this.selectedLevelIndex);
          return;
        }
        if (ev.key === "1") this.setTool("inspect");
        else if (ev.key === "2") this.setTool("rewild");
        else if (ev.key === "3") this.setTool("purge");
        else if (ev.key === "4") this.setTool("bridge");
        else if (ev.key === " " && this.sim.screen === "playing") {
          ev.preventDefault();
          this.setSpeed(this.speed === 0 ? 1 : 0);
        } else if (ev.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.updateMuteButton();
        } else if (ev.key.toLowerCase() === "h") {
          this.legendPanel.classList.toggle("open");
          this.btnLegend.classList.toggle("active", this.legendPanel.classList.contains("open"));
        }
      });
    }
    handleBoardClick(node, tile) {
      const sfxCb = { onSfx: (s) => this.audio.play(s) };
      if (this.activeTool === "rewild" && node && node.trophic !== "invasive") {
        this.selectedNodeId = node.id;
        this.selectedTile = null;
        applyRewild(this.sim, node.id, sfxCb);
        this.syncHud();
        return;
      }
      if (this.activeTool === "purge" && node && node.trophic === "invasive") {
        const cleared = applyPurgeInvasive(this.sim, node.id, sfxCb);
        if (cleared && this.selectedNodeId === node.id) {
          this.selectedNodeId = null;
        }
        this.syncHud();
        return;
      }
      if (this.activeTool === "bridge" && tile && tile.state !== "healthy") {
        this.selectedTile = { col: tile.col, row: tile.row };
        this.selectedNodeId = null;
        applyBridgeTile(this.sim, tile.col, tile.row, sfxCb);
        this.syncHud();
        return;
      }
      if (node) {
        this.selectedNodeId = node.id;
        this.selectedTile = null;
        this.audio.play("select");
      } else if (tile) {
        this.selectedNodeId = null;
        this.selectedTile = { col: tile.col, row: tile.row };
        this.audio.play("select");
      } else {
        this.selectedNodeId = null;
        this.selectedTile = null;
      }
      this.syncInspector();
    }
    setTool(mode) {
      this.activeTool = mode;
      const toolBtns = document.querySelectorAll(".tool-btn");
      toolBtns.forEach((b) => b.classList.toggle("active", b.dataset.tool === mode));
    }
    setSpeed(spd) {
      this.speed = spd;
      document.getElementById("btn-speed-0")?.classList.toggle("active", spd === 0);
      document.getElementById("btn-speed-1")?.classList.toggle("active", spd === 1);
      document.getElementById("btn-speed-2")?.classList.toggle("active", spd === 2);
    }
    updateMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    startLevel(index) {
      this.selectedLevelIndex = Math.max(0, Math.min(BIOME_LEVELS.length - 1, index));
      this.sim = createSimState(this.selectedLevelIndex, "playing");
      this.lastScreen = "playing";
      this.selectedNodeId = null;
      this.selectedTile = null;
      this.hoveredNodeId = null;
      this.setSpeed(1);
      this.setTool("inspect");
      this.titleOverlay.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.syncHud();
    }
    showTitle() {
      this.sim = createSimState(this.selectedLevelIndex, "title");
      this.lastScreen = "title";
      this.hudLayer.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
      this.legendPanel.classList.remove("open");
      this.titleOverlay.classList.remove("hidden");
    }
    openEndScreen() {
      const isWin = this.sim.screen === "victory";
      this.endOverlay.classList.remove("hidden");
      const totalKeystones = this.sim.nodes.filter((n) => n.isKeystone).length;
      const livingKeystones = this.sim.nodes.filter((n) => n.isKeystone && !n.collapsed).length;
      if (isWin) {
        this.endKicker.textContent = "BIOME STABILIZED";
        this.endKicker.style.color = "#2ee6a6";
        this.endTitle.textContent = `${this.sim.level.name} Restored`;
        this.endSummary.textContent = "Your keystone reinforcements and habitat corridors held the food web together against trophic collapse.";
        this.btnEndPrimary.textContent = this.sim.levelIndex < BIOME_LEVELS.length - 1 ? "Next Biome" : "Replay Kelp Cove";
        const lvlId = this.sim.level.id;
        this.saveData.bestScores[lvlId] = Math.max(
          this.saveData.bestScores[lvlId] ?? 0,
          this.sim.score
        );
        if (!this.saveData.completedLevels.includes(lvlId)) {
          this.saveData.completedLevels.push(lvlId);
        }
        void saveState("keystone_cascade_save", this.saveData);
      } else {
        this.endKicker.textContent = "ECOSYSTEM COLLAPSE";
        this.endKicker.style.color = "#ff3b6b";
        this.endTitle.textContent = "Trophic Cascade Triggered";
        this.endSummary.textContent = this.sim.collapseReason;
        this.btnEndPrimary.textContent = "Retry Biome";
      }
      this.endBio.textContent = `${this.sim.biodiversity}%`;
      this.endKeystones.textContent = `${livingKeystones} / ${totalKeystones}`;
      this.endScore.textContent = String(this.sim.score);
    }
    pollGamepad(dt) {
      if (this.gpCooldown > 0) this.gpCooldown -= dt;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const gp = pads.find((p) => p && p.connected);
      if (!gp || this.gpCooldown > 0) return;
      if (this.sim.screen === "title" && gp.buttons[0]?.pressed) {
        this.gpCooldown = 0.35;
        this.audio.unlockAndStartBgm();
        this.startLevel(this.selectedLevelIndex);
        return;
      }
      if (this.sim.screen !== "playing") return;
      if (gp.buttons[2]?.pressed) {
        this.setTool("rewild");
        this.gpCooldown = 0.25;
      } else if (gp.buttons[1]?.pressed) {
        this.setTool("purge");
        this.gpCooldown = 0.25;
      } else if (gp.buttons[3]?.pressed) {
        this.setTool("bridge");
        this.gpCooldown = 0.25;
      }
    }
    loop(ts) {
      const rawDt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1e3));
      this.lastTimestamp = ts;
      this.pollGamepad(rawDt);
      const simDt = this.sim.screen === "playing" ? rawDt * this.speed : rawDt;
      stepSimulation(this.sim, simDt, {
        onSfx: (s) => this.audio.play(s)
      });
      if (this.sim.screen !== this.lastScreen) {
        this.lastScreen = this.sim.screen;
        if (this.sim.screen === "victory" || this.sim.screen === "gameover") {
          this.openEndScreen();
        }
      }
      const focusId = this.hoveredNodeId ?? this.selectedNodeId;
      const cascade = focusId ? computeCascadeHighlight(focusId, this.sim.edges) : null;
      this.renderer.render(this.sim, rawDt, {
        hoveredNodeId: this.hoveredNodeId,
        selectedNodeId: this.selectedNodeId,
        hoveredTile: this.hoveredTile,
        activeTool: this.activeTool,
        cascade
      });
      if (this.sim.screen === "playing") {
        this.syncHud();
      }
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    syncHud() {
      this.hudLevelTag.textContent = `BIOME ${this.sim.levelIndex + 1} / ${BIOME_LEVELS.length}`;
      this.hudBiomeName.textContent = this.sim.level.name;
      const bio = this.sim.biodiversity;
      this.hudBioVal.textContent = `${bio}%`;
      this.hudBioVal.classList.toggle("warn", bio < 55 && bio >= 42);
      this.hudBioVal.classList.toggle("danger", bio < 42);
      this.hudBioFill.style.width = `${Math.max(0, Math.min(100, bio))}%`;
      this.hudBioFill.style.background = bio < 42 ? "linear-gradient(90deg, #ff3b6b, #ff7b29)" : bio < 55 ? "linear-gradient(90deg, #ff9f1c, #ffd166)" : "linear-gradient(90deg, #16c98d, #2ee6a6)";
      const dur = this.sim.level.durationSeconds;
      const pct = Math.min(100, this.sim.elapsed / dur * 100);
      this.hudTimeVal.textContent = `${formatClock(this.sim.elapsed)} / ${formatClock(dur)}`;
      this.hudStabFill.style.width = `${pct.toFixed(1)}%`;
      this.hudRpVal.textContent = String(Math.floor(this.sim.rp));
      this.hudRpFill.style.width = `${this.sim.rp / this.sim.maxRp * 100}%`;
      if (this.sim.banner) {
        this.eventBanner.textContent = this.sim.banner.text;
        this.eventBanner.className = `visible ${this.sim.banner.tone}`;
      } else {
        this.eventBanner.className = "";
      }
      this.syncInspector();
    }
    syncInspector() {
      const focusId = this.hoveredNodeId ?? this.selectedNodeId;
      const node = focusId ? this.sim.nodes.find((n) => n.id === focusId) : null;
      if (node) {
        const cascade = computeCascadeHighlight(node.id, this.sim.edges);
        this.inspName.textContent = node.isKeystone ? `\u2605 ${node.name}` : node.name;
        this.inspBadge.textContent = node.isKeystone ? "Keystone" : node.trophic;
        this.inspBadge.className = `trophic-badge ${node.isKeystone ? "keystone" : node.trophic}`;
        this.inspDesc.textContent = node.description;
        this.inspMetrics.style.display = "flex";
        this.inspHp.textContent = `HP ${Math.round(node.health)}%`;
        this.inspFood.textContent = node.trophic === "invasive" ? "Hoarding" : `Food ${Math.round(node.foodSupply)}%`;
        const downCount = cascade.directDownstream.size + cascade.indirectDownstream.size;
        this.inspDeps.textContent = `Links ${cascade.directUpstream.size}\u2192${downCount}`;
        if (this.selectedNodeId === node.id) {
          this.inspActionBtn.style.display = "block";
          if (node.trophic === "invasive") {
            this.inspActionBtn.className = "inspector-action-btn danger";
            this.inspActionBtn.textContent = `Purge Invasive (${ACTION_COSTS.purge} RP)`;
            this.inspActionBtn.disabled = this.sim.rp < ACTION_COSTS.purge;
          } else {
            const cost = node.collapsed ? ACTION_COSTS.revive : ACTION_COSTS.rewild;
            this.inspActionBtn.className = "inspector-action-btn";
            this.inspActionBtn.textContent = node.collapsed ? `Revive Species (${cost} RP)` : `Rewild & Boost (${cost} RP)`;
            this.inspActionBtn.disabled = this.sim.rp < cost;
          }
        } else {
          this.inspActionBtn.style.display = "none";
        }
        return;
      }
      const tileCoords = this.hoveredTile ?? this.selectedTile;
      const tile = tileCoords ? this.sim.tiles[tileCoords.row]?.[tileCoords.col] : null;
      if (tile && tile.state !== "healthy") {
        const isFire = tile.state === "wildfire" || tile.state === "wildfire_warn";
        this.inspName.textContent = isFire ? "Wildfire Patch" : "Fragmented Habitat";
        this.inspBadge.textContent = isFire ? "Hazard" : "Fragmented";
        this.inspBadge.className = `trophic-badge ${isFire ? "invasive" : "pollinator"}`;
        this.inspDesc.textContent = isFire ? "Active burn zone forcing species to migrate and leaving charred scars." : "Broken ecological corridor weakening food-web flow across this tile.";
        this.inspMetrics.style.display = "none";
        if (this.selectedTile && this.selectedTile.col === tile.col && this.selectedTile.row === tile.row) {
          const cost = isFire ? ACTION_COSTS.douse : ACTION_COSTS.bridge;
          this.inspActionBtn.style.display = "block";
          this.inspActionBtn.className = "inspector-action-btn cyan";
          this.inspActionBtn.textContent = isFire ? `Douse Wildfire (${cost} RP)` : `Bridge Corridor (${cost} RP)`;
          this.inspActionBtn.disabled = this.sim.rp < cost;
        } else {
          this.inspActionBtn.style.display = "none";
        }
        return;
      }
      this.inspName.textContent = "Trace the Food Web";
      this.inspBadge.textContent = "Inspector";
      this.inspBadge.className = "trophic-badge";
      this.inspDesc.textContent = "Hover or tap any glowing species node to trace upstream food sources and downstream trophic cascades.";
      this.inspMetrics.style.display = "none";
      this.inspActionBtn.style.display = "none";
    }
    registerWindowHandle() {
      const app2 = this;
      window.game = {
        get state() {
          return {
            screen: app2.sim.screen,
            score: app2.sim.score,
            lives: app2.sim.nodes.filter((n) => n.isKeystone && !n.collapsed).length,
            biodiversity: app2.sim.biodiversity,
            rp: Math.floor(app2.sim.rp),
            elapsed: Number(app2.sim.elapsed.toFixed(2)),
            levelIndex: app2.sim.levelIndex,
            speed: app2.speed,
            tool: app2.activeTool,
            player: { x: 0, y: 0 }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            stepSimulation(app2.sim, dt);
          }
          if (app2.sim.screen !== app2.lastScreen) {
            app2.lastScreen = app2.sim.screen;
            if (app2.sim.screen === "victory" || app2.sim.screen === "gameover") {
              app2.openEndScreen();
            }
          }
          app2.syncHud();
        },
        pause() {
          app2.setSpeed(0);
        },
        resume() {
          app2.setSpeed(1);
        },
        startLevel(index) {
          app2.startLevel(index);
        }
      };
    }
  };
  var app = new KeystoneCascadeApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnc2VsZWN0J1xuICB8ICdyZXdpbGQnXG4gIHwgJ3B1cmdlJ1xuICB8ICdicmlkZ2UnXG4gIHwgJ2Nhc2NhZGUnXG4gIHwgJ2NvbGxhcHNlJ1xuICB8ICd3aWxkZmlyZSdcbiAgfCAnbWlncmF0aW9uJ1xuICB8ICd2aWN0b3J5J1xuICB8ICdkZWZlYXQnXG4gIHwgJ2Vycm9yJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UGxheWVkOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdrZXlzdG9uZV9jYXNjYWRlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmlvbWUubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheShuYW1lOiBTZnhOYW1lKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgbWluR2FwID0gbmFtZSA9PT0gJ2Nhc2NhZGUnID8gMTQwMCA6IG5hbWUgPT09ICd3aWxkZmlyZScgPyA4MDAgOiA2MDtcbiAgICBpZiAodGhpcy5sYXN0UGxheWVkW25hbWVdICYmIG5vd01zIC0gdGhpcy5sYXN0UGxheWVkW25hbWVdIDwgbWluR2FwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGFzdFBsYXllZFtuYW1lXSA9IG5vd01zO1xuXG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBzd2l0Y2ggKG5hbWUpIHtcbiAgICAgIGNhc2UgJ3NlbGVjdCc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDUyMCwgNjgwLCAwLjA2LCAnc2luZScsIDAuMTQsIHQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3Jld2lsZCc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDMzMCwgNDk1LCAwLjE4LCAndHJpYW5nbGUnLCAwLjIyLCB0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgNDk1LCA2NjAsIDAuMjQsICdzaW5lJywgMC4xOCwgdCArIDAuMDcpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCA2NjAsIDk5MCwgMC4yNiwgJ3NpbmUnLCAwLjEyLCB0ICsgMC4xNCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncHVyZ2UnOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCA0NDAsIDE0MCwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4xOCwgdCk7XG4gICAgICAgIHRoaXMubm9pc2VCdXJzdChjdHgsIGRlc3QsIDAuMTQsIDE0MDAsIDAuMTYsIHQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2JyaWRnZSc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDI5My42NiwgNDQwLCAwLjE0LCAndHJpYW5nbGUnLCAwLjIsIHQpO1xuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCA0NDAsIDU4Ny4zMywgMC4yMiwgJ3NpbmUnLCAwLjE4LCB0ICsgMC4wOCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2FzY2FkZSc6XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDIyMCwgMTU1LCAwLjI4LCAnc2F3dG9vdGgnLCAwLjE2LCB0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgMTg1LCAxMzAsIDAuMywgJ3RyaWFuZ2xlJywgMC4xOCwgdCArIDAuMTYpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2NvbGxhcHNlJzpcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgMTk2LCA3MiwgMC41MiwgJ3Nhd3Rvb3RoJywgMC4yMiwgdCk7XG4gICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIDE0NiwgNTgsIDAuNTUsICd0cmlhbmdsZScsIDAuMiwgdCArIDAuMDYpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3dpbGRmaXJlJzpcbiAgICAgICAgdGhpcy5ub2lzZUJ1cnN0KGN0eCwgZGVzdCwgMC4zNSwgOTUwLCAwLjIyLCB0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgMTYwLCA5NSwgMC4zLCAnc2F3dG9vdGgnLCAwLjEyLCB0KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdtaWdyYXRpb24nOlxuICAgICAgICB0aGlzLm5vaXNlQnVyc3QoY3R4LCBkZXN0LCAwLjI4LCAxODAwLCAwLjE0LCB0KTtcbiAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgMzQwLCA1NjAsIDAuMjYsICdzaW5lJywgMC4xNCwgdCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndmljdG9yeSc6IHtcbiAgICAgICAgY29uc3Qgbm90ZXMgPSBbMzkyLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5XTtcbiAgICAgICAgbm90ZXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICAgICAgdGhpcy50b25lKGN0eCwgZGVzdCwgZiwgZiAqIDEuMDA1LCAwLjM0LCAndHJpYW5nbGUnLCAwLjIsIHQgKyBpZHggKiAwLjEpO1xuICAgICAgICB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdkZWZlYXQnOiB7XG4gICAgICAgIGNvbnN0IG5vdGVzID0gWzI5My42NiwgMjYxLjYzLCAyMjAsIDE2NC44MV07XG4gICAgICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgICAgIHRoaXMudG9uZShjdHgsIGRlc3QsIGYsIGYgKiAwLjk4LCAwLjQsICdzYXd0b290aCcsIDAuMTYsIHQgKyBpZHggKiAwLjEzKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZXJyb3InOlxuICAgICAgICB0aGlzLnRvbmUoY3R4LCBkZXN0LCAxODAsIDE0MCwgMC4xLCAnc3F1YXJlJywgMC4xLCB0KTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b25lKFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGRlc3Q6IEF1ZGlvTm9kZSxcbiAgICBmMDogbnVtYmVyLFxuICAgIGYxOiBudW1iZXIsXG4gICAgZHVyOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUsXG4gICAgdm9sOiBudW1iZXIsXG4gICAgc3RhcnRUaW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZjAsIHN0YXJ0VGltZSk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBmMSksIHN0YXJ0VGltZSArIGR1cik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh2b2wsIHN0YXJ0VGltZSArIE1hdGgubWluKDAuMDIsIGR1ciAqIDAuMjUpKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSArIGR1cik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgb3NjLnN0b3Aoc3RhcnRUaW1lICsgZHVyICsgMC4wMik7XG4gIH1cblxuICBwcml2YXRlIG5vaXNlQnVyc3QoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgZGVzdDogQXVkaW9Ob2RlLFxuICAgIGR1cjogbnVtYmVyLFxuICAgIGN1dG9mZkh6OiBudW1iZXIsXG4gICAgdm9sOiBudW1iZXIsXG4gICAgc3RhcnRUaW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxlbmd0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXIpKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGxlbmd0aCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gbGVuZ3RoKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoY3V0b2ZmSHosIHN0YXJ0VGltZSk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS40LCBzdGFydFRpbWUpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSArIGR1cik7XG5cbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBzcmMuc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBzcmMuc3RvcChzdGFydFRpbWUgKyBkdXIgKyAwLjAyKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQmlvbWVMZXZlbENvbmZpZywgQ2FzY2FkZUhpZ2hsaWdodCwgRm9vZEVkZ2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJJT01FX0xFVkVMUzogQmlvbWVMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdrZWxwX2NvdmUnLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdLZWxwIEZvcmVzdCBDb3ZlJyxcbiAgICBzdWJ0aXRsZTogJ1Byb3RlY3QgU2VhIE90dGVycyAmIFBoeXRvcGxhbmt0b24gdG8gc3RvcCB1cmNoaW4gb3ZlcmdyYXppbmcgYW5kIGludmFzaXZlIGNyYWJzLicsXG4gICAgY29sczogNyxcbiAgICByb3dzOiA1LFxuICAgIGR1cmF0aW9uU2Vjb25kczogNjUsXG4gICAgY29sbGFwc2VUaHJlc2hvbGQ6IDM1LFxuICAgIGFjY2VudENvbG9yOiAnIzJlZTZhNicsXG4gICAgYmdUaW50OiAnIzBiMWUyZScsXG4gICAgd2lsZGZpcmVJbnRlcnZhbDogMjYsIC8vIE1hcmluZSBoZWF0d2F2ZSAvIHRoZXJtYWwgcGF0Y2ggaW4gY29hc3RhbCB6b25lXG4gICAgaW52YXNpdmVJbnRlcnZhbDogMTksXG4gICAgc3RhcnRpbmdScDogNTUsXG4gICAgcnBSZWdlblJhdGU6IDMuMSxcbiAgICB0aWxlVGVycmFpbnM6IFtcbiAgICAgIFsnd2F0ZXInLCAncmVlZicsICdyZWVmJywgJ3dhdGVyJywgJ3JlZWYnLCAnd2F0ZXInLCAnd2F0ZXInXSxcbiAgICAgIFsnd2F0ZXInLCAncmVlZicsICdyZWVmJywgJ3JlZWYnLCAncmVlZicsICdyZWVmJywgJ3dhdGVyJ10sXG4gICAgICBbJ3dhdGVyJywgJ3dhdGVyJywgJ3JlZWYnLCAncmVlZicsICdyZWVmJywgJ3dhdGVyJywgJ3dhdGVyJ10sXG4gICAgICBbJ3dhdGVyJywgJ3JlZWYnLCAncmVlZicsICdyZWVmJywgJ3dhdGVyJywgJ3JlZWYnLCAnd2F0ZXInXSxcbiAgICAgIFsnd2F0ZXInLCAnd2F0ZXInLCAncmVlZicsICd3YXRlcicsICd3YXRlcicsICd3YXRlcicsICd3YXRlciddLFxuICAgIF0sXG4gICAgaW5pdGlhbEZyYWdtZW50ZWQ6IFt7IGNvbDogMiwgcm93OiAyIH1dLFxuICAgIHNwZWNpZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaHl0bycsXG4gICAgICAgIG5hbWU6ICdQaHl0b3BsYW5rdG9uJyxcbiAgICAgICAgc2hvcnROYW1lOiAnUGh5dG8nLFxuICAgICAgICB0cm9waGljOiAncHJvZHVjZXInLFxuICAgICAgICBpc0tleXN0b25lOiB0cnVlLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHJvdzogMixcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODYsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnS2V5c3RvbmUgbWljcm8tcHJvZHVjZXIgYW5jaG9yaW5nIHRoZSBlbnRpcmUgY29hc3RhbCBmb29kIHdlYi4nLFxuICAgICAgICBtb2JpbGU6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdrZWxwX24nLFxuICAgICAgICBuYW1lOiAnR2lhbnQgS2VscCcsXG4gICAgICAgIHNob3J0TmFtZTogJ0dpYW50IEtlbHAnLFxuICAgICAgICB0cm9waGljOiAncHJvZHVjZXInLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDg0LFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1Rvd2VyaW5nIHVuZGVyd2F0ZXIgZm9yZXN0IHNoZWx0ZXJpbmcgaGVyYml2b3JlcyBhbmQgcmVlZiBmaXNoLicsXG4gICAgICAgIG1vYmlsZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2tlbHBfcycsXG4gICAgICAgIG5hbWU6ICdCdWxsIEtlbHAnLFxuICAgICAgICBzaG9ydE5hbWU6ICdCdWxsIEtlbHAnLFxuICAgICAgICB0cm9waGljOiAncHJvZHVjZXInLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICByb3c6IDMsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDgyLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0Zhc3QtZ3Jvd2luZyBrZWxwIGJlZHMgZmVlZGluZyBhYmFsb25lIGFuZCBjb2FzdGFsIGdyYXplcnMuJyxcbiAgICAgICAgbW9iaWxlOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2xlYW5lcicsXG4gICAgICAgIG5hbWU6ICdDbGVhbmVyIFdyYXNzZScsXG4gICAgICAgIHNob3J0TmFtZTogJ1dyYXNzZScsXG4gICAgICAgIHRyb3BoaWM6ICdwb2xsaW5hdG9yJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4NSxcbiAgICAgICAgZGVzY3JpcHRpb246ICdNdXR1YWxpc3QgcmVlZiB0ZW5kZXJzIHRoYXQga2VlcCBrZWxwIGFuZCBmaXNoIHRocml2aW5nLicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXJjaGluJyxcbiAgICAgICAgbmFtZTogJ1B1cnBsZSBVcmNoaW5zJyxcbiAgICAgICAgc2hvcnROYW1lOiAnVXJjaGlucycsXG4gICAgICAgIHRyb3BoaWM6ICdoZXJiaXZvcmUnLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDgyLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0tlbHAgZ3JhemVycyBrZXB0IGluIGJhbGFuY2UgYnkgS2V5c3RvbmUgU2VhIE90dGVycy4nLFxuICAgICAgICBtb2JpbGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FiYWxvbmUnLFxuICAgICAgICBuYW1lOiAnUmVkIEFiYWxvbmUnLFxuICAgICAgICBzaG9ydE5hbWU6ICdBYmFsb25lJyxcbiAgICAgICAgdHJvcGhpYzogJ2hlcmJpdm9yZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDMsXG4gICAgICAgIHJvdzogMyxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogNzgsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRnJhZ2lsZSBtb2xsdXNrcyB2dWxuZXJhYmxlIHRvIGludmFzaXZlIEdyZWVuIENyYWJzLicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncm9ja2Zpc2gnLFxuICAgICAgICBuYW1lOiAnS2VscCBSb2NrZmlzaCcsXG4gICAgICAgIHNob3J0TmFtZTogJ1JvY2tmaXNoJyxcbiAgICAgICAgdHJvcGhpYzogJ2hlcmJpdm9yZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDQsXG4gICAgICAgIHJvdzogMixcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTWlkLXRyb3BoaWMgcmVlZiBmaXNoIGxpbmtpbmcga2VscCBiZWRzIHRvIHRvcCBwcmVkYXRvcnMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvdHRlcicsXG4gICAgICAgIG5hbWU6ICdTZWEgT3R0ZXJzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU2VhIE90dGVyJyxcbiAgICAgICAgdHJvcGhpYzogJ2tleXN0b25lJyxcbiAgICAgICAgaXNLZXlzdG9uZTogdHJ1ZSxcbiAgICAgICAgY29sOiA1LFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDc0LFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0tleXN0b25lIHByZWRhdG9yISBSZWd1bGF0ZXMgdXJjaGlucyBhbmQgc2hpZWxkcyBrZWxwIGZvcmVzdHMgZnJvbSBjb2xsYXBzZS4nLFxuICAgICAgICBtb2JpbGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NlYWwnLFxuICAgICAgICBuYW1lOiAnSGFyYm9yIFNlYWxzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnSGFyYm9yIFNlYWwnLFxuICAgICAgICB0cm9waGljOiAnaGVyYml2b3JlJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogNixcbiAgICAgICAgcm93OiAyLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4MCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBcGV4IGNvYXN0YWwgc3dpbW1lcnMgcmVseWluZyBvbiByb2NrZmlzaCBhbmQgaGVhbHRoeSBrZWxwIGJheXMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnZfY3JhYicsXG4gICAgICAgIG5hbWU6ICdJbnZhc2l2ZSBHcmVlbiBDcmFiJyxcbiAgICAgICAgc2hvcnROYW1lOiAnR3JlZW4gQ3JhYicsXG4gICAgICAgIHRyb3BoaWM6ICdpbnZhc2l2ZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDUsXG4gICAgICAgIHJvdzogMyxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW52YXNpdmUgaG9hcmRlciEgRHJhaW5zIEFiYWxvbmUgYW5kIEJ1bGwgS2VscCB1bnRpbCBwdXJnZWQuJyxcbiAgICAgICAgbW9iaWxlOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBlZGdlczogW1xuICAgICAgeyBmcm9tOiAncGh5dG8nLCB0bzogJ2tlbHBfbicsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAncGh5dG8nLCB0bzogJ2tlbHBfcycsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAnY2xlYW5lcicsIHRvOiAna2VscF9uJywgdHlwZTogJ211dHVhbGlzbScsIHN0cmVuZ3RoOiAwLjg1IH0sXG4gICAgICB7IGZyb206ICdjbGVhbmVyJywgdG86ICdyb2NrZmlzaCcsIHR5cGU6ICdtdXR1YWxpc20nLCBzdHJlbmd0aDogMC44IH0sXG4gICAgICB7IGZyb206ICdrZWxwX24nLCB0bzogJ3VyY2hpbicsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOTUgfSxcbiAgICAgIHsgZnJvbTogJ2tlbHBfbicsIHRvOiAncm9ja2Zpc2gnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjg1IH0sXG4gICAgICB7IGZyb206ICdrZWxwX3MnLCB0bzogJ2FiYWxvbmUnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdrZWxwX3MnLCB0bzogJ3JvY2tmaXNoJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC43NSB9LFxuICAgICAgeyBmcm9tOiAndXJjaGluJywgdG86ICdvdHRlcicsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAnYWJhbG9uZScsIHRvOiAnb3R0ZXInLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjc1IH0sXG4gICAgICB7IGZyb206ICdvdHRlcicsIHRvOiAna2VscF9uJywgdHlwZTogJ2tleXN0b25lX2NvbnRyb2wnLCBzdHJlbmd0aDogMC45NSB9LFxuICAgICAgeyBmcm9tOiAncm9ja2Zpc2gnLCB0bzogJ3NlYWwnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdhYmFsb25lJywgdG86ICdzZWFsJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC42NSB9LFxuICAgICAgeyBmcm9tOiAnaW52X2NyYWInLCB0bzogJ2FiYWxvbmUnLCB0eXBlOiAnaW52YXNpdmVfZHJhaW4nLCBzdHJlbmd0aDogMC45NSB9LFxuICAgICAgeyBmcm9tOiAnaW52X2NyYWInLCB0bzogJ2tlbHBfcycsIHR5cGU6ICdpbnZhc2l2ZV9kcmFpbicsIHN0cmVuZ3RoOiAwLjggfSxcbiAgICBdLFxuICAgIGludmFzaXZlUG9vbDogW1xuICAgICAge1xuICAgICAgICBuYW1lOiAnSW52YXNpdmUgR3JlZW4gQ3JhYicsXG4gICAgICAgIHNob3J0TmFtZTogJ0dyZWVuIENyYWInLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0FnZ3Jlc3NpdmUgc2hvcmVsaW5lIGludmFkZXIgaG9hcmRpbmcgc2hlbGxmaXNoIGFuZCBzaHJlZGRpbmcga2VscCByb290cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0ludmFzaXZlIExpb25maXNoJyxcbiAgICAgICAgc2hvcnROYW1lOiAnTGlvbmZpc2gnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1ZvcmFjaW91cyByZWVmIGludmFkZXIgc3RhcnZpbmcgbmF0aXZlIHJvY2tmaXNoIGFuZCBjbGVhbmVyIHdyYXNzZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyaXZlcl93b29kbGFuZCcsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ1JpdmVyIFdvb2RsYW5kJyxcbiAgICBzdWJ0aXRsZTogJ0FuY2hvciBHcmF5IFdvbHZlcyAmIEJlYXZlcnMgd2hpbGUgbWFuYWdpbmcgd2lsZGZpcmVzIGFuZCBmcmFnbWVudGVkIHZhbGxleXMuJyxcbiAgICBjb2xzOiA3LFxuICAgIHJvd3M6IDUsXG4gICAgZHVyYXRpb25TZWNvbmRzOiA3OCxcbiAgICBjb2xsYXBzZVRocmVzaG9sZDogMzUsXG4gICAgYWNjZW50Q29sb3I6ICcjNGNjOWYwJyxcbiAgICBiZ1RpbnQ6ICcjMGUxYjI5JyxcbiAgICB3aWxkZmlyZUludGVydmFsOiAxOSxcbiAgICBpbnZhc2l2ZUludGVydmFsOiAxNixcbiAgICBzdGFydGluZ1JwOiA1NSxcbiAgICBycFJlZ2VuUmF0ZTogMy4zLFxuICAgIHRpbGVUZXJyYWluczogW1xuICAgICAgWydmb3Jlc3QnLCAnZm9yZXN0JywgJ21lYWRvdycsICdmb3Jlc3QnLCAnZm9yZXN0JywgJ21lYWRvdycsICdmb3Jlc3QnXSxcbiAgICAgIFsnZm9yZXN0JywgJ21lYWRvdycsICdyaXZlcicsICdyaXZlcicsICdtZWFkb3cnLCAnZm9yZXN0JywgJ2ZvcmVzdCddLFxuICAgICAgWydtZWFkb3cnLCAncml2ZXInLCAncml2ZXInLCAnbWVhZG93JywgJ3JpdmVyJywgJ3JpdmVyJywgJ21lYWRvdyddLFxuICAgICAgWydmb3Jlc3QnLCAnbWVhZG93JywgJ21lYWRvdycsICdmb3Jlc3QnLCAnbWVhZG93JywgJ2ZvcmVzdCcsICdmb3Jlc3QnXSxcbiAgICAgIFsnZm9yZXN0JywgJ2ZvcmVzdCcsICdtZWFkb3cnLCAnbWVhZG93JywgJ2ZvcmVzdCcsICdmb3Jlc3QnLCAnZm9yZXN0J10sXG4gICAgXSxcbiAgICBpbml0aWFsRnJhZ21lbnRlZDogW1xuICAgICAgeyBjb2w6IDIsIHJvdzogMSB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMyB9LFxuICAgIF0sXG4gICAgc3BlY2llczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2JlZXMnLFxuICAgICAgICBuYW1lOiAnTmF0aXZlIEJ1bWJsZWJlZXMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdOYXRpdmUgQmVlcycsXG4gICAgICAgIHRyb3BoaWM6ICdwb2xsaW5hdG9yJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMCxcbiAgICAgICAgcm93OiAzLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4MixcbiAgICAgICAgZGVzY3JpcHRpb246ICdFc3NlbnRpYWwgcG9sbGluYXRvcnMgc3VzdGFpbmluZyB3aWxkZmxvd2VycyBhbmQgYXNwZW4gYmxvc3NvbXMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhc3BlbicsXG4gICAgICAgIG5hbWU6ICdBc3BlbiBHcm92ZScsXG4gICAgICAgIHNob3J0TmFtZTogJ0FzcGVuJyxcbiAgICAgICAgdHJvcGhpYzogJ3Byb2R1Y2VyJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4MCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdZb3VuZyB3b29kbGFuZCB0cmVlcyBzaGVsdGVyaW5nIHNvbmdiaXJkcyBhbmQgZmVlZGluZyBlbGsuJyxcbiAgICAgICAgbW9iaWxlOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnd2lsbG93JyxcbiAgICAgICAgbmFtZTogJ1JpdmVyIFdpbGxvd3MnLFxuICAgICAgICBzaG9ydE5hbWU6ICdXaWxsb3dzJyxcbiAgICAgICAgdHJvcGhpYzogJ3Byb2R1Y2VyJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcm93OiAyLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4NCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdSaXBhcmlhbiB0cmVlcyBzdGFiaWxpemluZyByaXZlcmJhbmtzIGZvciBiZWF2ZXJzIGFuZCB0cm91dC4nLFxuICAgICAgICBtb2JpbGU6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmbG93ZXJzJyxcbiAgICAgICAgbmFtZTogJ1dpbGRmbG93ZXJzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnV2lsZGZsb3dlcnMnLFxuICAgICAgICB0cm9waGljOiAncHJvZHVjZXInLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAxLFxuICAgICAgICByb3c6IDQsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDgwLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ01lYWRvdyBibG9vbXMgcHJvdmlkaW5nIG5lY3RhciBmb3IgYmVlcyBhbmQgc2VlZHMgZm9yIGJpcmRzLicsXG4gICAgICAgIG1vYmlsZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VsaycsXG4gICAgICAgIG5hbWU6ICdWYWxsZXkgRWxrJyxcbiAgICAgICAgc2hvcnROYW1lOiAnVmFsbGV5IEVsaycsXG4gICAgICAgIHRyb3BoaWM6ICdoZXJiaXZvcmUnLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICByb3c6IDAsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDgyLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0xhcmdlIGhlcmJpdm9yZXMgdGhhdCBkZXBlbmQgb24gYXNwZW4gYW5kIHdpbGxvdyB2YWxsZXlzLicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmVhdmVyJyxcbiAgICAgICAgbmFtZTogJ1JpdmVyIEJlYXZlcnMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdCZWF2ZXJzJyxcbiAgICAgICAgdHJvcGhpYzogJ2tleXN0b25lJyxcbiAgICAgICAgaXNLZXlzdG9uZTogdHJ1ZSxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICByb3c6IDIsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDc2LFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0tleXN0b25lIGVjb3N5c3RlbSBlbmdpbmVlciEgQ3JlYXRlcyB3ZXRsYW5kcyBzdXN0YWluaW5nIHdpbGxvd3MgYW5kIHRyb3V0LicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmlyZHMnLFxuICAgICAgICBuYW1lOiAnV29vZGxhbmQgU29uZ2JpcmRzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU29uZ2JpcmRzJyxcbiAgICAgICAgdHJvcGhpYzogJ2hlcmJpdm9yZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDMsXG4gICAgICAgIHJvdzogNCxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2VlZC1kaXNwZXJzaW5nIGJpcmRzIGRlcGVuZGVudCBvbiB3aWxkZmxvd2VycyBhbmQgaGVhbHRoeSBjYW5vcGllcy4nLFxuICAgICAgICBtb2JpbGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3dvbGYnLFxuICAgICAgICBuYW1lOiAnR3JheSBXb2x2ZXMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdHcmF5IFdvbGYnLFxuICAgICAgICB0cm9waGljOiAna2V5c3RvbmUnLFxuICAgICAgICBpc0tleXN0b25lOiB0cnVlLFxuICAgICAgICBjb2w6IDUsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogNzIsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnS2V5c3RvbmUgYXBleCBwcmVkYXRvciEgS2VlcHMgZWxrIGJhbGFuY2VkIHNvIGFzcGVuIGdyb3ZlcyByZWdlbmVyYXRlLicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGF3aycsXG4gICAgICAgIG5hbWU6ICdSZWQtVGFpbCBIYXdrJyxcbiAgICAgICAgc2hvcnROYW1lOiAnUmVkIEhhd2snLFxuICAgICAgICB0cm9waGljOiAnaGVyYml2b3JlJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogNixcbiAgICAgICAgcm93OiAyLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA3OCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdBZXJpYWwgaHVudGVyIHJlbGlhbnQgb24gc29uZ2JpcmRzIGFuZCByaXZlciB3ZXRsYW5kcy4nLFxuICAgICAgICBtb2JpbGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ludl9ib2FyJyxcbiAgICAgICAgbmFtZTogJ0ludmFzaXZlIFdpbGQgQm9hcicsXG4gICAgICAgIHNob3J0TmFtZTogJ1dpbGQgQm9hcicsXG4gICAgICAgIHRyb3BoaWM6ICdpbnZhc2l2ZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDUsXG4gICAgICAgIHJvdzogMyxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODUsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW52YXNpdmUgcm9vdGVyIHRlYXJpbmcgdXAgd2lsZGZsb3dlcnMgYW5kIHN0YXJ2aW5nIHNvbmdiaXJkcy4nLFxuICAgICAgICBtb2JpbGU6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVkZ2VzOiBbXG4gICAgICB7IGZyb206ICdiZWVzJywgdG86ICdmbG93ZXJzJywgdHlwZTogJ211dHVhbGlzbScsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdiZWVzJywgdG86ICdhc3BlbicsIHR5cGU6ICdtdXR1YWxpc20nLCBzdHJlbmd0aDogMC44IH0sXG4gICAgICB7IGZyb206ICdhc3BlbicsIHRvOiAnZWxrJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45NSB9LFxuICAgICAgeyBmcm9tOiAnd2lsbG93JywgdG86ICdiZWF2ZXInLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICd3aWxsb3cnLCB0bzogJ2VsaycsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuNyB9LFxuICAgICAgeyBmcm9tOiAnYmVhdmVyJywgdG86ICd3aWxsb3cnLCB0eXBlOiAna2V5c3RvbmVfY29udHJvbCcsIHN0cmVuZ3RoOiAwLjkgfSxcbiAgICAgIHsgZnJvbTogJ2JlYXZlcicsIHRvOiAnYmlyZHMnLCB0eXBlOiAna2V5c3RvbmVfY29udHJvbCcsIHN0cmVuZ3RoOiAwLjggfSxcbiAgICAgIHsgZnJvbTogJ2Zsb3dlcnMnLCB0bzogJ2JpcmRzJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45IH0sXG4gICAgICB7IGZyb206ICdmbG93ZXJzJywgdG86ICdiZWVzJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC44NSB9LFxuICAgICAgeyBmcm9tOiAnZWxrJywgdG86ICd3b2xmJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45NSB9LFxuICAgICAgeyBmcm9tOiAnYmVhdmVyJywgdG86ICd3b2xmJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC42IH0sXG4gICAgICB7IGZyb206ICd3b2xmJywgdG86ICdhc3BlbicsIHR5cGU6ICdrZXlzdG9uZV9jb250cm9sJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAnYmlyZHMnLCB0bzogJ2hhd2snLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdiZWF2ZXInLCB0bzogJ2hhd2snLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjY1IH0sXG4gICAgICB7IGZyb206ICdpbnZfYm9hcicsIHRvOiAnYmlyZHMnLCB0eXBlOiAnaW52YXNpdmVfZHJhaW4nLCBzdHJlbmd0aDogMC45IH0sXG4gICAgICB7IGZyb206ICdpbnZfYm9hcicsIHRvOiAnZmxvd2VycycsIHR5cGU6ICdpbnZhc2l2ZV9kcmFpbicsIHN0cmVuZ3RoOiAwLjg1IH0sXG4gICAgXSxcbiAgICBpbnZhc2l2ZVBvb2w6IFtcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0ludmFzaXZlIFdpbGQgQm9hcicsXG4gICAgICAgIHNob3J0TmFtZTogJ1dpbGQgQm9hcicsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRGVzdHJ1Y3RpdmUgaW52YWRlciB1cHJvb3RpbmcgbWVhZG93cyBhbmQgc3RhcnZpbmcgd29vZGxhbmQgaGVyYml2b3Jlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ0ludmFzaXZlIEt1ZHp1IFZpbmUnLFxuICAgICAgICBzaG9ydE5hbWU6ICdLdWR6dSBWaW5lJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTbW90aGVyaW5nIHZpbmUgY2hva2luZyBzdW5saWdodCBmcm9tIG5hdGl2ZSBhc3BlbiBhbmQgd2lsbG93IGdyb3Zlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbWVyYWxkX2Nhbm9weScsXG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ0VtZXJhbGQgQ2Fub3B5JyxcbiAgICBzdWJ0aXRsZTogJ0RlZmVuZCBLZXlzdG9uZSBGaWcgV2FzcHMgJiBKYWd1YXJzIGFnYWluc3QgcmFwaWQgd2lsZGZpcmVzIGFuZCBpbnZhc2l2ZSBzd2FybXMuJyxcbiAgICBjb2xzOiA4LFxuICAgIHJvd3M6IDUsXG4gICAgZHVyYXRpb25TZWNvbmRzOiA5MCxcbiAgICBjb2xsYXBzZVRocmVzaG9sZDogMzUsXG4gICAgYWNjZW50Q29sb3I6ICcjYzc3ZGZmJyxcbiAgICBiZ1RpbnQ6ICcjMTExNjJjJyxcbiAgICB3aWxkZmlyZUludGVydmFsOiAxNSxcbiAgICBpbnZhc2l2ZUludGVydmFsOiAxNCxcbiAgICBzdGFydGluZ1JwOiA2MCxcbiAgICBycFJlZ2VuUmF0ZTogMy42LFxuICAgIHRpbGVUZXJyYWluczogW1xuICAgICAgWydjYW5vcHknLCAnY2Fub3B5JywgJ3VuZGVyc3RvcnknLCAnY2Fub3B5JywgJ2Nhbm9weScsICd1bmRlcnN0b3J5JywgJ2Nhbm9weScsICdjYW5vcHknXSxcbiAgICAgIFsnY2Fub3B5JywgJ3VuZGVyc3RvcnknLCAnY2Fub3B5JywgJ2Nhbm9weScsICd1bmRlcnN0b3J5JywgJ2Nhbm9weScsICdjYW5vcHknLCAndW5kZXJzdG9yeSddLFxuICAgICAgWyd1bmRlcnN0b3J5JywgJ2Nhbm9weScsICdjYW5vcHknLCAndW5kZXJzdG9yeScsICdjYW5vcHknLCAnY2Fub3B5JywgJ3VuZGVyc3RvcnknLCAnY2Fub3B5J10sXG4gICAgICBbJ2Nhbm9weScsICdjYW5vcHknLCAndW5kZXJzdG9yeScsICdjYW5vcHknLCAnY2Fub3B5JywgJ3VuZGVyc3RvcnknLCAnY2Fub3B5JywgJ2Nhbm9weSddLFxuICAgICAgWyd1bmRlcnN0b3J5JywgJ2Nhbm9weScsICdjYW5vcHknLCAndW5kZXJzdG9yeScsICdjYW5vcHknLCAnY2Fub3B5JywgJ2Nhbm9weScsICd1bmRlcnN0b3J5J10sXG4gICAgXSxcbiAgICBpbml0aWFsRnJhZ21lbnRlZDogW1xuICAgICAgeyBjb2w6IDIsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMSB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMyB9LFxuICAgIF0sXG4gICAgc3BlY2llczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3dhc3AnLFxuICAgICAgICBuYW1lOiAnRmlnIFdhc3BzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRmlnIFdhc3AnLFxuICAgICAgICB0cm9waGljOiAna2V5c3RvbmUnLFxuICAgICAgICBpc0tleXN0b25lOiB0cnVlLFxuICAgICAgICBjb2w6IDAsXG4gICAgICAgIHJvdzogMixcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogNzYsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVGlueSBLZXlzdG9uZSBwb2xsaW5hdG9yISBPbmx5IEZpZyBXYXNwcyBjYW4gcG9sbGluYXRlIFN0cmFuZ2xlciBGaWdzLicsXG4gICAgICAgIG1vYmlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmlnJyxcbiAgICAgICAgbmFtZTogJ1N0cmFuZ2xlciBGaWdzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU3RyYW5nbGVyIEZpZycsXG4gICAgICAgIHRyb3BoaWM6ICdwcm9kdWNlcicsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDEsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODIsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnWWVhci1yb3VuZCBmcnVpdGluZyB0cmVlcyBmZWVkaW5nIGJhdHMsIG1vbmtleXMsIGFuZCB0b3VjYW5zLicsXG4gICAgICAgIG1vYmlsZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29yY2hpZHMnLFxuICAgICAgICBuYW1lOiAnQ2Fub3B5IE9yY2hpZHMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdPcmNoaWRzJyxcbiAgICAgICAgdHJvcGhpYzogJ3Byb2R1Y2VyJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMSxcbiAgICAgICAgcm93OiAzLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4MCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdMdW1pbm91cyBlcGlwaHl0ZXMgbm91cmlzaGluZyBwb2xsaW5hdG9ycyBhbmQgdHJlZS1kd2VsbGluZyBncmF6ZXJzLicsXG4gICAgICAgIG1vYmlsZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JhdHMnLFxuICAgICAgICBuYW1lOiAnRnJ1aXQgQmF0cycsXG4gICAgICAgIHNob3J0TmFtZTogJ0ZydWl0IEJhdHMnLFxuICAgICAgICB0cm9waGljOiAncG9sbGluYXRvcicsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDMsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogODAsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTm9jdHVybmFsIHNlZWQgZGlzcGVyc2VycyB0aGF0IHJlZ2VuZXJhdGUgZnJhZ21lbnRlZCBjYW5vcHkuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtb25rZXlzJyxcbiAgICAgICAgbmFtZTogJ0hvd2xlciBNb25rZXlzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnSG93bGVycycsXG4gICAgICAgIHRyb3BoaWM6ICdoZXJiaXZvcmUnLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiAzLFxuICAgICAgICByb3c6IDIsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDc4LFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0Nhbm9weSBoZXJiaXZvcmVzIHJlbHlpbmcgZGlyZWN0bHkgb24gU3RyYW5nbGVyIEZpZ3MuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3VjYW5zJyxcbiAgICAgICAgbmFtZTogJ0VtZXJhbGQgVG91Y2FucycsXG4gICAgICAgIHNob3J0TmFtZTogJ1RvdWNhbnMnLFxuICAgICAgICB0cm9waGljOiAnaGVyYml2b3JlJyxcbiAgICAgICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgICAgIGNvbDogMyxcbiAgICAgICAgcm93OiA0LFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA4MCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdGcnVpdC1lYXRpbmcgYmlyZHMgZGlzcGVyc2luZyBsYXJnZSBjYW5vcHkgc2VlZHMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbG90aCcsXG4gICAgICAgIG5hbWU6ICdDYW5vcHkgU2xvdGhzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU2xvdGhzJyxcbiAgICAgICAgdHJvcGhpYzogJ2hlcmJpdm9yZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDUsXG4gICAgICAgIHJvdzogMixcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogNzgsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnU2xvdyBjYW5vcHkgYnJvd3NlcnMgcmVsaWFudCBvbiBjb250aW51b3VzIGZvcmVzdCBjb3JyaWRvcnMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdqYWd1YXInLFxuICAgICAgICBuYW1lOiAnQ2Fub3B5IEphZ3VhcicsXG4gICAgICAgIHNob3J0TmFtZTogJ0phZ3VhcicsXG4gICAgICAgIHRyb3BoaWM6ICdrZXlzdG9uZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IHRydWUsXG4gICAgICAgIGNvbDogNixcbiAgICAgICAgcm93OiAxLFxuICAgICAgICBpbml0aWFsSGVhbHRoOiA3NCxcbiAgICAgICAgZGVzY3JpcHRpb246ICdLZXlzdG9uZSBhcGV4IGNhdCBrZWVwaW5nIGNhbm9weSBoZXJiaXZvcmVzIGFuZCBpbnZhc2l2ZXMgaW4gY2hlY2suJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlYWdsZScsXG4gICAgICAgIG5hbWU6ICdIYXJweSBFYWdsZScsXG4gICAgICAgIHNob3J0TmFtZTogJ0hhcnB5IEVhZ2xlJyxcbiAgICAgICAgdHJvcGhpYzogJ2hlcmJpdm9yZScsXG4gICAgICAgIGlzS2V5c3RvbmU6IGZhbHNlLFxuICAgICAgICBjb2w6IDcsXG4gICAgICAgIHJvdzogMixcbiAgICAgICAgaW5pdGlhbEhlYWx0aDogNzgsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQXBleCBjYW5vcHkgcmFwdG9yIGRlcGVuZGluZyBvbiBtb25rZXlzIGFuZCBzbG90aHMuJyxcbiAgICAgICAgbW9iaWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnZfdG9hZCcsXG4gICAgICAgIG5hbWU6ICdJbnZhc2l2ZSBDYW5lIFRvYWQnLFxuICAgICAgICBzaG9ydE5hbWU6ICdDYW5lIFRvYWQnLFxuICAgICAgICB0cm9waGljOiAnaW52YXNpdmUnLFxuICAgICAgICBpc0tleXN0b25lOiBmYWxzZSxcbiAgICAgICAgY29sOiA2LFxuICAgICAgICByb3c6IDMsXG4gICAgICAgIGluaXRpYWxIZWFsdGg6IDg4LFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1RveGljIGludmFkZXIgZHJhaW5pbmcgdW5kZXJzdG9yeSBmb29kIHNvdXJjZXMgYW5kIHRocmVhdGVuaW5nIHByZWRhdG9ycy4nLFxuICAgICAgICBtb2JpbGU6IGZhbHNlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGVkZ2VzOiBbXG4gICAgICB7IGZyb206ICd3YXNwJywgdG86ICdmaWcnLCB0eXBlOiAna2V5c3RvbmVfY29udHJvbCcsIHN0cmVuZ3RoOiAxLjAgfSxcbiAgICAgIHsgZnJvbTogJ2ZpZycsIHRvOiAnd2FzcCcsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAnYmF0cycsIHRvOiAnb3JjaGlkcycsIHR5cGU6ICdtdXR1YWxpc20nLCBzdHJlbmd0aDogMC44NSB9LFxuICAgICAgeyBmcm9tOiAnZmlnJywgdG86ICdiYXRzJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45IH0sXG4gICAgICB7IGZyb206ICdmaWcnLCB0bzogJ21vbmtleXMnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdvcmNoaWRzJywgdG86ICd0b3VjYW5zJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45IH0sXG4gICAgICB7IGZyb206ICdmaWcnLCB0bzogJ3RvdWNhbnMnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjggfSxcbiAgICAgIHsgZnJvbTogJ21vbmtleXMnLCB0bzogJ3Nsb3RoJywgdHlwZTogJ211dHVhbGlzbScsIHN0cmVuZ3RoOiAwLjY1IH0sXG4gICAgICB7IGZyb206ICdvcmNoaWRzJywgdG86ICdzbG90aCcsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOCB9LFxuICAgICAgeyBmcm9tOiAnbW9ua2V5cycsIHRvOiAnamFndWFyJywgdHlwZTogJ2Zvb2QnLCBzdHJlbmd0aDogMC45IH0sXG4gICAgICB7IGZyb206ICd0b3VjYW5zJywgdG86ICdqYWd1YXInLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjc1IH0sXG4gICAgICB7IGZyb206ICdqYWd1YXInLCB0bzogJ2ZpZycsIHR5cGU6ICdrZXlzdG9uZV9jb250cm9sJywgc3RyZW5ndGg6IDAuODUgfSxcbiAgICAgIHsgZnJvbTogJ3Nsb3RoJywgdG86ICdlYWdsZScsIHR5cGU6ICdmb29kJywgc3RyZW5ndGg6IDAuOSB9LFxuICAgICAgeyBmcm9tOiAnbW9ua2V5cycsIHRvOiAnZWFnbGUnLCB0eXBlOiAnZm9vZCcsIHN0cmVuZ3RoOiAwLjg1IH0sXG4gICAgICB7IGZyb206ICdpbnZfdG9hZCcsIHRvOiAndG91Y2FucycsIHR5cGU6ICdpbnZhc2l2ZV9kcmFpbicsIHN0cmVuZ3RoOiAwLjk1IH0sXG4gICAgICB7IGZyb206ICdpbnZfdG9hZCcsIHRvOiAnc2xvdGgnLCB0eXBlOiAnaW52YXNpdmVfZHJhaW4nLCBzdHJlbmd0aDogMC44NSB9LFxuICAgIF0sXG4gICAgaW52YXNpdmVQb29sOiBbXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdJbnZhc2l2ZSBDYW5lIFRvYWQnLFxuICAgICAgICBzaG9ydE5hbWU6ICdDYW5lIFRvYWQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1RveGljIGludmFkZXIgaG9hcmRpbmcgaW5zZWN0IGFuZCBmcnVpdCByZXNvdXJjZXMgYWNyb3NzIHRoZSB1bmRlcnN0b3J5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBuYW1lOiAnSW52YXNpdmUgRmlyZSBBbnRzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnRmlyZSBBbnRzJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTd2FybWluZyBpbnZhZGVyIHJhaWRpbmcgZmlnIHdhc3BzLCBvcmNoaWRzLCBhbmQgY2Fub3B5IG5lc3RzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG4vKipcbiAqIENvbXB1dGVzIGRpcmVjdCAmIGluZGlyZWN0IGZvb2Qtd2ViIGRlcGVuZGVuY2llcyAodXBzdHJlYW0gJiBkb3duc3RyZWFtIEJGUylcbiAqIHNvIGhvdmVyaW5nL3NlbGVjdGluZyBhbnkgbm9kZSBpbGx1bWluYXRlcyB0aGUgZnVsbCB0cm9waGljIGNhc2NhZGUgSmVuZ2EgY2hhaW4uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQ2FzY2FkZUhpZ2hsaWdodChyb290SWQ6IHN0cmluZywgZWRnZXM6IEZvb2RFZGdlW10pOiBDYXNjYWRlSGlnaGxpZ2h0IHtcbiAgY29uc3QgZGlyZWN0VXBzdHJlYW0gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgZGlyZWN0RG93bnN0cmVhbSA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBpbmRpcmVjdERvd25zdHJlYW0gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgaW5kaXJlY3RVcHN0cmVhbSA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBoaWdobGlnaHRlZEVkZ2VzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cbiAgZm9yIChjb25zdCBlIG9mIGVkZ2VzKSB7XG4gICAgaWYgKGUuZnJvbSA9PT0gcm9vdElkKSB7XG4gICAgICBkaXJlY3REb3duc3RyZWFtLmFkZChlLnRvKTtcbiAgICAgIGhpZ2hsaWdodGVkRWRnZXMuYWRkKGAke2UuZnJvbX0tPiR7ZS50b31gKTtcbiAgICB9XG4gICAgaWYgKGUudG8gPT09IHJvb3RJZCkge1xuICAgICAgZGlyZWN0VXBzdHJlYW0uYWRkKGUuZnJvbSk7XG4gICAgICBoaWdobGlnaHRlZEVkZ2VzLmFkZChgJHtlLmZyb219LT4ke2UudG99YCk7XG4gICAgfVxuICB9XG5cbiAgLy8gQkZTIGRvd25zdHJlYW0gKDIrIGhvcHMpXG4gIGNvbnN0IGRvd25RdWV1ZSA9IEFycmF5LmZyb20oZGlyZWN0RG93bnN0cmVhbSk7XG4gIGNvbnN0IHZpc2l0ZWREb3duID0gbmV3IFNldDxzdHJpbmc+KFtyb290SWQsIC4uLmRpcmVjdERvd25zdHJlYW1dKTtcbiAgd2hpbGUgKGRvd25RdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgY3VyID0gZG93blF1ZXVlLnNoaWZ0KCkhO1xuICAgIGZvciAoY29uc3QgZSBvZiBlZGdlcykge1xuICAgICAgaWYgKGUuZnJvbSA9PT0gY3VyICYmIGUudHlwZSAhPT0gJ2ludmFzaXZlX2RyYWluJykge1xuICAgICAgICBoaWdobGlnaHRlZEVkZ2VzLmFkZChgJHtlLmZyb219LT4ke2UudG99YCk7XG4gICAgICAgIGlmICghdmlzaXRlZERvd24uaGFzKGUudG8pKSB7XG4gICAgICAgICAgdmlzaXRlZERvd24uYWRkKGUudG8pO1xuICAgICAgICAgIGluZGlyZWN0RG93bnN0cmVhbS5hZGQoZS50byk7XG4gICAgICAgICAgZG93blF1ZXVlLnB1c2goZS50byk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBCRlMgdXBzdHJlYW0gKDIrIGhvcHMpXG4gIGNvbnN0IHVwUXVldWUgPSBBcnJheS5mcm9tKGRpcmVjdFVwc3RyZWFtKTtcbiAgY29uc3QgdmlzaXRlZFVwID0gbmV3IFNldDxzdHJpbmc+KFtyb290SWQsIC4uLmRpcmVjdFVwc3RyZWFtXSk7XG4gIHdoaWxlICh1cFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBjdXIgPSB1cFF1ZXVlLnNoaWZ0KCkhO1xuICAgIGZvciAoY29uc3QgZSBvZiBlZGdlcykge1xuICAgICAgaWYgKGUudG8gPT09IGN1ciAmJiBlLnR5cGUgIT09ICdpbnZhc2l2ZV9kcmFpbicpIHtcbiAgICAgICAgaGlnaGxpZ2h0ZWRFZGdlcy5hZGQoYCR7ZS5mcm9tfS0+JHtlLnRvfWApO1xuICAgICAgICBpZiAoIXZpc2l0ZWRVcC5oYXMoZS5mcm9tKSkge1xuICAgICAgICAgIHZpc2l0ZWRVcC5hZGQoZS5mcm9tKTtcbiAgICAgICAgICBpbmRpcmVjdFVwc3RyZWFtLmFkZChlLmZyb20pO1xuICAgICAgICAgIHVwUXVldWUucHVzaChlLmZyb20pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICByb290SWQsXG4gICAgZGlyZWN0VXBzdHJlYW0sXG4gICAgZGlyZWN0RG93bnN0cmVhbSxcbiAgICBpbmRpcmVjdERvd25zdHJlYW0sXG4gICAgaW5kaXJlY3RVcHN0cmVhbSxcbiAgICBoaWdobGlnaHRlZEVkZ2VzLFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2FzY2FkZUhpZ2hsaWdodCxcbiAgR3JpZFRpbGUsXG4gIFNpbVN0YXRlLFxuICBTcGVjaWVzTm9kZSxcbiAgVG9vbE1vZGUsXG4gIFRyb3BoaWNMZXZlbCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR3JpZE1ldHJpY3Mge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgY2VsbFc6IG51bWJlcjtcbiAgY2VsbEg6IG51bWJlcjtcbiAgbm9kZVJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVFJPUEhJQ19DT0xPUlM6IFJlY29yZDxUcm9waGljTGV2ZWwsIHN0cmluZz4gPSB7XG4gIHByb2R1Y2VyOiAnIzJlZTZhNicsXG4gIHBvbGxpbmF0b3I6ICcjZmZkMTY2JyxcbiAgaGVyYml2b3JlOiAnIzRjYzlmMCcsXG4gIGtleXN0b25lOiAnI2M3N2RmZicsXG4gIGludmFzaXZlOiAnI2ZmM2I2YicsXG59O1xuXG5jb25zdCBURVJSQUlOX0ZJTExTOiBSZWNvcmQ8R3JpZFRpbGVbJ3RlcnJhaW4nXSwgc3RyaW5nPiA9IHtcbiAgd2F0ZXI6ICdyZ2JhKDE0LCA0MiwgNjgsIDAuNTYpJyxcbiAgcmVlZjogJ3JnYmEoMTgsIDYyLCA3NCwgMC42MiknLFxuICBmb3Jlc3Q6ICdyZ2JhKDE4LCA0NiwgNDgsIDAuNjIpJyxcbiAgbWVhZG93OiAncmdiYSgyNiwgNTYsIDUwLCAwLjU2KScsXG4gIHJpdmVyOiAncmdiYSgxNiwgNTIsIDgyLCAwLjY2KScsXG4gIGNhbm9weTogJ3JnYmEoMjIsIDQyLCA2NCwgMC42NCknLFxuICB1bmRlcnN0b3J5OiAncmdiYSgyOCwgMzQsIDYyLCAwLjU4KScsXG59O1xuXG5leHBvcnQgY2xhc3MgQmlvbWVSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCByZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIGdldE1ldHJpY3Moc2ltOiBTaW1TdGF0ZSk6IEdyaWRNZXRyaWNzIHtcbiAgICBjb25zdCBjb2xzID0gc2ltLmxldmVsLmNvbHM7XG4gICAgY29uc3Qgcm93cyA9IHNpbS5sZXZlbC5yb3dzO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIG1hcmdpbnMgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSB0b29sIGRvY2tcbiAgICBjb25zdCB0b3BTYWZlID0gdGhpcy5oZWlnaHQgPCA0ODAgPyA2NCA6IDg4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSB0aGlzLmhlaWdodCA8IDQ4MCA/IDc0IDogMTEyO1xuICAgIGNvbnN0IHNpZGVTYWZlID0gdGhpcy53aWR0aCA8IDY4MCA/IDE4IDogNDI7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHRoaXMud2lkdGggLSBzaWRlU2FmZSAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgdGhpcy5oZWlnaHQgLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICBjb25zdCBjZWxsU2l6ZSA9IE1hdGgubWluKGF2YWlsVyAvIChjb2xzICsgMC4zNSksIGF2YWlsSCAvIChyb3dzICsgMC4xNSksIDExNik7XG4gICAgY29uc3QgY2VsbFcgPSBjZWxsU2l6ZSAqIDEuMDQ7XG4gICAgY29uc3QgY2VsbEggPSBjZWxsU2l6ZSAqIDAuOTQ7XG5cbiAgICBjb25zdCB0b3RhbFcgPSBjb2xzICogY2VsbFc7XG4gICAgY29uc3QgdG90YWxIID0gcm93cyAqIGNlbGxIO1xuXG4gICAgY29uc3Qgb3JpZ2luWCA9ICh0aGlzLndpZHRoIC0gdG90YWxXKSAqIDAuNSArIGNlbGxXICogMC41O1xuICAgIGNvbnN0IG9yaWdpblkgPSB0b3BTYWZlICsgKGF2YWlsSCAtIHRvdGFsSCkgKiAwLjUgKyBjZWxsSCAqIDAuNTtcbiAgICBjb25zdCBub2RlUmFkaXVzID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDI2LCBjZWxsU2l6ZSAqIDAuMjU1KSk7XG5cbiAgICByZXR1cm4geyBvcmlnaW5YLCBvcmlnaW5ZLCBjZWxsVywgY2VsbEgsIG5vZGVSYWRpdXMgfTtcbiAgfVxuXG4gIGdyaWRUb1NjcmVlbihzaW06IFNpbVN0YXRlLCBjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIG0/OiBHcmlkTWV0cmljcyk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgbWV0cmljcyA9IG0gPz8gdGhpcy5nZXRNZXRyaWNzKHNpbSk7XG4gICAgY29uc3Qgc3RhZ2dlciA9IChyb3cgJSAyID09PSAxID8gMC4xOCA6IC0wLjE4KSAqIG1ldHJpY3MuY2VsbFc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IG1ldHJpY3Mub3JpZ2luWCArIGNvbCAqIG1ldHJpY3MuY2VsbFcgKyBzdGFnZ2VyLFxuICAgICAgeTogbWV0cmljcy5vcmlnaW5ZICsgcm93ICogbWV0cmljcy5jZWxsSCxcbiAgICB9O1xuICB9XG5cbiAgaGl0VGVzdChcbiAgICBzaW06IFNpbVN0YXRlLFxuICAgIGNsaWVudFg6IG51bWJlcixcbiAgICBjbGllbnRZOiBudW1iZXIsXG4gICk6IHsgbm9kZTogU3BlY2llc05vZGUgfCBudWxsOyB0aWxlOiBHcmlkVGlsZSB8IG51bGwgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0TWV0cmljcyhzaW0pO1xuXG4gICAgLy8gQ2hlY2sgc3BlY2llcyBub2RlcyBmaXJzdCAoZ2VuZXJvdXMgdG91Y2ggcmFkaXVzKVxuICAgIGxldCBiZXN0Tm9kZTogU3BlY2llc05vZGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBtLm5vZGVSYWRpdXMgKiAxLjY1O1xuICAgIGZvciAoY29uc3QgbiBvZiBzaW0ubm9kZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvU2NyZWVuKHNpbSwgbi52aXN1YWxYLCBuLnZpc3VhbFksIG0pO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIHBvcy54LCB5IC0gcG9zLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3ROb2RlID0gbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBjbG9zZXN0IHRpbGVcbiAgICBsZXQgYmVzdFRpbGU6IEdyaWRUaWxlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3RUaWxlRGlzdCA9IE1hdGgubWF4KG0uY2VsbFcsIG0uY2VsbEgpICogMC41ODtcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiBzaW0udGlsZXMpIHtcbiAgICAgIGZvciAoY29uc3QgdCBvZiByb3cpIHtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9TY3JlZW4oc2ltLCB0LmNvbCwgdC5yb3csIG0pO1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcG9zLngsIHkgLSBwb3MueSk7XG4gICAgICAgIGlmIChkIDwgYmVzdFRpbGVEaXN0KSB7XG4gICAgICAgICAgYmVzdFRpbGVEaXN0ID0gZDtcbiAgICAgICAgICBiZXN0VGlsZSA9IHQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4geyBub2RlOiBiZXN0Tm9kZSwgdGlsZTogYmVzdFRpbGUgfTtcbiAgfVxuXG4gIHJlbmRlcihcbiAgICBzaW06IFNpbVN0YXRlLFxuICAgIGR0OiBudW1iZXIsXG4gICAgb3B0czoge1xuICAgICAgaG92ZXJlZE5vZGVJZDogc3RyaW5nIHwgbnVsbDtcbiAgICAgIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICAgICAgaG92ZXJlZFRpbGU6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsO1xuICAgICAgYWN0aXZlVG9vbDogVG9vbE1vZGU7XG4gICAgICBjYXNjYWRlOiBDYXNjYWRlSGlnaGxpZ2h0IHwgbnVsbDtcbiAgICB9LFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIERlZXAgQXRtb3NwaGVyaWMgRGFyay1TbGF0ZS9JbmRpZ28gQmFja2dyb3VuZFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDUsXG4gICAgICA0MCxcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgIE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNzgsXG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsIHNpbS5sZXZlbC5iZ1RpbnQpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC42LCAnIzA5MTAyMCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTA4MTAnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgZ2VvbWV0cmljIGFtYmllbnQgY29uc3RlbGxhdGlvbiBncmlkXG4gICAgdGhpcy5kcmF3QmFja2Ryb3BHcmlkKGN0eCwgc2ltLmxldmVsLmFjY2VudENvbG9yKTtcblxuICAgIGNvbnN0IG0gPSB0aGlzLmdldE1ldHJpY3Moc2ltKTtcblxuICAgIC8vIDIuIEJpb21lIEdyaWQgVGlsZXNcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiBzaW0udGlsZXMpIHtcbiAgICAgIGZvciAoY29uc3QgdGlsZSBvZiByb3cpIHtcbiAgICAgICAgY29uc3QgaXNIb3ZlcmVkID1cbiAgICAgICAgICBvcHRzLmhvdmVyZWRUaWxlPy5jb2wgPT09IHRpbGUuY29sICYmIG9wdHMuaG92ZXJlZFRpbGU/LnJvdyA9PT0gdGlsZS5yb3c7XG4gICAgICAgIHRoaXMuZHJhd1RpbGUoY3R4LCBzaW0sIHRpbGUsIG0sIGlzSG92ZXJlZCwgb3B0cy5hY3RpdmVUb29sKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBNaWdyYXRpb24gV2F2ZSBUcmFpbHNcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHNpbS5taWdyYXRpb25UcmFpbHMpIHtcbiAgICAgIHRoaXMuZHJhd01pZ3JhdGlvblRyYWlsKGN0eCwgc2ltLCB0ciwgbSk7XG4gICAgfVxuXG4gICAgLy8gNC4gRm9vZCBXZWIgRGVwZW5kZW5jeSBFZGdlc1xuICAgIHRoaXMuZHJhd0VkZ2VzKGN0eCwgc2ltLCBtLCBvcHRzLmNhc2NhZGUpO1xuXG4gICAgLy8gNS4gU3BlY2llcyBOb2Rlc1xuICAgIGNvbnN0IGZvY3VzSWQgPSBvcHRzLmhvdmVyZWROb2RlSWQgPz8gb3B0cy5zZWxlY3RlZE5vZGVJZDtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBjb25zdCBpc0ZvY3VzZWQgPSBub2RlLmlkID09PSBmb2N1c0lkO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IG5vZGUuaWQgPT09IG9wdHMuc2VsZWN0ZWROb2RlSWQ7XG4gICAgICB0aGlzLmRyYXdOb2RlKGN0eCwgc2ltLCBub2RlLCBtLCB7XG4gICAgICAgIGlzRm9jdXNlZCxcbiAgICAgICAgaXNTZWxlY3RlZCxcbiAgICAgICAgYWN0aXZlVG9vbDogb3B0cy5hY3RpdmVUb29sLFxuICAgICAgICBjYXNjYWRlOiBvcHRzLmNhc2NhZGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBQYXJ0aWNsZXMgJiBGbG9hdGluZyBMYWJlbHNcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4LCBzaW0sIG0pO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wR3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMTY1LCAyNTUsIDAuMDQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDY0O1xuICAgIGZvciAobGV0IHggPSAodGhpcy50aW1lICogNCkgJSBzdGVwOyB4IDwgdGhpcy53aWR0aDsgeCArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB0aGlzLmhlaWdodCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAodGhpcy50aW1lICogMikgJSBzdGVwOyB5IDwgdGhpcy5oZWlnaHQ7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU29mdCBhbWJpZW50IGJpb21lIGF1cmEgZ2xvd1xuICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC4yNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC4zLFxuICAgICAgMTAsXG4gICAgICB0aGlzLndpZHRoICogMC4yNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC4zLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNDUsXG4gICAgKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLCBgJHthY2NlbnR9MTRgKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAndHJhbnNwYXJlbnQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaWxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogU2ltU3RhdGUsXG4gICAgdGlsZTogR3JpZFRpbGUsXG4gICAgbTogR3JpZE1ldHJpY3MsXG4gICAgaXNIb3ZlcmVkOiBib29sZWFuLFxuICAgIGFjdGl2ZVRvb2w6IFRvb2xNb2RlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHNpbSwgdGlsZS5jb2wsIHRpbGUucm93LCBtKTtcbiAgICBjb25zdCByeCA9IG0uY2VsbFcgKiAwLjQ1NTtcbiAgICBjb25zdCByeSA9IG0uY2VsbEggKiAwLjQ1NTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy50cmFjZUhleFBhdGgoY3R4LCB4LCB5LCByeCwgcnkpO1xuXG4gICAgLy8gQmFzZSBmaWxsXG4gICAgbGV0IGZpbGwgPSBURVJSQUlOX0ZJTExTW3RpbGUudGVycmFpbl07XG4gICAgbGV0IHN0cm9rZSA9ICdyZ2JhKDExMCwgMTc1LCAyNTUsIDAuMTgpJztcbiAgICBsZXQgbGluZVdpZHRoID0gMS4yNTtcblxuICAgIGlmICh0aWxlLnN0YXRlID09PSAnZnJhZ21lbnRlZCcpIHtcbiAgICAgIGZpbGwgPSAncmdiYSg0MiwgMjIsIDI2LCAwLjcyKSc7XG4gICAgICBzdHJva2UgPSAncmdiYSgyNTUsIDE1OSwgMjgsIDAuNjIpJztcbiAgICAgIGxpbmVXaWR0aCA9IDEuODtcbiAgICB9IGVsc2UgaWYgKHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZV93YXJuJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxMik7XG4gICAgICBmaWxsID0gYHJnYmEoOTIsIDM2LCAxOCwgJHswLjQ1ICsgcHVsc2UgKiAwLjN9KWA7XG4gICAgICBzdHJva2UgPSBgcmdiYSgyNTUsIDE4MCwgNTAsICR7MC42NSArIHB1bHNlICogMC4zNX0pYDtcbiAgICAgIGxpbmVXaWR0aCA9IDIuMjtcbiAgICB9IGVsc2UgaWYgKHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZScpIHtcbiAgICAgIGNvbnN0IGZsaWNrZXIgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxNiArIHRpbGUuY29sICogMik7XG4gICAgICBmaWxsID0gYHJnYmEoMTQ1LCAzOCwgMTYsICR7MC42ICsgZmxpY2tlciAqIDAuMjR9KWA7XG4gICAgICBzdHJva2UgPSAnI2ZmNmIyYic7XG4gICAgICBsaW5lV2lkdGggPSAyLjQ7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGZpbGw7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2U7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxpbmVXaWR0aDtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGcmFnbWVudGVkIGNyYWNrIHBhdHRlcm5cbiAgICBpZiAodGlsZS5zdGF0ZSA9PT0gJ2ZyYWdtZW50ZWQnKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE1OSwgMjgsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHggLSByeCAqIDAuNDUsIHkgLSByeSAqIDAuMik7XG4gICAgICBjdHgubGluZVRvKHggLSByeCAqIDAuMDUsIHkgKyByeSAqIDAuMDgpO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgcnggKiAwLjQsIHkgLSByeSAqIDAuMjUpO1xuICAgICAgY3R4Lm1vdmVUbyh4IC0gcnggKiAwLjA1LCB5ICsgcnkgKiAwLjA4KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIHJ4ICogMC4xMiwgeSArIHJ5ICogMC40NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gV2lsZGZpcmUgZ2xvd2luZyBjb3JlXG4gICAgaWYgKHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZScpIHtcbiAgICAgIGNvbnN0IGZpcmVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHgsIHksIDIsIHgsIHksIHJ4ICogMC44NSk7XG4gICAgICBmaXJlR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjAsIDkwLCAwLjU4KScpO1xuICAgICAgZmlyZUdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI1NSwgOTIsIDI4LCAwLjM4KScpO1xuICAgICAgZmlyZUdyYWQuYWRkQ29sb3JTdG9wKDEsICd0cmFuc3BhcmVudCcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZpcmVHcmFkO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBCcmlkZ2UgdG9vbCB0YXJnZXQgcmluZyBvbiBkYW1hZ2VkIHRpbGVzXG4gICAgaWYgKGFjdGl2ZVRvb2wgPT09ICdicmlkZ2UnICYmIHRpbGUuc3RhdGUgIT09ICdoZWFsdGh5Jykge1xuICAgICAgY29uc3QgcCA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy50aW1lICogNyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg3NiwgMjAxLCAyNDAsICR7cH0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIHRoaXMudHJhY2VIZXhQYXRoKGN0eCwgeCwgeSwgcnggKiAwLjg2LCByeSAqIDAuODYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICB9XG5cbiAgICAvLyBIb3ZlciBoaWdobGlnaHRcbiAgICBpZiAoaXNIb3ZlcmVkKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjAsIDI0MiwgMjU1LCAwLjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgdGhpcy50cmFjZUhleFBhdGgoY3R4LCB4LCB5LCByeCAqIDAuOTYsIHJ5ICogMC45Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUmVjZW50IGJyaWRnZSBnbG93XG4gICAgaWYgKHRpbGUuaGlnaGxpZ2h0UHVsc2UgPiAwKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSg3NiwgMjAxLCAyNDAsICR7dGlsZS5oaWdobGlnaHRQdWxzZX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgdGhpcy50cmFjZUhleFBhdGgoY3R4LCB4LCB5LCByeCwgcnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNlSGV4UGF0aChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcng6IG51bWJlcixcbiAgICByeTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgLyAzKSAqIGkgLSBNYXRoLlBJIC8gNjtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiByeDtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiByeTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWRnZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBTaW1TdGF0ZSxcbiAgICBtOiBHcmlkTWV0cmljcyxcbiAgICBjYXNjYWRlOiBDYXNjYWRlSGlnaGxpZ2h0IHwgbnVsbCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZU1hcCA9IG5ldyBNYXA8c3RyaW5nLCBTcGVjaWVzTm9kZT4oKTtcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSBub2RlTWFwLnNldChuLmlkLCBuKTtcblxuICAgIGZvciAoY29uc3QgZWRnZSBvZiBzaW0uZWRnZXMpIHtcbiAgICAgIGNvbnN0IGZyb20gPSBub2RlTWFwLmdldChlZGdlLmZyb20pO1xuICAgICAgY29uc3QgdG8gPSBub2RlTWFwLmdldChlZGdlLnRvKTtcbiAgICAgIGlmICghZnJvbSB8fCAhdG8pIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwMCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHNpbSwgZnJvbS52aXN1YWxYLCBmcm9tLnZpc3VhbFksIG0pO1xuICAgICAgY29uc3QgcDEgPSB0aGlzLmdyaWRUb1NjcmVlbihzaW0sIHRvLnZpc3VhbFgsIHRvLnZpc3VhbFksIG0pO1xuXG4gICAgICBjb25zdCBlZGdlS2V5ID0gYCR7ZWRnZS5mcm9tfS0+JHtlZGdlLnRvfWA7XG4gICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID0gY2FzY2FkZSA/IGNhc2NhZGUuaGlnaGxpZ2h0ZWRFZGdlcy5oYXMoZWRnZUtleSkgOiBmYWxzZTtcbiAgICAgIGNvbnN0IGlzRGlyZWN0ID1cbiAgICAgICAgY2FzY2FkZSAmJiAoZWRnZS5mcm9tID09PSBjYXNjYWRlLnJvb3RJZCB8fCBlZGdlLnRvID09PSBjYXNjYWRlLnJvb3RJZCk7XG4gICAgICBjb25zdCBkaW1tZWQgPSBjYXNjYWRlICE9PSBudWxsICYmICFpc0hpZ2hsaWdodGVkO1xuXG4gICAgICAvLyBRdWFkcmF0aWMgY3VydmUgY29udHJvbCBwb2ludCBmb3Igb3JnYW5pYyB3b3ZlbiB3ZWIgZmVlbFxuICAgICAgY29uc3QgbXggPSAocDAueCArIHAxLngpICogMC41O1xuICAgICAgY29uc3QgbXkgPSAocDAueSArIHAxLnkpICogMC41O1xuICAgICAgY29uc3QgZHggPSBwMS54IC0gcDAueDtcbiAgICAgIGNvbnN0IGR5ID0gcDEueSAtIHAwLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICBjb25zdCBjdXJ2ZU9mZnNldCA9IE1hdGgubWluKDI2LCBkaXN0ICogMC4xMikgKiAoZWRnZS50eXBlID09PSAna2V5c3RvbmVfY29udHJvbCcgPyAtMS4yIDogMSk7XG4gICAgICBjb25zdCBjeCA9IG14IC0gKGR5IC8gZGlzdCkgKiBjdXJ2ZU9mZnNldDtcbiAgICAgIGNvbnN0IGN5ID0gbXkgKyAoZHggLyBkaXN0KSAqIGN1cnZlT2Zmc2V0O1xuXG4gICAgICBsZXQgY29sb3IgPSAnIzRjYzlmMCc7XG4gICAgICBpZiAoZWRnZS50eXBlID09PSAnaW52YXNpdmVfZHJhaW4nKSBjb2xvciA9ICcjZmYzYjZiJztcbiAgICAgIGVsc2UgaWYgKGVkZ2UudHlwZSA9PT0gJ211dHVhbGlzbScpIGNvbG9yID0gJyNmZmQxNjYnO1xuICAgICAgZWxzZSBpZiAoZWRnZS50eXBlID09PSAna2V5c3RvbmVfY29udHJvbCcpIGNvbG9yID0gJyNjNzdkZmYnO1xuICAgICAgZWxzZSBpZiAoZnJvbS50cm9waGljID09PSAncHJvZHVjZXInKSBjb2xvciA9ICcjMmVlNmE2JztcblxuICAgICAgY29uc3QgYnJva2VuID0gZnJvbS5jb2xsYXBzZWQgfHwgdG8uY29sbGFwc2VkO1xuICAgICAgY29uc3QgYWxwaGEgPSBkaW1tZWQgPyAwLjEgOiBicm9rZW4gPyAwLjIyIDogaXNEaXJlY3QgPyAwLjkyIDogaXNIaWdobGlnaHRlZCA/IDAuNzIgOiAwLjM2O1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSwgcDEueCwgcDEueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzRGlyZWN0ID8gMy4wIDogaXNIaWdobGlnaHRlZCA/IDIuMiA6IDEuNTU7XG5cbiAgICAgIGlmIChlZGdlLnR5cGUgPT09ICdrZXlzdG9uZV9jb250cm9sJyB8fCAoaXNIaWdobGlnaHRlZCAmJiAhaXNEaXJlY3QpKSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNV0pO1xuICAgICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogMjQ7XG4gICAgICB9IGVsc2UgaWYgKGVkZ2UudHlwZSA9PT0gJ2ludmFzaXZlX2RyYWluJykge1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMudGltZSAqIDM0O1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNEaXJlY3QpIHtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBBbmltYXRlZCBlbmVyZ3kgcHVsc2UgZG90IHRyYXZlbGluZyBhbG9uZyBoZWFsdGh5IGVkZ2VzXG4gICAgICBpZiAoIWJyb2tlbiAmJiAhZGltbWVkKSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gZWRnZS50eXBlID09PSAnaW52YXNpdmVfZHJhaW4nID8gMC43NSA6IDAuNDI7XG4gICAgICAgIGNvbnN0IHQgPSAodGhpcy50aW1lICogc3BlZWQgKyAoZnJvbS5jb2wgKiAwLjE5ICsgdG8ucm93ICogMC4yNykpICUgMTtcbiAgICAgICAgY29uc3QgaW52VCA9IDEgLSB0O1xuICAgICAgICBjb25zdCBweCA9IGludlQgKiBpbnZUICogcDAueCArIDIgKiBpbnZUICogdCAqIGN4ICsgdCAqIHQgKiBwMS54O1xuICAgICAgICBjb25zdCBweSA9IGludlQgKiBpbnZUICogcDAueSArIDIgKiBpbnZUICogdCAqIGN5ICsgdCAqIHQgKiBwMS55O1xuXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIGlzRGlyZWN0ID8gMy44IDogMi42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gaXNEaXJlY3QgPyAxIDogMC43ODtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdOb2RlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogU2ltU3RhdGUsXG4gICAgbm9kZTogU3BlY2llc05vZGUsXG4gICAgbTogR3JpZE1ldHJpY3MsXG4gICAgb3B0czoge1xuICAgICAgaXNGb2N1c2VkOiBib29sZWFuO1xuICAgICAgaXNTZWxlY3RlZDogYm9vbGVhbjtcbiAgICAgIGFjdGl2ZVRvb2w6IFRvb2xNb2RlO1xuICAgICAgY2FzY2FkZTogQ2FzY2FkZUhpZ2hsaWdodCB8IG51bGw7XG4gICAgfSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmdyaWRUb1NjcmVlbihzaW0sIG5vZGUudmlzdWFsWCwgbm9kZS52aXN1YWxZLCBtKTtcbiAgICBjb25zdCBiYXNlUiA9IG5vZGUuaXNLZXlzdG9uZSA/IG0ubm9kZVJhZGl1cyAqIDEuMTIgOiBtLm5vZGVSYWRpdXM7XG4gICAgY29uc3QgcHVsc2UgPSBNYXRoLnNpbihub2RlLnB1bHNlUGhhc2UpICogKG5vZGUuaGVhbHRoIDwgNDAgJiYgIW5vZGUuY29sbGFwc2VkID8gMi4yIDogMS4xKTtcbiAgICBjb25zdCByID0gYmFzZVIgKyAob3B0cy5pc0ZvY3VzZWQgPyAzIDogMCkgKyBwdWxzZSAqIDAuNTtcbiAgICBjb25zdCBjb2xvciA9IFRST1BISUNfQ09MT1JTW25vZGUudHJvcGhpY107XG5cbiAgICBjb25zdCBpc0luQ2FzY2FkZSA9XG4gICAgICBvcHRzLmNhc2NhZGUgJiZcbiAgICAgIChvcHRzLmNhc2NhZGUucm9vdElkID09PSBub2RlLmlkIHx8XG4gICAgICAgIG9wdHMuY2FzY2FkZS5kaXJlY3RVcHN0cmVhbS5oYXMobm9kZS5pZCkgfHxcbiAgICAgICAgb3B0cy5jYXNjYWRlLmRpcmVjdERvd25zdHJlYW0uaGFzKG5vZGUuaWQpIHx8XG4gICAgICAgIG9wdHMuY2FzY2FkZS5pbmRpcmVjdERvd25zdHJlYW0uaGFzKG5vZGUuaWQpIHx8XG4gICAgICAgIG9wdHMuY2FzY2FkZS5pbmRpcmVjdFVwc3RyZWFtLmhhcyhub2RlLmlkKSk7XG4gICAgY29uc3QgZGltbWVkID0gb3B0cy5jYXNjYWRlICE9PSBudWxsICYmICFpc0luQ2FzY2FkZTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gZGltbWVkID8gMC4zNSA6IDEuMDtcblxuICAgIC8vIEtleXN0b25lIHJhZGlhbnQgb3V0ZXIgaGFsb1xuICAgIGlmIChub2RlLmlzS2V5c3RvbmUgJiYgIW5vZGUuY29sbGFwc2VkKSB7XG4gICAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHgsIHksIHIgKiAwLjQsIHgsIHksIHIgKiAxLjkpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMDksIDEwMiwgMC4zMiknKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoMTk5LCAxMjUsIDI1NSwgMC4xNiknKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICd0cmFuc3BhcmVudCcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHIgKiAxLjksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gVG9vbCB0YXJnZXQgaW52aXRhdGlvbiByaW5nXG4gICAgY29uc3QgdmFsaWRSZXdpbGQgPSBvcHRzLmFjdGl2ZVRvb2wgPT09ICdyZXdpbGQnICYmIG5vZGUudHJvcGhpYyAhPT0gJ2ludmFzaXZlJztcbiAgICBjb25zdCB2YWxpZFB1cmdlID0gb3B0cy5hY3RpdmVUb29sID09PSAncHVyZ2UnICYmIG5vZGUudHJvcGhpYyA9PT0gJ2ludmFzaXZlJztcbiAgICBpZiAodmFsaWRSZXdpbGQgfHwgdmFsaWRQdXJnZSkge1xuICAgICAgY29uc3QgcmluZ0FscGhhID0gMC40NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA3KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHZhbGlkUHVyZ2VcbiAgICAgICAgPyBgcmdiYSgyNTUsIDU5LCAxMDcsICR7cmluZ0FscGhhfSlgXG4gICAgICAgIDogYHJnYmEoNDYsIDIzMCwgMTY2LCAke3JpbmdBbHBoYX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHIgKyA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0aW9uIG9yIENhc2NhZGUgcm9sZSByaW5nXG4gICAgaWYgKG9wdHMuaXNTZWxlY3RlZCB8fCBvcHRzLmlzRm9jdXNlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgciArIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2UgaWYgKG9wdHMuY2FzY2FkZSAmJiBvcHRzLmNhc2NhZGUuaW5kaXJlY3REb3duc3RyZWFtLmhhcyhub2RlLmlkKSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxNTksIDI4LCAwLjc4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHIgKyA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIFN0YXJ2aW5nIHdhcm5pbmcgcHVsc2VcbiAgICBpZiAoIW5vZGUuY29sbGFwc2VkICYmIG5vZGUudHJvcGhpYyAhPT0gJ2ludmFzaXZlJyAmJiBub2RlLmZvb2RTdXBwbHkgPCAzOCkge1xuICAgICAgY29uc3Qgd2FybkFscGhhID0gMC4zNSArIDAuNTUgKiBNYXRoLmFicyhNYXRoLnNpbih0aGlzLnRpbWUgKiA4KSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDU5LCAxMDcsICR7d2FybkFscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHIgKyA3ICsgTWF0aC5zaW4odGhpcy50aW1lICogOCkgKiAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIHJpbmcgd2hlbiByZWNlbnRseSByZXdpbGRlZFxuICAgIGlmIChub2RlLnNoaWVsZFRpbWVyID4gMCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDYsIDIzMCwgMTY2LCAwLjc1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgciArIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEdlb21ldHJpYyBUcm9waGljIFNoYXBlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMudHJhY2VUcm9waGljU2hhcGUoY3R4LCBub2RlLnRyb3BoaWMsIHgsIHksIHIpO1xuICAgIGlmIChub2RlLmNvbGxhcHNlZCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMiwgMzgsIDAuODUpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTUsIDE3NiwgMjA5LCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gbm9kZS5pc0tleXN0b25lID8gMTggOiAxMjtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBkMTcyYyc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBJbm5lciB2aWJyYW50IHRyYW5zbHVjZW50IGZpbGwgc2NhbGVkIGJ5IGhlYWx0aFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5jbGlwKCk7XG4gICAgICBjb25zdCBmaWxsSCA9IChyICogMikgKiAobm9kZS5oZWFsdGggLyAxMDApO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh4LCB5ICsgciwgeCwgeSAtIHIpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYCR7Y29sb3J9Y2NgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGAke2NvbG9yfTU1YCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCh4IC0gciAtIDIsIHkgKyByIC0gZmlsbEgsIHIgKiAyICsgNCwgZmlsbEggKyAyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG5vZGUuaXNLZXlzdG9uZSA/ICcjZmZkMTY2JyA6IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IG5vZGUuaXNLZXlzdG9uZSA/IDIuNiA6IDIuMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICB9XG5cbiAgICAvLyBLZXlzdG9uZSBTdGFyIGVtYmxlbSBpbnNpZGUgbm9kZVxuICAgIGlmIChub2RlLmlzS2V5c3RvbmUpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBub2RlLmNvbGxhcHNlZCA/ICdyZ2JhKDI1NSwyMDksMTAyLDAuMzUpJyA6ICcjZmZmM2M0JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQociAqIDAuNzgpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdTI2MDUnLCB4LCB5ICsgMSk7XG4gICAgfSBlbHNlIGlmIChub2RlLnRyb3BoaWMgPT09ICdpbnZhc2l2ZScpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDFkYyc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLnJvdW5kKHIgKiAwLjcyKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnIScsIHgsIHkgLSAxKTtcbiAgICB9XG5cbiAgICAvLyBDaXJjdWxhciBIZWFsdGggQXJjIGFyb3VuZCBub2RlXG4gICAgaWYgKCFub2RlLmNvbGxhcHNlZCkge1xuICAgICAgY29uc3QgYXJjUiA9IHIgKyAzLjU7XG4gICAgICBjb25zdCBzdGFydEEgPSAtTWF0aC5QSSAqIDAuNTtcbiAgICAgIGNvbnN0IGVuZEEgPSBzdGFydEEgKyBNYXRoLlBJICogMiAqIChub2RlLmhlYWx0aCAvIDEwMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIGFyY1IsIHN0YXJ0QSwgZW5kQSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICBub2RlLnRyb3BoaWMgPT09ICdpbnZhc2l2ZSdcbiAgICAgICAgICA/ICcjZmYzYjZiJ1xuICAgICAgICAgIDogbm9kZS5oZWFsdGggPCAzNVxuICAgICAgICAgICAgPyAnI2ZmM2I2YidcbiAgICAgICAgICAgIDogbm9kZS5oZWFsdGggPCA2MFxuICAgICAgICAgICAgICA/ICcjZmZkMTY2J1xuICAgICAgICAgICAgICA6ICcjMmVlNmE2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgU3BlY2llcyBTaG9ydC1OYW1lIExhYmVsIFBpbGwgYmVuZWF0aCBub2RlXG4gICAgY29uc3QgbGFiZWxZID0geSArIHIgKyAxNTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHt0aGlzLndpZHRoIDwgNzYwID8gMTAgOiAxMX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCBsYWJlbFRleHQgPSBub2RlLmNvbGxhcHNlZCA/IGAke25vZGUuc2hvcnROYW1lfSAoMCUpYCA6IG5vZGUuc2hvcnROYW1lO1xuICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsVGV4dCkud2lkdGg7XG4gICAgY29uc3QgcGFkWCA9IDY7XG4gICAgY29uc3QgcGlsbFcgPSB0ZXh0VyArIHBhZFggKiAyO1xuICAgIGNvbnN0IHBpbGxIID0gMTY7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTIsIDI0LCAwLjg0KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCAtIHBpbGxXICogMC41LCBsYWJlbFkgLSBwaWxsSCAqIDAuNSwgcGlsbFcsIHBpbGxILCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IG5vZGUuaXNLZXlzdG9uZSA/ICdyZ2JhKDI1NSwgMjA5LCAxMDIsIDAuNTUpJyA6ICdyZ2JhKDEyMCwgMTc1LCAyNTUsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gbm9kZS5jb2xsYXBzZWRcbiAgICAgID8gJyNmZjhhYTgnXG4gICAgICA6IG5vZGUudHJvcGhpYyA9PT0gJ2ludmFzaXZlJ1xuICAgICAgICA/ICcjZmY5ZWI1J1xuICAgICAgICA6ICcjZWRmNGZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIHgsIGxhYmVsWSArIDAuNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmFjZVRyb3BoaWNTaGFwZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0cm9waGljOiBUcm9waGljTGV2ZWwsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIHN3aXRjaCAodHJvcGhpYykge1xuICAgICAgY2FzZSAncHJvZHVjZXInOlxuICAgICAgICAvLyBIZXhhZ29uXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYSA9IChNYXRoLlBJIC8gMykgKiBpIC0gTWF0aC5QSSAvIDI7XG4gICAgICAgICAgY29uc3QgcHggPSB4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgICAgIGNvbnN0IHB5ID0geSArIE1hdGguc2luKGEpICogcjtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwb2xsaW5hdG9yJzpcbiAgICAgICAgLy8gRGlhbW9uZFxuICAgICAgICBjdHgubW92ZVRvKHgsIHkgLSByICogMS4xMik7XG4gICAgICAgIGN0eC5saW5lVG8oeCArIHIgKiAxLjAyLCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyh4LCB5ICsgciAqIDEuMTIpO1xuICAgICAgICBjdHgubGluZVRvKHggLSByICogMS4wMiwgeSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdoZXJiaXZvcmUnOlxuICAgICAgICAvLyBDaXJjbGVcbiAgICAgICAgY3R4LmFyYyh4LCB5LCByICogMC45NiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2tleXN0b25lJzpcbiAgICAgICAgLy8gQ3Jvd25lZCBQZW50YWdvblxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDUgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgICBjb25zdCBweCA9IHggKyBNYXRoLmNvcyhhKSAqIHIgKiAxLjA4O1xuICAgICAgICAgIGNvbnN0IHB5ID0geSArIE1hdGguc2luKGEpICogciAqIDEuMDg7XG4gICAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgICAgfVxuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnaW52YXNpdmUnOlxuICAgICAgICAvLyBTcGlreSBJbnZlcnRlZCBUcmlhbmdsZVxuICAgICAgICBjdHgubW92ZVRvKHggLSByICogMS4wNSwgeSAtIHIgKiAwLjc4KTtcbiAgICAgICAgY3R4LmxpbmVUbyh4ICsgciAqIDEuMDUsIHkgLSByICogMC43OCk7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgeSArIHIgKiAxLjE1KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaWdyYXRpb25UcmFpbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IFNpbVN0YXRlLFxuICAgIHRyOiBTaW1TdGF0ZVsnbWlncmF0aW9uVHJhaWxzJ11bbnVtYmVyXSxcbiAgICBtOiBHcmlkTWV0cmljcyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcDAgPSB0aGlzLmdyaWRUb1NjcmVlbihzaW0sIHRyLmZyb21Db2wsIHRyLmZyb21Sb3csIG0pO1xuICAgIGNvbnN0IHAxID0gdGhpcy5ncmlkVG9TY3JlZW4oc2ltLCB0ci50b0NvbCwgdHIudG9Sb3csIG0pO1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHRyLnByb2dyZXNzKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdHIuY29sb3I7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGEgKiAwLjg1O1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgIGN0eC5saW5lVG8ocDEueCwgcDEueSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBTaW1TdGF0ZSwgbTogR3JpZE1ldHJpY3MpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9TY3JlZW4oc2ltLCBwLngsIHAueSwgbSk7XG4gICAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHQ7XG4gICAgICBpZiAocC5raW5kID09PSAncmluZycpIHtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gbS5ub2RlUmFkaXVzICogKDEgKyAoMSAtIHQpICogMS42KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5jb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSAqIHQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3RleHQnICYmIHAudGV4dCkge1xuICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtwLnNpemV9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwNDA5MTQnO1xuICAgICAgICBjdHguZmlsbFRleHQocC50ZXh0LCBwb3MueCArIDEsIHBvcy55ICsgMSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgICBjdHguZmlsbFRleHQocC50ZXh0LCBwb3MueCwgcG9zLnkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcC5zaXplICogdCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCSU9NRV9MRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7XG4gIEZvb2RFZGdlLFxuICBHcmlkVGlsZSxcbiAgU2ltU3RhdGUsXG4gIFNwZWNpZXNOb2RlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU2Z4TmFtZSB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgQUNUSU9OX0NPU1RTID0ge1xuICByZXdpbGQ6IDIwLFxuICByZXZpdmU6IDMwLFxuICBwdXJnZTogMjUsXG4gIGJyaWRnZTogMTUsXG4gIGRvdXNlOiAyMCxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25TZng/OiAobmFtZTogU2Z4TmFtZSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVNpbVN0YXRlKGxldmVsSW5kZXg6IG51bWJlciwgc2NyZWVuOiBTaW1TdGF0ZVsnc2NyZWVuJ10gPSAncGxheWluZycpOiBTaW1TdGF0ZSB7XG4gIGNvbnN0IHNhZmVJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihCSU9NRV9MRVZFTFMubGVuZ3RoIC0gMSwgbGV2ZWxJbmRleCkpO1xuICBjb25zdCBsZXZlbCA9IEJJT01FX0xFVkVMU1tzYWZlSWR4XTtcblxuICBjb25zdCB0aWxlczogR3JpZFRpbGVbXVtdID0gW107XG4gIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgY29uc3Qgcm93VGlsZXM6IEdyaWRUaWxlW10gPSBbXTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgY29uc3QgdGVycmFpbiA9IGxldmVsLnRpbGVUZXJyYWluc1tyXT8uW2NdID8/ICdtZWFkb3cnO1xuICAgICAgcm93VGlsZXMucHVzaCh7XG4gICAgICAgIGNvbDogYyxcbiAgICAgICAgcm93OiByLFxuICAgICAgICB0ZXJyYWluLFxuICAgICAgICBzdGF0ZTogJ2hlYWx0aHknLFxuICAgICAgICBzdGF0ZVRpbWVyOiAwLFxuICAgICAgICBoaWdobGlnaHRQdWxzZTogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aWxlcy5wdXNoKHJvd1RpbGVzKTtcbiAgfVxuXG4gIGZvciAoY29uc3QgZnJhZyBvZiBsZXZlbC5pbml0aWFsRnJhZ21lbnRlZCkge1xuICAgIGlmICh0aWxlc1tmcmFnLnJvd10/LltmcmFnLmNvbF0pIHtcbiAgICAgIHRpbGVzW2ZyYWcucm93XVtmcmFnLmNvbF0uc3RhdGUgPSAnZnJhZ21lbnRlZCc7XG4gICAgfVxuICB9XG5cbiAgY29uc3Qgbm9kZXM6IFNwZWNpZXNOb2RlW10gPSBsZXZlbC5zcGVjaWVzLm1hcCgodHBsLCBpZHgpID0+ICh7XG4gICAgLi4udHBsLFxuICAgIGhlYWx0aDogdHBsLmluaXRpYWxIZWFsdGgsXG4gICAgZm9vZFN1cHBseTogODUsXG4gICAgc3RhcnZlVGltZXI6IDAsXG4gICAgc2hpZWxkVGltZXI6IDAsXG4gICAgcHVsc2VQaGFzZTogaWR4ICogMC45LFxuICAgIGNvbGxhcHNlZDogZmFsc2UsXG4gICAgbWlncmF0aW5nOiBmYWxzZSxcbiAgICB2aXN1YWxYOiB0cGwuY29sLFxuICAgIHZpc3VhbFk6IHRwbC5yb3csXG4gIH0pKTtcblxuICBjb25zdCBlZGdlczogRm9vZEVkZ2VbXSA9IGxldmVsLmVkZ2VzLm1hcCgoZSkgPT4gKHsgLi4uZSB9KSk7XG5cbiAgY29uc3Qgc2ltOiBTaW1TdGF0ZSA9IHtcbiAgICBsZXZlbEluZGV4OiBzYWZlSWR4LFxuICAgIGxldmVsLFxuICAgIHRpbGVzLFxuICAgIG5vZGVzLFxuICAgIGVkZ2VzLFxuICAgIHJwOiBsZXZlbC5zdGFydGluZ1JwLFxuICAgIG1heFJwOiAxMDAsXG4gICAgZWxhcHNlZDogMCxcbiAgICBiaW9kaXZlcnNpdHk6IDgyLFxuICAgIHNjb3JlOiAwLFxuICAgIGludmFzaXZlc0NsZWFyZWQ6IDAsXG4gICAgdGlsZXNCcmlkZ2VkOiAwLFxuICAgIHJld2lsZHNVc2VkOiAwLFxuICAgIG1pZ3JhdGlvbnNDb3VudDogMCxcbiAgICB3aWxkZmlyZVRpbWVyOiBsZXZlbC53aWxkZmlyZUludGVydmFsID4gMCA/IGxldmVsLndpbGRmaXJlSW50ZXJ2YWwgKiAwLjY1IDogOTk5OSxcbiAgICBpbnZhc2l2ZVRpbWVyOiBsZXZlbC5pbnZhc2l2ZUludGVydmFsICogMC44LFxuICAgIGludmFzaXZlQ291bnRlcjogMSxcbiAgICBjYXNjYWRlV2FybmluZ0Nvb2xkb3duOiAwLFxuICAgIHBhcnRpY2xlczogW10sXG4gICAgbWlncmF0aW9uVHJhaWxzOiBbXSxcbiAgICBiYW5uZXI6IG51bGwsXG4gICAgY29sbGFwc2VSZWFzb246ICcnLFxuICAgIHNjcmVlbixcbiAgfTtcblxuICBzaW0uYmlvZGl2ZXJzaXR5ID0gY29tcHV0ZUJpb2RpdmVyc2l0eShzaW0pO1xuICByZXR1cm4gc2ltO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJpb2RpdmVyc2l0eShzaW06IFNpbVN0YXRlKTogbnVtYmVyIHtcbiAgbGV0IHdlaWdodGVkU3VtID0gMDtcbiAgbGV0IHRvdGFsV2VpZ2h0ID0gMDtcbiAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykge1xuICAgIGlmIChuLnRyb3BoaWMgPT09ICdpbnZhc2l2ZScpIGNvbnRpbnVlO1xuICAgIGNvbnN0IHcgPSBuLmlzS2V5c3RvbmUgPyAxLjY1IDogMS4wO1xuICAgIHdlaWdodGVkU3VtICs9IE1hdGgubWF4KDAsIG4uaGVhbHRoKSAqIHc7XG4gICAgdG90YWxXZWlnaHQgKz0gMTAwICogdztcbiAgfVxuICBpZiAodG90YWxXZWlnaHQgPD0gMCkgcmV0dXJuIDA7XG4gIHJldHVybiBNYXRoLnJvdW5kKCh3ZWlnaHRlZFN1bSAvIHRvdGFsV2VpZ2h0KSAqIDEwMCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRCYW5uZXIoc2ltOiBTaW1TdGF0ZSwgdGV4dDogc3RyaW5nLCB0b25lOiAnd2FybicgfCAnZGFuZ2VyJyB8ICdnb29kJywgZHVyYXRpb24gPSA0LjApOiB2b2lkIHtcbiAgc2ltLmJhbm5lciA9IHsgdGV4dCwgdG9uZSwgdGltZXI6IGR1cmF0aW9uIH07XG59XG5cbmZ1bmN0aW9uIGdldFRpbGUoc2ltOiBTaW1TdGF0ZSwgY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogR3JpZFRpbGUgfCBudWxsIHtcbiAgcmV0dXJuIHNpbS50aWxlc1tyb3ddPy5bY29sXSA/PyBudWxsO1xufVxuXG5mdW5jdGlvbiBpc1RpbGVPY2N1cGllZChzaW06IFNpbVN0YXRlLCBjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIHNpbS5ub2Rlcy5zb21lKChuKSA9PiBuLmNvbCA9PT0gY29sICYmIG4ucm93ID09PSByb3cgJiYgIW4uY29sbGFwc2VkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNwYXduQnVyc3QoXG4gIHNpbTogU2ltU3RhdGUsXG4gIGdyaWRDb2w6IG51bWJlcixcbiAgZ3JpZFJvdzogbnVtYmVyLFxuICBjb2xvcjogc3RyaW5nLFxuICBjb3VudCA9IDE0LFxuICBsYWJlbD86IHN0cmluZyxcbik6IHZvaWQge1xuICBzaW0ucGFydGljbGVzLnB1c2goe1xuICAgIHg6IGdyaWRDb2wsXG4gICAgeTogZ3JpZFJvdyxcbiAgICB2eDogMCxcbiAgICB2eTogMCxcbiAgICBsaWZlOiAwLjU1LFxuICAgIG1heExpZmU6IDAuNTUsXG4gICAgc2l6ZTogMS4wLFxuICAgIGNvbG9yLFxuICAgIGtpbmQ6ICdyaW5nJyxcbiAgfSk7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgIGNvbnN0IHNwZWVkID0gMC43ICsgTWF0aC5yYW5kb20oKSAqIDEuNDtcbiAgICBzaW0ucGFydGljbGVzLnB1c2goe1xuICAgICAgeDogZ3JpZENvbCxcbiAgICAgIHk6IGdyaWRSb3csXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIGNvbG9yLFxuICAgICAga2luZDogJ3NwYXJrJyxcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChsYWJlbCkge1xuICAgIHNpbS5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICB4OiBncmlkQ29sLFxuICAgICAgeTogZ3JpZFJvdyAtIDAuMjUsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAtMC41NSxcbiAgICAgIGxpZmU6IDEuMTUsXG4gICAgICBtYXhMaWZlOiAxLjE1LFxuICAgICAgc2l6ZTogMTQsXG4gICAgICBjb2xvcixcbiAgICAgIGtpbmQ6ICd0ZXh0JyxcbiAgICAgIHRleHQ6IGxhYmVsLFxuICAgIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihzaW06IFNpbVN0YXRlLCByYXdEdDogbnVtYmVyLCBjYjogU2ltQ2FsbGJhY2tzID0ge30pOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIHJhd0R0KSk7XG4gIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgLy8gQWx3YXlzIGFuaW1hdGUgdmlzdWFsIGludGVycG9sYXRpb24sIHBhcnRpY2xlcywgYW5kIHRyYWlsc1xuICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgbi5wdWxzZVBoYXNlICs9IGR0ICogKG4uaGVhbHRoIDwgNDAgJiYgIW4uY29sbGFwc2VkID8gNS41IDogMi40KTtcbiAgICBuLnZpc3VhbFggKz0gKG4uY29sIC0gbi52aXN1YWxYKSAqIE1hdGgubWluKDEsIGR0ICogNyk7XG4gICAgbi52aXN1YWxZICs9IChuLnJvdyAtIG4udmlzdWFsWSkgKiBNYXRoLm1pbigxLCBkdCAqIDcpO1xuICAgIGlmIChNYXRoLmh5cG90KG4uY29sIC0gbi52aXN1YWxYLCBuLnJvdyAtIG4udmlzdWFsWSkgPCAwLjA0KSB7XG4gICAgICBuLm1pZ3JhdGluZyA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIGZvciAobGV0IGkgPSBzaW0ucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgY29uc3QgcCA9IHNpbS5wYXJ0aWNsZXNbaV07XG4gICAgcC5saWZlIC09IGR0O1xuICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICBpZiAocC5raW5kID09PSAnc3BhcmsnKSB7XG4gICAgICBwLnZ4ICo9IDAuOTQ7XG4gICAgICBwLnZ5ICo9IDAuOTQ7XG4gICAgfVxuICAgIGlmIChwLmxpZmUgPD0gMCkgc2ltLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gIH1cblxuICBmb3IgKGxldCBpID0gc2ltLm1pZ3JhdGlvblRyYWlscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgIGNvbnN0IHRyID0gc2ltLm1pZ3JhdGlvblRyYWlsc1tpXTtcbiAgICB0ci5wcm9ncmVzcyArPSBkdCAqIDAuOTU7XG4gICAgaWYgKHRyLnByb2dyZXNzID49IDEpIHNpbS5taWdyYXRpb25UcmFpbHMuc3BsaWNlKGksIDEpO1xuICB9XG5cbiAgaWYgKHNpbS5iYW5uZXIpIHtcbiAgICBzaW0uYmFubmVyLnRpbWVyIC09IGR0O1xuICAgIGlmIChzaW0uYmFubmVyLnRpbWVyIDw9IDApIHNpbS5iYW5uZXIgPSBudWxsO1xuICB9XG5cbiAgLy8gT24gdGl0bGUgc2NyZWVuLCBydW4gZ2VudGxlIGFtYmllbnQgbW90aW9uIG9ubHkgKG5vIGNvbGxhcHNlKVxuICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgc2ltLmVsYXBzZWQgKz0gZHQ7XG4gIHNpbS5ycCA9IE1hdGgubWluKHNpbS5tYXhScCwgc2ltLnJwICsgc2ltLmxldmVsLnJwUmVnZW5SYXRlICogZHQpO1xuICBpZiAoc2ltLmNhc2NhZGVXYXJuaW5nQ29vbGRvd24gPiAwKSBzaW0uY2FzY2FkZVdhcm5pbmdDb29sZG93biAtPSBkdDtcblxuICAvLyAxLiBVcGRhdGUgV2lsZGZpcmUgLyBUaWxlIFRpbWVyc1xuICBmb3IgKGNvbnN0IHJvdyBvZiBzaW0udGlsZXMpIHtcbiAgICBmb3IgKGNvbnN0IHRpbGUgb2Ygcm93KSB7XG4gICAgICBpZiAodGlsZS5oaWdobGlnaHRQdWxzZSA+IDApIHRpbGUuaGlnaGxpZ2h0UHVsc2UgPSBNYXRoLm1heCgwLCB0aWxlLmhpZ2hsaWdodFB1bHNlIC0gZHQgKiAyKTtcbiAgICAgIGlmICh0aWxlLnN0YXRlID09PSAnd2lsZGZpcmVfd2FybicpIHtcbiAgICAgICAgdGlsZS5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGlsZS5zdGF0ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aWxlLnN0YXRlID0gJ3dpbGRmaXJlJztcbiAgICAgICAgICB0aWxlLnN0YXRlVGltZXIgPSAxMC41O1xuICAgICAgICAgIGNiLm9uU2Z4Py4oJ3dpbGRmaXJlJyk7XG4gICAgICAgICAgc2V0QmFubmVyKHNpbSwgJ1dpbGRmaXJlIGlnbml0ZWQhIFNwZWNpZXMgZmxlZWluZyB0aGUgYnVybiB6b25lIScsICdkYW5nZXInLCA0LjApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZScpIHtcbiAgICAgICAgdGlsZS5zdGF0ZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogNCkge1xuICAgICAgICAgIHNpbS5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICB4OiB0aWxlLmNvbCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNTUsXG4gICAgICAgICAgICB5OiB0aWxlLnJvdyArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDUsXG4gICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zNSxcbiAgICAgICAgICAgIHZ5OiAtMC42IC0gTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgICAgIGxpZmU6IDAuNjUsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjY1LFxuICAgICAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuNCA/ICcjZmY3YjI5JyA6ICcjZmZkMTY2JyxcbiAgICAgICAgICAgIGtpbmQ6ICdlbWJlcicsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRpbGUuc3RhdGVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGlsZS5zdGF0ZSA9ICdmcmFnbWVudGVkJztcbiAgICAgICAgICB0aWxlLnN0YXRlVGltZXIgPSAwO1xuICAgICAgICAgIHNldEJhbm5lcihzaW0sICdXaWxkZmlyZSBidXJuZWQgb3V0LCBsZWF2aW5nIGZyYWdtZW50ZWQgaGFiaXRhdC4nLCAnd2FybicsIDMuMik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBUcmlnZ2VyIHBlcmlvZGljIFdpbGRmaXJlIHBhdGNoXG4gIGlmIChzaW0ubGV2ZWwud2lsZGZpcmVJbnRlcnZhbCA+IDApIHtcbiAgICBzaW0ud2lsZGZpcmVUaW1lciAtPSBkdDtcbiAgICBpZiAoc2ltLndpbGRmaXJlVGltZXIgPD0gMCkge1xuICAgICAgc2ltLndpbGRmaXJlVGltZXIgPSBzaW0ubGV2ZWwud2lsZGZpcmVJbnRlcnZhbDtcbiAgICAgIHRyaWdnZXJXaWxkZmlyZShzaW0sIGNiKTtcbiAgICB9XG4gIH1cblxuICAvLyBUcmlnZ2VyIHBlcmlvZGljIEludmFzaXZlIEluY3Vyc2lvblxuICBzaW0uaW52YXNpdmVUaW1lciAtPSBkdDtcbiAgaWYgKHNpbS5pbnZhc2l2ZVRpbWVyIDw9IDApIHtcbiAgICBzaW0uaW52YXNpdmVUaW1lciA9IHNpbS5sZXZlbC5pbnZhc2l2ZUludGVydmFsO1xuICAgIHNwYXduSW52YXNpdmUoc2ltLCBjYik7XG4gIH1cblxuICAvLyAyLiBCdWlsZCBub2RlIGxvb2t1cCBtYXBcbiAgY29uc3Qgbm9kZU1hcCA9IG5ldyBNYXA8c3RyaW5nLCBTcGVjaWVzTm9kZT4oKTtcbiAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykgbm9kZU1hcC5zZXQobi5pZCwgbik7XG5cbiAgLy8gQ291bnQgaGVhbHRoeSB2cyBjb2xsYXBzZWQga2V5c3RvbmVzXG4gIGxldCBhY3RpdmVLZXlzdG9uZXMgPSAwO1xuICBsZXQgdG90YWxLZXlzdG9uZXMgPSAwO1xuICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgaWYgKG4uaXNLZXlzdG9uZSkge1xuICAgICAgdG90YWxLZXlzdG9uZXMrKztcbiAgICAgIGlmICghbi5jb2xsYXBzZWQgJiYgbi5oZWFsdGggPj0gMjUpIGFjdGl2ZUtleXN0b25lcysrO1xuICAgIH1cbiAgfVxuICBjb25zdCBrZXlzdG9uZVJhdGlvID0gdG90YWxLZXlzdG9uZXMgPiAwID8gYWN0aXZlS2V5c3RvbmVzIC8gdG90YWxLZXlzdG9uZXMgOiAxO1xuXG4gIC8vIDMuIEV2YWx1YXRlIGZvb2Qgc3VwcGx5ICYgdHJvcGhpYyBkeW5hbWljcyBmb3IgZWFjaCBub2RlXG4gIGxldCBuZXdseVN0YXJ2aW5nID0gZmFsc2U7XG4gIGxldCBuZXdseUNvbGxhcHNlZE5hbWU6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIGZvciAoY29uc3QgbiBvZiBzaW0ubm9kZXMpIHtcbiAgICBpZiAobi5zaGllbGRUaW1lciA+IDApIG4uc2hpZWxkVGltZXIgPSBNYXRoLm1heCgwLCBuLnNoaWVsZFRpbWVyIC0gZHQpO1xuXG4gICAgaWYgKG4udHJvcGhpYyA9PT0gJ2ludmFzaXZlJykge1xuICAgICAgLy8gSW52YXNpdmVzIHNsb3dseSBzdHJlbmd0aGVuIGlmIGlnbm9yZWRcbiAgICAgIGlmICghbi5jb2xsYXBzZWQpIHtcbiAgICAgICAgbi5oZWFsdGggPSBNYXRoLm1pbigxMDAsIG4uaGVhbHRoICsgMS42ICogZHQpO1xuICAgICAgICBuLmZvb2RTdXBwbHkgPSAxMDA7XG4gICAgICB9XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBpZiAobi5jb2xsYXBzZWQpIHtcbiAgICAgIG4uZm9vZFN1cHBseSA9IDA7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBjb25zdCB0aWxlID0gZ2V0VGlsZShzaW0sIG4uY29sLCBuLnJvdyk7XG4gICAgY29uc3Qgb25XaWxkZmlyZSA9IHRpbGU/LnN0YXRlID09PSAnd2lsZGZpcmUnO1xuICAgIGNvbnN0IG9uRnJhZ21lbnRlZCA9IHRpbGU/LnN0YXRlID09PSAnZnJhZ21lbnRlZCc7XG5cbiAgICAvLyBHYXRoZXIgaW5jb21pbmcgZm9vZCAvIG11dHVhbGlzbSAvIGtleXN0b25lX2NvbnRyb2wgLyBpbnZhc2l2ZV9kcmFpbiBlZGdlc1xuICAgIGNvbnN0IGluY29taW5nRm9vZDogRm9vZEVkZ2VbXSA9IFtdO1xuICAgIGxldCBtdXR1YWxpc21Cb29zdCA9IDA7XG4gICAgbGV0IGtleXN0b25lUGVuYWx0eSA9IDA7XG4gICAgbGV0IGludmFzaXZlRHJhaW4gPSAwO1xuXG4gICAgZm9yIChjb25zdCBlIG9mIHNpbS5lZGdlcykge1xuICAgICAgaWYgKGUudG8gIT09IG4uaWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3JjID0gbm9kZU1hcC5nZXQoZS5mcm9tKTtcbiAgICAgIGlmICghc3JjKSBjb250aW51ZTtcblxuICAgICAgaWYgKGUudHlwZSA9PT0gJ2Zvb2QnKSB7XG4gICAgICAgIGluY29taW5nRm9vZC5wdXNoKGUpO1xuICAgICAgfSBlbHNlIGlmIChlLnR5cGUgPT09ICdtdXR1YWxpc20nKSB7XG4gICAgICAgIGlmICghc3JjLmNvbGxhcHNlZCkge1xuICAgICAgICAgIG11dHVhbGlzbUJvb3N0ICs9IChzcmMuaGVhbHRoIC8gMTAwKSAqIGUuc3RyZW5ndGggKiAyLjI7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS50eXBlID09PSAna2V5c3RvbmVfY29udHJvbCcpIHtcbiAgICAgICAgaWYgKHNyYy5jb2xsYXBzZWQgfHwgc3JjLmhlYWx0aCA8IDM1KSB7XG4gICAgICAgICAgLy8gS2V5c3RvbmUgSmVuZ2EgcHVsbCEgTWlzc2luZyBrZXlzdG9uZSBkZXN0YWJpbGl6ZXMgcHJvdGVjdGVkIHNwZWNpZXNcbiAgICAgICAgICBrZXlzdG9uZVBlbmFsdHkgKz0gKDEgLSBzcmMuaGVhbHRoIC8gMzUpICogZS5zdHJlbmd0aCAqIDUuODtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBtdXR1YWxpc21Cb29zdCArPSAoc3JjLmhlYWx0aCAvIDEwMCkgKiBlLnN0cmVuZ3RoICogMS40O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUudHlwZSA9PT0gJ2ludmFzaXZlX2RyYWluJykge1xuICAgICAgICBpZiAoIXNyYy5jb2xsYXBzZWQpIHtcbiAgICAgICAgICBpbnZhc2l2ZURyYWluICs9ICgwLjU1ICsgKHNyYy5oZWFsdGggLyAxMDApICogMC40NSkgKiBlLnN0cmVuZ3RoICogNi40O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBmb29kU3VwcGx5ICgwLi4xMDApXG4gICAgbGV0IGZvb2RTdXBwbHkgPSA4ODtcbiAgICBpZiAoaW5jb21pbmdGb29kLmxlbmd0aCA+IDApIHtcbiAgICAgIGxldCBzdW0gPSAwO1xuICAgICAgbGV0IHdlaWdodCA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGUgb2YgaW5jb21pbmdGb29kKSB7XG4gICAgICAgIGNvbnN0IHNyYyA9IG5vZGVNYXAuZ2V0KGUuZnJvbSk7XG4gICAgICAgIGlmICghc3JjKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgc3JjVGlsZSA9IGdldFRpbGUoc2ltLCBzcmMuY29sLCBzcmMucm93KTtcbiAgICAgICAgY29uc3QgY29ycmlkb3JGYWN0b3IgPVxuICAgICAgICAgIChzcmNUaWxlPy5zdGF0ZSA9PT0gJ2ZyYWdtZW50ZWQnIHx8IG9uRnJhZ21lbnRlZCA/IDAuNzIgOiAxLjApICpcbiAgICAgICAgICAoc3JjVGlsZT8uc3RhdGUgPT09ICd3aWxkZmlyZScgfHwgb25XaWxkZmlyZSA/IDAuNTUgOiAxLjApO1xuICAgICAgICBjb25zdCBjb250cmliID0gc3JjLmNvbGxhcHNlZCA/IDAgOiBzcmMuaGVhbHRoICogY29ycmlkb3JGYWN0b3I7XG4gICAgICAgIHN1bSArPSBjb250cmliICogZS5zdHJlbmd0aDtcbiAgICAgICAgd2VpZ2h0ICs9IGUuc3RyZW5ndGg7XG4gICAgICB9XG4gICAgICBmb29kU3VwcGx5ID0gd2VpZ2h0ID4gMCA/IE1hdGgubWluKDEwMCwgKHN1bSAvIHdlaWdodCkgKiAxLjA4KSA6IDg1O1xuICAgIH0gZWxzZSBpZiAobi50cm9waGljID09PSAncHJvZHVjZXInKSB7XG4gICAgICAvLyBCYXNlIHByb2R1Y2VyIHJlbGllcyBvbiB0aWxlIGhlYWx0aCArIHN1bmxpZ2h0XG4gICAgICBmb29kU3VwcGx5ID0gb25XaWxkZmlyZSA/IDE4IDogb25GcmFnbWVudGVkID8gNTUgOiA5MjtcbiAgICB9XG5cbiAgICAvLyBJbnZhc2l2ZSBkcmFpbiBkaXJlY3RseSByZWR1Y2VzIGVmZmVjdGl2ZSBmb29kIHN1cHBseSAoaG9hcmRpbmchKVxuICAgIGZvb2RTdXBwbHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGZvb2RTdXBwbHkgLSBpbnZhc2l2ZURyYWluICogNS4yKSk7XG4gICAgbi5mb29kU3VwcGx5ID0gZm9vZFN1cHBseTtcblxuICAgIC8vIEhlYWx0aCBkZWx0YSBjYWxjdWxhdGlvblxuICAgIGxldCBkZWx0YSA9IDA7XG5cbiAgICAvLyBOYXR1cmFsIGdlbnRsZSBhbWJpZW50IHByZXNzdXJlIHNvIHBsYXllciBtdXN0IHN0YXkgZW5nYWdlZCAoc3Ryb25nZXIgb24gaGlnaGVyIGxldmVscylcbiAgICBjb25zdCBhbWJpZW50UHJlc3N1cmUgPSAwLjU1ICsgc2ltLmxldmVsSW5kZXggKiAwLjI4ICsgKDEgLSBrZXlzdG9uZVJhdGlvKSAqIDIuNDtcbiAgICBkZWx0YSAtPSBhbWJpZW50UHJlc3N1cmU7XG5cbiAgICBpZiAoZm9vZFN1cHBseSA8IDM4KSB7XG4gICAgICAvLyBTdGFydmF0aW9uISBEZXBlbmRlbnQgcHJlZGF0b3JzL2hlcmJpdm9yZXMgZGllIG9mZiByYXBpZGx5XG4gICAgICBjb25zdCBkZWZpY2l0ID0gKDM4IC0gZm9vZFN1cHBseSkgLyAzODtcbiAgICAgIGRlbHRhIC09IDMuOCArIGRlZmljaXQgKiA3Ljg7XG4gICAgICBuLnN0YXJ2ZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKG4uc3RhcnZlVGltZXIgPiAxLjIgJiYgbi5oZWFsdGggPCA1NSkge1xuICAgICAgICBuZXdseVN0YXJ2aW5nID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGZvb2RTdXBwbHkgPj0gNjQpIHtcbiAgICAgIC8vIEhlYWx0aHkgc3VycGx1cyBhbGxvd3Mgc2xvdyBuYXR1cmFsIHJlY292ZXJ5XG4gICAgICBkZWx0YSArPSAoKGZvb2RTdXBwbHkgLSA2MCkgLyA0MCkgKiAyLjM7XG4gICAgICBuLnN0YXJ2ZVRpbWVyID0gTWF0aC5tYXgoMCwgbi5zdGFydmVUaW1lciAtIGR0ICogMS41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgbi5zdGFydmVUaW1lciA9IE1hdGgubWF4KDAsIG4uc3RhcnZlVGltZXIgLSBkdCAqIDAuNSk7XG4gICAgfVxuXG4gICAgZGVsdGEgKz0gbXV0dWFsaXNtQm9vc3Q7XG4gICAgZGVsdGEgLT0ga2V5c3RvbmVQZW5hbHR5O1xuICAgIGRlbHRhIC09IGludmFzaXZlRHJhaW47XG5cbiAgICBpZiAob25GcmFnbWVudGVkKSBkZWx0YSAtPSAxLjg7XG4gICAgaWYgKG9uV2lsZGZpcmUpIHtcbiAgICAgIGRlbHRhIC09IDguNTtcbiAgICAgIG4uc3RhcnZlVGltZXIgKz0gZHQgKiAyLjI7XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIGZyb20gcmVjZW50IFJld2lsZCBjdXNoaW9ucyBuZWdhdGl2ZSBkcmFpblxuICAgIGlmIChuLnNoaWVsZFRpbWVyID4gMCAmJiBkZWx0YSA8IDApIHtcbiAgICAgIGRlbHRhICo9IDAuMjtcbiAgICB9XG5cbiAgICBuLmhlYWx0aCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgbi5oZWFsdGggKyBkZWx0YSAqIGR0KSk7XG5cbiAgICAvLyBNaWdyYXRpb24gV2F2ZSBjaGVjazogc3RhcnZpbmcgb3IgYnVybmluZyBtb2JpbGUgc3BlY2llcyBhYmFuZG9uIHRoZWlyIHRpbGVcbiAgICBpZiAobi5tb2JpbGUgJiYgIW4uY29sbGFwc2VkICYmIChvbldpbGRmaXJlIHx8IChuLnN0YXJ2ZVRpbWVyID4gNC4yICYmIG4uaGVhbHRoIDwgNTIpKSkge1xuICAgICAgY29uc3QgbWlncmF0ZWQgPSBhdHRlbXB0TWlncmF0aW9uKHNpbSwgbiwgY2IpO1xuICAgICAgaWYgKG1pZ3JhdGVkKSB7XG4gICAgICAgIG4uc3RhcnZlVGltZXIgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwZWNpZXMgQ29sbGFwc2UgY2hlY2tcbiAgICBpZiAobi5oZWFsdGggPD0gMCAmJiAhbi5jb2xsYXBzZWQpIHtcbiAgICAgIG4uY29sbGFwc2VkID0gdHJ1ZTtcbiAgICAgIG4uaGVhbHRoID0gMDtcbiAgICAgIG5ld2x5Q29sbGFwc2VkTmFtZSA9IG4ubmFtZTtcbiAgICAgIHNwYXduQnVyc3Qoc2ltLCBuLmNvbCwgbi5yb3csICcjZmYzYjZiJywgMjAsIGAke24uc2hvcnROYW1lfSBDb2xsYXBzZWQhYCk7XG4gICAgfVxuICB9XG5cbiAgaWYgKG5ld2x5Q29sbGFwc2VkTmFtZSkge1xuICAgIGNiLm9uU2Z4Py4oJ2NvbGxhcHNlJyk7XG4gICAgc2V0QmFubmVyKHNpbSwgYFRST1BISUMgQ0FTQ0FERTogJHtuZXdseUNvbGxhcHNlZE5hbWV9IGNvbGxhcHNlZCFgLCAnZGFuZ2VyJywgNC41KTtcbiAgfSBlbHNlIGlmIChuZXdseVN0YXJ2aW5nICYmIHNpbS5jYXNjYWRlV2FybmluZ0Nvb2xkb3duIDw9IDApIHtcbiAgICBzaW0uY2FzY2FkZVdhcm5pbmdDb29sZG93biA9IDYuNTtcbiAgICBjYi5vblNmeD8uKCdjYXNjYWRlJyk7XG4gICAgc2V0QmFubmVyKHNpbSwgJ0Nhc2NhZGUgV2FybmluZzogTG93IGZvb2Qgc3VwcGx5IHN0YXJ2aW5nIGRlcGVuZGVudCBzcGVjaWVzIScsICd3YXJuJywgMy41KTtcbiAgfVxuXG4gIC8vIDQuIFJlY29tcHV0ZSBCaW9kaXZlcnNpdHkgJiBTY29yZVxuICBzaW0uYmlvZGl2ZXJzaXR5ID0gY29tcHV0ZUJpb2RpdmVyc2l0eShzaW0pO1xuICBzaW0uc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgIHNpbS5lbGFwc2VkICogOCArXG4gICAgICBzaW0uYmlvZGl2ZXJzaXR5ICogNiArXG4gICAgICBzaW0uaW52YXNpdmVzQ2xlYXJlZCAqIDEyMCArXG4gICAgICBzaW0udGlsZXNCcmlkZ2VkICogNzUsXG4gICk7XG5cbiAgLy8gNS4gV2luIC8gTG9zcyBDaGVja3NcbiAgaWYgKHNpbS5iaW9kaXZlcnNpdHkgPCBzaW0ubGV2ZWwuY29sbGFwc2VUaHJlc2hvbGQpIHtcbiAgICBzaW0uc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBjb25zdCBjb2xsYXBzZWROYW1lcyA9IHNpbS5ub2Rlc1xuICAgICAgLmZpbHRlcigobikgPT4gbi50cm9waGljICE9PSAnaW52YXNpdmUnICYmIG4uY29sbGFwc2VkKVxuICAgICAgLm1hcCgobikgPT4gbi5uYW1lKTtcbiAgICBzaW0uY29sbGFwc2VSZWFzb24gPVxuICAgICAgY29sbGFwc2VkTmFtZXMubGVuZ3RoID4gMFxuICAgICAgICA/IGBUcm9waGljIGNhc2NhZGUgdHJpZ2dlcmVkIGFmdGVyICR7Y29sbGFwc2VkTmFtZXMuc2xpY2UoMCwgMikuam9pbignICYgJyl9IGNvbGxhcHNlZCwgcGx1bmdpbmcgYmlvZGl2ZXJzaXR5IGJlbG93ICR7c2ltLmxldmVsLmNvbGxhcHNlVGhyZXNob2xkfSUuYFxuICAgICAgICA6IGBCaW9kaXZlcnNpdHkgZmVsbCBiZWxvdyB0aGUgJHtzaW0ubGV2ZWwuY29sbGFwc2VUaHJlc2hvbGR9JSBjcml0aWNhbCB0aHJlc2hvbGQuYDtcbiAgICBjYi5vblNmeD8uKCdkZWZlYXQnKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoc2ltLmVsYXBzZWQgPj0gc2ltLmxldmVsLmR1cmF0aW9uU2Vjb25kcykge1xuICAgIHNpbS5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgc2ltLnNjb3JlICs9IHNpbS5iaW9kaXZlcnNpdHkgKiAxMDtcbiAgICBjYi5vblNmeD8uKCd2aWN0b3J5Jyk7XG4gIH1cbn1cblxuZnVuY3Rpb24gdHJpZ2dlcldpbGRmaXJlKHNpbTogU2ltU3RhdGUsIGNiOiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgY29uc3QgY2FuZGlkYXRlczogR3JpZFRpbGVbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHJvdyBvZiBzaW0udGlsZXMpIHtcbiAgICBmb3IgKGNvbnN0IHQgb2Ygcm93KSB7XG4gICAgICBpZiAodC5zdGF0ZSA9PT0gJ2hlYWx0aHknKSB7XG4gICAgICAgIGNhbmRpZGF0ZXMucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgLy8gUHJlZmVyIHRpbGVzIHRoYXQgaGF2ZSBvciBib3JkZXIgYSBzcGVjaWVzIHNvIGl0J3MgZHJhbWF0aWMgJiBtZWFuaW5nZnVsXG4gIGNvbnN0IG9jY3VwaWVkQ2FuZGlkYXRlcyA9IGNhbmRpZGF0ZXMuZmlsdGVyKCh0KSA9PlxuICAgIHNpbS5ub2Rlcy5zb21lKChuKSA9PiAhbi5jb2xsYXBzZWQgJiYgTWF0aC5hYnMobi5jb2wgLSB0LmNvbCkgPD0gMSAmJiBNYXRoLmFicyhuLnJvdyAtIHQucm93KSA8PSAxKSxcbiAgKTtcbiAgY29uc3QgcG9vbCA9IG9jY3VwaWVkQ2FuZGlkYXRlcy5sZW5ndGggPiAwID8gb2NjdXBpZWRDYW5kaWRhdGVzIDogY2FuZGlkYXRlcztcbiAgY29uc3QgcGljayA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgcGljay5zdGF0ZSA9ICd3aWxkZmlyZV93YXJuJztcbiAgcGljay5zdGF0ZVRpbWVyID0gMi44O1xuXG4gIC8vIE9uIGxldmVsIDMsIG9jY2FzaW9uYWxseSBpZ25pdGUgYSBzZWNvbmQgYWRqYWNlbnQgdGlsZVxuICBpZiAoc2ltLmxldmVsSW5kZXggPj0gMikge1xuICAgIGNvbnN0IGFkaiA9IGdldFRpbGUoc2ltLCBwaWNrLmNvbCArIDEsIHBpY2sucm93KSA/PyBnZXRUaWxlKHNpbSwgcGljay5jb2wsIHBpY2sucm93ICsgMSk7XG4gICAgaWYgKGFkaiAmJiBhZGouc3RhdGUgPT09ICdoZWFsdGh5Jykge1xuICAgICAgYWRqLnN0YXRlID0gJ3dpbGRmaXJlX3dhcm4nO1xuICAgICAgYWRqLnN0YXRlVGltZXIgPSAzLjI7XG4gICAgfVxuICB9XG5cbiAgY2Iub25TZng/Lignd2lsZGZpcmUnKTtcbiAgc2V0QmFubmVyKHNpbSwgJ1dpbGRmaXJlIFdhdGNoOiBIZWF0IHBhdGNoIGZvcm1pbmchIERvdXNlIHdpdGggQnJpZGdlIHRvb2wuJywgJ3dhcm4nLCAzLjgpO1xufVxuXG5mdW5jdGlvbiBzcGF3bkludmFzaXZlKHNpbTogU2ltU3RhdGUsIGNiOiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgY29uc3QgYWN0aXZlSW52YXNpdmVzID0gc2ltLm5vZGVzLmZpbHRlcigobikgPT4gbi50cm9waGljID09PSAnaW52YXNpdmUnICYmICFuLmNvbGxhcHNlZCkubGVuZ3RoO1xuICBpZiAoYWN0aXZlSW52YXNpdmVzID49IDIgKyBzaW0ubGV2ZWxJbmRleCkgcmV0dXJuO1xuXG4gIC8vIEZpbmQgYW4gZW1wdHkgdGlsZSBuZWFyIGEgbGl2aW5nIG5hdGl2ZSBwcm9kdWNlciBvciBoZXJiaXZvcmVcbiAgY29uc3Qgb3BlblRpbGVzOiBHcmlkVGlsZVtdID0gW107XG4gIGZvciAoY29uc3Qgcm93IG9mIHNpbS50aWxlcykge1xuICAgIGZvciAoY29uc3QgdCBvZiByb3cpIHtcbiAgICAgIGlmICh0LnN0YXRlID09PSAnaGVhbHRoeScgJiYgIWlzVGlsZU9jY3VwaWVkKHNpbSwgdC5jb2wsIHQucm93KSkge1xuICAgICAgICBvcGVuVGlsZXMucHVzaCh0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgaWYgKG9wZW5UaWxlcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICBjb25zdCBuYXRpdmVUYXJnZXRzID0gc2ltLm5vZGVzLmZpbHRlcihcbiAgICAobikgPT4gIW4uY29sbGFwc2VkICYmIChuLnRyb3BoaWMgPT09ICdwcm9kdWNlcicgfHwgbi50cm9waGljID09PSAnaGVyYml2b3JlJyB8fCBuLnRyb3BoaWMgPT09ICdwb2xsaW5hdG9yJyksXG4gICk7XG4gIGlmIChuYXRpdmVUYXJnZXRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gIC8vIFBpY2sgdGlsZSBjbG9zZXN0IHRvIGEgcmFuZG9tIG5hdGl2ZSB0YXJnZXRcbiAgY29uc3QgdGFyZ2V0ID0gbmF0aXZlVGFyZ2V0c1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBuYXRpdmVUYXJnZXRzLmxlbmd0aCldO1xuICBvcGVuVGlsZXMuc29ydChcbiAgICAoYSwgYikgPT5cbiAgICAgIE1hdGguaHlwb3QoYS5jb2wgLSB0YXJnZXQuY29sLCBhLnJvdyAtIHRhcmdldC5yb3cpIC1cbiAgICAgIE1hdGguaHlwb3QoYi5jb2wgLSB0YXJnZXQuY29sLCBiLnJvdyAtIHRhcmdldC5yb3cpLFxuICApO1xuICBjb25zdCBzcGF3blRpbGUgPSBvcGVuVGlsZXNbMF07XG5cbiAgY29uc3QgcG9vbCA9IHNpbS5sZXZlbC5pbnZhc2l2ZVBvb2w7XG4gIGNvbnN0IHRwbCA9IHBvb2xbc2ltLmludmFzaXZlQ291bnRlciAlIHBvb2wubGVuZ3RoXTtcbiAgY29uc3QgaWQgPSBgaW52XyR7KytzaW0uaW52YXNpdmVDb3VudGVyfWA7XG5cbiAgY29uc3QgaW52Tm9kZTogU3BlY2llc05vZGUgPSB7XG4gICAgaWQsXG4gICAgbmFtZTogdHBsLm5hbWUsXG4gICAgc2hvcnROYW1lOiB0cGwuc2hvcnROYW1lLFxuICAgIHRyb3BoaWM6ICdpbnZhc2l2ZScsXG4gICAgaXNLZXlzdG9uZTogZmFsc2UsXG4gICAgY29sOiBzcGF3blRpbGUuY29sLFxuICAgIHJvdzogc3Bhd25UaWxlLnJvdyxcbiAgICBpbml0aWFsSGVhbHRoOiA3OCxcbiAgICBoZWFsdGg6IDc4LFxuICAgIGZvb2RTdXBwbHk6IDEwMCxcbiAgICBzdGFydmVUaW1lcjogMCxcbiAgICBzaGllbGRUaW1lcjogMCxcbiAgICBwdWxzZVBoYXNlOiAwLFxuICAgIGNvbGxhcHNlZDogZmFsc2UsXG4gICAgbWlncmF0aW5nOiBmYWxzZSxcbiAgICB2aXN1YWxYOiBzcGF3blRpbGUuY29sLFxuICAgIHZpc3VhbFk6IHNwYXduVGlsZS5yb3csXG4gICAgZGVzY3JpcHRpb246IHRwbC5kZXNjcmlwdGlvbixcbiAgICBtb2JpbGU6IGZhbHNlLFxuICB9O1xuXG4gIHNpbS5ub2Rlcy5wdXNoKGludk5vZGUpO1xuXG4gIC8vIENvbm5lY3QgaW52YXNpdmUgZHJhaW4gZWRnZXMgdG8gdGhlIDIgbmVhcmVzdCBsaXZpbmcgbmF0aXZlIG5vZGVzXG4gIGNvbnN0IG5lYXJlc3QgPSBbLi4ubmF0aXZlVGFyZ2V0c11cbiAgICAuc29ydChcbiAgICAgIChhLCBiKSA9PlxuICAgICAgICBNYXRoLmh5cG90KGEuY29sIC0gc3Bhd25UaWxlLmNvbCwgYS5yb3cgLSBzcGF3blRpbGUucm93KSAtXG4gICAgICAgIE1hdGguaHlwb3QoYi5jb2wgLSBzcGF3blRpbGUuY29sLCBiLnJvdyAtIHNwYXduVGlsZS5yb3cpLFxuICAgIClcbiAgICAuc2xpY2UoMCwgMik7XG5cbiAgZm9yIChjb25zdCB2aWN0aW0gb2YgbmVhcmVzdCkge1xuICAgIHNpbS5lZGdlcy5wdXNoKHtcbiAgICAgIGZyb206IGlkLFxuICAgICAgdG86IHZpY3RpbS5pZCxcbiAgICAgIHR5cGU6ICdpbnZhc2l2ZV9kcmFpbicsXG4gICAgICBzdHJlbmd0aDogMC44NSxcbiAgICB9KTtcbiAgfVxuXG4gIHNwYXduQnVyc3Qoc2ltLCBzcGF3blRpbGUuY29sLCBzcGF3blRpbGUucm93LCAnI2ZmM2I2YicsIDE0LCBgJHt0cGwuc2hvcnROYW1lfSFgKTtcbiAgY2Iub25TZng/LignY2FzY2FkZScpO1xuICBzZXRCYW5uZXIoc2ltLCBgSW52YXNpdmUgQWxlcnQ6ICR7dHBsLm5hbWV9IGlzIGhvYXJkaW5nIG5hdGl2ZSBmb29kIWAsICdkYW5nZXInLCA0LjApO1xufVxuXG5mdW5jdGlvbiBhdHRlbXB0TWlncmF0aW9uKHNpbTogU2ltU3RhdGUsIG5vZGU6IFNwZWNpZXNOb2RlLCBjYjogU2ltQ2FsbGJhY2tzKTogYm9vbGVhbiB7XG4gIGNvbnN0IGRpcnMgPSBbXG4gICAgWzEsIDBdLFxuICAgIFstMSwgMF0sXG4gICAgWzAsIDFdLFxuICAgIFswLCAtMV0sXG4gICAgWzEsIDFdLFxuICAgIFstMSwgLTFdLFxuICAgIFsxLCAtMV0sXG4gICAgWy0xLCAxXSxcbiAgXTtcblxuICBsZXQgYmVzdFRpbGU6IEdyaWRUaWxlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZXN0U2NvcmUgPSAtOTk5O1xuXG4gIGZvciAoY29uc3QgW2RjLCBkcl0gb2YgZGlycykge1xuICAgIGNvbnN0IHQgPSBnZXRUaWxlKHNpbSwgbm9kZS5jb2wgKyBkYywgbm9kZS5yb3cgKyBkcik7XG4gICAgaWYgKCF0IHx8IHQuc3RhdGUgIT09ICdoZWFsdGh5JykgY29udGludWU7XG4gICAgaWYgKGlzVGlsZU9jY3VwaWVkKHNpbSwgdC5jb2wsIHQucm93KSkgY29udGludWU7XG5cbiAgICAvLyBQcmVmZXIgdGlsZXMgY2xvc2VyIHRvIHRoZSBjZW50ZXIgLyBoZWFsdGh5IG5laWdoYm9yc1xuICAgIGxldCBzY29yZSA9IDEwIC0gTWF0aC5oeXBvdChkYywgZHIpO1xuICAgIGZvciAoY29uc3Qgb3RoZXIgb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBpZiAob3RoZXIudHJvcGhpYyA9PT0gJ2ludmFzaXZlJyAmJiAhb3RoZXIuY29sbGFwc2VkKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG90aGVyLmNvbCAtIHQuY29sLCBvdGhlci5yb3cgLSB0LnJvdyk7XG4gICAgICAgIGlmIChkIDwgMikgc2NvcmUgLT0gNTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHNjb3JlID4gYmVzdFNjb3JlKSB7XG4gICAgICBiZXN0U2NvcmUgPSBzY29yZTtcbiAgICAgIGJlc3RUaWxlID0gdDtcbiAgICB9XG4gIH1cblxuICBpZiAoIWJlc3RUaWxlKSByZXR1cm4gZmFsc2U7XG5cbiAgY29uc3Qgb2xkQ29sID0gbm9kZS5jb2w7XG4gIGNvbnN0IG9sZFJvdyA9IG5vZGUucm93O1xuICBub2RlLmNvbCA9IGJlc3RUaWxlLmNvbDtcbiAgbm9kZS5yb3cgPSBiZXN0VGlsZS5yb3c7XG4gIG5vZGUubWlncmF0aW5nID0gdHJ1ZTtcbiAgc2ltLm1pZ3JhdGlvbnNDb3VudCsrO1xuXG4gIHNpbS5taWdyYXRpb25UcmFpbHMucHVzaCh7XG4gICAgZnJvbUNvbDogb2xkQ29sLFxuICAgIGZyb21Sb3c6IG9sZFJvdyxcbiAgICB0b0NvbDogYmVzdFRpbGUuY29sLFxuICAgIHRvUm93OiBiZXN0VGlsZS5yb3csXG4gICAgY29sb3I6IG5vZGUuaXNLZXlzdG9uZSA/ICcjYzc3ZGZmJyA6ICcjNGNjOWYwJyxcbiAgICBwcm9ncmVzczogMCxcbiAgICBzcGVjaWVzTmFtZTogbm9kZS5zaG9ydE5hbWUsXG4gIH0pO1xuXG4gIGNiLm9uU2Z4Py4oJ21pZ3JhdGlvbicpO1xuICBzZXRCYW5uZXIoc2ltLCBgTWlncmF0aW9uIFdhdmU6ICR7bm9kZS5uYW1lfSByZWxvY2F0ZWQgdG8gaGVhbHRoaWVyIGhhYml0YXQhYCwgJ3dhcm4nLCAzLjQpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuLy8gLS0tIFBsYXllciBBY3Rpb25zIC0tLVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlSZXdpbGQoc2ltOiBTaW1TdGF0ZSwgbm9kZUlkOiBzdHJpbmcsIGNiOiBTaW1DYWxsYmFja3MgPSB7fSk6IGJvb2xlYW4ge1xuICBjb25zdCBub2RlID0gc2ltLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IG5vZGVJZCk7XG4gIGlmICghbm9kZSB8fCBub2RlLnRyb3BoaWMgPT09ICdpbnZhc2l2ZScpIHJldHVybiBmYWxzZTtcblxuICBjb25zdCBjb3N0ID0gbm9kZS5jb2xsYXBzZWQgPyBBQ1RJT05fQ09TVFMucmV2aXZlIDogQUNUSU9OX0NPU1RTLnJld2lsZDtcbiAgaWYgKHNpbS5ycCA8IGNvc3QpIHtcbiAgICBjYi5vblNmeD8uKCdlcnJvcicpO1xuICAgIHNldEJhbm5lcihzaW0sIGBOZWVkICR7Y29zdH0gUlAgdG8gJHtub2RlLmNvbGxhcHNlZCA/ICdyZXZpdmUnIDogJ3Jld2lsZCd9ICR7bm9kZS5zaG9ydE5hbWV9LmAsICd3YXJuJywgMi4yKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBzaW0ucnAgLT0gY29zdDtcbiAgc2ltLnJld2lsZHNVc2VkKys7XG4gIGlmIChub2RlLmNvbGxhcHNlZCkge1xuICAgIG5vZGUuY29sbGFwc2VkID0gZmFsc2U7XG4gICAgbm9kZS5oZWFsdGggPSA1ODtcbiAgICBub2RlLnNoaWVsZFRpbWVyID0gNS4wO1xuICAgIHNwYXduQnVyc3Qoc2ltLCBub2RlLmNvbCwgbm9kZS5yb3csICcjMmVlNmE2JywgMjAsIGBSZXZpdmVkIWApO1xuICAgIHNldEJhbm5lcihzaW0sIGBSZXdpbGRlZCAke25vZGUubmFtZX0gYmFjayBpbnRvIHRoZSBmb29kIHdlYiFgLCAnZ29vZCcsIDMuMCk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgYm9vc3QgPSBub2RlLmlzS2V5c3RvbmUgPyA0NiA6IDM4O1xuICAgIG5vZGUuaGVhbHRoID0gTWF0aC5taW4oMTAwLCBub2RlLmhlYWx0aCArIGJvb3N0KTtcbiAgICBub2RlLnNoaWVsZFRpbWVyID0gNC41O1xuICAgIG5vZGUuc3RhcnZlVGltZXIgPSAwO1xuICAgIHNwYXduQnVyc3Qoc2ltLCBub2RlLmNvbCwgbm9kZS5yb3csIG5vZGUuaXNLZXlzdG9uZSA/ICcjZmZkMTY2JyA6ICcjMmVlNmE2JywgMTYsIGArJHtib29zdH0lYCk7XG4gIH1cblxuICBzaW0uYmlvZGl2ZXJzaXR5ID0gY29tcHV0ZUJpb2RpdmVyc2l0eShzaW0pO1xuICBjYi5vblNmeD8uKCdyZXdpbGQnKTtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseVB1cmdlSW52YXNpdmUoc2ltOiBTaW1TdGF0ZSwgbm9kZUlkOiBzdHJpbmcsIGNiOiBTaW1DYWxsYmFja3MgPSB7fSk6IGJvb2xlYW4ge1xuICBjb25zdCBpZHggPSBzaW0ubm9kZXMuZmluZEluZGV4KChuKSA9PiBuLmlkID09PSBub2RlSWQpO1xuICBpZiAoaWR4IDwgMCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBub2RlID0gc2ltLm5vZGVzW2lkeF07XG4gIGlmIChub2RlLnRyb3BoaWMgIT09ICdpbnZhc2l2ZScpIHJldHVybiBmYWxzZTtcblxuICBpZiAoc2ltLnJwIDwgQUNUSU9OX0NPU1RTLnB1cmdlKSB7XG4gICAgY2Iub25TZng/LignZXJyb3InKTtcbiAgICBzZXRCYW5uZXIoc2ltLCBgTmVlZCAke0FDVElPTl9DT1NUUy5wdXJnZX0gUlAgdG8gcHVyZ2UgJHtub2RlLnNob3J0TmFtZX0uYCwgJ3dhcm4nLCAyLjIpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHNpbS5ycCAtPSBBQ1RJT05fQ09TVFMucHVyZ2U7XG4gIHNpbS5pbnZhc2l2ZXNDbGVhcmVkKys7XG4gIHNwYXduQnVyc3Qoc2ltLCBub2RlLmNvbCwgbm9kZS5yb3csICcjZmYzYjZiJywgMjIsIGBQdXJnZWQhYCk7XG5cbiAgLy8gUmVtb3ZlIGludmFzaXZlIG5vZGUgJiBpdHMgZHJhaW4gZWRnZXNcbiAgc2ltLm5vZGVzLnNwbGljZShpZHgsIDEpO1xuICBzaW0uZWRnZXMgPSBzaW0uZWRnZXMuZmlsdGVyKChlKSA9PiBlLmZyb20gIT09IG5vZGVJZCAmJiBlLnRvICE9PSBub2RlSWQpO1xuXG4gIC8vIFNtYWxsIHJlbGllZiBib29zdCB0byBSUCBhbmQgYmlvZGl2ZXJzaXR5XG4gIHNpbS5ycCA9IE1hdGgubWluKHNpbS5tYXhScCwgc2ltLnJwICsgNik7XG4gIHNldEJhbm5lcihzaW0sIGBDbGVhcmVkICR7bm9kZS5uYW1lfSEgTmF0aXZlIGZvb2Qgc291cmNlcyBzdGFiaWxpemVkLmAsICdnb29kJywgMy4wKTtcbiAgY2Iub25TZng/LigncHVyZ2UnKTtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseUJyaWRnZVRpbGUoc2ltOiBTaW1TdGF0ZSwgY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBjYjogU2ltQ2FsbGJhY2tzID0ge30pOiBib29sZWFuIHtcbiAgY29uc3QgdGlsZSA9IGdldFRpbGUoc2ltLCBjb2wsIHJvdyk7XG4gIGlmICghdGlsZSB8fCB0aWxlLnN0YXRlID09PSAnaGVhbHRoeScpIHJldHVybiBmYWxzZTtcblxuICBjb25zdCBpc0ZpcmUgPSB0aWxlLnN0YXRlID09PSAnd2lsZGZpcmUnIHx8IHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZV93YXJuJztcbiAgY29uc3QgY29zdCA9IGlzRmlyZSA/IEFDVElPTl9DT1NUUy5kb3VzZSA6IEFDVElPTl9DT1NUUy5icmlkZ2U7XG4gIGlmIChzaW0ucnAgPCBjb3N0KSB7XG4gICAgY2Iub25TZng/LignZXJyb3InKTtcbiAgICBzZXRCYW5uZXIoc2ltLCBgTmVlZCAke2Nvc3R9IFJQIHRvICR7aXNGaXJlID8gJ2RvdXNlIHdpbGRmaXJlJyA6ICdicmlkZ2UgY29ycmlkb3InfS5gLCAnd2FybicsIDIuMik7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgc2ltLnJwIC09IGNvc3Q7XG4gIHNpbS50aWxlc0JyaWRnZWQrKztcbiAgdGlsZS5zdGF0ZSA9ICdoZWFsdGh5JztcbiAgdGlsZS5zdGF0ZVRpbWVyID0gMDtcbiAgdGlsZS5oaWdobGlnaHRQdWxzZSA9IDEuMDtcblxuICBzcGF3bkJ1cnN0KHNpbSwgY29sLCByb3csICcjNGNjOWYwJywgMTgsIGlzRmlyZSA/ICdEb3VzZWQhJyA6ICdCcmlkZ2VkIScpO1xuXG4gIC8vIEhlYWwgYWRqYWNlbnQgbmF0aXZlIHNwZWNpZXMgc2xpZ2h0bHkgZm9yIHJlc3RvcmVkIGhhYml0YXQgY29ycmlkb3JcbiAgZm9yIChjb25zdCBuIG9mIHNpbS5ub2Rlcykge1xuICAgIGlmIChuLnRyb3BoaWMgIT09ICdpbnZhc2l2ZScgJiYgIW4uY29sbGFwc2VkKSB7XG4gICAgICBpZiAoTWF0aC5oeXBvdChuLmNvbCAtIGNvbCwgbi5yb3cgLSByb3cpIDw9IDEuNSkge1xuICAgICAgICBuLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgbi5oZWFsdGggKyA4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXRCYW5uZXIoc2ltLCBpc0ZpcmUgPyAnV2lsZGZpcmUgZG91c2VkIGFuZCBoYWJpdGF0IHJlc3RvcmVkIScgOiAnSGFiaXRhdCBjb3JyaWRvciBicmlkZ2VkIScsICdnb29kJywgMi44KTtcbiAgY2Iub25TZng/LignYnJpZGdlJyk7XG4gIHJldHVybiB0cnVlO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJJT01FX0xFVkVMUywgY29tcHV0ZUNhc2NhZGVIaWdobGlnaHQgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBCaW9tZVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQge1xuICBBQ1RJT05fQ09TVFMsXG4gIGFwcGx5QnJpZGdlVGlsZSxcbiAgYXBwbHlQdXJnZUludmFzaXZlLFxuICBhcHBseVJld2lsZCxcbiAgY3JlYXRlU2ltU3RhdGUsXG4gIHN0ZXBTaW11bGF0aW9uLFxufSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBDYXNjYWRlSGlnaGxpZ2h0LFxuICBHcmlkVGlsZSxcbiAgU2F2ZURhdGEsXG4gIFNpbVN0YXRlLFxuICBTcGVjaWVzTm9kZSxcbiAgVG9vbE1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAyLCAvLyBBbGwgMyBiaW9tZXMgc2VsZWN0YWJsZSByaWdodCBhd2F5LCBwcm9ncmVzcyB0cmFja3MgYmVzdCBzY29yZXMgJiBjb21wbGV0aW9uc1xuICBiZXN0U2NvcmVzOiB7fSxcbiAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbn07XG5cbmZ1bmN0aW9uIGZvcm1hdENsb2NrKHNlYzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgcyA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2VjKSk7XG4gIGNvbnN0IG0gPSBNYXRoLmZsb29yKHMgLyA2MCk7XG4gIGNvbnN0IHIgPSBzICUgNjA7XG4gIHJldHVybiBgJHtTdHJpbmcobSkucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcocikucGFkU3RhcnQoMiwgJzAnKX1gO1xufVxuXG5jbGFzcyBLZXlzdG9uZUNhc2NhZGVBcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IEJpb21lUmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW86IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBzaW06IFNpbVN0YXRlO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRMZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzcGVlZCA9IDE7IC8vIDAgPSBwYXVzZWQsIDEgPSAxeCwgMiA9IDJ4XG4gIHByaXZhdGUgYWN0aXZlVG9vbDogVG9vbE1vZGUgPSAnaW5zcGVjdCc7XG4gIHByaXZhdGUgaG92ZXJlZE5vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRUaWxlOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRUaWxlOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogU2ltU3RhdGVbJ3NjcmVlbiddID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgLy8gR2FtZXBhZCBjdXJzb3Igc3RhdGVcbiAgcHJpdmF0ZSBncENvb2xkb3duID0gMDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBsZWdlbmRQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWdlbmQtcGFuZWwnKSE7XG5cbiAgcHJpdmF0ZSBodWRMZXZlbFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGFnJykhO1xuICBwcml2YXRlIGh1ZEJpb21lTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmlvbWUtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRCaW9WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJpby12YWwnKSE7XG4gIHByaXZhdGUgaHVkQmlvRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmlvLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkVGltZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZS12YWwnKSE7XG4gIHByaXZhdGUgaHVkU3RhYkZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWItZmlsbCcpITtcbiAgcHJpdmF0ZSBldmVudEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgaHVkUnBWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJwLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRScEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJwLWZpbGwnKSE7XG5cbiAgcHJpdmF0ZSBpbnNwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLW5hbWUnKSE7XG4gIHByaXZhdGUgaW5zcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtYmFkZ2UnKSE7XG4gIHByaXZhdGUgaW5zcERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1kZXNjJykhO1xuICBwcml2YXRlIGluc3BNZXRyaWNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtbWV0cmljcycpITtcbiAgcHJpdmF0ZSBpbnNwSHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1ocCcpITtcbiAgcHJpdmF0ZSBpbnNwRm9vZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWZvb2QnKSE7XG4gIHByaXZhdGUgaW5zcERlcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1kZXBzJykhO1xuICBwcml2YXRlIGluc3BBY3Rpb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1hY3Rpb24tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIGJ0bkxlZ2VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGVnZW5kJykhO1xuICBwcml2YXRlIGJ0bkNsb3NlTGVnZW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZWdlbmQnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnRHYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICBwcml2YXRlIGJ0bkVuZFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1wcmltYXJ5JykhO1xuICBwcml2YXRlIGJ0bkVuZE1lbnUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZC1tZW51JykhO1xuXG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgZW5kQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iaW8nKSE7XG4gIHByaXZhdGUgZW5kS2V5c3RvbmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1rZXlzdG9uZXMnKSE7XG4gIHByaXZhdGUgZW5kU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBCaW9tZVJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICAgIHRoaXMuc2ltID0gY3JlYXRlU2ltU3RhdGUoMCwgJ3RpdGxlJyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGZvbnQgcmVhZGluZXNzIGZhbGxiYWNrXG4gICAgfVxuICAgIGF3YWl0IHRoaXMuYXVkaW8uaW5pdCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2tleXN0b25lX2Nhc2NhZGVfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIGJlc3RTY29yZXM6XG4gICAgICAgICAgICBsb2FkZWQuYmVzdFNjb3JlcyAmJiB0eXBlb2YgbG9hZGVkLmJlc3RTY29yZXMgPT09ICdvYmplY3QnXG4gICAgICAgICAgICAgID8geyAuLi5sb2FkZWQuYmVzdFNjb3JlcyB9XG4gICAgICAgICAgICAgIDoge30sXG4gICAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KGxvYWRlZC5jb21wbGV0ZWRMZXZlbHMpXG4gICAgICAgICAgICA/IFsuLi5sb2FkZWQuY29tcGxldGVkTGV2ZWxzXVxuICAgICAgICAgICAgOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGtleXN0b25lX2Nhc2NhZGVfc2F2ZTogdGhpcy5zYXZlRGF0YSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTUwMDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gQmlvbWUgc2VsZWN0b3Igb24gdGl0bGUgc2NyZWVuXG4gICAgY29uc3QgYmlvbWVCdXR0b25zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5iaW9tZS1jaG9pY2UnKTtcbiAgICBiaW9tZUJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgICAgY29uc3QgbHZsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmxldmVsID8/IDApO1xuICAgICAgICB0aGlzLnNlbGVjdGVkTGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEJJT01FX0xFVkVMUy5sZW5ndGggLSAxLCBsdmwpKTtcbiAgICAgICAgYmlvbWVCdXR0b25zLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBiID09PSBidG4pKTtcbiAgICAgICAgLy8gTGl2ZSBwcmV2aWV3IHRoZSBzZWxlY3RlZCBiaW9tZSBiZWhpbmQgdGhlIHRpdGxlIGNhcmRcbiAgICAgICAgdGhpcy5zaW0gPSBjcmVhdGVTaW1TdGF0ZSh0aGlzLnNlbGVjdGVkTGV2ZWxJbmRleCwgJ3RpdGxlJyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN0YXJ0IENUQVxuICAgIHRoaXMuYnRuU3RhcnRHYW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdyZXdpbGQnKTtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLnNlbGVjdGVkTGV2ZWxJbmRleCk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGVlZCBidXR0b25zXG4gICAgY29uc3Qgc3BlZWRCdG5zOiBBcnJheTxbc3RyaW5nLCBudW1iZXJdPiA9IFtcbiAgICAgIFsnYnRuLXNwZWVkLTAnLCAwXSxcbiAgICAgIFsnYnRuLXNwZWVkLTEnLCAxXSxcbiAgICAgIFsnYnRuLXNwZWVkLTInLCAyXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2lkLCBzcGRdIG9mIHNwZWVkQnRucykge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNldFNwZWVkKHNwZCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBNdXRlICYgTGVnZW5kXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGVnZW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5sZWdlbmRQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdvcGVuJyk7XG4gICAgICB0aGlzLmJ0bkxlZ2VuZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmxlZ2VuZFBhbmVsLmNsYXNzTGlzdC5jb250YWlucygnb3BlbicpKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlTGVnZW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5sZWdlbmRQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB0aGlzLmJ0bkxlZ2VuZC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9KTtcblxuICAgIC8vIFRvb2wgYnV0dG9uc1xuICAgIGNvbnN0IHRvb2xCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50b29sLWJ0bicpO1xuICAgIHRvb2xCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG1vZGUgPSAoYnRuLmRhdGFzZXQudG9vbCA/PyAnaW5zcGVjdCcpIGFzIFRvb2xNb2RlO1xuICAgICAgICB0aGlzLnNldFRvb2wobW9kZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2VsZWN0Jyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEluc3BlY3RvciBjb250ZXh0dWFsIGFjdGlvbiBidXR0b25cbiAgICB0aGlzLmluc3BBY3Rpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkTm9kZUlkKSB7XG4gICAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnNpbS5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSB0aGlzLnNlbGVjdGVkTm9kZUlkKTtcbiAgICAgICAgaWYgKG5vZGUpIHtcbiAgICAgICAgICBpZiAobm9kZS50cm9waGljID09PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgICBpZiAoYXBwbHlQdXJnZUludmFzaXZlKHRoaXMuc2ltLCBub2RlLmlkLCB7IG9uU2Z4OiAocykgPT4gdGhpcy5hdWRpby5wbGF5KHMpIH0pKSB7XG4gICAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBhcHBseVJld2lsZCh0aGlzLnNpbSwgbm9kZS5pZCwgeyBvblNmeDogKHMpID0+IHRoaXMuYXVkaW8ucGxheShzKSB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFRpbGUpIHtcbiAgICAgICAgYXBwbHlCcmlkZ2VUaWxlKHRoaXMuc2ltLCB0aGlzLnNlbGVjdGVkVGlsZS5jb2wsIHRoaXMuc2VsZWN0ZWRUaWxlLnJvdywge1xuICAgICAgICAgIG9uU2Z4OiAocykgPT4gdGhpcy5hdWRpby5wbGF5KHMpLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBFbmQgU2NyZWVuIGJ1dHRvbnNcbiAgICB0aGlzLmJ0bkVuZFByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlbGVjdCcpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zaW0ubGV2ZWxJbmRleCArIDEpICUgQklPTUVfTEVWRUxTLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKG5leHRJZHgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuc2ltLmxldmVsSW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FbmRNZW51LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuc2hvd1RpdGxlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDYW52YXMgcG9pbnRlciBpbnRlcmFjdGlvbnNcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnBvaW50ZXJUeXBlID09PSAndG91Y2gnKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3QodGhpcy5zaW0sIGV2LmNsaWVudFgsIGV2LmNsaWVudFkpO1xuICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gaGl0Lm5vZGU/LmlkID8/IG51bGw7XG4gICAgICB0aGlzLmhvdmVyZWRUaWxlID0gaGl0LnRpbGUgPyB7IGNvbDogaGl0LnRpbGUuY29sLCByb3c6IGhpdC50aWxlLnJvdyB9IDogbnVsbDtcbiAgICAgIHRoaXMuc3luY0luc3BlY3RvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMuaG92ZXJlZFRpbGUgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jSW5zcGVjdG9yKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdCh0aGlzLnNpbSwgZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICB0aGlzLmhhbmRsZUJvYXJkQ2xpY2soaGl0Lm5vZGUsIGhpdC50aWxlKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYucmVwZWF0KSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuc2VsZWN0ZWRMZXZlbEluZGV4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXYua2V5ID09PSAnMScpIHRoaXMuc2V0VG9vbCgnaW5zcGVjdCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2V0VG9vbCgncmV3aWxkJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICczJykgdGhpcy5zZXRUb29sKCdwdXJnZScpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnNCcpIHRoaXMuc2V0VG9vbCgnYnJpZGdlJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICcgJyAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldFNwZWVkKHRoaXMuc3BlZWQgPT09IDAgPyAxIDogMCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2gnKSB7XG4gICAgICAgIHRoaXMubGVnZW5kUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicpO1xuICAgICAgICB0aGlzLmJ0bkxlZ2VuZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLmxlZ2VuZFBhbmVsLmNsYXNzTGlzdC5jb250YWlucygnb3BlbicpKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQm9hcmRDbGljayhub2RlOiBTcGVjaWVzTm9kZSB8IG51bGwsIHRpbGU6IEdyaWRUaWxlIHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IHNmeENiID0geyBvblNmeDogKHM6IFBhcmFtZXRlcnM8R2FtZUF1ZGlvWydwbGF5J10+WzBdKSA9PiB0aGlzLmF1ZGlvLnBsYXkocykgfTtcblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdyZXdpbGQnICYmIG5vZGUgJiYgbm9kZS50cm9waGljICE9PSAnaW52YXNpdmUnKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gbnVsbDtcbiAgICAgIGFwcGx5UmV3aWxkKHRoaXMuc2ltLCBub2RlLmlkLCBzZnhDYik7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncHVyZ2UnICYmIG5vZGUgJiYgbm9kZS50cm9waGljID09PSAnaW52YXNpdmUnKSB7XG4gICAgICBjb25zdCBjbGVhcmVkID0gYXBwbHlQdXJnZUludmFzaXZlKHRoaXMuc2ltLCBub2RlLmlkLCBzZnhDYik7XG4gICAgICBpZiAoY2xlYXJlZCAmJiB0aGlzLnNlbGVjdGVkTm9kZUlkID09PSBub2RlLmlkKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2JyaWRnZScgJiYgdGlsZSAmJiB0aWxlLnN0YXRlICE9PSAnaGVhbHRoeScpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0geyBjb2w6IHRpbGUuY29sLCByb3c6IHRpbGUucm93IH07XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICAgIGFwcGx5QnJpZGdlVGlsZSh0aGlzLnNpbSwgdGlsZS5jb2wsIHRpbGUucm93LCBzZnhDYik7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEZWZhdWx0IC8gSW5zcGVjdCBiZWhhdmlvcjogc2VsZWN0IG5vZGUgb3IgZGFtYWdlZCB0aWxlIHRvIHRyYWNlIHdlYiAmIHNob3cgb25lLXRhcCBhY3Rpb25cbiAgICBpZiAobm9kZSkge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IG51bGw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlbGVjdCcpO1xuICAgIH0gZWxzZSBpZiAodGlsZSkge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHsgY29sOiB0aWxlLmNvbCwgcm93OiB0aWxlLnJvdyB9O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZWxlY3QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc3luY0luc3BlY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRUb29sKG1vZGU6IFRvb2xNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gbW9kZTtcbiAgICBjb25zdCB0b29sQnRucyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudG9vbC1idG4nKTtcbiAgICB0b29sQnRucy5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGIuZGF0YXNldC50b29sID09PSBtb2RlKSk7XG4gIH1cblxuICBwcml2YXRlIHNldFNwZWVkKHNwZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zcGVlZCA9IHNwZDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTAnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3BkID09PSAwKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3BkID09PSAxKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTInKT8uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3BkID09PSAyKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBzdGFydExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkTGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEJJT01FX0xFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2ltID0gY3JlYXRlU2ltU3RhdGUodGhpcy5zZWxlY3RlZExldmVsSW5kZXgsICdwbGF5aW5nJyk7XG4gICAgdGhpcy5sYXN0U2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuc2V0U3BlZWQoMSk7XG4gICAgdGhpcy5zZXRUb29sKCdpbnNwZWN0Jyk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gY3JlYXRlU2ltU3RhdGUodGhpcy5zZWxlY3RlZExldmVsSW5kZXgsICd0aXRsZScpO1xuICAgIHRoaXMubGFzdFNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sZWdlbmRQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5FbmRTY3JlZW4oKTogdm9pZCB7XG4gICAgY29uc3QgaXNXaW4gPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCB0b3RhbEtleXN0b25lcyA9IHRoaXMuc2ltLm5vZGVzLmZpbHRlcigobikgPT4gbi5pc0tleXN0b25lKS5sZW5ndGg7XG4gICAgY29uc3QgbGl2aW5nS2V5c3RvbmVzID0gdGhpcy5zaW0ubm9kZXMuZmlsdGVyKChuKSA9PiBuLmlzS2V5c3RvbmUgJiYgIW4uY29sbGFwc2VkKS5sZW5ndGg7XG5cbiAgICBpZiAoaXNXaW4pIHtcbiAgICAgIHRoaXMuZW5kS2lja2VyLnRleHRDb250ZW50ID0gJ0JJT01FIFNUQUJJTElaRUQnO1xuICAgICAgdGhpcy5lbmRLaWNrZXIuc3R5bGUuY29sb3IgPSAnIzJlZTZhNic7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ubGV2ZWwubmFtZX0gUmVzdG9yZWRgO1xuICAgICAgdGhpcy5lbmRTdW1tYXJ5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1lvdXIga2V5c3RvbmUgcmVpbmZvcmNlbWVudHMgYW5kIGhhYml0YXQgY29ycmlkb3JzIGhlbGQgdGhlIGZvb2Qgd2ViIHRvZ2V0aGVyIGFnYWluc3QgdHJvcGhpYyBjb2xsYXBzZS4nO1xuICAgICAgdGhpcy5idG5FbmRQcmltYXJ5LnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5zaW0ubGV2ZWxJbmRleCA8IEJJT01FX0xFVkVMUy5sZW5ndGggLSAxID8gJ05leHQgQmlvbWUnIDogJ1JlcGxheSBLZWxwIENvdmUnO1xuXG4gICAgICAvLyBQZXJzaXN0IHZpY3RvcnkgJiBiZXN0IHNjb3JlXG4gICAgICBjb25zdCBsdmxJZCA9IHRoaXMuc2ltLmxldmVsLmlkO1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW2x2bElkXSA9IE1hdGgubWF4KFxuICAgICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZXNbbHZsSWRdID8/IDAsXG4gICAgICAgIHRoaXMuc2ltLnNjb3JlLFxuICAgICAgKTtcbiAgICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsSWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLnB1c2gobHZsSWQpO1xuICAgICAgfVxuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2tleXN0b25lX2Nhc2NhZGVfc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZEtpY2tlci50ZXh0Q29udGVudCA9ICdFQ09TWVNURU0gQ09MTEFQU0UnO1xuICAgICAgdGhpcy5lbmRLaWNrZXIuc3R5bGUuY29sb3IgPSAnI2ZmM2I2Yic7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ1Ryb3BoaWMgQ2FzY2FkZSBUcmlnZ2VyZWQnO1xuICAgICAgdGhpcy5lbmRTdW1tYXJ5LnRleHRDb250ZW50ID0gdGhpcy5zaW0uY29sbGFwc2VSZWFzb247XG4gICAgICB0aGlzLmJ0bkVuZFByaW1hcnkudGV4dENvbnRlbnQgPSAnUmV0cnkgQmlvbWUnO1xuICAgIH1cblxuICAgIHRoaXMuZW5kQmlvLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uYmlvZGl2ZXJzaXR5fSVgO1xuICAgIHRoaXMuZW5kS2V5c3RvbmVzLnRleHRDb250ZW50ID0gYCR7bGl2aW5nS2V5c3RvbmVzfSAvICR7dG90YWxLZXlzdG9uZXN9YDtcbiAgICB0aGlzLmVuZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLnNjb3JlKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPiAwKSB0aGlzLmdwQ29vbGRvd24gLT0gZHQ7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgZ3AgPSBwYWRzLmZpbmQoKHApID0+IHAgJiYgcC5jb25uZWN0ZWQpO1xuICAgIGlmICghZ3AgfHwgdGhpcy5ncENvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiBncC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMuc2VsZWN0ZWRMZXZlbEluZGV4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChncC5idXR0b25zWzJdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnNldFRvb2woJ3Jld2lsZCcpO1xuICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4yNTtcbiAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuc2V0VG9vbCgncHVyZ2UnKTtcbiAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMjU7XG4gICAgfSBlbHNlIGlmIChncC5idXR0b25zWzNdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnNldFRvb2woJ2JyaWRnZScpO1xuICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4yNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhd0R0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcblxuICAgIHRoaXMucG9sbEdhbWVwYWQocmF3RHQpO1xuXG4gICAgY29uc3Qgc2ltRHQgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHJhd0R0ICogdGhpcy5zcGVlZCA6IHJhd0R0O1xuICAgIHN0ZXBTaW11bGF0aW9uKHRoaXMuc2ltLCBzaW1EdCwge1xuICAgICAgb25TZng6IChzKSA9PiB0aGlzLmF1ZGlvLnBsYXkocyksXG4gICAgfSk7XG5cbiAgICAvLyBEZXRlY3QgdHJhbnNpdGlvbiB0byB2aWN0b3J5IC8gZ2FtZW92ZXJcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5vcGVuRW5kU2NyZWVuKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZm9jdXNJZCA9IHRoaXMuaG92ZXJlZE5vZGVJZCA/PyB0aGlzLnNlbGVjdGVkTm9kZUlkO1xuICAgIGNvbnN0IGNhc2NhZGU6IENhc2NhZGVIaWdobGlnaHQgfCBudWxsID0gZm9jdXNJZFxuICAgICAgPyBjb21wdXRlQ2FzY2FkZUhpZ2hsaWdodChmb2N1c0lkLCB0aGlzLnNpbS5lZGdlcylcbiAgICAgIDogbnVsbDtcblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2ltLCByYXdEdCwge1xuICAgICAgaG92ZXJlZE5vZGVJZDogdGhpcy5ob3ZlcmVkTm9kZUlkLFxuICAgICAgc2VsZWN0ZWROb2RlSWQ6IHRoaXMuc2VsZWN0ZWROb2RlSWQsXG4gICAgICBob3ZlcmVkVGlsZTogdGhpcy5ob3ZlcmVkVGlsZSxcbiAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgIGNhc2NhZGUsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH1cblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5leHRUcykgPT4gdGhpcy5sb29wKG5leHRUcykpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkTGV2ZWxUYWcudGV4dENvbnRlbnQgPSBgQklPTUUgJHt0aGlzLnNpbS5sZXZlbEluZGV4ICsgMX0gLyAke0JJT01FX0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZEJpb21lTmFtZS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmxldmVsLm5hbWU7XG5cbiAgICBjb25zdCBiaW8gPSB0aGlzLnNpbS5iaW9kaXZlcnNpdHk7XG4gICAgdGhpcy5odWRCaW9WYWwudGV4dENvbnRlbnQgPSBgJHtiaW99JWA7XG4gICAgdGhpcy5odWRCaW9WYWwuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIGJpbyA8IDU1ICYmIGJpbyA+PSA0Mik7XG4gICAgdGhpcy5odWRCaW9WYWwuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgYmlvIDwgNDIpO1xuICAgIHRoaXMuaHVkQmlvRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgYmlvKSl9JWA7XG4gICAgdGhpcy5odWRCaW9GaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgYmlvIDwgNDJcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmYzYjZiLCAjZmY3YjI5KSdcbiAgICAgICAgOiBiaW8gPCA1NVxuICAgICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmOWYxYywgI2ZmZDE2NiknXG4gICAgICAgICAgOiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMTZjOThkLCAjMmVlNmE2KSc7XG5cbiAgICBjb25zdCBkdXIgPSB0aGlzLnNpbS5sZXZlbC5kdXJhdGlvblNlY29uZHM7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCAodGhpcy5zaW0uZWxhcHNlZCAvIGR1cikgKiAxMDApO1xuICAgIHRoaXMuaHVkVGltZVZhbC50ZXh0Q29udGVudCA9IGAke2Zvcm1hdENsb2NrKHRoaXMuc2ltLmVsYXBzZWQpfSAvICR7Zm9ybWF0Q2xvY2soZHVyKX1gO1xuICAgIHRoaXMuaHVkU3RhYkZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcblxuICAgIHRoaXMuaHVkUnBWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcih0aGlzLnNpbS5ycCkpO1xuICAgIHRoaXMuaHVkUnBGaWxsLnN0eWxlLndpZHRoID0gYCR7KHRoaXMuc2ltLnJwIC8gdGhpcy5zaW0ubWF4UnApICogMTAwfSVgO1xuXG4gICAgaWYgKHRoaXMuc2ltLmJhbm5lcikge1xuICAgICAgdGhpcy5ldmVudEJhbm5lci50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmJhbm5lci50ZXh0O1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc05hbWUgPSBgdmlzaWJsZSAke3RoaXMuc2ltLmJhbm5lci50b25lfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NOYW1lID0gJyc7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSW5zcGVjdG9yKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgY29uc3QgZm9jdXNJZCA9IHRoaXMuaG92ZXJlZE5vZGVJZCA/PyB0aGlzLnNlbGVjdGVkTm9kZUlkO1xuICAgIGNvbnN0IG5vZGUgPSBmb2N1c0lkID8gdGhpcy5zaW0ubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gZm9jdXNJZCkgOiBudWxsO1xuXG4gICAgaWYgKG5vZGUpIHtcbiAgICAgIGNvbnN0IGNhc2NhZGUgPSBjb21wdXRlQ2FzY2FkZUhpZ2hsaWdodChub2RlLmlkLCB0aGlzLnNpbS5lZGdlcyk7XG4gICAgICB0aGlzLmluc3BOYW1lLnRleHRDb250ZW50ID0gbm9kZS5pc0tleXN0b25lID8gYFx1MjYwNSAke25vZGUubmFtZX1gIDogbm9kZS5uYW1lO1xuICAgICAgdGhpcy5pbnNwQmFkZ2UudGV4dENvbnRlbnQgPSBub2RlLmlzS2V5c3RvbmUgPyAnS2V5c3RvbmUnIDogbm9kZS50cm9waGljO1xuICAgICAgdGhpcy5pbnNwQmFkZ2UuY2xhc3NOYW1lID0gYHRyb3BoaWMtYmFkZ2UgJHtub2RlLmlzS2V5c3RvbmUgPyAna2V5c3RvbmUnIDogbm9kZS50cm9waGljfWA7XG4gICAgICB0aGlzLmluc3BEZXNjLnRleHRDb250ZW50ID0gbm9kZS5kZXNjcmlwdGlvbjtcbiAgICAgIHRoaXMuaW5zcE1ldHJpY3Muc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMuaW5zcEhwLnRleHRDb250ZW50ID0gYEhQICR7TWF0aC5yb3VuZChub2RlLmhlYWx0aCl9JWA7XG4gICAgICB0aGlzLmluc3BGb29kLnRleHRDb250ZW50ID1cbiAgICAgICAgbm9kZS50cm9waGljID09PSAnaW52YXNpdmUnID8gJ0hvYXJkaW5nJyA6IGBGb29kICR7TWF0aC5yb3VuZChub2RlLmZvb2RTdXBwbHkpfSVgO1xuICAgICAgY29uc3QgZG93bkNvdW50ID0gY2FzY2FkZS5kaXJlY3REb3duc3RyZWFtLnNpemUgKyBjYXNjYWRlLmluZGlyZWN0RG93bnN0cmVhbS5zaXplO1xuICAgICAgdGhpcy5pbnNwRGVwcy50ZXh0Q29udGVudCA9IGBMaW5rcyAke2Nhc2NhZGUuZGlyZWN0VXBzdHJlYW0uc2l6ZX1cdTIxOTIke2Rvd25Db3VudH1gO1xuXG4gICAgICAvLyBDb250ZXh0dWFsIGFjdGlvbiBidXR0b24gd2hlbiBzZWxlY3RlZFxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWROb2RlSWQgPT09IG5vZGUuaWQpIHtcbiAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgICBpZiAobm9kZS50cm9waGljID09PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLmNsYXNzTmFtZSA9ICdpbnNwZWN0b3ItYWN0aW9uLWJ0biBkYW5nZXInO1xuICAgICAgICAgIHRoaXMuaW5zcEFjdGlvbkJ0bi50ZXh0Q29udGVudCA9IGBQdXJnZSBJbnZhc2l2ZSAoJHtBQ1RJT05fQ09TVFMucHVyZ2V9IFJQKWA7XG4gICAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLmRpc2FibGVkID0gdGhpcy5zaW0ucnAgPCBBQ1RJT05fQ09TVFMucHVyZ2U7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgY29zdCA9IG5vZGUuY29sbGFwc2VkID8gQUNUSU9OX0NPU1RTLnJldml2ZSA6IEFDVElPTl9DT1NUUy5yZXdpbGQ7XG4gICAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLmNsYXNzTmFtZSA9ICdpbnNwZWN0b3ItYWN0aW9uLWJ0bic7XG4gICAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLnRleHRDb250ZW50ID0gbm9kZS5jb2xsYXBzZWRcbiAgICAgICAgICAgID8gYFJldml2ZSBTcGVjaWVzICgke2Nvc3R9IFJQKWBcbiAgICAgICAgICAgIDogYFJld2lsZCAmIEJvb3N0ICgke2Nvc3R9IFJQKWA7XG4gICAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLmRpc2FibGVkID0gdGhpcy5zaW0ucnAgPCBjb3N0O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmluc3BBY3Rpb25CdG4uc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB0aWxlQ29vcmRzID0gdGhpcy5ob3ZlcmVkVGlsZSA/PyB0aGlzLnNlbGVjdGVkVGlsZTtcbiAgICBjb25zdCB0aWxlID0gdGlsZUNvb3JkcyA/IHRoaXMuc2ltLnRpbGVzW3RpbGVDb29yZHMucm93XT8uW3RpbGVDb29yZHMuY29sXSA6IG51bGw7XG4gICAgaWYgKHRpbGUgJiYgdGlsZS5zdGF0ZSAhPT0gJ2hlYWx0aHknKSB7XG4gICAgICBjb25zdCBpc0ZpcmUgPSB0aWxlLnN0YXRlID09PSAnd2lsZGZpcmUnIHx8IHRpbGUuc3RhdGUgPT09ICd3aWxkZmlyZV93YXJuJztcbiAgICAgIHRoaXMuaW5zcE5hbWUudGV4dENvbnRlbnQgPSBpc0ZpcmUgPyAnV2lsZGZpcmUgUGF0Y2gnIDogJ0ZyYWdtZW50ZWQgSGFiaXRhdCc7XG4gICAgICB0aGlzLmluc3BCYWRnZS50ZXh0Q29udGVudCA9IGlzRmlyZSA/ICdIYXphcmQnIDogJ0ZyYWdtZW50ZWQnO1xuICAgICAgdGhpcy5pbnNwQmFkZ2UuY2xhc3NOYW1lID0gYHRyb3BoaWMtYmFkZ2UgJHtpc0ZpcmUgPyAnaW52YXNpdmUnIDogJ3BvbGxpbmF0b3InfWA7XG4gICAgICB0aGlzLmluc3BEZXNjLnRleHRDb250ZW50ID0gaXNGaXJlXG4gICAgICAgID8gJ0FjdGl2ZSBidXJuIHpvbmUgZm9yY2luZyBzcGVjaWVzIHRvIG1pZ3JhdGUgYW5kIGxlYXZpbmcgY2hhcnJlZCBzY2Fycy4nXG4gICAgICAgIDogJ0Jyb2tlbiBlY29sb2dpY2FsIGNvcnJpZG9yIHdlYWtlbmluZyBmb29kLXdlYiBmbG93IGFjcm9zcyB0aGlzIHRpbGUuJztcbiAgICAgIHRoaXMuaW5zcE1ldHJpY3Muc3R5bGUuZGlzcGxheSA9ICdub25lJztcblxuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnNlbGVjdGVkVGlsZSAmJlxuICAgICAgICB0aGlzLnNlbGVjdGVkVGlsZS5jb2wgPT09IHRpbGUuY29sICYmXG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlLnJvdyA9PT0gdGlsZS5yb3dcbiAgICAgICkge1xuICAgICAgICBjb25zdCBjb3N0ID0gaXNGaXJlID8gQUNUSU9OX0NPU1RTLmRvdXNlIDogQUNUSU9OX0NPU1RTLmJyaWRnZTtcbiAgICAgICAgdGhpcy5pbnNwQWN0aW9uQnRuLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgICB0aGlzLmluc3BBY3Rpb25CdG4uY2xhc3NOYW1lID0gJ2luc3BlY3Rvci1hY3Rpb24tYnRuIGN5YW4nO1xuICAgICAgICB0aGlzLmluc3BBY3Rpb25CdG4udGV4dENvbnRlbnQgPSBpc0ZpcmVcbiAgICAgICAgICA/IGBEb3VzZSBXaWxkZmlyZSAoJHtjb3N0fSBSUClgXG4gICAgICAgICAgOiBgQnJpZGdlIENvcnJpZG9yICgke2Nvc3R9IFJQKWA7XG4gICAgICAgIHRoaXMuaW5zcEFjdGlvbkJ0bi5kaXNhYmxlZCA9IHRoaXMuc2ltLnJwIDwgY29zdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaW5zcEFjdGlvbkJ0bi5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuaW5zcE5hbWUudGV4dENvbnRlbnQgPSAnVHJhY2UgdGhlIEZvb2QgV2ViJztcbiAgICB0aGlzLmluc3BCYWRnZS50ZXh0Q29udGVudCA9ICdJbnNwZWN0b3InO1xuICAgIHRoaXMuaW5zcEJhZGdlLmNsYXNzTmFtZSA9ICd0cm9waGljLWJhZGdlJztcbiAgICB0aGlzLmluc3BEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICdIb3ZlciBvciB0YXAgYW55IGdsb3dpbmcgc3BlY2llcyBub2RlIHRvIHRyYWNlIHVwc3RyZWFtIGZvb2Qgc291cmNlcyBhbmQgZG93bnN0cmVhbSB0cm9waGljIGNhc2NhZGVzLic7XG4gICAgdGhpcy5pbnNwTWV0cmljcy5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHRoaXMuaW5zcEFjdGlvbkJ0bi5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhcHAgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogYXBwLnNpbS5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zaW0uc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IGFwcC5zaW0ubm9kZXMuZmlsdGVyKChuKSA9PiBuLmlzS2V5c3RvbmUgJiYgIW4uY29sbGFwc2VkKS5sZW5ndGgsXG4gICAgICAgICAgYmlvZGl2ZXJzaXR5OiBhcHAuc2ltLmJpb2RpdmVyc2l0eSxcbiAgICAgICAgICBycDogTWF0aC5mbG9vcihhcHAuc2ltLnJwKSxcbiAgICAgICAgICBlbGFwc2VkOiBOdW1iZXIoYXBwLnNpbS5lbGFwc2VkLnRvRml4ZWQoMikpLFxuICAgICAgICAgIGxldmVsSW5kZXg6IGFwcC5zaW0ubGV2ZWxJbmRleCxcbiAgICAgICAgICBzcGVlZDogYXBwLnNwZWVkLFxuICAgICAgICAgIHRvb2w6IGFwcC5hY3RpdmVUb29sLFxuICAgICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc3RlcFNpbXVsYXRpb24oYXBwLnNpbSwgZHQpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChhcHAuc2ltLnNjcmVlbiAhPT0gYXBwLmxhc3RTY3JlZW4pIHtcbiAgICAgICAgICBhcHAubGFzdFNjcmVlbiA9IGFwcC5zaW0uc2NyZWVuO1xuICAgICAgICAgIGlmIChhcHAuc2ltLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IGFwcC5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgICBhcHAub3BlbkVuZFNjcmVlbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBhcHAuc3luY0h1ZCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBhcHAuc2V0U3BlZWQoMCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBhcHAuc2V0U3BlZWQoMSk7XG4gICAgICB9LFxuICAgICAgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIGFwcC5zdGFydExldmVsKGluZGV4KTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgS2V5c3RvbmVDYXNjYWRlQXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNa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SyxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sUUFBUSxNQUFNLENBQUM7QUFDcEQ7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLFlBQVksTUFBTSxDQUFDO0FBQ3hELGVBQUssS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sUUFBUSxNQUFNLElBQUksSUFBSTtBQUMzRCxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLFFBQVEsTUFBTSxJQUFJLElBQUk7QUFDM0Q7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLFlBQVksTUFBTSxDQUFDO0FBQ3hELGVBQUssV0FBVyxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUM5QztBQUFBLFFBQ0YsS0FBSztBQUNILGVBQUssS0FBSyxLQUFLLE1BQU0sUUFBUSxLQUFLLE1BQU0sWUFBWSxLQUFLLENBQUM7QUFDMUQsZUFBSyxLQUFLLEtBQUssTUFBTSxLQUFLLFFBQVEsTUFBTSxRQUFRLE1BQU0sSUFBSSxJQUFJO0FBQzlEO0FBQUEsUUFDRixLQUFLO0FBQ0gsZUFBSyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssTUFBTSxZQUFZLE1BQU0sQ0FBQztBQUN4RCxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxLQUFLLFlBQVksTUFBTSxJQUFJLElBQUk7QUFDOUQ7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxNQUFNLFlBQVksTUFBTSxDQUFDO0FBQ3ZELGVBQUssS0FBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLElBQUksSUFBSTtBQUM3RDtBQUFBLFFBQ0YsS0FBSztBQUNILGVBQUssV0FBVyxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sQ0FBQztBQUM3QyxlQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLFlBQVksTUFBTSxDQUFDO0FBQ3RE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
