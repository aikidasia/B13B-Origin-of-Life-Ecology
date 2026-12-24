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
  var PENTATONIC_HZ = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
  var LoomAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastPulseSfxTime = 0;
    // Gentle feedback-loop harmonic hum
    humGain = null;
    humOscA = null;
    humOscB = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "synapse_loom_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({ bgm: "assets/audio/ambient_loom.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStart() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
      this.ensureHumNodes();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      return muted;
    }
    ensureHumNodes() {
      const ctx = this.audio.context;
      const sfxOut = this.audio.sfxGain;
      if (!ctx || !sfxOut || this.humGain) return;
      const gain = ctx.createGain();
      gain.gain.value = 1e-4;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      const oscA = ctx.createOscillator();
      oscA.type = "sine";
      oscA.frequency.value = 130.81;
      const oscB = ctx.createOscillator();
      oscB.type = "triangle";
      oscB.frequency.value = 196;
      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(sfxOut);
      oscA.start();
      oscB.start();
      this.humGain = gain;
      this.humOscA = oscA;
      this.humOscB = oscB;
    }
    updateFeedbackHum(activeLoopCount) {
      const ctx = this.audio.context;
      if (!ctx || !this.humGain) return;
      const target = activeLoopCount > 0 && !this.audio.isMuted() ? Math.min(0.055, 0.025 + activeLoopCount * 0.012) : 1e-4;
      this.humGain.gain.setTargetAtTime(target, ctx.currentTime, 0.25);
    }
    playTone(freq, duration, volume, type = "sine", delay = 0, detune = 0) {
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || this.audio.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (detune !== 0) osc.detune.setValueAtTime(detune, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(2e-4, volume), now + 0.018);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playUiClick() {
      this.unlockAndStart();
      this.playTone(587.33, 0.09, 0.08, "sine");
      this.playTone(880, 0.07, 0.04, "triangle", 0.02);
    }
    playPlace(rowNorm) {
      this.unlockAndStart();
      const idx = Math.max(0, Math.min(PENTATONIC_HZ.length - 1, Math.round((1 - rowNorm) * (PENTATONIC_HZ.length - 2))));
      const base = PENTATONIC_HZ[idx];
      this.playTone(base, 0.34, 0.14, "sine");
      this.playTone(base * 1.5, 0.28, 0.06, "triangle", 0.03);
    }
    playWire(rowNorm) {
      this.unlockAndStart();
      const idx = Math.max(0, Math.min(PENTATONIC_HZ.length - 2, Math.round((1 - rowNorm) * (PENTATONIC_HZ.length - 3))));
      const n1 = PENTATONIC_HZ[idx];
      const n2 = PENTATONIC_HZ[idx + 1];
      this.playTone(n1, 0.24, 0.11, "sine");
      this.playTone(n2, 0.32, 0.12, "triangle", 0.06);
    }
    playRemove() {
      this.unlockAndStart();
      this.playTone(329.63, 0.12, 0.09, "triangle");
      this.playTone(220, 0.15, 0.08, "sine", 0.045);
    }
    playPulseArrive(stabilized, amplified) {
      const ctx = this.audio.context;
      if (!ctx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastPulseSfxTime < 0.28) return;
      this.lastPulseSfxTime = now;
      const base = amplified ? 659.25 : stabilized ? 523.25 : 440;
      this.playTone(base, 0.22, 0.045, "sine");
      if (stabilized) {
        this.playTone(base * 1.5, 0.26, 0.03, "triangle", 0.04);
      }
    }
    playLoopStabilize() {
      this.unlockAndStart();
      const chord = [261.63, 329.63, 392, 523.25];
      chord.forEach((hz, i) => {
        this.playTone(hz, 0.78, 0.09, i % 2 === 0 ? "sine" : "triangle", i * 0.055);
      });
    }
    playLevelComplete() {
      this.unlockAndStart();
      const notes = [261.63, 329.63, 392, 493.88, 587.33, 739.99, 783.99];
      notes.forEach((hz, i) => {
        this.playTone(hz, 1.35, 0.095, i < 3 ? "sine" : "triangle", i * 0.075);
      });
    }
    dispose() {
      try {
        this.humOscA?.stop();
        this.humOscB?.stop();
      } catch {
      }
      this.audio.dispose();
    }
  };

  // src/levels.ts
  var MODALITY_COLORS = {
    color: "#ff7eb6",
    // Coral-Pink
    shape: "#5ef2c2",
    // Mint
    motion: "#66d9ff"
    // Sky-Cyan
  };
  var MODULE_COLORS = {
    sensory: "#ff7eb6",
    memory: "#c49bff",
    // Lavender
    attention: "#ffd97d",
    // Soft Gold
    relay: "#8be9fd",
    // Sky-Mint
    core: "#e8dcff"
    // Iridescent Pearl
  };
  var LEVELS = [
    {
      id: "layer-1-reflex",
      index: 0,
      name: "Layer 1: Basic Reflex",
      subtitle: "Sensory Pathway",
      perceptTitle: "Simple Sensation \u2014 Light Detected",
      perceptInsight: "A single feedforward pathway turns raw photoreception into an immediate reflex, before memory or attention even awaken.",
      hint: "Drag a wire from the Coral Color node at the bottom straight up to the Awareness Core at the top.",
      cols: 9,
      rows: 6,
      blockedCells: [
        { col: 3, row: 2 },
        { col: 5, row: 2 }
      ],
      presetNodes: [
        { id: "s-color", kind: "sensory", col: 4, row: 5, modality: "color", label: "Color" },
        { id: "core-1", kind: "core", col: 4, row: 0, label: "Awareness Core" }
      ],
      inventory: {
        memory: 1,
        attention: 0,
        relay: 2
      },
      goal: {
        modalities: ["color"],
        requireStabilized: false,
        requireAmplified: false,
        targetCoherence: 100
      }
    },
    {
      id: "layer-2-memory",
      index: 1,
      name: "Layer 2: Predictive Echo",
      subtitle: "Feedback Loop",
      perceptTitle: "Persistent Hue \u2014 Stable Red",
      perceptInsight: "By feeding predictions from Memory back down to Sensory input, prediction error cancels out and a fleeting spark becomes a stable impression.",
      hint: "Place a Memory module between Color and Core. Wire Color \u2192 Memory \u2192 Core, then wire Memory \u2192 Color to close the feedback loop!",
      cols: 9,
      rows: 6,
      blockedCells: [
        { col: 2, row: 2 },
        { col: 6, row: 2 }
      ],
      presetNodes: [
        { id: "s-color", kind: "sensory", col: 4, row: 5, modality: "color", label: "Color" },
        { id: "core-1", kind: "core", col: 4, row: 0, label: "Awareness Core" }
      ],
      inventory: {
        memory: 2,
        attention: 0,
        relay: 2
      },
      goal: {
        modalities: ["color"],
        requireStabilized: true,
        requireAmplified: false,
        targetCoherence: 100
      }
    },
    {
      id: "layer-3-attention",
      index: 2,
      name: "Layer 3: Focused Spotlight",
      subtitle: "Attention Amplification",
      perceptTitle: "Bound Object \u2014 Luminous Sphere",
      perceptInsight: "Attention spotlights bind separate color and shape streams together, amplifying their clarity so higher cortical layers can register a unified form.",
      hint: "Place an Attention module in the middle. Wire both Color and Shape into Attention, then route Attention up to the Awareness Core.",
      cols: 9,
      rows: 6,
      blockedCells: [
        { col: 4, row: 3 },
        { col: 1, row: 2 },
        { col: 7, row: 2 }
      ],
      presetNodes: [
        { id: "s-color", kind: "sensory", col: 2, row: 5, modality: "color", label: "Color" },
        { id: "s-shape", kind: "sensory", col: 6, row: 5, modality: "shape", label: "Shape" },
        { id: "core-1", kind: "core", col: 4, row: 0, label: "Awareness Core" }
      ],
      inventory: {
        memory: 2,
        attention: 2,
        relay: 3
      },
      goal: {
        modalities: ["color", "shape"],
        requireStabilized: false,
        requireAmplified: true,
        targetCoherence: 100
      }
    },
    {
      id: "layer-4-apple",
      index: 3,
      name: "Layer 4: The Red Apple",
      subtitle: "Unified Percept",
      perceptTitle: "Conscious Percept \u2014 A Red Apple",
      perceptInsight: "Neither the color neuron nor the shape neuron knows an apple\u2014yet when predictive memory loops stabilize both streams under focused attention, the percept emerges.",
      hint: "Wire Color and Shape into Memory (with a feedback wire back to Color or Shape to stabilize!), then route Memory \u2192 Attention \u2192 Awareness Core.",
      cols: 9,
      rows: 6,
      blockedCells: [
        { col: 3, row: 2 },
        { col: 5, row: 2 },
        { col: 4, row: 4 }
      ],
      presetNodes: [
        { id: "s-color", kind: "sensory", col: 2, row: 5, modality: "color", label: "Red Hue" },
        { id: "s-shape", kind: "sensory", col: 6, row: 5, modality: "shape", label: "Round Form" },
        { id: "core-1", kind: "core", col: 4, row: 0, label: "Red Apple Core" }
      ],
      inventory: {
        memory: 3,
        attention: 2,
        relay: 3
      },
      goal: {
        modalities: ["color", "shape"],
        requireStabilized: true,
        requireAmplified: true,
        targetCoherence: 100
      }
    },
    {
      id: "layer-5-world",
      index: 4,
      name: "Layer 5: World-Modeling",
      subtitle: "Emergent Ant-Hill Mind",
      perceptTitle: "Unified World-Model \u2014 Living Consciousness",
      perceptInsight: "Like an ant colony building a cathedral without a blueprint, layered loops of color, shape, motion, memory, and attention weave a living model of reality.",
      hint: "Merge Color, Shape, and Motion through Memory-Prediction loops and Attention-Spotlights, then feed the stabilized, amplified stream into the Apex Core.",
      cols: 9,
      rows: 6,
      blockedCells: [
        { col: 2, row: 3 },
        { col: 6, row: 3 },
        { col: 4, row: 2 }
      ],
      presetNodes: [
        { id: "s-color", kind: "sensory", col: 1, row: 5, modality: "color", label: "Color" },
        { id: "s-shape", kind: "sensory", col: 4, row: 5, modality: "shape", label: "Shape" },
        { id: "s-motion", kind: "sensory", col: 7, row: 5, modality: "motion", label: "Motion" },
        { id: "core-1", kind: "core", col: 4, row: 0, label: "Apex Awareness" }
      ],
      inventory: {
        memory: 4,
        attention: 3,
        relay: 4
      },
      goal: {
        modalities: ["color", "shape", "motion"],
        requireStabilized: true,
        requireAmplified: true,
        targetCoherence: 100
      }
    },
    {
      id: "sandbox-loom",
      index: 5,
      name: "Open Loom",
      subtitle: "Free-Play Sandbox",
      perceptTitle: "Infinite Resonance",
      perceptInsight: "Experiment freely with multi-layer neural topologies, nested feedback loops, and emergent prism harmonies.",
      hint: "Place any sensory emitters, memory loops, attention spotlights, relays, or awareness cores freely.",
      isSandbox: true,
      cols: 9,
      rows: 6,
      blockedCells: [],
      presetNodes: [
        { id: "sb-color", kind: "sensory", col: 2, row: 5, modality: "color", label: "Color" },
        { id: "sb-shape", kind: "sensory", col: 4, row: 5, modality: "shape", label: "Shape" },
        { id: "sb-motion", kind: "sensory", col: 6, row: 5, modality: "motion", label: "Motion" },
        { id: "sb-core", kind: "core", col: 4, row: 0, label: "Awareness Core" }
      ],
      inventory: {
        memory: 99,
        attention: 99,
        relay: 99
      },
      goal: {
        modalities: ["color", "shape", "motion"],
        requireStabilized: true,
        requireAmplified: true,
        targetCoherence: 100
      }
    }
  ];

  // src/renderer.ts
  var LoomRenderer = class {
    canvas;
    ctx;
    bgImage = null;
    bgLoaded = false;
    layout = {
      width: 1280,
      height: 720,
      cellSize: 80,
      originX: 160,
      originY: 110,
      gridW: 720,
      gridH: 480
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      const img = new Image();
      img.onload = () => {
        this.bgImage = img;
        this.bgLoaded = true;
      };
      img.src = "assets/bg_prism_loom.png";
    }
    resize(cols, rows) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(260, window.innerHeight);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const compact = h < 480 || w < 720;
      const topPad = compact ? 62 : 78;
      const bottomPad = compact ? 114 : 148;
      const sidePad = compact ? 22 : 48;
      const availW = Math.max(200, w - sidePad * 2);
      const availH = Math.max(160, h - topPad - bottomPad);
      const cellSize = Math.floor(Math.min(availW / cols, availH / rows));
      const gridW = cellSize * cols;
      const gridH = cellSize * rows;
      const originX = Math.floor((w - gridW) / 2);
      const originY = Math.floor(topPad + (availH - gridH) / 2);
      this.layout = { width: w, height: h, cellSize, originX, originY, gridW, gridH };
    }
    cellToScreen(col, row) {
      return {
        x: this.layout.originX + (col + 0.5) * this.layout.cellSize,
        y: this.layout.originY + (row + 0.5) * this.layout.cellSize
      };
    }
    screenToCell(x, y, cols, rows) {
      const col = Math.floor((x - this.layout.originX) / this.layout.cellSize);
      const row = Math.floor((y - this.layout.originY) / this.layout.cellSize);
      if (col < 0 || row < 0 || col >= cols || row >= rows) return null;
      return { col, row };
    }
    getWireControlPoint(from, to, hasReverse) {
      const p1 = this.cellToScreen(from.col, from.row);
      const p2 = this.cellToScreen(to.col, to.row);
      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const offset = hasReverse ? Math.min(48, Math.max(26, len * 0.24)) : Math.min(20, len * 0.08);
      const nx = -dy / len;
      const ny = dx / len;
      return {
        x1: p1.x,
        y1: p1.y,
        cx: mx + nx * offset,
        cy: my + ny * offset,
        x2: p2.x,
        y2: p2.y
      };
    }
    hitTestNode(sim, x, y) {
      const hitR = Math.max(24, this.layout.cellSize * 0.44);
      let best = null;
      let bestD = hitR;
      for (const n of sim.nodes) {
        const p = this.cellToScreen(n.col, n.row);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d <= bestD) {
          bestD = d;
          best = n;
        }
      }
      return best;
    }
    hitTestWire(sim, x, y) {
      let best = null;
      let bestD = 15;
      for (const w of sim.wires) {
        const from = sim.getNodeById(w.fromId);
        const to = sim.getNodeById(w.toId);
        if (!from || !to) continue;
        const hasRev = sim.wires.some((o) => o.fromId === w.toId && o.toId === w.fromId);
        const pts = this.getWireControlPoint(from, to, hasRev);
        for (let i = 1; i <= 15; i++) {
          const t = i / 16;
          const inv = 1 - t;
          const bx = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
          const by = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;
          const d = Math.hypot(x - bx, y - by);
          if (d < bestD) {
            bestD = d;
            best = w;
          }
        }
      }
      return best;
    }
    render(sim, ui) {
      const ctx = this.ctx;
      const { width, height, cellSize, originX, originY, gridW, gridH } = this.layout;
      ctx.fillStyle = "#090d1c";
      ctx.fillRect(0, 0, width, height);
      if (this.bgLoaded && this.bgImage) {
        ctx.save();
        ctx.globalAlpha = 0.48;
        const scale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
        const dw = this.bgImage.width * scale;
        const dh = this.bgImage.height * scale;
        ctx.drawImage(this.bgImage, (width - dw) / 2, (height - dh) / 2, dw, dh);
        ctx.restore();
      }
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.18,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      vig.addColorStop(0, "rgba(18, 26, 56, 0.08)");
      vig.addColorStop(1, "rgba(6, 9, 20, 0.65)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
      this.drawGridStrata(sim);
      this.drawFeedbackRings(sim);
      this.drawBlockedCells(sim);
      if (!sim.isAttractMode && sim.level.index === 0 && sim.wires.length === 0) {
        this.drawLevel1Guide(sim);
      }
      for (const wire of sim.wires) {
        this.drawWire(sim, wire, ui.hoverWireId === wire.id, ui.selectedTool === "erase");
      }
      if (ui.wireStartNodeId) {
        const startNode = sim.getNodeById(ui.wireStartNodeId);
        if (startNode) {
          const p1 = this.cellToScreen(startNode.col, startNode.row);
          ctx.save();
          ctx.strokeStyle = "rgba(102, 217, 255, 0.85)";
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]);
          ctx.lineDashOffset = -sim.elapsed * 32;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(ui.pointerX, ui.pointerY);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (!sim.isAttractMode && !ui.isDraggingWire && ui.hoverCell && ui.selectedTool !== "wire" && ui.selectedTool !== "erase" && !sim.isCellBlocked(ui.hoverCell.col, ui.hoverCell.row) && !sim.getNodeAt(ui.hoverCell.col, ui.hoverCell.row)) {
        this.drawGhostPlacement(ui.hoverCell, ui.selectedTool);
      }
      this.drawPulses(sim);
      for (const node of sim.nodes) {
        const isHovered = ui.hoverNodeId === node.id;
        const isWireSource = ui.wireStartNodeId === node.id;
        this.drawNode(sim, node, isHovered, isWireSource, ui.selectedTool === "erase");
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const pt of sim.particles) {
        const sx = originX + (pt.x + 0.5) * cellSize;
        const sy = originY + (pt.y + 0.5) * cellSize;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = this.hexToRgba(pt.color, alpha * 0.85);
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "rgba(164, 188, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.strokeRect(originX, originY, gridW, gridH);
      ctx.restore();
    }
    drawGridStrata(sim) {
      const ctx = this.ctx;
      const { cellSize, originX, originY, gridW, gridH } = this.layout;
      const { cols, rows } = sim.level;
      const bandTop = ctx.createLinearGradient(0, originY, 0, originY + gridH);
      bandTop.addColorStop(0, "rgba(196, 155, 255, 0.08)");
      bandTop.addColorStop(0.5, "rgba(102, 217, 255, 0.04)");
      bandTop.addColorStop(1, "rgba(255, 126, 182, 0.07)");
      ctx.fillStyle = bandTop;
      ctx.fillRect(originX, originY, gridW, gridH);
      ctx.save();
      ctx.strokeStyle = "rgba(155, 182, 255, 0.09)";
      ctx.lineWidth = 1;
      for (let c = 1; c < cols; c++) {
        const x = originX + c * cellSize;
        ctx.beginPath();
        ctx.moveTo(x, originY);
        ctx.lineTo(x, originY + gridH);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = originY + r * cellSize;
        ctx.beginPath();
        ctx.moveTo(originX, y);
        ctx.lineTo(originX + gridW, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(176, 204, 255, 0.18)";
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const p = this.cellToScreen(c, r);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (originX >= 56) {
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(220, 206, 255, 0.45)";
        ctx.fillText("AWARENESS", originX - 10, originY + cellSize * 0.5);
        ctx.fillStyle = "rgba(155, 218, 255, 0.38)";
        ctx.fillText("INTEGRATION", originX - 10, originY + gridH * 0.5);
        ctx.fillStyle = "rgba(255, 166, 206, 0.45)";
        ctx.fillText("SENSORY", originX - 10, originY + gridH - cellSize * 0.5);
      }
      ctx.restore();
    }
    drawFeedbackRings(sim) {
      const ctx = this.ctx;
      const { cellSize, originX, originY } = this.layout;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const cluster of sim.loopClusters) {
        const cx = originX + (cluster.colCenter + 0.5) * cellSize;
        const cy = originY + (cluster.rowCenter + 0.5) * cellSize;
        const baseR = cluster.radiusCells * cellSize;
        const pulse = 1 + Math.sin(sim.elapsed * 2.4 + cluster.phase) * 0.04;
        const grad = ctx.createRadialGradient(cx, cy, baseR * 0.15, cx, cy, baseR * 1.25);
        grad.addColorStop(0, "rgba(196, 155, 255, 0.13)");
        grad.addColorStop(0.65, "rgba(94, 242, 194, 0.06)");
        grad.addColorStop(1, "rgba(196, 155, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 1.25, 0, Math.PI * 2);
        ctx.fill();
        const ringColors = ["rgba(196, 155, 255, 0.42)", "rgba(102, 217, 255, 0.28)", "rgba(255, 126, 182, 0.24)"];
        ringColors.forEach((col, idx) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sim.elapsed * (idx % 2 === 0 ? 0.22 : -0.18) + idx);
          ctx.strokeStyle = col;
          ctx.lineWidth = idx === 0 ? 1.8 : 1.2;
          ctx.setLineDash(idx === 0 ? [10, 8] : [5, 9]);
          ctx.beginPath();
          ctx.arc(0, 0, baseR * (0.78 + idx * 0.16) * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
      }
      for (const r of sim.rings) {
        const cx = originX + (r.x + 0.5) * cellSize;
        const cy = originY + (r.y + 0.5) * cellSize;
        ctx.strokeStyle = this.hexToRgba(r.color, r.alpha);
        ctx.lineWidth = r.lineWidth;
        ctx.beginPath();
        ctx.arc(cx, cy, r.radius * cellSize, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawBlockedCells(sim) {
      const ctx = this.ctx;
      const r = this.layout.cellSize * 0.34;
      for (const cell of sim.level.blockedCells) {
        const p = this.cellToScreen(cell.col, cell.row);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i + Math.PI / 6;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(22, 30, 58, 0.85)";
        ctx.fill();
        ctx.strokeStyle = "rgba(128, 150, 210, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = "rgba(170, 195, 255, 0.14)";
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.25);
        ctx.lineTo(r * 0.45, r * 0.25);
        ctx.moveTo(0, -r * 0.65);
        ctx.lineTo(0, r * 0.65);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawLevel1Guide(sim) {
      const sensory = sim.nodes.find((n) => n.kind === "sensory");
      const core = sim.nodes.find((n) => n.kind === "core");
      if (!sensory || !core) return;
      const p1 = this.cellToScreen(sensory.col, sensory.row);
      const p2 = this.cellToScreen(core.col, core.row);
      const ctx = this.ctx;
      ctx.save();
      const pulseAlpha = 0.28 + Math.sin(sim.elapsed * 3.2) * 0.16;
      ctx.strokeStyle = `rgba(255, 168, 208, ${pulseAlpha})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -sim.elapsed * 28;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - this.layout.cellSize * 0.34);
      ctx.lineTo(p2.x, p2.y + this.layout.cellSize * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    drawWire(sim, wire, isHovered, eraseMode) {
      const from = sim.getNodeById(wire.fromId);
      const to = sim.getNodeById(wire.toId);
      if (!from || !to) return;
      const hasRev = sim.wires.some((o) => o.fromId === wire.toId && o.toId === wire.fromId);
      const pts = this.getWireControlPoint(from, to, hasRev);
      const ctx = this.ctx;
      let baseColor = "#7cb8ff";
      if (wire.inFeedbackLoop) baseColor = MODULE_COLORS.memory;
      else if (from.kind === "sensory" && from.modality) baseColor = MODALITY_COLORS[from.modality];
      else if (from.kind === "attention") baseColor = MODULE_COLORS.attention;
      else if (from.kind === "memory") baseColor = MODULE_COLORS.memory;
      if (isHovered && eraseMode) {
        baseColor = "#ff5e84";
      }
      ctx.save();
      ctx.strokeStyle = this.hexToRgba(baseColor, 0.22 + wire.activity * 0.28 + (isHovered ? 0.25 : 0));
      ctx.lineWidth = isHovered ? 10 : 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pts.x1, pts.y1);
      ctx.quadraticCurveTo(pts.cx, pts.cy, pts.x2, pts.y2);
      ctx.stroke();
      ctx.strokeStyle = this.hexToRgba(baseColor, 0.72 + wire.activity * 0.28);
      ctx.lineWidth = wire.inFeedbackLoop ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.moveTo(pts.x1, pts.y1);
      ctx.quadraticCurveTo(pts.cx, pts.cy, pts.x2, pts.y2);
      ctx.stroke();
      const t = 0.52;
      const inv = 1 - t;
      const mx = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
      const my = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;
      const tx = 2 * inv * (pts.cx - pts.x1) + 2 * t * (pts.x2 - pts.cx);
      const ty = 2 * inv * (pts.cy - pts.y1) + 2 * t * (pts.y2 - pts.cy);
      const angle = Math.atan2(ty, tx);
      ctx.translate(mx, my);
      ctx.rotate(angle);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-4, -3.5);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawPulses(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const pulse of sim.pulses) {
        const wire = sim.wires.find((w) => w.id === pulse.wireId);
        if (!wire) continue;
        const from = sim.getNodeById(wire.fromId);
        const to = sim.getNodeById(wire.toId);
        if (!from || !to) continue;
        const hasRev = sim.wires.some((o) => o.fromId === wire.toId && o.toId === wire.fromId);
        const pts = this.getWireControlPoint(from, to, hasRev);
        const t = pulse.progress;
        const inv = 1 - t;
        const px = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
        const py = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;
        const primaryColor = this.getPulseColor(pulse.modalities, pulse.clarity >= 2);
        const radius = pulse.clarity >= 2 ? 7.5 : 5.5;
        const grad = ctx.createRadialGradient(px, py, 1, px, py, radius * 2.8);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, this.hexToRgba(primaryColor, 0.92));
        grad.addColorStop(1, this.hexToRgba(primaryColor, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius * 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (pulse.stabilized) {
          ctx.strokeStyle = "rgba(196, 155, 255, 0.9)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, radius + 3.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (pulse.clarity >= 2) {
          ctx.strokeStyle = "rgba(255, 217, 125, 0.95)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, py - radius - 4);
          ctx.lineTo(px + radius + 4, py);
          ctx.lineTo(px, py + radius + 4);
          ctx.lineTo(px - radius - 4, py);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawNode(sim, node, isHovered, isWireSource, eraseMode) {
      const ctx = this.ctx;
      const p = this.cellToScreen(node.col, node.row);
      const r = Math.min(34, Math.max(18, this.layout.cellSize * (node.kind === "core" ? 0.42 : 0.34)));
      let accent = MODULE_COLORS[node.kind];
      if (node.kind === "sensory" && node.modality) {
        accent = MODALITY_COLORS[node.modality];
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      const glowR = r * (1.85 + node.pulseGlow * 0.45);
      const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, glowR);
      aura.addColorStop(0, this.hexToRgba(accent, 0.34 + node.pulseGlow * 0.25));
      aura.addColorStop(1, this.hexToRgba(accent, 0));
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
      if (node.inFeedbackLoop) {
        ctx.save();
        ctx.rotate(sim.elapsed * 0.8);
        ctx.strokeStyle = "rgba(196, 155, 255, 0.82)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (isHovered || isWireSource) {
        ctx.strokeStyle = eraseMode && !node.fixed ? "#ff5e84" : isWireSource ? "#66d9ff" : "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      if (node.kind === "sensory") {
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.92, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.92, 0);
        ctx.closePath();
      } else if (node.kind === "memory") {
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i - Math.PI / 2;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      } else if (node.kind === "attention") {
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 4 * i;
          const rad = i % 2 === 0 ? r * 1.06 : r * 0.72;
          const x = Math.cos(a) * rad;
          const y = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      } else if (node.kind === "relay") {
        ctx.moveTo(0, -r * 0.98);
        ctx.lineTo(r * 0.92, r * 0.75);
        ctx.lineTo(-r * 0.92, r * 0.75);
        ctx.closePath();
      } else {
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 4 * i + Math.PI / 8;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
      const fillGrad = ctx.createLinearGradient(-r, -r, r, r);
      fillGrad.addColorStop(0, this.hexToRgba(accent, 0.36 + node.pulseGlow * 0.22));
      fillGrad.addColorStop(1, "rgba(13, 19, 44, 0.92)");
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.strokeStyle = this.hexToRgba(accent, 0.95);
      ctx.lineWidth = node.kind === "core" ? 2.6 : 2;
      ctx.stroke();
      this.drawNodeGlyph(sim, node, r, accent);
      if (node.kind === "core") {
        const arcR = r + 7;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, 0, Math.PI * 2);
        ctx.stroke();
        if (node.coherence > 0) {
          const endA = -Math.PI / 2 + Math.min(100, node.coherence) / 100 * Math.PI * 2;
          ctx.strokeStyle = node.coherence >= 99 ? "#5ef2c2" : "#ffd97d";
          ctx.lineWidth = 3.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(0, 0, arcR, -Math.PI / 2, endA);
          ctx.stroke();
        }
      }
      const labelText = node.label ?? (node.kind === "memory" ? "Memory" : node.kind === "attention" ? "Attention" : node.kind === "relay" ? "Relay" : "");
      if (labelText && this.layout.cellSize >= 46) {
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "rgba(9, 13, 28, 0.82)";
        const tw = ctx.measureText(labelText).width + 10;
        const ly = r + (node.kind === "core" ? 11 : 6);
        ctx.fillRect(-tw / 2, ly - 1, tw, 15);
        ctx.fillStyle = "#edf3ff";
        ctx.fillText(labelText, 0, ly + 1);
      }
      ctx.restore();
    }
    drawNodeGlyph(sim, node, r, accent) {
      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      if (node.kind === "sensory") {
        if (node.modality === "color") {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
          ctx.stroke();
        } else if (node.modality === "shape") {
          const s = r * 0.42;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.9, s * 0.72);
          ctx.lineTo(-s * 0.9, s * 0.72);
          ctx.closePath();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-r * 0.32, r * 0.14);
          ctx.lineTo(0, -r * 0.24);
          ctx.lineTo(r * 0.32, r * 0.14);
          ctx.moveTo(-r * 0.24, r * 0.38);
          ctx.lineTo(0, 0.04 * r);
          ctx.lineTo(r * 0.24, r * 0.38);
          ctx.stroke();
        }
      } else if (node.kind === "memory") {
        ctx.strokeStyle = node.inFeedbackLoop ? "#ffffff" : "rgba(235, 224, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0.2, Math.PI * 1.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.kind === "attention") {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = "#fff5d6";
        ctx.fill();
        ctx.strokeStyle = "#ffd97d";
        ctx.beginPath();
        ctx.moveTo(-r * 0.48, 0);
        ctx.lineTo(r * 0.48, 0);
        ctx.moveTo(0, -r * 0.48);
        ctx.lineTo(0, r * 0.48);
        ctx.stroke();
      } else if (node.kind === "relay") {
        ctx.beginPath();
        ctx.arc(0, r * 0.14, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.kind === "core") {
        const pulse = 1 + Math.sin(sim.elapsed * 3) * 0.08;
        if (sim.level.id === "layer-4-apple" && node.coherence >= 60) {
          ctx.fillStyle = "#ff7eb6";
          ctx.beginPath();
          ctx.arc(-r * 0.14, r * 0.06, r * 0.26 * pulse, 0, Math.PI * 2);
          ctx.arc(r * 0.14, r * 0.06, r * 0.26 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#5ef2c2";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.16);
          ctx.quadraticCurveTo(r * 0.18, -r * 0.42, r * 0.28, -r * 0.3);
          ctx.stroke();
        } else {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-r * 0.48, 0);
          ctx.quadraticCurveTo(0, -r * 0.42, r * 0.48, 0);
          ctx.quadraticCurveTo(0, r * 0.42, -r * 0.48, 0);
          ctx.stroke();
          ctx.fillStyle = node.coherence >= 99 ? "#5ef2c2" : "#c49bff";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.2 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawGhostPlacement(cell, tool) {
      const p = this.cellToScreen(cell.col, cell.row);
      const r = Math.min(30, Math.max(16, this.layout.cellSize * 0.33));
      const color = tool === "memory" ? MODULE_COLORS.memory : tool === "attention" ? MODULE_COLORS.attention : tool === "relay" ? MODULE_COLORS.relay : tool === "sensory_color" ? MODALITY_COLORS.color : tool === "sensory_shape" ? MODALITY_COLORS.shape : tool === "sensory_motion" ? MODALITY_COLORS.motion : MODULE_COLORS.core;
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = this.hexToRgba(color, 0.2);
      ctx.strokeStyle = this.hexToRgba(color, 0.7);
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    getPulseColor(modalities, amplified) {
      if (modalities.length >= 3) return "#ffffff";
      if (modalities.length === 2) return amplified ? "#ffd97d" : "#c49bff";
      if (modalities.length === 1) return MODALITY_COLORS[modalities[0]];
      return "#66d9ff";
    }
    hexToRgba(hex, alpha) {
      const clean = hex.replace("#", "");
      if (clean.length !== 6) return `rgba(200, 220, 255, ${alpha})`;
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  };

  // src/simulation.ts
  var ALL_MODALITIES = ["color", "shape", "motion"];
  var LoomSimulation = class {
    level = LEVELS[0];
    nodes = [];
    wires = [];
    pulses = [];
    rings = [];
    particles = [];
    loopClusters = [];
    elapsed = 0;
    levelComplete = false;
    isAttractMode = false;
    score = 0;
    nextNodeUid = 1;
    nextWireUid = 1;
    nextPulseUid = 1;
    ringEmitTimer = 0;
    prevLoopCount = 0;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
    }
    loadLevel(levelIndex) {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
      this.level = LEVELS[clamped];
      this.isAttractMode = false;
      this.levelComplete = false;
      this.nodes = [];
      this.wires = [];
      this.pulses = [];
      this.rings = [];
      this.particles = [];
      this.loopClusters = [];
      this.prevLoopCount = 0;
      this.ringEmitTimer = 0;
      for (const preset of this.level.presetNodes) {
        this.nodes.push(this.createNode(preset.id, preset.kind, preset.col, preset.row, !this.level.isSandbox, preset.modality, preset.label));
      }
      this.recomputeFeedbackLoops(false);
      this.callbacks.onTopologyChanged?.();
    }
    loadAttractDemo() {
      this.level = LEVELS[3];
      this.isAttractMode = true;
      this.levelComplete = false;
      this.nodes = [];
      this.wires = [];
      this.pulses = [];
      this.rings = [];
      this.particles = [];
      this.loopClusters = [];
      this.prevLoopCount = 0;
      for (const preset of this.level.presetNodes) {
        this.nodes.push(this.createNode(preset.id, preset.kind, preset.col, preset.row, true, preset.modality, preset.label));
      }
      const mem = this.createNode("demo-mem", "memory", 4, 3, false);
      const att = this.createNode("demo-att", "attention", 4, 1, false);
      this.nodes.push(mem, att);
      this.addWireInternal("s-color", "demo-mem");
      this.addWireInternal("s-shape", "demo-mem");
      this.addWireInternal("demo-mem", "s-color");
      this.addWireInternal("demo-mem", "s-shape");
      this.addWireInternal("demo-mem", "demo-att");
      this.addWireInternal("demo-att", "core-1");
      this.recomputeFeedbackLoops(false);
      for (let i = 0; i < 45; i++) {
        this.step(1 / 30);
      }
    }
    createNode(id, kind, col, row, fixed, modality, label) {
      return {
        id,
        kind,
        col,
        row,
        fixed,
        modality,
        label,
        inFeedbackLoop: false,
        emitTimer: kind === "sensory" ? 0.35 + Math.random() * 0.35 : 0,
        pulseGlow: 0,
        recentModalities: { color: 0, shape: 0, motion: 0 },
        recentStabilized: 0,
        recentClarity: 1,
        clarityTimer: 0,
        coherence: 0,
        satisfiedModalities: [],
        satisfiedStabilized: false,
        satisfiedAmplified: false
      };
    }
    isCellBlocked(col, row) {
      if (col < 0 || row < 0 || col >= this.level.cols || row >= this.level.rows) return true;
      return this.level.blockedCells.some((c) => c.col === col && c.row === row);
    }
    getNodeAt(col, row) {
      return this.nodes.find((n) => n.col === col && n.row === row);
    }
    getNodeById(id) {
      return this.nodes.find((n) => n.id === id);
    }
    getRemainingCount(kind) {
      if (this.level.isSandbox) return 99;
      const placed = this.nodes.filter((n) => !n.fixed && n.kind === kind).length;
      return Math.max(0, this.level.inventory[kind] - placed);
    }
    placeNode(kind, col, row, modality) {
      if (this.isCellBlocked(col, row)) return null;
      if (this.getNodeAt(col, row)) return null;
      if (!this.level.isSandbox) {
        if (kind === "memory" || kind === "attention" || kind === "relay") {
          if (this.getRemainingCount(kind) <= 0) return null;
        } else {
          return null;
        }
      }
      const id = `n-${this.nextNodeUid++}`;
      const label = kind === "sensory" ? modality === "shape" ? "Shape" : modality === "motion" ? "Motion" : "Color" : kind === "core" ? "Awareness Core" : void 0;
      const node = this.createNode(id, kind, col, row, false, modality, label);
      node.pulseGlow = 1;
      this.nodes.push(node);
      this.recomputeFeedbackLoops(true);
      this.callbacks.onTopologyChanged?.();
      return node;
    }
    removeNode(nodeId) {
      const idx = this.nodes.findIndex((n) => n.id === nodeId);
      if (idx === -1) return false;
      if (this.nodes[idx].fixed && !this.level.isSandbox) return false;
      this.nodes.splice(idx, 1);
      const removedWireIds = new Set(
        this.wires.filter((w) => w.fromId === nodeId || w.toId === nodeId).map((w) => w.id)
      );
      this.wires = this.wires.filter((w) => !removedWireIds.has(w.id));
      this.pulses = this.pulses.filter((p) => !removedWireIds.has(p.wireId));
      this.recomputeFeedbackLoops(false);
      this.callbacks.onTopologyChanged?.();
      return true;
    }
    addWireInternal(fromId, toId) {
      if (fromId === toId) return null;
      const from = this.getNodeById(fromId);
      const to = this.getNodeById(toId);
      if (!from || !to) return null;
      if (this.wires.some((w) => w.fromId === fromId && w.toId === toId)) return null;
      if (from.kind === "core" && !this.level.isSandbox) return null;
      const wire = {
        id: `w-${this.nextWireUid++}`,
        fromId,
        toId,
        inFeedbackLoop: false,
        cooldown: 0,
        activity: 0.7
      };
      this.wires.push(wire);
      return wire;
    }
    connectNodes(fromId, toId) {
      const wire = this.addWireInternal(fromId, toId);
      if (!wire) return null;
      this.recomputeFeedbackLoops(true);
      this.callbacks.onTopologyChanged?.();
      return wire;
    }
    removeWire(wireId) {
      const idx = this.wires.findIndex((w) => w.id === wireId);
      if (idx === -1) return false;
      this.wires.splice(idx, 1);
      this.pulses = this.pulses.filter((p) => p.wireId !== wireId);
      this.recomputeFeedbackLoops(false);
      this.callbacks.onTopologyChanged?.();
      return true;
    }
    clearUserEdits() {
      if (this.level.isSandbox) {
        this.loadLevel(this.level.index);
        return;
      }
      this.nodes = this.nodes.filter((n) => n.fixed);
      this.wires = [];
      this.pulses = [];
      this.rings = [];
      this.loopClusters = [];
      this.levelComplete = false;
      this.prevLoopCount = 0;
      for (const n of this.nodes) {
        n.inFeedbackLoop = false;
        n.coherence = 0;
        n.recentModalities = { color: 0, shape: 0, motion: 0 };
        n.recentStabilized = 0;
        n.recentClarity = 1;
        n.clarityTimer = 0;
        n.satisfiedModalities = [];
        n.satisfiedStabilized = false;
        n.satisfiedAmplified = false;
      }
      this.callbacks.onTopologyChanged?.();
    }
    recomputeFeedbackLoops(triggerSound) {
      const adj = /* @__PURE__ */ new Map();
      const rev = /* @__PURE__ */ new Map();
      for (const n of this.nodes) {
        adj.set(n.id, []);
        rev.set(n.id, []);
        n.inFeedbackLoop = false;
      }
      for (const w of this.wires) {
        w.inFeedbackLoop = false;
        adj.get(w.fromId)?.push(w.toId);
        rev.get(w.toId)?.push(w.fromId);
      }
      const bfs = (start, graph) => {
        const visited = /* @__PURE__ */ new Set();
        const q = [...graph.get(start) ?? []];
        while (q.length > 0) {
          const cur = q.shift();
          if (visited.has(cur)) continue;
          visited.add(cur);
          for (const nxt of graph.get(cur) ?? []) {
            if (!visited.has(nxt)) q.push(nxt);
          }
        }
        return visited;
      };
      const memoryNodes = this.nodes.filter((n) => n.kind === "memory");
      const seenClusterKeys = /* @__PURE__ */ new Set();
      const clusters = [];
      for (const mem of memoryNodes) {
        const forward = bfs(mem.id, adj);
        if (!forward.has(mem.id)) continue;
        const backward = bfs(mem.id, rev);
        const sccIds = [];
        for (const id of forward) {
          if (backward.has(id)) sccIds.push(id);
        }
        sccIds.sort();
        const key = sccIds.join("|");
        if (seenClusterKeys.has(key)) continue;
        seenClusterKeys.add(key);
        const sccSet = new Set(sccIds);
        let sumCol = 0;
        let sumRow = 0;
        for (const id of sccIds) {
          const node = this.getNodeById(id);
          if (node) {
            node.inFeedbackLoop = true;
            sumCol += node.col;
            sumRow += node.row;
          }
        }
        for (const w of this.wires) {
          if (sccSet.has(w.fromId) && sccSet.has(w.toId)) {
            w.inFeedbackLoop = true;
          }
        }
        const colCenter = sumCol / sccIds.length;
        const rowCenter = sumRow / sccIds.length;
        let maxDist = 0.85;
        for (const id of sccIds) {
          const node = this.getNodeById(id);
          if (node) {
            const d = Math.hypot(node.col - colCenter, node.row - rowCenter);
            if (d + 0.65 > maxDist) maxDist = d + 0.65;
          }
        }
        clusters.push({
          nodeIds: sccIds,
          colCenter,
          rowCenter,
          radiusCells: maxDist,
          phase: Math.random() * Math.PI * 2,
          color: MODULE_COLORS.memory
        });
      }
      this.loopClusters = clusters;
      if (triggerSound && clusters.length > this.prevLoopCount) {
        this.callbacks.onFeedbackLoopFormed?.(clusters.length);
      }
      this.prevLoopCount = clusters.length;
    }
    getPrimaryCore() {
      return this.nodes.find((n) => n.kind === "core");
    }
    getActiveCoherence() {
      const cores = this.nodes.filter((n) => n.kind === "core");
      if (cores.length === 0) return 0;
      const sum = cores.reduce((acc, c) => acc + c.coherence, 0);
      return Math.round(sum / cores.length);
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.elapsed += clampedDt;
      for (const node of this.nodes) {
        node.pulseGlow = Math.max(0, node.pulseGlow - clampedDt * 1.9);
        for (const m of ALL_MODALITIES) {
          node.recentModalities[m] = Math.max(0, node.recentModalities[m] - clampedDt);
        }
        node.recentStabilized = Math.max(0, node.recentStabilized - clampedDt);
        node.clarityTimer = Math.max(0, node.clarityTimer - clampedDt);
        if (node.clarityTimer <= 0) {
          node.recentClarity = 1;
        }
        if (node.kind === "sensory" && node.modality) {
          node.emitTimer -= clampedDt;
          if (node.emitTimer <= 0) {
            node.emitTimer = 1.08;
            node.pulseGlow = 1;
            const outWires = this.wires.filter((w) => w.fromId === node.id);
            const stabilized = node.inFeedbackLoop || node.recentStabilized > 0;
            for (const w of outWires) {
              this.spawnPulse(w, [node.modality], stabilized, 1);
            }
          }
        }
      }
      for (const w of this.wires) {
        w.cooldown = Math.max(0, w.cooldown - clampedDt);
        w.activity = Math.max(0, w.activity - clampedDt * 0.9);
      }
      const arrived = [];
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.progress += p.speed * clampedDt;
        if (p.progress >= 1) {
          arrived.push(p);
          this.pulses.splice(i, 1);
        }
      }
      for (const pulse of arrived) {
        const wire = this.wires.find((w) => w.id === pulse.wireId);
        if (!wire) continue;
        const target = this.getNodeById(wire.toId);
        if (!target) continue;
        this.handlePulseArrival(target, pulse);
      }
      for (const core of this.nodes) {
        if (core.kind !== "core") continue;
        const goal = this.level.goal;
        const activeMods = ALL_MODALITIES.filter((m) => core.recentModalities[m] > 0);
        core.satisfiedModalities = activeMods;
        core.satisfiedStabilized = core.recentStabilized > 0;
        core.satisfiedAmplified = core.recentClarity >= 2;
        const matchedMods = goal.modalities.filter((m) => activeMods.includes(m)).length;
        const modRatio = goal.modalities.length > 0 ? matchedMods / goal.modalities.length : 1;
        const stabOk = !goal.requireStabilized || core.satisfiedStabilized;
        const ampOk = !goal.requireAmplified || core.satisfiedAmplified;
        let targetCoherence = 0;
        if (modRatio > 0) {
          if (stabOk && ampOk && matchedMods === goal.modalities.length) {
            targetCoherence = 100;
          } else {
            const bonusStab = goal.requireStabilized ? stabOk ? 0.2 : 0 : 0;
            const bonusAmp = goal.requireAmplified ? ampOk ? 0.2 : 0 : 0;
            const modWeight = 1 - (goal.requireStabilized ? 0.2 : 0) - (goal.requireAmplified ? 0.2 : 0);
            targetCoherence = Math.min(78, Math.round((modRatio * modWeight + bonusStab + bonusAmp) * 100));
          }
        }
        if (core.coherence < targetCoherence) {
          core.coherence = Math.min(targetCoherence, core.coherence + clampedDt * 34);
        } else if (core.coherence > targetCoherence) {
          core.coherence = Math.max(targetCoherence, core.coherence - clampedDt * 18);
        }
        if (!this.isAttractMode && !this.level.isSandbox && !this.levelComplete && core.coherence >= goal.targetCoherence) {
          this.levelComplete = true;
          this.score += 100 * (this.level.index + 1);
          this.callbacks.onLevelComplete?.(this.level);
        }
      }
      this.ringEmitTimer -= clampedDt;
      if (this.ringEmitTimer <= 0) {
        this.ringEmitTimer = 1.15;
        for (const cluster of this.loopClusters) {
          this.rings.push({
            x: cluster.colCenter,
            y: cluster.rowCenter,
            radius: Math.max(0.4, cluster.radiusCells * 0.55),
            maxRadius: cluster.radiusCells + 1.15,
            alpha: 0.72,
            color: MODULE_COLORS.memory,
            lineWidth: 2.2
          });
        }
        for (const core of this.nodes) {
          if (core.kind === "core" && core.coherence > 35) {
            this.rings.push({
              x: core.col,
              y: core.row,
              radius: 0.45,
              maxRadius: 1.5 + core.coherence / 100 * 1.1,
              alpha: 0.55 + core.coherence / 100 * 0.3,
              color: core.coherence >= 99 ? "#5ef2c2" : "#ffd97d",
              lineWidth: 2.4
            });
          }
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += clampedDt * 0.95;
        const t = r.radius / Math.max(0.1, r.maxRadius);
        r.alpha = Math.max(0, (1 - t) * 0.75);
        if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
          this.rings.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * clampedDt;
        pt.y += pt.vy * clampedDt;
        pt.life -= clampedDt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }
    handlePulseArrival(target, pulse) {
      target.pulseGlow = 1;
      const holdWindow = target.kind === "memory" ? 3.2 : target.kind === "core" ? 3.2 : 2.3;
      for (const m of pulse.modalities) {
        target.recentModalities[m] = Math.max(target.recentModalities[m], holdWindow);
      }
      const isStab = pulse.stabilized || target.inFeedbackLoop;
      if (isStab) {
        target.recentStabilized = Math.max(target.recentStabilized, 3.2);
      }
      const incomingClarity = target.kind === "attention" ? Math.min(3, pulse.clarity + 1) : pulse.clarity;
      if (incomingClarity >= target.recentClarity) {
        target.recentClarity = incomingClarity;
        target.clarityTimer = 2.8;
      }
      const sparkleColor = target.kind === "attention" ? MODULE_COLORS.attention : target.kind === "memory" ? MODULE_COLORS.memory : pulse.modalities.length === 1 ? MODALITY_COLORS[pulse.modalities[0]] : "#e8dcff";
      this.spawnParticles(target.col, target.row, sparkleColor, target.kind === "core" ? 6 : 3);
      if (target.kind === "core") {
        if (!this.isAttractMode) {
          this.callbacks.onPulseArriveCore?.(isStab, incomingClarity >= 2);
        }
        return;
      }
      if (target.kind === "sensory") {
        if (pulse.stabilized || target.inFeedbackLoop) {
          target.recentStabilized = 3.6;
        }
        return;
      }
      const combinedModalities = ALL_MODALITIES.filter((m) => target.recentModalities[m] > 0);
      if (combinedModalities.length === 0) return;
      const outStabilized = target.inFeedbackLoop || target.recentStabilized > 0;
      const outClarity = target.kind === "attention" ? Math.min(3, Math.max(2, target.recentClarity)) : target.recentClarity;
      const outWires = this.wires.filter((w) => w.fromId === target.id);
      for (const w of outWires) {
        if (w.cooldown > 0) continue;
        w.cooldown = w.inFeedbackLoop ? 0.82 : 0.48;
        this.spawnPulse(w, combinedModalities, outStabilized, outClarity);
      }
    }
    spawnPulse(wire, modalities, stabilized, clarity) {
      if (this.pulses.length > 140) return;
      wire.activity = 1;
      this.pulses.push({
        id: this.nextPulseUid++,
        wireId: wire.id,
        progress: 0,
        speed: clarity >= 2 ? 1.18 : 0.92,
        modalities: [...modalities],
        stabilized,
        clarity
      });
    }
    spawnParticles(col, row, color, count) {
      if (this.particles.length > 180) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.35 + Math.random() * 0.95;
        this.particles.push({
          x: col,
          y: row,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 2.2 + Math.random() * 2.5,
          color
        });
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedLevels: [],
    lastLevelIndex: 0,
    bestCoherence: 0
  };
  var TOOL_CATALOG = [
    {
      id: "wire",
      label: "Wire",
      accent: "#66d9ff",
      swatchClass: "wire",
      tooltip: "Drag between any two modules (or click source then target) to weave a directional synaptic path."
    },
    {
      id: "memory",
      label: "Memory",
      accent: MODULE_COLORS.memory,
      swatchClass: "hex",
      inventoryKey: "memory",
      placeKind: "memory",
      tooltip: "Memory-Prediction: Stores signal echoes. Wire a feedback loop back to an upstream node to stabilize error."
    },
    {
      id: "attention",
      label: "Attention",
      accent: MODULE_COLORS.attention,
      swatchClass: "",
      inventoryKey: "attention",
      placeKind: "attention",
      tooltip: "Attention-Spotlight: Binds and amplifies incoming streams, boosting signal clarity for higher layers."
    },
    {
      id: "relay",
      label: "Relay",
      accent: MODULE_COLORS.relay,
      swatchClass: "",
      inventoryKey: "relay",
      placeKind: "relay",
      tooltip: "Prism Relay: Routes, merges, or splits signals cleanly around prism barriers."
    },
    {
      id: "sensory_color",
      label: "Color",
      accent: MODALITY_COLORS.color,
      swatchClass: "",
      sandboxOnly: true,
      placeKind: "sensory",
      placeModality: "color",
      tooltip: "Sensory Emitter (Color): Emits raw coral-pink color pulses into the network."
    },
    {
      id: "sensory_shape",
      label: "Shape",
      accent: MODALITY_COLORS.shape,
      swatchClass: "",
      sandboxOnly: true,
      placeKind: "sensory",
      placeModality: "shape",
      tooltip: "Sensory Emitter (Shape): Emits raw mint geometric-shape pulses into the network."
    },
    {
      id: "sensory_motion",
      label: "Motion",
      accent: MODALITY_COLORS.motion,
      swatchClass: "",
      sandboxOnly: true,
      placeKind: "sensory",
      placeModality: "motion",
      tooltip: "Sensory Emitter (Motion): Emits raw sky-cyan motion pulses into the network."
    },
    {
      id: "core",
      label: "Core",
      accent: MODULE_COLORS.core,
      swatchClass: "hex",
      sandboxOnly: true,
      placeKind: "core",
      tooltip: "Awareness Core: Integrates incoming streams and measures emergent coherence."
    },
    {
      id: "erase",
      label: "Erase",
      accent: "#ff6b8b",
      swatchClass: "erase",
      tooltip: "Click or tap any wire or placed module to remove it (right-click also erases anytime)."
    }
  ];
  var SynapseLoomApp = class {
    canvas;
    renderer;
    sim;
    audio;
    screen = "title";
    paused = false;
    saveData = structuredClone(DEFAULT_SAVE);
    lastTime = 0;
    rafId = 0;
    hudSyncTimer = 0;
    unsubscribeAutoSave = null;
    uiState = {
      hoverCell: null,
      hoverNodeId: null,
      hoverWireId: null,
      selectedTool: "wire",
      wireStartNodeId: null,
      pointerX: 0,
      pointerY: 0,
      isDraggingWire: false
    };
    pointerDownNodeId = null;
    pointerDownPos = null;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    titleControlsHint = document.getElementById("title-controls-hint");
    startBtn = document.getElementById("start-btn");
    uiLayer = document.getElementById("ui-layer");
    hudLevelName = document.getElementById("hud-level-name");
    hudLevelSub = document.getElementById("hud-level-sub");
    goalChips = document.getElementById("goal-chips");
    coherenceReadout = document.getElementById("coherence-readout");
    tooltipBar = document.getElementById("tooltip-bar");
    paletteDock = document.getElementById("palette-dock");
    levelSelectBtn = document.getElementById("level-select-btn");
    hintBtn = document.getElementById("hint-btn");
    clearBtn = document.getElementById("clear-btn");
    muteBtn = document.getElementById("mute-btn");
    completeModal = document.getElementById("complete-modal");
    completeBadge = document.getElementById("complete-badge");
    completeTitle = document.getElementById("complete-title");
    completeInsight = document.getElementById("complete-insight");
    stayBtn = document.getElementById("stay-btn");
    nextLevelBtn = document.getElementById("next-level-btn");
    levelsModal = document.getElementById("levels-modal");
    levelGrid = document.getElementById("level-grid");
    closeLevelsBtn = document.getElementById("close-levels-btn");
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new LoomRenderer(this.canvas);
      this.audio = new LoomAudio();
      this.sim = new LoomSimulation({
        onFeedbackLoopFormed: () => {
          this.audio.playLoopStabilize();
          navigator.vibrate?.(15);
        },
        onPulseArriveCore: (stabilized, amplified) => {
          this.audio.playPulseArrive(stabilized, amplified);
        },
        onLevelComplete: (level) => {
          this.audio.playLevelComplete();
          navigator.vibrate?.([18, 40, 24]);
          if (!this.saveData.completedLevels.includes(level.id)) {
            this.saveData.completedLevels.push(level.id);
            void saveState("synapse_loom_save", this.saveData);
          }
          this.showCompleteModal();
        },
        onTopologyChanged: () => {
          this.rebuildPalette();
          this.syncGoalHud();
        }
      });
    }
    async init() {
      try {
        await document.fonts.ready;
      } catch {
      }
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.titleControlsHint.textContent = "Drag between modules to wire \u2022 Tap a tool, then tap the grid";
      }
      try {
        const raw = await loadState("synapse_loom_save", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
            lastLevelIndex: Number.isFinite(raw.lastLevelIndex) && raw.lastLevelIndex >= 0 && raw.lastLevelIndex < LEVELS.length ? raw.lastLevelIndex : 0,
            bestCoherence: Number.isFinite(raw.bestCoherence) ? raw.bestCoherence : 0
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ synapse_loom_save: this.saveData }),
        { intervalMs: 12e3 }
      );
      void this.audio.preload();
      this.updateMuteLabel();
      this.sim.loadAttractDemo();
      this.renderer.resize(this.sim.level.cols, this.sim.level.rows);
      this.bindEvents();
      this.exposeGameHandle();
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    bindEvents() {
      window.addEventListener("resize", this.onResize);
      window.addEventListener("keydown", this.onKeyDown);
      this.startBtn.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("pointerdown", (e) => {
        if (e.target === this.titleOverlay) {
          this.startGame();
        }
      });
      this.levelSelectBtn.addEventListener("click", () => {
        this.audio.playUiClick();
        this.openLevelsModal();
      });
      this.hintBtn.addEventListener("click", () => {
        this.audio.playUiClick();
        this.setTooltip("Hint", this.sim.level.hint);
      });
      this.clearBtn.addEventListener("click", () => {
        this.audio.playRemove();
        this.sim.clearUserEdits();
        this.uiState.wireStartNodeId = null;
        this.setTooltip("Cleared", "Network reset. Ready to weave a fresh topology.");
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.stayBtn.addEventListener("click", () => {
        this.audio.playUiClick();
        this.completeModal.classList.add("hidden");
      });
      this.nextLevelBtn.addEventListener("click", () => {
        this.audio.playUiClick();
        this.completeModal.classList.add("hidden");
        const nextIdx = (this.sim.level.index + 1) % LEVELS.length;
        this.loadLevel(nextIdx);
      });
      this.closeLevelsBtn.addEventListener("click", () => {
        this.audio.playUiClick();
        this.levelsModal.classList.add("hidden");
      });
      this.levelsModal.addEventListener("click", (e) => {
        if (e.target === this.levelsModal) {
          this.levelsModal.classList.add("hidden");
        }
      });
      this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
      this.canvas.addEventListener("pointerdown", this.onPointerDown);
      this.canvas.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
    }
    onResize = () => {
      this.renderer.resize(this.sim.level.cols, this.sim.level.rows);
    };
    onKeyDown = (e) => {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.startGame();
        }
        return;
      }
      if (e.key === "Escape") {
        this.uiState.wireStartNodeId = null;
        this.uiState.isDraggingWire = false;
        this.levelsModal.classList.add("hidden");
        this.completeModal.classList.add("hidden");
      } else if (e.key === "1") {
        this.selectTool("wire");
      } else if (e.key === "2") {
        this.selectTool("memory");
      } else if (e.key === "3") {
        this.selectTool("attention");
      } else if (e.key === "4") {
        this.selectTool("relay");
      } else if (e.key.toLowerCase() === "e" || e.key.toLowerCase() === "x") {
        this.selectTool("erase");
      } else if (e.key.toLowerCase() === "m") {
        this.audio.toggleMute();
        this.updateMuteLabel();
      }
    };
    startGame() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStart();
      this.audio.playUiClick();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
      this.loadLevel(this.saveData.lastLevelIndex);
    }
    loadLevel(index) {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.sim.loadLevel(clamped);
      this.saveData.lastLevelIndex = clamped;
      void saveState("synapse_loom_save", this.saveData);
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
      this.uiState.selectedTool = "wire";
      this.completeModal.classList.add("hidden");
      this.levelsModal.classList.add("hidden");
      this.renderer.resize(this.sim.level.cols, this.sim.level.rows);
      this.hudLevelName.textContent = this.sim.level.name;
      this.hudLevelSub.textContent = this.sim.level.subtitle;
      this.rebuildPalette();
      this.syncGoalHud();
      this.setTooltip(this.sim.level.subtitle, this.sim.level.hint);
    }
    selectTool(tool) {
      this.audio.playUiClick();
      this.uiState.selectedTool = tool;
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
      this.rebuildPalette();
      const meta = TOOL_CATALOG.find((t) => t.id === tool);
      if (meta) {
        this.setTooltip(meta.label, meta.tooltip);
      }
    }
    setTooltip(title, body) {
      this.tooltipBar.innerHTML = "";
      const strong = document.createElement("strong");
      strong.textContent = title;
      this.tooltipBar.appendChild(strong);
      this.tooltipBar.appendChild(document.createTextNode(body));
    }
    rebuildPalette() {
      this.paletteDock.innerHTML = "";
      const isSandbox = Boolean(this.sim.level.isSandbox);
      for (const tool of TOOL_CATALOG) {
        if (tool.sandboxOnly && !isSandbox) continue;
        if (tool.inventoryKey && !isSandbox && this.sim.level.inventory[tool.inventoryKey] <= 0) {
          continue;
        }
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-btn";
        btn.style.setProperty("--accent", tool.accent);
        if (this.uiState.selectedTool === tool.id) btn.classList.add("active");
        const swatch = document.createElement("span");
        swatch.className = `tool-swatch ${tool.swatchClass}`.trim();
        btn.appendChild(swatch);
        const label = document.createElement("span");
        label.textContent = tool.label;
        btn.appendChild(label);
        if (tool.inventoryKey) {
          const rem = this.sim.getRemainingCount(tool.inventoryKey);
          const count = document.createElement("span");
          count.className = "tool-count";
          count.textContent = isSandbox ? "\u221E" : String(rem);
          btn.appendChild(count);
          if (!isSandbox && rem <= 0) btn.classList.add("depleted");
        }
        btn.addEventListener("click", () => this.selectTool(tool.id));
        btn.addEventListener("pointerenter", () => this.setTooltip(tool.label, tool.tooltip));
        this.paletteDock.appendChild(btn);
      }
    }
    syncGoalHud() {
      const core = this.sim.getPrimaryCore();
      const goal = this.sim.level.goal;
      this.goalChips.innerHTML = "";
      const addChip = (label, color, met) => {
        const chip = document.createElement("span");
        chip.className = `goal-chip${met ? " met" : ""}`;
        chip.style.color = met ? "#eafff8" : color;
        const dot = document.createElement("span");
        dot.className = "dot";
        dot.style.background = color;
        chip.appendChild(dot);
        chip.appendChild(document.createTextNode(met ? `${label} \u2713` : label));
        this.goalChips.appendChild(chip);
      };
      for (const mod of goal.modalities) {
        const met = Boolean(core?.satisfiedModalities.includes(mod));
        const text = mod === "color" ? "Color" : mod === "shape" ? "Shape" : "Motion";
        addChip(text, MODALITY_COLORS[mod], met);
      }
      if (goal.requireStabilized) {
        addChip("Loop", MODULE_COLORS.memory, Boolean(core?.satisfiedStabilized));
      }
      if (goal.requireAmplified) {
        addChip("Focus", MODULE_COLORS.attention, Boolean(core?.satisfiedAmplified));
      }
      const coh = this.sim.getActiveCoherence();
      this.coherenceReadout.textContent = `${coh}% Aware`;
      if (coh > this.saveData.bestCoherence) {
        this.saveData.bestCoherence = coh;
      }
    }
    showCompleteModal() {
      const lv = this.sim.level;
      this.completeBadge.textContent = `${lv.name} \u2014 Stabilized`;
      this.completeTitle.textContent = lv.perceptTitle;
      this.completeInsight.textContent = lv.perceptInsight;
      this.nextLevelBtn.textContent = lv.index === LEVELS.length - 2 ? "OPEN SANDBOX" : "NEXT LAYER";
      this.completeModal.classList.remove("hidden");
    }
    openLevelsModal() {
      this.levelGrid.innerHTML = "";
      for (const lv of LEVELS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-option${lv.index === this.sim.level.index ? " current" : ""}`;
        const solved = this.saveData.completedLevels.includes(lv.id);
        const top = document.createElement("div");
        top.className = "lv-top";
        top.innerHTML = `<span>${lv.isSandbox ? "SANDBOX" : `LAYER ${lv.index + 1}`}</span>${solved ? '<span class="solved-tag">\u2713 Solved</span>' : ""}`;
        const name = document.createElement("div");
        name.className = "lv-name";
        name.textContent = lv.name.replace(/^Layer \d+:\s*/, "");
        const sub = document.createElement("div");
        sub.className = "lv-sub";
        sub.textContent = lv.subtitle;
        btn.append(top, name, sub);
        btn.addEventListener("click", () => {
          this.audio.playUiClick();
          this.loadLevel(lv.index);
        });
        this.levelGrid.appendChild(btn);
      }
      this.levelsModal.classList.remove("hidden");
    }
    updateMuteLabel() {
      this.muteBtn.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    getCanvasPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    onPointerDown = (e) => {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStart();
      const pos = this.getCanvasPos(e);
      this.uiState.pointerX = pos.x;
      this.uiState.pointerY = pos.y;
      const hitNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);
      const hitWire = hitNode ? null : this.renderer.hitTestWire(this.sim, pos.x, pos.y);
      if (e.button === 2 || this.uiState.selectedTool === "erase") {
        if (hitNode) {
          if (this.sim.removeNode(hitNode.id)) {
            this.audio.playRemove();
            this.uiState.wireStartNodeId = null;
          }
        } else if (hitWire) {
          if (this.sim.removeWire(hitWire.id)) {
            this.audio.playRemove();
          }
        }
        return;
      }
      if (hitNode) {
        if (this.uiState.wireStartNodeId && this.uiState.wireStartNodeId !== hitNode.id) {
          const created = this.sim.connectNodes(this.uiState.wireStartNodeId, hitNode.id);
          if (created) {
            this.audio.playWire(hitNode.row / Math.max(1, this.sim.level.rows - 1));
            this.sim.spawnParticles(hitNode.col, hitNode.row, "#66d9ff", 6);
          }
          this.uiState.wireStartNodeId = null;
          this.uiState.isDraggingWire = false;
          this.pointerDownNodeId = null;
          return;
        }
        this.pointerDownNodeId = hitNode.id;
        this.pointerDownPos = pos;
        this.uiState.wireStartNodeId = hitNode.id;
        this.uiState.isDraggingWire = true;
        return;
      }
      this.uiState.wireStartNodeId = null;
      this.uiState.isDraggingWire = false;
      const meta = TOOL_CATALOG.find((t) => t.id === this.uiState.selectedTool);
      if (meta?.placeKind) {
        const cell = this.renderer.screenToCell(pos.x, pos.y, this.sim.level.cols, this.sim.level.rows);
        if (cell) {
          const placed = this.sim.placeNode(meta.placeKind, cell.col, cell.row, meta.placeModality);
          if (placed) {
            this.audio.playPlace(cell.row / Math.max(1, this.sim.level.rows - 1));
            this.sim.spawnParticles(cell.col, cell.row, meta.accent, 8);
            navigator.vibrate?.(10);
          }
        }
      }
    };
    onPointerMove = (e) => {
      if (this.screen !== "playing") return;
      const pos = this.getCanvasPos(e);
      this.uiState.pointerX = pos.x;
      this.uiState.pointerY = pos.y;
      this.uiState.hoverCell = this.renderer.screenToCell(
        pos.x,
        pos.y,
        this.sim.level.cols,
        this.sim.level.rows
      );
      const hitNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);
      this.uiState.hoverNodeId = hitNode?.id ?? null;
      this.uiState.hoverWireId = hitNode ? null : this.renderer.hitTestWire(this.sim, pos.x, pos.y)?.id ?? null;
      if (hitNode && !this.uiState.isDraggingWire) {
        if (hitNode.kind === "sensory") {
          this.setTooltip(
            `Sensory: ${hitNode.label ?? "Input"}`,
            hitNode.inFeedbackLoop ? "Receiving predictive feedback \u2014 emitting STABILIZED signals!" : "Emits raw sensory pulses. Loop Memory back here to cancel prediction error."
          );
        } else if (hitNode.kind === "memory") {
          this.setTooltip(
            "Memory-Prediction",
            hitNode.inFeedbackLoop ? "Feedback loop active! Canceling prediction error and stabilizing signals." : "Wire a return path to an upstream node to form a stabilizing feedback loop."
          );
        } else if (hitNode.kind === "attention") {
          this.setTooltip(
            "Attention-Spotlight",
            "Binds multiple inputs and amplifies signal clarity for the Awareness Core."
          );
        } else if (hitNode.kind === "relay") {
          this.setTooltip("Prism Relay", "Cleanly routes, merges, or splits synaptic signal paths.");
        } else if (hitNode.kind === "core") {
          this.setTooltip(
            hitNode.label ?? "Awareness Core",
            `Coherence: ${Math.round(hitNode.coherence)}%. Deliver all required signals to stabilize awareness.`
          );
        }
      }
    };
    onPointerUp = (e) => {
      if (this.screen !== "playing" || !this.uiState.isDraggingWire) return;
      const pos = this.getCanvasPos(e);
      const targetNode = this.renderer.hitTestNode(this.sim, pos.x, pos.y);
      if (this.pointerDownNodeId && targetNode && targetNode.id !== this.pointerDownNodeId) {
        const created = this.sim.connectNodes(this.pointerDownNodeId, targetNode.id);
        if (created) {
          this.audio.playWire(targetNode.row / Math.max(1, this.sim.level.rows - 1));
          this.sim.spawnParticles(targetNode.col, targetNode.row, "#66d9ff", 6);
          navigator.vibrate?.(12);
        }
        this.uiState.wireStartNodeId = null;
        this.uiState.isDraggingWire = false;
        this.pointerDownNodeId = null;
        this.pointerDownPos = null;
        return;
      }
      const dist = this.pointerDownPos ? Math.hypot(pos.x - this.pointerDownPos.x, pos.y - this.pointerDownPos.y) : 999;
      if (dist < 12 && this.pointerDownNodeId) {
        this.uiState.isDraggingWire = false;
      } else {
        this.uiState.wireStartNodeId = null;
        this.uiState.isDraggingWire = false;
      }
      this.pointerDownNodeId = null;
      this.pointerDownPos = null;
    };
    loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1e3));
      this.lastTime = now;
      if (!this.paused) {
        this.sim.step(dt);
        this.audio.updateFeedbackHum(this.screen === "playing" ? this.sim.loopClusters.length : 0);
        this.hudSyncTimer += dt;
        if (this.screen === "playing" && this.hudSyncTimer >= 0.14) {
          this.hudSyncTimer = 0;
          this.syncGoalHud();
        }
      }
      this.renderer.render(this.sim, this.uiState);
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeGameHandle() {
      const app2 = this;
      const handle = {
        get state() {
          const core = app2.sim.getPrimaryCore();
          const center = core ? app2.renderer.cellToScreen(core.col, core.row) : { x: app2.renderer.layout.width / 2, y: app2.renderer.layout.height / 2 };
          return {
            screen: app2.screen,
            score: app2.sim.score,
            lives: 1,
            levelIndex: app2.sim.level.index,
            levelId: app2.sim.level.id,
            coherence: app2.sim.getActiveCoherence(),
            activeLoops: app2.sim.loopClusters.length,
            nodeCount: app2.sim.nodes.length,
            wireCount: app2.sim.wires.length,
            levelComplete: app2.sim.levelComplete,
            completedLevels: [...app2.saveData.completedLevels],
            selectedTool: app2.uiState.selectedTool,
            player: { x: Math.round(center.x), y: Math.round(center.y) }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.sim.step(dt);
          }
          if (app2.screen === "playing") {
            app2.syncGoalHud();
          }
          app2.renderer.render(app2.sim, app2.uiState);
        },
        pause() {
          app2.paused = true;
        },
        resume() {
          app2.paused = false;
          app2.lastTime = performance.now();
        },
        startGame() {
          app2.startGame();
        },
        loadLevel(index) {
          if (app2.screen === "title") app2.startGame();
          app2.loadLevel(index);
        },
        placeModuleAt(kind, col, row, modality) {
          return Boolean(app2.sim.placeNode(kind, col, row, modality));
        },
        connectNodes(fromId, toId) {
          return Boolean(app2.sim.connectNodes(fromId, toId));
        }
      };
      window.game = handle;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.onResize);
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("pointerup", this.onPointerUp);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };
  var app = new SynapseLoomApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBQRU5UQVRPTklDX0haID0gWzI2MS42MywgMjkzLjY2LCAzMjkuNjMsIDM5Mi4wLCA0NDAuMCwgNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5XTtcblxuZXhwb3J0IGNsYXNzIExvb21BdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFB1bHNlU2Z4VGltZSA9IDA7XG5cbiAgLy8gR2VudGxlIGZlZWRiYWNrLWxvb3AgaGFybW9uaWMgaHVtXG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1Pc2NBOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bU9zY0I6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3luYXBzZV9sb29tX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9sb29tLm1wMycgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlSHVtTm9kZXMoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlSHVtTm9kZXMoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeE91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4T3V0IHx8IHRoaXMuaHVtR2FpbikgcmV0dXJuO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnZhbHVlID0gMC4wMDAxO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA0MjA7XG5cbiAgICBjb25zdCBvc2NBID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2NBLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjQS5mcmVxdWVuY3kudmFsdWUgPSAxMzAuODE7IC8vIEMzXG5cbiAgICBjb25zdCBvc2NCID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2NCLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zY0IuZnJlcXVlbmN5LnZhbHVlID0gMTk2LjA7IC8vIEczXG5cbiAgICBvc2NBLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBvc2NCLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4T3V0KTtcblxuICAgIG9zY0Euc3RhcnQoKTtcbiAgICBvc2NCLnN0YXJ0KCk7XG5cbiAgICB0aGlzLmh1bUdhaW4gPSBnYWluO1xuICAgIHRoaXMuaHVtT3NjQSA9IG9zY0E7XG4gICAgdGhpcy5odW1Pc2NCID0gb3NjQjtcbiAgfVxuXG4gIHVwZGF0ZUZlZWRiYWNrSHVtKGFjdGl2ZUxvb3BDb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8ICF0aGlzLmh1bUdhaW4pIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSBhY3RpdmVMb29wQ291bnQgPiAwICYmICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKVxuICAgICAgPyBNYXRoLm1pbigwLjA1NSwgMC4wMjUgKyBhY3RpdmVMb29wQ291bnQgKiAwLjAxMilcbiAgICAgIDogMC4wMDAxO1xuICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXQsIGN0eC5jdXJyZW50VGltZSwgMC4yNSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHZvbHVtZTogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlID0gJ3NpbmUnLFxuICAgIGRlbGF5ID0gMCxcbiAgICBkZXR1bmUgPSAwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGlmIChkZXR1bmUgIT09IDApIG9zYy5kZXR1bmUuc2V0VmFsdWVBdFRpbWUoZGV0dW5lLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCgwLjAwMDIsIHZvbHVtZSksIG5vdyArIDAuMDE4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5wbGF5VG9uZSg1ODcuMzMsIDAuMDksIDAuMDgsICdzaW5lJyk7XG4gICAgdGhpcy5wbGF5VG9uZSg4ODAsIDAuMDcsIDAuMDQsICd0cmlhbmdsZScsIDAuMDIpO1xuICB9XG5cbiAgcGxheVBsYWNlKHJvd05vcm06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQW5kU3RhcnQoKTtcbiAgICBjb25zdCBpZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihQRU5UQVRPTklDX0haLmxlbmd0aCAtIDEsIE1hdGgucm91bmQoKDEgLSByb3dOb3JtKSAqIChQRU5UQVRPTklDX0haLmxlbmd0aCAtIDIpKSkpO1xuICAgIGNvbnN0IGJhc2UgPSBQRU5UQVRPTklDX0haW2lkeF07XG4gICAgdGhpcy5wbGF5VG9uZShiYXNlLCAwLjM0LCAwLjE0LCAnc2luZScpO1xuICAgIHRoaXMucGxheVRvbmUoYmFzZSAqIDEuNSwgMC4yOCwgMC4wNiwgJ3RyaWFuZ2xlJywgMC4wMyk7XG4gIH1cblxuICBwbGF5V2lyZShyb3dOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oUEVOVEFUT05JQ19IWi5sZW5ndGggLSAyLCBNYXRoLnJvdW5kKCgxIC0gcm93Tm9ybSkgKiAoUEVOVEFUT05JQ19IWi5sZW5ndGggLSAzKSkpKTtcbiAgICBjb25zdCBuMSA9IFBFTlRBVE9OSUNfSFpbaWR4XTtcbiAgICBjb25zdCBuMiA9IFBFTlRBVE9OSUNfSFpbaWR4ICsgMV07XG4gICAgdGhpcy5wbGF5VG9uZShuMSwgMC4yNCwgMC4xMSwgJ3NpbmUnKTtcbiAgICB0aGlzLnBsYXlUb25lKG4yLCAwLjMyLCAwLjEyLCAndHJpYW5nbGUnLCAwLjA2KTtcbiAgfVxuXG4gIHBsYXlSZW1vdmUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMucGxheVRvbmUoMzI5LjYzLCAwLjEyLCAwLjA5LCAndHJpYW5nbGUnKTtcbiAgICB0aGlzLnBsYXlUb25lKDIyMC4wLCAwLjE1LCAwLjA4LCAnc2luZScsIDAuMDQ1KTtcbiAgfVxuXG4gIHBsYXlQdWxzZUFycml2ZShzdGFiaWxpemVkOiBib29sZWFuLCBhbXBsaWZpZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFB1bHNlU2Z4VGltZSA8IDAuMjgpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQdWxzZVNmeFRpbWUgPSBub3c7XG5cbiAgICBjb25zdCBiYXNlID0gYW1wbGlmaWVkID8gNjU5LjI1IDogc3RhYmlsaXplZCA/IDUyMy4yNSA6IDQ0MC4wO1xuICAgIHRoaXMucGxheVRvbmUoYmFzZSwgMC4yMiwgMC4wNDUsICdzaW5lJyk7XG4gICAgaWYgKHN0YWJpbGl6ZWQpIHtcbiAgICAgIHRoaXMucGxheVRvbmUoYmFzZSAqIDEuNSwgMC4yNiwgMC4wMywgJ3RyaWFuZ2xlJywgMC4wNCk7XG4gICAgfVxuICB9XG5cbiAgcGxheUxvb3BTdGFiaWxpemUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydCgpO1xuICAgIGNvbnN0IGNob3JkID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNTIzLjI1XTtcbiAgICBjaG9yZC5mb3JFYWNoKChoeiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShoeiwgMC43OCwgMC4wOSwgaSAlIDIgPT09IDAgPyAnc2luZScgOiAndHJpYW5nbGUnLCBpICogMC4wNTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUxldmVsQ29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydCgpO1xuICAgIC8vIFJhZGlhbnQgTHlkaWFuIGNob3JkIHN3ZWxsXG4gICAgY29uc3Qgbm90ZXMgPSBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzM5Ljk5LCA3ODMuOTldO1xuICAgIG5vdGVzLmZvckVhY2goKGh6LCBpKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKGh6LCAxLjM1LCAwLjA5NSwgaSA8IDMgPyAnc2luZScgOiAndHJpYW5nbGUnLCBpICogMC4wNzUpO1xuICAgIH0pO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5odW1Pc2NBPy5zdG9wKCk7XG4gICAgICB0aGlzLmh1bU9zY0I/LnN0b3AoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNT0RBTElUWV9DT0xPUlMgPSB7XG4gIGNvbG9yOiAnI2ZmN2ViNicsICAgLy8gQ29yYWwtUGlua1xuICBzaGFwZTogJyM1ZWYyYzInLCAgIC8vIE1pbnRcbiAgbW90aW9uOiAnIzY2ZDlmZicsICAvLyBTa3ktQ3lhblxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IE1PRFVMRV9DT0xPUlMgPSB7XG4gIHNlbnNvcnk6ICcjZmY3ZWI2JyxcbiAgbWVtb3J5OiAnI2M0OWJmZicsICAgIC8vIExhdmVuZGVyXG4gIGF0dGVudGlvbjogJyNmZmQ5N2QnLCAvLyBTb2Z0IEdvbGRcbiAgcmVsYXk6ICcjOGJlOWZkJywgICAgIC8vIFNreS1NaW50XG4gIGNvcmU6ICcjZThkY2ZmJywgICAgICAvLyBJcmlkZXNjZW50IFBlYXJsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdsYXllci0xLXJlZmxleCcsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0xheWVyIDE6IEJhc2ljIFJlZmxleCcsXG4gICAgc3VidGl0bGU6ICdTZW5zb3J5IFBhdGh3YXknLFxuICAgIHBlcmNlcHRUaXRsZTogJ1NpbXBsZSBTZW5zYXRpb24gXHUyMDE0IExpZ2h0IERldGVjdGVkJyxcbiAgICBwZXJjZXB0SW5zaWdodDpcbiAgICAgICdBIHNpbmdsZSBmZWVkZm9yd2FyZCBwYXRod2F5IHR1cm5zIHJhdyBwaG90b3JlY2VwdGlvbiBpbnRvIGFuIGltbWVkaWF0ZSByZWZsZXgsIGJlZm9yZSBtZW1vcnkgb3IgYXR0ZW50aW9uIGV2ZW4gYXdha2VuLicsXG4gICAgaGludDogJ0RyYWcgYSB3aXJlIGZyb20gdGhlIENvcmFsIENvbG9yIG5vZGUgYXQgdGhlIGJvdHRvbSBzdHJhaWdodCB1cCB0byB0aGUgQXdhcmVuZXNzIENvcmUgYXQgdGhlIHRvcC4nLFxuICAgIGNvbHM6IDksXG4gICAgcm93czogNixcbiAgICBibG9ja2VkQ2VsbHM6IFtcbiAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDIgfSxcbiAgICBdLFxuICAgIHByZXNldE5vZGVzOiBbXG4gICAgICB7IGlkOiAncy1jb2xvcicsIGtpbmQ6ICdzZW5zb3J5JywgY29sOiA0LCByb3c6IDUsIG1vZGFsaXR5OiAnY29sb3InLCBsYWJlbDogJ0NvbG9yJyB9LFxuICAgICAgeyBpZDogJ2NvcmUtMScsIGtpbmQ6ICdjb3JlJywgY29sOiA0LCByb3c6IDAsIGxhYmVsOiAnQXdhcmVuZXNzIENvcmUnIH0sXG4gICAgXSxcbiAgICBpbnZlbnRvcnk6IHtcbiAgICAgIG1lbW9yeTogMSxcbiAgICAgIGF0dGVudGlvbjogMCxcbiAgICAgIHJlbGF5OiAyLFxuICAgIH0sXG4gICAgZ29hbDoge1xuICAgICAgbW9kYWxpdGllczogWydjb2xvciddLFxuICAgICAgcmVxdWlyZVN0YWJpbGl6ZWQ6IGZhbHNlLFxuICAgICAgcmVxdWlyZUFtcGxpZmllZDogZmFsc2UsXG4gICAgICB0YXJnZXRDb2hlcmVuY2U6IDEwMCxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdsYXllci0yLW1lbW9yeScsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0xheWVyIDI6IFByZWRpY3RpdmUgRWNobycsXG4gICAgc3VidGl0bGU6ICdGZWVkYmFjayBMb29wJyxcbiAgICBwZXJjZXB0VGl0bGU6ICdQZXJzaXN0ZW50IEh1ZSBcdTIwMTQgU3RhYmxlIFJlZCcsXG4gICAgcGVyY2VwdEluc2lnaHQ6XG4gICAgICAnQnkgZmVlZGluZyBwcmVkaWN0aW9ucyBmcm9tIE1lbW9yeSBiYWNrIGRvd24gdG8gU2Vuc29yeSBpbnB1dCwgcHJlZGljdGlvbiBlcnJvciBjYW5jZWxzIG91dCBhbmQgYSBmbGVldGluZyBzcGFyayBiZWNvbWVzIGEgc3RhYmxlIGltcHJlc3Npb24uJyxcbiAgICBoaW50OiAnUGxhY2UgYSBNZW1vcnkgbW9kdWxlIGJldHdlZW4gQ29sb3IgYW5kIENvcmUuIFdpcmUgQ29sb3IgXHUyMTkyIE1lbW9yeSBcdTIxOTIgQ29yZSwgdGhlbiB3aXJlIE1lbW9yeSBcdTIxOTIgQ29sb3IgdG8gY2xvc2UgdGhlIGZlZWRiYWNrIGxvb3AhJyxcbiAgICBjb2xzOiA5LFxuICAgIHJvd3M6IDYsXG4gICAgYmxvY2tlZENlbGxzOiBbXG4gICAgICB7IGNvbDogMiwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAyIH0sXG4gICAgXSxcbiAgICBwcmVzZXROb2RlczogW1xuICAgICAgeyBpZDogJ3MtY29sb3InLCBraW5kOiAnc2Vuc29yeScsIGNvbDogNCwgcm93OiA1LCBtb2RhbGl0eTogJ2NvbG9yJywgbGFiZWw6ICdDb2xvcicgfSxcbiAgICAgIHsgaWQ6ICdjb3JlLTEnLCBraW5kOiAnY29yZScsIGNvbDogNCwgcm93OiAwLCBsYWJlbDogJ0F3YXJlbmVzcyBDb3JlJyB9LFxuICAgIF0sXG4gICAgaW52ZW50b3J5OiB7XG4gICAgICBtZW1vcnk6IDIsXG4gICAgICBhdHRlbnRpb246IDAsXG4gICAgICByZWxheTogMixcbiAgICB9LFxuICAgIGdvYWw6IHtcbiAgICAgIG1vZGFsaXRpZXM6IFsnY29sb3InXSxcbiAgICAgIHJlcXVpcmVTdGFiaWxpemVkOiB0cnVlLFxuICAgICAgcmVxdWlyZUFtcGxpZmllZDogZmFsc2UsXG4gICAgICB0YXJnZXRDb2hlcmVuY2U6IDEwMCxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdsYXllci0zLWF0dGVudGlvbicsXG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ0xheWVyIDM6IEZvY3VzZWQgU3BvdGxpZ2h0JyxcbiAgICBzdWJ0aXRsZTogJ0F0dGVudGlvbiBBbXBsaWZpY2F0aW9uJyxcbiAgICBwZXJjZXB0VGl0bGU6ICdCb3VuZCBPYmplY3QgXHUyMDE0IEx1bWlub3VzIFNwaGVyZScsXG4gICAgcGVyY2VwdEluc2lnaHQ6XG4gICAgICAnQXR0ZW50aW9uIHNwb3RsaWdodHMgYmluZCBzZXBhcmF0ZSBjb2xvciBhbmQgc2hhcGUgc3RyZWFtcyB0b2dldGhlciwgYW1wbGlmeWluZyB0aGVpciBjbGFyaXR5IHNvIGhpZ2hlciBjb3J0aWNhbCBsYXllcnMgY2FuIHJlZ2lzdGVyIGEgdW5pZmllZCBmb3JtLicsXG4gICAgaGludDogJ1BsYWNlIGFuIEF0dGVudGlvbiBtb2R1bGUgaW4gdGhlIG1pZGRsZS4gV2lyZSBib3RoIENvbG9yIGFuZCBTaGFwZSBpbnRvIEF0dGVudGlvbiwgdGhlbiByb3V0ZSBBdHRlbnRpb24gdXAgdG8gdGhlIEF3YXJlbmVzcyBDb3JlLicsXG4gICAgY29sczogOSxcbiAgICByb3dzOiA2LFxuICAgIGJsb2NrZWRDZWxsczogW1xuICAgICAgeyBjb2w6IDQsIHJvdzogMyB9LFxuICAgICAgeyBjb2w6IDEsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDcsIHJvdzogMiB9LFxuICAgIF0sXG4gICAgcHJlc2V0Tm9kZXM6IFtcbiAgICAgIHsgaWQ6ICdzLWNvbG9yJywga2luZDogJ3NlbnNvcnknLCBjb2w6IDIsIHJvdzogNSwgbW9kYWxpdHk6ICdjb2xvcicsIGxhYmVsOiAnQ29sb3InIH0sXG4gICAgICB7IGlkOiAncy1zaGFwZScsIGtpbmQ6ICdzZW5zb3J5JywgY29sOiA2LCByb3c6IDUsIG1vZGFsaXR5OiAnc2hhcGUnLCBsYWJlbDogJ1NoYXBlJyB9LFxuICAgICAgeyBpZDogJ2NvcmUtMScsIGtpbmQ6ICdjb3JlJywgY29sOiA0LCByb3c6IDAsIGxhYmVsOiAnQXdhcmVuZXNzIENvcmUnIH0sXG4gICAgXSxcbiAgICBpbnZlbnRvcnk6IHtcbiAgICAgIG1lbW9yeTogMixcbiAgICAgIGF0dGVudGlvbjogMixcbiAgICAgIHJlbGF5OiAzLFxuICAgIH0sXG4gICAgZ29hbDoge1xuICAgICAgbW9kYWxpdGllczogWydjb2xvcicsICdzaGFwZSddLFxuICAgICAgcmVxdWlyZVN0YWJpbGl6ZWQ6IGZhbHNlLFxuICAgICAgcmVxdWlyZUFtcGxpZmllZDogdHJ1ZSxcbiAgICAgIHRhcmdldENvaGVyZW5jZTogMTAwLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xheWVyLTQtYXBwbGUnLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdMYXllciA0OiBUaGUgUmVkIEFwcGxlJyxcbiAgICBzdWJ0aXRsZTogJ1VuaWZpZWQgUGVyY2VwdCcsXG4gICAgcGVyY2VwdFRpdGxlOiAnQ29uc2Npb3VzIFBlcmNlcHQgXHUyMDE0IEEgUmVkIEFwcGxlJyxcbiAgICBwZXJjZXB0SW5zaWdodDpcbiAgICAgICdOZWl0aGVyIHRoZSBjb2xvciBuZXVyb24gbm9yIHRoZSBzaGFwZSBuZXVyb24ga25vd3MgYW4gYXBwbGVcdTIwMTR5ZXQgd2hlbiBwcmVkaWN0aXZlIG1lbW9yeSBsb29wcyBzdGFiaWxpemUgYm90aCBzdHJlYW1zIHVuZGVyIGZvY3VzZWQgYXR0ZW50aW9uLCB0aGUgcGVyY2VwdCBlbWVyZ2VzLicsXG4gICAgaGludDogJ1dpcmUgQ29sb3IgYW5kIFNoYXBlIGludG8gTWVtb3J5ICh3aXRoIGEgZmVlZGJhY2sgd2lyZSBiYWNrIHRvIENvbG9yIG9yIFNoYXBlIHRvIHN0YWJpbGl6ZSEpLCB0aGVuIHJvdXRlIE1lbW9yeSBcdTIxOTIgQXR0ZW50aW9uIFx1MjE5MiBBd2FyZW5lc3MgQ29yZS4nLFxuICAgIGNvbHM6IDksXG4gICAgcm93czogNixcbiAgICBibG9ja2VkQ2VsbHM6IFtcbiAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDQgfSxcbiAgICBdLFxuICAgIHByZXNldE5vZGVzOiBbXG4gICAgICB7IGlkOiAncy1jb2xvcicsIGtpbmQ6ICdzZW5zb3J5JywgY29sOiAyLCByb3c6IDUsIG1vZGFsaXR5OiAnY29sb3InLCBsYWJlbDogJ1JlZCBIdWUnIH0sXG4gICAgICB7IGlkOiAncy1zaGFwZScsIGtpbmQ6ICdzZW5zb3J5JywgY29sOiA2LCByb3c6IDUsIG1vZGFsaXR5OiAnc2hhcGUnLCBsYWJlbDogJ1JvdW5kIEZvcm0nIH0sXG4gICAgICB7IGlkOiAnY29yZS0xJywga2luZDogJ2NvcmUnLCBjb2w6IDQsIHJvdzogMCwgbGFiZWw6ICdSZWQgQXBwbGUgQ29yZScgfSxcbiAgICBdLFxuICAgIGludmVudG9yeToge1xuICAgICAgbWVtb3J5OiAzLFxuICAgICAgYXR0ZW50aW9uOiAyLFxuICAgICAgcmVsYXk6IDMsXG4gICAgfSxcbiAgICBnb2FsOiB7XG4gICAgICBtb2RhbGl0aWVzOiBbJ2NvbG9yJywgJ3NoYXBlJ10sXG4gICAgICByZXF1aXJlU3RhYmlsaXplZDogdHJ1ZSxcbiAgICAgIHJlcXVpcmVBbXBsaWZpZWQ6IHRydWUsXG4gICAgICB0YXJnZXRDb2hlcmVuY2U6IDEwMCxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdsYXllci01LXdvcmxkJyxcbiAgICBpbmRleDogNCxcbiAgICBuYW1lOiAnTGF5ZXIgNTogV29ybGQtTW9kZWxpbmcnLFxuICAgIHN1YnRpdGxlOiAnRW1lcmdlbnQgQW50LUhpbGwgTWluZCcsXG4gICAgcGVyY2VwdFRpdGxlOiAnVW5pZmllZCBXb3JsZC1Nb2RlbCBcdTIwMTQgTGl2aW5nIENvbnNjaW91c25lc3MnLFxuICAgIHBlcmNlcHRJbnNpZ2h0OlxuICAgICAgJ0xpa2UgYW4gYW50IGNvbG9ueSBidWlsZGluZyBhIGNhdGhlZHJhbCB3aXRob3V0IGEgYmx1ZXByaW50LCBsYXllcmVkIGxvb3BzIG9mIGNvbG9yLCBzaGFwZSwgbW90aW9uLCBtZW1vcnksIGFuZCBhdHRlbnRpb24gd2VhdmUgYSBsaXZpbmcgbW9kZWwgb2YgcmVhbGl0eS4nLFxuICAgIGhpbnQ6ICdNZXJnZSBDb2xvciwgU2hhcGUsIGFuZCBNb3Rpb24gdGhyb3VnaCBNZW1vcnktUHJlZGljdGlvbiBsb29wcyBhbmQgQXR0ZW50aW9uLVNwb3RsaWdodHMsIHRoZW4gZmVlZCB0aGUgc3RhYmlsaXplZCwgYW1wbGlmaWVkIHN0cmVhbSBpbnRvIHRoZSBBcGV4IENvcmUuJyxcbiAgICBjb2xzOiA5LFxuICAgIHJvd3M6IDYsXG4gICAgYmxvY2tlZENlbGxzOiBbXG4gICAgICB7IGNvbDogMiwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAyIH0sXG4gICAgXSxcbiAgICBwcmVzZXROb2RlczogW1xuICAgICAgeyBpZDogJ3MtY29sb3InLCBraW5kOiAnc2Vuc29yeScsIGNvbDogMSwgcm93OiA1LCBtb2RhbGl0eTogJ2NvbG9yJywgbGFiZWw6ICdDb2xvcicgfSxcbiAgICAgIHsgaWQ6ICdzLXNoYXBlJywga2luZDogJ3NlbnNvcnknLCBjb2w6IDQsIHJvdzogNSwgbW9kYWxpdHk6ICdzaGFwZScsIGxhYmVsOiAnU2hhcGUnIH0sXG4gICAgICB7IGlkOiAncy1tb3Rpb24nLCBraW5kOiAnc2Vuc29yeScsIGNvbDogNywgcm93OiA1LCBtb2RhbGl0eTogJ21vdGlvbicsIGxhYmVsOiAnTW90aW9uJyB9LFxuICAgICAgeyBpZDogJ2NvcmUtMScsIGtpbmQ6ICdjb3JlJywgY29sOiA0LCByb3c6IDAsIGxhYmVsOiAnQXBleCBBd2FyZW5lc3MnIH0sXG4gICAgXSxcbiAgICBpbnZlbnRvcnk6IHtcbiAgICAgIG1lbW9yeTogNCxcbiAgICAgIGF0dGVudGlvbjogMyxcbiAgICAgIHJlbGF5OiA0LFxuICAgIH0sXG4gICAgZ29hbDoge1xuICAgICAgbW9kYWxpdGllczogWydjb2xvcicsICdzaGFwZScsICdtb3Rpb24nXSxcbiAgICAgIHJlcXVpcmVTdGFiaWxpemVkOiB0cnVlLFxuICAgICAgcmVxdWlyZUFtcGxpZmllZDogdHJ1ZSxcbiAgICAgIHRhcmdldENvaGVyZW5jZTogMTAwLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NhbmRib3gtbG9vbScsXG4gICAgaW5kZXg6IDUsXG4gICAgbmFtZTogJ09wZW4gTG9vbScsXG4gICAgc3VidGl0bGU6ICdGcmVlLVBsYXkgU2FuZGJveCcsXG4gICAgcGVyY2VwdFRpdGxlOiAnSW5maW5pdGUgUmVzb25hbmNlJyxcbiAgICBwZXJjZXB0SW5zaWdodDpcbiAgICAgICdFeHBlcmltZW50IGZyZWVseSB3aXRoIG11bHRpLWxheWVyIG5ldXJhbCB0b3BvbG9naWVzLCBuZXN0ZWQgZmVlZGJhY2sgbG9vcHMsIGFuZCBlbWVyZ2VudCBwcmlzbSBoYXJtb25pZXMuJyxcbiAgICBoaW50OiAnUGxhY2UgYW55IHNlbnNvcnkgZW1pdHRlcnMsIG1lbW9yeSBsb29wcywgYXR0ZW50aW9uIHNwb3RsaWdodHMsIHJlbGF5cywgb3IgYXdhcmVuZXNzIGNvcmVzIGZyZWVseS4nLFxuICAgIGlzU2FuZGJveDogdHJ1ZSxcbiAgICBjb2xzOiA5LFxuICAgIHJvd3M6IDYsXG4gICAgYmxvY2tlZENlbGxzOiBbXSxcbiAgICBwcmVzZXROb2RlczogW1xuICAgICAgeyBpZDogJ3NiLWNvbG9yJywga2luZDogJ3NlbnNvcnknLCBjb2w6IDIsIHJvdzogNSwgbW9kYWxpdHk6ICdjb2xvcicsIGxhYmVsOiAnQ29sb3InIH0sXG4gICAgICB7IGlkOiAnc2Itc2hhcGUnLCBraW5kOiAnc2Vuc29yeScsIGNvbDogNCwgcm93OiA1LCBtb2RhbGl0eTogJ3NoYXBlJywgbGFiZWw6ICdTaGFwZScgfSxcbiAgICAgIHsgaWQ6ICdzYi1tb3Rpb24nLCBraW5kOiAnc2Vuc29yeScsIGNvbDogNiwgcm93OiA1LCBtb2RhbGl0eTogJ21vdGlvbicsIGxhYmVsOiAnTW90aW9uJyB9LFxuICAgICAgeyBpZDogJ3NiLWNvcmUnLCBraW5kOiAnY29yZScsIGNvbDogNCwgcm93OiAwLCBsYWJlbDogJ0F3YXJlbmVzcyBDb3JlJyB9LFxuICAgIF0sXG4gICAgaW52ZW50b3J5OiB7XG4gICAgICBtZW1vcnk6IDk5LFxuICAgICAgYXR0ZW50aW9uOiA5OSxcbiAgICAgIHJlbGF5OiA5OSxcbiAgICB9LFxuICAgIGdvYWw6IHtcbiAgICAgIG1vZGFsaXRpZXM6IFsnY29sb3InLCAnc2hhcGUnLCAnbW90aW9uJ10sXG4gICAgICByZXF1aXJlU3RhYmlsaXplZDogdHJ1ZSxcbiAgICAgIHJlcXVpcmVBbXBsaWZpZWQ6IHRydWUsXG4gICAgICB0YXJnZXRDb2hlcmVuY2U6IDEwMCxcbiAgICB9LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBNT0RBTElUWV9DT0xPUlMsIE1PRFVMRV9DT0xPUlMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBMb29tU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHcmlkQ29vcmQsIE1vZGFsaXR5LCBOb2RlRW50aXR5LCBUb29sSWQsIFdpcmVFbnRpdHkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBHcmlkTGF5b3V0IHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGNlbGxTaXplOiBudW1iZXI7XG4gIG9yaWdpblg6IG51bWJlcjtcbiAgb3JpZ2luWTogbnVtYmVyO1xuICBncmlkVzogbnVtYmVyO1xuICBncmlkSDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlckludGVyYWN0aW9uU3RhdGUge1xuICBob3ZlckNlbGw6IEdyaWRDb29yZCB8IG51bGw7XG4gIGhvdmVyTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICBob3ZlcldpcmVJZDogc3RyaW5nIHwgbnVsbDtcbiAgc2VsZWN0ZWRUb29sOiBUb29sSWQ7XG4gIHdpcmVTdGFydE5vZGVJZDogc3RyaW5nIHwgbnVsbDtcbiAgcG9pbnRlclg6IG51bWJlcjtcbiAgcG9pbnRlclk6IG51bWJlcjtcbiAgaXNEcmFnZ2luZ1dpcmU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBMb29tUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG5cbiAgbGF5b3V0OiBHcmlkTGF5b3V0ID0ge1xuICAgIHdpZHRoOiAxMjgwLFxuICAgIGhlaWdodDogNzIwLFxuICAgIGNlbGxTaXplOiA4MCxcbiAgICBvcmlnaW5YOiAxNjAsXG4gICAgb3JpZ2luWTogMTEwLFxuICAgIGdyaWRXOiA3MjAsXG4gICAgZ3JpZEg6IDQ4MCxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnSW1hZ2UgPSBpbWc7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIGltZy5zcmMgPSAnYXNzZXRzL2JnX3ByaXNtX2xvb20ucG5nJztcbiAgfVxuXG4gIHJlc2l6ZShjb2xzOiBudW1iZXIsIHJvd3M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjYwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuXG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgdG9wUGFkID0gY29tcGFjdCA/IDYyIDogNzg7XG4gICAgY29uc3QgYm90dG9tUGFkID0gY29tcGFjdCA/IDExNCA6IDE0ODtcbiAgICBjb25zdCBzaWRlUGFkID0gY29tcGFjdCA/IDIyIDogNDg7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSBzaWRlUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcblxuICAgIGNvbnN0IGNlbGxTaXplID0gTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcgLyBjb2xzLCBhdmFpbEggLyByb3dzKSk7XG4gICAgY29uc3QgZ3JpZFcgPSBjZWxsU2l6ZSAqIGNvbHM7XG4gICAgY29uc3QgZ3JpZEggPSBjZWxsU2l6ZSAqIHJvd3M7XG4gICAgY29uc3Qgb3JpZ2luWCA9IE1hdGguZmxvb3IoKHcgLSBncmlkVykgLyAyKTtcbiAgICBjb25zdCBvcmlnaW5ZID0gTWF0aC5mbG9vcih0b3BQYWQgKyAoYXZhaWxIIC0gZ3JpZEgpIC8gMik7XG5cbiAgICB0aGlzLmxheW91dCA9IHsgd2lkdGg6IHcsIGhlaWdodDogaCwgY2VsbFNpemUsIG9yaWdpblgsIG9yaWdpblksIGdyaWRXLCBncmlkSCB9O1xuICB9XG5cbiAgY2VsbFRvU2NyZWVuKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMubGF5b3V0Lm9yaWdpblggKyAoY29sICsgMC41KSAqIHRoaXMubGF5b3V0LmNlbGxTaXplLFxuICAgICAgeTogdGhpcy5sYXlvdXQub3JpZ2luWSArIChyb3cgKyAwLjUpICogdGhpcy5sYXlvdXQuY2VsbFNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHNjcmVlblRvQ2VsbCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sczogbnVtYmVyLCByb3dzOiBudW1iZXIpOiBHcmlkQ29vcmQgfCBudWxsIHtcbiAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKCh4IC0gdGhpcy5sYXlvdXQub3JpZ2luWCkgLyB0aGlzLmxheW91dC5jZWxsU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMubGF5b3V0Lm9yaWdpblkpIC8gdGhpcy5sYXlvdXQuY2VsbFNpemUpO1xuICAgIGlmIChjb2wgPCAwIHx8IHJvdyA8IDAgfHwgY29sID49IGNvbHMgfHwgcm93ID49IHJvd3MpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGNvbCwgcm93IH07XG4gIH1cblxuICBnZXRXaXJlQ29udHJvbFBvaW50KFxuICAgIGZyb206IE5vZGVFbnRpdHksXG4gICAgdG86IE5vZGVFbnRpdHksXG4gICAgaGFzUmV2ZXJzZTogYm9vbGVhblxuICApOiB7IHgxOiBudW1iZXI7IHkxOiBudW1iZXI7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHgyOiBudW1iZXI7IHkyOiBudW1iZXIgfSB7XG4gICAgY29uc3QgcDEgPSB0aGlzLmNlbGxUb1NjcmVlbihmcm9tLmNvbCwgZnJvbS5yb3cpO1xuICAgIGNvbnN0IHAyID0gdGhpcy5jZWxsVG9TY3JlZW4odG8uY29sLCB0by5yb3cpO1xuICAgIGNvbnN0IG14ID0gKHAxLnggKyBwMi54KSAqIDAuNTtcbiAgICBjb25zdCBteSA9IChwMS55ICsgcDIueSkgKiAwLjU7XG4gICAgY29uc3QgZHggPSBwMi54IC0gcDEueDtcbiAgICBjb25zdCBkeSA9IHAyLnkgLSBwMS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIC8vIEN1cnZlIGdlbnRseSwgYW5kIGN1cnZlIG1vcmUgc3Ryb25nbHkgaW4gb3Bwb3NpdGUgZGlyZWN0aW9ucyBpZiBiaWRpcmVjdGlvbmFsIGxvb3AgZXhpc3RzXG4gICAgY29uc3Qgb2Zmc2V0ID0gaGFzUmV2ZXJzZSA/IE1hdGgubWluKDQ4LCBNYXRoLm1heCgyNiwgbGVuICogMC4yNCkpIDogTWF0aC5taW4oMjAsIGxlbiAqIDAuMDgpO1xuICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgIGNvbnN0IG55ID0gZHggLyBsZW47XG4gICAgcmV0dXJuIHtcbiAgICAgIHgxOiBwMS54LFxuICAgICAgeTE6IHAxLnksXG4gICAgICBjeDogbXggKyBueCAqIG9mZnNldCxcbiAgICAgIGN5OiBteSArIG55ICogb2Zmc2V0LFxuICAgICAgeDI6IHAyLngsXG4gICAgICB5MjogcDIueSxcbiAgICB9O1xuICB9XG5cbiAgaGl0VGVzdE5vZGUoc2ltOiBMb29tU2ltdWxhdGlvbiwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBOb2RlRW50aXR5IHwgbnVsbCB7XG4gICAgY29uc3QgaGl0UiA9IE1hdGgubWF4KDI0LCB0aGlzLmxheW91dC5jZWxsU2l6ZSAqIDAuNDQpO1xuICAgIGxldCBiZXN0OiBOb2RlRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gaGl0UjtcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc2ltLm5vZGVzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5jZWxsVG9TY3JlZW4obi5jb2wsIG4ucm93KTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBwLngsIHkgLSBwLnkpO1xuICAgICAgaWYgKGQgPD0gYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gbjtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBoaXRUZXN0V2lyZShzaW06IExvb21TaW11bGF0aW9uLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IFdpcmVFbnRpdHkgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogV2lyZUVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RCA9IDE1O1xuICAgIGZvciAoY29uc3QgdyBvZiBzaW0ud2lyZXMpIHtcbiAgICAgIGNvbnN0IGZyb20gPSBzaW0uZ2V0Tm9kZUJ5SWQody5mcm9tSWQpO1xuICAgICAgY29uc3QgdG8gPSBzaW0uZ2V0Tm9kZUJ5SWQody50b0lkKTtcbiAgICAgIGlmICghZnJvbSB8fCAhdG8pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaGFzUmV2ID0gc2ltLndpcmVzLnNvbWUoKG8pID0+IG8uZnJvbUlkID09PSB3LnRvSWQgJiYgby50b0lkID09PSB3LmZyb21JZCk7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmdldFdpcmVDb250cm9sUG9pbnQoZnJvbSwgdG8sIGhhc1Jldik7XG4gICAgICAvLyBTYW1wbGUgcXVhZHJhdGljIGN1cnZlXG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSAxNTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gMTY7XG4gICAgICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgICAgICBjb25zdCBieCA9IGludiAqIGludiAqIHB0cy54MSArIDIgKiBpbnYgKiB0ICogcHRzLmN4ICsgdCAqIHQgKiBwdHMueDI7XG4gICAgICAgIGNvbnN0IGJ5ID0gaW52ICogaW52ICogcHRzLnkxICsgMiAqIGludiAqIHQgKiBwdHMuY3kgKyB0ICogdCAqIHB0cy55MjtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIGJ4LCB5IC0gYnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICAgIGJlc3QgPSB3O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcmVuZGVyKHNpbTogTG9vbVNpbXVsYXRpb24sIHVpOiBSZW5kZXJJbnRlcmFjdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBjZWxsU2l6ZSwgb3JpZ2luWCwgb3JpZ2luWSwgZ3JpZFcsIGdyaWRIIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIDEuIERlZXAgaW5kaWdvIGNhbnZhcyAmIHByaXNtIGJhY2tkcm9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkwZDFjJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ4O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWFnZS53aWR0aCAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSB0aGlzLmJnSW1hZ2UuaGVpZ2h0ICogc2NhbGU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgKHdpZHRoIC0gZHcpIC8gMiwgKGhlaWdodCAtIGRoKSAvIDIsIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSByYWRpYWwgdmlnbmV0dGUgdG8gZnJhbWUgdGhlIGNlbnRyYWwgbG9vbVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5taW4od2lkdGgsIGhlaWdodCkgKiAwLjE4LFxuICAgICAgd2lkdGggKiAwLjUsXG4gICAgICBoZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqIDAuNzJcbiAgICApO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgsIDI2LCA1NiwgMC4wOCknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDYsIDksIDIwLCAwLjY1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gMi4gQXNjZW5kaW5nIGNvZ25pdGl2ZSBsYXllciBzdHJhdGEgJiBsdW1pbm91cyBncmlkXG4gICAgdGhpcy5kcmF3R3JpZFN0cmF0YShzaW0pO1xuXG4gICAgLy8gMy4gRXhwYW5kaW5nIHBhc3RlbCBuZXVyYWwtZmVlZGJhY2sgcmluZ3MgJiBzdGVhZHkgbG9vcCBoYWxvc1xuICAgIHRoaXMuZHJhd0ZlZWRiYWNrUmluZ3Moc2ltKTtcblxuICAgIC8vIDQuIEJsb2NrZWQgcHJpc20gc2hhcmRzXG4gICAgdGhpcy5kcmF3QmxvY2tlZENlbGxzKHNpbSk7XG5cbiAgICAvLyA1LiBMZXZlbCAxIGdlbnRsZSB0dXRvcmlhbCB3aXJlIGd1aWRlIGlmIG5vIHdpcmVzIHBsYWNlZCB5ZXRcbiAgICBpZiAoIXNpbS5pc0F0dHJhY3RNb2RlICYmIHNpbS5sZXZlbC5pbmRleCA9PT0gMCAmJiBzaW0ud2lyZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmRyYXdMZXZlbDFHdWlkZShzaW0pO1xuICAgIH1cblxuICAgIC8vIDYuIFN5bmFwdGljIHdpcmVzXG4gICAgZm9yIChjb25zdCB3aXJlIG9mIHNpbS53aXJlcykge1xuICAgICAgdGhpcy5kcmF3V2lyZShzaW0sIHdpcmUsIHVpLmhvdmVyV2lyZUlkID09PSB3aXJlLmlkLCB1aS5zZWxlY3RlZFRvb2wgPT09ICdlcmFzZScpO1xuICAgIH1cblxuICAgIC8vIDcuIExpdmUgZHJhZy9jb25uZWN0IHdpcmUgcHJldmlld1xuICAgIGlmICh1aS53aXJlU3RhcnROb2RlSWQpIHtcbiAgICAgIGNvbnN0IHN0YXJ0Tm9kZSA9IHNpbS5nZXROb2RlQnlJZCh1aS53aXJlU3RhcnROb2RlSWQpO1xuICAgICAgaWYgKHN0YXJ0Tm9kZSkge1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMuY2VsbFRvU2NyZWVuKHN0YXJ0Tm9kZS5jb2wsIHN0YXJ0Tm9kZS5yb3cpO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDIsIDIxNywgMjU1LCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzcsIDZdKTtcbiAgICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXNpbS5lbGFwc2VkICogMzI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgY3R4LmxpbmVUbyh1aS5wb2ludGVyWCwgdWkucG9pbnRlclkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gSG92ZXIgcGxhY2VtZW50IHByZXZpZXdcbiAgICBpZiAoXG4gICAgICAhc2ltLmlzQXR0cmFjdE1vZGUgJiZcbiAgICAgICF1aS5pc0RyYWdnaW5nV2lyZSAmJlxuICAgICAgdWkuaG92ZXJDZWxsICYmXG4gICAgICB1aS5zZWxlY3RlZFRvb2wgIT09ICd3aXJlJyAmJlxuICAgICAgdWkuc2VsZWN0ZWRUb29sICE9PSAnZXJhc2UnICYmXG4gICAgICAhc2ltLmlzQ2VsbEJsb2NrZWQodWkuaG92ZXJDZWxsLmNvbCwgdWkuaG92ZXJDZWxsLnJvdykgJiZcbiAgICAgICFzaW0uZ2V0Tm9kZUF0KHVpLmhvdmVyQ2VsbC5jb2wsIHVpLmhvdmVyQ2VsbC5yb3cpXG4gICAgKSB7XG4gICAgICB0aGlzLmRyYXdHaG9zdFBsYWNlbWVudCh1aS5ob3ZlckNlbGwsIHVpLnNlbGVjdGVkVG9vbCk7XG4gICAgfVxuXG4gICAgLy8gOS4gQW5pbWF0ZWQgc2lnbmFsIHB1bHNlcyBhbG9uZyB3aXJlc1xuICAgIHRoaXMuZHJhd1B1bHNlcyhzaW0pO1xuXG4gICAgLy8gMTAuIEdlb21ldHJpYyBwcmlzbSBtb2R1bGVzXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHNpbS5ub2Rlcykge1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdWkuaG92ZXJOb2RlSWQgPT09IG5vZGUuaWQ7XG4gICAgICBjb25zdCBpc1dpcmVTb3VyY2UgPSB1aS53aXJlU3RhcnROb2RlSWQgPT09IG5vZGUuaWQ7XG4gICAgICB0aGlzLmRyYXdOb2RlKHNpbSwgbm9kZSwgaXNIb3ZlcmVkLCBpc1dpcmVTb3VyY2UsIHVpLnNlbGVjdGVkVG9vbCA9PT0gJ2VyYXNlJyk7XG4gICAgfVxuXG4gICAgLy8gMTEuIFN1YnRsZSBhcnJpdmFsIHNwYXJrbGUgcGFydGljbGVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAoY29uc3QgcHQgb2Ygc2ltLnBhcnRpY2xlcykge1xuICAgICAgY29uc3Qgc3ggPSBvcmlnaW5YICsgKHB0LnggKyAwLjUpICogY2VsbFNpemU7XG4gICAgICBjb25zdCBzeSA9IG9yaWdpblkgKyAocHQueSArIDAuNSkgKiBjZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcHQubGlmZSAvIHB0Lm1heExpZmUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKHB0LmNvbG9yLCBhbHBoYSAqIDAuODUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHB0LnNpemUgKiBhbHBoYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN1YnRsZSBvdXRlciBwcmlzbSBmcmFtZSBhcm91bmQgdGhlIGdyaWRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2NCwgMTg4LCAyNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlUmVjdChvcmlnaW5YLCBvcmlnaW5ZLCBncmlkVywgZ3JpZEgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmlkU3RyYXRhKHNpbTogTG9vbVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB7IGNlbGxTaXplLCBvcmlnaW5YLCBvcmlnaW5ZLCBncmlkVywgZ3JpZEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHsgY29scywgcm93cyB9ID0gc2ltLmxldmVsO1xuXG4gICAgLy8gU29mdCBob3Jpem9udGFsIHN0cmF0YSB0aW50c1xuICAgIGNvbnN0IGJhbmRUb3AgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgb3JpZ2luWSwgMCwgb3JpZ2luWSArIGdyaWRIKTtcbiAgICBiYW5kVG9wLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxOTYsIDE1NSwgMjU1LCAwLjA4KScpO1xuICAgIGJhbmRUb3AuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMTAyLCAyMTcsIDI1NSwgMC4wNCknKTtcbiAgICBiYW5kVG9wLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEyNiwgMTgyLCAwLjA3KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYW5kVG9wO1xuICAgIGN0eC5maWxsUmVjdChvcmlnaW5YLCBvcmlnaW5ZLCBncmlkVywgZ3JpZEgpO1xuXG4gICAgLy8gU3VidGxlIGdyaWQgbGluZXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE1NSwgMTgyLCAyNTUsIDAuMDkpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgY29uc3QgeCA9IG9yaWdpblggKyBjICogY2VsbFNpemU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIG9yaWdpblkpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBvcmlnaW5ZICsgZ3JpZEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gMTsgciA8IHJvd3M7IHIrKykge1xuICAgICAgY29uc3QgeSA9IG9yaWdpblkgKyByICogY2VsbFNpemU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKG9yaWdpblgsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgZ3JpZFcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFRpbnkgbHVtaW5vdXMgZG90cyBhdCBjZWxsIGNlbnRlcnNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTc2LCAyMDQsIDI1NSwgMC4xOCknO1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5jZWxsVG9TY3JlZW4oYywgcik7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgMS44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHNpZGUgc3RyYXR1bSBsYWJlbHMgd2hlbiB2aWV3cG9ydCBpcyB3aWRlIGVub3VnaFxuICAgIGlmIChvcmlnaW5YID49IDU2KSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyMCwgMjA2LCAyNTUsIDAuNDUpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQVdBUkVORVNTJywgb3JpZ2luWCAtIDEwLCBvcmlnaW5ZICsgY2VsbFNpemUgKiAwLjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1NSwgMjE4LCAyNTUsIDAuMzgpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnSU5URUdSQVRJT04nLCBvcmlnaW5YIC0gMTAsIG9yaWdpblkgKyBncmlkSCAqIDAuNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxNjYsIDIwNiwgMC40NSknO1xuICAgICAgY3R4LmZpbGxUZXh0KCdTRU5TT1JZJywgb3JpZ2luWCAtIDEwLCBvcmlnaW5ZICsgZ3JpZEggLSBjZWxsU2l6ZSAqIDAuNSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGZWVkYmFja1JpbmdzKHNpbTogTG9vbVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB7IGNlbGxTaXplLCBvcmlnaW5YLCBvcmlnaW5ZIH0gPSB0aGlzLmxheW91dDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIC8vIFN0ZWFkeSByb3RhdGluZyBwYXN0ZWwgaGFybW9uaWMgaGFsb3MgYXJvdW5kIGFjdGl2ZSBmZWVkYmFjayBsb29wIGNsdXN0ZXJzXG4gICAgZm9yIChjb25zdCBjbHVzdGVyIG9mIHNpbS5sb29wQ2x1c3RlcnMpIHtcbiAgICAgIGNvbnN0IGN4ID0gb3JpZ2luWCArIChjbHVzdGVyLmNvbENlbnRlciArIDAuNSkgKiBjZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGN5ID0gb3JpZ2luWSArIChjbHVzdGVyLnJvd0NlbnRlciArIDAuNSkgKiBjZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGJhc2VSID0gY2x1c3Rlci5yYWRpdXNDZWxscyAqIGNlbGxTaXplO1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAyLjQgKyBjbHVzdGVyLnBoYXNlKSAqIDAuMDQ7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBiYXNlUiAqIDAuMTUsIGN4LCBjeSwgYmFzZVIgKiAxLjI1KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE5NiwgMTU1LCAyNTUsIDAuMTMpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSg5NCwgMjQyLCAxOTQsIDAuMDYpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxOTYsIDE1NSwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgYmFzZVIgKiAxLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBMYXllcmVkIGNvbmNlbnRyaWMgZGFzaGVkIHByaXNtIHJpbmdzXG4gICAgICBjb25zdCByaW5nQ29sb3JzID0gWydyZ2JhKDE5NiwgMTU1LCAyNTUsIDAuNDIpJywgJ3JnYmEoMTAyLCAyMTcsIDI1NSwgMC4yOCknLCAncmdiYSgyNTUsIDEyNiwgMTgyLCAwLjI0KSddO1xuICAgICAgcmluZ0NvbG9ycy5mb3JFYWNoKChjb2wsIGlkeCkgPT4ge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgICAgIGN0eC5yb3RhdGUoc2ltLmVsYXBzZWQgKiAoaWR4ICUgMiA9PT0gMCA/IDAuMjIgOiAtMC4xOCkgKyBpZHgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2w7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpZHggPT09IDAgPyAxLjggOiAxLjI7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChpZHggPT09IDAgPyBbMTAsIDhdIDogWzUsIDldKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIGJhc2VSICogKDAuNzggKyBpZHggKiAwLjE2KSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBwdWxzZSByaW5nc1xuICAgIGZvciAoY29uc3QgciBvZiBzaW0ucmluZ3MpIHtcbiAgICAgIGNvbnN0IGN4ID0gb3JpZ2luWCArIChyLnggKyAwLjUpICogY2VsbFNpemU7XG4gICAgICBjb25zdCBjeSA9IG9yaWdpblkgKyAoci55ICsgMC41KSAqIGNlbGxTaXplO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5oZXhUb1JnYmEoci5jb2xvciwgci5hbHBoYSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gci5saW5lV2lkdGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgci5yYWRpdXMgKiBjZWxsU2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCbG9ja2VkQ2VsbHMoc2ltOiBMb29tU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHIgPSB0aGlzLmxheW91dC5jZWxsU2l6ZSAqIDAuMzQ7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHNpbS5sZXZlbC5ibG9ja2VkQ2VsbHMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmNlbGxUb1NjcmVlbihjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChNYXRoLlBJIC8gMykgKiBpICsgTWF0aC5QSSAvIDY7XG4gICAgICAgIGNvbnN0IHggPSBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGNvbnN0IHkgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjIsIDMwLCA1OCwgMC44NSknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyOCwgMTUwLCAyMTAsIDAuMjgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGNyeXN0YWwgZmFjZXQgbGluZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE3MCwgMTk1LCAyNTUsIDAuMTQpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjQ1LCAtciAqIDAuMjUpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC40NSwgciAqIDAuMjUpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtciAqIDAuNjUpO1xuICAgICAgY3R4LmxpbmVUbygwLCByICogMC42NSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xldmVsMUd1aWRlKHNpbTogTG9vbVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBzZW5zb3J5ID0gc2ltLm5vZGVzLmZpbmQoKG4pID0+IG4ua2luZCA9PT0gJ3NlbnNvcnknKTtcbiAgICBjb25zdCBjb3JlID0gc2ltLm5vZGVzLmZpbmQoKG4pID0+IG4ua2luZCA9PT0gJ2NvcmUnKTtcbiAgICBpZiAoIXNlbnNvcnkgfHwgIWNvcmUpIHJldHVybjtcbiAgICBjb25zdCBwMSA9IHRoaXMuY2VsbFRvU2NyZWVuKHNlbnNvcnkuY29sLCBzZW5zb3J5LnJvdyk7XG4gICAgY29uc3QgcDIgPSB0aGlzLmNlbGxUb1NjcmVlbihjb3JlLmNvbCwgY29yZS5yb3cpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcHVsc2VBbHBoYSA9IDAuMjggKyBNYXRoLnNpbihzaW0uZWxhcHNlZCAqIDMuMikgKiAwLjE2O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMTY4LCAyMDgsICR7cHVsc2VBbHBoYX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgMTBdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtc2ltLmVsYXBzZWQgKiAyODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55IC0gdGhpcy5sYXlvdXQuY2VsbFNpemUgKiAwLjM0KTtcbiAgICBjdHgubGluZVRvKHAyLngsIHAyLnkgKyB0aGlzLmxheW91dC5jZWxsU2l6ZSAqIDAuNDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2lyZShcbiAgICBzaW06IExvb21TaW11bGF0aW9uLFxuICAgIHdpcmU6IFdpcmVFbnRpdHksXG4gICAgaXNIb3ZlcmVkOiBib29sZWFuLFxuICAgIGVyYXNlTW9kZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBmcm9tID0gc2ltLmdldE5vZGVCeUlkKHdpcmUuZnJvbUlkKTtcbiAgICBjb25zdCB0byA9IHNpbS5nZXROb2RlQnlJZCh3aXJlLnRvSWQpO1xuICAgIGlmICghZnJvbSB8fCAhdG8pIHJldHVybjtcblxuICAgIGNvbnN0IGhhc1JldiA9IHNpbS53aXJlcy5zb21lKChvKSA9PiBvLmZyb21JZCA9PT0gd2lyZS50b0lkICYmIG8udG9JZCA9PT0gd2lyZS5mcm9tSWQpO1xuICAgIGNvbnN0IHB0cyA9IHRoaXMuZ2V0V2lyZUNvbnRyb2xQb2ludChmcm9tLCB0bywgaGFzUmV2KTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcblxuICAgIGxldCBiYXNlQ29sb3IgPSAnIzdjYjhmZic7XG4gICAgaWYgKHdpcmUuaW5GZWVkYmFja0xvb3ApIGJhc2VDb2xvciA9IE1PRFVMRV9DT0xPUlMubWVtb3J5O1xuICAgIGVsc2UgaWYgKGZyb20ua2luZCA9PT0gJ3NlbnNvcnknICYmIGZyb20ubW9kYWxpdHkpIGJhc2VDb2xvciA9IE1PREFMSVRZX0NPTE9SU1tmcm9tLm1vZGFsaXR5XTtcbiAgICBlbHNlIGlmIChmcm9tLmtpbmQgPT09ICdhdHRlbnRpb24nKSBiYXNlQ29sb3IgPSBNT0RVTEVfQ09MT1JTLmF0dGVudGlvbjtcbiAgICBlbHNlIGlmIChmcm9tLmtpbmQgPT09ICdtZW1vcnknKSBiYXNlQ29sb3IgPSBNT0RVTEVfQ09MT1JTLm1lbW9yeTtcblxuICAgIGlmIChpc0hvdmVyZWQgJiYgZXJhc2VNb2RlKSB7XG4gICAgICBiYXNlQ29sb3IgPSAnI2ZmNWU4NCc7XG4gICAgfVxuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBPdXRlciBzb2Z0IGdsb3dcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLmhleFRvUmdiYShiYXNlQ29sb3IsIDAuMjIgKyB3aXJlLmFjdGl2aXR5ICogMC4yOCArIChpc0hvdmVyZWQgPyAwLjI1IDogMCkpO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAxMCA6IDc7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0cy54MSwgcHRzLnkxKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhwdHMuY3gsIHB0cy5jeSwgcHRzLngyLCBwdHMueTIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGJyaWdodCBmaWxhbWVudFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKGJhc2VDb2xvciwgMC43MiArIHdpcmUuYWN0aXZpdHkgKiAwLjI4KTtcbiAgICBjdHgubGluZVdpZHRoID0gd2lyZS5pbkZlZWRiYWNrTG9vcCA/IDIuOCA6IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwdHMueDEsIHB0cy55MSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocHRzLmN4LCBwdHMuY3ksIHB0cy54MiwgcHRzLnkyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNaWRwb2ludCBkaXJlY3Rpb25hbCBjaGV2cm9uIHNob3dpbmcgc2lnbmFsIGRpcmVjdGlvblxuICAgIGNvbnN0IHQgPSAwLjUyO1xuICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgIGNvbnN0IG14ID0gaW52ICogaW52ICogcHRzLngxICsgMiAqIGludiAqIHQgKiBwdHMuY3ggKyB0ICogdCAqIHB0cy54MjtcbiAgICBjb25zdCBteSA9IGludiAqIGludiAqIHB0cy55MSArIDIgKiBpbnYgKiB0ICogcHRzLmN5ICsgdCAqIHQgKiBwdHMueTI7XG4gICAgY29uc3QgdHggPSAyICogaW52ICogKHB0cy5jeCAtIHB0cy54MSkgKyAyICogdCAqIChwdHMueDIgLSBwdHMuY3gpO1xuICAgIGNvbnN0IHR5ID0gMiAqIGludiAqIChwdHMuY3kgLSBwdHMueTEpICsgMiAqIHQgKiAocHRzLnkyIC0gcHRzLmN5KTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIodHksIHR4KTtcblxuICAgIGN0eC50cmFuc2xhdGUobXgsIG15KTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNSwgMCk7XG4gICAgY3R4LmxpbmVUbygtNCwgLTMuNSk7XG4gICAgY3R4LmxpbmVUbygtMiwgMCk7XG4gICAgY3R4LmxpbmVUbygtNCwgMy41KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHVsc2VzKHNpbTogTG9vbVNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICBmb3IgKGNvbnN0IHB1bHNlIG9mIHNpbS5wdWxzZXMpIHtcbiAgICAgIGNvbnN0IHdpcmUgPSBzaW0ud2lyZXMuZmluZCgodykgPT4gdy5pZCA9PT0gcHVsc2Uud2lyZUlkKTtcbiAgICAgIGlmICghd2lyZSkgY29udGludWU7XG4gICAgICBjb25zdCBmcm9tID0gc2ltLmdldE5vZGVCeUlkKHdpcmUuZnJvbUlkKTtcbiAgICAgIGNvbnN0IHRvID0gc2ltLmdldE5vZGVCeUlkKHdpcmUudG9JZCk7XG4gICAgICBpZiAoIWZyb20gfHwgIXRvKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaGFzUmV2ID0gc2ltLndpcmVzLnNvbWUoKG8pID0+IG8uZnJvbUlkID09PSB3aXJlLnRvSWQgJiYgby50b0lkID09PSB3aXJlLmZyb21JZCk7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmdldFdpcmVDb250cm9sUG9pbnQoZnJvbSwgdG8sIGhhc1Jldik7XG5cbiAgICAgIGNvbnN0IHQgPSBwdWxzZS5wcm9ncmVzcztcbiAgICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiBwdHMueDEgKyAyICogaW52ICogdCAqIHB0cy5jeCArIHQgKiB0ICogcHRzLngyO1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBwdHMueTEgKyAyICogaW52ICogdCAqIHB0cy5jeSArIHQgKiB0ICogcHRzLnkyO1xuXG4gICAgICBjb25zdCBwcmltYXJ5Q29sb3IgPSB0aGlzLmdldFB1bHNlQ29sb3IocHVsc2UubW9kYWxpdGllcywgcHVsc2UuY2xhcml0eSA+PSAyKTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IHB1bHNlLmNsYXJpdHkgPj0gMiA/IDcuNSA6IDUuNTtcblxuICAgICAgLy8gU29mdCBvdXRlciBoYWxvXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHB4LCBweSwgMSwgcHgsIHB5LCByYWRpdXMgKiAyLjgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsIHRoaXMuaGV4VG9SZ2JhKHByaW1hcnlDb2xvciwgMC45MikpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgdGhpcy5oZXhUb1JnYmEocHJpbWFyeUNvbG9yLCAwKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCByYWRpdXMgKiAyLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN0YWJpbGl6ZWQgbGF2ZW5kZXIgcmluZyBhcm91bmQgcHVsc2VcbiAgICAgIGlmIChwdWxzZS5zdGFiaWxpemVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5NiwgMTU1LCAyNTUsIDAuOSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCByYWRpdXMgKyAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBBbXBsaWZpZWQgZ29sZGVuIHNwYXJrbGUgZGlhbW9uZFxuICAgICAgaWYgKHB1bHNlLmNsYXJpdHkgPj0gMikge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIxNywgMTI1LCAwLjk1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhweCwgcHkgLSByYWRpdXMgLSA0KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCArIHJhZGl1cyArIDQsIHB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCwgcHkgKyByYWRpdXMgKyA0KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCAtIHJhZGl1cyAtIDQsIHB5KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd05vZGUoXG4gICAgc2ltOiBMb29tU2ltdWxhdGlvbixcbiAgICBub2RlOiBOb2RlRW50aXR5LFxuICAgIGlzSG92ZXJlZDogYm9vbGVhbixcbiAgICBpc1dpcmVTb3VyY2U6IGJvb2xlYW4sXG4gICAgZXJhc2VNb2RlOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHAgPSB0aGlzLmNlbGxUb1NjcmVlbihub2RlLmNvbCwgbm9kZS5yb3cpO1xuICAgIGNvbnN0IHIgPSBNYXRoLm1pbigzNCwgTWF0aC5tYXgoMTgsIHRoaXMubGF5b3V0LmNlbGxTaXplICogKG5vZGUua2luZCA9PT0gJ2NvcmUnID8gMC40MiA6IDAuMzQpKSk7XG5cbiAgICBsZXQgYWNjZW50OiBzdHJpbmcgPSBNT0RVTEVfQ09MT1JTW25vZGUua2luZF07XG4gICAgaWYgKG5vZGUua2luZCA9PT0gJ3NlbnNvcnknICYmIG5vZGUubW9kYWxpdHkpIHtcbiAgICAgIGFjY2VudCA9IE1PREFMSVRZX0NPTE9SU1tub2RlLm1vZGFsaXR5XTtcbiAgICB9XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuXG4gICAgLy8gQXVyYSBnbG93XG4gICAgY29uc3QgZ2xvd1IgPSByICogKDEuODUgKyBub2RlLnB1bHNlR2xvdyAqIDAuNDUpO1xuICAgIGNvbnN0IGF1cmEgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgciAqIDAuMiwgMCwgMCwgZ2xvd1IpO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDAsIHRoaXMuaGV4VG9SZ2JhKGFjY2VudCwgMC4zNCArIG5vZGUucHVsc2VHbG93ICogMC4yNSkpO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDEsIHRoaXMuaGV4VG9SZ2JhKGFjY2VudCwgMCkpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEZlZWRiYWNrLWxvb3AgaW5kaWNhdG9yIHJpbmcgb24gcGFydGljaXBhdGluZyBub2Rlc1xuICAgIGlmIChub2RlLmluRmVlZGJhY2tMb29wKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnJvdGF0ZShzaW0uZWxhcHNlZCAqIDAuOCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxOTYsIDE1NSwgMjU1LCAwLjgyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIgKyA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEhvdmVyIC8gc2VsZWN0aW9uIHJpbmdcbiAgICBpZiAoaXNIb3ZlcmVkIHx8IGlzV2lyZVNvdXJjZSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgZXJhc2VNb2RlICYmICFub2RlLmZpeGVkID8gJyNmZjVlODQnIDogaXNXaXJlU291cmNlID8gJyM2NmQ5ZmYnIDogJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC44NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciArIDksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBEaXN0aW5jdCBnZW9tZXRyaWMgcHJpc20gc2lsaG91ZXR0ZSBwZXIgbW9kdWxlIHR5cGVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgaWYgKG5vZGUua2luZCA9PT0gJ3NlbnNvcnknKSB7XG4gICAgICAvLyBGYWNldGVkIGRpYW1vbmQgcHJpc21cbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIpO1xuICAgICAgY3R4LmxpbmVUbyhyICogMC45MiwgMCk7XG4gICAgICBjdHgubGluZVRvKDAsIHIpO1xuICAgICAgY3R4LmxpbmVUbygtciAqIDAuOTIsIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAnbWVtb3J5Jykge1xuICAgICAgLy8gRmFjZXRlZCBoZXhhZ29uIHByaXNtXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKE1hdGguUEkgLyAzKSAqIGkgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgY29uc3QgeCA9IE1hdGguY29zKGEpICogcjtcbiAgICAgICAgY29uc3QgeSA9IE1hdGguc2luKGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2F0dGVudGlvbicpIHtcbiAgICAgIC8vIDgtcG9pbnQgZmFjZXRlZCBzcG90bGlnaHQgcHJpc21cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDQpICogaTtcbiAgICAgICAgY29uc3QgcmFkID0gaSAlIDIgPT09IDAgPyByICogMS4wNiA6IHIgKiAwLjcyO1xuICAgICAgICBjb25zdCB4ID0gTWF0aC5jb3MoYSkgKiByYWQ7XG4gICAgICAgIGNvbnN0IHkgPSBNYXRoLnNpbihhKSAqIHJhZDtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ3JlbGF5Jykge1xuICAgICAgLy8gUm91bmRlZCBwcmlzbSB0cmlhbmdsZS9jaGV2cm9uIHBvaW50aW5nIHVwXG4gICAgICBjdHgubW92ZVRvKDAsIC1yICogMC45OCk7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjkyLCByICogMC43NSk7XG4gICAgICBjdHgubGluZVRvKC1yICogMC45MiwgciAqIDAuNzUpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBd2FyZW5lc3MgQ29yZTogcmFkaWFudCBvY3RhZ29uXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKE1hdGguUEkgLyA0KSAqIGkgKyBNYXRoLlBJIC8gODtcbiAgICAgICAgY29uc3QgeCA9IE1hdGguY29zKGEpICogcjtcbiAgICAgICAgY29uc3QgeSA9IE1hdGguc2luKGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9XG5cbiAgICBjb25zdCBmaWxsR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgtciwgLXIsIHIsIHIpO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCB0aGlzLmhleFRvUmdiYShhY2NlbnQsIDAuMzYgKyBub2RlLnB1bHNlR2xvdyAqIDAuMjIpKTtcbiAgICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTMsIDE5LCA0NCwgMC45MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmlsbEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKGFjY2VudCwgMC45NSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IG5vZGUua2luZCA9PT0gJ2NvcmUnID8gMi42IDogMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBwcmlzbSBnbHlwaFxuICAgIHRoaXMuZHJhd05vZGVHbHlwaChzaW0sIG5vZGUsIHIsIGFjY2VudCk7XG5cbiAgICAvLyBBd2FyZW5lc3MgQ29yZSBsaXZlIGNpcmN1bGFyIENvaGVyZW5jZSBhcmNcbiAgICBpZiAobm9kZS5raW5kID09PSAnY29yZScpIHtcbiAgICAgIGNvbnN0IGFyY1IgPSByICsgNztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMTQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGFyY1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgaWYgKG5vZGUuY29oZXJlbmNlID4gMCkge1xuICAgICAgICBjb25zdCBlbmRBID0gLU1hdGguUEkgLyAyICsgKE1hdGgubWluKDEwMCwgbm9kZS5jb2hlcmVuY2UpIC8gMTAwKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBub2RlLmNvaGVyZW5jZSA+PSA5OSA/ICcjNWVmMmMyJyA6ICcjZmZkOTdkJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuODtcbiAgICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgYXJjUiwgLU1hdGguUEkgLyAyLCBlbmRBKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbXBhY3QgcmVhZGFibGUgbGFiZWwgYmVuZWF0aCBub2RlXG4gICAgY29uc3QgbGFiZWxUZXh0ID1cbiAgICAgIG5vZGUubGFiZWwgPz9cbiAgICAgIChub2RlLmtpbmQgPT09ICdtZW1vcnknXG4gICAgICAgID8gJ01lbW9yeSdcbiAgICAgICAgOiBub2RlLmtpbmQgPT09ICdhdHRlbnRpb24nXG4gICAgICAgICAgPyAnQXR0ZW50aW9uJ1xuICAgICAgICAgIDogbm9kZS5raW5kID09PSAncmVsYXknXG4gICAgICAgICAgICA/ICdSZWxheSdcbiAgICAgICAgICAgIDogJycpO1xuICAgIGlmIChsYWJlbFRleHQgJiYgdGhpcy5sYXlvdXQuY2VsbFNpemUgPj0gNDYpIHtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDksIDEzLCAyOCwgMC44MiknO1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWxUZXh0KS53aWR0aCArIDEwO1xuICAgICAgY29uc3QgbHkgPSByICsgKG5vZGUua2luZCA9PT0gJ2NvcmUnID8gMTEgOiA2KTtcbiAgICAgIGN0eC5maWxsUmVjdCgtdHcgLyAyLCBseSAtIDEsIHR3LCAxNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlZGYzZmYnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsVGV4dCwgMCwgbHkgKyAxKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Tm9kZUdseXBoKHNpbTogTG9vbVNpbXVsYXRpb24sIG5vZGU6IE5vZGVFbnRpdHksIHI6IG51bWJlciwgYWNjZW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG5cbiAgICBpZiAobm9kZS5raW5kID09PSAnc2Vuc29yeScpIHtcbiAgICAgIGlmIChub2RlLm1vZGFsaXR5ID09PSAnY29sb3InKSB7XG4gICAgICAgIC8vIFJhZGlhbnQgc3BlY3RyYWwgY2lyY2xlXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCByICogMC4zNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCByICogMC40OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUubW9kYWxpdHkgPT09ICdzaGFwZScpIHtcbiAgICAgICAgLy8gTmVzdGVkIGdlb21ldHJpYyB0cmlhbmdsZVxuICAgICAgICBjb25zdCBzID0gciAqIDAuNDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCAtcyk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuOSwgcyAqIDAuNzIpO1xuICAgICAgICBjdHgubGluZVRvKC1zICogMC45LCBzICogMC43Mik7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTW90aW9uIHdhdmUgY2hldnJvbnNcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKC1yICogMC4zMiwgciAqIDAuMTQpO1xuICAgICAgICBjdHgubGluZVRvKDAsIC1yICogMC4yNCk7XG4gICAgICAgIGN0eC5saW5lVG8ociAqIDAuMzIsIHIgKiAwLjE0KTtcbiAgICAgICAgY3R4Lm1vdmVUbygtciAqIDAuMjQsIHIgKiAwLjM4KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCAwLjA0ICogcik7XG4gICAgICAgIGN0eC5saW5lVG8ociAqIDAuMjQsIHIgKiAwLjM4KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAnbWVtb3J5Jykge1xuICAgICAgLy8gQ29uY2VudHJpYyBlY2hvIGFyY3MgKGxvb3Agc3ltYm9sKVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbm9kZS5pbkZlZWRiYWNrTG9vcCA/ICcjZmZmZmZmJyA6ICdyZ2JhKDIzNSwgMjI0LCAyNTUsIDAuODUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuNDIsIDAuMiwgTWF0aC5QSSAqIDEuNjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogMC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAnYXR0ZW50aW9uJykge1xuICAgICAgLy8gRm9jdXNlZCBzcG90bGlnaHQgaXJpcyAvIHN0YXJidXJzdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogMC4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNWQ2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZDk3ZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yICogMC40OCwgMCk7XG4gICAgICBjdHgubGluZVRvKHIgKiAwLjQ4LCAwKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXIgKiAwLjQ4KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgciAqIDAuNDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAncmVsYXknKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIHIgKiAwLjE0LCByICogMC4xOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ2NvcmUnKSB7XG4gICAgICAvLyBJbm5lciBsdW1pbm91cyBhd2FyZW5lc3MgZXllIC8gcHJpc20gYXBwbGUgb24gTGF5ZXIgNFxuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAzKSAqIDAuMDg7XG4gICAgICBpZiAoc2ltLmxldmVsLmlkID09PSAnbGF5ZXItNC1hcHBsZScgJiYgbm9kZS5jb2hlcmVuY2UgPj0gNjApIHtcbiAgICAgICAgLy8gR2VvbWV0cmljIHN0eWxpemVkIGx1bWlub3VzIHJlZC1waW5rIHByaXNtIGFwcGxlIHNpbGhvdWV0dGVcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY3ZWI2JztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKC1yICogMC4xNCwgciAqIDAuMDYsIHIgKiAwLjI2ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmFyYyhyICogMC4xNCwgciAqIDAuMDYsIHIgKiAwLjI2ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM1ZWYyYzInO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIC1yICogMC4xNik7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHIgKiAwLjE4LCAtciAqIDAuNDIsIHIgKiAwLjI4LCAtciAqIDAuMyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEx1bWlub3VzIHByaXNtYXRpYyBleWUvY29yZVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXIgKiAwLjQ4LCAwKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMCwgLXIgKiAwLjQyLCByICogMC40OCwgMCk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDAsIHIgKiAwLjQyLCAtciAqIDAuNDgsIDApO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IG5vZGUuY29oZXJlbmNlID49IDk5ID8gJyM1ZWYyYzInIDogJyNjNDliZmYnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgciAqIDAuMiAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHaG9zdFBsYWNlbWVudChjZWxsOiBHcmlkQ29vcmQsIHRvb2w6IFRvb2xJZCk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmNlbGxUb1NjcmVlbihjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgIGNvbnN0IHIgPSBNYXRoLm1pbigzMCwgTWF0aC5tYXgoMTYsIHRoaXMubGF5b3V0LmNlbGxTaXplICogMC4zMykpO1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHRvb2wgPT09ICdtZW1vcnknXG4gICAgICAgID8gTU9EVUxFX0NPTE9SUy5tZW1vcnlcbiAgICAgICAgOiB0b29sID09PSAnYXR0ZW50aW9uJ1xuICAgICAgICAgID8gTU9EVUxFX0NPTE9SUy5hdHRlbnRpb25cbiAgICAgICAgICA6IHRvb2wgPT09ICdyZWxheSdcbiAgICAgICAgICAgID8gTU9EVUxFX0NPTE9SUy5yZWxheVxuICAgICAgICAgICAgOiB0b29sID09PSAnc2Vuc29yeV9jb2xvcidcbiAgICAgICAgICAgICAgPyBNT0RBTElUWV9DT0xPUlMuY29sb3JcbiAgICAgICAgICAgICAgOiB0b29sID09PSAnc2Vuc29yeV9zaGFwZSdcbiAgICAgICAgICAgICAgICA/IE1PREFMSVRZX0NPTE9SUy5zaGFwZVxuICAgICAgICAgICAgICAgIDogdG9vbCA9PT0gJ3NlbnNvcnlfbW90aW9uJ1xuICAgICAgICAgICAgICAgICAgPyBNT0RBTElUWV9DT0xPUlMubW90aW9uXG4gICAgICAgICAgICAgICAgICA6IE1PRFVMRV9DT0xPUlMuY29yZTtcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKGNvbG9yLCAwLjIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuaGV4VG9SZ2JhKGNvbG9yLCAwLjcpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFB1bHNlQ29sb3IobW9kYWxpdGllczogTW9kYWxpdHlbXSwgYW1wbGlmaWVkOiBib29sZWFuKTogc3RyaW5nIHtcbiAgICBpZiAobW9kYWxpdGllcy5sZW5ndGggPj0gMykgcmV0dXJuICcjZmZmZmZmJztcbiAgICBpZiAobW9kYWxpdGllcy5sZW5ndGggPT09IDIpIHJldHVybiBhbXBsaWZpZWQgPyAnI2ZmZDk3ZCcgOiAnI2M0OWJmZic7XG4gICAgaWYgKG1vZGFsaXRpZXMubGVuZ3RoID09PSAxKSByZXR1cm4gTU9EQUxJVFlfQ09MT1JTW21vZGFsaXRpZXNbMF1dO1xuICAgIHJldHVybiAnIzY2ZDlmZic7XG4gIH1cblxuICBwcml2YXRlIGhleFRvUmdiYShoZXg6IHN0cmluZywgYWxwaGE6IG51bWJlcik6IHN0cmluZyB7XG4gICAgY29uc3QgY2xlYW4gPSBoZXgucmVwbGFjZSgnIycsICcnKTtcbiAgICBpZiAoY2xlYW4ubGVuZ3RoICE9PSA2KSByZXR1cm4gYHJnYmEoMjAwLCAyMjAsIDI1NSwgJHthbHBoYX0pYDtcbiAgICBjb25zdCByID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoMCwgMiksIDE2KTtcbiAgICBjb25zdCBnID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoMiwgNCksIDE2KTtcbiAgICBjb25zdCBiID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoNCwgNiksIDE2KTtcbiAgICByZXR1cm4gYHJnYmEoJHtyfSwgJHtnfSwgJHtifSwgJHthbHBoYX0pYDtcbiAgfVxufVxuIiwgImltcG9ydCB7IExFVkVMUywgTU9EQUxJVFlfQ09MT1JTLCBNT0RVTEVfQ09MT1JTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgRmVlZGJhY2tSaW5nLFxuICBMZXZlbERlZixcbiAgTG9vcENsdXN0ZXIsXG4gIE1vZGFsaXR5LFxuICBNb2R1bGVLaW5kLFxuICBOb2RlRW50aXR5LFxuICBQYXJ0aWNsZSxcbiAgU2lnbmFsUHVsc2UsXG4gIFdpcmVFbnRpdHksXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbXVsYXRpb25DYWxsYmFja3Mge1xuICBvbkZlZWRiYWNrTG9vcEZvcm1lZD86IChjb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblB1bHNlQXJyaXZlQ29yZT86IChzdGFiaWxpemVkOiBib29sZWFuLCBhbXBsaWZpZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uTGV2ZWxDb21wbGV0ZT86IChsZXZlbDogTGV2ZWxEZWYpID0+IHZvaWQ7XG4gIG9uVG9wb2xvZ3lDaGFuZ2VkPzogKCkgPT4gdm9pZDtcbn1cblxuY29uc3QgQUxMX01PREFMSVRJRVM6IE1vZGFsaXR5W10gPSBbJ2NvbG9yJywgJ3NoYXBlJywgJ21vdGlvbiddO1xuXG5leHBvcnQgY2xhc3MgTG9vbVNpbXVsYXRpb24ge1xuICBsZXZlbDogTGV2ZWxEZWYgPSBMRVZFTFNbMF07XG4gIG5vZGVzOiBOb2RlRW50aXR5W10gPSBbXTtcbiAgd2lyZXM6IFdpcmVFbnRpdHlbXSA9IFtdO1xuICBwdWxzZXM6IFNpZ25hbFB1bHNlW10gPSBbXTtcbiAgcmluZ3M6IEZlZWRiYWNrUmluZ1tdID0gW107XG4gIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBsb29wQ2x1c3RlcnM6IExvb3BDbHVzdGVyW10gPSBbXTtcblxuICBlbGFwc2VkID0gMDtcbiAgbGV2ZWxDb21wbGV0ZSA9IGZhbHNlO1xuICBpc0F0dHJhY3RNb2RlID0gZmFsc2U7XG4gIHNjb3JlID0gMDtcblxuICBwcml2YXRlIG5leHROb2RlVWlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0V2lyZVVpZCA9IDE7XG4gIHByaXZhdGUgbmV4dFB1bHNlVWlkID0gMTtcbiAgcHJpdmF0ZSByaW5nRW1pdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwcmV2TG9vcENvdW50ID0gMDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbXVsYXRpb25DYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW11bGF0aW9uQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIGxvYWRMZXZlbChsZXZlbEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxldmVsSW5kZXgpKTtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW2NsYW1wZWRdO1xuICAgIHRoaXMuaXNBdHRyYWN0TW9kZSA9IGZhbHNlO1xuICAgIHRoaXMubGV2ZWxDb21wbGV0ZSA9IGZhbHNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICB0aGlzLndpcmVzID0gW107XG4gICAgdGhpcy5wdWxzZXMgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmxvb3BDbHVzdGVycyA9IFtdO1xuICAgIHRoaXMucHJldkxvb3BDb3VudCA9IDA7XG4gICAgdGhpcy5yaW5nRW1pdFRpbWVyID0gMDtcblxuICAgIGZvciAoY29uc3QgcHJlc2V0IG9mIHRoaXMubGV2ZWwucHJlc2V0Tm9kZXMpIHtcbiAgICAgIHRoaXMubm9kZXMucHVzaCh0aGlzLmNyZWF0ZU5vZGUocHJlc2V0LmlkLCBwcmVzZXQua2luZCwgcHJlc2V0LmNvbCwgcHJlc2V0LnJvdywgIXRoaXMubGV2ZWwuaXNTYW5kYm94LCBwcmVzZXQubW9kYWxpdHksIHByZXNldC5sYWJlbCkpO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZUZlZWRiYWNrTG9vcHMoZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9wb2xvZ3lDaGFuZ2VkPy4oKTtcbiAgfVxuXG4gIGxvYWRBdHRyYWN0RGVtbygpOiB2b2lkIHtcbiAgICAvLyBMaXZpbmcgcHJlLXdpcmVkIFJlZCBBcHBsZSBmZWVkYmFjayBuZXR3b3JrIGJlaGluZCB0aGUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5sZXZlbCA9IExFVkVMU1szXTtcbiAgICB0aGlzLmlzQXR0cmFjdE1vZGUgPSB0cnVlO1xuICAgIHRoaXMubGV2ZWxDb21wbGV0ZSA9IGZhbHNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICB0aGlzLndpcmVzID0gW107XG4gICAgdGhpcy5wdWxzZXMgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmxvb3BDbHVzdGVycyA9IFtdO1xuICAgIHRoaXMucHJldkxvb3BDb3VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHByZXNldCBvZiB0aGlzLmxldmVsLnByZXNldE5vZGVzKSB7XG4gICAgICB0aGlzLm5vZGVzLnB1c2godGhpcy5jcmVhdGVOb2RlKHByZXNldC5pZCwgcHJlc2V0LmtpbmQsIHByZXNldC5jb2wsIHByZXNldC5yb3csIHRydWUsIHByZXNldC5tb2RhbGl0eSwgcHJlc2V0LmxhYmVsKSk7XG4gICAgfVxuICAgIGNvbnN0IG1lbSA9IHRoaXMuY3JlYXRlTm9kZSgnZGVtby1tZW0nLCAnbWVtb3J5JywgNCwgMywgZmFsc2UpO1xuICAgIGNvbnN0IGF0dCA9IHRoaXMuY3JlYXRlTm9kZSgnZGVtby1hdHQnLCAnYXR0ZW50aW9uJywgNCwgMSwgZmFsc2UpO1xuICAgIHRoaXMubm9kZXMucHVzaChtZW0sIGF0dCk7XG5cbiAgICB0aGlzLmFkZFdpcmVJbnRlcm5hbCgncy1jb2xvcicsICdkZW1vLW1lbScpO1xuICAgIHRoaXMuYWRkV2lyZUludGVybmFsKCdzLXNoYXBlJywgJ2RlbW8tbWVtJyk7XG4gICAgdGhpcy5hZGRXaXJlSW50ZXJuYWwoJ2RlbW8tbWVtJywgJ3MtY29sb3InKTtcbiAgICB0aGlzLmFkZFdpcmVJbnRlcm5hbCgnZGVtby1tZW0nLCAncy1zaGFwZScpO1xuICAgIHRoaXMuYWRkV2lyZUludGVybmFsKCdkZW1vLW1lbScsICdkZW1vLWF0dCcpO1xuICAgIHRoaXMuYWRkV2lyZUludGVybmFsKCdkZW1vLWF0dCcsICdjb3JlLTEnKTtcblxuICAgIHRoaXMucmVjb21wdXRlRmVlZGJhY2tMb29wcyhmYWxzZSk7XG4gICAgLy8gUHJlLXdhcm0gYSBiaXQgc28gcmluZ3MgYW5kIHB1bHNlcyBhcmUgdmlzaWJsZSBpbW1lZGlhdGVseSBvbiBmcmFtZSAxXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXAoMSAvIDMwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU5vZGUoXG4gICAgaWQ6IHN0cmluZyxcbiAgICBraW5kOiBNb2R1bGVLaW5kLFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIGZpeGVkOiBib29sZWFuLFxuICAgIG1vZGFsaXR5PzogTW9kYWxpdHksXG4gICAgbGFiZWw/OiBzdHJpbmdcbiAgKTogTm9kZUVudGl0eSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAga2luZCxcbiAgICAgIGNvbCxcbiAgICAgIHJvdyxcbiAgICAgIGZpeGVkLFxuICAgICAgbW9kYWxpdHksXG4gICAgICBsYWJlbCxcbiAgICAgIGluRmVlZGJhY2tMb29wOiBmYWxzZSxcbiAgICAgIGVtaXRUaW1lcjoga2luZCA9PT0gJ3NlbnNvcnknID8gMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1IDogMCxcbiAgICAgIHB1bHNlR2xvdzogMCxcbiAgICAgIHJlY2VudE1vZGFsaXRpZXM6IHsgY29sb3I6IDAsIHNoYXBlOiAwLCBtb3Rpb246IDAgfSxcbiAgICAgIHJlY2VudFN0YWJpbGl6ZWQ6IDAsXG4gICAgICByZWNlbnRDbGFyaXR5OiAxLFxuICAgICAgY2xhcml0eVRpbWVyOiAwLFxuICAgICAgY29oZXJlbmNlOiAwLFxuICAgICAgc2F0aXNmaWVkTW9kYWxpdGllczogW10sXG4gICAgICBzYXRpc2ZpZWRTdGFiaWxpemVkOiBmYWxzZSxcbiAgICAgIHNhdGlzZmllZEFtcGxpZmllZDogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIGlzQ2VsbEJsb2NrZWQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKGNvbCA8IDAgfHwgcm93IDwgMCB8fCBjb2wgPj0gdGhpcy5sZXZlbC5jb2xzIHx8IHJvdyA+PSB0aGlzLmxldmVsLnJvd3MpIHJldHVybiB0cnVlO1xuICAgIHJldHVybiB0aGlzLmxldmVsLmJsb2NrZWRDZWxscy5zb21lKChjKSA9PiBjLmNvbCA9PT0gY29sICYmIGMucm93ID09PSByb3cpO1xuICB9XG5cbiAgZ2V0Tm9kZUF0KGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IE5vZGVFbnRpdHkgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uY29sID09PSBjb2wgJiYgbi5yb3cgPT09IHJvdyk7XG4gIH1cblxuICBnZXROb2RlQnlJZChpZDogc3RyaW5nKTogTm9kZUVudGl0eSB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gaWQpO1xuICB9XG5cbiAgZ2V0UmVtYWluaW5nQ291bnQoa2luZDogJ21lbW9yeScgfCAnYXR0ZW50aW9uJyB8ICdyZWxheScpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmxldmVsLmlzU2FuZGJveCkgcmV0dXJuIDk5O1xuICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiAhbi5maXhlZCAmJiBuLmtpbmQgPT09IGtpbmQpLmxlbmd0aDtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgdGhpcy5sZXZlbC5pbnZlbnRvcnlba2luZF0gLSBwbGFjZWQpO1xuICB9XG5cbiAgcGxhY2VOb2RlKGtpbmQ6IE1vZHVsZUtpbmQsIGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgbW9kYWxpdHk/OiBNb2RhbGl0eSk6IE5vZGVFbnRpdHkgfCBudWxsIHtcbiAgICBpZiAodGhpcy5pc0NlbGxCbG9ja2VkKGNvbCwgcm93KSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKHRoaXMuZ2V0Tm9kZUF0KGNvbCwgcm93KSkgcmV0dXJuIG51bGw7XG5cbiAgICBpZiAoIXRoaXMubGV2ZWwuaXNTYW5kYm94KSB7XG4gICAgICBpZiAoa2luZCA9PT0gJ21lbW9yeScgfHwga2luZCA9PT0gJ2F0dGVudGlvbicgfHwga2luZCA9PT0gJ3JlbGF5Jykge1xuICAgICAgICBpZiAodGhpcy5nZXRSZW1haW5pbmdDb3VudChraW5kKSA8PSAwKSByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGlkID0gYG4tJHt0aGlzLm5leHROb2RlVWlkKyt9YDtcbiAgICBjb25zdCBsYWJlbCA9XG4gICAgICBraW5kID09PSAnc2Vuc29yeSdcbiAgICAgICAgPyBtb2RhbGl0eSA9PT0gJ3NoYXBlJ1xuICAgICAgICAgID8gJ1NoYXBlJ1xuICAgICAgICAgIDogbW9kYWxpdHkgPT09ICdtb3Rpb24nXG4gICAgICAgICAgICA/ICdNb3Rpb24nXG4gICAgICAgICAgICA6ICdDb2xvcidcbiAgICAgICAgOiBraW5kID09PSAnY29yZSdcbiAgICAgICAgICA/ICdBd2FyZW5lc3MgQ29yZSdcbiAgICAgICAgICA6IHVuZGVmaW5lZDtcbiAgICBjb25zdCBub2RlID0gdGhpcy5jcmVhdGVOb2RlKGlkLCBraW5kLCBjb2wsIHJvdywgZmFsc2UsIG1vZGFsaXR5LCBsYWJlbCk7XG4gICAgbm9kZS5wdWxzZUdsb3cgPSAxO1xuICAgIHRoaXMubm9kZXMucHVzaChub2RlKTtcbiAgICB0aGlzLnJlY29tcHV0ZUZlZWRiYWNrTG9vcHModHJ1ZSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub3BvbG9neUNoYW5nZWQ/LigpO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcmVtb3ZlTm9kZShub2RlSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMubm9kZXMuZmluZEluZGV4KChuKSA9PiBuLmlkID09PSBub2RlSWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMubm9kZXNbaWR4XS5maXhlZCAmJiAhdGhpcy5sZXZlbC5pc1NhbmRib3gpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMubm9kZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgY29uc3QgcmVtb3ZlZFdpcmVJZHMgPSBuZXcgU2V0KFxuICAgICAgdGhpcy53aXJlcy5maWx0ZXIoKHcpID0+IHcuZnJvbUlkID09PSBub2RlSWQgfHwgdy50b0lkID09PSBub2RlSWQpLm1hcCgodykgPT4gdy5pZClcbiAgICApO1xuICAgIHRoaXMud2lyZXMgPSB0aGlzLndpcmVzLmZpbHRlcigodykgPT4gIXJlbW92ZWRXaXJlSWRzLmhhcyh3LmlkKSk7XG4gICAgdGhpcy5wdWxzZXMgPSB0aGlzLnB1bHNlcy5maWx0ZXIoKHApID0+ICFyZW1vdmVkV2lyZUlkcy5oYXMocC53aXJlSWQpKTtcblxuICAgIHRoaXMucmVjb21wdXRlRmVlZGJhY2tMb29wcyhmYWxzZSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub3BvbG9neUNoYW5nZWQ/LigpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRXaXJlSW50ZXJuYWwoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZyk6IFdpcmVFbnRpdHkgfCBudWxsIHtcbiAgICBpZiAoZnJvbUlkID09PSB0b0lkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBmcm9tID0gdGhpcy5nZXROb2RlQnlJZChmcm9tSWQpO1xuICAgIGNvbnN0IHRvID0gdGhpcy5nZXROb2RlQnlJZCh0b0lkKTtcbiAgICBpZiAoIWZyb20gfHwgIXRvKSByZXR1cm4gbnVsbDtcbiAgICAvLyBQcmV2ZW50IGR1cGxpY2F0ZSBkaXJlY3RlZCB3aXJlXG4gICAgaWYgKHRoaXMud2lyZXMuc29tZSgodykgPT4gdy5mcm9tSWQgPT09IGZyb21JZCAmJiB3LnRvSWQgPT09IHRvSWQpKSByZXR1cm4gbnVsbDtcbiAgICAvLyBBd2FyZW5lc3MgY29yZXMgYXJlIHRlcm1pbmFsIHNpbmtzICh1bmxlc3Mgc2FuZGJveCBhbGxvd3MgYW55dGhpbmcsIHN0aWxsIGNsZWFuZXIgYXMgc2luaylcbiAgICBpZiAoZnJvbS5raW5kID09PSAnY29yZScgJiYgIXRoaXMubGV2ZWwuaXNTYW5kYm94KSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IHdpcmU6IFdpcmVFbnRpdHkgPSB7XG4gICAgICBpZDogYHctJHt0aGlzLm5leHRXaXJlVWlkKyt9YCxcbiAgICAgIGZyb21JZCxcbiAgICAgIHRvSWQsXG4gICAgICBpbkZlZWRiYWNrTG9vcDogZmFsc2UsXG4gICAgICBjb29sZG93bjogMCxcbiAgICAgIGFjdGl2aXR5OiAwLjcsXG4gICAgfTtcbiAgICB0aGlzLndpcmVzLnB1c2god2lyZSk7XG4gICAgcmV0dXJuIHdpcmU7XG4gIH1cblxuICBjb25uZWN0Tm9kZXMoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZyk6IFdpcmVFbnRpdHkgfCBudWxsIHtcbiAgICBjb25zdCB3aXJlID0gdGhpcy5hZGRXaXJlSW50ZXJuYWwoZnJvbUlkLCB0b0lkKTtcbiAgICBpZiAoIXdpcmUpIHJldHVybiBudWxsO1xuICAgIHRoaXMucmVjb21wdXRlRmVlZGJhY2tMb29wcyh0cnVlKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRvcG9sb2d5Q2hhbmdlZD8uKCk7XG4gICAgcmV0dXJuIHdpcmU7XG4gIH1cblxuICByZW1vdmVXaXJlKHdpcmVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy53aXJlcy5maW5kSW5kZXgoKHcpID0+IHcuaWQgPT09IHdpcmVJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLndpcmVzLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMucHVsc2VzID0gdGhpcy5wdWxzZXMuZmlsdGVyKChwKSA9PiBwLndpcmVJZCAhPT0gd2lyZUlkKTtcbiAgICB0aGlzLnJlY29tcHV0ZUZlZWRiYWNrTG9vcHMoZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9wb2xvZ3lDaGFuZ2VkPy4oKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGNsZWFyVXNlckVkaXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsLmlzU2FuZGJveCkge1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbC5pbmRleCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubm9kZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5maXhlZCk7XG4gICAgdGhpcy53aXJlcyA9IFtdO1xuICAgIHRoaXMucHVsc2VzID0gW107XG4gICAgdGhpcy5yaW5ncyA9IFtdO1xuICAgIHRoaXMubG9vcENsdXN0ZXJzID0gW107XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5wcmV2TG9vcENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcykge1xuICAgICAgbi5pbkZlZWRiYWNrTG9vcCA9IGZhbHNlO1xuICAgICAgbi5jb2hlcmVuY2UgPSAwO1xuICAgICAgbi5yZWNlbnRNb2RhbGl0aWVzID0geyBjb2xvcjogMCwgc2hhcGU6IDAsIG1vdGlvbjogMCB9O1xuICAgICAgbi5yZWNlbnRTdGFiaWxpemVkID0gMDtcbiAgICAgIG4ucmVjZW50Q2xhcml0eSA9IDE7XG4gICAgICBuLmNsYXJpdHlUaW1lciA9IDA7XG4gICAgICBuLnNhdGlzZmllZE1vZGFsaXRpZXMgPSBbXTtcbiAgICAgIG4uc2F0aXNmaWVkU3RhYmlsaXplZCA9IGZhbHNlO1xuICAgICAgbi5zYXRpc2ZpZWRBbXBsaWZpZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub3BvbG9neUNoYW5nZWQ/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVGZWVkYmFja0xvb3BzKHRyaWdnZXJTb3VuZDogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIEJ1aWxkIGFkamFjZW5jeVxuICAgIGNvbnN0IGFkaiA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmdbXT4oKTtcbiAgICBjb25zdCByZXYgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nW10+KCk7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGFkai5zZXQobi5pZCwgW10pO1xuICAgICAgcmV2LnNldChuLmlkLCBbXSk7XG4gICAgICBuLmluRmVlZGJhY2tMb29wID0gZmFsc2U7XG4gICAgfVxuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndpcmVzKSB7XG4gICAgICB3LmluRmVlZGJhY2tMb29wID0gZmFsc2U7XG4gICAgICBhZGouZ2V0KHcuZnJvbUlkKT8ucHVzaCh3LnRvSWQpO1xuICAgICAgcmV2LmdldCh3LnRvSWQpPy5wdXNoKHcuZnJvbUlkKTtcbiAgICB9XG5cbiAgICBjb25zdCBiZnMgPSAoc3RhcnQ6IHN0cmluZywgZ3JhcGg6IE1hcDxzdHJpbmcsIHN0cmluZ1tdPik6IFNldDxzdHJpbmc+ID0+IHtcbiAgICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgIGNvbnN0IHE6IHN0cmluZ1tdID0gWy4uLihncmFwaC5nZXQoc3RhcnQpID8/IFtdKV07XG4gICAgICB3aGlsZSAocS5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGN1ciA9IHEuc2hpZnQoKSE7XG4gICAgICAgIGlmICh2aXNpdGVkLmhhcyhjdXIpKSBjb250aW51ZTtcbiAgICAgICAgdmlzaXRlZC5hZGQoY3VyKTtcbiAgICAgICAgZm9yIChjb25zdCBueHQgb2YgZ3JhcGguZ2V0KGN1cikgPz8gW10pIHtcbiAgICAgICAgICBpZiAoIXZpc2l0ZWQuaGFzKG54dCkpIHEucHVzaChueHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gdmlzaXRlZDtcbiAgICB9O1xuXG4gICAgY29uc3QgbWVtb3J5Tm9kZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5raW5kID09PSAnbWVtb3J5Jyk7XG4gICAgY29uc3Qgc2VlbkNsdXN0ZXJLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgY2x1c3RlcnM6IExvb3BDbHVzdGVyW10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgbWVtIG9mIG1lbW9yeU5vZGVzKSB7XG4gICAgICBjb25zdCBmb3J3YXJkID0gYmZzKG1lbS5pZCwgYWRqKTtcbiAgICAgIGlmICghZm9yd2FyZC5oYXMobWVtLmlkKSkgY29udGludWU7IC8vIG1lbSBpcyBub3Qgb24gYW55IGRpcmVjdGVkIGN5Y2xlXG4gICAgICBjb25zdCBiYWNrd2FyZCA9IGJmcyhtZW0uaWQsIHJldik7XG4gICAgICBjb25zdCBzY2NJZHM6IHN0cmluZ1tdID0gW107XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIGZvcndhcmQpIHtcbiAgICAgICAgaWYgKGJhY2t3YXJkLmhhcyhpZCkpIHNjY0lkcy5wdXNoKGlkKTtcbiAgICAgIH1cbiAgICAgIHNjY0lkcy5zb3J0KCk7XG4gICAgICBjb25zdCBrZXkgPSBzY2NJZHMuam9pbignfCcpO1xuICAgICAgaWYgKHNlZW5DbHVzdGVyS2V5cy5oYXMoa2V5KSkgY29udGludWU7XG4gICAgICBzZWVuQ2x1c3RlcktleXMuYWRkKGtleSk7XG5cbiAgICAgIGNvbnN0IHNjY1NldCA9IG5ldyBTZXQoc2NjSWRzKTtcbiAgICAgIGxldCBzdW1Db2wgPSAwO1xuICAgICAgbGV0IHN1bVJvdyA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIHNjY0lkcykge1xuICAgICAgICBjb25zdCBub2RlID0gdGhpcy5nZXROb2RlQnlJZChpZCk7XG4gICAgICAgIGlmIChub2RlKSB7XG4gICAgICAgICAgbm9kZS5pbkZlZWRiYWNrTG9vcCA9IHRydWU7XG4gICAgICAgICAgc3VtQ29sICs9IG5vZGUuY29sO1xuICAgICAgICAgIHN1bVJvdyArPSBub2RlLnJvdztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2lyZXMpIHtcbiAgICAgICAgaWYgKHNjY1NldC5oYXMody5mcm9tSWQpICYmIHNjY1NldC5oYXMody50b0lkKSkge1xuICAgICAgICAgIHcuaW5GZWVkYmFja0xvb3AgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNvbENlbnRlciA9IHN1bUNvbCAvIHNjY0lkcy5sZW5ndGg7XG4gICAgICBjb25zdCByb3dDZW50ZXIgPSBzdW1Sb3cgLyBzY2NJZHMubGVuZ3RoO1xuICAgICAgbGV0IG1heERpc3QgPSAwLjg1O1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBzY2NJZHMpIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuZ2V0Tm9kZUJ5SWQoaWQpO1xuICAgICAgICBpZiAobm9kZSkge1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG5vZGUuY29sIC0gY29sQ2VudGVyLCBub2RlLnJvdyAtIHJvd0NlbnRlcik7XG4gICAgICAgICAgaWYgKGQgKyAwLjY1ID4gbWF4RGlzdCkgbWF4RGlzdCA9IGQgKyAwLjY1O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNsdXN0ZXJzLnB1c2goe1xuICAgICAgICBub2RlSWRzOiBzY2NJZHMsXG4gICAgICAgIGNvbENlbnRlcixcbiAgICAgICAgcm93Q2VudGVyLFxuICAgICAgICByYWRpdXNDZWxsczogbWF4RGlzdCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgY29sb3I6IE1PRFVMRV9DT0xPUlMubWVtb3J5LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sb29wQ2x1c3RlcnMgPSBjbHVzdGVycztcbiAgICBpZiAodHJpZ2dlclNvdW5kICYmIGNsdXN0ZXJzLmxlbmd0aCA+IHRoaXMucHJldkxvb3BDb3VudCkge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFja0xvb3BGb3JtZWQ/LihjbHVzdGVycy5sZW5ndGgpO1xuICAgIH1cbiAgICB0aGlzLnByZXZMb29wQ291bnQgPSBjbHVzdGVycy5sZW5ndGg7XG4gIH1cblxuICBnZXRQcmltYXJ5Q29yZSgpOiBOb2RlRW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmtpbmQgPT09ICdjb3JlJyk7XG4gIH1cblxuICBnZXRBY3RpdmVDb2hlcmVuY2UoKTogbnVtYmVyIHtcbiAgICBjb25zdCBjb3JlcyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmtpbmQgPT09ICdjb3JlJyk7XG4gICAgaWYgKGNvcmVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIDA7XG4gICAgY29uc3Qgc3VtID0gY29yZXMucmVkdWNlKChhY2MsIGMpID0+IGFjYyArIGMuY29oZXJlbmNlLCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZChzdW0gLyBjb3Jlcy5sZW5ndGgpO1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyAxLiBEZWNheSB0aW1lcnMgb24gbm9kZXMgJiBlbWl0IHNlbnNvcnkgcHVsc2VzXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG5vZGUucHVsc2VHbG93ID0gTWF0aC5tYXgoMCwgbm9kZS5wdWxzZUdsb3cgLSBjbGFtcGVkRHQgKiAxLjkpO1xuICAgICAgZm9yIChjb25zdCBtIG9mIEFMTF9NT0RBTElUSUVTKSB7XG4gICAgICAgIG5vZGUucmVjZW50TW9kYWxpdGllc1ttXSA9IE1hdGgubWF4KDAsIG5vZGUucmVjZW50TW9kYWxpdGllc1ttXSAtIGNsYW1wZWREdCk7XG4gICAgICB9XG4gICAgICBub2RlLnJlY2VudFN0YWJpbGl6ZWQgPSBNYXRoLm1heCgwLCBub2RlLnJlY2VudFN0YWJpbGl6ZWQgLSBjbGFtcGVkRHQpO1xuICAgICAgbm9kZS5jbGFyaXR5VGltZXIgPSBNYXRoLm1heCgwLCBub2RlLmNsYXJpdHlUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICBpZiAobm9kZS5jbGFyaXR5VGltZXIgPD0gMCkge1xuICAgICAgICBub2RlLnJlY2VudENsYXJpdHkgPSAxO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5raW5kID09PSAnc2Vuc29yeScgJiYgbm9kZS5tb2RhbGl0eSkge1xuICAgICAgICBub2RlLmVtaXRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChub2RlLmVtaXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgbm9kZS5lbWl0VGltZXIgPSAxLjA4O1xuICAgICAgICAgIG5vZGUucHVsc2VHbG93ID0gMTtcbiAgICAgICAgICBjb25zdCBvdXRXaXJlcyA9IHRoaXMud2lyZXMuZmlsdGVyKCh3KSA9PiB3LmZyb21JZCA9PT0gbm9kZS5pZCk7XG4gICAgICAgICAgY29uc3Qgc3RhYmlsaXplZCA9IG5vZGUuaW5GZWVkYmFja0xvb3AgfHwgbm9kZS5yZWNlbnRTdGFiaWxpemVkID4gMDtcbiAgICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygb3V0V2lyZXMpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25QdWxzZSh3LCBbbm9kZS5tb2RhbGl0eV0sIHN0YWJpbGl6ZWQsIDEpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFdpcmUgY29vbGRvd25zICYgZ2xvdyBkZWNheVxuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndpcmVzKSB7XG4gICAgICB3LmNvb2xkb3duID0gTWF0aC5tYXgoMCwgdy5jb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgICB3LmFjdGl2aXR5ID0gTWF0aC5tYXgoMCwgdy5hY3Rpdml0eSAtIGNsYW1wZWREdCAqIDAuOSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQWR2YW5jZSBzaWduYWwgcHVsc2VzXG4gICAgY29uc3QgYXJyaXZlZDogU2lnbmFsUHVsc2VbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnB1bHNlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHVsc2VzW2ldO1xuICAgICAgcC5wcm9ncmVzcyArPSBwLnNwZWVkICogY2xhbXBlZER0O1xuICAgICAgaWYgKHAucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBhcnJpdmVkLnB1c2gocCk7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHB1bHNlIG9mIGFycml2ZWQpIHtcbiAgICAgIGNvbnN0IHdpcmUgPSB0aGlzLndpcmVzLmZpbmQoKHcpID0+IHcuaWQgPT09IHB1bHNlLndpcmVJZCk7XG4gICAgICBpZiAoIXdpcmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXROb2RlQnlJZCh3aXJlLnRvSWQpO1xuICAgICAgaWYgKCF0YXJnZXQpIGNvbnRpbnVlO1xuICAgICAgdGhpcy5oYW5kbGVQdWxzZUFycml2YWwodGFyZ2V0LCBwdWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlIEF3YXJlbmVzcyBDb3JlcyBjb2hlcmVuY2VcbiAgICBmb3IgKGNvbnN0IGNvcmUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgaWYgKGNvcmUua2luZCAhPT0gJ2NvcmUnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGdvYWwgPSB0aGlzLmxldmVsLmdvYWw7XG4gICAgICBjb25zdCBhY3RpdmVNb2RzID0gQUxMX01PREFMSVRJRVMuZmlsdGVyKChtKSA9PiBjb3JlLnJlY2VudE1vZGFsaXRpZXNbbV0gPiAwKTtcbiAgICAgIGNvcmUuc2F0aXNmaWVkTW9kYWxpdGllcyA9IGFjdGl2ZU1vZHM7XG4gICAgICBjb3JlLnNhdGlzZmllZFN0YWJpbGl6ZWQgPSBjb3JlLnJlY2VudFN0YWJpbGl6ZWQgPiAwO1xuICAgICAgY29yZS5zYXRpc2ZpZWRBbXBsaWZpZWQgPSBjb3JlLnJlY2VudENsYXJpdHkgPj0gMjtcblxuICAgICAgY29uc3QgbWF0Y2hlZE1vZHMgPSBnb2FsLm1vZGFsaXRpZXMuZmlsdGVyKChtKSA9PiBhY3RpdmVNb2RzLmluY2x1ZGVzKG0pKS5sZW5ndGg7XG4gICAgICBjb25zdCBtb2RSYXRpbyA9IGdvYWwubW9kYWxpdGllcy5sZW5ndGggPiAwID8gbWF0Y2hlZE1vZHMgLyBnb2FsLm1vZGFsaXRpZXMubGVuZ3RoIDogMTtcblxuICAgICAgY29uc3Qgc3RhYk9rID0gIWdvYWwucmVxdWlyZVN0YWJpbGl6ZWQgfHwgY29yZS5zYXRpc2ZpZWRTdGFiaWxpemVkO1xuICAgICAgY29uc3QgYW1wT2sgPSAhZ29hbC5yZXF1aXJlQW1wbGlmaWVkIHx8IGNvcmUuc2F0aXNmaWVkQW1wbGlmaWVkO1xuXG4gICAgICBsZXQgdGFyZ2V0Q29oZXJlbmNlID0gMDtcbiAgICAgIGlmIChtb2RSYXRpbyA+IDApIHtcbiAgICAgICAgaWYgKHN0YWJPayAmJiBhbXBPayAmJiBtYXRjaGVkTW9kcyA9PT0gZ29hbC5tb2RhbGl0aWVzLmxlbmd0aCkge1xuICAgICAgICAgIHRhcmdldENvaGVyZW5jZSA9IDEwMDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBQYXJ0aWFsIHByb2dyZXNzIHNob3dzIHVwIGNsZWFybHkgc28gcGxheWVyIHNlZXMgaW1tZWRpYXRlIGZlZWRiYWNrXG4gICAgICAgICAgY29uc3QgYm9udXNTdGFiID0gZ29hbC5yZXF1aXJlU3RhYmlsaXplZCA/IChzdGFiT2sgPyAwLjIgOiAwKSA6IDA7XG4gICAgICAgICAgY29uc3QgYm9udXNBbXAgPSBnb2FsLnJlcXVpcmVBbXBsaWZpZWQgPyAoYW1wT2sgPyAwLjIgOiAwKSA6IDA7XG4gICAgICAgICAgY29uc3QgbW9kV2VpZ2h0ID0gMSAtIChnb2FsLnJlcXVpcmVTdGFiaWxpemVkID8gMC4yIDogMCkgLSAoZ29hbC5yZXF1aXJlQW1wbGlmaWVkID8gMC4yIDogMCk7XG4gICAgICAgICAgdGFyZ2V0Q29oZXJlbmNlID0gTWF0aC5taW4oNzgsIE1hdGgucm91bmQoKG1vZFJhdGlvICogbW9kV2VpZ2h0ICsgYm9udXNTdGFiICsgYm9udXNBbXApICogMTAwKSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNvcmUuY29oZXJlbmNlIDwgdGFyZ2V0Q29oZXJlbmNlKSB7XG4gICAgICAgIGNvcmUuY29oZXJlbmNlID0gTWF0aC5taW4odGFyZ2V0Q29oZXJlbmNlLCBjb3JlLmNvaGVyZW5jZSArIGNsYW1wZWREdCAqIDM0KTtcbiAgICAgIH0gZWxzZSBpZiAoY29yZS5jb2hlcmVuY2UgPiB0YXJnZXRDb2hlcmVuY2UpIHtcbiAgICAgICAgY29yZS5jb2hlcmVuY2UgPSBNYXRoLm1heCh0YXJnZXRDb2hlcmVuY2UsIGNvcmUuY29oZXJlbmNlIC0gY2xhbXBlZER0ICogMTgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoXG4gICAgICAgICF0aGlzLmlzQXR0cmFjdE1vZGUgJiZcbiAgICAgICAgIXRoaXMubGV2ZWwuaXNTYW5kYm94ICYmXG4gICAgICAgICF0aGlzLmxldmVsQ29tcGxldGUgJiZcbiAgICAgICAgY29yZS5jb2hlcmVuY2UgPj0gZ29hbC50YXJnZXRDb2hlcmVuY2VcbiAgICAgICkge1xuICAgICAgICB0aGlzLmxldmVsQ29tcGxldGUgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMCAqICh0aGlzLmxldmVsLmluZGV4ICsgMSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGV2ZWxDb21wbGV0ZT8uKHRoaXMubGV2ZWwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIEVtaXQgYW1iaWVudCBuZXVyYWwtZmVlZGJhY2sgcmluZ3MgYXJvdW5kIGFjdGl2ZSBmZWVkYmFjayBsb29wc1xuICAgIHRoaXMucmluZ0VtaXRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHRoaXMucmluZ0VtaXRUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnJpbmdFbWl0VGltZXIgPSAxLjE1O1xuICAgICAgZm9yIChjb25zdCBjbHVzdGVyIG9mIHRoaXMubG9vcENsdXN0ZXJzKSB7XG4gICAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogY2x1c3Rlci5jb2xDZW50ZXIsXG4gICAgICAgICAgeTogY2x1c3Rlci5yb3dDZW50ZXIsXG4gICAgICAgICAgcmFkaXVzOiBNYXRoLm1heCgwLjQsIGNsdXN0ZXIucmFkaXVzQ2VsbHMgKiAwLjU1KSxcbiAgICAgICAgICBtYXhSYWRpdXM6IGNsdXN0ZXIucmFkaXVzQ2VsbHMgKyAxLjE1LFxuICAgICAgICAgIGFscGhhOiAwLjcyLFxuICAgICAgICAgIGNvbG9yOiBNT0RVTEVfQ09MT1JTLm1lbW9yeSxcbiAgICAgICAgICBsaW5lV2lkdGg6IDIuMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IGNvcmUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgICBpZiAoY29yZS5raW5kID09PSAnY29yZScgJiYgY29yZS5jb2hlcmVuY2UgPiAzNSkge1xuICAgICAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgICAgICB4OiBjb3JlLmNvbCxcbiAgICAgICAgICAgIHk6IGNvcmUucm93LFxuICAgICAgICAgICAgcmFkaXVzOiAwLjQ1LFxuICAgICAgICAgICAgbWF4UmFkaXVzOiAxLjUgKyAoY29yZS5jb2hlcmVuY2UgLyAxMDApICogMS4xLFxuICAgICAgICAgICAgYWxwaGE6IDAuNTUgKyAoY29yZS5jb2hlcmVuY2UgLyAxMDApICogMC4zLFxuICAgICAgICAgICAgY29sb3I6IGNvcmUuY29oZXJlbmNlID49IDk5ID8gJyM1ZWYyYzInIDogJyNmZmQ5N2QnLFxuICAgICAgICAgICAgbGluZVdpZHRoOiAyLjQsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBBbmltYXRlIHJpbmdzICYgcGFydGljbGVzIChpbiBncmlkIGNvb3JkaW5hdGVzIGZvciByaW5ncywgZ3JpZCBjb29yZGluYXRlcyBmb3IgcGFydGljbGVzKVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaW5nc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IGNsYW1wZWREdCAqIDAuOTU7XG4gICAgICBjb25zdCB0ID0gci5yYWRpdXMgLyBNYXRoLm1heCgwLjEsIHIubWF4UmFkaXVzKTtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCAoMSAtIHQpICogMC43NSk7XG4gICAgICBpZiAoci5yYWRpdXMgPj0gci5tYXhSYWRpdXMgfHwgci5hbHBoYSA8PSAwLjAxKSB7XG4gICAgICAgIHRoaXMucmluZ3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LnggKz0gcHQudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogY2xhbXBlZER0O1xuICAgICAgcHQubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocHQubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVB1bHNlQXJyaXZhbCh0YXJnZXQ6IE5vZGVFbnRpdHksIHB1bHNlOiBTaWduYWxQdWxzZSk6IHZvaWQge1xuICAgIHRhcmdldC5wdWxzZUdsb3cgPSAxO1xuXG4gICAgLy8gUmVjb3JkIGluY29taW5nIG1vZGFsaXRpZXNcbiAgICBjb25zdCBob2xkV2luZG93ID0gdGFyZ2V0LmtpbmQgPT09ICdtZW1vcnknID8gMy4yIDogdGFyZ2V0LmtpbmQgPT09ICdjb3JlJyA/IDMuMiA6IDIuMztcbiAgICBmb3IgKGNvbnN0IG0gb2YgcHVsc2UubW9kYWxpdGllcykge1xuICAgICAgdGFyZ2V0LnJlY2VudE1vZGFsaXRpZXNbbV0gPSBNYXRoLm1heCh0YXJnZXQucmVjZW50TW9kYWxpdGllc1ttXSwgaG9sZFdpbmRvdyk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNTdGFiID0gcHVsc2Uuc3RhYmlsaXplZCB8fCB0YXJnZXQuaW5GZWVkYmFja0xvb3A7XG4gICAgaWYgKGlzU3RhYikge1xuICAgICAgdGFyZ2V0LnJlY2VudFN0YWJpbGl6ZWQgPSBNYXRoLm1heCh0YXJnZXQucmVjZW50U3RhYmlsaXplZCwgMy4yKTtcbiAgICB9XG5cbiAgICBjb25zdCBpbmNvbWluZ0NsYXJpdHkgPSB0YXJnZXQua2luZCA9PT0gJ2F0dGVudGlvbicgPyBNYXRoLm1pbigzLCBwdWxzZS5jbGFyaXR5ICsgMSkgOiBwdWxzZS5jbGFyaXR5O1xuICAgIGlmIChpbmNvbWluZ0NsYXJpdHkgPj0gdGFyZ2V0LnJlY2VudENsYXJpdHkpIHtcbiAgICAgIHRhcmdldC5yZWNlbnRDbGFyaXR5ID0gaW5jb21pbmdDbGFyaXR5O1xuICAgICAgdGFyZ2V0LmNsYXJpdHlUaW1lciA9IDIuODtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBzdWJ0bGUgYXJyaXZhbCBzcGFya2xlcyAoaW4gZ3JpZCBjb29yZGluYXRlcylcbiAgICBjb25zdCBzcGFya2xlQ29sb3IgPVxuICAgICAgdGFyZ2V0LmtpbmQgPT09ICdhdHRlbnRpb24nXG4gICAgICAgID8gTU9EVUxFX0NPTE9SUy5hdHRlbnRpb25cbiAgICAgICAgOiB0YXJnZXQua2luZCA9PT0gJ21lbW9yeSdcbiAgICAgICAgICA/IE1PRFVMRV9DT0xPUlMubWVtb3J5XG4gICAgICAgICAgOiBwdWxzZS5tb2RhbGl0aWVzLmxlbmd0aCA9PT0gMVxuICAgICAgICAgICAgPyBNT0RBTElUWV9DT0xPUlNbcHVsc2UubW9kYWxpdGllc1swXV1cbiAgICAgICAgICAgIDogJyNlOGRjZmYnO1xuICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXModGFyZ2V0LmNvbCwgdGFyZ2V0LnJvdywgc3BhcmtsZUNvbG9yLCB0YXJnZXQua2luZCA9PT0gJ2NvcmUnID8gNiA6IDMpO1xuXG4gICAgaWYgKHRhcmdldC5raW5kID09PSAnY29yZScpIHtcbiAgICAgIGlmICghdGhpcy5pc0F0dHJhY3RNb2RlKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUHVsc2VBcnJpdmVDb3JlPy4oaXNTdGFiLCBpbmNvbWluZ0NsYXJpdHkgPj0gMik7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRhcmdldC5raW5kID09PSAnc2Vuc29yeScpIHtcbiAgICAgIC8vIFRvcC1kb3duIHByZWRpY3RpdmUgZmVlZGJhY2sgc3RhYmlsaXplcyB0aGlzIHNlbnNvcnkgZW1pdHRlclxuICAgICAgaWYgKHB1bHNlLnN0YWJpbGl6ZWQgfHwgdGFyZ2V0LmluRmVlZGJhY2tMb29wKSB7XG4gICAgICAgIHRhcmdldC5yZWNlbnRTdGFiaWxpemVkID0gMy42O1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEZvcndhcmQgbWVyZ2VkIHNpZ25hbCBhbG9uZyBvdXRnb2luZyB3aXJlc1xuICAgIGNvbnN0IGNvbWJpbmVkTW9kYWxpdGllcyA9IEFMTF9NT0RBTElUSUVTLmZpbHRlcigobSkgPT4gdGFyZ2V0LnJlY2VudE1vZGFsaXRpZXNbbV0gPiAwKTtcbiAgICBpZiAoY29tYmluZWRNb2RhbGl0aWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgb3V0U3RhYmlsaXplZCA9IHRhcmdldC5pbkZlZWRiYWNrTG9vcCB8fCB0YXJnZXQucmVjZW50U3RhYmlsaXplZCA+IDA7XG4gICAgY29uc3Qgb3V0Q2xhcml0eSA9XG4gICAgICB0YXJnZXQua2luZCA9PT0gJ2F0dGVudGlvbidcbiAgICAgICAgPyBNYXRoLm1pbigzLCBNYXRoLm1heCgyLCB0YXJnZXQucmVjZW50Q2xhcml0eSkpXG4gICAgICAgIDogdGFyZ2V0LnJlY2VudENsYXJpdHk7XG5cbiAgICBjb25zdCBvdXRXaXJlcyA9IHRoaXMud2lyZXMuZmlsdGVyKCh3KSA9PiB3LmZyb21JZCA9PT0gdGFyZ2V0LmlkKTtcbiAgICBmb3IgKGNvbnN0IHcgb2Ygb3V0V2lyZXMpIHtcbiAgICAgIGlmICh3LmNvb2xkb3duID4gMCkgY29udGludWU7XG4gICAgICB3LmNvb2xkb3duID0gdy5pbkZlZWRiYWNrTG9vcCA/IDAuODIgOiAwLjQ4O1xuICAgICAgdGhpcy5zcGF3blB1bHNlKHcsIGNvbWJpbmVkTW9kYWxpdGllcywgb3V0U3RhYmlsaXplZCwgb3V0Q2xhcml0eSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blB1bHNlKFxuICAgIHdpcmU6IFdpcmVFbnRpdHksXG4gICAgbW9kYWxpdGllczogTW9kYWxpdHlbXSxcbiAgICBzdGFiaWxpemVkOiBib29sZWFuLFxuICAgIGNsYXJpdHk6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wdWxzZXMubGVuZ3RoID4gMTQwKSByZXR1cm47XG4gICAgd2lyZS5hY3Rpdml0eSA9IDE7XG4gICAgdGhpcy5wdWxzZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0UHVsc2VVaWQrKyxcbiAgICAgIHdpcmVJZDogd2lyZS5pZCxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgc3BlZWQ6IGNsYXJpdHkgPj0gMiA/IDEuMTggOiAwLjkyLFxuICAgICAgbW9kYWxpdGllczogWy4uLm1vZGFsaXRpZXNdLFxuICAgICAgc3RhYmlsaXplZCxcbiAgICAgIGNsYXJpdHksXG4gICAgfSk7XG4gIH1cblxuICBzcGF3blBhcnRpY2xlcyhjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTgwKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuOTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY29sLFxuICAgICAgICB5OiByb3csXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExvb21BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTLCBNT0RBTElUWV9DT0xPUlMsIE1PRFVMRV9DT0xPUlMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBMb29tUmVuZGVyZXIsIFJlbmRlckludGVyYWN0aW9uU3RhdGUgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IExvb21TaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIE1vZGFsaXR5LCBNb2R1bGVLaW5kLCBTYXZlRGF0YSwgVG9vbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIGxhc3RMZXZlbEluZGV4OiAwLFxuICBiZXN0Q29oZXJlbmNlOiAwLFxufTtcblxuaW50ZXJmYWNlIFRvb2xNZXRhIHtcbiAgaWQ6IFRvb2xJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgYWNjZW50OiBzdHJpbmc7XG4gIHN3YXRjaENsYXNzOiBzdHJpbmc7XG4gIHRvb2x0aXA6IHN0cmluZztcbiAgc2FuZGJveE9ubHk/OiBib29sZWFuO1xuICBpbnZlbnRvcnlLZXk/OiAnbWVtb3J5JyB8ICdhdHRlbnRpb24nIHwgJ3JlbGF5JztcbiAgcGxhY2VLaW5kPzogTW9kdWxlS2luZDtcbiAgcGxhY2VNb2RhbGl0eT86IE1vZGFsaXR5O1xufVxuXG5jb25zdCBUT09MX0NBVEFMT0c6IFRvb2xNZXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ3dpcmUnLFxuICAgIGxhYmVsOiAnV2lyZScsXG4gICAgYWNjZW50OiAnIzY2ZDlmZicsXG4gICAgc3dhdGNoQ2xhc3M6ICd3aXJlJyxcbiAgICB0b29sdGlwOiAnRHJhZyBiZXR3ZWVuIGFueSB0d28gbW9kdWxlcyAob3IgY2xpY2sgc291cmNlIHRoZW4gdGFyZ2V0KSB0byB3ZWF2ZSBhIGRpcmVjdGlvbmFsIHN5bmFwdGljIHBhdGguJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVtb3J5JyxcbiAgICBsYWJlbDogJ01lbW9yeScsXG4gICAgYWNjZW50OiBNT0RVTEVfQ09MT1JTLm1lbW9yeSxcbiAgICBzd2F0Y2hDbGFzczogJ2hleCcsXG4gICAgaW52ZW50b3J5S2V5OiAnbWVtb3J5JyxcbiAgICBwbGFjZUtpbmQ6ICdtZW1vcnknLFxuICAgIHRvb2x0aXA6ICdNZW1vcnktUHJlZGljdGlvbjogU3RvcmVzIHNpZ25hbCBlY2hvZXMuIFdpcmUgYSBmZWVkYmFjayBsb29wIGJhY2sgdG8gYW4gdXBzdHJlYW0gbm9kZSB0byBzdGFiaWxpemUgZXJyb3IuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXR0ZW50aW9uJyxcbiAgICBsYWJlbDogJ0F0dGVudGlvbicsXG4gICAgYWNjZW50OiBNT0RVTEVfQ09MT1JTLmF0dGVudGlvbixcbiAgICBzd2F0Y2hDbGFzczogJycsXG4gICAgaW52ZW50b3J5S2V5OiAnYXR0ZW50aW9uJyxcbiAgICBwbGFjZUtpbmQ6ICdhdHRlbnRpb24nLFxuICAgIHRvb2x0aXA6ICdBdHRlbnRpb24tU3BvdGxpZ2h0OiBCaW5kcyBhbmQgYW1wbGlmaWVzIGluY29taW5nIHN0cmVhbXMsIGJvb3N0aW5nIHNpZ25hbCBjbGFyaXR5IGZvciBoaWdoZXIgbGF5ZXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlbGF5JyxcbiAgICBsYWJlbDogJ1JlbGF5JyxcbiAgICBhY2NlbnQ6IE1PRFVMRV9DT0xPUlMucmVsYXksXG4gICAgc3dhdGNoQ2xhc3M6ICcnLFxuICAgIGludmVudG9yeUtleTogJ3JlbGF5JyxcbiAgICBwbGFjZUtpbmQ6ICdyZWxheScsXG4gICAgdG9vbHRpcDogJ1ByaXNtIFJlbGF5OiBSb3V0ZXMsIG1lcmdlcywgb3Igc3BsaXRzIHNpZ25hbHMgY2xlYW5seSBhcm91bmQgcHJpc20gYmFycmllcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Vuc29yeV9jb2xvcicsXG4gICAgbGFiZWw6ICdDb2xvcicsXG4gICAgYWNjZW50OiBNT0RBTElUWV9DT0xPUlMuY29sb3IsXG4gICAgc3dhdGNoQ2xhc3M6ICcnLFxuICAgIHNhbmRib3hPbmx5OiB0cnVlLFxuICAgIHBsYWNlS2luZDogJ3NlbnNvcnknLFxuICAgIHBsYWNlTW9kYWxpdHk6ICdjb2xvcicsXG4gICAgdG9vbHRpcDogJ1NlbnNvcnkgRW1pdHRlciAoQ29sb3IpOiBFbWl0cyByYXcgY29yYWwtcGluayBjb2xvciBwdWxzZXMgaW50byB0aGUgbmV0d29yay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZW5zb3J5X3NoYXBlJyxcbiAgICBsYWJlbDogJ1NoYXBlJyxcbiAgICBhY2NlbnQ6IE1PREFMSVRZX0NPTE9SUy5zaGFwZSxcbiAgICBzd2F0Y2hDbGFzczogJycsXG4gICAgc2FuZGJveE9ubHk6IHRydWUsXG4gICAgcGxhY2VLaW5kOiAnc2Vuc29yeScsXG4gICAgcGxhY2VNb2RhbGl0eTogJ3NoYXBlJyxcbiAgICB0b29sdGlwOiAnU2Vuc29yeSBFbWl0dGVyIChTaGFwZSk6IEVtaXRzIHJhdyBtaW50IGdlb21ldHJpYy1zaGFwZSBwdWxzZXMgaW50byB0aGUgbmV0d29yay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZW5zb3J5X21vdGlvbicsXG4gICAgbGFiZWw6ICdNb3Rpb24nLFxuICAgIGFjY2VudDogTU9EQUxJVFlfQ09MT1JTLm1vdGlvbixcbiAgICBzd2F0Y2hDbGFzczogJycsXG4gICAgc2FuZGJveE9ubHk6IHRydWUsXG4gICAgcGxhY2VLaW5kOiAnc2Vuc29yeScsXG4gICAgcGxhY2VNb2RhbGl0eTogJ21vdGlvbicsXG4gICAgdG9vbHRpcDogJ1NlbnNvcnkgRW1pdHRlciAoTW90aW9uKTogRW1pdHMgcmF3IHNreS1jeWFuIG1vdGlvbiBwdWxzZXMgaW50byB0aGUgbmV0d29yay4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3JlJyxcbiAgICBsYWJlbDogJ0NvcmUnLFxuICAgIGFjY2VudDogTU9EVUxFX0NPTE9SUy5jb3JlLFxuICAgIHN3YXRjaENsYXNzOiAnaGV4JyxcbiAgICBzYW5kYm94T25seTogdHJ1ZSxcbiAgICBwbGFjZUtpbmQ6ICdjb3JlJyxcbiAgICB0b29sdGlwOiAnQXdhcmVuZXNzIENvcmU6IEludGVncmF0ZXMgaW5jb21pbmcgc3RyZWFtcyBhbmQgbWVhc3VyZXMgZW1lcmdlbnQgY29oZXJlbmNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VyYXNlJyxcbiAgICBsYWJlbDogJ0VyYXNlJyxcbiAgICBhY2NlbnQ6ICcjZmY2YjhiJyxcbiAgICBzd2F0Y2hDbGFzczogJ2VyYXNlJyxcbiAgICB0b29sdGlwOiAnQ2xpY2sgb3IgdGFwIGFueSB3aXJlIG9yIHBsYWNlZCBtb2R1bGUgdG8gcmVtb3ZlIGl0IChyaWdodC1jbGljayBhbHNvIGVyYXNlcyBhbnl0aW1lKS4nLFxuICB9LFxuXTtcblxuY2xhc3MgU3luYXBzZUxvb21BcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IExvb21SZW5kZXJlcjtcbiAgcHJpdmF0ZSBzaW06IExvb21TaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBMb29tQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGh1ZFN5bmNUaW1lciA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB1aVN0YXRlOiBSZW5kZXJJbnRlcmFjdGlvblN0YXRlID0ge1xuICAgIGhvdmVyQ2VsbDogbnVsbCxcbiAgICBob3Zlck5vZGVJZDogbnVsbCxcbiAgICBob3ZlcldpcmVJZDogbnVsbCxcbiAgICBzZWxlY3RlZFRvb2w6ICd3aXJlJyxcbiAgICB3aXJlU3RhcnROb2RlSWQ6IG51bGwsXG4gICAgcG9pbnRlclg6IDAsXG4gICAgcG9pbnRlclk6IDAsXG4gICAgaXNEcmFnZ2luZ1dpcmU6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgcG9pbnRlckRvd25Ob2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1oaW50JykhO1xuICBwcml2YXRlIHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpITtcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIGh1ZExldmVsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRMZXZlbFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtc3ViJykhO1xuICBwcml2YXRlIGdvYWxDaGlwcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2FsLWNoaXBzJykhO1xuICBwcml2YXRlIGNvaGVyZW5jZVJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29oZXJlbmNlLXJlYWRvdXQnKSE7XG4gIHByaXZhdGUgdG9vbHRpcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sdGlwLWJhcicpITtcbiAgcHJpdmF0ZSBwYWxldHRlRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWxldHRlLWRvY2snKSE7XG4gIHByaXZhdGUgbGV2ZWxTZWxlY3RCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtc2VsZWN0LWJ0bicpITtcbiAgcHJpdmF0ZSBoaW50QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYnRuJykhO1xuICBwcml2YXRlIGNsZWFyQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWJ0bicpITtcbiAgcHJpdmF0ZSBtdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtYnRuJykhO1xuXG4gIHByaXZhdGUgY29tcGxldGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb21wbGV0ZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWJhZGdlJykhO1xuICBwcml2YXRlIGNvbXBsZXRlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29tcGxldGVJbnNpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWluc2lnaHQnKSE7XG4gIHByaXZhdGUgc3RheUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF5LWJ0bicpITtcbiAgcHJpdmF0ZSBuZXh0TGV2ZWxCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1sZXZlbC1idG4nKSE7XG5cbiAgcHJpdmF0ZSBsZXZlbHNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbHMtbW9kYWwnKSE7XG4gIHByaXZhdGUgbGV2ZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWdyaWQnKSE7XG4gIHByaXZhdGUgY2xvc2VMZXZlbHNCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvc2UtbGV2ZWxzLWJ0bicpITtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgTG9vbVJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IExvb21BdWRpbygpO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgTG9vbVNpbXVsYXRpb24oe1xuICAgICAgb25GZWVkYmFja0xvb3BGb3JtZWQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TG9vcFN0YWJpbGl6ZSgpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICAgIH0sXG4gICAgICBvblB1bHNlQXJyaXZlQ29yZTogKHN0YWJpbGl6ZWQsIGFtcGxpZmllZCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQdWxzZUFycml2ZShzdGFiaWxpemVkLCBhbXBsaWZpZWQpO1xuICAgICAgfSxcbiAgICAgIG9uTGV2ZWxDb21wbGV0ZTogKGxldmVsKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUxldmVsQ29tcGxldGUoKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTgsIDQwLCAyNF0pO1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLnB1c2gobGV2ZWwuaWQpO1xuICAgICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzeW5hcHNlX2xvb21fc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2hvd0NvbXBsZXRlTW9kYWwoKTtcbiAgICAgIH0sXG4gICAgICBvblRvcG9sb2d5Q2hhbmdlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLnJlYnVpbGRQYWxldHRlKCk7XG4gICAgICAgIHRoaXMuc3luY0dvYWxIdWQoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIE9GTCBmb250cyBiZWZvcmUgZmlyc3QgY2FudmFzIHRleHQgZHJhd1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGNvbnRpbnVlIGlmIGZvbnRzIEFQSSB1bmF2YWlsYWJsZVxuICAgIH1cblxuICAgIC8vIFRvdWNoLWF3YXJlIGNvbnRyb2wgaGludCBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgYmV0d2VlbiBtb2R1bGVzIHRvIHdpcmUgXHUyMDIyIFRhcCBhIHRvb2wsIHRoZW4gdGFwIHRoZSBncmlkJztcbiAgICB9XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzaW9uIGRlZmVuc2l2ZWx5XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ3N5bmFwc2VfbG9vbV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgICAuLi5yYXcsXG4gICAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRMZXZlbHMpID8gcmF3LmNvbXBsZXRlZExldmVscyA6IFtdLFxuICAgICAgICAgIGxhc3RMZXZlbEluZGV4OlxuICAgICAgICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy5sYXN0TGV2ZWxJbmRleCkgJiZcbiAgICAgICAgICAgIChyYXcubGFzdExldmVsSW5kZXggYXMgbnVtYmVyKSA+PSAwICYmXG4gICAgICAgICAgICAocmF3Lmxhc3RMZXZlbEluZGV4IGFzIG51bWJlcikgPCBMRVZFTFMubGVuZ3RoXG4gICAgICAgICAgICAgID8gKHJhdy5sYXN0TGV2ZWxJbmRleCBhcyBudW1iZXIpXG4gICAgICAgICAgICAgIDogMCxcbiAgICAgICAgICBiZXN0Q29oZXJlbmNlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RDb2hlcmVuY2UpID8gKHJhdy5iZXN0Q29oZXJlbmNlIGFzIG51bWJlcikgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBzeW5hcHNlX2xvb21fc2F2ZTogdGhpcy5zYXZlRGF0YSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG5cbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG5cbiAgICAvLyBTdGFydCBsaXZlIGF0dHJhY3QgbmV0d29yayBvbiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnNpbS5sb2FkQXR0cmFjdERlbW8oKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSh0aGlzLnNpbS5sZXZlbC5jb2xzLCB0aGlzLnNpbS5sZXZlbC5yb3dzKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuZXhwb3NlR2FtZUhhbmRsZSgpO1xuXG4gICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bik7XG5cbiAgICAvLyBUaXRsZSBDVEEgKGJ1dHRvbiArIHRhcHBpbmcgY2FyZCBiYWNrZHJvcCBzdGFydHMgc21vb3RobHkpXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFRvcCBIVUQgY29udHJvbHNcbiAgICB0aGlzLmxldmVsU2VsZWN0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuTGV2ZWxzTW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmhpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnNldFRvb2x0aXAoJ0hpbnQnLCB0aGlzLnNpbS5sZXZlbC5oaW50KTtcbiAgICB9KTtcbiAgICB0aGlzLmNsZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UmVtb3ZlKCk7XG4gICAgICB0aGlzLnNpbS5jbGVhclVzZXJFZGl0cygpO1xuICAgICAgdGhpcy51aVN0YXRlLndpcmVTdGFydE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnNldFRvb2x0aXAoJ0NsZWFyZWQnLCAnTmV0d29yayByZXNldC4gUmVhZHkgdG8gd2VhdmUgYSBmcmVzaCB0b3BvbG9neS4nKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2RhbHNcbiAgICB0aGlzLnN0YXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5uZXh0TGV2ZWxCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuc2ltLmxldmVsLmluZGV4ICsgMSkgJSBMRVZFTFMubGVuZ3RoO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dElkeCk7XG4gICAgfSk7XG4gICAgdGhpcy5jbG9zZUxldmVsc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMubGV2ZWxzTW9kYWwpIHtcbiAgICAgICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIENhbnZhcyBwb2ludGVyIGludGVyYWN0aW9ucyAodW5pZmllZCBtb3VzZSArIHRvdWNoKVxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ2NvbnRleHRtZW51JywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLm9uUG9pbnRlckRvd24pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gIH1cblxuICBwcml2YXRlIG9uUmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKHRoaXMuc2ltLmxldmVsLmNvbHMsIHRoaXMuc2ltLmxldmVsLnJvd3MpO1xuICB9O1xuXG4gIHByaXZhdGUgb25LZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICB0aGlzLnVpU3RhdGUud2lyZVN0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMudWlTdGF0ZS5pc0RyYWdnaW5nV2lyZSA9IGZhbHNlO1xuICAgICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHRoaXMuc2VsZWN0VG9vbCgnd2lyZScpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJykge1xuICAgICAgdGhpcy5zZWxlY3RUb29sKCdtZW1vcnknKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHtcbiAgICAgIHRoaXMuc2VsZWN0VG9vbCgnYXR0ZW50aW9uJyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSB7XG4gICAgICB0aGlzLnNlbGVjdFRvb2woJ3JlbGF5Jyk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZScgfHwgZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3gnKSB7XG4gICAgICB0aGlzLnNlbGVjdFRvb2woJ2VyYXNlJyk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9XG4gIH07XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5zYXZlRGF0YS5sYXN0TGV2ZWxJbmRleCk7XG4gIH1cblxuICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnNpbS5sb2FkTGV2ZWwoY2xhbXBlZCk7XG4gICAgdGhpcy5zYXZlRGF0YS5sYXN0TGV2ZWxJbmRleCA9IGNsYW1wZWQ7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3N5bmFwc2VfbG9vbV9zYXZlJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLnVpU3RhdGUud2lyZVN0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLnVpU3RhdGUuaXNEcmFnZ2luZ1dpcmUgPSBmYWxzZTtcbiAgICB0aGlzLnVpU3RhdGUuc2VsZWN0ZWRUb29sID0gJ3dpcmUnO1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUodGhpcy5zaW0ubGV2ZWwuY29scywgdGhpcy5zaW0ubGV2ZWwucm93cyk7XG4gICAgdGhpcy5odWRMZXZlbE5hbWUudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5sZXZlbC5uYW1lO1xuICAgIHRoaXMuaHVkTGV2ZWxTdWIudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5sZXZlbC5zdWJ0aXRsZTtcbiAgICB0aGlzLnJlYnVpbGRQYWxldHRlKCk7XG4gICAgdGhpcy5zeW5jR29hbEh1ZCgpO1xuICAgIHRoaXMuc2V0VG9vbHRpcCh0aGlzLnNpbS5sZXZlbC5zdWJ0aXRsZSwgdGhpcy5zaW0ubGV2ZWwuaGludCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMudWlTdGF0ZS5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgIHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMudWlTdGF0ZS5pc0RyYWdnaW5nV2lyZSA9IGZhbHNlO1xuICAgIHRoaXMucmVidWlsZFBhbGV0dGUoKTtcbiAgICBjb25zdCBtZXRhID0gVE9PTF9DQVRBTE9HLmZpbmQoKHQpID0+IHQuaWQgPT09IHRvb2wpO1xuICAgIGlmIChtZXRhKSB7XG4gICAgICB0aGlzLnNldFRvb2x0aXAobWV0YS5sYWJlbCwgbWV0YS50b29sdGlwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldFRvb2x0aXAodGl0bGU6IHN0cmluZywgYm9keTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b29sdGlwQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHN0cm9uZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3N0cm9uZycpO1xuICAgIHN0cm9uZy50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMudG9vbHRpcEJhci5hcHBlbmRDaGlsZChzdHJvbmcpO1xuICAgIHRoaXMudG9vbHRpcEJhci5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShib2R5KSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRQYWxldHRlKCk6IHZvaWQge1xuICAgIHRoaXMucGFsZXR0ZURvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgaXNTYW5kYm94ID0gQm9vbGVhbih0aGlzLnNpbS5sZXZlbC5pc1NhbmRib3gpO1xuXG4gICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xfQ0FUQUxPRykge1xuICAgICAgaWYgKHRvb2wuc2FuZGJveE9ubHkgJiYgIWlzU2FuZGJveCkgY29udGludWU7XG4gICAgICBpZiAodG9vbC5pbnZlbnRvcnlLZXkgJiYgIWlzU2FuZGJveCAmJiB0aGlzLnNpbS5sZXZlbC5pbnZlbnRvcnlbdG9vbC5pbnZlbnRvcnlLZXldIDw9IDApIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndG9vbC1idG4nO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWFjY2VudCcsIHRvb2wuYWNjZW50KTtcbiAgICAgIGlmICh0aGlzLnVpU3RhdGUuc2VsZWN0ZWRUb29sID09PSB0b29sLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG5cbiAgICAgIGNvbnN0IHN3YXRjaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHN3YXRjaC5jbGFzc05hbWUgPSBgdG9vbC1zd2F0Y2ggJHt0b29sLnN3YXRjaENsYXNzfWAudHJpbSgpO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHN3YXRjaCk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbGFiZWwudGV4dENvbnRlbnQgPSB0b29sLmxhYmVsO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKGxhYmVsKTtcblxuICAgICAgaWYgKHRvb2wuaW52ZW50b3J5S2V5KSB7XG4gICAgICAgIGNvbnN0IHJlbSA9IHRoaXMuc2ltLmdldFJlbWFpbmluZ0NvdW50KHRvb2wuaW52ZW50b3J5S2V5KTtcbiAgICAgICAgY29uc3QgY291bnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGNvdW50LmNsYXNzTmFtZSA9ICd0b29sLWNvdW50JztcbiAgICAgICAgY291bnQudGV4dENvbnRlbnQgPSBpc1NhbmRib3ggPyAnXHUyMjFFJyA6IFN0cmluZyhyZW0pO1xuICAgICAgICBidG4uYXBwZW5kQ2hpbGQoY291bnQpO1xuICAgICAgICBpZiAoIWlzU2FuZGJveCAmJiByZW0gPD0gMCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2RlcGxldGVkJyk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0VG9vbCh0b29sLmlkKSk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmVudGVyJywgKCkgPT4gdGhpcy5zZXRUb29sdGlwKHRvb2wubGFiZWwsIHRvb2wudG9vbHRpcCkpO1xuICAgICAgdGhpcy5wYWxldHRlRG9jay5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0dvYWxIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgY29yZSA9IHRoaXMuc2ltLmdldFByaW1hcnlDb3JlKCk7XG4gICAgY29uc3QgZ29hbCA9IHRoaXMuc2ltLmxldmVsLmdvYWw7XG4gICAgdGhpcy5nb2FsQ2hpcHMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBhZGRDaGlwID0gKGxhYmVsOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIG1ldDogYm9vbGVhbikgPT4ge1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGNoaXAuY2xhc3NOYW1lID0gYGdvYWwtY2hpcCR7bWV0ID8gJyBtZXQnIDogJyd9YDtcbiAgICAgIGNoaXAuc3R5bGUuY29sb3IgPSBtZXQgPyAnI2VhZmZmOCcgOiBjb2xvcjtcbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSAnZG90JztcbiAgICAgIGRvdC5zdHlsZS5iYWNrZ3JvdW5kID0gY29sb3I7XG4gICAgICBjaGlwLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgICBjaGlwLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKG1ldCA/IGAke2xhYmVsfSBcdTI3MTNgIDogbGFiZWwpKTtcbiAgICAgIHRoaXMuZ29hbENoaXBzLmFwcGVuZENoaWxkKGNoaXApO1xuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IG1vZCBvZiBnb2FsLm1vZGFsaXRpZXMpIHtcbiAgICAgIGNvbnN0IG1ldCA9IEJvb2xlYW4oY29yZT8uc2F0aXNmaWVkTW9kYWxpdGllcy5pbmNsdWRlcyhtb2QpKTtcbiAgICAgIGNvbnN0IHRleHQgPSBtb2QgPT09ICdjb2xvcicgPyAnQ29sb3InIDogbW9kID09PSAnc2hhcGUnID8gJ1NoYXBlJyA6ICdNb3Rpb24nO1xuICAgICAgYWRkQ2hpcCh0ZXh0LCBNT0RBTElUWV9DT0xPUlNbbW9kXSwgbWV0KTtcbiAgICB9XG4gICAgaWYgKGdvYWwucmVxdWlyZVN0YWJpbGl6ZWQpIHtcbiAgICAgIGFkZENoaXAoJ0xvb3AnLCBNT0RVTEVfQ09MT1JTLm1lbW9yeSwgQm9vbGVhbihjb3JlPy5zYXRpc2ZpZWRTdGFiaWxpemVkKSk7XG4gICAgfVxuICAgIGlmIChnb2FsLnJlcXVpcmVBbXBsaWZpZWQpIHtcbiAgICAgIGFkZENoaXAoJ0ZvY3VzJywgTU9EVUxFX0NPTE9SUy5hdHRlbnRpb24sIEJvb2xlYW4oY29yZT8uc2F0aXNmaWVkQW1wbGlmaWVkKSk7XG4gICAgfVxuXG4gICAgY29uc3QgY29oID0gdGhpcy5zaW0uZ2V0QWN0aXZlQ29oZXJlbmNlKCk7XG4gICAgdGhpcy5jb2hlcmVuY2VSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7Y29ofSUgQXdhcmVgO1xuICAgIGlmIChjb2ggPiB0aGlzLnNhdmVEYXRhLmJlc3RDb2hlcmVuY2UpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdENvaGVyZW5jZSA9IGNvaDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDb21wbGV0ZU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2ID0gdGhpcy5zaW0ubGV2ZWw7XG4gICAgdGhpcy5jb21wbGV0ZUJhZGdlLnRleHRDb250ZW50ID0gYCR7bHYubmFtZX0gXHUyMDE0IFN0YWJpbGl6ZWRgO1xuICAgIHRoaXMuY29tcGxldGVUaXRsZS50ZXh0Q29udGVudCA9IGx2LnBlcmNlcHRUaXRsZTtcbiAgICB0aGlzLmNvbXBsZXRlSW5zaWdodC50ZXh0Q29udGVudCA9IGx2LnBlcmNlcHRJbnNpZ2h0O1xuICAgIHRoaXMubmV4dExldmVsQnRuLnRleHRDb250ZW50ID0gbHYuaW5kZXggPT09IExFVkVMUy5sZW5ndGggLSAyID8gJ09QRU4gU0FOREJPWCcgOiAnTkVYVCBMQVlFUic7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBsdiBvZiBMRVZFTFMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbGV2ZWwtb3B0aW9uJHtsdi5pbmRleCA9PT0gdGhpcy5zaW0ubGV2ZWwuaW5kZXggPyAnIGN1cnJlbnQnIDogJyd9YDtcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2LmlkKTtcblxuICAgICAgY29uc3QgdG9wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0b3AuY2xhc3NOYW1lID0gJ2x2LXRvcCc7XG4gICAgICB0b3AuaW5uZXJIVE1MID0gYDxzcGFuPiR7bHYuaXNTYW5kYm94ID8gJ1NBTkRCT1gnIDogYExBWUVSICR7bHYuaW5kZXggKyAxfWB9PC9zcGFuPiR7XG4gICAgICAgIHNvbHZlZCA/ICc8c3BhbiBjbGFzcz1cInNvbHZlZC10YWdcIj5cdTI3MTMgU29sdmVkPC9zcGFuPicgOiAnJ1xuICAgICAgfWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG5hbWUuY2xhc3NOYW1lID0gJ2x2LW5hbWUnO1xuICAgICAgbmFtZS50ZXh0Q29udGVudCA9IGx2Lm5hbWUucmVwbGFjZSgvXkxheWVyIFxcZCs6XFxzKi8sICcnKTtcblxuICAgICAgY29uc3Qgc3ViID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzdWIuY2xhc3NOYW1lID0gJ2x2LXN1Yic7XG4gICAgICBzdWIudGV4dENvbnRlbnQgPSBsdi5zdWJ0aXRsZTtcblxuICAgICAgYnRuLmFwcGVuZCh0b3AsIG5hbWUsIHN1Yik7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwobHYuaW5kZXgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2FudmFzUG9zKGU6IFBvaW50ZXJFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7IHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCwgeTogZS5jbGllbnRZIC0gcmVjdC50b3AgfTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyRG93biA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q2FudmFzUG9zKGUpO1xuICAgIHRoaXMudWlTdGF0ZS5wb2ludGVyWCA9IHBvcy54O1xuICAgIHRoaXMudWlTdGF0ZS5wb2ludGVyWSA9IHBvcy55O1xuXG4gICAgY29uc3QgaGl0Tm9kZSA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdE5vZGUodGhpcy5zaW0sIHBvcy54LCBwb3MueSk7XG4gICAgY29uc3QgaGl0V2lyZSA9IGhpdE5vZGUgPyBudWxsIDogdGhpcy5yZW5kZXJlci5oaXRUZXN0V2lyZSh0aGlzLnNpbSwgcG9zLngsIHBvcy55KTtcblxuICAgIC8vIFJpZ2h0LWNsaWNrIG9yIEVyYXNlIHRvb2wgcmVtb3ZlcyB3aXJlIG9yIHBsYWNlZCBtb2R1bGVcbiAgICBpZiAoZS5idXR0b24gPT09IDIgfHwgdGhpcy51aVN0YXRlLnNlbGVjdGVkVG9vbCA9PT0gJ2VyYXNlJykge1xuICAgICAgaWYgKGhpdE5vZGUpIHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnJlbW92ZU5vZGUoaGl0Tm9kZS5pZCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSZW1vdmUoKTtcbiAgICAgICAgICB0aGlzLnVpU3RhdGUud2lyZVN0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChoaXRXaXJlKSB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5yZW1vdmVXaXJlKGhpdFdpcmUuaWQpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UmVtb3ZlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBjbGlja2luZy9kcmFnZ2luZyBvbiBhbiBleGlzdGluZyBub2RlLCBhbGxvdyBkaXJlY3Qgd2lyaW5nIHJlZ2FyZGxlc3Mgb2YgYWN0aXZlIHBsYWNlbWVudCB0b29sIVxuICAgIGlmIChoaXROb2RlKSB7XG4gICAgICAvLyBJZiB3ZSBhbHJlYWR5IGhhdmUgYSBjbGljay10by1jb25uZWN0IHNvdXJjZSBub2RlIHNlbGVjdGVkLCBjb25uZWN0IGl0IVxuICAgICAgaWYgKHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgJiYgdGhpcy51aVN0YXRlLndpcmVTdGFydE5vZGVJZCAhPT0gaGl0Tm9kZS5pZCkge1xuICAgICAgICBjb25zdCBjcmVhdGVkID0gdGhpcy5zaW0uY29ubmVjdE5vZGVzKHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQsIGhpdE5vZGUuaWQpO1xuICAgICAgICBpZiAoY3JlYXRlZCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVdpcmUoaGl0Tm9kZS5yb3cgLyBNYXRoLm1heCgxLCB0aGlzLnNpbS5sZXZlbC5yb3dzIC0gMSkpO1xuICAgICAgICAgIHRoaXMuc2ltLnNwYXduUGFydGljbGVzKGhpdE5vZGUuY29sLCBoaXROb2RlLnJvdywgJyM2NmQ5ZmYnLCA2KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVpU3RhdGUud2lyZVN0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy51aVN0YXRlLmlzRHJhZ2dpbmdXaXJlID0gZmFsc2U7XG4gICAgICAgIHRoaXMucG9pbnRlckRvd25Ob2RlSWQgPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMucG9pbnRlckRvd25Ob2RlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHBvcztcbiAgICAgIHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgdGhpcy51aVN0YXRlLmlzRHJhZ2dpbmdXaXJlID0gdHJ1ZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDbGlja2luZyBlbXB0eSBzcGFjZSBjYW5jZWxzIHBlbmRpbmcgY2xpY2stdG8tY29ubmVjdFxuICAgIHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMudWlTdGF0ZS5pc0RyYWdnaW5nV2lyZSA9IGZhbHNlO1xuXG4gICAgLy8gUGxhY2Ugc2VsZWN0ZWQgbW9kdWxlIG9udG8gZW1wdHkgZ3JpZCBjZWxsXG4gICAgY29uc3QgbWV0YSA9IFRPT0xfQ0FUQUxPRy5maW5kKCh0KSA9PiB0LmlkID09PSB0aGlzLnVpU3RhdGUuc2VsZWN0ZWRUb29sKTtcbiAgICBpZiAobWV0YT8ucGxhY2VLaW5kKSB7XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5yZW5kZXJlci5zY3JlZW5Ub0NlbGwocG9zLngsIHBvcy55LCB0aGlzLnNpbS5sZXZlbC5jb2xzLCB0aGlzLnNpbS5sZXZlbC5yb3dzKTtcbiAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuc2ltLnBsYWNlTm9kZShtZXRhLnBsYWNlS2luZCwgY2VsbC5jb2wsIGNlbGwucm93LCBtZXRhLnBsYWNlTW9kYWxpdHkpO1xuICAgICAgICBpZiAocGxhY2VkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGxhY2UoY2VsbC5yb3cgLyBNYXRoLm1heCgxLCB0aGlzLnNpbS5sZXZlbC5yb3dzIC0gMSkpO1xuICAgICAgICAgIHRoaXMuc2ltLnNwYXduUGFydGljbGVzKGNlbGwuY29sLCBjZWxsLnJvdywgbWV0YS5hY2NlbnQsIDgpO1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q2FudmFzUG9zKGUpO1xuICAgIHRoaXMudWlTdGF0ZS5wb2ludGVyWCA9IHBvcy54O1xuICAgIHRoaXMudWlTdGF0ZS5wb2ludGVyWSA9IHBvcy55O1xuXG4gICAgdGhpcy51aVN0YXRlLmhvdmVyQ2VsbCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9DZWxsKFxuICAgICAgcG9zLngsXG4gICAgICBwb3MueSxcbiAgICAgIHRoaXMuc2ltLmxldmVsLmNvbHMsXG4gICAgICB0aGlzLnNpbS5sZXZlbC5yb3dzXG4gICAgKTtcbiAgICBjb25zdCBoaXROb2RlID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0Tm9kZSh0aGlzLnNpbSwgcG9zLngsIHBvcy55KTtcbiAgICB0aGlzLnVpU3RhdGUuaG92ZXJOb2RlSWQgPSBoaXROb2RlPy5pZCA/PyBudWxsO1xuICAgIHRoaXMudWlTdGF0ZS5ob3ZlcldpcmVJZCA9IGhpdE5vZGUgPyBudWxsIDogKHRoaXMucmVuZGVyZXIuaGl0VGVzdFdpcmUodGhpcy5zaW0sIHBvcy54LCBwb3MueSk/LmlkID8/IG51bGwpO1xuXG4gICAgLy8gRHluYW1pYyBob3ZlciB0b29sdGlwIGZvciBtb2R1bGVzIG9uIHRoZSBncmlkXG4gICAgaWYgKGhpdE5vZGUgJiYgIXRoaXMudWlTdGF0ZS5pc0RyYWdnaW5nV2lyZSkge1xuICAgICAgaWYgKGhpdE5vZGUua2luZCA9PT0gJ3NlbnNvcnknKSB7XG4gICAgICAgIHRoaXMuc2V0VG9vbHRpcChcbiAgICAgICAgICBgU2Vuc29yeTogJHtoaXROb2RlLmxhYmVsID8/ICdJbnB1dCd9YCxcbiAgICAgICAgICBoaXROb2RlLmluRmVlZGJhY2tMb29wXG4gICAgICAgICAgICA/ICdSZWNlaXZpbmcgcHJlZGljdGl2ZSBmZWVkYmFjayBcdTIwMTQgZW1pdHRpbmcgU1RBQklMSVpFRCBzaWduYWxzISdcbiAgICAgICAgICAgIDogJ0VtaXRzIHJhdyBzZW5zb3J5IHB1bHNlcy4gTG9vcCBNZW1vcnkgYmFjayBoZXJlIHRvIGNhbmNlbCBwcmVkaWN0aW9uIGVycm9yLidcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAoaGl0Tm9kZS5raW5kID09PSAnbWVtb3J5Jykge1xuICAgICAgICB0aGlzLnNldFRvb2x0aXAoXG4gICAgICAgICAgJ01lbW9yeS1QcmVkaWN0aW9uJyxcbiAgICAgICAgICBoaXROb2RlLmluRmVlZGJhY2tMb29wXG4gICAgICAgICAgICA/ICdGZWVkYmFjayBsb29wIGFjdGl2ZSEgQ2FuY2VsaW5nIHByZWRpY3Rpb24gZXJyb3IgYW5kIHN0YWJpbGl6aW5nIHNpZ25hbHMuJ1xuICAgICAgICAgICAgOiAnV2lyZSBhIHJldHVybiBwYXRoIHRvIGFuIHVwc3RyZWFtIG5vZGUgdG8gZm9ybSBhIHN0YWJpbGl6aW5nIGZlZWRiYWNrIGxvb3AuJ1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChoaXROb2RlLmtpbmQgPT09ICdhdHRlbnRpb24nKSB7XG4gICAgICAgIHRoaXMuc2V0VG9vbHRpcChcbiAgICAgICAgICAnQXR0ZW50aW9uLVNwb3RsaWdodCcsXG4gICAgICAgICAgJ0JpbmRzIG11bHRpcGxlIGlucHV0cyBhbmQgYW1wbGlmaWVzIHNpZ25hbCBjbGFyaXR5IGZvciB0aGUgQXdhcmVuZXNzIENvcmUuJ1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChoaXROb2RlLmtpbmQgPT09ICdyZWxheScpIHtcbiAgICAgICAgdGhpcy5zZXRUb29sdGlwKCdQcmlzbSBSZWxheScsICdDbGVhbmx5IHJvdXRlcywgbWVyZ2VzLCBvciBzcGxpdHMgc3luYXB0aWMgc2lnbmFsIHBhdGhzLicpO1xuICAgICAgfSBlbHNlIGlmIChoaXROb2RlLmtpbmQgPT09ICdjb3JlJykge1xuICAgICAgICB0aGlzLnNldFRvb2x0aXAoXG4gICAgICAgICAgaGl0Tm9kZS5sYWJlbCA/PyAnQXdhcmVuZXNzIENvcmUnLFxuICAgICAgICAgIGBDb2hlcmVuY2U6ICR7TWF0aC5yb3VuZChoaXROb2RlLmNvaGVyZW5jZSl9JS4gRGVsaXZlciBhbGwgcmVxdWlyZWQgc2lnbmFscyB0byBzdGFiaWxpemUgYXdhcmVuZXNzLmBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcCA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy51aVN0YXRlLmlzRHJhZ2dpbmdXaXJlKSByZXR1cm47XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRDYW52YXNQb3MoZSk7XG4gICAgY29uc3QgdGFyZ2V0Tm9kZSA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdE5vZGUodGhpcy5zaW0sIHBvcy54LCBwb3MueSk7XG5cbiAgICBpZiAodGhpcy5wb2ludGVyRG93bk5vZGVJZCAmJiB0YXJnZXROb2RlICYmIHRhcmdldE5vZGUuaWQgIT09IHRoaXMucG9pbnRlckRvd25Ob2RlSWQpIHtcbiAgICAgIGNvbnN0IGNyZWF0ZWQgPSB0aGlzLnNpbS5jb25uZWN0Tm9kZXModGhpcy5wb2ludGVyRG93bk5vZGVJZCwgdGFyZ2V0Tm9kZS5pZCk7XG4gICAgICBpZiAoY3JlYXRlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXaXJlKHRhcmdldE5vZGUucm93IC8gTWF0aC5tYXgoMSwgdGhpcy5zaW0ubGV2ZWwucm93cyAtIDEpKTtcbiAgICAgICAgdGhpcy5zaW0uc3Bhd25QYXJ0aWNsZXModGFyZ2V0Tm9kZS5jb2wsIHRhcmdldE5vZGUucm93LCAnIzY2ZDlmZicsIDYpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgPSBudWxsO1xuICAgICAgdGhpcy51aVN0YXRlLmlzRHJhZ2dpbmdXaXJlID0gZmFsc2U7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duTm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIElmIHVzZXIgc2ltcGx5IGNsaWNrZWQgYSBub2RlIHdpdGhvdXQgZHJhZ2dpbmcgZmFyLCBrZWVwIGl0IHNlbGVjdGVkIGFzIGNsaWNrLXRvLWNvbm5lY3Qgc291cmNlIVxuICAgIGNvbnN0IGRpc3QgPSB0aGlzLnBvaW50ZXJEb3duUG9zXG4gICAgICA/IE1hdGguaHlwb3QocG9zLnggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIHBvcy55IC0gdGhpcy5wb2ludGVyRG93blBvcy55KVxuICAgICAgOiA5OTk7XG4gICAgaWYgKGRpc3QgPCAxMiAmJiB0aGlzLnBvaW50ZXJEb3duTm9kZUlkKSB7XG4gICAgICB0aGlzLnVpU3RhdGUuaXNEcmFnZ2luZ1dpcmUgPSBmYWxzZTtcbiAgICAgIC8vIGtlZXAgdWlTdGF0ZS53aXJlU3RhcnROb2RlSWQgYWN0aXZlIHNvIG5leHQgY2xpY2sgb24gYW5vdGhlciBub2RlIHdpcmVzIHRoZW1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aVN0YXRlLndpcmVTdGFydE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnVpU3RhdGUuaXNEcmFnZ2luZ1dpcmUgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5wb2ludGVyRG93bk5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5wb2ludGVyRG93blBvcyA9IG51bGw7XG4gIH07XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VGltZSA9IG5vdztcblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVGZWVkYmFja0h1bSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5zaW0ubG9vcENsdXN0ZXJzLmxlbmd0aCA6IDApO1xuXG4gICAgICB0aGlzLmh1ZFN5bmNUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaHVkU3luY1RpbWVyID49IDAuMTQpIHtcbiAgICAgICAgdGhpcy5odWRTeW5jVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnN5bmNHb2FsSHVkKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zaW0sIHRoaXMudWlTdGF0ZSk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZXhwb3NlR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhcHAgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgY29uc3QgY29yZSA9IGFwcC5zaW0uZ2V0UHJpbWFyeUNvcmUoKTtcbiAgICAgICAgY29uc3QgY2VudGVyID0gY29yZVxuICAgICAgICAgID8gYXBwLnJlbmRlcmVyLmNlbGxUb1NjcmVlbihjb3JlLmNvbCwgY29yZS5yb3cpXG4gICAgICAgICAgOiB7IHg6IGFwcC5yZW5kZXJlci5sYXlvdXQud2lkdGggLyAyLCB5OiBhcHAucmVuZGVyZXIubGF5b3V0LmhlaWdodCAvIDIgfTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IGFwcC5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zaW0uc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgICAgbGV2ZWxJbmRleDogYXBwLnNpbS5sZXZlbC5pbmRleCxcbiAgICAgICAgICBsZXZlbElkOiBhcHAuc2ltLmxldmVsLmlkLFxuICAgICAgICAgIGNvaGVyZW5jZTogYXBwLnNpbS5nZXRBY3RpdmVDb2hlcmVuY2UoKSxcbiAgICAgICAgICBhY3RpdmVMb29wczogYXBwLnNpbS5sb29wQ2x1c3RlcnMubGVuZ3RoLFxuICAgICAgICAgIG5vZGVDb3VudDogYXBwLnNpbS5ub2Rlcy5sZW5ndGgsXG4gICAgICAgICAgd2lyZUNvdW50OiBhcHAuc2ltLndpcmVzLmxlbmd0aCxcbiAgICAgICAgICBsZXZlbENvbXBsZXRlOiBhcHAuc2ltLmxldmVsQ29tcGxldGUsXG4gICAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBbLi4uYXBwLnNhdmVEYXRhLmNvbXBsZXRlZExldmVsc10sXG4gICAgICAgICAgc2VsZWN0ZWRUb29sOiBhcHAudWlTdGF0ZS5zZWxlY3RlZFRvb2wsXG4gICAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQoY2VudGVyLngpLCB5OiBNYXRoLnJvdW5kKGNlbnRlci55KSB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYXBwLnNpbS5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYXBwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgYXBwLnN5bmNHb2FsSHVkKCk7XG4gICAgICAgIH1cbiAgICAgICAgYXBwLnJlbmRlcmVyLnJlbmRlcihhcHAuc2ltLCBhcHAudWlTdGF0ZSk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIGFwcC5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBhcHAubGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIGFwcC5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcikge1xuICAgICAgICBpZiAoYXBwLnNjcmVlbiA9PT0gJ3RpdGxlJykgYXBwLnN0YXJ0R2FtZSgpO1xuICAgICAgICBhcHAubG9hZExldmVsKGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBwbGFjZU1vZHVsZUF0KGtpbmQ6IE1vZHVsZUtpbmQsIGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgbW9kYWxpdHk/OiBNb2RhbGl0eSkge1xuICAgICAgICByZXR1cm4gQm9vbGVhbihhcHAuc2ltLnBsYWNlTm9kZShraW5kLCBjb2wsIHJvdywgbW9kYWxpdHkpKTtcbiAgICAgIH0sXG4gICAgICBjb25uZWN0Tm9kZXMoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZykge1xuICAgICAgICByZXR1cm4gQm9vbGVhbihhcHAuc2ltLmNvbm5lY3ROb2Rlcyhmcm9tSWQsIHRvSWQpKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBTeW5hcHNlTG9vbUFwcCgpO1xudm9pZCBhcHAuaW5pdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNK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
