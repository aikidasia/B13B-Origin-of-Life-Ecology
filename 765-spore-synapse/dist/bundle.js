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
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    rainNode = null;
    noiseBuffer = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "spore_synapse_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_forest.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.9, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.9, fadeMs: 800 });
      }
      return muted;
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return null;
      return { ctx, out };
    }
    ensureNoiseBuffer(ctx) {
      if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
        return this.noiseBuffer;
      }
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    }
    playRotate(connected) {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = connected ? 420 : 280;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.065);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playMutationApply() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const notes = [330, 495, 660];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + 0.14);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    }
    playSporeLaunch() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.28);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.34);
    }
    playPulseStep() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const freq = 520 + Math.random() * 140;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.05);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playHostHijack() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const chord = [440, 554.37, 659.25, 880];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "triangle" : "sine";
        const t = now + i * 0.04;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playGuardAlert() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const t = now + i * 0.13;
        osc.frequency.setValueAtTime(240 - i * 40, t);
        osc.frequency.exponentialRampToValueAtTime(125, t + 0.11);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 900;
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.12);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.13);
      }
    }
    playStormWash() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.ensureNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.45);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
      src.stop(now + 0.5);
    }
    setRainAmbience(active) {
      if (!active) {
        if (this.rainNode) {
          try {
            const ctx2 = this.audio.context;
            if (ctx2) {
              this.rainNode.gain.gain.setTargetAtTime(1e-4, ctx2.currentTime, 0.12);
            }
            const nodeToStop = this.rainNode;
            setTimeout(() => {
              try {
                nodeToStop.source.stop();
              } catch {
              }
            }, 350);
          } catch {
          }
          this.rainNode = null;
        }
        return;
      }
      if (this.rainNode) return;
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const src = ctx.createBufferSource();
      src.buffer = this.ensureNoiseBuffer(ctx);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800;
      filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.35);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start();
      this.rainNode = { source: src, gain };
    }
    playLevelComplete() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const arpeggio = [392, 493.88, 587.33, 783.99, 987.77];
      arpeggio.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.085;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playUiClick() {
      const env = this.getCtx();
      if (!env) return;
      const { ctx, out } = env;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.04);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  };
  var sound = new SoundEngine();

  // src/levels.ts
  function pipe(x, y, shape, rotation, opts = {}) {
    return {
      x,
      y,
      kind: "pipe",
      shape,
      rotation: (rotation % 4 + 4) % 4,
      rotatable: opts.rotatable ?? true,
      foliage: opts.foliage ?? false,
      ...opts
    };
  }
  function guard(x, y) {
    return { x, y, kind: "guard", shape: "none", rotation: 0, rotatable: false };
  }
  function gap(x, y) {
    return { x, y, kind: "gap", shape: "none", rotation: 0, rotatable: false };
  }
  function node(x, y, kind, species, hostLabel, opts = {}) {
    return {
      x,
      y,
      kind,
      shape: "cross",
      rotation: 0,
      rotatable: false,
      species,
      hostLabel,
      requiredHost: kind === "host",
      fixedPorts: [0, 1, 2, 3],
      ...opts
    };
  }
  var LEVELS = [
    // =========================================================================
    // LEVEL 1: Canopy Climb (Ophiocordyceps) — 6x5
    // Introduces pipe rotation, live mycelial flow, intermediate Ant host -> Canopy Leaf
    // Solution path: (0,2) -> (1,2) -> (2,2) -> (3,2)[Ant] -> (4,2) -> (4,1) -> (5,1)[Canopy]
    // =========================================================================
    {
      id: 1,
      title: "Canopy Climb",
      subtitle: "Ophiocordyceps unilateralis",
      ecologyNote: "Zombie-ant fungi infiltrate carpenter ant motor nerves, compelling the host to climb and clamp onto an elevated canopy leaf for wind-borne spore dispersal.",
      objective: "Connect Spore Source -> Ant Host -> Canopy Leaf, then release spores.",
      tutorialHint: "Click or tap pipe tiles to rotate them. Press RELEASE SPORES when the violet circuit glows.",
      cols: 6,
      rows: 5,
      timeLimit: 12,
      baseSpeed: 2.3,
      storms: [],
      tools: { canopy_bridge: 0, stealth_toxin: 0, storm_mycelium: 0 },
      rapidSporulationAvailable: false,
      rewardMutation: {
        id: "canopy_bridge",
        name: "Canopy Bridge",
        description: "Weave dense foliage vines across forest gaps to bridge chasms and shield pathways."
      },
      tiles: [
        node(0, 2, "source", "spore_source", "Spore Source", { fixedPorts: [1] }),
        pipe(1, 2, "straight", 1),
        // Needs 0 (E-W)
        pipe(2, 2, "tee", 3),
        // Needs 0 or 2 (connects E-W)
        node(3, 2, "host", "ant", "Ant Host"),
        pipe(4, 2, "corner", 1),
        // Needs 2 (W-N)
        pipe(4, 1, "corner", 2),
        // Needs 0 (E-S)
        node(5, 1, "target", "canopy_leaf", "Canopy Leaf"),
        // Decorative / alternate forest floor pipes
        pipe(1, 1, "corner", 0, { foliage: true }),
        pipe(2, 1, "straight", 1, { foliage: true }),
        pipe(2, 3, "corner", 3),
        pipe(3, 3, "straight", 0),
        pipe(4, 3, "corner", 0),
        pipe(1, 3, "straight", 1),
        pipe(5, 2, "corner", 2)
      ]
    },
    // =========================================================================
    // LEVEL 2: Nest Quarantine (Colony Counter-Defense) — 6x5
    // Introduces Colony Guard ants + Dense Foliage stealth cover
    // Guard at (2,2) watches (1,2), (3,2), (2,1), (2,3).
    // (2,1) has Dense Foliage, so routing up & over via foliage evades the guard!
    // Solution: (0,2)->(0,1)->(1,1)[F]->(2,1)[F]->(3,1)[Ant]->(4,1)->(4,2)->(5,2)[Canopy]
    // =========================================================================
    {
      id: 2,
      title: "Nest Quarantine",
      subtitle: "Social Immunity Counter-Defense",
      ecologyNote: "Healthy colony ants detect chemical cues on infected nestmates and carry them far from the nest. Routing beneath dense foliage masks the fungus from patrolling guards.",
      objective: "Route through Dense Foliage cover to evade the Colony Guard.",
      tutorialHint: "Tiles glowing amber-red are watched by the Colony Guard. Route through green Foliage tiles for stealth!",
      cols: 6,
      rows: 5,
      timeLimit: 12,
      baseSpeed: 2.3,
      storms: [],
      tools: { canopy_bridge: 0, stealth_toxin: 0, storm_mycelium: 0 },
      rapidSporulationAvailable: false,
      rewardMutation: {
        id: "stealth_toxin",
        name: "Stealth Neurotoxin",
        description: "Coat an exposed pipe tile to mask infected hosts from adjacent Colony Guards."
      },
      tiles: [
        node(0, 2, "source", "spore_source", "Spore Source", { fixedPorts: [0, 1, 2] }),
        pipe(0, 1, "corner", 2),
        // Needs 0 (E-S)
        pipe(1, 1, "straight", 1, { foliage: true }),
        // Needs 0 (E-W)
        pipe(2, 1, "straight", 1, { foliage: true }),
        // Needs 0 (E-W), shielded from guard at (2,2)!
        node(3, 1, "host", "ant", "Ant Host"),
        pipe(4, 1, "corner", 3),
        // Needs 1 (S-W)
        pipe(4, 2, "corner", 1),
        // Needs 3 (N-E)
        node(5, 2, "target", "canopy_leaf", "Canopy Leaf"),
        // Guard and tempting exposed direct/lower lanes
        guard(2, 2),
        pipe(1, 2, "straight", 0),
        pipe(3, 2, "straight", 0),
        pipe(0, 3, "corner", 0),
        pipe(1, 3, "straight", 0),
        pipe(2, 3, "straight", 0),
        // Exposed to guard!
        pipe(3, 3, "corner", 1),
        pipe(4, 3, "corner", 2)
      ]
    },
    // =========================================================================
    // LEVEL 3: Monsoon Drift (Rainstorm & Canopy Bridging) — 7x5
    // Introduces Rainstorms (t=2.4..5.2s) and Forest Stream Gaps bridged with Canopy Bridge
    // Solution: (0,2)->(1,2)[F]->(2,2)[GAP->Bridge]->(3,2)[Ant]->(4,2)[F]->(5,2)[GAP->Bridge]->(6,2)[Canopy]
    // Player has 2 Canopy Bridge charges! Exposed top/bottom routes get washed out by rain.
    // =========================================================================
    {
      id: 3,
      title: "Monsoon Drift",
      subtitle: "Canopy Bridging & Storm Washout",
      ecologyNote: "Tropical cloudbursts strip exposed fungal spores from open bark. Bridging stream gaps with dense canopy foliage creates a sheltered aerial highway.",
      objective: "Bridge the stream gaps with Canopy Bridges so spores survive the rainstorm.",
      tutorialHint: "Select Canopy Bridge below, then click the dark Stream Gap tiles to build a storm-proof foliage bridge.",
      cols: 7,
      rows: 5,
      timeLimit: 10,
      baseSpeed: 2.1,
      storms: [{ start: 2, end: 5.5 }],
      tools: { canopy_bridge: 2, stealth_toxin: 0, storm_mycelium: 0 },
      rapidSporulationAvailable: false,
      rewardMutation: {
        id: "storm_mycelium",
        name: "Storm-Proof Mycelium",
        description: "Coat an exposed pipe with hydrophobic chitin so rainstorms cannot wash away spores."
      },
      tiles: [
        node(0, 2, "source", "spore_source", "Spore Source", { fixedPorts: [0, 1, 2] }),
        pipe(1, 2, "straight", 1, { foliage: true }),
        gap(2, 2),
        node(3, 2, "host", "ant", "Ant Host"),
        pipe(4, 2, "straight", 1, { foliage: true }),
        gap(5, 2),
        node(6, 2, "target", "canopy_leaf", "Canopy Leaf"),
        // Exposed upper & lower stream-bypass paths (vulnerable to rainstorm!)
        pipe(1, 1, "corner", 1),
        pipe(2, 1, "straight", 0),
        pipe(3, 1, "corner", 2),
        pipe(4, 1, "corner", 0),
        pipe(5, 1, "straight", 0),
        pipe(6, 1, "corner", 3),
        pipe(1, 3, "corner", 2),
        pipe(2, 3, "straight", 1),
        pipe(3, 3, "corner", 0),
        pipe(4, 3, "corner", 3),
        pipe(5, 3, "straight", 1),
        pipe(6, 3, "corner", 1)
      ]
    },
    // =========================================================================
    // LEVEL 4: Fatal Attraction (Toxoplasma Multi-Host & Backup Host Delay) — 7x5
    // Source(0,2) -> Rodent(3,2) -> Feline(6,2).
    // Colony Guard at (2,1) watches (2,2). Rainstorm hits at t=3.2..5.5s.
    // Path A (Fast + Stealth): Apply Stealth Neurotoxin on (2,2), go straight through
    //   (0,2)->(1,2)->(2,2)[Stealth]->(3,2)[Rodent]->(4,2)[F]->(5,2)[StormProof]->(6,2)[Feline] (6 steps ~2.6s, beats storm or shielded!)
    // Path B (Backup Host): Detour via (1,3)->(2,3)[Backup +2.5s]->(3,3)->(3,2), then needs Storm-Proof on (5,2).
    // =========================================================================
    {
      id: 4,
      title: "Fatal Attraction",
      subtitle: "Toxoplasma gondii Life Cycle",
      ecologyNote: "Toxoplasma reprograms rodent amygdalae to erase fear of feline scent, guiding the prey straight to its final feline reproductive host. Backup hosts add costly metabolic delays.",
      objective: "Route Source -> Rodent -> Feline Host using Stealth Neurotoxin or the Backup Host.",
      tutorialHint: "Apply Stealth Neurotoxin to sneak past the Guard, or detour via the amber Backup Host (+2.5s delay).",
      cols: 7,
      rows: 5,
      timeLimit: 11,
      baseSpeed: 2.2,
      storms: [{ start: 3, end: 5.8 }],
      tools: { canopy_bridge: 0, stealth_toxin: 1, storm_mycelium: 1 },
      rapidSporulationAvailable: false,
      rewardMutation: {
        id: "rapid_sporulation",
        name: "Rapid Sporulation",
        description: "Accelerates spore pulse velocity by +40% to outrun rainstorms and offset backup host delays."
      },
      tiles: [
        node(0, 2, "source", "spore_source", "Oocyst Source", { fixedPorts: [1] }),
        pipe(1, 2, "tee", 2),
        // Can go E to (2,2) or S to (1,3)
        pipe(2, 2, "straight", 1),
        // Watched by Guard at (2,1) -> apply Stealth!
        node(3, 2, "host", "rodent", "Rodent Host"),
        pipe(4, 2, "straight", 1, { foliage: true }),
        pipe(5, 2, "straight", 1),
        // Exposed to storm -> apply Storm-Proof!
        node(6, 2, "target", "feline", "Feline Apex"),
        guard(2, 1),
        pipe(1, 1, "corner", 0),
        pipe(3, 1, "corner", 1),
        // Lower Backup Host detour (+2.5s delay)
        pipe(1, 3, "corner", 1),
        // Needs 3 (N-E)
        node(2, 3, "backup_host", "larva_backup", "Backup Host", {
          requiredHost: false,
          delaySeconds: 2.5
        }),
        pipe(3, 3, "corner", 0),
        // Needs 2 (W-N)
        pipe(4, 3, "straight", 1),
        pipe(5, 3, "corner", 2)
      ]
    },
    // =========================================================================
    // LEVEL 5: Neural Hijack (Jewel Wasp Dual-Host) — 7x6
    // Dual Intermediate Hosts: Ant(2,1) AND Jewel Wasp(4,4) -> Canopy Leaf(6,2)
    // Guard at (2,2) watches (2,3) and (3,2). Gap at (4,3). Storm at t=2.8..5.5s.
    // Solution:
    //   (0,3)->(0,2)->(0,1)->(1,1)[F]->(2,1)[Ant]->(3,1)[F]->(3,2)[Stealth]->(3,3)[F]
    //   ->(3,4)[F]->(4,4)[Wasp]->(4,3)[GAP->Bridge]->(5,3)[F]->(5,2)[StormProof]->(6,2)[Target]
    // Toggle Rapid Sporulation (+40% speed) to easily finish within timeLimit!
    // =========================================================================
    {
      id: 5,
      title: "Neural Hijack",
      subtitle: "Ampulex compressa & Multi-Host Chain",
      ecologyNote: "Emerald jewel wasps deliver a precision neurotoxic sting directly into the host subesophageal ganglion, suppressing escape reflexes to steer the host like a living vehicle.",
      objective: "Hijack both Ant and Jewel Wasp hosts before reaching the Canopy Dispersal node.",
      tutorialHint: "Activate Rapid Sporulation to boost pulse speed, bridge the gap, and shield exposed tiles.",
      cols: 7,
      rows: 6,
      timeLimit: 10,
      baseSpeed: 2.1,
      storms: [{ start: 2.6, end: 5.6 }],
      tools: { canopy_bridge: 1, stealth_toxin: 1, storm_mycelium: 1 },
      rapidSporulationAvailable: true,
      rewardMutation: {
        id: "apex_symbiosis",
        name: "Apex Symbiosis",
        description: "Grants expanded mutation reserves for the final co-evolutionary arms race."
      },
      tiles: [
        node(0, 3, "source", "spore_source", "Spore Source", { fixedPorts: [0, 1] }),
        pipe(0, 2, "straight", 0),
        // Needs 1 (N-S)
        pipe(0, 1, "corner", 3),
        // Needs 0 (E-S)
        pipe(1, 1, "straight", 1, { foliage: true }),
        node(2, 1, "host", "ant", "Ant Host"),
        pipe(3, 1, "corner", 2, { foliage: true }),
        // Needs 1 (S-W)
        pipe(3, 2, "straight", 0),
        // Needs 1 (N-S), watched by guard(2,2) -> Stealth!
        pipe(3, 3, "straight", 0, { foliage: true }),
        // Needs 1 (N-S)
        pipe(3, 4, "corner", 1, { foliage: true }),
        // Needs 3 (N-E)
        node(4, 4, "host", "wasp", "Jewel Wasp"),
        gap(4, 3),
        // Bridge -> connects N-S and E-W!
        pipe(5, 3, "corner", 0, { foliage: true }),
        // Needs 2 (W-N)
        pipe(5, 2, "corner", 2),
        // Needs 0 (E-S), exposed to storm -> Storm-Proof!
        node(6, 2, "target", "canopy_leaf", "Canopy Leaf"),
        // Obstacles & alternate decoy branches
        guard(2, 2),
        pipe(1, 3, "straight", 0),
        pipe(2, 3, "straight", 0),
        // Watched by guard(2,2)
        pipe(1, 4, "corner", 3),
        pipe(2, 4, "straight", 1),
        pipe(5, 4, "corner", 1),
        pipe(4, 2, "corner", 0),
        pipe(4, 1, "straight", 1)
      ]
    },
    // =========================================================================
    // LEVEL 6: Co-Evolutionary Apex — 8x6
    // Triple Intermediate Host Finale: Ant(2,1) -> Jewel Wasp(4,3) -> Rodent(6,4) -> Feline Apex(7,1)
    // Guards at (2,2) and (6,2). Gaps at (3,3) and (6,3). Periodic storms!
    // Solution:
    //   (0,2)->(0,1)->(1,1)[F]->(2,1)[Ant]->(2,0)[F]->(3,0)[F]->(3,1)[F]->(3,2)[Stealth]
    //   ->(3,3)[GAP->Bridge]->(4,3)[Wasp]->(5,3)[F]->(5,4)[F]->(6,4)[Rodent]->(6,3)[GAP->Bridge]
    //   ->(7,3)[StormProof]->(7,2)[Stealth]->(7,1)[Feline Apex]
    // =========================================================================
    {
      id: 6,
      title: "Co-Evolutionary Apex",
      subtitle: "Full Trophic Cascade",
      ecologyNote: "Across millennia, parasites and hosts escalate in an endless neural arms race\u2014weaving fungi, insects, rodents, and apex predators into a single glowing web of behavioral control.",
      objective: "Link Ant -> Jewel Wasp -> Rodent -> Feline Apex through guards, gaps, and dual storms.",
      cols: 8,
      rows: 6,
      timeLimit: 11,
      baseSpeed: 2.2,
      storms: [
        { start: 2.5, end: 4.8 },
        { start: 6.2, end: 8.8 }
      ],
      tools: { canopy_bridge: 2, stealth_toxin: 2, storm_mycelium: 2 },
      rapidSporulationAvailable: true,
      tiles: [
        node(0, 2, "source", "spore_source", "Apex Spore", { fixedPorts: [0, 1] }),
        pipe(0, 1, "corner", 2),
        // Needs 0 (E-S)
        pipe(1, 1, "straight", 1, { foliage: true }),
        node(2, 1, "host", "ant", "Ant Host"),
        pipe(2, 0, "corner", 1, { foliage: true }),
        // Needs 0 (E-S)
        pipe(3, 0, "corner", 2, { foliage: true }),
        // Needs 1 (S-W)
        pipe(3, 1, "straight", 0, { foliage: true }),
        // Needs 1 (N-S)
        pipe(3, 2, "straight", 0),
        // Needs 1 (N-S), guarded by (2,2) -> Stealth #1
        gap(3, 3),
        // Bridge #1 -> connects N to (3,2) and E to (4,3)
        node(4, 3, "host", "wasp", "Jewel Wasp"),
        pipe(5, 3, "corner", 3, { foliage: true }),
        // Needs 1 (S-W)
        pipe(5, 4, "corner", 0, { foliage: true }),
        // Needs 3 (N-E)
        node(6, 4, "host", "rodent", "Rodent Host"),
        gap(6, 3),
        // Bridge #2 -> connects S to (6,4) and E to (7,3)
        pipe(7, 3, "corner", 0),
        // Needs 2 (W-N), exposed to storm -> Storm-Proof #1
        pipe(7, 2, "straight", 0),
        // Needs 1 (N-S), guarded by (6,2) -> Stealth #2 (+ Storm-Proof #2 if needed!)
        node(7, 1, "target", "feline", "Feline Apex"),
        // Colony Guards & alternative routes
        guard(2, 2),
        guard(6, 2),
        pipe(1, 2, "straight", 0),
        pipe(1, 3, "corner", 3),
        node(2, 3, "backup_host", "larva_backup", "Backup Host", {
          requiredHost: false,
          delaySeconds: 2.5
        }),
        pipe(4, 2, "corner", 1, { foliage: true }),
        pipe(5, 2, "straight", 1),
        pipe(4, 4, "corner", 0),
        pipe(6, 1, "straight", 0)
      ]
    }
  ];

  // src/simulation.ts
  var BASE_PORTS = {
    straight: [1, 3],
    corner: [1, 2],
    tee: [1, 2, 3],
    cross: [0, 1, 2, 3],
    none: []
  };
  var DIR_DELTA = {
    0: { dx: 0, dy: -1 },
    // North
    1: { dx: 1, dy: 0 },
    // East
    2: { dx: 0, dy: 1 },
    // South
    3: { dx: -1, dy: 0 }
    // West
  };
  function oppositeDir(dir) {
    return (dir + 2) % 4;
  }
  function getOpenPorts(tile) {
    if (tile.kind === "empty" || tile.kind === "guard") return [];
    if (tile.kind === "gap") {
      return tile.bridged ? [0, 1, 2, 3] : [];
    }
    if (tile.kind === "source" || tile.kind === "host" || tile.kind === "backup_host" || tile.kind === "target") {
      return tile.fixedPorts ? [...tile.fixedPorts] : [0, 1, 2, 3];
    }
    const base = BASE_PORTS[tile.shape];
    const rot = (tile.rotation % 4 + 4) % 4;
    return base.map((d) => (d + rot) % 4);
  }
  function tilesConnect(a, b, dirFromA) {
    const portsA = getOpenPorts(a);
    const portsB = getOpenPorts(b);
    return portsA.includes(dirFromA) && portsB.includes(oppositeDir(dirFromA));
  }
  var LevelSimulation = class {
    level;
    grid = [];
    inventory;
    phase = "planning";
    elapsed = 0;
    stormActive = false;
    rapidBoost = false;
    rotations = 0;
    packets = [];
    failReason = "";
    failTile = null;
    connectedCount = 0;
    reachesTarget = false;
    requiredHosts = 0;
    hijackedHosts = 0;
    nextPacketId = 1;
    callbacks;
    sourcePos = { x: 0, y: 0 };
    lastFailReason = "";
    lastFailTile = null;
    constructor(level, callbacks = {}) {
      this.level = level;
      this.callbacks = callbacks;
      this.inventory = { ...level.tools };
      this.buildGrid();
    }
    buildGrid() {
      this.grid = [];
      this.requiredHosts = 0;
      this.hijackedHosts = 0;
      this.packets = [];
      this.phase = "planning";
      this.elapsed = 0;
      this.stormActive = false;
      this.rotations = 0;
      this.failReason = "";
      this.failTile = null;
      this.lastFailReason = "";
      this.lastFailTile = null;
      for (let y = 0; y < this.level.rows; y++) {
        const row = [];
        for (let x = 0; x < this.level.cols; x++) {
          row.push({
            x,
            y,
            kind: "empty",
            shape: "none",
            rotation: 0,
            rotatable: false,
            foliage: false,
            bridged: false,
            stealth: false,
            stormProof: false,
            connected: false,
            visited: false,
            alertFlash: 0,
            washFlash: 0,
            hijackProgress: 0,
            visualRotation: 0
          });
        }
        this.grid.push(row);
      }
      for (const spec of this.level.tiles) {
        if (spec.y < 0 || spec.y >= this.level.rows || spec.x < 0 || spec.x >= this.level.cols) {
          continue;
        }
        const rot = ((spec.rotation ?? 0) % 4 + 4) % 4;
        const tile = {
          x: spec.x,
          y: spec.y,
          kind: spec.kind,
          shape: spec.shape ?? "none",
          rotation: rot,
          rotatable: spec.rotatable ?? spec.kind === "pipe",
          foliage: spec.foliage ?? false,
          bridged: false,
          stealth: false,
          stormProof: false,
          species: spec.species,
          hostLabel: spec.hostLabel,
          requiredHost: spec.requiredHost ?? spec.kind === "host",
          delaySeconds: spec.delaySeconds,
          fixedPorts: spec.fixedPorts,
          connected: false,
          visited: false,
          alertFlash: 0,
          washFlash: 0,
          hijackProgress: 0,
          visualRotation: rot * Math.PI / 2
        };
        this.grid[spec.y][spec.x] = tile;
        if (tile.kind === "source") {
          this.sourcePos = { x: tile.x, y: tile.y };
        }
        if (tile.kind === "host" && tile.requiredHost) {
          this.requiredHosts++;
        }
      }
      this.inventory = { ...this.level.tools };
      this.recomputeLiveFlow();
    }
    getTile(x, y) {
      if (y < 0 || y >= this.level.rows || x < 0 || x >= this.level.cols) return null;
      return this.grid[y][x];
    }
    isAdjacentToGuard(x, y) {
      const dirs = [0, 1, 2, 3];
      for (const d of dirs) {
        const { dx, dy } = DIR_DELTA[d];
        const n = this.getTile(x + dx, y + dy);
        if (n && n.kind === "guard") return true;
      }
      return false;
    }
    isTileExposedToGuard(tile) {
      if (tile.kind !== "pipe") return false;
      if (tile.foliage || tile.bridged || tile.stealth) return false;
      return this.isAdjacentToGuard(tile.x, tile.y);
    }
    isTileExposedToStorm(tile) {
      if (tile.kind !== "pipe") return false;
      if (tile.foliage || tile.bridged || tile.stormProof) return false;
      return true;
    }
    rotateTile(x, y, delta = 1) {
      if (this.phase === "simulating" || this.phase === "won") return false;
      if (this.phase === "failed") {
        this.clearRunState();
      }
      const tile = this.getTile(x, y);
      if (!tile || !tile.rotatable) return false;
      tile.rotation = ((tile.rotation + delta) % 4 + 4) % 4;
      this.rotations++;
      this.recomputeLiveFlow();
      return true;
    }
    applyTool(tool, x, y) {
      if (this.phase === "simulating" || this.phase === "won") return false;
      if (this.phase === "failed") {
        this.clearRunState();
      }
      const tile = this.getTile(x, y);
      if (!tile) return false;
      if (tool === "rotate") {
        return this.rotateTile(x, y, 1);
      }
      if (tool === "canopy_bridge") {
        if (tile.kind === "gap" && !tile.bridged && this.inventory.canopy_bridge > 0) {
          tile.bridged = true;
          this.inventory.canopy_bridge--;
          this.recomputeLiveFlow();
          return true;
        }
        if (tile.kind === "gap" && tile.bridged) {
          tile.bridged = false;
          this.inventory.canopy_bridge++;
          this.recomputeLiveFlow();
          return true;
        }
        return false;
      }
      if (tool === "stealth_toxin") {
        if (tile.kind === "pipe" && !tile.foliage && !tile.stealth && this.inventory.stealth_toxin > 0) {
          tile.stealth = true;
          this.inventory.stealth_toxin--;
          return true;
        }
        if (tile.kind === "pipe" && tile.stealth) {
          tile.stealth = false;
          this.inventory.stealth_toxin++;
          return true;
        }
        return false;
      }
      if (tool === "storm_mycelium") {
        if (tile.kind === "pipe" && !tile.foliage && !tile.stormProof && this.inventory.storm_mycelium > 0) {
          tile.stormProof = true;
          this.inventory.storm_mycelium--;
          return true;
        }
        if (tile.kind === "pipe" && tile.stormProof) {
          tile.stormProof = false;
          this.inventory.storm_mycelium++;
          return true;
        }
        return false;
      }
      return false;
    }
    clearRunState() {
      this.phase = "planning";
      this.elapsed = 0;
      if (this.stormActive) {
        this.stormActive = false;
        this.callbacks.onStormChange?.(false);
      }
      this.packets = [];
      this.hijackedHosts = 0;
      this.failReason = "";
      this.failTile = null;
      this.lastFailReason = "";
      this.lastFailTile = null;
      for (const row of this.grid) {
        for (const tile of row) {
          tile.visited = false;
          tile.alertFlash = 0;
          tile.washFlash = 0;
          tile.hijackProgress = 0;
        }
      }
      this.recomputeLiveFlow();
    }
    recomputeLiveFlow() {
      for (const row of this.grid) {
        for (const tile of row) {
          tile.connected = false;
        }
      }
      const start = this.getTile(this.sourcePos.x, this.sourcePos.y);
      if (!start) return;
      const queue = [start];
      start.connected = true;
      let count = 1;
      let reachesTarget = false;
      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.kind === "target") {
          reachesTarget = true;
        }
        const dirs = [0, 1, 2, 3];
        for (const dir of dirs) {
          const { dx, dy } = DIR_DELTA[dir];
          const next = this.getTile(cur.x + dx, cur.y + dy);
          if (!next || next.connected) continue;
          if (tilesConnect(cur, next, dir)) {
            next.connected = true;
            count++;
            queue.push(next);
          }
        }
      }
      this.connectedCount = count;
      this.reachesTarget = reachesTarget;
    }
    launchPulse() {
      if (this.phase === "simulating") return false;
      this.clearRunState();
      const start = this.getTile(this.sourcePos.x, this.sourcePos.y);
      if (!start) return false;
      start.visited = true;
      const neighbors = this.getConnectedNeighbors(start);
      if (neighbors.length === 0) {
        this.phase = "failed";
        this.failReason = "Spore Source is disconnected! Rotate adjacent pipes to link the circuit.";
        this.failTile = { x: start.x, y: start.y };
        this.callbacks.onFail?.(this.failReason);
        return false;
      }
      this.phase = "simulating";
      this.elapsed = 0;
      const startKey = `${start.x},${start.y}`;
      for (const next of neighbors) {
        this.packets.push({
          id: this.nextPacketId++,
          x: start.x,
          y: start.y,
          fromX: start.x,
          fromY: start.y,
          toX: next.x,
          toY: next.y,
          progress: 0,
          delayRemaining: 0,
          alive: true,
          reachedTarget: false,
          visitedHosts: /* @__PURE__ */ new Set(),
          visitedCells: /* @__PURE__ */ new Set([startKey]),
          trail: []
        });
      }
      return true;
    }
    getConnectedNeighbors(tile) {
      const out = [];
      const dirs = [0, 1, 2, 3];
      for (const dir of dirs) {
        const { dx, dy } = DIR_DELTA[dir];
        const next = this.getTile(tile.x + dx, tile.y + dy);
        if (next && tilesConnect(tile, next, dir)) {
          out.push(next);
        }
      }
      return out;
    }
    step(dt) {
      for (const row of this.grid) {
        for (const tile of row) {
          const targetAngle = tile.rotation * Math.PI / 2;
          let diff = targetAngle - tile.visualRotation;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          tile.visualRotation += diff * Math.min(1, dt * 16);
          if (tile.alertFlash > 0) tile.alertFlash = Math.max(0, tile.alertFlash - dt * 1.4);
          if (tile.washFlash > 0) tile.washFlash = Math.max(0, tile.washFlash - dt * 1.4);
          if (tile.visited && tile.hijackProgress < 1) {
            tile.hijackProgress = Math.min(1, tile.hijackProgress + dt * 2.5);
          }
        }
      }
      if (this.phase !== "simulating") {
        return this.getResult();
      }
      this.elapsed += dt;
      const nowStorm = this.level.storms.some(
        (w) => this.elapsed >= w.start && this.elapsed <= w.end
      );
      if (nowStorm !== this.stormActive) {
        this.stormActive = nowStorm;
        this.callbacks.onStormChange?.(nowStorm);
      }
      const speed = this.level.baseSpeed * (this.rapidBoost ? 1.4 : 1);
      const newlySpawned = [];
      for (const pkt of this.packets) {
        if (!pkt.alive) continue;
        pkt.trail.push({ x: pkt.x, y: pkt.y, alpha: 0.9 });
        if (pkt.trail.length > 14) pkt.trail.shift();
        for (const pt of pkt.trail) {
          pt.alpha = Math.max(0, pt.alpha - dt * 2.4);
        }
        const activeTileX = pkt.progress < 0.5 ? pkt.fromX : pkt.toX;
        const activeTileY = pkt.progress < 0.5 ? pkt.fromY : pkt.toY;
        const activeTile = this.getTile(activeTileX, activeTileY);
        if (activeTile) {
          if (this.isTileExposedToGuard(activeTile)) {
            pkt.alive = false;
            activeTile.alertFlash = 1;
            this.flashAdjacentGuards(activeTile.x, activeTile.y);
            this.lastFailReason = "Colony Guard detected infected host! Route through Foliage or apply Stealth Neurotoxin.";
            this.lastFailTile = { x: activeTile.x, y: activeTile.y };
            this.callbacks.onGuardAlert?.(activeTile);
            continue;
          }
          if (this.stormActive && this.isTileExposedToStorm(activeTile)) {
            pkt.alive = false;
            activeTile.washFlash = 1;
            this.lastFailReason = "Rainstorm washed away exposed spores! Use Foliage, Canopy Bridges, or Storm-Proof Mycelium.";
            this.lastFailTile = { x: activeTile.x, y: activeTile.y };
            this.callbacks.onStormWash?.(activeTile);
            continue;
          }
        }
        if (pkt.delayRemaining > 0) {
          pkt.delayRemaining = Math.max(0, pkt.delayRemaining - dt);
          continue;
        }
        pkt.progress += speed * dt;
        if (pkt.progress >= 1) {
          pkt.x = pkt.toX;
          pkt.y = pkt.toY;
          pkt.progress = 0;
          const arrived = this.getTile(pkt.toX, pkt.toY);
          if (!arrived) {
            pkt.alive = false;
            continue;
          }
          arrived.visited = true;
          const arrivedKey = `${arrived.x},${arrived.y}`;
          pkt.visitedCells.add(arrivedKey);
          if (this.isTileExposedToGuard(arrived)) {
            pkt.alive = false;
            arrived.alertFlash = 1;
            this.flashAdjacentGuards(arrived.x, arrived.y);
            this.lastFailReason = "Colony Guard detected infected host! Route through Foliage or apply Stealth Neurotoxin.";
            this.lastFailTile = { x: arrived.x, y: arrived.y };
            this.callbacks.onGuardAlert?.(arrived);
            continue;
          }
          if (this.stormActive && this.isTileExposedToStorm(arrived)) {
            pkt.alive = false;
            arrived.washFlash = 1;
            this.lastFailReason = "Rainstorm washed away exposed spores! Use Foliage, Canopy Bridges, or Storm-Proof Mycelium.";
            this.lastFailTile = { x: arrived.x, y: arrived.y };
            this.callbacks.onStormWash?.(arrived);
            continue;
          }
          if (arrived.kind === "host" && arrived.requiredHost) {
            if (!pkt.visitedHosts.has(arrivedKey)) {
              pkt.visitedHosts.add(arrivedKey);
              this.hijackedHosts = Math.max(this.hijackedHosts, pkt.visitedHosts.size);
              this.callbacks.onHostHijack?.(arrived);
            }
          } else if (arrived.kind === "backup_host") {
            pkt.delayRemaining = arrived.delaySeconds ?? 2.5;
            this.callbacks.onHostHijack?.(arrived);
          } else if (arrived.kind === "target") {
            if (pkt.visitedHosts.size >= this.requiredHosts) {
              pkt.reachedTarget = true;
              pkt.alive = false;
              this.phase = "won";
              if (this.stormActive) {
                this.stormActive = false;
                this.callbacks.onStormChange?.(false);
              }
              this.callbacks.onWin?.(this.elapsed);
              return this.getResult();
            } else {
              pkt.alive = false;
              this.lastFailReason = `Reached ${arrived.hostLabel ?? "Final Host"} before hijacking all required intermediate hosts (${pkt.visitedHosts.size}/${this.requiredHosts})!`;
              this.lastFailTile = { x: arrived.x, y: arrived.y };
              continue;
            }
          } else {
            this.callbacks.onPulseStep?.();
          }
          const nextTiles = this.getConnectedNeighbors(arrived).filter(
            (n) => !pkt.visitedCells.has(`${n.x},${n.y}`)
          );
          if (nextTiles.length === 0) {
            pkt.alive = false;
            if (!this.lastFailReason) {
              this.lastFailReason = "Spore pathway dead-ended! Complete the route to the Final Host.";
              this.lastFailTile = { x: arrived.x, y: arrived.y };
            }
          } else {
            const first = nextTiles[0];
            pkt.fromX = arrived.x;
            pkt.fromY = arrived.y;
            pkt.toX = first.x;
            pkt.toY = first.y;
            for (let i = 1; i < nextTiles.length; i++) {
              const branch = nextTiles[i];
              newlySpawned.push({
                id: this.nextPacketId++,
                x: arrived.x,
                y: arrived.y,
                fromX: arrived.x,
                fromY: arrived.y,
                toX: branch.x,
                toY: branch.y,
                progress: 0,
                delayRemaining: pkt.delayRemaining,
                alive: true,
                reachedTarget: false,
                visitedHosts: new Set(pkt.visitedHosts),
                visitedCells: new Set(pkt.visitedCells),
                trail: []
              });
            }
          }
        } else {
          pkt.x = pkt.fromX + (pkt.toX - pkt.fromX) * pkt.progress;
          pkt.y = pkt.fromY + (pkt.toY - pkt.fromY) * pkt.progress;
        }
      }
      if (newlySpawned.length > 0) {
        this.packets.push(...newlySpawned);
      }
      if (this.elapsed >= this.level.timeLimit) {
        this.phase = "failed";
        this.failReason = "Spore vitality expired before completing the life cycle!";
        this.failTile = null;
        if (this.stormActive) {
          this.stormActive = false;
          this.callbacks.onStormChange?.(false);
        }
        this.callbacks.onFail?.(this.failReason);
        return this.getResult();
      }
      const anyAlive = this.packets.some((p) => p.alive);
      if (!anyAlive) {
        this.phase = "failed";
        this.failReason = this.lastFailReason || "Spore pulse dissipated before reaching the Final Host.";
        this.failTile = this.lastFailTile;
        if (this.stormActive) {
          this.stormActive = false;
          this.callbacks.onStormChange?.(false);
        }
        this.callbacks.onFail?.(this.failReason);
      }
      return this.getResult();
    }
    flashAdjacentGuards(x, y) {
      const dirs = [0, 1, 2, 3];
      for (const d of dirs) {
        const { dx, dy } = DIR_DELTA[d];
        const n = this.getTile(x + dx, y + dy);
        if (n && n.kind === "guard") {
          n.alertFlash = 1;
        }
      }
    }
    getNextStormIn() {
      if (this.level.storms.length === 0) return null;
      if (this.stormActive) return 0;
      for (const w of this.level.storms) {
        if (w.start > this.elapsed) {
          return Math.max(0, w.start - this.elapsed);
        }
      }
      return null;
    }
    getResult() {
      return {
        phase: this.phase,
        elapsed: this.elapsed,
        stormActive: this.stormActive,
        nextStormIn: this.getNextStormIn(),
        hijackedHosts: this.hijackedHosts,
        requiredHosts: this.requiredHosts,
        failReason: this.failReason,
        failTile: this.failTile
      };
    }
  };

  // src/renderer.ts
  var ForestBoardRenderer = class {
    bgImage = null;
    bgLoaded = false;
    ambientSpores = [];
    rainDrops = [];
    time = 0;
    metrics = {
      originX: 0,
      originY: 0,
      tileSize: 64,
      boardW: 384,
      boardH: 320
    };
    constructor() {
      const img = new Image();
      img.onload = () => {
        this.bgLoaded = true;
      };
      img.src = "assets/bg_forest_floor.png";
      this.bgImage = img;
      for (let i = 0; i < 42; i++) {
        this.ambientSpores.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.012,
          vy: -4e-3 - Math.random() * 0.01,
          r: 1.2 + Math.random() * 2.4,
          hue: Math.random() < 0.62 ? "violet" : "emerald",
          phase: Math.random() * Math.PI * 2
        });
      }
      for (let i = 0; i < 110; i++) {
        this.rainDrops.push({
          x: Math.random(),
          y: Math.random(),
          len: 16 + Math.random() * 22,
          speed: 1.4 + Math.random() * 0.9,
          alpha: 0.25 + Math.random() * 0.45
        });
      }
    }
    computeMetrics(viewW, viewH, cols, rows, topInset, bottomInset) {
      const padX = Math.max(18, viewW * 0.04);
      const availW = Math.max(160, viewW - padX * 2);
      const availH = Math.max(160, viewH - topInset - bottomInset);
      const tileSize = Math.floor(Math.min(availW / cols, availH / rows, 108));
      const boardW = tileSize * cols;
      const boardH = tileSize * rows;
      const originX = Math.floor((viewW - boardW) / 2);
      const originY = Math.floor(topInset + (availH - boardH) / 2);
      this.metrics = { originX, originY, tileSize, boardW, boardH };
      return this.metrics;
    }
    screenToGrid(clientX, clientY, cols, rows) {
      const { originX, originY, tileSize } = this.metrics;
      const gx = Math.floor((clientX - originX) / tileSize);
      const gy = Math.floor((clientY - originY) / tileSize);
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return null;
      return { x: gx, y: gy };
    }
    render(ctx, viewW, viewH, sim, dt, hoverCell, cursorCell, selectedTool) {
      this.time += dt;
      this.drawBackground(ctx, viewW, viewH, sim.stormActive);
      this.drawAmbientSpores(ctx, viewW, viewH, dt);
      const { originX, originY, tileSize, boardW, boardH } = this.metrics;
      ctx.save();
      const pad = 12;
      this.roundRect(ctx, originX - pad, originY - pad, boardW + pad * 2, boardH + pad * 2, 16);
      ctx.fillStyle = "rgba(4, 15, 11, 0.80)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = sim.stormActive ? "rgba(56, 189, 248, 0.55)" : "rgba(34, 211, 138, 0.34)";
      ctx.stroke();
      this.drawCornerBrackets(ctx, originX - pad, originY - pad, boardW + pad * 2, boardH + pad * 2, sim.stormActive);
      ctx.restore();
      for (let y = 0; y < sim.level.rows; y++) {
        for (let x = 0; x < sim.level.cols; x++) {
          const tile = sim.grid[y][x];
          const px = originX + x * tileSize;
          const py = originY + y * tileSize;
          const isHovered = hoverCell && hoverCell.x === x && hoverCell.y === y || cursorCell && cursorCell.x === x && cursorCell.y === y;
          this.drawTile(ctx, tile, px, py, tileSize, sim, Boolean(isHovered), selectedTool);
        }
      }
      for (let y = 0; y < sim.level.rows; y++) {
        for (let x = 0; x < sim.level.cols; x++) {
          const tile = sim.grid[y][x];
          if (tile.kind === "guard") {
            this.drawGuardRadar(ctx, originX + x * tileSize, originY + y * tileSize, tileSize, tile);
          }
        }
      }
      this.drawSporePackets(ctx, sim);
      if (sim.stormActive) {
        this.drawRainstorm(ctx, viewW, viewH, dt);
      }
    }
    drawBackground(ctx, w, h, stormActive) {
      ctx.fillStyle = "#05120d";
      ctx.fillRect(0, 0, w, h);
      if (this.bgLoaded && this.bgImage) {
        const iw = this.bgImage.naturalWidth || 1;
        const ih = this.bgImage.naturalHeight || 1;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.drawImage(this.bgImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
        ctx.restore();
      }
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.15, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      if (stormActive) {
        grad.addColorStop(0, "rgba(6, 26, 34, 0.35)");
        grad.addColorStop(1, "rgba(2, 10, 18, 0.85)");
      } else {
        grad.addColorStop(0, "rgba(6, 24, 18, 0.28)");
        grad.addColorStop(1, "rgba(3, 10, 8, 0.82)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    drawAmbientSpores(ctx, w, h, dt) {
      ctx.save();
      for (const s of this.ambientSpores) {
        s.x = (s.x + s.vx * dt + 1) % 1;
        s.y = (s.y + s.vy * dt + 1) % 1;
        const pulse = 0.35 + 0.45 * Math.sin(this.time * 1.8 + s.phase);
        ctx.fillStyle = s.hue === "violet" ? `rgba(217, 70, 239, ${pulse * 0.55})` : `rgba(46, 229, 157, ${pulse * 0.45})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawCornerBrackets(ctx, x, y, w, h, storm) {
      const len = 18;
      ctx.strokeStyle = storm ? "#38bdf8" : "#e879f9";
      ctx.lineWidth = 2.5;
      const corners = [
        [x, y, 1, 1],
        [x + w, y, -1, 1],
        [x, y + h, 1, -1],
        [x + w, y + h, -1, -1]
      ];
      for (const [cx, cy, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * len);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * len, cy);
        ctx.stroke();
      }
    }
    drawTile(ctx, tile, px, py, size, sim, isHovered, selectedTool) {
      const inset = 3;
      const tx = px + inset;
      const ty = py + inset;
      const ts = size - inset * 2;
      const cx = px + size / 2;
      const cy = py + size / 2;
      ctx.save();
      this.roundRect(ctx, tx, ty, ts, ts, 9);
      if (tile.kind === "empty") {
        ctx.fillStyle = "rgba(8, 24, 18, 0.32)";
        ctx.fill();
        ctx.strokeStyle = "rgba(26, 74, 56, 0.20)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (tile.kind === "gap") {
        this.drawGapTile(ctx, tile, tx, ty, ts, cx, cy, isHovered, selectedTool);
        ctx.restore();
        return;
      }
      if (tile.foliage) {
        ctx.fillStyle = "rgba(10, 48, 33, 0.85)";
      } else if (tile.kind === "guard") {
        ctx.fillStyle = "rgba(42, 16, 16, 0.82)";
      } else if (tile.kind === "source" || tile.kind === "target") {
        ctx.fillStyle = "rgba(24, 12, 38, 0.88)";
      } else if (tile.kind === "host" || tile.kind === "backup_host") {
        ctx.fillStyle = "rgba(15, 32, 28, 0.88)";
      } else {
        ctx.fillStyle = "rgba(10, 29, 22, 0.78)";
      }
      ctx.fill();
      const guardExposed = sim.isTileExposedToGuard(tile);
      if (guardExposed) {
        const pulse = 0.45 + 0.35 * Math.sin(this.time * 4.5);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.14 * pulse})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.55 + 0.35 * pulse})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (tile.foliage) {
        ctx.strokeStyle = "rgba(46, 229, 157, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else {
        ctx.strokeStyle = tile.connected ? "rgba(217, 70, 239, 0.45)" : "rgba(34, 120, 88, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      if (tile.foliage) {
        this.drawFoliageMotif(ctx, tx, ty, ts);
      }
      if (isHovered) {
        const canUse = this.canInteractWithTile(tile, selectedTool);
        ctx.strokeStyle = canUse ? "#f0abfc" : "rgba(255,255,255,0.28)";
        ctx.lineWidth = canUse ? 2.4 : 1.5;
        this.roundRect(ctx, tx + 1, ty + 1, ts - 2, ts - 2, 8);
        ctx.stroke();
      }
      if (tile.kind === "pipe" || tile.kind === "source" || tile.kind === "host" || tile.kind === "backup_host" || tile.kind === "target") {
        this.drawConduit(ctx, tile, cx, cy, size);
      }
      if (tile.stealth) {
        this.drawStealthOverlay(ctx, cx, cy, ts);
      }
      if (tile.stormProof) {
        this.drawStormShieldOverlay(ctx, cx, cy, ts);
      }
      if (tile.kind === "guard") {
        this.drawColonyGuardIcon(ctx, cx, cy, ts, tile.alertFlash);
      } else if (tile.species) {
        this.drawSpeciesIcon(ctx, tile.species, cx, cy, ts, tile);
      }
      if (tile.alertFlash > 0) {
        this.roundRect(ctx, tx, ty, ts, ts, 9);
        ctx.fillStyle = `rgba(239, 68, 68, ${tile.alertFlash * 0.55})`;
        ctx.fill();
      }
      if (tile.washFlash > 0) {
        this.roundRect(ctx, tx, ty, ts, ts, 9);
        ctx.fillStyle = `rgba(56, 189, 248, ${tile.washFlash * 0.55})`;
        ctx.fill();
      }
      if (tile.foliage && tile.kind === "pipe") {
        this.drawTinyBadge(ctx, tx + ts - 12, ty + 11, "F", "#10b981", "#022c22");
      }
      if (tile.kind === "backup_host" && tile.delaySeconds) {
        this.drawPillTag(ctx, cx, ty + ts - 9, `+${tile.delaySeconds.toFixed(1)}s`, "#f59e0b", "#1c1002");
      } else if (tile.hostLabel && (tile.kind === "source" || tile.kind === "host" || tile.kind === "target")) {
        const shortLabel = tile.hostLabel.replace(" Host", "").replace("Source", "Src");
        const bg = tile.visited ? "#a855f7" : "rgba(4, 18, 13, 0.88)";
        const fg = tile.visited ? "#ffffff" : "#a7f3d0";
        this.drawPillTag(ctx, cx, ty + ts - 9, shortLabel, bg, fg);
      }
      ctx.restore();
    }
    canInteractWithTile(tile, tool) {
      if (tool === "rotate") return tile.rotatable;
      if (tool === "canopy_bridge") return tile.kind === "gap";
      if (tool === "stealth_toxin" || tool === "storm_mycelium") {
        return tile.kind === "pipe" && !tile.foliage;
      }
      return false;
    }
    drawGapTile(ctx, tile, tx, ty, ts, cx, cy, isHovered, selectedTool) {
      ctx.fillStyle = "rgba(4, 18, 28, 0.92)";
      ctx.fill();
      ctx.strokeStyle = isHovered && selectedTool === "canopy_bridge" ? "#34d399" : "rgba(56, 189, 248, 0.32)";
      ctx.lineWidth = isHovered && selectedTool === "canopy_bridge" ? 2.4 : 1.2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = 1.2;
      const offset = this.time * 12 % 14;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(tx + 10, cy + i * 12 + (offset - 7) * 0.2);
        ctx.quadraticCurveTo(cx, cy + i * 12 - 4, tx + ts - 10, cy + i * 12 + (offset - 7) * 0.2);
        ctx.stroke();
      }
      if (tile.bridged) {
        this.roundRect(ctx, tx + 4, ty + 4, ts - 8, ts - 8, 7);
        ctx.fillStyle = "rgba(12, 62, 42, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2;
        ctx.stroke();
        this.drawFoliageMotif(ctx, tx + 3, ty + 3, ts - 6);
        this.drawConduit(ctx, tile, cx, cy, ts + 6);
        this.drawTinyBadge(ctx, tx + ts - 12, ty + 11, "B", "#34d399", "#022c22");
      } else {
        ctx.fillStyle = "rgba(125, 211, 252, 0.65)";
        ctx.font = `700 ${Math.max(9, Math.floor(ts * 0.16))}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GAP", cx, cy);
      }
    }
    drawFoliageMotif(ctx, tx, ty, ts) {
      ctx.save();
      ctx.fillStyle = "rgba(22, 193, 114, 0.24)";
      const r = ts * 0.22;
      const corners = [
        [tx + 8, ty + 8, 0.5],
        [tx + ts - 8, ty + 8, 2.3],
        [tx + 8, ty + ts - 8, -0.5],
        [tx + ts - 8, ty + ts - 8, -2.3]
      ];
      for (const [lx, ly, ang] of corners) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(r * 0.45, 0, r, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawConduit(ctx, tile, cx, cy, size) {
      const half = size / 2;
      const active = tile.connected;
      const outerW = Math.max(8, size * 0.22);
      const innerW = Math.max(3.5, size * 0.085);
      ctx.save();
      ctx.translate(cx, cy);
      const drawPorts = (ports) => {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = active ? "rgba(168, 85, 247, 0.48)" : "rgba(20, 66, 52, 0.85)";
        ctx.lineWidth = outerW;
        if (active) {
          ctx.shadowColor = "#d946ef";
          ctx.shadowBlur = 12;
        }
        this.strokePortGeometry(ctx, ports, half);
        ctx.shadowBlur = active ? 6 : 0;
        ctx.strokeStyle = active ? "#f0abfc" : "#2d7a60";
        ctx.lineWidth = innerW;
        this.strokePortGeometry(ctx, ports, half);
        if (active) {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
          ctx.lineWidth = Math.max(1.8, innerW * 0.45);
          ctx.setLineDash([4, 10]);
          ctx.lineDashOffset = -this.time * 28;
          this.strokePortGeometry(ctx, ports, half);
          ctx.setLineDash([]);
        }
      };
      if (tile.kind === "pipe") {
        ctx.rotate(tile.visualRotation);
        const baseMap = {
          straight: [1, 3],
          corner: [1, 2],
          tee: [1, 2, 3],
          cross: [0, 1, 2, 3]
        };
        const basePorts = baseMap[tile.shape] ?? [];
        drawPorts(basePorts);
      } else {
        drawPorts(getOpenPorts(tile));
      }
      ctx.restore();
    }
    strokePortGeometry(ctx, ports, half) {
      if (ports.length === 0) return;
      if (ports.length === 2 && (ports[0] + 2) % 4 !== ports[1]) {
        const p0 = DIR_DELTA[ports[0]];
        const p1 = DIR_DELTA[ports[1]];
        ctx.beginPath();
        ctx.moveTo(p0.dx * half, p0.dy * half);
        ctx.quadraticCurveTo(0, 0, p1.dx * half, p1.dy * half);
        ctx.stroke();
        return;
      }
      ctx.beginPath();
      for (const d of ports) {
        const { dx, dy } = DIR_DELTA[d];
        ctx.moveTo(0, 0);
        ctx.lineTo(dx * half, dy * half);
      }
      ctx.stroke();
    }
    drawStealthOverlay(ctx, cx, cy, ts) {
      ctx.save();
      const r = ts * 0.36;
      ctx.strokeStyle = "#c084fc";
      ctx.fillStyle = "rgba(168, 85, 247, 0.16)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6;
        const hx = cx + Math.cos(a) * r;
        const hy = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      this.drawTinyBadge(ctx, cx - ts * 0.34, cy - ts * 0.34, "S", "#c084fc", "#1e0633");
      ctx.restore();
    }
    drawStormShieldOverlay(ctx, cx, cy, ts) {
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      this.drawTinyBadge(ctx, cx + ts * 0.34, cy + ts * 0.34, "R", "#38bdf8", "#041d2e");
      ctx.restore();
    }
    drawColonyGuardIcon(ctx, cx, cy, ts, alertFlash) {
      ctx.save();
      ctx.translate(cx, cy);
      const s = ts * 0.28;
      const color = alertFlash > 0.1 ? "#ff6b6b" : "#f59e0b";
      ctx.strokeStyle = `rgba(245, 158, 11, ${0.4 + 0.3 * Math.sin(this.time * 5)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, ts * 0.39, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      for (const side of [-1, 1]) {
        for (const offset of [-0.45, 0, 0.45]) {
          ctx.beginPath();
          ctx.moveTo(0, offset * s);
          ctx.lineTo(side * s * 0.9, (offset - 0.18) * s);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.ellipse(0, s * 0.58, s * 0.38, s * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.26, s * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -s * 0.55, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, -s * 0.8);
      ctx.quadraticCurveTo(-s * 0.32, -s * 1.15, -s * 0.05, -s * 1.15);
      ctx.moveTo(s * 0.16, -s * 0.8);
      ctx.quadraticCurveTo(s * 0.32, -s * 1.15, s * 0.05, -s * 1.15);
      ctx.stroke();
      this.drawPillTag(ctx, 0, ts * 0.38, "GUARD", "#991b1b", "#fef3c7");
      ctx.restore();
    }
    drawGuardRadar(ctx, px, py, size, tile) {
      const cx = px + size / 2;
      const cy = py + size / 2;
      ctx.save();
      ctx.translate(cx, cy);
      const angle = this.time * 1.6 + tile.x * 1.3;
      ctx.fillStyle = "rgba(245, 158, 11, 0.10)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, size * 1.05, angle, angle + 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawSpeciesIcon(ctx, species, cx, cy, ts, tile) {
      ctx.save();
      ctx.translate(cx, cy - ts * 0.05);
      const s = ts * 0.28;
      const hijacked = tile.visited;
      ctx.beginPath();
      ctx.arc(0, 0, ts * 0.33, 0, Math.PI * 2);
      ctx.fillStyle = hijacked ? "rgba(192, 38, 211, 0.36)" : "rgba(6, 28, 22, 0.90)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = species === "larva_backup" ? "#fbbf24" : hijacked ? "#f0abfc" : species === "spore_source" || species === "canopy_leaf" || species === "feline" ? "#e879f9" : "#34d399";
      if (hijacked || species === "spore_source" || species === "target") {
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 10;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (species === "spore_source") {
        const pulse = 1 + 0.12 * Math.sin(this.time * 4);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "#e879f9";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f5d0fe";
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const a = Math.PI * 2 * i / 6 + this.time * 0.5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5);
          ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
          ctx.stroke();
        }
      } else if (species === "ant") {
        ctx.fillStyle = hijacked ? "#f0abfc" : "#34d399";
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.5;
        for (const side of [-1, 1]) {
          for (const off of [-0.35, 0.05, 0.45]) {
            ctx.beginPath();
            ctx.moveTo(0, off * s);
            ctx.lineTo(side * s * 0.78, (off - 0.12) * s);
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.ellipse(0, s * 0.45, s * 0.3, s * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.05, s * 0.2, s * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -s * 0.48, s * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (species === "rodent") {
        ctx.fillStyle = hijacked ? "#f0abfc" : "#6ee7b7";
        ctx.beginPath();
        ctx.ellipse(0, s * 0.15, s * 0.45, s * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-s * 0.36, -s * 0.42, s * 0.22, 0, Math.PI * 2);
        ctx.arc(s * 0.36, -s * 0.42, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.72);
        ctx.quadraticCurveTo(s * 0.45, s * 1, s * 0.18, s * 1.12);
        ctx.stroke();
      } else if (species === "wasp") {
        ctx.fillStyle = hijacked ? "rgba(240, 171, 252, 0.45)" : "rgba(110, 231, 183, 0.35)";
        ctx.beginPath();
        ctx.ellipse(-s * 0.48, -s * 0.08, s * 0.52, s * 0.22, -0.45, 0, Math.PI * 2);
        ctx.ellipse(s * 0.48, -s * 0.08, s * 0.52, s * 0.22, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hijacked ? "#e879f9" : "#10b981";
        ctx.beginPath();
        ctx.ellipse(0, s * 0.45, s * 0.22, s * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -s * 0.25, s * 0.26, 0, Math.PI * 2);
        ctx.fill();
      } else if (species === "larva_backup") {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.44, s * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 1.5;
        for (const yOff of [-0.28, 0, 0.28]) {
          ctx.beginPath();
          ctx.moveTo(-s * 0.34, yOff * s);
          ctx.lineTo(s * 0.34, yOff * s);
          ctx.stroke();
        }
      } else if (species === "canopy_leaf") {
        ctx.fillStyle = hijacked ? "#f0abfc" : "#2ee59d";
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.85);
        ctx.quadraticCurveTo(s * 0.85, -s * 0.1, 0, s * 0.82);
        ctx.quadraticCurveTo(-s * 0.85, -s * 0.1, 0, -s * 0.85);
        ctx.fill();
        ctx.strokeStyle = "#064e3b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.65);
        ctx.lineTo(0, s * 0.72);
        ctx.stroke();
      } else if (species === "feline") {
        ctx.fillStyle = hijacked ? "#f0abfc" : "#c084fc";
        ctx.beginPath();
        ctx.arc(0, s * 0.12, s * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 0.5, -s * 0.15);
        ctx.lineTo(-s * 0.58, -s * 0.82);
        ctx.lineTo(-s * 0.12, -s * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.5, -s * 0.15);
        ctx.lineTo(s * 0.58, -s * 0.82);
        ctx.lineTo(s * 0.12, -s * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.ellipse(-s * 0.22, s * 0.05, s * 0.11, s * 0.07, 0.2, 0, Math.PI * 2);
        ctx.ellipse(s * 0.22, s * 0.05, s * 0.11, s * 0.07, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawSporePackets(ctx, sim) {
      const { originX, originY, tileSize } = this.metrics;
      ctx.save();
      for (const pkt of sim.packets) {
        for (const pt of pkt.trail) {
          if (pt.alpha <= 0.02) continue;
          const sx2 = originX + (pt.x + 0.5) * tileSize;
          const sy2 = originY + (pt.y + 0.5) * tileSize;
          ctx.fillStyle = `rgba(232, 121, 249, ${pt.alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(sx2, sy2, tileSize * 0.09 * pt.alpha, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!pkt.alive) continue;
        const sx = originX + (pkt.x + 0.5) * tileSize;
        const sy = originY + (pkt.y + 0.5) * tileSize;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, tileSize * 0.28);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, "#f0abfc");
        grad.addColorStop(0.7, "rgba(192, 38, 211, 0.65)");
        grad.addColorStop(1, "rgba(192, 38, 211, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, tileSize * 0.28, 0, Math.PI * 2);
        ctx.fill();
        if (pkt.delayRemaining > 0) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(sx, sy, tileSize * 0.24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pkt.delayRemaining / 2.5));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawRainstorm(ctx, w, h, dt) {
      ctx.save();
      ctx.fillStyle = "rgba(14, 116, 144, 0.14)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
      ctx.lineWidth = 1.4;
      for (const r of this.rainDrops) {
        r.x -= r.speed * dt * 0.24;
        r.y += r.speed * dt * 1.1;
        if (r.y > 1.05) {
          r.y = -0.05;
          r.x = Math.random() * 1.2;
        }
        if (r.x < -0.05) {
          r.x = 1.05;
        }
        const rx = r.x * w;
        const ry = r.y * h;
        ctx.globalAlpha = r.alpha;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - r.len * 0.28, ry + r.len);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTinyBadge(ctx, x, y, text, bg, fg) {
      ctx.save();
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }
    drawPillTag(ctx, cx, cy, text, bg, fg) {
      ctx.save();
      const fontSize = this.metrics.tileSize < 56 ? 8 : 10;
      ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
      const w = Math.min(this.metrics.tileSize - 6, Math.max(26, ctx.measureText(text).width + 8));
      const h = fontSize + 4;
      this.roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 4);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, cy + 0.5, w - 4);
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestUnlockedLevel: 0,
    completedLevels: [],
    unlockedMutations: [],
    bestScores: {},
    totalScore: 0
  };
  var SporeSynapseApp = class {
    canvas;
    ctx;
    renderer = new ForestBoardRenderer();
    sim;
    saveData = structuredClone(DEFAULT_SAVE);
    screen = "title";
    levelIndex = 0;
    selectedTool = "rotate";
    hoverCell = null;
    cursorCell = null;
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    lastGamepadPoll = 0;
    lastGpButtons = [];
    // DOM elements
    elHud = document.getElementById("hud");
    elTitleOverlay = document.getElementById("title-overlay");
    elWinOverlay = document.getElementById("win-overlay");
    elLevelTitle = document.getElementById("hud-level-title");
    elStormPill = document.getElementById("hud-storm-pill");
    elStormVal = document.getElementById("hud-storm-val");
    elTimerVal = document.getElementById("hud-timer-val");
    elHostsVal = document.getElementById("hud-hosts-val");
    elScoreVal = document.getElementById("hud-score-val");
    elObjective = document.getElementById("hud-objective");
    btnPrev = document.getElementById("btn-prev-level");
    btnNext = document.getElementById("btn-next-level");
    btnMute = document.getElementById("btn-mute");
    btnStart = document.getElementById("btn-start");
    btnReset = document.getElementById("btn-reset");
    btnRelease = document.getElementById("btn-release");
    btnReplayWin = document.getElementById("btn-replay-level");
    btnNextWin = document.getElementById("btn-next-from-win");
    btnToolRotate = document.getElementById("tool-rotate");
    btnToolBridge = document.getElementById("tool-bridge");
    btnToolStealth = document.getElementById("tool-stealth");
    btnToolStorm = document.getElementById("tool-storm");
    btnToolRapid = document.getElementById("tool-rapid");
    badgeBridge = document.getElementById("badge-bridge");
    badgeStealth = document.getElementById("badge-stealth");
    badgeStorm = document.getElementById("badge-storm");
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      const context = this.canvas.getContext("2d");
      if (!context) throw new Error("2D canvas context unavailable");
      this.ctx = context;
      this.sim = this.createSimulation(0);
      this.bindEvents();
      this.registerWindowHandle();
      this.handleResize();
    }
    async boot() {
      await Promise.allSettled([
        document.fonts?.ready ?? Promise.resolve(),
        sound.init(),
        this.hydrateSave()
      ]);
      this.updateMuteButton();
      this.syncHud();
      registerAutoSave(() => ({ save_v1: this.saveData }), { intervalMs: 12e3 });
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      try {
        const raw = await loadState("save_v1", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            highestUnlockedLevel: Number.isFinite(raw.highestUnlockedLevel) ? Math.max(0, Math.min(LEVELS.length - 1, raw.highestUnlockedLevel)) : 0,
            completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
            unlockedMutations: Array.isArray(raw.unlockedMutations) ? raw.unlockedMutations : [],
            bestScores: raw.bestScores && typeof raw.bestScores === "object" ? raw.bestScores : {},
            totalScore: Number.isFinite(raw.totalScore) ? raw.totalScore : 0
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
    }
    persistSave() {
      void saveState("save_v1", this.saveData);
    }
    createSimulation(index) {
      const level = LEVELS[index];
      return new LevelSimulation(level, {
        onHostHijack: () => {
          sound.playHostHijack();
          navigator.vibrate?.(18);
        },
        onGuardAlert: () => {
          sound.playGuardAlert();
          navigator.vibrate?.([25, 35, 25]);
        },
        onStormWash: () => {
          sound.playStormWash();
          navigator.vibrate?.(30);
        },
        onStormChange: (active) => {
          sound.setRainAmbience(active);
        },
        onPulseStep: () => {
          sound.playPulseStep();
        },
        onWin: (elapsed) => {
          sound.playLevelComplete();
          this.handleLevelWin(elapsed);
        },
        onFail: () => {
          this.syncHud();
        }
      });
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      sound.setRainAmbience(false);
      this.sim = this.createSimulation(this.levelIndex);
      this.selectedTool = "rotate";
      this.cursorCell = null;
      this.elWinOverlay.classList.add("hidden");
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
      this.handleResize();
      this.syncHud();
    }
    handleLevelWin(elapsed) {
      const level = this.sim.level;
      const speedBonus = Math.round(Math.max(0, level.timeLimit - elapsed) * 80);
      const efficiencyBonus = Math.max(100, 600 - this.sim.rotations * 25);
      const levelScore = 500 + speedBonus + efficiencyBonus;
      const prevBest = this.saveData.bestScores[level.id] ?? 0;
      if (levelScore > prevBest) {
        this.saveData.bestScores[level.id] = levelScore;
      }
      if (!this.saveData.completedLevels.includes(level.id)) {
        this.saveData.completedLevels.push(level.id);
      }
      if (this.levelIndex + 1 > this.saveData.highestUnlockedLevel && this.levelIndex + 1 < LEVELS.length) {
        this.saveData.highestUnlockedLevel = this.levelIndex + 1;
      }
      if (level.rewardMutation && !this.saveData.unlockedMutations.includes(level.rewardMutation.id)) {
        this.saveData.unlockedMutations.push(level.rewardMutation.id);
      }
      this.saveData.totalScore = Object.values(this.saveData.bestScores).reduce((a, b) => a + b, 0);
      this.persistSave();
      const isFinal = this.levelIndex === LEVELS.length - 1;
      document.getElementById("win-eyebrow").textContent = isFinal ? "Co-Evolutionary Arms Race Mastered" : `Specimen ${level.id} Complete`;
      document.getElementById("win-title").textContent = `${level.title} Cleared`;
      document.getElementById("win-time").textContent = `${elapsed.toFixed(1)}s`;
      document.getElementById("win-moves").textContent = `${this.sim.rotations}`;
      document.getElementById("win-score").textContent = `+${levelScore}`;
      document.getElementById("win-ecology").textContent = level.ecologyNote;
      const mutBox = document.getElementById("win-mutation-box");
      if (level.rewardMutation) {
        mutBox.classList.remove("hidden");
        document.getElementById("win-mut-name").textContent = level.rewardMutation.name;
        document.getElementById("win-mut-desc").textContent = level.rewardMutation.description;
      } else {
        mutBox.classList.add("hidden");
      }
      this.btnNextWin.textContent = isFinal ? "Play Again from Level 1" : "Next Specimen \u2192";
      this.elWinOverlay.classList.remove("hidden");
      this.syncHud();
    }
    startGame() {
      sound.unlockAndStartBgm();
      sound.playUiClick();
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elHud.classList.remove("hidden");
      this.handleResize();
      this.syncHud();
    }
    selectTool(tool) {
      this.selectedTool = tool;
      sound.playUiClick();
      this.syncHud();
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.btnStart.addEventListener("click", () => this.startGame());
      this.elTitleOverlay.addEventListener("click", (e) => {
        if (e.target === this.elTitleOverlay) this.startGame();
      });
      this.btnPrev.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playUiClick();
        if (this.levelIndex > 0) this.loadLevel(this.levelIndex - 1);
      });
      this.btnNext.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playUiClick();
        if (this.levelIndex < LEVELS.length - 1) this.loadLevel(this.levelIndex + 1);
      });
      this.btnMute.addEventListener("click", () => {
        sound.toggleMute();
        this.updateMuteButton();
      });
      this.btnReset.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        sound.playUiClick();
        this.sim.buildGrid();
        this.selectedTool = "rotate";
        this.syncHud();
      });
      this.btnRelease.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.triggerPulse();
      });
      this.btnReplayWin.addEventListener("click", () => {
        sound.playUiClick();
        this.loadLevel(this.levelIndex);
      });
      this.btnNextWin.addEventListener("click", () => {
        sound.playUiClick();
        const next = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
        this.loadLevel(next);
      });
      this.btnToolRotate.addEventListener("click", () => this.selectTool("rotate"));
      this.btnToolBridge.addEventListener("click", () => this.selectTool("canopy_bridge"));
      this.btnToolStealth.addEventListener("click", () => this.selectTool("stealth_toxin"));
      this.btnToolStorm.addEventListener("click", () => this.selectTool("storm_mycelium"));
      this.btnToolRapid.addEventListener("click", () => {
        sound.unlockAndStartBgm();
        this.sim.rapidBoost = !this.sim.rapidBoost;
        sound.playMutationApply();
        this.syncHud();
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.hoverCell = this.renderer.screenToGrid(
          e.clientX - rect.left,
          e.clientY - rect.top,
          this.sim.level.cols,
          this.sim.level.rows
        );
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverCell = null;
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        sound.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        if (e.button === 2) return;
        const rect = this.canvas.getBoundingClientRect();
        const cell = this.renderer.screenToGrid(
          e.clientX - rect.left,
          e.clientY - rect.top,
          this.sim.level.cols,
          this.sim.level.rows
        );
        if (!cell) return;
        this.interactCell(cell.x, cell.y, e.shiftKey ? -1 : 1);
      });
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.screen !== "playing") return;
        const rect = this.canvas.getBoundingClientRect();
        const cell = this.renderer.screenToGrid(
          e.clientX - rect.left,
          e.clientY - rect.top,
          this.sim.level.cols,
          this.sim.level.rows
        );
        if (!cell) return;
        this.interactCell(cell.x, cell.y, -1);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "r" || e.key === "R") {
          this.sim.buildGrid();
          this.syncHud();
          return;
        }
        if (e.key === "e" || e.key === "E") {
          this.triggerPulse();
          return;
        }
        if (e.key === "1") this.selectTool("rotate");
        if (e.key === "2" && this.sim.level.tools.canopy_bridge > 0) this.selectTool("canopy_bridge");
        if (e.key === "3" && this.sim.level.tools.stealth_toxin > 0) this.selectTool("stealth_toxin");
        if (e.key === "4" && this.sim.level.tools.storm_mycelium > 0) this.selectTool("storm_mycelium");
        const moveMap = {
          ArrowUp: { dx: 0, dy: -1 },
          w: { dx: 0, dy: -1 },
          W: { dx: 0, dy: -1 },
          ArrowDown: { dx: 0, dy: 1 },
          s: { dx: 0, dy: 1 },
          S: { dx: 0, dy: 1 },
          ArrowLeft: { dx: -1, dy: 0 },
          a: { dx: -1, dy: 0 },
          A: { dx: -1, dy: 0 },
          ArrowRight: { dx: 1, dy: 0 },
          d: { dx: 1, dy: 0 },
          D: { dx: 1, dy: 0 }
        };
        const delta = moveMap[e.key];
        if (delta) {
          e.preventDefault();
          if (!this.cursorCell) {
            this.cursorCell = { x: 1, y: Math.floor(this.sim.level.rows / 2) };
          } else {
            this.cursorCell = {
              x: (this.cursorCell.x + delta.dx + this.sim.level.cols) % this.sim.level.cols,
              y: (this.cursorCell.y + delta.dy + this.sim.level.rows) % this.sim.level.rows
            };
          }
          return;
        }
        if ((e.key === " " || e.key === "Enter") && this.cursorCell) {
          e.preventDefault();
          this.interactCell(this.cursorCell.x, this.cursorCell.y, 1);
        }
      });
    }
    interactCell(x, y, rotateDelta = 1) {
      const tile = this.sim.getTile(x, y);
      if (!tile) return;
      if (tile.kind === "source" && this.selectedTool === "rotate") {
        this.triggerPulse();
        return;
      }
      if (this.selectedTool === "rotate" && tile.kind === "gap" && (tile.bridged || this.sim.inventory.canopy_bridge > 0)) {
        if (this.sim.applyTool("canopy_bridge", x, y)) {
          sound.playMutationApply();
          navigator.vibrate?.(12);
          this.syncHud();
        }
        return;
      }
      if (this.selectedTool === "rotate") {
        if (this.sim.rotateTile(x, y, rotateDelta)) {
          sound.playRotate(tile.connected);
          navigator.vibrate?.(8);
          this.syncHud();
        }
      } else {
        if (this.sim.applyTool(this.selectedTool, x, y)) {
          sound.playMutationApply();
          navigator.vibrate?.(14);
          if (this.selectedTool === "canopy_bridge" && this.sim.inventory.canopy_bridge === 0 || this.selectedTool === "stealth_toxin" && this.sim.inventory.stealth_toxin === 0 || this.selectedTool === "storm_mycelium" && this.sim.inventory.storm_mycelium === 0) {
            this.selectedTool = "rotate";
          }
          this.syncHud();
        }
      }
    }
    triggerPulse() {
      if (this.sim.phase === "simulating") {
        this.sim.clearRunState();
        sound.playUiClick();
        this.syncHud();
        return;
      }
      if (this.sim.launchPulse()) {
        sound.playSporeLaunch();
        navigator.vibrate?.(16);
      } else {
        sound.playGuardAlert();
      }
      this.syncHud();
    }
    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.canvas.width = Math.floor(this.viewW * dpr);
      this.canvas.height = Math.floor(this.viewH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const topEl = this.elHud.querySelector(".hud-top-wrap");
      const botEl = this.elHud.querySelector(".hud-bottom");
      const isCompact = this.viewW < 900 || this.viewH < 500;
      const measuredTop = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 0;
      const measuredBot = botEl ? Math.ceil(botEl.getBoundingClientRect().height) : 0;
      const topInset = Math.max(isCompact ? 78 : 104, measuredTop + (isCompact ? 22 : 28));
      const bottomInset = Math.max(isCompact ? 56 : 76, measuredBot + (isCompact ? 20 : 28));
      this.renderer.computeMetrics(
        this.viewW,
        this.viewH,
        this.sim.level.cols,
        this.sim.level.rows,
        topInset,
        bottomInset
      );
    }
    updateMuteButton() {
      this.btnMute.textContent = sound.isMuted() ? "MUTE" : "SFX";
    }
    syncHud() {
      const lvl = this.sim.level;
      const res = this.sim.getResult();
      this.elLevelTitle.textContent = `L${lvl.id}/${LEVELS.length} \xB7 ${lvl.title}`;
      this.btnPrev.disabled = this.levelIndex === 0;
      this.btnNext.disabled = this.levelIndex >= LEVELS.length - 1;
      this.elStormPill.classList.remove("storm-warn", "storm-active");
      if (lvl.storms.length === 0) {
        this.elStormVal.textContent = "Clear";
      } else if (res.stormActive) {
        this.elStormVal.textContent = "STORM ACTIVE!";
        this.elStormPill.classList.add("storm-active");
      } else if (res.nextStormIn !== null) {
        this.elStormVal.textContent = `Rain in ${res.nextStormIn.toFixed(1)}s`;
        this.elStormPill.classList.add("storm-warn");
      } else {
        this.elStormVal.textContent = "Passed";
      }
      const remaining = Math.max(0, lvl.timeLimit - res.elapsed);
      this.elTimerVal.textContent = `${remaining.toFixed(1)}s`;
      this.elHostsVal.textContent = `${res.hijackedHosts}/${res.requiredHosts}`;
      this.elScoreVal.textContent = `${this.saveData.totalScore}`;
      this.elObjective.classList.remove("error", "success");
      if (res.phase === "failed" && res.failReason) {
        this.elObjective.textContent = res.failReason;
        this.elObjective.classList.add("error");
      } else if (res.phase === "won") {
        this.elObjective.textContent = `Life cycle complete! ${lvl.title} mastered.`;
        this.elObjective.classList.add("success");
      } else if (lvl.tutorialHint && this.sim.rotations < 2) {
        this.elObjective.textContent = lvl.tutorialHint;
      } else {
        this.elObjective.textContent = lvl.objective;
      }
      this.btnToolRotate.classList.toggle("active", this.selectedTool === "rotate");
      const hasBridge = lvl.tools.canopy_bridge > 0;
      this.btnToolBridge.classList.toggle("hidden", !hasBridge);
      this.btnToolBridge.classList.toggle("active", this.selectedTool === "canopy_bridge");
      this.badgeBridge.textContent = String(this.sim.inventory.canopy_bridge);
      const hasStealth = lvl.tools.stealth_toxin > 0;
      this.btnToolStealth.classList.toggle("hidden", !hasStealth);
      this.btnToolStealth.classList.toggle("active", this.selectedTool === "stealth_toxin");
      this.badgeStealth.textContent = String(this.sim.inventory.stealth_toxin);
      const hasStorm = lvl.tools.storm_mycelium > 0;
      this.btnToolStorm.classList.toggle("hidden", !hasStorm);
      this.btnToolStorm.classList.toggle("active", this.selectedTool === "storm_mycelium");
      this.badgeStorm.textContent = String(this.sim.inventory.storm_mycelium);
      this.btnToolRapid.classList.toggle("hidden", !lvl.rapidSporulationAvailable);
      this.btnToolRapid.classList.toggle("boost-on", this.sim.rapidBoost);
      this.btnToolRapid.textContent = this.sim.rapidBoost ? "\u26A1 Rapid Spores: ON" : "\u26A1 Rapid Spores: OFF";
      if (res.phase === "simulating") {
        this.btnRelease.textContent = "Abort Pulse";
        this.btnRelease.classList.remove("ready-pulse");
      } else {
        this.btnRelease.textContent = "Release Spores";
        this.btnRelease.classList.toggle("ready-pulse", this.sim.reachesTarget);
      }
    }
    pollGamepad(now) {
      if (now - this.lastGamepadPoll < 120) return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.lastGpButtons[idx];
      if (this.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.startGame();
      } else if (this.screen === "playing") {
        if (justPressed(12) || (pad.axes[1] ?? 0) < -0.6) this.moveCursor(0, -1);
        if (justPressed(13) || (pad.axes[1] ?? 0) > 0.6) this.moveCursor(0, 1);
        if (justPressed(14) || (pad.axes[0] ?? 0) < -0.6) this.moveCursor(-1, 0);
        if (justPressed(15) || (pad.axes[0] ?? 0) > 0.6) this.moveCursor(1, 0);
        if (justPressed(0) && this.cursorCell) this.interactCell(this.cursorCell.x, this.cursorCell.y, 1);
        if (justPressed(2)) this.triggerPulse();
        if (justPressed(3)) {
          this.sim.buildGrid();
          this.syncHud();
        }
      }
      this.lastGpButtons = pad.buttons.map((b) => b.pressed);
      this.lastGamepadPoll = now;
    }
    moveCursor(dx, dy) {
      if (!this.cursorCell) {
        this.cursorCell = { x: 1, y: Math.floor(this.sim.level.rows / 2) };
        return;
      }
      this.cursorCell = {
        x: (this.cursorCell.x + dx + this.sim.level.cols) % this.sim.level.cols,
        y: (this.cursorCell.y + dy + this.sim.level.rows) % this.sim.level.rows
      };
    }
    stepSimulation(dt) {
      const prevElapsed = this.sim.elapsed;
      const prevPhase = this.sim.phase;
      this.sim.step(dt);
      if (this.sim.phase !== prevPhase || Math.floor(prevElapsed * 10) !== Math.floor(this.sim.elapsed * 10)) {
        this.syncHud();
      }
    }
    loop = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1e3;
      this.lastTimestamp = timestamp;
      const dt = Math.min(0.05, Math.max(1e-3, rawDt));
      this.pollGamepad(timestamp);
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderer.render(
        this.ctx,
        this.viewW,
        this.viewH,
        this.sim,
        dt,
        this.hoverCell,
        this.cursorCell,
        this.selectedTool
      );
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      const app2 = this;
      const handle = {
        get state() {
          return {
            screen: app2.screen,
            level: app2.levelIndex + 1,
            levelCount: LEVELS.length,
            phase: app2.sim.phase,
            score: app2.saveData.totalScore,
            lives: 1,
            rotations: app2.sim.rotations,
            stormActive: app2.sim.stormActive,
            connectedCount: app2.sim.connectedCount,
            hijackedHosts: app2.sim.hijackedHosts,
            requiredHosts: app2.sim.requiredHosts,
            selectedTool: app2.selectedTool,
            rapidBoost: app2.sim.rapidBoost,
            player: app2.cursorCell ? { ...app2.cursorCell } : { x: 0, y: 2 }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.stepSimulation(dt);
          }
          app2.renderer.render(
            app2.ctx,
            app2.viewW,
            app2.viewH,
            app2.sim,
            0.016,
            app2.hoverCell,
            app2.cursorCell,
            app2.selectedTool
          );
        },
        pause() {
          app2.paused = true;
        },
        resume() {
          app2.paused = false;
        },
        selectLevel(idx) {
          app2.loadLevel(idx);
        },
        launchPulse() {
          app2.triggerPulse();
        },
        resetLevel() {
          app2.sim.buildGrid();
          app2.syncHud();
        },
        rotateTile(x, y) {
          const ok = app2.sim.rotateTile(x, y, 1);
          if (ok) app2.syncHud();
          return ok;
        }
      };
      window.game = handle;
    }
  };
  var app = new SporeSynapseApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFpbk5vZGU6IHsgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7IGdhaW46IEdhaW5Ob2RlIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2lzZUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzcG9yZV9zeW5hcHNlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2ZvcmVzdC5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC45LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjksIGZhZGVNczogODAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlTm9pc2VCdWZmZXIoY3R4OiBBdWRpb0NvbnRleHQpOiBBdWRpb0J1ZmZlciB7XG4gICAgaWYgKHRoaXMubm9pc2VCdWZmZXIgJiYgdGhpcy5ub2lzZUJ1ZmZlci5zYW1wbGVSYXRlID09PSBjdHguc2FtcGxlUmF0ZSkge1xuICAgICAgcmV0dXJuIHRoaXMubm9pc2VCdWZmZXI7XG4gICAgfVxuICAgIGNvbnN0IGxlbiA9IGN0eC5zYW1wbGVSYXRlICogMjtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGxlbiwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW47IGkrKykge1xuICAgICAgZGF0YVtpXSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICB9XG4gICAgdGhpcy5ub2lzZUJ1ZmZlciA9IGJ1ZjtcbiAgICByZXR1cm4gYnVmO1xuICB9XG5cbiAgcGxheVJvdGF0ZShjb25uZWN0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBlbnYgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghZW52KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gZW52O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gY29ubmVjdGVkID8gNDIwIDogMjgwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS40NSwgbm93ICsgMC4wNjUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEpO1xuICB9XG5cbiAgcGxheU11dGF0aW9uQXBwbHkoKTogdm9pZCB7XG4gICAgY29uc3QgZW52ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWVudikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGVudjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFszMzAsIDQ5NSwgNjYwXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDQ1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4xMiwgdCArIDAuMTQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjIpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVNwb3JlTGF1bmNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudiA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFlbnYpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBlbnY7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE5MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTgwLCBub3cgKyAwLjI4KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzIpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zNCk7XG4gIH1cblxuICBwbGF5UHVsc2VTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudiA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFlbnYpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBlbnY7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBmcmVxID0gNTIwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAwLjg1LCBub3cgKyAwLjA1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNSwgbm93ICsgMC4wMSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gIH1cblxuICBwbGF5SG9zdEhpamFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBlbnYgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghZW52KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gZW52O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGNob3JkID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpICUgMiA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDQ7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUd1YXJkQWxlcnQoKTogdm9pZCB7XG4gICAgY29uc3QgZW52ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWVudikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGVudjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjEzO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAgLSBpICogNDAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDEyNSwgdCArIDAuMTEpO1xuXG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA5MDA7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xMik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTMpO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTdG9ybVdhc2goKTogdm9pZCB7XG4gICAgY29uc3QgZW52ID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWVudikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGVudjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IHRoaXMuZW5zdXJlTm9pc2VCdWZmZXIoY3R4KTtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwMCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzIwLCBub3cgKyAwLjQ1KTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNDtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNCwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNDgpO1xuXG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgICBzcmMuc3RvcChub3cgKyAwLjUpO1xuICB9XG5cbiAgc2V0UmFpbkFtYmllbmNlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICBpZiAodGhpcy5yYWluTm9kZSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICB0aGlzLnJhaW5Ob2RlLmdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMDAxLCBjdHguY3VycmVudFRpbWUsIDAuMTIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBub2RlVG9TdG9wID0gdGhpcy5yYWluTm9kZTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIG5vZGVUb1N0b3Auc291cmNlLnN0b3AoKTtcbiAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LCAzNTApO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmVcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJhaW5Ob2RlID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5yYWluTm9kZSkgcmV0dXJuO1xuICAgIGNvbnN0IGVudiA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFlbnYpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBlbnY7XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IHRoaXMuZW5zdXJlTm9pc2VCdWZmZXIoY3R4KTtcbiAgICBzcmMubG9vcCA9IHRydWU7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxODAwO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMC43O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBjdHguY3VycmVudFRpbWUpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCBjdHguY3VycmVudFRpbWUgKyAwLjM1KTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3JjLnN0YXJ0KCk7XG4gICAgdGhpcy5yYWluTm9kZSA9IHsgc291cmNlOiBzcmMsIGdhaW4gfTtcbiAgfVxuXG4gIHBsYXlMZXZlbENvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudiA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFlbnYpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBlbnY7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgYXJwZWdnaW8gPSBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N107XG4gICAgYXJwZWdnaW8uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAyNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudiA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFlbnYpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBlbnY7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4MCwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEsIG5vdyArIDAuMDA4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbERlZiwgUGlwZVNoYXBlLCBUaWxlS2luZCB9IGZyb20gJy4vdHlwZXMnO1xuXG50eXBlIENlbGxTcGVjID0gTGV2ZWxEZWZbJ3RpbGVzJ11bbnVtYmVyXTtcblxuZnVuY3Rpb24gcGlwZShcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHNoYXBlOiBQaXBlU2hhcGUsXG4gIHJvdGF0aW9uOiBudW1iZXIsXG4gIG9wdHM6IFBhcnRpYWw8Q2VsbFNwZWM+ID0ge30sXG4pOiBDZWxsU3BlYyB7XG4gIHJldHVybiB7XG4gICAgeCxcbiAgICB5LFxuICAgIGtpbmQ6ICdwaXBlJyxcbiAgICBzaGFwZSxcbiAgICByb3RhdGlvbjogKChyb3RhdGlvbiAlIDQpICsgNCkgJSA0LFxuICAgIHJvdGF0YWJsZTogb3B0cy5yb3RhdGFibGUgPz8gdHJ1ZSxcbiAgICBmb2xpYWdlOiBvcHRzLmZvbGlhZ2UgPz8gZmFsc2UsXG4gICAgLi4ub3B0cyxcbiAgfTtcbn1cblxuZnVuY3Rpb24gZ3VhcmQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBDZWxsU3BlYyB7XG4gIHJldHVybiB7IHgsIHksIGtpbmQ6ICdndWFyZCcsIHNoYXBlOiAnbm9uZScsIHJvdGF0aW9uOiAwLCByb3RhdGFibGU6IGZhbHNlIH07XG59XG5cbmZ1bmN0aW9uIGdhcCh4OiBudW1iZXIsIHk6IG51bWJlcik6IENlbGxTcGVjIHtcbiAgcmV0dXJuIHsgeCwgeSwga2luZDogJ2dhcCcsIHNoYXBlOiAnbm9uZScsIHJvdGF0aW9uOiAwLCByb3RhdGFibGU6IGZhbHNlIH07XG59XG5cbmZ1bmN0aW9uIG5vZGUoXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICBraW5kOiBUaWxlS2luZCxcbiAgc3BlY2llczogQ2VsbFNwZWNbJ3NwZWNpZXMnXSxcbiAgaG9zdExhYmVsOiBzdHJpbmcsXG4gIG9wdHM6IFBhcnRpYWw8Q2VsbFNwZWM+ID0ge30sXG4pOiBDZWxsU3BlYyB7XG4gIHJldHVybiB7XG4gICAgeCxcbiAgICB5LFxuICAgIGtpbmQsXG4gICAgc2hhcGU6ICdjcm9zcycsXG4gICAgcm90YXRpb246IDAsXG4gICAgcm90YXRhYmxlOiBmYWxzZSxcbiAgICBzcGVjaWVzLFxuICAgIGhvc3RMYWJlbCxcbiAgICByZXF1aXJlZEhvc3Q6IGtpbmQgPT09ICdob3N0JyxcbiAgICBmaXhlZFBvcnRzOiBbMCwgMSwgMiwgM10sXG4gICAgLi4ub3B0cyxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBMRVZFTCAxOiBDYW5vcHkgQ2xpbWIgKE9waGlvY29yZHljZXBzKSBcdTIwMTQgNng1XG4gIC8vIEludHJvZHVjZXMgcGlwZSByb3RhdGlvbiwgbGl2ZSBteWNlbGlhbCBmbG93LCBpbnRlcm1lZGlhdGUgQW50IGhvc3QgLT4gQ2Fub3B5IExlYWZcbiAgLy8gU29sdXRpb24gcGF0aDogKDAsMikgLT4gKDEsMikgLT4gKDIsMikgLT4gKDMsMilbQW50XSAtPiAoNCwyKSAtPiAoNCwxKSAtPiAoNSwxKVtDYW5vcHldXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnQ2Fub3B5IENsaW1iJyxcbiAgICBzdWJ0aXRsZTogJ09waGlvY29yZHljZXBzIHVuaWxhdGVyYWxpcycsXG4gICAgZWNvbG9neU5vdGU6XG4gICAgICAnWm9tYmllLWFudCBmdW5naSBpbmZpbHRyYXRlIGNhcnBlbnRlciBhbnQgbW90b3IgbmVydmVzLCBjb21wZWxsaW5nIHRoZSBob3N0IHRvIGNsaW1iIGFuZCBjbGFtcCBvbnRvIGFuIGVsZXZhdGVkIGNhbm9weSBsZWFmIGZvciB3aW5kLWJvcm5lIHNwb3JlIGRpc3BlcnNhbC4nLFxuICAgIG9iamVjdGl2ZTogJ0Nvbm5lY3QgU3BvcmUgU291cmNlIC0+IEFudCBIb3N0IC0+IENhbm9weSBMZWFmLCB0aGVuIHJlbGVhc2Ugc3BvcmVzLicsXG4gICAgdHV0b3JpYWxIaW50OiAnQ2xpY2sgb3IgdGFwIHBpcGUgdGlsZXMgdG8gcm90YXRlIHRoZW0uIFByZXNzIFJFTEVBU0UgU1BPUkVTIHdoZW4gdGhlIHZpb2xldCBjaXJjdWl0IGdsb3dzLicsXG4gICAgY29sczogNixcbiAgICByb3dzOiA1LFxuICAgIHRpbWVMaW1pdDogMTIsXG4gICAgYmFzZVNwZWVkOiAyLjMsXG4gICAgc3Rvcm1zOiBbXSxcbiAgICB0b29sczogeyBjYW5vcHlfYnJpZGdlOiAwLCBzdGVhbHRoX3RveGluOiAwLCBzdG9ybV9teWNlbGl1bTogMCB9LFxuICAgIHJhcGlkU3BvcnVsYXRpb25BdmFpbGFibGU6IGZhbHNlLFxuICAgIHJld2FyZE11dGF0aW9uOiB7XG4gICAgICBpZDogJ2Nhbm9weV9icmlkZ2UnLFxuICAgICAgbmFtZTogJ0Nhbm9weSBCcmlkZ2UnLFxuICAgICAgZGVzY3JpcHRpb246ICdXZWF2ZSBkZW5zZSBmb2xpYWdlIHZpbmVzIGFjcm9zcyBmb3Jlc3QgZ2FwcyB0byBicmlkZ2UgY2hhc21zIGFuZCBzaGllbGQgcGF0aHdheXMuJyxcbiAgICB9LFxuICAgIHRpbGVzOiBbXG4gICAgICBub2RlKDAsIDIsICdzb3VyY2UnLCAnc3BvcmVfc291cmNlJywgJ1Nwb3JlIFNvdXJjZScsIHsgZml4ZWRQb3J0czogWzFdIH0pLFxuICAgICAgcGlwZSgxLCAyLCAnc3RyYWlnaHQnLCAxKSwgLy8gTmVlZHMgMCAoRS1XKVxuICAgICAgcGlwZSgyLCAyLCAndGVlJywgMyksIC8vIE5lZWRzIDAgb3IgMiAoY29ubmVjdHMgRS1XKVxuICAgICAgbm9kZSgzLCAyLCAnaG9zdCcsICdhbnQnLCAnQW50IEhvc3QnKSxcbiAgICAgIHBpcGUoNCwgMiwgJ2Nvcm5lcicsIDEpLCAvLyBOZWVkcyAyIChXLU4pXG4gICAgICBwaXBlKDQsIDEsICdjb3JuZXInLCAyKSwgLy8gTmVlZHMgMCAoRS1TKVxuICAgICAgbm9kZSg1LCAxLCAndGFyZ2V0JywgJ2Nhbm9weV9sZWFmJywgJ0Nhbm9weSBMZWFmJyksXG5cbiAgICAgIC8vIERlY29yYXRpdmUgLyBhbHRlcm5hdGUgZm9yZXN0IGZsb29yIHBpcGVzXG4gICAgICBwaXBlKDEsIDEsICdjb3JuZXInLCAwLCB7IGZvbGlhZ2U6IHRydWUgfSksXG4gICAgICBwaXBlKDIsIDEsICdzdHJhaWdodCcsIDEsIHsgZm9saWFnZTogdHJ1ZSB9KSxcbiAgICAgIHBpcGUoMiwgMywgJ2Nvcm5lcicsIDMpLFxuICAgICAgcGlwZSgzLCAzLCAnc3RyYWlnaHQnLCAwKSxcbiAgICAgIHBpcGUoNCwgMywgJ2Nvcm5lcicsIDApLFxuICAgICAgcGlwZSgxLCAzLCAnc3RyYWlnaHQnLCAxKSxcbiAgICAgIHBpcGUoNSwgMiwgJ2Nvcm5lcicsIDIpLFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBMRVZFTCAyOiBOZXN0IFF1YXJhbnRpbmUgKENvbG9ueSBDb3VudGVyLURlZmVuc2UpIFx1MjAxNCA2eDVcbiAgLy8gSW50cm9kdWNlcyBDb2xvbnkgR3VhcmQgYW50cyArIERlbnNlIEZvbGlhZ2Ugc3RlYWx0aCBjb3ZlclxuICAvLyBHdWFyZCBhdCAoMiwyKSB3YXRjaGVzICgxLDIpLCAoMywyKSwgKDIsMSksICgyLDMpLlxuICAvLyAoMiwxKSBoYXMgRGVuc2UgRm9saWFnZSwgc28gcm91dGluZyB1cCAmIG92ZXIgdmlhIGZvbGlhZ2UgZXZhZGVzIHRoZSBndWFyZCFcbiAgLy8gU29sdXRpb246ICgwLDIpLT4oMCwxKS0+KDEsMSlbRl0tPigyLDEpW0ZdLT4oMywxKVtBbnRdLT4oNCwxKS0+KDQsMiktPig1LDIpW0Nhbm9weV1cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdOZXN0IFF1YXJhbnRpbmUnLFxuICAgIHN1YnRpdGxlOiAnU29jaWFsIEltbXVuaXR5IENvdW50ZXItRGVmZW5zZScsXG4gICAgZWNvbG9neU5vdGU6XG4gICAgICAnSGVhbHRoeSBjb2xvbnkgYW50cyBkZXRlY3QgY2hlbWljYWwgY3VlcyBvbiBpbmZlY3RlZCBuZXN0bWF0ZXMgYW5kIGNhcnJ5IHRoZW0gZmFyIGZyb20gdGhlIG5lc3QuIFJvdXRpbmcgYmVuZWF0aCBkZW5zZSBmb2xpYWdlIG1hc2tzIHRoZSBmdW5ndXMgZnJvbSBwYXRyb2xsaW5nIGd1YXJkcy4nLFxuICAgIG9iamVjdGl2ZTogJ1JvdXRlIHRocm91Z2ggRGVuc2UgRm9saWFnZSBjb3ZlciB0byBldmFkZSB0aGUgQ29sb255IEd1YXJkLicsXG4gICAgdHV0b3JpYWxIaW50OiAnVGlsZXMgZ2xvd2luZyBhbWJlci1yZWQgYXJlIHdhdGNoZWQgYnkgdGhlIENvbG9ueSBHdWFyZC4gUm91dGUgdGhyb3VnaCBncmVlbiBGb2xpYWdlIHRpbGVzIGZvciBzdGVhbHRoIScsXG4gICAgY29sczogNixcbiAgICByb3dzOiA1LFxuICAgIHRpbWVMaW1pdDogMTIsXG4gICAgYmFzZVNwZWVkOiAyLjMsXG4gICAgc3Rvcm1zOiBbXSxcbiAgICB0b29sczogeyBjYW5vcHlfYnJpZGdlOiAwLCBzdGVhbHRoX3RveGluOiAwLCBzdG9ybV9teWNlbGl1bTogMCB9LFxuICAgIHJhcGlkU3BvcnVsYXRpb25BdmFpbGFibGU6IGZhbHNlLFxuICAgIHJld2FyZE11dGF0aW9uOiB7XG4gICAgICBpZDogJ3N0ZWFsdGhfdG94aW4nLFxuICAgICAgbmFtZTogJ1N0ZWFsdGggTmV1cm90b3hpbicsXG4gICAgICBkZXNjcmlwdGlvbjogJ0NvYXQgYW4gZXhwb3NlZCBwaXBlIHRpbGUgdG8gbWFzayBpbmZlY3RlZCBob3N0cyBmcm9tIGFkamFjZW50IENvbG9ueSBHdWFyZHMuJyxcbiAgICB9LFxuICAgIHRpbGVzOiBbXG4gICAgICBub2RlKDAsIDIsICdzb3VyY2UnLCAnc3BvcmVfc291cmNlJywgJ1Nwb3JlIFNvdXJjZScsIHsgZml4ZWRQb3J0czogWzAsIDEsIDJdIH0pLFxuICAgICAgcGlwZSgwLCAxLCAnY29ybmVyJywgMiksIC8vIE5lZWRzIDAgKEUtUylcbiAgICAgIHBpcGUoMSwgMSwgJ3N0cmFpZ2h0JywgMSwgeyBmb2xpYWdlOiB0cnVlIH0pLCAvLyBOZWVkcyAwIChFLVcpXG4gICAgICBwaXBlKDIsIDEsICdzdHJhaWdodCcsIDEsIHsgZm9saWFnZTogdHJ1ZSB9KSwgLy8gTmVlZHMgMCAoRS1XKSwgc2hpZWxkZWQgZnJvbSBndWFyZCBhdCAoMiwyKSFcbiAgICAgIG5vZGUoMywgMSwgJ2hvc3QnLCAnYW50JywgJ0FudCBIb3N0JyksXG4gICAgICBwaXBlKDQsIDEsICdjb3JuZXInLCAzKSwgLy8gTmVlZHMgMSAoUy1XKVxuICAgICAgcGlwZSg0LCAyLCAnY29ybmVyJywgMSksIC8vIE5lZWRzIDMgKE4tRSlcbiAgICAgIG5vZGUoNSwgMiwgJ3RhcmdldCcsICdjYW5vcHlfbGVhZicsICdDYW5vcHkgTGVhZicpLFxuXG4gICAgICAvLyBHdWFyZCBhbmQgdGVtcHRpbmcgZXhwb3NlZCBkaXJlY3QvbG93ZXIgbGFuZXNcbiAgICAgIGd1YXJkKDIsIDIpLFxuICAgICAgcGlwZSgxLCAyLCAnc3RyYWlnaHQnLCAwKSxcbiAgICAgIHBpcGUoMywgMiwgJ3N0cmFpZ2h0JywgMCksXG4gICAgICBwaXBlKDAsIDMsICdjb3JuZXInLCAwKSxcbiAgICAgIHBpcGUoMSwgMywgJ3N0cmFpZ2h0JywgMCksXG4gICAgICBwaXBlKDIsIDMsICdzdHJhaWdodCcsIDApLCAvLyBFeHBvc2VkIHRvIGd1YXJkIVxuICAgICAgcGlwZSgzLCAzLCAnY29ybmVyJywgMSksXG4gICAgICBwaXBlKDQsIDMsICdjb3JuZXInLCAyKSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTEVWRUwgMzogTW9uc29vbiBEcmlmdCAoUmFpbnN0b3JtICYgQ2Fub3B5IEJyaWRnaW5nKSBcdTIwMTQgN3g1XG4gIC8vIEludHJvZHVjZXMgUmFpbnN0b3JtcyAodD0yLjQuLjUuMnMpIGFuZCBGb3Jlc3QgU3RyZWFtIEdhcHMgYnJpZGdlZCB3aXRoIENhbm9weSBCcmlkZ2VcbiAgLy8gU29sdXRpb246ICgwLDIpLT4oMSwyKVtGXS0+KDIsMilbR0FQLT5CcmlkZ2VdLT4oMywyKVtBbnRdLT4oNCwyKVtGXS0+KDUsMilbR0FQLT5CcmlkZ2VdLT4oNiwyKVtDYW5vcHldXG4gIC8vIFBsYXllciBoYXMgMiBDYW5vcHkgQnJpZGdlIGNoYXJnZXMhIEV4cG9zZWQgdG9wL2JvdHRvbSByb3V0ZXMgZ2V0IHdhc2hlZCBvdXQgYnkgcmFpbi5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdNb25zb29uIERyaWZ0JyxcbiAgICBzdWJ0aXRsZTogJ0Nhbm9weSBCcmlkZ2luZyAmIFN0b3JtIFdhc2hvdXQnLFxuICAgIGVjb2xvZ3lOb3RlOlxuICAgICAgJ1Ryb3BpY2FsIGNsb3VkYnVyc3RzIHN0cmlwIGV4cG9zZWQgZnVuZ2FsIHNwb3JlcyBmcm9tIG9wZW4gYmFyay4gQnJpZGdpbmcgc3RyZWFtIGdhcHMgd2l0aCBkZW5zZSBjYW5vcHkgZm9saWFnZSBjcmVhdGVzIGEgc2hlbHRlcmVkIGFlcmlhbCBoaWdod2F5LicsXG4gICAgb2JqZWN0aXZlOiAnQnJpZGdlIHRoZSBzdHJlYW0gZ2FwcyB3aXRoIENhbm9weSBCcmlkZ2VzIHNvIHNwb3JlcyBzdXJ2aXZlIHRoZSByYWluc3Rvcm0uJyxcbiAgICB0dXRvcmlhbEhpbnQ6ICdTZWxlY3QgQ2Fub3B5IEJyaWRnZSBiZWxvdywgdGhlbiBjbGljayB0aGUgZGFyayBTdHJlYW0gR2FwIHRpbGVzIHRvIGJ1aWxkIGEgc3Rvcm0tcHJvb2YgZm9saWFnZSBicmlkZ2UuJyxcbiAgICBjb2xzOiA3LFxuICAgIHJvd3M6IDUsXG4gICAgdGltZUxpbWl0OiAxMCxcbiAgICBiYXNlU3BlZWQ6IDIuMSxcbiAgICBzdG9ybXM6IFt7IHN0YXJ0OiAyLjAsIGVuZDogNS41IH1dLFxuICAgIHRvb2xzOiB7IGNhbm9weV9icmlkZ2U6IDIsIHN0ZWFsdGhfdG94aW46IDAsIHN0b3JtX215Y2VsaXVtOiAwIH0sXG4gICAgcmFwaWRTcG9ydWxhdGlvbkF2YWlsYWJsZTogZmFsc2UsXG4gICAgcmV3YXJkTXV0YXRpb246IHtcbiAgICAgIGlkOiAnc3Rvcm1fbXljZWxpdW0nLFxuICAgICAgbmFtZTogJ1N0b3JtLVByb29mIE15Y2VsaXVtJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQ29hdCBhbiBleHBvc2VkIHBpcGUgd2l0aCBoeWRyb3Bob2JpYyBjaGl0aW4gc28gcmFpbnN0b3JtcyBjYW5ub3Qgd2FzaCBhd2F5IHNwb3Jlcy4nLFxuICAgIH0sXG4gICAgdGlsZXM6IFtcbiAgICAgIG5vZGUoMCwgMiwgJ3NvdXJjZScsICdzcG9yZV9zb3VyY2UnLCAnU3BvcmUgU291cmNlJywgeyBmaXhlZFBvcnRzOiBbMCwgMSwgMl0gfSksXG4gICAgICBwaXBlKDEsIDIsICdzdHJhaWdodCcsIDEsIHsgZm9saWFnZTogdHJ1ZSB9KSxcbiAgICAgIGdhcCgyLCAyKSxcbiAgICAgIG5vZGUoMywgMiwgJ2hvc3QnLCAnYW50JywgJ0FudCBIb3N0JyksXG4gICAgICBwaXBlKDQsIDIsICdzdHJhaWdodCcsIDEsIHsgZm9saWFnZTogdHJ1ZSB9KSxcbiAgICAgIGdhcCg1LCAyKSxcbiAgICAgIG5vZGUoNiwgMiwgJ3RhcmdldCcsICdjYW5vcHlfbGVhZicsICdDYW5vcHkgTGVhZicpLFxuXG4gICAgICAvLyBFeHBvc2VkIHVwcGVyICYgbG93ZXIgc3RyZWFtLWJ5cGFzcyBwYXRocyAodnVsbmVyYWJsZSB0byByYWluc3Rvcm0hKVxuICAgICAgcGlwZSgxLCAxLCAnY29ybmVyJywgMSksXG4gICAgICBwaXBlKDIsIDEsICdzdHJhaWdodCcsIDApLFxuICAgICAgcGlwZSgzLCAxLCAnY29ybmVyJywgMiksXG4gICAgICBwaXBlKDQsIDEsICdjb3JuZXInLCAwKSxcbiAgICAgIHBpcGUoNSwgMSwgJ3N0cmFpZ2h0JywgMCksXG4gICAgICBwaXBlKDYsIDEsICdjb3JuZXInLCAzKSxcblxuICAgICAgcGlwZSgxLCAzLCAnY29ybmVyJywgMiksXG4gICAgICBwaXBlKDIsIDMsICdzdHJhaWdodCcsIDEpLFxuICAgICAgcGlwZSgzLCAzLCAnY29ybmVyJywgMCksXG4gICAgICBwaXBlKDQsIDMsICdjb3JuZXInLCAzKSxcbiAgICAgIHBpcGUoNSwgMywgJ3N0cmFpZ2h0JywgMSksXG4gICAgICBwaXBlKDYsIDMsICdjb3JuZXInLCAxKSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTEVWRUwgNDogRmF0YWwgQXR0cmFjdGlvbiAoVG94b3BsYXNtYSBNdWx0aS1Ib3N0ICYgQmFja3VwIEhvc3QgRGVsYXkpIFx1MjAxNCA3eDVcbiAgLy8gU291cmNlKDAsMikgLT4gUm9kZW50KDMsMikgLT4gRmVsaW5lKDYsMikuXG4gIC8vIENvbG9ueSBHdWFyZCBhdCAoMiwxKSB3YXRjaGVzICgyLDIpLiBSYWluc3Rvcm0gaGl0cyBhdCB0PTMuMi4uNS41cy5cbiAgLy8gUGF0aCBBIChGYXN0ICsgU3RlYWx0aCk6IEFwcGx5IFN0ZWFsdGggTmV1cm90b3hpbiBvbiAoMiwyKSwgZ28gc3RyYWlnaHQgdGhyb3VnaFxuICAvLyAgICgwLDIpLT4oMSwyKS0+KDIsMilbU3RlYWx0aF0tPigzLDIpW1JvZGVudF0tPig0LDIpW0ZdLT4oNSwyKVtTdG9ybVByb29mXS0+KDYsMilbRmVsaW5lXSAoNiBzdGVwcyB+Mi42cywgYmVhdHMgc3Rvcm0gb3Igc2hpZWxkZWQhKVxuICAvLyBQYXRoIEIgKEJhY2t1cCBIb3N0KTogRGV0b3VyIHZpYSAoMSwzKS0+KDIsMylbQmFja3VwICsyLjVzXS0+KDMsMyktPigzLDIpLCB0aGVuIG5lZWRzIFN0b3JtLVByb29mIG9uICg1LDIpLlxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ0ZhdGFsIEF0dHJhY3Rpb24nLFxuICAgIHN1YnRpdGxlOiAnVG94b3BsYXNtYSBnb25kaWkgTGlmZSBDeWNsZScsXG4gICAgZWNvbG9neU5vdGU6XG4gICAgICAnVG94b3BsYXNtYSByZXByb2dyYW1zIHJvZGVudCBhbXlnZGFsYWUgdG8gZXJhc2UgZmVhciBvZiBmZWxpbmUgc2NlbnQsIGd1aWRpbmcgdGhlIHByZXkgc3RyYWlnaHQgdG8gaXRzIGZpbmFsIGZlbGluZSByZXByb2R1Y3RpdmUgaG9zdC4gQmFja3VwIGhvc3RzIGFkZCBjb3N0bHkgbWV0YWJvbGljIGRlbGF5cy4nLFxuICAgIG9iamVjdGl2ZTogJ1JvdXRlIFNvdXJjZSAtPiBSb2RlbnQgLT4gRmVsaW5lIEhvc3QgdXNpbmcgU3RlYWx0aCBOZXVyb3RveGluIG9yIHRoZSBCYWNrdXAgSG9zdC4nLFxuICAgIHR1dG9yaWFsSGludDogJ0FwcGx5IFN0ZWFsdGggTmV1cm90b3hpbiB0byBzbmVhayBwYXN0IHRoZSBHdWFyZCwgb3IgZGV0b3VyIHZpYSB0aGUgYW1iZXIgQmFja3VwIEhvc3QgKCsyLjVzIGRlbGF5KS4nLFxuICAgIGNvbHM6IDcsXG4gICAgcm93czogNSxcbiAgICB0aW1lTGltaXQ6IDExLFxuICAgIGJhc2VTcGVlZDogMi4yLFxuICAgIHN0b3JtczogW3sgc3RhcnQ6IDMuMCwgZW5kOiA1LjggfV0sXG4gICAgdG9vbHM6IHsgY2Fub3B5X2JyaWRnZTogMCwgc3RlYWx0aF90b3hpbjogMSwgc3Rvcm1fbXljZWxpdW06IDEgfSxcbiAgICByYXBpZFNwb3J1bGF0aW9uQXZhaWxhYmxlOiBmYWxzZSxcbiAgICByZXdhcmRNdXRhdGlvbjoge1xuICAgICAgaWQ6ICdyYXBpZF9zcG9ydWxhdGlvbicsXG4gICAgICBuYW1lOiAnUmFwaWQgU3BvcnVsYXRpb24nLFxuICAgICAgZGVzY3JpcHRpb246ICdBY2NlbGVyYXRlcyBzcG9yZSBwdWxzZSB2ZWxvY2l0eSBieSArNDAlIHRvIG91dHJ1biByYWluc3Rvcm1zIGFuZCBvZmZzZXQgYmFja3VwIGhvc3QgZGVsYXlzLicsXG4gICAgfSxcbiAgICB0aWxlczogW1xuICAgICAgbm9kZSgwLCAyLCAnc291cmNlJywgJ3Nwb3JlX3NvdXJjZScsICdPb2N5c3QgU291cmNlJywgeyBmaXhlZFBvcnRzOiBbMV0gfSksXG4gICAgICBwaXBlKDEsIDIsICd0ZWUnLCAyKSwgLy8gQ2FuIGdvIEUgdG8gKDIsMikgb3IgUyB0byAoMSwzKVxuICAgICAgcGlwZSgyLCAyLCAnc3RyYWlnaHQnLCAxKSwgLy8gV2F0Y2hlZCBieSBHdWFyZCBhdCAoMiwxKSAtPiBhcHBseSBTdGVhbHRoIVxuICAgICAgbm9kZSgzLCAyLCAnaG9zdCcsICdyb2RlbnQnLCAnUm9kZW50IEhvc3QnKSxcbiAgICAgIHBpcGUoNCwgMiwgJ3N0cmFpZ2h0JywgMSwgeyBmb2xpYWdlOiB0cnVlIH0pLFxuICAgICAgcGlwZSg1LCAyLCAnc3RyYWlnaHQnLCAxKSwgLy8gRXhwb3NlZCB0byBzdG9ybSAtPiBhcHBseSBTdG9ybS1Qcm9vZiFcbiAgICAgIG5vZGUoNiwgMiwgJ3RhcmdldCcsICdmZWxpbmUnLCAnRmVsaW5lIEFwZXgnKSxcblxuICAgICAgZ3VhcmQoMiwgMSksXG4gICAgICBwaXBlKDEsIDEsICdjb3JuZXInLCAwKSxcbiAgICAgIHBpcGUoMywgMSwgJ2Nvcm5lcicsIDEpLFxuXG4gICAgICAvLyBMb3dlciBCYWNrdXAgSG9zdCBkZXRvdXIgKCsyLjVzIGRlbGF5KVxuICAgICAgcGlwZSgxLCAzLCAnY29ybmVyJywgMSksIC8vIE5lZWRzIDMgKE4tRSlcbiAgICAgIG5vZGUoMiwgMywgJ2JhY2t1cF9ob3N0JywgJ2xhcnZhX2JhY2t1cCcsICdCYWNrdXAgSG9zdCcsIHtcbiAgICAgICAgcmVxdWlyZWRIb3N0OiBmYWxzZSxcbiAgICAgICAgZGVsYXlTZWNvbmRzOiAyLjUsXG4gICAgICB9KSxcbiAgICAgIHBpcGUoMywgMywgJ2Nvcm5lcicsIDApLCAvLyBOZWVkcyAyIChXLU4pXG4gICAgICBwaXBlKDQsIDMsICdzdHJhaWdodCcsIDEpLFxuICAgICAgcGlwZSg1LCAzLCAnY29ybmVyJywgMiksXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIExFVkVMIDU6IE5ldXJhbCBIaWphY2sgKEpld2VsIFdhc3AgRHVhbC1Ib3N0KSBcdTIwMTQgN3g2XG4gIC8vIER1YWwgSW50ZXJtZWRpYXRlIEhvc3RzOiBBbnQoMiwxKSBBTkQgSmV3ZWwgV2FzcCg0LDQpIC0+IENhbm9weSBMZWFmKDYsMilcbiAgLy8gR3VhcmQgYXQgKDIsMikgd2F0Y2hlcyAoMiwzKSBhbmQgKDMsMikuIEdhcCBhdCAoNCwzKS4gU3Rvcm0gYXQgdD0yLjguLjUuNXMuXG4gIC8vIFNvbHV0aW9uOlxuICAvLyAgICgwLDMpLT4oMCwyKS0+KDAsMSktPigxLDEpW0ZdLT4oMiwxKVtBbnRdLT4oMywxKVtGXS0+KDMsMilbU3RlYWx0aF0tPigzLDMpW0ZdXG4gIC8vICAgLT4oMyw0KVtGXS0+KDQsNClbV2FzcF0tPig0LDMpW0dBUC0+QnJpZGdlXS0+KDUsMylbRl0tPig1LDIpW1N0b3JtUHJvb2ZdLT4oNiwyKVtUYXJnZXRdXG4gIC8vIFRvZ2dsZSBSYXBpZCBTcG9ydWxhdGlvbiAoKzQwJSBzcGVlZCkgdG8gZWFzaWx5IGZpbmlzaCB3aXRoaW4gdGltZUxpbWl0IVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ05ldXJhbCBIaWphY2snLFxuICAgIHN1YnRpdGxlOiAnQW1wdWxleCBjb21wcmVzc2EgJiBNdWx0aS1Ib3N0IENoYWluJyxcbiAgICBlY29sb2d5Tm90ZTpcbiAgICAgICdFbWVyYWxkIGpld2VsIHdhc3BzIGRlbGl2ZXIgYSBwcmVjaXNpb24gbmV1cm90b3hpYyBzdGluZyBkaXJlY3RseSBpbnRvIHRoZSBob3N0IHN1YmVzb3BoYWdlYWwgZ2FuZ2xpb24sIHN1cHByZXNzaW5nIGVzY2FwZSByZWZsZXhlcyB0byBzdGVlciB0aGUgaG9zdCBsaWtlIGEgbGl2aW5nIHZlaGljbGUuJyxcbiAgICBvYmplY3RpdmU6ICdIaWphY2sgYm90aCBBbnQgYW5kIEpld2VsIFdhc3AgaG9zdHMgYmVmb3JlIHJlYWNoaW5nIHRoZSBDYW5vcHkgRGlzcGVyc2FsIG5vZGUuJyxcbiAgICB0dXRvcmlhbEhpbnQ6ICdBY3RpdmF0ZSBSYXBpZCBTcG9ydWxhdGlvbiB0byBib29zdCBwdWxzZSBzcGVlZCwgYnJpZGdlIHRoZSBnYXAsIGFuZCBzaGllbGQgZXhwb3NlZCB0aWxlcy4nLFxuICAgIGNvbHM6IDcsXG4gICAgcm93czogNixcbiAgICB0aW1lTGltaXQ6IDEwLFxuICAgIGJhc2VTcGVlZDogMi4xLFxuICAgIHN0b3JtczogW3sgc3RhcnQ6IDIuNiwgZW5kOiA1LjYgfV0sXG4gICAgdG9vbHM6IHsgY2Fub3B5X2JyaWRnZTogMSwgc3RlYWx0aF90b3hpbjogMSwgc3Rvcm1fbXljZWxpdW06IDEgfSxcbiAgICByYXBpZFNwb3J1bGF0aW9uQXZhaWxhYmxlOiB0cnVlLFxuICAgIHJld2FyZE11dGF0aW9uOiB7XG4gICAgICBpZDogJ2FwZXhfc3ltYmlvc2lzJyxcbiAgICAgIG5hbWU6ICdBcGV4IFN5bWJpb3NpcycsXG4gICAgICBkZXNjcmlwdGlvbjogJ0dyYW50cyBleHBhbmRlZCBtdXRhdGlvbiByZXNlcnZlcyBmb3IgdGhlIGZpbmFsIGNvLWV2b2x1dGlvbmFyeSBhcm1zIHJhY2UuJyxcbiAgICB9LFxuICAgIHRpbGVzOiBbXG4gICAgICBub2RlKDAsIDMsICdzb3VyY2UnLCAnc3BvcmVfc291cmNlJywgJ1Nwb3JlIFNvdXJjZScsIHsgZml4ZWRQb3J0czogWzAsIDFdIH0pLFxuICAgICAgcGlwZSgwLCAyLCAnc3RyYWlnaHQnLCAwKSwgLy8gTmVlZHMgMSAoTi1TKVxuICAgICAgcGlwZSgwLCAxLCAnY29ybmVyJywgMyksIC8vIE5lZWRzIDAgKEUtUylcbiAgICAgIHBpcGUoMSwgMSwgJ3N0cmFpZ2h0JywgMSwgeyBmb2xpYWdlOiB0cnVlIH0pLFxuICAgICAgbm9kZSgyLCAxLCAnaG9zdCcsICdhbnQnLCAnQW50IEhvc3QnKSxcbiAgICAgIHBpcGUoMywgMSwgJ2Nvcm5lcicsIDIsIHsgZm9saWFnZTogdHJ1ZSB9KSwgLy8gTmVlZHMgMSAoUy1XKVxuICAgICAgcGlwZSgzLCAyLCAnc3RyYWlnaHQnLCAwKSwgLy8gTmVlZHMgMSAoTi1TKSwgd2F0Y2hlZCBieSBndWFyZCgyLDIpIC0+IFN0ZWFsdGghXG4gICAgICBwaXBlKDMsIDMsICdzdHJhaWdodCcsIDAsIHsgZm9saWFnZTogdHJ1ZSB9KSwgLy8gTmVlZHMgMSAoTi1TKVxuICAgICAgcGlwZSgzLCA0LCAnY29ybmVyJywgMSwgeyBmb2xpYWdlOiB0cnVlIH0pLCAvLyBOZWVkcyAzIChOLUUpXG4gICAgICBub2RlKDQsIDQsICdob3N0JywgJ3dhc3AnLCAnSmV3ZWwgV2FzcCcpLFxuICAgICAgZ2FwKDQsIDMpLCAvLyBCcmlkZ2UgLT4gY29ubmVjdHMgTi1TIGFuZCBFLVchXG4gICAgICBwaXBlKDUsIDMsICdjb3JuZXInLCAwLCB7IGZvbGlhZ2U6IHRydWUgfSksIC8vIE5lZWRzIDIgKFctTilcbiAgICAgIHBpcGUoNSwgMiwgJ2Nvcm5lcicsIDIpLCAvLyBOZWVkcyAwIChFLVMpLCBleHBvc2VkIHRvIHN0b3JtIC0+IFN0b3JtLVByb29mIVxuICAgICAgbm9kZSg2LCAyLCAndGFyZ2V0JywgJ2Nhbm9weV9sZWFmJywgJ0Nhbm9weSBMZWFmJyksXG5cbiAgICAgIC8vIE9ic3RhY2xlcyAmIGFsdGVybmF0ZSBkZWNveSBicmFuY2hlc1xuICAgICAgZ3VhcmQoMiwgMiksXG4gICAgICBwaXBlKDEsIDMsICdzdHJhaWdodCcsIDApLFxuICAgICAgcGlwZSgyLCAzLCAnc3RyYWlnaHQnLCAwKSwgLy8gV2F0Y2hlZCBieSBndWFyZCgyLDIpXG4gICAgICBwaXBlKDEsIDQsICdjb3JuZXInLCAzKSxcbiAgICAgIHBpcGUoMiwgNCwgJ3N0cmFpZ2h0JywgMSksXG4gICAgICBwaXBlKDUsIDQsICdjb3JuZXInLCAxKSxcbiAgICAgIHBpcGUoNCwgMiwgJ2Nvcm5lcicsIDApLFxuICAgICAgcGlwZSg0LCAxLCAnc3RyYWlnaHQnLCAxKSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTEVWRUwgNjogQ28tRXZvbHV0aW9uYXJ5IEFwZXggXHUyMDE0IDh4NlxuICAvLyBUcmlwbGUgSW50ZXJtZWRpYXRlIEhvc3QgRmluYWxlOiBBbnQoMiwxKSAtPiBKZXdlbCBXYXNwKDQsMykgLT4gUm9kZW50KDYsNCkgLT4gRmVsaW5lIEFwZXgoNywxKVxuICAvLyBHdWFyZHMgYXQgKDIsMikgYW5kICg2LDIpLiBHYXBzIGF0ICgzLDMpIGFuZCAoNiwzKS4gUGVyaW9kaWMgc3Rvcm1zIVxuICAvLyBTb2x1dGlvbjpcbiAgLy8gICAoMCwyKS0+KDAsMSktPigxLDEpW0ZdLT4oMiwxKVtBbnRdLT4oMiwwKVtGXS0+KDMsMClbRl0tPigzLDEpW0ZdLT4oMywyKVtTdGVhbHRoXVxuICAvLyAgIC0+KDMsMylbR0FQLT5CcmlkZ2VdLT4oNCwzKVtXYXNwXS0+KDUsMylbRl0tPig1LDQpW0ZdLT4oNiw0KVtSb2RlbnRdLT4oNiwzKVtHQVAtPkJyaWRnZV1cbiAgLy8gICAtPig3LDMpW1N0b3JtUHJvb2ZdLT4oNywyKVtTdGVhbHRoXS0+KDcsMSlbRmVsaW5lIEFwZXhdXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnQ28tRXZvbHV0aW9uYXJ5IEFwZXgnLFxuICAgIHN1YnRpdGxlOiAnRnVsbCBUcm9waGljIENhc2NhZGUnLFxuICAgIGVjb2xvZ3lOb3RlOlxuICAgICAgJ0Fjcm9zcyBtaWxsZW5uaWEsIHBhcmFzaXRlcyBhbmQgaG9zdHMgZXNjYWxhdGUgaW4gYW4gZW5kbGVzcyBuZXVyYWwgYXJtcyByYWNlXHUyMDE0d2VhdmluZyBmdW5naSwgaW5zZWN0cywgcm9kZW50cywgYW5kIGFwZXggcHJlZGF0b3JzIGludG8gYSBzaW5nbGUgZ2xvd2luZyB3ZWIgb2YgYmVoYXZpb3JhbCBjb250cm9sLicsXG4gICAgb2JqZWN0aXZlOiAnTGluayBBbnQgLT4gSmV3ZWwgV2FzcCAtPiBSb2RlbnQgLT4gRmVsaW5lIEFwZXggdGhyb3VnaCBndWFyZHMsIGdhcHMsIGFuZCBkdWFsIHN0b3Jtcy4nLFxuICAgIGNvbHM6IDgsXG4gICAgcm93czogNixcbiAgICB0aW1lTGltaXQ6IDExLFxuICAgIGJhc2VTcGVlZDogMi4yLFxuICAgIHN0b3JtczogW1xuICAgICAgeyBzdGFydDogMi41LCBlbmQ6IDQuOCB9LFxuICAgICAgeyBzdGFydDogNi4yLCBlbmQ6IDguOCB9LFxuICAgIF0sXG4gICAgdG9vbHM6IHsgY2Fub3B5X2JyaWRnZTogMiwgc3RlYWx0aF90b3hpbjogMiwgc3Rvcm1fbXljZWxpdW06IDIgfSxcbiAgICByYXBpZFNwb3J1bGF0aW9uQXZhaWxhYmxlOiB0cnVlLFxuICAgIHRpbGVzOiBbXG4gICAgICBub2RlKDAsIDIsICdzb3VyY2UnLCAnc3BvcmVfc291cmNlJywgJ0FwZXggU3BvcmUnLCB7IGZpeGVkUG9ydHM6IFswLCAxXSB9KSxcbiAgICAgIHBpcGUoMCwgMSwgJ2Nvcm5lcicsIDIpLCAvLyBOZWVkcyAwIChFLVMpXG4gICAgICBwaXBlKDEsIDEsICdzdHJhaWdodCcsIDEsIHsgZm9saWFnZTogdHJ1ZSB9KSxcbiAgICAgIG5vZGUoMiwgMSwgJ2hvc3QnLCAnYW50JywgJ0FudCBIb3N0JyksXG4gICAgICBwaXBlKDIsIDAsICdjb3JuZXInLCAxLCB7IGZvbGlhZ2U6IHRydWUgfSksIC8vIE5lZWRzIDAgKEUtUylcbiAgICAgIHBpcGUoMywgMCwgJ2Nvcm5lcicsIDIsIHsgZm9saWFnZTogdHJ1ZSB9KSwgLy8gTmVlZHMgMSAoUy1XKVxuICAgICAgcGlwZSgzLCAxLCAnc3RyYWlnaHQnLCAwLCB7IGZvbGlhZ2U6IHRydWUgfSksIC8vIE5lZWRzIDEgKE4tUylcbiAgICAgIHBpcGUoMywgMiwgJ3N0cmFpZ2h0JywgMCksIC8vIE5lZWRzIDEgKE4tUyksIGd1YXJkZWQgYnkgKDIsMikgLT4gU3RlYWx0aCAjMVxuICAgICAgZ2FwKDMsIDMpLCAvLyBCcmlkZ2UgIzEgLT4gY29ubmVjdHMgTiB0byAoMywyKSBhbmQgRSB0byAoNCwzKVxuICAgICAgbm9kZSg0LCAzLCAnaG9zdCcsICd3YXNwJywgJ0pld2VsIFdhc3AnKSxcbiAgICAgIHBpcGUoNSwgMywgJ2Nvcm5lcicsIDMsIHsgZm9saWFnZTogdHJ1ZSB9KSwgLy8gTmVlZHMgMSAoUy1XKVxuICAgICAgcGlwZSg1LCA0LCAnY29ybmVyJywgMCwgeyBmb2xpYWdlOiB0cnVlIH0pLCAvLyBOZWVkcyAzIChOLUUpXG4gICAgICBub2RlKDYsIDQsICdob3N0JywgJ3JvZGVudCcsICdSb2RlbnQgSG9zdCcpLFxuICAgICAgZ2FwKDYsIDMpLCAvLyBCcmlkZ2UgIzIgLT4gY29ubmVjdHMgUyB0byAoNiw0KSBhbmQgRSB0byAoNywzKVxuICAgICAgcGlwZSg3LCAzLCAnY29ybmVyJywgMCksIC8vIE5lZWRzIDIgKFctTiksIGV4cG9zZWQgdG8gc3Rvcm0gLT4gU3Rvcm0tUHJvb2YgIzFcbiAgICAgIHBpcGUoNywgMiwgJ3N0cmFpZ2h0JywgMCksIC8vIE5lZWRzIDEgKE4tUyksIGd1YXJkZWQgYnkgKDYsMikgLT4gU3RlYWx0aCAjMiAoKyBTdG9ybS1Qcm9vZiAjMiBpZiBuZWVkZWQhKVxuICAgICAgbm9kZSg3LCAxLCAndGFyZ2V0JywgJ2ZlbGluZScsICdGZWxpbmUgQXBleCcpLFxuXG4gICAgICAvLyBDb2xvbnkgR3VhcmRzICYgYWx0ZXJuYXRpdmUgcm91dGVzXG4gICAgICBndWFyZCgyLCAyKSxcbiAgICAgIGd1YXJkKDYsIDIpLFxuXG4gICAgICBwaXBlKDEsIDIsICdzdHJhaWdodCcsIDApLFxuICAgICAgcGlwZSgxLCAzLCAnY29ybmVyJywgMyksXG4gICAgICBub2RlKDIsIDMsICdiYWNrdXBfaG9zdCcsICdsYXJ2YV9iYWNrdXAnLCAnQmFja3VwIEhvc3QnLCB7XG4gICAgICAgIHJlcXVpcmVkSG9zdDogZmFsc2UsXG4gICAgICAgIGRlbGF5U2Vjb25kczogMi41LFxuICAgICAgfSksXG4gICAgICBwaXBlKDQsIDIsICdjb3JuZXInLCAxLCB7IGZvbGlhZ2U6IHRydWUgfSksXG4gICAgICBwaXBlKDUsIDIsICdzdHJhaWdodCcsIDEpLFxuICAgICAgcGlwZSg0LCA0LCAnY29ybmVyJywgMCksXG4gICAgICBwaXBlKDYsIDEsICdzdHJhaWdodCcsIDApLFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHtcbiAgRGlyZWN0aW9uLFxuICBMZXZlbERlZixcbiAgTGV2ZWxUb29sSW52ZW50b3J5LFxuICBNdXRhdGlvblRvb2xJZCxcbiAgUGlwZVNoYXBlLFxuICBTaW1QaGFzZSxcbiAgU2ltUmVzdWx0LFxuICBTcG9yZVBhY2tldCxcbiAgVGlsZVN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQkFTRV9QT1JUUzogUmVjb3JkPFBpcGVTaGFwZSwgRGlyZWN0aW9uW10+ID0ge1xuICBzdHJhaWdodDogWzEsIDNdLFxuICBjb3JuZXI6IFsxLCAyXSxcbiAgdGVlOiBbMSwgMiwgM10sXG4gIGNyb3NzOiBbMCwgMSwgMiwgM10sXG4gIG5vbmU6IFtdLFxufTtcblxuZXhwb3J0IGNvbnN0IERJUl9ERUxUQTogUmVjb3JkPERpcmVjdGlvbiwgeyBkeDogbnVtYmVyOyBkeTogbnVtYmVyIH0+ID0ge1xuICAwOiB7IGR4OiAwLCBkeTogLTEgfSwgLy8gTm9ydGhcbiAgMTogeyBkeDogMSwgZHk6IDAgfSwgIC8vIEVhc3RcbiAgMjogeyBkeDogMCwgZHk6IDEgfSwgIC8vIFNvdXRoXG4gIDM6IHsgZHg6IC0xLCBkeTogMCB9LCAvLyBXZXN0XG59O1xuXG5leHBvcnQgZnVuY3Rpb24gb3Bwb3NpdGVEaXIoZGlyOiBEaXJlY3Rpb24pOiBEaXJlY3Rpb24ge1xuICByZXR1cm4gKChkaXIgKyAyKSAlIDQpIGFzIERpcmVjdGlvbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldE9wZW5Qb3J0cyh0aWxlOiBUaWxlU3RhdGUpOiBEaXJlY3Rpb25bXSB7XG4gIGlmICh0aWxlLmtpbmQgPT09ICdlbXB0eScgfHwgdGlsZS5raW5kID09PSAnZ3VhcmQnKSByZXR1cm4gW107XG4gIGlmICh0aWxlLmtpbmQgPT09ICdnYXAnKSB7XG4gICAgcmV0dXJuIHRpbGUuYnJpZGdlZCA/IFswLCAxLCAyLCAzXSA6IFtdO1xuICB9XG4gIGlmIChcbiAgICB0aWxlLmtpbmQgPT09ICdzb3VyY2UnIHx8XG4gICAgdGlsZS5raW5kID09PSAnaG9zdCcgfHxcbiAgICB0aWxlLmtpbmQgPT09ICdiYWNrdXBfaG9zdCcgfHxcbiAgICB0aWxlLmtpbmQgPT09ICd0YXJnZXQnXG4gICkge1xuICAgIHJldHVybiB0aWxlLmZpeGVkUG9ydHMgPyBbLi4udGlsZS5maXhlZFBvcnRzXSA6IFswLCAxLCAyLCAzXTtcbiAgfVxuICBjb25zdCBiYXNlID0gQkFTRV9QT1JUU1t0aWxlLnNoYXBlXTtcbiAgY29uc3Qgcm90ID0gKCh0aWxlLnJvdGF0aW9uICUgNCkgKyA0KSAlIDQ7XG4gIHJldHVybiBiYXNlLm1hcCgoZCkgPT4gKCgoZCArIHJvdCkgJSA0KSBhcyBEaXJlY3Rpb24pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRpbGVzQ29ubmVjdChhOiBUaWxlU3RhdGUsIGI6IFRpbGVTdGF0ZSwgZGlyRnJvbUE6IERpcmVjdGlvbik6IGJvb2xlYW4ge1xuICBjb25zdCBwb3J0c0EgPSBnZXRPcGVuUG9ydHMoYSk7XG4gIGNvbnN0IHBvcnRzQiA9IGdldE9wZW5Qb3J0cyhiKTtcbiAgcmV0dXJuIHBvcnRzQS5pbmNsdWRlcyhkaXJGcm9tQSkgJiYgcG9ydHNCLmluY2x1ZGVzKG9wcG9zaXRlRGlyKGRpckZyb21BKSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25Ib3N0SGlqYWNrPzogKHRpbGU6IFRpbGVTdGF0ZSkgPT4gdm9pZDtcbiAgb25HdWFyZEFsZXJ0PzogKHRpbGU6IFRpbGVTdGF0ZSkgPT4gdm9pZDtcbiAgb25TdG9ybVdhc2g/OiAodGlsZTogVGlsZVN0YXRlKSA9PiB2b2lkO1xuICBvblN0b3JtQ2hhbmdlPzogKGFjdGl2ZTogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25QdWxzZVN0ZXA/OiAoKSA9PiB2b2lkO1xuICBvbldpbj86IChlbGFwc2VkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRmFpbD86IChyZWFzb246IHN0cmluZykgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIExldmVsU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBsZXZlbDogTGV2ZWxEZWY7XG4gIHB1YmxpYyBncmlkOiBUaWxlU3RhdGVbXVtdID0gW107XG4gIHB1YmxpYyBpbnZlbnRvcnk6IExldmVsVG9vbEludmVudG9yeTtcbiAgcHVibGljIHBoYXNlOiBTaW1QaGFzZSA9ICdwbGFubmluZyc7XG4gIHB1YmxpYyBlbGFwc2VkID0gMDtcbiAgcHVibGljIHN0b3JtQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyByYXBpZEJvb3N0ID0gZmFsc2U7XG4gIHB1YmxpYyByb3RhdGlvbnMgPSAwO1xuICBwdWJsaWMgcGFja2V0czogU3BvcmVQYWNrZXRbXSA9IFtdO1xuICBwdWJsaWMgZmFpbFJlYXNvbiA9ICcnO1xuICBwdWJsaWMgZmFpbFRpbGU6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgY29ubmVjdGVkQ291bnQgPSAwO1xuICBwdWJsaWMgcmVhY2hlc1RhcmdldCA9IGZhbHNlO1xuICBwdWJsaWMgcmVxdWlyZWRIb3N0cyA9IDA7XG4gIHB1YmxpYyBoaWphY2tlZEhvc3RzID0gMDtcblxuICBwcml2YXRlIG5leHRQYWNrZXRJZCA9IDE7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG4gIHByaXZhdGUgc291cmNlUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBsYXN0RmFpbFJlYXNvbiA9ICcnO1xuICBwcml2YXRlIGxhc3RGYWlsVGlsZTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IobGV2ZWw6IExldmVsRGVmLCBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaW52ZW50b3J5ID0geyAuLi5sZXZlbC50b29scyB9O1xuICAgIHRoaXMuYnVpbGRHcmlkKCk7XG4gIH1cblxuICBwdWJsaWMgYnVpbGRHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZCA9IFtdO1xuICAgIHRoaXMucmVxdWlyZWRIb3N0cyA9IDA7XG4gICAgdGhpcy5oaWphY2tlZEhvc3RzID0gMDtcbiAgICB0aGlzLnBhY2tldHMgPSBbXTtcbiAgICB0aGlzLnBoYXNlID0gJ3BsYW5uaW5nJztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnJvdGF0aW9ucyA9IDA7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gJyc7XG4gICAgdGhpcy5mYWlsVGlsZSA9IG51bGw7XG4gICAgdGhpcy5sYXN0RmFpbFJlYXNvbiA9ICcnO1xuICAgIHRoaXMubGFzdEZhaWxUaWxlID0gbnVsbDtcblxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5sZXZlbC5yb3dzOyB5KyspIHtcbiAgICAgIGNvbnN0IHJvdzogVGlsZVN0YXRlW10gPSBbXTtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5sZXZlbC5jb2xzOyB4KyspIHtcbiAgICAgICAgcm93LnB1c2goe1xuICAgICAgICAgIHgsXG4gICAgICAgICAgeSxcbiAgICAgICAgICBraW5kOiAnZW1wdHknLFxuICAgICAgICAgIHNoYXBlOiAnbm9uZScsXG4gICAgICAgICAgcm90YXRpb246IDAsXG4gICAgICAgICAgcm90YXRhYmxlOiBmYWxzZSxcbiAgICAgICAgICBmb2xpYWdlOiBmYWxzZSxcbiAgICAgICAgICBicmlkZ2VkOiBmYWxzZSxcbiAgICAgICAgICBzdGVhbHRoOiBmYWxzZSxcbiAgICAgICAgICBzdG9ybVByb29mOiBmYWxzZSxcbiAgICAgICAgICBjb25uZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgIHZpc2l0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGFsZXJ0Rmxhc2g6IDAsXG4gICAgICAgICAgd2FzaEZsYXNoOiAwLFxuICAgICAgICAgIGhpamFja1Byb2dyZXNzOiAwLFxuICAgICAgICAgIHZpc3VhbFJvdGF0aW9uOiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ3JpZC5wdXNoKHJvdyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIHRoaXMubGV2ZWwudGlsZXMpIHtcbiAgICAgIGlmIChzcGVjLnkgPCAwIHx8IHNwZWMueSA+PSB0aGlzLmxldmVsLnJvd3MgfHwgc3BlYy54IDwgMCB8fCBzcGVjLnggPj0gdGhpcy5sZXZlbC5jb2xzKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3Qgcm90ID0gKChzcGVjLnJvdGF0aW9uID8/IDApICUgNCArIDQpICUgNDtcbiAgICAgIGNvbnN0IHRpbGU6IFRpbGVTdGF0ZSA9IHtcbiAgICAgICAgeDogc3BlYy54LFxuICAgICAgICB5OiBzcGVjLnksXG4gICAgICAgIGtpbmQ6IHNwZWMua2luZCxcbiAgICAgICAgc2hhcGU6IHNwZWMuc2hhcGUgPz8gJ25vbmUnLFxuICAgICAgICByb3RhdGlvbjogcm90LFxuICAgICAgICByb3RhdGFibGU6IHNwZWMucm90YXRhYmxlID8/IHNwZWMua2luZCA9PT0gJ3BpcGUnLFxuICAgICAgICBmb2xpYWdlOiBzcGVjLmZvbGlhZ2UgPz8gZmFsc2UsXG4gICAgICAgIGJyaWRnZWQ6IGZhbHNlLFxuICAgICAgICBzdGVhbHRoOiBmYWxzZSxcbiAgICAgICAgc3Rvcm1Qcm9vZjogZmFsc2UsXG4gICAgICAgIHNwZWNpZXM6IHNwZWMuc3BlY2llcyxcbiAgICAgICAgaG9zdExhYmVsOiBzcGVjLmhvc3RMYWJlbCxcbiAgICAgICAgcmVxdWlyZWRIb3N0OiBzcGVjLnJlcXVpcmVkSG9zdCA/PyBzcGVjLmtpbmQgPT09ICdob3N0JyxcbiAgICAgICAgZGVsYXlTZWNvbmRzOiBzcGVjLmRlbGF5U2Vjb25kcyxcbiAgICAgICAgZml4ZWRQb3J0czogc3BlYy5maXhlZFBvcnRzLFxuICAgICAgICBjb25uZWN0ZWQ6IGZhbHNlLFxuICAgICAgICB2aXNpdGVkOiBmYWxzZSxcbiAgICAgICAgYWxlcnRGbGFzaDogMCxcbiAgICAgICAgd2FzaEZsYXNoOiAwLFxuICAgICAgICBoaWphY2tQcm9ncmVzczogMCxcbiAgICAgICAgdmlzdWFsUm90YXRpb246IChyb3QgKiBNYXRoLlBJKSAvIDIsXG4gICAgICB9O1xuICAgICAgdGhpcy5ncmlkW3NwZWMueV1bc3BlYy54XSA9IHRpbGU7XG4gICAgICBpZiAodGlsZS5raW5kID09PSAnc291cmNlJykge1xuICAgICAgICB0aGlzLnNvdXJjZVBvcyA9IHsgeDogdGlsZS54LCB5OiB0aWxlLnkgfTtcbiAgICAgIH1cbiAgICAgIGlmICh0aWxlLmtpbmQgPT09ICdob3N0JyAmJiB0aWxlLnJlcXVpcmVkSG9zdCkge1xuICAgICAgICB0aGlzLnJlcXVpcmVkSG9zdHMrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmludmVudG9yeSA9IHsgLi4udGhpcy5sZXZlbC50b29scyB9O1xuICAgIHRoaXMucmVjb21wdXRlTGl2ZUZsb3coKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUaWxlKHg6IG51bWJlciwgeTogbnVtYmVyKTogVGlsZVN0YXRlIHwgbnVsbCB7XG4gICAgaWYgKHkgPCAwIHx8IHkgPj0gdGhpcy5sZXZlbC5yb3dzIHx8IHggPCAwIHx8IHggPj0gdGhpcy5sZXZlbC5jb2xzKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5ncmlkW3ldW3hdO1xuICB9XG5cbiAgcHVibGljIGlzQWRqYWNlbnRUb0d1YXJkKHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGlyczogRGlyZWN0aW9uW10gPSBbMCwgMSwgMiwgM107XG4gICAgZm9yIChjb25zdCBkIG9mIGRpcnMpIHtcbiAgICAgIGNvbnN0IHsgZHgsIGR5IH0gPSBESVJfREVMVEFbZF07XG4gICAgICBjb25zdCBuID0gdGhpcy5nZXRUaWxlKHggKyBkeCwgeSArIGR5KTtcbiAgICAgIGlmIChuICYmIG4ua2luZCA9PT0gJ2d1YXJkJykgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBpc1RpbGVFeHBvc2VkVG9HdWFyZCh0aWxlOiBUaWxlU3RhdGUpOiBib29sZWFuIHtcbiAgICBpZiAodGlsZS5raW5kICE9PSAncGlwZScpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGlsZS5mb2xpYWdlIHx8IHRpbGUuYnJpZGdlZCB8fCB0aWxlLnN0ZWFsdGgpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5pc0FkamFjZW50VG9HdWFyZCh0aWxlLngsIHRpbGUueSk7XG4gIH1cblxuICBwdWJsaWMgaXNUaWxlRXhwb3NlZFRvU3Rvcm0odGlsZTogVGlsZVN0YXRlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRpbGUua2luZCAhPT0gJ3BpcGUnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRpbGUuZm9saWFnZSB8fCB0aWxlLmJyaWRnZWQgfHwgdGlsZS5zdG9ybVByb29mKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcm90YXRlVGlsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgZGVsdGEgPSAxKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzaW11bGF0aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnd29uJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmFpbGVkJykge1xuICAgICAgdGhpcy5jbGVhclJ1blN0YXRlKCk7XG4gICAgfVxuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdldFRpbGUoeCwgeSk7XG4gICAgaWYgKCF0aWxlIHx8ICF0aWxlLnJvdGF0YWJsZSkgcmV0dXJuIGZhbHNlO1xuICAgIHRpbGUucm90YXRpb24gPSAoKHRpbGUucm90YXRpb24gKyBkZWx0YSkgJSA0ICsgNCkgJSA0O1xuICAgIHRoaXMucm90YXRpb25zKys7XG4gICAgdGhpcy5yZWNvbXB1dGVMaXZlRmxvdygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFwcGx5VG9vbCh0b29sOiBNdXRhdGlvblRvb2xJZCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NpbXVsYXRpbmcnIHx8IHRoaXMucGhhc2UgPT09ICd3b24nKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICB0aGlzLmNsZWFyUnVuU3RhdGUoKTtcbiAgICB9XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ2V0VGlsZSh4LCB5KTtcbiAgICBpZiAoIXRpbGUpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh0b29sID09PSAncm90YXRlJykge1xuICAgICAgcmV0dXJuIHRoaXMucm90YXRlVGlsZSh4LCB5LCAxKTtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ2Nhbm9weV9icmlkZ2UnKSB7XG4gICAgICBpZiAodGlsZS5raW5kID09PSAnZ2FwJyAmJiAhdGlsZS5icmlkZ2VkICYmIHRoaXMuaW52ZW50b3J5LmNhbm9weV9icmlkZ2UgPiAwKSB7XG4gICAgICAgIHRpbGUuYnJpZGdlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuaW52ZW50b3J5LmNhbm9weV9icmlkZ2UtLTtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVMaXZlRmxvdygpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIC8vIEFsbG93IHRvZ2dsaW5nIG9mZiB0byByZWZ1bmQgY2hhcmdlIGR1cmluZyBwbGFubmluZ1xuICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ2dhcCcgJiYgdGlsZS5icmlkZ2VkKSB7XG4gICAgICAgIHRpbGUuYnJpZGdlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmludmVudG9yeS5jYW5vcHlfYnJpZGdlKys7XG4gICAgICAgIHRoaXMucmVjb21wdXRlTGl2ZUZsb3coKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdzdGVhbHRoX3RveGluJykge1xuICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3BpcGUnICYmICF0aWxlLmZvbGlhZ2UgJiYgIXRpbGUuc3RlYWx0aCAmJiB0aGlzLmludmVudG9yeS5zdGVhbHRoX3RveGluID4gMCkge1xuICAgICAgICB0aWxlLnN0ZWFsdGggPSB0cnVlO1xuICAgICAgICB0aGlzLmludmVudG9yeS5zdGVhbHRoX3RveGluLS07XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3BpcGUnICYmIHRpbGUuc3RlYWx0aCkge1xuICAgICAgICB0aWxlLnN0ZWFsdGggPSBmYWxzZTtcbiAgICAgICAgdGhpcy5pbnZlbnRvcnkuc3RlYWx0aF90b3hpbisrO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodG9vbCA9PT0gJ3N0b3JtX215Y2VsaXVtJykge1xuICAgICAgaWYgKHRpbGUua2luZCA9PT0gJ3BpcGUnICYmICF0aWxlLmZvbGlhZ2UgJiYgIXRpbGUuc3Rvcm1Qcm9vZiAmJiB0aGlzLmludmVudG9yeS5zdG9ybV9teWNlbGl1bSA+IDApIHtcbiAgICAgICAgdGlsZS5zdG9ybVByb29mID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5pbnZlbnRvcnkuc3Rvcm1fbXljZWxpdW0tLTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGlsZS5raW5kID09PSAncGlwZScgJiYgdGlsZS5zdG9ybVByb29mKSB7XG4gICAgICAgIHRpbGUuc3Rvcm1Qcm9vZiA9IGZhbHNlO1xuICAgICAgICB0aGlzLmludmVudG9yeS5zdG9ybV9teWNlbGl1bSsrO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJSdW5TdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3BsYW5uaW5nJztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0b3JtQ2hhbmdlPy4oZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnBhY2tldHMgPSBbXTtcbiAgICB0aGlzLmhpamFja2VkSG9zdHMgPSAwO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9ICcnO1xuICAgIHRoaXMuZmFpbFRpbGUgPSBudWxsO1xuICAgIHRoaXMubGFzdEZhaWxSZWFzb24gPSAnJztcbiAgICB0aGlzLmxhc3RGYWlsVGlsZSA9IG51bGw7XG4gICAgZm9yIChjb25zdCByb3cgb2YgdGhpcy5ncmlkKSB7XG4gICAgICBmb3IgKGNvbnN0IHRpbGUgb2Ygcm93KSB7XG4gICAgICAgIHRpbGUudmlzaXRlZCA9IGZhbHNlO1xuICAgICAgICB0aWxlLmFsZXJ0Rmxhc2ggPSAwO1xuICAgICAgICB0aWxlLndhc2hGbGFzaCA9IDA7XG4gICAgICAgIHRpbGUuaGlqYWNrUHJvZ3Jlc3MgPSAwO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZUxpdmVGbG93KCk7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlTGl2ZUZsb3coKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByb3cgb2YgdGhpcy5ncmlkKSB7XG4gICAgICBmb3IgKGNvbnN0IHRpbGUgb2Ygcm93KSB7XG4gICAgICAgIHRpbGUuY29ubmVjdGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5nZXRUaWxlKHRoaXMuc291cmNlUG9zLngsIHRoaXMuc291cmNlUG9zLnkpO1xuICAgIGlmICghc3RhcnQpIHJldHVybjtcblxuICAgIGNvbnN0IHF1ZXVlOiBUaWxlU3RhdGVbXSA9IFtzdGFydF07XG4gICAgc3RhcnQuY29ubmVjdGVkID0gdHJ1ZTtcbiAgICBsZXQgY291bnQgPSAxO1xuICAgIGxldCByZWFjaGVzVGFyZ2V0ID0gZmFsc2U7XG5cbiAgICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY3VyID0gcXVldWUuc2hpZnQoKSE7XG4gICAgICBpZiAoY3VyLmtpbmQgPT09ICd0YXJnZXQnKSB7XG4gICAgICAgIHJlYWNoZXNUYXJnZXQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgZGlyczogRGlyZWN0aW9uW10gPSBbMCwgMSwgMiwgM107XG4gICAgICBmb3IgKGNvbnN0IGRpciBvZiBkaXJzKSB7XG4gICAgICAgIGNvbnN0IHsgZHgsIGR5IH0gPSBESVJfREVMVEFbZGlyXTtcbiAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ2V0VGlsZShjdXIueCArIGR4LCBjdXIueSArIGR5KTtcbiAgICAgICAgaWYgKCFuZXh0IHx8IG5leHQuY29ubmVjdGVkKSBjb250aW51ZTtcbiAgICAgICAgaWYgKHRpbGVzQ29ubmVjdChjdXIsIG5leHQsIGRpcikpIHtcbiAgICAgICAgICBuZXh0LmNvbm5lY3RlZCA9IHRydWU7XG4gICAgICAgICAgY291bnQrKztcbiAgICAgICAgICBxdWV1ZS5wdXNoKG5leHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jb25uZWN0ZWRDb3VudCA9IGNvdW50O1xuICAgIHRoaXMucmVhY2hlc1RhcmdldCA9IHJlYWNoZXNUYXJnZXQ7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoUHVsc2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzaW11bGF0aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY2xlYXJSdW5TdGF0ZSgpO1xuXG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmdldFRpbGUodGhpcy5zb3VyY2VQb3MueCwgdGhpcy5zb3VyY2VQb3MueSk7XG4gICAgaWYgKCFzdGFydCkgcmV0dXJuIGZhbHNlO1xuICAgIHN0YXJ0LnZpc2l0ZWQgPSB0cnVlO1xuXG4gICAgY29uc3QgbmVpZ2hib3JzID0gdGhpcy5nZXRDb25uZWN0ZWROZWlnaGJvcnMoc3RhcnQpO1xuICAgIGlmIChuZWlnaGJvcnMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2ZhaWxlZCc7XG4gICAgICB0aGlzLmZhaWxSZWFzb24gPSAnU3BvcmUgU291cmNlIGlzIGRpc2Nvbm5lY3RlZCEgUm90YXRlIGFkamFjZW50IHBpcGVzIHRvIGxpbmsgdGhlIGNpcmN1aXQuJztcbiAgICAgIHRoaXMuZmFpbFRpbGUgPSB7IHg6IHN0YXJ0LngsIHk6IHN0YXJ0LnkgfTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmFpbD8uKHRoaXMuZmFpbFJlYXNvbik7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdzaW11bGF0aW5nJztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIGNvbnN0IHN0YXJ0S2V5ID0gYCR7c3RhcnQueH0sJHtzdGFydC55fWA7XG5cbiAgICBmb3IgKGNvbnN0IG5leHQgb2YgbmVpZ2hib3JzKSB7XG4gICAgICB0aGlzLnBhY2tldHMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRQYWNrZXRJZCsrLFxuICAgICAgICB4OiBzdGFydC54LFxuICAgICAgICB5OiBzdGFydC55LFxuICAgICAgICBmcm9tWDogc3RhcnQueCxcbiAgICAgICAgZnJvbVk6IHN0YXJ0LnksXG4gICAgICAgIHRvWDogbmV4dC54LFxuICAgICAgICB0b1k6IG5leHQueSxcbiAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgIGRlbGF5UmVtYWluaW5nOiAwLFxuICAgICAgICBhbGl2ZTogdHJ1ZSxcbiAgICAgICAgcmVhY2hlZFRhcmdldDogZmFsc2UsXG4gICAgICAgIHZpc2l0ZWRIb3N0czogbmV3IFNldDxzdHJpbmc+KCksXG4gICAgICAgIHZpc2l0ZWRDZWxsczogbmV3IFNldDxzdHJpbmc+KFtzdGFydEtleV0pLFxuICAgICAgICB0cmFpbDogW10sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q29ubmVjdGVkTmVpZ2hib3JzKHRpbGU6IFRpbGVTdGF0ZSk6IFRpbGVTdGF0ZVtdIHtcbiAgICBjb25zdCBvdXQ6IFRpbGVTdGF0ZVtdID0gW107XG4gICAgY29uc3QgZGlyczogRGlyZWN0aW9uW10gPSBbMCwgMSwgMiwgM107XG4gICAgZm9yIChjb25zdCBkaXIgb2YgZGlycykge1xuICAgICAgY29uc3QgeyBkeCwgZHkgfSA9IERJUl9ERUxUQVtkaXJdO1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ2V0VGlsZSh0aWxlLnggKyBkeCwgdGlsZS55ICsgZHkpO1xuICAgICAgaWYgKG5leHQgJiYgdGlsZXNDb25uZWN0KHRpbGUsIG5leHQsIGRpcikpIHtcbiAgICAgICAgb3V0LnB1c2gobmV4dCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogU2ltUmVzdWx0IHtcbiAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSB2aXN1YWwgcm90YXRpb25zIGFuZCBmbGFzaGVzIGV2ZW4gd2hpbGUgcGxhbm5pbmdcbiAgICBmb3IgKGNvbnN0IHJvdyBvZiB0aGlzLmdyaWQpIHtcbiAgICAgIGZvciAoY29uc3QgdGlsZSBvZiByb3cpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSAodGlsZS5yb3RhdGlvbiAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgbGV0IGRpZmYgPSB0YXJnZXRBbmdsZSAtIHRpbGUudmlzdWFsUm90YXRpb247XG4gICAgICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICAgICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICAgICAgdGlsZS52aXN1YWxSb3RhdGlvbiArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiAxNik7XG5cbiAgICAgICAgaWYgKHRpbGUuYWxlcnRGbGFzaCA+IDApIHRpbGUuYWxlcnRGbGFzaCA9IE1hdGgubWF4KDAsIHRpbGUuYWxlcnRGbGFzaCAtIGR0ICogMS40KTtcbiAgICAgICAgaWYgKHRpbGUud2FzaEZsYXNoID4gMCkgdGlsZS53YXNoRmxhc2ggPSBNYXRoLm1heCgwLCB0aWxlLndhc2hGbGFzaCAtIGR0ICogMS40KTtcbiAgICAgICAgaWYgKHRpbGUudmlzaXRlZCAmJiB0aWxlLmhpamFja1Byb2dyZXNzIDwgMSkge1xuICAgICAgICAgIHRpbGUuaGlqYWNrUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aWxlLmhpamFja1Byb2dyZXNzICsgZHQgKiAyLjUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzaW11bGF0aW5nJykge1xuICAgICAgcmV0dXJuIHRoaXMuZ2V0UmVzdWx0KCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gQ2hlY2sgcmFpbnN0b3JtIHdpbmRvd3NcbiAgICBjb25zdCBub3dTdG9ybSA9IHRoaXMubGV2ZWwuc3Rvcm1zLnNvbWUoXG4gICAgICAodykgPT4gdGhpcy5lbGFwc2VkID49IHcuc3RhcnQgJiYgdGhpcy5lbGFwc2VkIDw9IHcuZW5kLFxuICAgICk7XG4gICAgaWYgKG5vd1N0b3JtICE9PSB0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3JtQWN0aXZlID0gbm93U3Rvcm07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0b3JtQ2hhbmdlPy4obm93U3Rvcm0pO1xuICAgIH1cblxuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5sZXZlbC5iYXNlU3BlZWQgKiAodGhpcy5yYXBpZEJvb3N0ID8gMS40IDogMS4wKTtcbiAgICBjb25zdCBuZXdseVNwYXduZWQ6IFNwb3JlUGFja2V0W10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgcGt0IG9mIHRoaXMucGFja2V0cykge1xuICAgICAgaWYgKCFwa3QuYWxpdmUpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBVcGRhdGUgdHJhaWxcbiAgICAgIHBrdC50cmFpbC5wdXNoKHsgeDogcGt0LngsIHk6IHBrdC55LCBhbHBoYTogMC45IH0pO1xuICAgICAgaWYgKHBrdC50cmFpbC5sZW5ndGggPiAxNCkgcGt0LnRyYWlsLnNoaWZ0KCk7XG4gICAgICBmb3IgKGNvbnN0IHB0IG9mIHBrdC50cmFpbCkge1xuICAgICAgICBwdC5hbHBoYSA9IE1hdGgubWF4KDAsIHB0LmFscGhhIC0gZHQgKiAyLjQpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBoYXphcmQgb24gY3VycmVudCB0aWxlXG4gICAgICBjb25zdCBhY3RpdmVUaWxlWCA9IHBrdC5wcm9ncmVzcyA8IDAuNSA/IHBrdC5mcm9tWCA6IHBrdC50b1g7XG4gICAgICBjb25zdCBhY3RpdmVUaWxlWSA9IHBrdC5wcm9ncmVzcyA8IDAuNSA/IHBrdC5mcm9tWSA6IHBrdC50b1k7XG4gICAgICBjb25zdCBhY3RpdmVUaWxlID0gdGhpcy5nZXRUaWxlKGFjdGl2ZVRpbGVYLCBhY3RpdmVUaWxlWSk7XG5cbiAgICAgIGlmIChhY3RpdmVUaWxlKSB7XG4gICAgICAgIGlmICh0aGlzLmlzVGlsZUV4cG9zZWRUb0d1YXJkKGFjdGl2ZVRpbGUpKSB7XG4gICAgICAgICAgcGt0LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgYWN0aXZlVGlsZS5hbGVydEZsYXNoID0gMTtcbiAgICAgICAgICB0aGlzLmZsYXNoQWRqYWNlbnRHdWFyZHMoYWN0aXZlVGlsZS54LCBhY3RpdmVUaWxlLnkpO1xuICAgICAgICAgIHRoaXMubGFzdEZhaWxSZWFzb24gPVxuICAgICAgICAgICAgJ0NvbG9ueSBHdWFyZCBkZXRlY3RlZCBpbmZlY3RlZCBob3N0ISBSb3V0ZSB0aHJvdWdoIEZvbGlhZ2Ugb3IgYXBwbHkgU3RlYWx0aCBOZXVyb3RveGluLic7XG4gICAgICAgICAgdGhpcy5sYXN0RmFpbFRpbGUgPSB7IHg6IGFjdGl2ZVRpbGUueCwgeTogYWN0aXZlVGlsZS55IH07XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25HdWFyZEFsZXJ0Py4oYWN0aXZlVGlsZSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5zdG9ybUFjdGl2ZSAmJiB0aGlzLmlzVGlsZUV4cG9zZWRUb1N0b3JtKGFjdGl2ZVRpbGUpKSB7XG4gICAgICAgICAgcGt0LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgYWN0aXZlVGlsZS53YXNoRmxhc2ggPSAxO1xuICAgICAgICAgIHRoaXMubGFzdEZhaWxSZWFzb24gPVxuICAgICAgICAgICAgJ1JhaW5zdG9ybSB3YXNoZWQgYXdheSBleHBvc2VkIHNwb3JlcyEgVXNlIEZvbGlhZ2UsIENhbm9weSBCcmlkZ2VzLCBvciBTdG9ybS1Qcm9vZiBNeWNlbGl1bS4nO1xuICAgICAgICAgIHRoaXMubGFzdEZhaWxUaWxlID0geyB4OiBhY3RpdmVUaWxlLngsIHk6IGFjdGl2ZVRpbGUueSB9O1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3Rvcm1XYXNoPy4oYWN0aXZlVGlsZSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSGFuZGxlIGJhY2t1cCBob3N0IHJvdXRpbmcgZGVsYXlcbiAgICAgIGlmIChwa3QuZGVsYXlSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHBrdC5kZWxheVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHBrdC5kZWxheVJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHBrdC5wcm9ncmVzcyArPSBzcGVlZCAqIGR0O1xuXG4gICAgICBpZiAocGt0LnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgcGt0LnggPSBwa3QudG9YO1xuICAgICAgICBwa3QueSA9IHBrdC50b1k7XG4gICAgICAgIHBrdC5wcm9ncmVzcyA9IDA7XG5cbiAgICAgICAgY29uc3QgYXJyaXZlZCA9IHRoaXMuZ2V0VGlsZShwa3QudG9YLCBwa3QudG9ZKTtcbiAgICAgICAgaWYgKCFhcnJpdmVkKSB7XG4gICAgICAgICAgcGt0LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBhcnJpdmVkLnZpc2l0ZWQgPSB0cnVlO1xuICAgICAgICBjb25zdCBhcnJpdmVkS2V5ID0gYCR7YXJyaXZlZC54fSwke2Fycml2ZWQueX1gO1xuICAgICAgICBwa3QudmlzaXRlZENlbGxzLmFkZChhcnJpdmVkS2V5KTtcblxuICAgICAgICAvLyBDaGVjayBndWFyZC9zdG9ybSBpbW1lZGlhdGVseSB1cG9uIGVudGVyaW5nIGFycml2ZWQgdGlsZVxuICAgICAgICBpZiAodGhpcy5pc1RpbGVFeHBvc2VkVG9HdWFyZChhcnJpdmVkKSkge1xuICAgICAgICAgIHBrdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIGFycml2ZWQuYWxlcnRGbGFzaCA9IDE7XG4gICAgICAgICAgdGhpcy5mbGFzaEFkamFjZW50R3VhcmRzKGFycml2ZWQueCwgYXJyaXZlZC55KTtcbiAgICAgICAgICB0aGlzLmxhc3RGYWlsUmVhc29uID1cbiAgICAgICAgICAgICdDb2xvbnkgR3VhcmQgZGV0ZWN0ZWQgaW5mZWN0ZWQgaG9zdCEgUm91dGUgdGhyb3VnaCBGb2xpYWdlIG9yIGFwcGx5IFN0ZWFsdGggTmV1cm90b3hpbi4nO1xuICAgICAgICAgIHRoaXMubGFzdEZhaWxUaWxlID0geyB4OiBhcnJpdmVkLngsIHk6IGFycml2ZWQueSB9O1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR3VhcmRBbGVydD8uKGFycml2ZWQpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuc3Rvcm1BY3RpdmUgJiYgdGhpcy5pc1RpbGVFeHBvc2VkVG9TdG9ybShhcnJpdmVkKSkge1xuICAgICAgICAgIHBrdC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIGFycml2ZWQud2FzaEZsYXNoID0gMTtcbiAgICAgICAgICB0aGlzLmxhc3RGYWlsUmVhc29uID1cbiAgICAgICAgICAgICdSYWluc3Rvcm0gd2FzaGVkIGF3YXkgZXhwb3NlZCBzcG9yZXMhIFVzZSBGb2xpYWdlLCBDYW5vcHkgQnJpZGdlcywgb3IgU3Rvcm0tUHJvb2YgTXljZWxpdW0uJztcbiAgICAgICAgICB0aGlzLmxhc3RGYWlsVGlsZSA9IHsgeDogYXJyaXZlZC54LCB5OiBhcnJpdmVkLnkgfTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0b3JtV2FzaD8uKGFycml2ZWQpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGFycml2ZWQua2luZCA9PT0gJ2hvc3QnICYmIGFycml2ZWQucmVxdWlyZWRIb3N0KSB7XG4gICAgICAgICAgaWYgKCFwa3QudmlzaXRlZEhvc3RzLmhhcyhhcnJpdmVkS2V5KSkge1xuICAgICAgICAgICAgcGt0LnZpc2l0ZWRIb3N0cy5hZGQoYXJyaXZlZEtleSk7XG4gICAgICAgICAgICB0aGlzLmhpamFja2VkSG9zdHMgPSBNYXRoLm1heCh0aGlzLmhpamFja2VkSG9zdHMsIHBrdC52aXNpdGVkSG9zdHMuc2l6ZSk7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkhvc3RIaWphY2s/LihhcnJpdmVkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoYXJyaXZlZC5raW5kID09PSAnYmFja3VwX2hvc3QnKSB7XG4gICAgICAgICAgcGt0LmRlbGF5UmVtYWluaW5nID0gYXJyaXZlZC5kZWxheVNlY29uZHMgPz8gMi41O1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSG9zdEhpamFjaz8uKGFycml2ZWQpO1xuICAgICAgICB9IGVsc2UgaWYgKGFycml2ZWQua2luZCA9PT0gJ3RhcmdldCcpIHtcbiAgICAgICAgICBpZiAocGt0LnZpc2l0ZWRIb3N0cy5zaXplID49IHRoaXMucmVxdWlyZWRIb3N0cykge1xuICAgICAgICAgICAgcGt0LnJlYWNoZWRUYXJnZXQgPSB0cnVlO1xuICAgICAgICAgICAgcGt0LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnBoYXNlID0gJ3dvbic7XG4gICAgICAgICAgICBpZiAodGhpcy5zdG9ybUFjdGl2ZSkge1xuICAgICAgICAgICAgICB0aGlzLnN0b3JtQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3Rvcm1DaGFuZ2U/LihmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbldpbj8uKHRoaXMuZWxhcHNlZCk7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5nZXRSZXN1bHQoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcGt0LmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLmxhc3RGYWlsUmVhc29uID0gYFJlYWNoZWQgJHthcnJpdmVkLmhvc3RMYWJlbCA/PyAnRmluYWwgSG9zdCd9IGJlZm9yZSBoaWphY2tpbmcgYWxsIHJlcXVpcmVkIGludGVybWVkaWF0ZSBob3N0cyAoJHtwa3QudmlzaXRlZEhvc3RzLnNpemV9LyR7dGhpcy5yZXF1aXJlZEhvc3RzfSkhYDtcbiAgICAgICAgICAgIHRoaXMubGFzdEZhaWxUaWxlID0geyB4OiBhcnJpdmVkLngsIHk6IGFycml2ZWQueSB9O1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUHVsc2VTdGVwPy4oKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENvbnRpbnVlIHRvIHVudmlzaXRlZCBjb25uZWN0ZWQgbmVpZ2hib3JzXG4gICAgICAgIGNvbnN0IG5leHRUaWxlcyA9IHRoaXMuZ2V0Q29ubmVjdGVkTmVpZ2hib3JzKGFycml2ZWQpLmZpbHRlcihcbiAgICAgICAgICAobikgPT4gIXBrdC52aXNpdGVkQ2VsbHMuaGFzKGAke24ueH0sJHtuLnl9YCksXG4gICAgICAgICk7XG5cbiAgICAgICAgaWYgKG5leHRUaWxlcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICBwa3QuYWxpdmUgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoIXRoaXMubGFzdEZhaWxSZWFzb24pIHtcbiAgICAgICAgICAgIHRoaXMubGFzdEZhaWxSZWFzb24gPSAnU3BvcmUgcGF0aHdheSBkZWFkLWVuZGVkISBDb21wbGV0ZSB0aGUgcm91dGUgdG8gdGhlIEZpbmFsIEhvc3QuJztcbiAgICAgICAgICAgIHRoaXMubGFzdEZhaWxUaWxlID0geyB4OiBhcnJpdmVkLngsIHk6IGFycml2ZWQueSB9O1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXVzZSBjdXJyZW50IHBhY2tldCBmb3IgZmlyc3QgYnJhbmNoLCBjbG9uZSBmb3IgYWRkaXRpb25hbCBicmFuY2hlc1xuICAgICAgICAgIGNvbnN0IGZpcnN0ID0gbmV4dFRpbGVzWzBdO1xuICAgICAgICAgIHBrdC5mcm9tWCA9IGFycml2ZWQueDtcbiAgICAgICAgICBwa3QuZnJvbVkgPSBhcnJpdmVkLnk7XG4gICAgICAgICAgcGt0LnRvWCA9IGZpcnN0Lng7XG4gICAgICAgICAgcGt0LnRvWSA9IGZpcnN0Lnk7XG5cbiAgICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IG5leHRUaWxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYnJhbmNoID0gbmV4dFRpbGVzW2ldO1xuICAgICAgICAgICAgbmV3bHlTcGF3bmVkLnB1c2goe1xuICAgICAgICAgICAgICBpZDogdGhpcy5uZXh0UGFja2V0SWQrKyxcbiAgICAgICAgICAgICAgeDogYXJyaXZlZC54LFxuICAgICAgICAgICAgICB5OiBhcnJpdmVkLnksXG4gICAgICAgICAgICAgIGZyb21YOiBhcnJpdmVkLngsXG4gICAgICAgICAgICAgIGZyb21ZOiBhcnJpdmVkLnksXG4gICAgICAgICAgICAgIHRvWDogYnJhbmNoLngsXG4gICAgICAgICAgICAgIHRvWTogYnJhbmNoLnksXG4gICAgICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgICAgICBkZWxheVJlbWFpbmluZzogcGt0LmRlbGF5UmVtYWluaW5nLFxuICAgICAgICAgICAgICBhbGl2ZTogdHJ1ZSxcbiAgICAgICAgICAgICAgcmVhY2hlZFRhcmdldDogZmFsc2UsXG4gICAgICAgICAgICAgIHZpc2l0ZWRIb3N0czogbmV3IFNldChwa3QudmlzaXRlZEhvc3RzKSxcbiAgICAgICAgICAgICAgdmlzaXRlZENlbGxzOiBuZXcgU2V0KHBrdC52aXNpdGVkQ2VsbHMpLFxuICAgICAgICAgICAgICB0cmFpbDogW10sXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBrdC54ID0gcGt0LmZyb21YICsgKHBrdC50b1ggLSBwa3QuZnJvbVgpICogcGt0LnByb2dyZXNzO1xuICAgICAgICBwa3QueSA9IHBrdC5mcm9tWSArIChwa3QudG9ZIC0gcGt0LmZyb21ZKSAqIHBrdC5wcm9ncmVzcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAobmV3bHlTcGF3bmVkLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMucGFja2V0cy5wdXNoKC4uLm5ld2x5U3Bhd25lZCk7XG4gICAgfVxuXG4gICAgLy8gVGltZSBsaW1pdCBjaGVja1xuICAgIGlmICh0aGlzLmVsYXBzZWQgPj0gdGhpcy5sZXZlbC50aW1lTGltaXQpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAnZmFpbGVkJztcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9ICdTcG9yZSB2aXRhbGl0eSBleHBpcmVkIGJlZm9yZSBjb21wbGV0aW5nIHRoZSBsaWZlIGN5Y2xlISc7XG4gICAgICB0aGlzLmZhaWxUaWxlID0gbnVsbDtcbiAgICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdG9ybUNoYW5nZT8uKGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmFpbD8uKHRoaXMuZmFpbFJlYXNvbik7XG4gICAgICByZXR1cm4gdGhpcy5nZXRSZXN1bHQoKTtcbiAgICB9XG5cbiAgICAvLyBBbGwgcGFja2V0cyBkZWFkIGNoZWNrXG4gICAgY29uc3QgYW55QWxpdmUgPSB0aGlzLnBhY2tldHMuc29tZSgocCkgPT4gcC5hbGl2ZSk7XG4gICAgaWYgKCFhbnlBbGl2ZSkge1xuICAgICAgdGhpcy5waGFzZSA9ICdmYWlsZWQnO1xuICAgICAgdGhpcy5mYWlsUmVhc29uID1cbiAgICAgICAgdGhpcy5sYXN0RmFpbFJlYXNvbiB8fCAnU3BvcmUgcHVsc2UgZGlzc2lwYXRlZCBiZWZvcmUgcmVhY2hpbmcgdGhlIEZpbmFsIEhvc3QuJztcbiAgICAgIHRoaXMuZmFpbFRpbGUgPSB0aGlzLmxhc3RGYWlsVGlsZTtcbiAgICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3Rvcm1BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdG9ybUNoYW5nZT8uKGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmFpbD8uKHRoaXMuZmFpbFJlYXNvbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuZ2V0UmVzdWx0KCk7XG4gIH1cblxuICBwcml2YXRlIGZsYXNoQWRqYWNlbnRHdWFyZHMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkaXJzOiBEaXJlY3Rpb25bXSA9IFswLCAxLCAyLCAzXTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgZGlycykge1xuICAgICAgY29uc3QgeyBkeCwgZHkgfSA9IERJUl9ERUxUQVtkXTtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLmdldFRpbGUoeCArIGR4LCB5ICsgZHkpO1xuICAgICAgaWYgKG4gJiYgbi5raW5kID09PSAnZ3VhcmQnKSB7XG4gICAgICAgIG4uYWxlcnRGbGFzaCA9IDE7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldE5leHRTdG9ybUluKCk6IG51bWJlciB8IG51bGwge1xuICAgIGlmICh0aGlzLmxldmVsLnN0b3Jtcy5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIGlmICh0aGlzLnN0b3JtQWN0aXZlKSByZXR1cm4gMDtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5sZXZlbC5zdG9ybXMpIHtcbiAgICAgIGlmICh3LnN0YXJ0ID4gdGhpcy5lbGFwc2VkKSB7XG4gICAgICAgIHJldHVybiBNYXRoLm1heCgwLCB3LnN0YXJ0IC0gdGhpcy5lbGFwc2VkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgZ2V0UmVzdWx0KCk6IFNpbVJlc3VsdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgZWxhcHNlZDogdGhpcy5lbGFwc2VkLFxuICAgICAgc3Rvcm1BY3RpdmU6IHRoaXMuc3Rvcm1BY3RpdmUsXG4gICAgICBuZXh0U3Rvcm1JbjogdGhpcy5nZXROZXh0U3Rvcm1JbigpLFxuICAgICAgaGlqYWNrZWRIb3N0czogdGhpcy5oaWphY2tlZEhvc3RzLFxuICAgICAgcmVxdWlyZWRIb3N0czogdGhpcy5yZXF1aXJlZEhvc3RzLFxuICAgICAgZmFpbFJlYXNvbjogdGhpcy5mYWlsUmVhc29uLFxuICAgICAgZmFpbFRpbGU6IHRoaXMuZmFpbFRpbGUsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRGlyZWN0aW9uLCBIb3N0U3BlY2llcywgTXV0YXRpb25Ub29sSWQsIFRpbGVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgRElSX0RFTFRBLCBnZXRPcGVuUG9ydHMsIHR5cGUgTGV2ZWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuaW50ZXJmYWNlIEFtYmllbnRTcG9yZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGh1ZTogJ3Zpb2xldCcgfCAnZW1lcmFsZCc7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCb2FyZE1ldHJpY3Mge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgdGlsZVNpemU6IG51bWJlcjtcbiAgYm9hcmRXOiBudW1iZXI7XG4gIGJvYXJkSDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRm9yZXN0Qm9hcmRSZW5kZXJlciB7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYW1iaWVudFNwb3JlczogQW1iaWVudFNwb3JlW10gPSBbXTtcbiAgcHJpdmF0ZSByYWluRHJvcHM6IFJhaW5Ecm9wW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwdWJsaWMgbWV0cmljczogQm9hcmRNZXRyaWNzID0ge1xuICAgIG9yaWdpblg6IDAsXG4gICAgb3JpZ2luWTogMCxcbiAgICB0aWxlU2l6ZTogNjQsXG4gICAgYm9hcmRXOiAzODQsXG4gICAgYm9hcmRIOiAzMjAsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgaW1nLnNyYyA9ICdhc3NldHMvYmdfZm9yZXN0X2Zsb29yLnBuZyc7XG4gICAgdGhpcy5iZ0ltYWdlID0gaW1nO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLmFtYmllbnRTcG9yZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAxMixcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAxLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgICBodWU6IE1hdGgucmFuZG9tKCkgPCAwLjYyID8gJ3Zpb2xldCcgOiAnZW1lcmFsZCcsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDExMDsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgbGVuOiAxNiArIE1hdGgucmFuZG9tKCkgKiAyMixcbiAgICAgICAgc3BlZWQ6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAwLjksXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZU1ldHJpY3MoXG4gICAgdmlld1c6IG51bWJlcixcbiAgICB2aWV3SDogbnVtYmVyLFxuICAgIGNvbHM6IG51bWJlcixcbiAgICByb3dzOiBudW1iZXIsXG4gICAgdG9wSW5zZXQ6IG51bWJlcixcbiAgICBib3R0b21JbnNldDogbnVtYmVyLFxuICApOiBCb2FyZE1ldHJpY3Mge1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxOCwgdmlld1cgKiAwLjA0KTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxNjAsIHZpZXdXIC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgdmlld0ggLSB0b3BJbnNldCAtIGJvdHRvbUluc2V0KTtcbiAgICBjb25zdCB0aWxlU2l6ZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXIC8gY29scywgYXZhaWxIIC8gcm93cywgMTA4KSk7XG4gICAgY29uc3QgYm9hcmRXID0gdGlsZVNpemUgKiBjb2xzO1xuICAgIGNvbnN0IGJvYXJkSCA9IHRpbGVTaXplICogcm93cztcbiAgICBjb25zdCBvcmlnaW5YID0gTWF0aC5mbG9vcigodmlld1cgLSBib2FyZFcpIC8gMik7XG4gICAgY29uc3Qgb3JpZ2luWSA9IE1hdGguZmxvb3IodG9wSW5zZXQgKyAoYXZhaWxIIC0gYm9hcmRIKSAvIDIpO1xuXG4gICAgdGhpcy5tZXRyaWNzID0geyBvcmlnaW5YLCBvcmlnaW5ZLCB0aWxlU2l6ZSwgYm9hcmRXLCBib2FyZEggfTtcbiAgICByZXR1cm4gdGhpcy5tZXRyaWNzO1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvR3JpZChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlciwgY29sczogbnVtYmVyLCByb3dzOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIHRpbGVTaXplIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgZ3ggPSBNYXRoLmZsb29yKChjbGllbnRYIC0gb3JpZ2luWCkgLyB0aWxlU2l6ZSk7XG4gICAgY29uc3QgZ3kgPSBNYXRoLmZsb29yKChjbGllbnRZIC0gb3JpZ2luWSkgLyB0aWxlU2l6ZSk7XG4gICAgaWYgKGd4IDwgMCB8fCBneCA+PSBjb2xzIHx8IGd5IDwgMCB8fCBneSA+PSByb3dzKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyB4OiBneCwgeTogZ3kgfTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdmlld1c6IG51bWJlcixcbiAgICB2aWV3SDogbnVtYmVyLFxuICAgIHNpbTogTGV2ZWxTaW11bGF0aW9uLFxuICAgIGR0OiBudW1iZXIsXG4gICAgaG92ZXJDZWxsOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsLFxuICAgIGN1cnNvckNlbGw6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwsXG4gICAgc2VsZWN0ZWRUb29sOiBNdXRhdGlvblRvb2xJZCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBmb3Jlc3QgZmxvb3JcbiAgICB0aGlzLmRyYXdCYWNrZ3JvdW5kKGN0eCwgdmlld1csIHZpZXdILCBzaW0uc3Rvcm1BY3RpdmUpO1xuXG4gICAgLy8gMi4gQW1iaWVudCBkcmlmdGluZyBzcG9yZXNcbiAgICB0aGlzLmRyYXdBbWJpZW50U3BvcmVzKGN0eCwgdmlld1csIHZpZXdILCBkdCk7XG5cbiAgICAvLyAzLiBCb2FyZCBjb250YWluZXIgcGxhdGVcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIHRpbGVTaXplLCBib2FyZFcsIGJvYXJkSCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcGFkID0gMTI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBvcmlnaW5YIC0gcGFkLCBvcmlnaW5ZIC0gcGFkLCBib2FyZFcgKyBwYWQgKiAyLCBib2FyZEggKyBwYWQgKiAyLCAxNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDE1LCAxMSwgMC44MCknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaW0uc3Rvcm1BY3RpdmVcbiAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjU1KSdcbiAgICAgIDogJ3JnYmEoMzQsIDIxMSwgMTM4LCAwLjM0KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIGNvcm5lciBiaW8tdGVjaCBhY2NlbnRzXG4gICAgdGhpcy5kcmF3Q29ybmVyQnJhY2tldHMoY3R4LCBvcmlnaW5YIC0gcGFkLCBvcmlnaW5ZIC0gcGFkLCBib2FyZFcgKyBwYWQgKiAyLCBib2FyZEggKyBwYWQgKiAyLCBzaW0uc3Rvcm1BY3RpdmUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBEcmF3IGdyaWQgdGlsZXNcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHNpbS5sZXZlbC5yb3dzOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgc2ltLmxldmVsLmNvbHM7IHgrKykge1xuICAgICAgICBjb25zdCB0aWxlID0gc2ltLmdyaWRbeV1beF07XG4gICAgICAgIGNvbnN0IHB4ID0gb3JpZ2luWCArIHggKiB0aWxlU2l6ZTtcbiAgICAgICAgY29uc3QgcHkgPSBvcmlnaW5ZICsgeSAqIHRpbGVTaXplO1xuICAgICAgICBjb25zdCBpc0hvdmVyZWQgPVxuICAgICAgICAgIChob3ZlckNlbGwgJiYgaG92ZXJDZWxsLnggPT09IHggJiYgaG92ZXJDZWxsLnkgPT09IHkpIHx8XG4gICAgICAgICAgKGN1cnNvckNlbGwgJiYgY3Vyc29yQ2VsbC54ID09PSB4ICYmIGN1cnNvckNlbGwueSA9PT0geSk7XG4gICAgICAgIHRoaXMuZHJhd1RpbGUoY3R4LCB0aWxlLCBweCwgcHksIHRpbGVTaXplLCBzaW0sIEJvb2xlYW4oaXNIb3ZlcmVkKSwgc2VsZWN0ZWRUb29sKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBEcmF3IENvbG9ueSBHdWFyZCByYWRhciBzd2VlcCBvdmVybGF5XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCBzaW0ubGV2ZWwucm93czsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHNpbS5sZXZlbC5jb2xzOyB4KyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHNpbS5ncmlkW3ldW3hdO1xuICAgICAgICBpZiAodGlsZS5raW5kID09PSAnZ3VhcmQnKSB7XG4gICAgICAgICAgdGhpcy5kcmF3R3VhcmRSYWRhcihjdHgsIG9yaWdpblggKyB4ICogdGlsZVNpemUsIG9yaWdpblkgKyB5ICogdGlsZVNpemUsIHRpbGVTaXplLCB0aWxlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIERyYXcgdHJhdmVsaW5nIGJpb2x1bWluZXNjZW50IHNwb3JlIHBhY2tldHNcbiAgICB0aGlzLmRyYXdTcG9yZVBhY2tldHMoY3R4LCBzaW0pO1xuXG4gICAgLy8gNy4gUmFpbnN0b3JtIHdlYXRoZXIgbGF5ZXJcbiAgICBpZiAoc2ltLnN0b3JtQWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdSYWluc3Rvcm0oY3R4LCB2aWV3Vywgdmlld0gsIGR0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZ3JvdW5kKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3Rvcm1BY3RpdmU6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA1MTIwZCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKHRoaXMuYmdMb2FkZWQgJiYgdGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCBpdyA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggfHwgMTtcbiAgICAgIGNvbnN0IGloID0gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQgfHwgMTtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIGl3LCBoIC8gaWgpO1xuICAgICAgY29uc3QgZHcgPSBpdyAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpaCAqIHNjYWxlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNTI7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgKHcgLSBkdykgLyAyLCAoaCAtIGRoKSAvIDIsIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIERlZXAgZm9yZXN0LWZsb29yIGF0bW9zcGhlcmljIHZpZ25ldHRlXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC41LCBNYXRoLm1pbih3LCBoKSAqIDAuMTUsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgaWYgKHN0b3JtQWN0aXZlKSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg2LCAyNiwgMzQsIDAuMzUpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyLCAxMCwgMTgsIDAuODUpJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDYsIDI0LCAxOCwgMC4yOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMsIDEwLCA4LCAwLjgyKScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbWJpZW50U3BvcmVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYW1iaWVudFNwb3Jlcykge1xuICAgICAgcy54ID0gKHMueCArIHMudnggKiBkdCArIDEpICUgMTtcbiAgICAgIHMueSA9IChzLnkgKyBzLnZ5ICogZHQgKyAxKSAlIDE7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMzUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgcy5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID1cbiAgICAgICAgcy5odWUgPT09ICd2aW9sZXQnXG4gICAgICAgICAgPyBgcmdiYSgyMTcsIDcwLCAyMzksICR7cHVsc2UgKiAwLjU1fSlgXG4gICAgICAgICAgOiBgcmdiYSg0NiwgMjI5LCAxNTcsICR7cHVsc2UgKiAwLjQ1fSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB3LCBzLnkgKiBoLCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3JuZXJCcmFja2V0cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3Rvcm06IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxlbiA9IDE4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0b3JtID8gJyMzOGJkZjgnIDogJyNlODc5ZjknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFt4LCB5LCAxLCAxXSxcbiAgICAgIFt4ICsgdywgeSwgLTEsIDFdLFxuICAgICAgW3gsIHkgKyBoLCAxLCAtMV0sXG4gICAgICBbeCArIHcsIHkgKyBoLCAtMSwgLTFdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbY3gsIGN5LCBzeCwgc3ldIG9mIGNvcm5lcnMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5ICsgc3kgKiBsZW4pO1xuICAgICAgY3R4LmxpbmVUbyhjeCwgY3kpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHN4ICogbGVuLCBjeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGlsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0aWxlOiBUaWxlU3RhdGUsXG4gICAgcHg6IG51bWJlcixcbiAgICBweTogbnVtYmVyLFxuICAgIHNpemU6IG51bWJlcixcbiAgICBzaW06IExldmVsU2ltdWxhdGlvbixcbiAgICBpc0hvdmVyZWQ6IGJvb2xlYW4sXG4gICAgc2VsZWN0ZWRUb29sOiBNdXRhdGlvblRvb2xJZCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaW5zZXQgPSAzO1xuICAgIGNvbnN0IHR4ID0gcHggKyBpbnNldDtcbiAgICBjb25zdCB0eSA9IHB5ICsgaW5zZXQ7XG4gICAgY29uc3QgdHMgPSBzaXplIC0gaW5zZXQgKiAyO1xuICAgIGNvbnN0IGN4ID0gcHggKyBzaXplIC8gMjtcbiAgICBjb25zdCBjeSA9IHB5ICsgc2l6ZSAvIDI7XG5cbiAgICAvLyBCYXNlIGNlbGwgcGxhdGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdHgsIHR5LCB0cywgdHMsIDkpO1xuXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ2VtcHR5Jykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDI0LCAxOCwgMC4zMiknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI2LCA3NCwgNTYsIDAuMjApJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGlsZS5raW5kID09PSAnZ2FwJykge1xuICAgICAgdGhpcy5kcmF3R2FwVGlsZShjdHgsIHRpbGUsIHR4LCB0eSwgdHMsIGN4LCBjeSwgaXNIb3ZlcmVkLCBzZWxlY3RlZFRvb2wpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUaWxlIGJhY2tncm91bmQgZmlsbFxuICAgIGlmICh0aWxlLmZvbGlhZ2UpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgNDgsIDMzLCAwLjg1KSc7XG4gICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdndWFyZCcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0MiwgMTYsIDE2LCAwLjgyKSc7XG4gICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdzb3VyY2UnIHx8IHRpbGUua2luZCA9PT0gJ3RhcmdldCcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNCwgMTIsIDM4LCAwLjg4KSc7XG4gICAgfSBlbHNlIGlmICh0aWxlLmtpbmQgPT09ICdob3N0JyB8fCB0aWxlLmtpbmQgPT09ICdiYWNrdXBfaG9zdCcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMzIsIDI4LCAwLjg4KSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMCwgMjksIDIyLCAwLjc4KSc7XG4gICAgfVxuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBEYW5nZXIgaGlnaGxpZ2h0IGlmIGV4cG9zZWQgdG8gQ29sb255IEd1YXJkXG4gICAgY29uc3QgZ3VhcmRFeHBvc2VkID0gc2ltLmlzVGlsZUV4cG9zZWRUb0d1YXJkKHRpbGUpO1xuICAgIGlmIChndWFyZEV4cG9zZWQpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA0LjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzOSwgNjgsIDY4LCAkezAuMTQgKiBwdWxzZX0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDUsIDE1OCwgMTEsICR7MC41NSArIDAuMzUgKiBwdWxzZX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIGlmICh0aWxlLmZvbGlhZ2UpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ2LCAyMjksIDE1NywgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGlsZS5jb25uZWN0ZWRcbiAgICAgICAgPyAncmdiYSgyMTcsIDcwLCAyMzksIDAuNDUpJ1xuICAgICAgICA6ICdyZ2JhKDM0LCAxMjAsIDg4LCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIERlbnNlIEZvbGlhZ2UgZmVybiBhcnR3b3JrIHVuZGVybmVhdGggcGlwZXNcbiAgICBpZiAodGlsZS5mb2xpYWdlKSB7XG4gICAgICB0aGlzLmRyYXdGb2xpYWdlTW90aWYoY3R4LCB0eCwgdHksIHRzKTtcbiAgICB9XG5cbiAgICAvLyBIb3ZlciAvIHNlbGVjdGlvbiBhZmZvcmRhbmNlXG4gICAgaWYgKGlzSG92ZXJlZCkge1xuICAgICAgY29uc3QgY2FuVXNlID0gdGhpcy5jYW5JbnRlcmFjdFdpdGhUaWxlKHRpbGUsIHNlbGVjdGVkVG9vbCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjYW5Vc2UgPyAnI2YwYWJmYycgOiAncmdiYSgyNTUsMjU1LDI1NSwwLjI4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gY2FuVXNlID8gMi40IDogMS41O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB0eCArIDEsIHR5ICsgMSwgdHMgLSAyLCB0cyAtIDIsIDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgcGlwZSAvIG5ldXJhbCBjb25kdWl0XG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ3BpcGUnIHx8IHRpbGUua2luZCA9PT0gJ3NvdXJjZScgfHwgdGlsZS5raW5kID09PSAnaG9zdCcgfHwgdGlsZS5raW5kID09PSAnYmFja3VwX2hvc3QnIHx8IHRpbGUua2luZCA9PT0gJ3RhcmdldCcpIHtcbiAgICAgIHRoaXMuZHJhd0NvbmR1aXQoY3R4LCB0aWxlLCBjeCwgY3ksIHNpemUpO1xuICAgIH1cblxuICAgIC8vIERyYXcgbXV0YXRpb24gc2hpZWxkIG92ZXJsYXlzXG4gICAgaWYgKHRpbGUuc3RlYWx0aCkge1xuICAgICAgdGhpcy5kcmF3U3RlYWx0aE92ZXJsYXkoY3R4LCBjeCwgY3ksIHRzKTtcbiAgICB9XG4gICAgaWYgKHRpbGUuc3Rvcm1Qcm9vZikge1xuICAgICAgdGhpcy5kcmF3U3Rvcm1TaGllbGRPdmVybGF5KGN0eCwgY3gsIGN5LCB0cyk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBIb3N0IC8gR3VhcmQgLyBTb3VyY2UgLyBUYXJnZXQgdmVjdG9yIGljb25zXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ2d1YXJkJykge1xuICAgICAgdGhpcy5kcmF3Q29sb255R3VhcmRJY29uKGN0eCwgY3gsIGN5LCB0cywgdGlsZS5hbGVydEZsYXNoKTtcbiAgICB9IGVsc2UgaWYgKHRpbGUuc3BlY2llcykge1xuICAgICAgdGhpcy5kcmF3U3BlY2llc0ljb24oY3R4LCB0aWxlLnNwZWNpZXMsIGN4LCBjeSwgdHMsIHRpbGUpO1xuICAgIH1cblxuICAgIC8vIEd1YXJkIC8gU3Rvcm0gZmFpbHVyZSBmbGFzaGVzXG4gICAgaWYgKHRpbGUuYWxlcnRGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdHgsIHR5LCB0cywgdHMsIDkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIzOSwgNjgsIDY4LCAke3RpbGUuYWxlcnRGbGFzaCAqIDAuNTV9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBpZiAodGlsZS53YXNoRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHR4LCB0eSwgdHMsIHRzLCA5KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSg1NiwgMTg5LCAyNDgsICR7dGlsZS53YXNoRmxhc2ggKiAwLjU1fSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTbWFsbCBzdGF0dXMgYmFkZ2VzIChGb2xpYWdlIC8gR3VhcmQgLyBEZWxheSlcbiAgICBpZiAodGlsZS5mb2xpYWdlICYmIHRpbGUua2luZCA9PT0gJ3BpcGUnKSB7XG4gICAgICB0aGlzLmRyYXdUaW55QmFkZ2UoY3R4LCB0eCArIHRzIC0gMTIsIHR5ICsgMTEsICdGJywgJyMxMGI5ODEnLCAnIzAyMmMyMicpO1xuICAgIH1cbiAgICBpZiAodGlsZS5raW5kID09PSAnYmFja3VwX2hvc3QnICYmIHRpbGUuZGVsYXlTZWNvbmRzKSB7XG4gICAgICB0aGlzLmRyYXdQaWxsVGFnKGN0eCwgY3gsIHR5ICsgdHMgLSA5LCBgKyR7dGlsZS5kZWxheVNlY29uZHMudG9GaXhlZCgxKX1zYCwgJyNmNTllMGInLCAnIzFjMTAwMicpO1xuICAgIH0gZWxzZSBpZiAodGlsZS5ob3N0TGFiZWwgJiYgKHRpbGUua2luZCA9PT0gJ3NvdXJjZScgfHwgdGlsZS5raW5kID09PSAnaG9zdCcgfHwgdGlsZS5raW5kID09PSAndGFyZ2V0JykpIHtcbiAgICAgIGNvbnN0IHNob3J0TGFiZWwgPSB0aWxlLmhvc3RMYWJlbC5yZXBsYWNlKCcgSG9zdCcsICcnKS5yZXBsYWNlKCdTb3VyY2UnLCAnU3JjJyk7XG4gICAgICBjb25zdCBiZyA9IHRpbGUudmlzaXRlZCA/ICcjYTg1NWY3JyA6ICdyZ2JhKDQsIDE4LCAxMywgMC44OCknO1xuICAgICAgY29uc3QgZmcgPSB0aWxlLnZpc2l0ZWQgPyAnI2ZmZmZmZicgOiAnI2E3ZjNkMCc7XG4gICAgICB0aGlzLmRyYXdQaWxsVGFnKGN0eCwgY3gsIHR5ICsgdHMgLSA5LCBzaG9ydExhYmVsLCBiZywgZmcpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGNhbkludGVyYWN0V2l0aFRpbGUodGlsZTogVGlsZVN0YXRlLCB0b29sOiBNdXRhdGlvblRvb2xJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0b29sID09PSAncm90YXRlJykgcmV0dXJuIHRpbGUucm90YXRhYmxlO1xuICAgIGlmICh0b29sID09PSAnY2Fub3B5X2JyaWRnZScpIHJldHVybiB0aWxlLmtpbmQgPT09ICdnYXAnO1xuICAgIGlmICh0b29sID09PSAnc3RlYWx0aF90b3hpbicgfHwgdG9vbCA9PT0gJ3N0b3JtX215Y2VsaXVtJykge1xuICAgICAgcmV0dXJuIHRpbGUua2luZCA9PT0gJ3BpcGUnICYmICF0aWxlLmZvbGlhZ2U7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhcFRpbGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdGlsZTogVGlsZVN0YXRlLFxuICAgIHR4OiBudW1iZXIsXG4gICAgdHk6IG51bWJlcixcbiAgICB0czogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBpc0hvdmVyZWQ6IGJvb2xlYW4sXG4gICAgc2VsZWN0ZWRUb29sOiBNdXRhdGlvblRvb2xJZCxcbiAgKTogdm9pZCB7XG4gICAgLy8gRGVlcCBmb3Jlc3Qgc3RyZWFtL2NoYXNtXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDE4LCAyOCwgMC45MiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIGlzSG92ZXJlZCAmJiBzZWxlY3RlZFRvb2wgPT09ICdjYW5vcHlfYnJpZGdlJ1xuICAgICAgICA/ICcjMzRkMzk5J1xuICAgICAgICA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgJiYgc2VsZWN0ZWRUb29sID09PSAnY2Fub3B5X2JyaWRnZScgPyAyLjQgOiAxLjI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBXYXRlciByaXBwbGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjb25zdCBvZmZzZXQgPSAodGhpcy50aW1lICogMTIpICUgMTQ7XG4gICAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0eCArIDEwLCBjeSArIGkgKiAxMiArIChvZmZzZXQgLSA3KSAqIDAuMik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCwgY3kgKyBpICogMTIgLSA0LCB0eCArIHRzIC0gMTAsIGN5ICsgaSAqIDEyICsgKG9mZnNldCAtIDcpICogMC4yKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBpZiAodGlsZS5icmlkZ2VkKSB7XG4gICAgICAvLyBXb3ZlbiBnbG93aW5nIGVtZXJhbGQgQ2Fub3B5IEJyaWRnZSFcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdHggKyA0LCB0eSArIDQsIHRzIC0gOCwgdHMgLSA4LCA3KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMiwgNjIsIDQyLCAwLjkyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIHRoaXMuZHJhd0ZvbGlhZ2VNb3RpZihjdHgsIHR4ICsgMywgdHkgKyAzLCB0cyAtIDYpO1xuICAgICAgdGhpcy5kcmF3Q29uZHVpdChjdHgsIHRpbGUsIGN4LCBjeSwgdHMgKyA2KTtcbiAgICAgIHRoaXMuZHJhd1RpbnlCYWRnZShjdHgsIHR4ICsgdHMgLSAxMiwgdHkgKyAxMSwgJ0InLCAnIzM0ZDM5OScsICcjMDIyYzIyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjY1KSc7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCg5LCBNYXRoLmZsb29yKHRzICogMC4xNikpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdHQVAnLCBjeCwgY3kpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZvbGlhZ2VNb3RpZihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdHg6IG51bWJlciwgdHk6IG51bWJlciwgdHM6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIyLCAxOTMsIDExNCwgMC4yNCknO1xuICAgIGNvbnN0IHIgPSB0cyAqIDAuMjI7XG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFt0eCArIDgsIHR5ICsgOCwgMC41XSxcbiAgICAgIFt0eCArIHRzIC0gOCwgdHkgKyA4LCAyLjNdLFxuICAgICAgW3R4ICsgOCwgdHkgKyB0cyAtIDgsIC0wLjVdLFxuICAgICAgW3R4ICsgdHMgLSA4LCB0eSArIHRzIC0gOCwgLTIuM10sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtseCwgbHksIGFuZ10gb2YgY29ybmVycykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUobHgsIGx5KTtcbiAgICAgIGN0eC5yb3RhdGUoYW5nKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKHIgKiAwLjQ1LCAwLCByLCByICogMC40MiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25kdWl0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRpbGU6IFRpbGVTdGF0ZSxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2l6ZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBoYWxmID0gc2l6ZSAvIDI7XG4gICAgY29uc3QgYWN0aXZlID0gdGlsZS5jb25uZWN0ZWQ7XG4gICAgY29uc3Qgb3V0ZXJXID0gTWF0aC5tYXgoOCwgc2l6ZSAqIDAuMjIpO1xuICAgIGNvbnN0IGlubmVyVyA9IE1hdGgubWF4KDMuNSwgc2l6ZSAqIDAuMDg1KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuXG4gICAgLy8gRm9yIHJvdGF0YWJsZSBwaXBlcywgdXNlIHNtb290aCB2aXN1YWxSb3RhdGlvbiB3aXRoIGJhc2Ugc2hhcGUhXG4gICAgY29uc3QgZHJhd1BvcnRzID0gKHBvcnRzOiBEaXJlY3Rpb25bXSkgPT4ge1xuICAgICAgLy8gT3V0ZXIgb3JnYW5pYyBteWNlbGlhbCBzaGVhdGhcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY3RpdmUgPyAncmdiYSgxNjgsIDg1LCAyNDcsIDAuNDgpJyA6ICdyZ2JhKDIwLCA2NiwgNTIsIDAuODUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBvdXRlclc7XG4gICAgICBpZiAoYWN0aXZlKSB7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZDk0NmVmJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Ryb2tlUG9ydEdlb21ldHJ5KGN0eCwgcG9ydHMsIGhhbGYpO1xuXG4gICAgICAvLyBJbm5lciBuZW9uLXZpb2xldCAvIG1vc3MgY29yZVxuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBhY3RpdmUgPyA2IDogMDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjdGl2ZSA/ICcjZjBhYmZjJyA6ICcjMmQ3YTYwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpbm5lclc7XG4gICAgICB0aGlzLnN0cm9rZVBvcnRHZW9tZXRyeShjdHgsIHBvcnRzLCBoYWxmKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgYmlvbHVtaW5lc2NlbnQgZmxvdyBkYXNoZXMgd2hlbiBjb25uZWN0ZWRcbiAgICAgIGlmIChhY3RpdmUpIHtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjcyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjgsIGlubmVyVyAqIDAuNDUpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDEwXSk7XG4gICAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLnRpbWUgKiAyODtcbiAgICAgICAgdGhpcy5zdHJva2VQb3J0R2VvbWV0cnkoY3R4LCBwb3J0cywgaGFsZik7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGlmICh0aWxlLmtpbmQgPT09ICdwaXBlJykge1xuICAgICAgY3R4LnJvdGF0ZSh0aWxlLnZpc3VhbFJvdGF0aW9uKTtcbiAgICAgIGNvbnN0IGJhc2VNYXA6IFJlY29yZDxzdHJpbmcsIERpcmVjdGlvbltdPiA9IHtcbiAgICAgICAgc3RyYWlnaHQ6IFsxLCAzXSxcbiAgICAgICAgY29ybmVyOiBbMSwgMl0sXG4gICAgICAgIHRlZTogWzEsIDIsIDNdLFxuICAgICAgICBjcm9zczogWzAsIDEsIDIsIDNdLFxuICAgICAgfTtcbiAgICAgIGNvbnN0IGJhc2VQb3J0cyA9IGJhc2VNYXBbdGlsZS5zaGFwZV0gPz8gW107XG4gICAgICBkcmF3UG9ydHMoYmFzZVBvcnRzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZHJhd1BvcnRzKGdldE9wZW5Qb3J0cyh0aWxlKSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9ydEdlb21ldHJ5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwb3J0czogRGlyZWN0aW9uW10sIGhhbGY6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChwb3J0cy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIC8vIFNtb290aCBjdXJ2ZWQgY29ybmVyIGlmIGV4YWN0bHkgMiBwZXJwZW5kaWN1bGFyIHBvcnRzXG4gICAgaWYgKHBvcnRzLmxlbmd0aCA9PT0gMiAmJiAocG9ydHNbMF0gKyAyKSAlIDQgIT09IHBvcnRzWzFdKSB7XG4gICAgICBjb25zdCBwMCA9IERJUl9ERUxUQVtwb3J0c1swXV07XG4gICAgICBjb25zdCBwMSA9IERJUl9ERUxUQVtwb3J0c1sxXV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAwLmR4ICogaGFsZiwgcDAuZHkgKiBoYWxmKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDAsIDAsIHAxLmR4ICogaGFsZiwgcDEuZHkgKiBoYWxmKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChjb25zdCBkIG9mIHBvcnRzKSB7XG4gICAgICBjb25zdCB7IGR4LCBkeSB9ID0gRElSX0RFTFRBW2RdO1xuICAgICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICAgIGN0eC5saW5lVG8oZHggKiBoYWxmLCBkeSAqIGhhbGYpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGVhbHRoT3ZlcmxheShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgdHM6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgciA9IHRzICogMC4zNjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2MwODRmYyc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2OCwgODUsIDI0NywgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgLyAzKSAqIGkgLSBNYXRoLlBJIC8gNjtcbiAgICAgIGNvbnN0IGh4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICBjb25zdCBoeSA9IGN5ICsgTWF0aC5zaW4oYSkgKiByO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oaHgsIGh5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhoeCwgaHkpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgdGhpcy5kcmF3VGlueUJhZGdlKGN0eCwgY3ggLSB0cyAqIDAuMzQsIGN5IC0gdHMgKiAwLjM0LCAnUycsICcjYzA4NGZjJywgJyMxZTA2MzMnKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3Rvcm1TaGllbGRPdmVybGF5KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCB0cyAqIDAuMzgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICB0aGlzLmRyYXdUaW55QmFkZ2UoY3R4LCBjeCArIHRzICogMC4zNCwgY3kgKyB0cyAqIDAuMzQsICdSJywgJyMzOGJkZjgnLCAnIzA0MWQyZScpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb2xvbnlHdWFyZEljb24oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHRzOiBudW1iZXIsXG4gICAgYWxlcnRGbGFzaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjb25zdCBzID0gdHMgKiAwLjI4O1xuICAgIGNvbnN0IGNvbG9yID0gYWxlcnRGbGFzaCA+IDAuMSA/ICcjZmY2YjZiJyA6ICcjZjU5ZTBiJztcblxuICAgIC8vIFB1bHNpbmcgd2FybmluZyByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjQ1LCAxNTgsIDExLCAkezAuNCArIDAuMyAqIE1hdGguc2luKHRoaXMudGltZSAqIDUpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgdHMgKiAwLjM5LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU29sZGllciBBbnQgc2lsaG91ZXR0ZVxuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMS44O1xuXG4gICAgLy8gTGVnc1xuICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICBmb3IgKGNvbnN0IG9mZnNldCBvZiBbLTAuNDUsIDAsIDAuNDVdKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCBvZmZzZXQgKiBzKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzaWRlICogcyAqIDAuOSwgKG9mZnNldCAtIDAuMTgpICogcyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBYmRvbWVuLCB0aG9yYXgsIGFybW9yZWQgaGVhZFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCBzICogMC41OCwgcyAqIDAuMzgsIHMgKiAwLjQ4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoMCwgMCwgcyAqIDAuMjYsIHMgKiAwLjMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIC1zICogMC41NSwgcyAqIDAuMzQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU2hhcnAgbWFuZGlibGVzXG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLXMgKiAwLjE2LCAtcyAqIDAuOCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLXMgKiAwLjMyLCAtcyAqIDEuMTUsIC1zICogMC4wNSwgLXMgKiAxLjE1KTtcbiAgICBjdHgubW92ZVRvKHMgKiAwLjE2LCAtcyAqIDAuOCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8ocyAqIDAuMzIsIC1zICogMS4xNSwgcyAqIDAuMDUsIC1zICogMS4xNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgdGhpcy5kcmF3UGlsbFRhZyhjdHgsIDAsIHRzICogMC4zOCwgJ0dVQVJEJywgJyM5OTFiMWInLCAnI2ZlZjNjNycpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHdWFyZFJhZGFyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHB4OiBudW1iZXIsXG4gICAgcHk6IG51bWJlcixcbiAgICBzaXplOiBudW1iZXIsXG4gICAgdGlsZTogVGlsZVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHB4ICsgc2l6ZSAvIDI7XG4gICAgY29uc3QgY3kgPSBweSArIHNpemUgLyAyO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGNvbnN0IGFuZ2xlID0gdGhpcy50aW1lICogMS42ICsgdGlsZS54ICogMS4zO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMTApJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICBjdHguYXJjKDAsIDAsIHNpemUgKiAxLjA1LCBhbmdsZSwgYW5nbGUgKyAwLjc1KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlY2llc0ljb24oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc3BlY2llczogSG9zdFNwZWNpZXMsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHRzOiBudW1iZXIsXG4gICAgdGlsZTogVGlsZVN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5IC0gdHMgKiAwLjA1KTtcbiAgICBjb25zdCBzID0gdHMgKiAwLjI4O1xuICAgIGNvbnN0IGhpamFja2VkID0gdGlsZS52aXNpdGVkO1xuXG4gICAgLy8gQmlvbHVtaW5lc2NlbnQgbm9kZSBtZWRhbGxpb25cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCB0cyAqIDAuMzMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaGlqYWNrZWQgPyAncmdiYSgxOTIsIDM4LCAyMTEsIDAuMzYpJyA6ICdyZ2JhKDYsIDI4LCAyMiwgMC45MCknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHNwZWNpZXMgPT09ICdsYXJ2YV9iYWNrdXAnXG4gICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgIDogaGlqYWNrZWRcbiAgICAgICAgICA/ICcjZjBhYmZjJ1xuICAgICAgICAgIDogc3BlY2llcyA9PT0gJ3Nwb3JlX3NvdXJjZScgfHwgc3BlY2llcyA9PT0gJ2Nhbm9weV9sZWFmJyB8fCBzcGVjaWVzID09PSAnZmVsaW5lJ1xuICAgICAgICAgICAgPyAnI2U4NzlmOSdcbiAgICAgICAgICAgIDogJyMzNGQzOTknO1xuICAgIGlmIChoaWphY2tlZCB8fCBzcGVjaWVzID09PSAnc3BvcmVfc291cmNlJyB8fCBzcGVjaWVzID09PSAndGFyZ2V0JyBhcyBuZXZlcikge1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY3R4LnN0cm9rZVN0eWxlO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIGlmIChzcGVjaWVzID09PSAnc3BvcmVfc291cmNlJykge1xuICAgICAgLy8gUHVsc2luZyBDb3JkeWNlcHMgZnJ1aXRpbmcgYm9keVxuICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4xMiAqIE1hdGguc2luKHRoaXMudGltZSAqIDQpO1xuICAgICAgY3R4LnNjYWxlKHB1bHNlLCBwdWxzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlODc5ZjknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBzICogMC41NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjVkMGZlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyA2ICsgdGhpcy50aW1lICogMC41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiBzICogMC41LCBNYXRoLnNpbihhKSAqIHMgKiAwLjUpO1xuICAgICAgICBjdHgubGluZVRvKE1hdGguY29zKGEpICogcyAqIDAuOTUsIE1hdGguc2luKGEpICogcyAqIDAuOTUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzcGVjaWVzID09PSAnYW50Jykge1xuICAgICAgLy8gQ2FycGVudGVyIEFudCBIb3N0XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGlqYWNrZWQgPyAnI2YwYWJmYycgOiAnIzM0ZDM5OSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjdHguZmlsbFN0eWxlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGZvciAoY29uc3Qgb2ZmIG9mIFstMC4zNSwgMC4wNSwgMC40NV0pIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbygwLCBvZmYgKiBzKTtcbiAgICAgICAgICBjdHgubGluZVRvKHNpZGUgKiBzICogMC43OCwgKG9mZiAtIDAuMTIpICogcyk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCBzICogMC40NSwgcyAqIDAuMywgcyAqIDAuNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIC1zICogMC4wNSwgcyAqIDAuMiwgcyAqIDAuMjQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIC1zICogMC40OCwgcyAqIDAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIGlmIChzcGVjaWVzID09PSAncm9kZW50Jykge1xuICAgICAgLy8gU3R5bGl6ZWQgUm9kZW50IHNpbGhvdWV0dGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoaWphY2tlZCA/ICcjZjBhYmZjJyA6ICcjNmVlN2I3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIHMgKiAwLjE1LCBzICogMC40NSwgcyAqIDAuNTgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBSb3VuZCBlYXJzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKC1zICogMC4zNiwgLXMgKiAwLjQyLCBzICogMC4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYyhzICogMC4zNiwgLXMgKiAwLjQyLCBzICogMC4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIFRhaWxcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGN0eC5maWxsU3R5bGU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBzICogMC43Mik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhzICogMC40NSwgcyAqIDEuMCwgcyAqIDAuMTgsIHMgKiAxLjEyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2UgaWYgKHNwZWNpZXMgPT09ICd3YXNwJykge1xuICAgICAgLy8gRW1lcmFsZCBKZXdlbCBXYXNwIHdpdGggc3dlcHQgd2luZ3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoaWphY2tlZCA/ICdyZ2JhKDI0MCwgMTcxLCAyNTIsIDAuNDUpJyA6ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuMzUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKC1zICogMC40OCwgLXMgKiAwLjA4LCBzICogMC41MiwgcyAqIDAuMjIsIC0wLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZShzICogMC40OCwgLXMgKiAwLjA4LCBzICogMC41MiwgcyAqIDAuMjIsIDAuNDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoaWphY2tlZCA/ICcjZTg3OWY5JyA6ICcjMTBiOTgxJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIHMgKiAwLjQ1LCBzICogMC4yMiwgcyAqIDAuNDgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIC1zICogMC4yNSwgcyAqIDAuMjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIGlmIChzcGVjaWVzID09PSAnbGFydmFfYmFja3VwJykge1xuICAgICAgLy8gQW1iZXIgQmFja3VwIEhvc3QgQ29jb29uXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgcyAqIDAuNDQsIHMgKiAwLjY1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3ODM1MGYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGZvciAoY29uc3QgeU9mZiBvZiBbLTAuMjgsIDAsIDAuMjhdKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygtcyAqIDAuMzQsIHlPZmYgKiBzKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC4zNCwgeU9mZiAqIHMpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzcGVjaWVzID09PSAnY2Fub3B5X2xlYWYnKSB7XG4gICAgICAvLyBDYW5vcHkgTGVhZiBEaXNwZXJzYWwgVGFyZ2V0XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGlqYWNrZWQgPyAnI2YwYWJmYycgOiAnIzJlZTU5ZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIC1zICogMC44NSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhzICogMC44NSwgLXMgKiAwLjEsIDAsIHMgKiAwLjgyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1zICogMC44NSwgLXMgKiAwLjEsIDAsIC1zICogMC44NSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwNjRlM2InO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXMgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgcyAqIDAuNzIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAoc3BlY2llcyA9PT0gJ2ZlbGluZScpIHtcbiAgICAgIC8vIFN0eWxpemVkIEZlbGluZSBBcGV4IEhvc3RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoaWphY2tlZCA/ICcjZjBhYmZjJyA6ICcjYzA4NGZjJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgcyAqIDAuMTIsIHMgKiAwLjU2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gUG9pbnRlZCBjYXQgZWFyc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtcyAqIDAuNSwgLXMgKiAwLjE1KTtcbiAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjU4LCAtcyAqIDAuODIpO1xuICAgICAgY3R4LmxpbmVUbygtcyAqIDAuMTIsIC1zICogMC40Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzICogMC41LCAtcyAqIDAuMTUpO1xuICAgICAgY3R4LmxpbmVUbyhzICogMC41OCwgLXMgKiAwLjgyKTtcbiAgICAgIGN0eC5saW5lVG8ocyAqIDAuMTIsIC1zICogMC40Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gR2xvd2luZyBlbWVyYWxkIGV5ZXNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgtcyAqIDAuMjIsIHMgKiAwLjA1LCBzICogMC4xMSwgcyAqIDAuMDcsIDAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmVsbGlwc2UocyAqIDAuMjIsIHMgKiAwLjA1LCBzICogMC4xMSwgcyAqIDAuMDcsIC0wLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nwb3JlUGFja2V0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBMZXZlbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIHRpbGVTaXplIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY3R4LnNhdmUoKTtcblxuICAgIGZvciAoY29uc3QgcGt0IG9mIHNpbS5wYWNrZXRzKSB7XG4gICAgICAvLyBUcmFpbFxuICAgICAgZm9yIChjb25zdCBwdCBvZiBwa3QudHJhaWwpIHtcbiAgICAgICAgaWYgKHB0LmFscGhhIDw9IDAuMDIpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBzeCA9IG9yaWdpblggKyAocHQueCArIDAuNSkgKiB0aWxlU2l6ZTtcbiAgICAgICAgY29uc3Qgc3kgPSBvcmlnaW5ZICsgKHB0LnkgKyAwLjUpICogdGlsZVNpemU7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzIsIDEyMSwgMjQ5LCAke3B0LmFscGhhICogMC40NX0pYDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBzeSwgdGlsZVNpemUgKiAwLjA5ICogcHQuYWxwaGEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFwa3QuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSBvcmlnaW5YICsgKHBrdC54ICsgMC41KSAqIHRpbGVTaXplO1xuICAgICAgY29uc3Qgc3kgPSBvcmlnaW5ZICsgKHBrdC55ICsgMC41KSAqIHRpbGVTaXplO1xuXG4gICAgICAvLyBPdXRlciBiaW9sdW1pbmVzY2VudCBoYWxvXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN4LCBzeSwgMiwgc3gsIHN5LCB0aWxlU2l6ZSAqIDAuMjgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICcjZjBhYmZjJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDE5MiwgMzgsIDIxMSwgMC42NSknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE5MiwgMzgsIDIxMSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHRpbGVTaXplICogMC4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQmFja3VwIGRlbGF5IHByb2dyZXNzIHJpbmcgaWYgd2FpdGluZ1xuICAgICAgaWYgKHBrdC5kZWxheVJlbWFpbmluZyA+IDApIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmYmJmMjQnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc3gsIHN5LCB0aWxlU2l6ZSAqIDAuMjQsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiAocGt0LmRlbGF5UmVtYWluaW5nIC8gMi41KSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFpbnN0b3JtKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0LCAxMTYsIDE0NCwgMC4xNCknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgci54IC09IHIuc3BlZWQgKiBkdCAqIDAuMjQ7XG4gICAgICByLnkgKz0gci5zcGVlZCAqIGR0ICogMS4xO1xuICAgICAgaWYgKHIueSA+IDEuMDUpIHtcbiAgICAgICAgci55ID0gLTAuMDU7XG4gICAgICAgIHIueCA9IE1hdGgucmFuZG9tKCkgKiAxLjI7XG4gICAgICB9XG4gICAgICBpZiAoci54IDwgLTAuMDUpIHtcbiAgICAgICAgci54ID0gMS4wNTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJ4ID0gci54ICogdztcbiAgICAgIGNvbnN0IHJ5ID0gci55ICogaDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHIuYWxwaGE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHJ4LCByeSk7XG4gICAgICBjdHgubGluZVRvKHJ4IC0gci5sZW4gKiAwLjI4LCByeSArIHIubGVuKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpbnlCYWRnZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBiZzogc3RyaW5nLFxuICAgIGZnOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmZztcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCB4LCB5ICsgMC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlsbFRhZyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGJnOiBzdHJpbmcsXG4gICAgZmc6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMubWV0cmljcy50aWxlU2l6ZSA8IDU2ID8gOCA6IDEwO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbih0aGlzLm1ldHJpY3MudGlsZVNpemUgLSA2LCBNYXRoLm1heCgyNiwgY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgOCkpO1xuICAgIGNvbnN0IGggPSBmb250U2l6ZSArIDQ7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoLCA0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgY3gsIGN5ICsgMC41LCB3IC0gNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBGb3Jlc3RCb2FyZFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBMZXZlbFNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBNdXRhdGlvblRvb2xJZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaGVzdFVubG9ja2VkTGV2ZWw6IDAsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIHVubG9ja2VkTXV0YXRpb25zOiBbXSxcbiAgYmVzdFNjb3Jlczoge30sXG4gIHRvdGFsU2NvcmU6IDAsXG59O1xuXG5jbGFzcyBTcG9yZVN5bmFwc2VBcHAge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgcmVuZGVyZXIgPSBuZXcgRm9yZXN0Qm9hcmRSZW5kZXJlcigpO1xuICBwcml2YXRlIHNpbTogTGV2ZWxTaW11bGF0aW9uO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb29sOiBNdXRhdGlvblRvb2xJZCA9ICdyb3RhdGUnO1xuICBwcml2YXRlIGhvdmVyQ2VsbDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3Vyc29yQ2VsbDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lc3RhbXAgPSAwO1xuICBwcml2YXRlIHZpZXdXID0gd2luZG93LmlubmVyV2lkdGg7XG4gIHByaXZhdGUgdmlld0ggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRQb2xsID0gMDtcbiAgcHJpdmF0ZSBsYXN0R3BCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSBlbEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQnKSE7XG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbFdpbk92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZWxMZXZlbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbFN0b3JtUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3Rvcm0tcGlsbCcpITtcbiAgcHJpdmF0ZSBlbFN0b3JtVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdG9ybS12YWwnKSE7XG4gIHByaXZhdGUgZWxUaW1lclZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXItdmFsJykhO1xuICBwcml2YXRlIGVsSG9zdHNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhvc3RzLXZhbCcpITtcbiAgcHJpdmF0ZSBlbFNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gIHByaXZhdGUgZWxPYmplY3RpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZScpITtcblxuICBwcml2YXRlIGJ0blByZXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXByZXYtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlbGVhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbGVhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXlXaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRXaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtZnJvbS13aW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blRvb2xSb3RhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1yb3RhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub29sQnJpZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtYnJpZGdlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9vbFN0ZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zdGVhbHRoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG9vbFN0b3JtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtc3Rvcm0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub29sUmFwaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1yYXBpZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYmFkZ2VCcmlkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtYnJpZGdlJykhO1xuICBwcml2YXRlIGJhZGdlU3RlYWx0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWRnZS1zdGVhbHRoJykhO1xuICBwcml2YXRlIGJhZGdlU3Rvcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2Utc3Rvcm0nKSE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICBjb25zdCBjb250ZXh0ID0gdGhpcy5jYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHRocm93IG5ldyBFcnJvcignMkQgY2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLnNpbSA9IHRoaXMuY3JlYXRlU2ltdWxhdGlvbigwKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IFByb21pc2UuYWxsU2V0dGxlZChbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCksXG4gICAgICBzb3VuZC5pbml0KCksXG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKCksXG4gICAgXSk7XG5cbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgc2F2ZV92MTogdGhpcy5zYXZlRGF0YSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcblxuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAgIC4uLnJhdyxcbiAgICAgICAgICBoaWdoZXN0VW5sb2NrZWRMZXZlbDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0VW5sb2NrZWRMZXZlbClcbiAgICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHJhdy5oaWdoZXN0VW5sb2NrZWRMZXZlbCEpKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkTGV2ZWxzKSA/IHJhdy5jb21wbGV0ZWRMZXZlbHMgOiBbXSxcbiAgICAgICAgICB1bmxvY2tlZE11dGF0aW9uczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRNdXRhdGlvbnMpID8gcmF3LnVubG9ja2VkTXV0YXRpb25zIDogW10sXG4gICAgICAgICAgYmVzdFNjb3JlczogcmF3LmJlc3RTY29yZXMgJiYgdHlwZW9mIHJhdy5iZXN0U2NvcmVzID09PSAnb2JqZWN0JyA/IHJhdy5iZXN0U2NvcmVzIDoge30sXG4gICAgICAgICAgdG90YWxTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFNjb3JlKSA/IHJhdy50b3RhbFNjb3JlISA6IDAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnc2F2ZV92MScsIHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaW11bGF0aW9uKGluZGV4OiBudW1iZXIpOiBMZXZlbFNpbXVsYXRpb24ge1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW2luZGV4XTtcbiAgICByZXR1cm4gbmV3IExldmVsU2ltdWxhdGlvbihsZXZlbCwge1xuICAgICAgb25Ib3N0SGlqYWNrOiAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnBsYXlIb3N0SGlqYWNrKCk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgICAgfSxcbiAgICAgIG9uR3VhcmRBbGVydDogKCkgPT4ge1xuICAgICAgICBzb3VuZC5wbGF5R3VhcmRBbGVydCgpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyNSwgMzUsIDI1XSk7XG4gICAgICB9LFxuICAgICAgb25TdG9ybVdhc2g6ICgpID0+IHtcbiAgICAgICAgc291bmQucGxheVN0b3JtV2FzaCgpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDMwKTtcbiAgICAgIH0sXG4gICAgICBvblN0b3JtQ2hhbmdlOiAoYWN0aXZlKSA9PiB7XG4gICAgICAgIHNvdW5kLnNldFJhaW5BbWJpZW5jZShhY3RpdmUpO1xuICAgICAgfSxcbiAgICAgIG9uUHVsc2VTdGVwOiAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnBsYXlQdWxzZVN0ZXAoKTtcbiAgICAgIH0sXG4gICAgICBvbldpbjogKGVsYXBzZWQpID0+IHtcbiAgICAgICAgc291bmQucGxheUxldmVsQ29tcGxldGUoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVMZXZlbFdpbihlbGFwc2VkKTtcbiAgICAgIH0sXG4gICAgICBvbkZhaWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHNvdW5kLnNldFJhaW5BbWJpZW5jZShmYWxzZSk7XG4gICAgdGhpcy5zaW0gPSB0aGlzLmNyZWF0ZVNpbXVsYXRpb24odGhpcy5sZXZlbEluZGV4KTtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9ICdyb3RhdGUnO1xuICAgIHRoaXMuY3Vyc29yQ2VsbCA9IG51bGw7XG4gICAgdGhpcy5lbFdpbk92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTGV2ZWxXaW4oZWxhcHNlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnNpbS5sZXZlbDtcbiAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBsZXZlbC50aW1lTGltaXQgLSBlbGFwc2VkKSAqIDgwKTtcbiAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSBNYXRoLm1heCgxMDAsIDYwMCAtIHRoaXMuc2ltLnJvdGF0aW9ucyAqIDI1KTtcbiAgICBjb25zdCBsZXZlbFNjb3JlID0gNTAwICsgc3BlZWRCb251cyArIGVmZmljaWVuY3lCb251cztcblxuICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW2xldmVsLmlkXSA/PyAwO1xuICAgIGlmIChsZXZlbFNjb3JlID4gcHJldkJlc3QpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tsZXZlbC5pZF0gPSBsZXZlbFNjb3JlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMucHVzaChsZXZlbC5pZCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxID4gdGhpcy5zYXZlRGF0YS5oaWdoZXN0VW5sb2NrZWRMZXZlbCAmJiB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0VW5sb2NrZWRMZXZlbCA9IHRoaXMubGV2ZWxJbmRleCArIDE7XG4gICAgfVxuICAgIGlmIChsZXZlbC5yZXdhcmRNdXRhdGlvbiAmJiAhdGhpcy5zYXZlRGF0YS51bmxvY2tlZE11dGF0aW9ucy5pbmNsdWRlcyhsZXZlbC5yZXdhcmRNdXRhdGlvbi5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRNdXRhdGlvbnMucHVzaChsZXZlbC5yZXdhcmRNdXRhdGlvbi5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEudG90YWxTY29yZSA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICAvLyBQb3B1bGF0ZSBWaWN0b3J5IE1vZGFsXG4gICAgY29uc3QgaXNGaW5hbCA9IHRoaXMubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1leWVicm93JykhLnRleHRDb250ZW50ID0gaXNGaW5hbFxuICAgICAgPyAnQ28tRXZvbHV0aW9uYXJ5IEFybXMgUmFjZSBNYXN0ZXJlZCdcbiAgICAgIDogYFNwZWNpbWVuICR7bGV2ZWwuaWR9IENvbXBsZXRlYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLXRpdGxlJykhLnRleHRDb250ZW50ID0gYCR7bGV2ZWwudGl0bGV9IENsZWFyZWRgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tdGltZScpIS50ZXh0Q29udGVudCA9IGAke2VsYXBzZWQudG9GaXhlZCgxKX1zYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLW1vdmVzJykhLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ucm90YXRpb25zfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1zY29yZScpIS50ZXh0Q29udGVudCA9IGArJHtsZXZlbFNjb3JlfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1lY29sb2d5JykhLnRleHRDb250ZW50ID0gbGV2ZWwuZWNvbG9neU5vdGU7XG5cbiAgICBjb25zdCBtdXRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLW11dGF0aW9uLWJveCcpITtcbiAgICBpZiAobGV2ZWwucmV3YXJkTXV0YXRpb24pIHtcbiAgICAgIG11dEJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tbXV0LW5hbWUnKSEudGV4dENvbnRlbnQgPSBsZXZlbC5yZXdhcmRNdXRhdGlvbi5uYW1lO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1tdXQtZGVzYycpIS50ZXh0Q29udGVudCA9IGxldmVsLnJld2FyZE11dGF0aW9uLmRlc2NyaXB0aW9uO1xuICAgIH0gZWxzZSB7XG4gICAgICBtdXRCb3guY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5OZXh0V2luLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdQbGF5IEFnYWluIGZyb20gTGV2ZWwgMScgOiAnTmV4dCBTcGVjaW1lbiBcdTIxOTInO1xuICAgIHRoaXMuZWxXaW5PdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RUb29sKHRvb2w6IE11dGF0aW9uVG9vbElkKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSB0b29sO1xuICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsVGl0bGVPdmVybGF5KSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy5sZXZlbEluZGV4ID4gMCkgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4IC0gMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSkgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmJ1aWxkR3JpZCgpO1xuICAgICAgdGhpcy5zZWxlY3RlZFRvb2wgPSAncm90YXRlJztcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZWxlYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlclB1bHNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheVdpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0V2luLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCA/IHRoaXMubGV2ZWxJbmRleCArIDEgOiAwO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvb2xSb3RhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woJ3JvdGF0ZScpKTtcbiAgICB0aGlzLmJ0blRvb2xCcmlkZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woJ2Nhbm9weV9icmlkZ2UnKSk7XG4gICAgdGhpcy5idG5Ub29sU3RlYWx0aC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0VG9vbCgnc3RlYWx0aF90b3hpbicpKTtcbiAgICB0aGlzLmJ0blRvb2xTdG9ybS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0VG9vbCgnc3Rvcm1fbXljZWxpdW0nKSk7XG4gICAgdGhpcy5idG5Ub29sUmFwaWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0ucmFwaWRCb29zdCA9ICF0aGlzLnNpbS5yYXBpZEJvb3N0O1xuICAgICAgc291bmQucGxheU11dGF0aW9uQXBwbHkoKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciAvIFRvdWNoIGlucHV0IGRpcmVjdGx5IG9uIGNhbnZhc1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMuaG92ZXJDZWxsID0gdGhpcy5yZW5kZXJlci5zY3JlZW5Ub0dyaWQoXG4gICAgICAgIGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgICAgZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgICAgIHRoaXMuc2ltLmxldmVsLmNvbHMsXG4gICAgICAgIHRoaXMuc2ltLmxldmVsLnJvd3MsXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlckNlbGwgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5idXR0b24gPT09IDIpIHJldHVybjsgLy8gaGFuZGxlZCBieSBjb250ZXh0bWVudVxuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9HcmlkKFxuICAgICAgICBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICAgIGUuY2xpZW50WSAtIHJlY3QudG9wLFxuICAgICAgICB0aGlzLnNpbS5sZXZlbC5jb2xzLFxuICAgICAgICB0aGlzLnNpbS5sZXZlbC5yb3dzLFxuICAgICAgKTtcbiAgICAgIGlmICghY2VsbCkgcmV0dXJuO1xuICAgICAgdGhpcy5pbnRlcmFjdENlbGwoY2VsbC54LCBjZWxsLnksIGUuc2hpZnRLZXkgPyAtMSA6IDEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignY29udGV4dG1lbnUnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZChcbiAgICAgICAgZS5jbGllbnRYIC0gcmVjdC5sZWZ0LFxuICAgICAgICBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgICAgdGhpcy5zaW0ubGV2ZWwuY29scyxcbiAgICAgICAgdGhpcy5zaW0ubGV2ZWwucm93cyxcbiAgICAgICk7XG4gICAgICBpZiAoIWNlbGwpIHJldHVybjtcbiAgICAgIHRoaXMuaW50ZXJhY3RDZWxsKGNlbGwueCwgY2VsbC55LCAtMSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICAgIHRoaXMuc2ltLmJ1aWxkR3JpZCgpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnZScgfHwgZS5rZXkgPT09ICdFJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJQdWxzZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5zZWxlY3RUb29sKCdyb3RhdGUnKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzInICYmIHRoaXMuc2ltLmxldmVsLnRvb2xzLmNhbm9weV9icmlkZ2UgPiAwKSB0aGlzLnNlbGVjdFRvb2woJ2Nhbm9weV9icmlkZ2UnKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzMnICYmIHRoaXMuc2ltLmxldmVsLnRvb2xzLnN0ZWFsdGhfdG94aW4gPiAwKSB0aGlzLnNlbGVjdFRvb2woJ3N0ZWFsdGhfdG94aW4nKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJzQnICYmIHRoaXMuc2ltLmxldmVsLnRvb2xzLnN0b3JtX215Y2VsaXVtID4gMCkgdGhpcy5zZWxlY3RUb29sKCdzdG9ybV9teWNlbGl1bScpO1xuXG4gICAgICBjb25zdCBtb3ZlTWFwOiBSZWNvcmQ8c3RyaW5nLCB7IGR4OiBudW1iZXI7IGR5OiBudW1iZXIgfT4gPSB7XG4gICAgICAgIEFycm93VXA6IHsgZHg6IDAsIGR5OiAtMSB9LFxuICAgICAgICB3OiB7IGR4OiAwLCBkeTogLTEgfSxcbiAgICAgICAgVzogeyBkeDogMCwgZHk6IC0xIH0sXG4gICAgICAgIEFycm93RG93bjogeyBkeDogMCwgZHk6IDEgfSxcbiAgICAgICAgczogeyBkeDogMCwgZHk6IDEgfSxcbiAgICAgICAgUzogeyBkeDogMCwgZHk6IDEgfSxcbiAgICAgICAgQXJyb3dMZWZ0OiB7IGR4OiAtMSwgZHk6IDAgfSxcbiAgICAgICAgYTogeyBkeDogLTEsIGR5OiAwIH0sXG4gICAgICAgIEE6IHsgZHg6IC0xLCBkeTogMCB9LFxuICAgICAgICBBcnJvd1JpZ2h0OiB7IGR4OiAxLCBkeTogMCB9LFxuICAgICAgICBkOiB7IGR4OiAxLCBkeTogMCB9LFxuICAgICAgICBEOiB7IGR4OiAxLCBkeTogMCB9LFxuICAgICAgfTtcblxuICAgICAgY29uc3QgZGVsdGEgPSBtb3ZlTWFwW2Uua2V5XTtcbiAgICAgIGlmIChkZWx0YSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICghdGhpcy5jdXJzb3JDZWxsKSB7XG4gICAgICAgICAgdGhpcy5jdXJzb3JDZWxsID0geyB4OiAxLCB5OiBNYXRoLmZsb29yKHRoaXMuc2ltLmxldmVsLnJvd3MgLyAyKSB9O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY3Vyc29yQ2VsbCA9IHtcbiAgICAgICAgICAgIHg6ICh0aGlzLmN1cnNvckNlbGwueCArIGRlbHRhLmR4ICsgdGhpcy5zaW0ubGV2ZWwuY29scykgJSB0aGlzLnNpbS5sZXZlbC5jb2xzLFxuICAgICAgICAgICAgeTogKHRoaXMuY3Vyc29yQ2VsbC55ICsgZGVsdGEuZHkgKyB0aGlzLnNpbS5sZXZlbC5yb3dzKSAlIHRoaXMuc2ltLmxldmVsLnJvd3MsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICgoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykgJiYgdGhpcy5jdXJzb3JDZWxsKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5pbnRlcmFjdENlbGwodGhpcy5jdXJzb3JDZWxsLngsIHRoaXMuY3Vyc29yQ2VsbC55LCAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaW50ZXJhY3RDZWxsKHg6IG51bWJlciwgeTogbnVtYmVyLCByb3RhdGVEZWx0YSA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5zaW0uZ2V0VGlsZSh4LCB5KTtcbiAgICBpZiAoIXRpbGUpIHJldHVybjtcblxuICAgIC8vIENsaWNraW5nIFNwb3JlIFNvdXJjZSBsYXVuY2hlcyB0aGUgcHVsc2UhXG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ3NvdXJjZScgJiYgdGhpcy5zZWxlY3RlZFRvb2wgPT09ICdyb3RhdGUnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJQdWxzZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNtYXJ0LWFwcGx5IENhbm9weSBCcmlkZ2UgaWYgY2xpY2tpbmcgYSBnYXAgd2hpbGUgaG9sZGluZyByb3RhdGUgdG9vbCBhbmQgY2hhcmdlcyBleGlzdFxuICAgIGlmIChcbiAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID09PSAncm90YXRlJyAmJlxuICAgICAgdGlsZS5raW5kID09PSAnZ2FwJyAmJlxuICAgICAgKHRpbGUuYnJpZGdlZCB8fCB0aGlzLnNpbS5pbnZlbnRvcnkuY2Fub3B5X2JyaWRnZSA+IDApXG4gICAgKSB7XG4gICAgICBpZiAodGhpcy5zaW0uYXBwbHlUb29sKCdjYW5vcHlfYnJpZGdlJywgeCwgeSkpIHtcbiAgICAgICAgc291bmQucGxheU11dGF0aW9uQXBwbHkoKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ3JvdGF0ZScpIHtcbiAgICAgIGlmICh0aGlzLnNpbS5yb3RhdGVUaWxlKHgsIHksIHJvdGF0ZURlbHRhKSkge1xuICAgICAgICBzb3VuZC5wbGF5Um90YXRlKHRpbGUuY29ubmVjdGVkKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/Lig4KTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnNpbS5hcHBseVRvb2wodGhpcy5zZWxlY3RlZFRvb2wsIHgsIHkpKSB7XG4gICAgICAgIHNvdW5kLnBsYXlNdXRhdGlvbkFwcGx5KCk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTQpO1xuICAgICAgICAvLyBBdXRvLXJldHVybiB0byByb3RhdGUgd2hlbiBjaGFyZ2VzIHJ1biBvdXRcbiAgICAgICAgaWYgKFxuICAgICAgICAgICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ2Nhbm9weV9icmlkZ2UnICYmIHRoaXMuc2ltLmludmVudG9yeS5jYW5vcHlfYnJpZGdlID09PSAwKSB8fFxuICAgICAgICAgICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ3N0ZWFsdGhfdG94aW4nICYmIHRoaXMuc2ltLmludmVudG9yeS5zdGVhbHRoX3RveGluID09PSAwKSB8fFxuICAgICAgICAgICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ3N0b3JtX215Y2VsaXVtJyAmJiB0aGlzLnNpbS5pbnZlbnRvcnkuc3Rvcm1fbXljZWxpdW0gPT09IDApXG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gJ3JvdGF0ZSc7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUHVsc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnBoYXNlID09PSAnc2ltdWxhdGluZycpIHtcbiAgICAgIHRoaXMuc2ltLmNsZWFyUnVuU3RhdGUoKTtcbiAgICAgIHNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2ltLmxhdW5jaFB1bHNlKCkpIHtcbiAgICAgIHNvdW5kLnBsYXlTcG9yZUxhdW5jaCgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLnBsYXlHdWFyZEFsZXJ0KCk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy52aWV3VyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMudmlld0ggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMudmlld1cgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy52aWV3SCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIGNvbnN0IHRvcEVsID0gdGhpcy5lbEh1ZC5xdWVyeVNlbGVjdG9yKCcuaHVkLXRvcC13cmFwJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IGJvdEVsID0gdGhpcy5lbEh1ZC5xdWVyeVNlbGVjdG9yKCcuaHVkLWJvdHRvbScpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB0aGlzLnZpZXdXIDwgOTAwIHx8IHRoaXMudmlld0ggPCA1MDA7XG4gICAgY29uc3QgbWVhc3VyZWRUb3AgPSB0b3BFbCA/IE1hdGguY2VpbCh0b3BFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS5oZWlnaHQpIDogMDtcbiAgICBjb25zdCBtZWFzdXJlZEJvdCA9IGJvdEVsID8gTWF0aC5jZWlsKGJvdEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmhlaWdodCkgOiAwO1xuICAgIGNvbnN0IHRvcEluc2V0ID0gTWF0aC5tYXgoaXNDb21wYWN0ID8gNzggOiAxMDQsIG1lYXN1cmVkVG9wICsgKGlzQ29tcGFjdCA/IDIyIDogMjgpKTtcbiAgICBjb25zdCBib3R0b21JbnNldCA9IE1hdGgubWF4KGlzQ29tcGFjdCA/IDU2IDogNzYsIG1lYXN1cmVkQm90ICsgKGlzQ29tcGFjdCA/IDIwIDogMjgpKTtcbiAgICB0aGlzLnJlbmRlcmVyLmNvbXB1dGVNZXRyaWNzKFxuICAgICAgdGhpcy52aWV3VyxcbiAgICAgIHRoaXMudmlld0gsXG4gICAgICB0aGlzLnNpbS5sZXZlbC5jb2xzLFxuICAgICAgdGhpcy5zaW0ubGV2ZWwucm93cyxcbiAgICAgIHRvcEluc2V0LFxuICAgICAgYm90dG9tSW5zZXQsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzb3VuZC5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJztcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnNpbS5sZXZlbDtcbiAgICBjb25zdCByZXMgPSB0aGlzLnNpbS5nZXRSZXN1bHQoKTtcblxuICAgIHRoaXMuZWxMZXZlbFRpdGxlLnRleHRDb250ZW50ID0gYEwke2x2bC5pZH0vJHtMRVZFTFMubGVuZ3RofSBcdTAwQjcgJHtsdmwudGl0bGV9YDtcbiAgICB0aGlzLmJ0blByZXYuZGlzYWJsZWQgPSB0aGlzLmxldmVsSW5kZXggPT09IDA7XG4gICAgdGhpcy5idG5OZXh0LmRpc2FibGVkID0gdGhpcy5sZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxO1xuXG4gICAgLy8gU3Rvcm0gdGVsZW1ldHJ5XG4gICAgdGhpcy5lbFN0b3JtUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdzdG9ybS13YXJuJywgJ3N0b3JtLWFjdGl2ZScpO1xuICAgIGlmIChsdmwuc3Rvcm1zLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5lbFN0b3JtVmFsLnRleHRDb250ZW50ID0gJ0NsZWFyJztcbiAgICB9IGVsc2UgaWYgKHJlcy5zdG9ybUFjdGl2ZSkge1xuICAgICAgdGhpcy5lbFN0b3JtVmFsLnRleHRDb250ZW50ID0gJ1NUT1JNIEFDVElWRSEnO1xuICAgICAgdGhpcy5lbFN0b3JtUGlsbC5jbGFzc0xpc3QuYWRkKCdzdG9ybS1hY3RpdmUnKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5uZXh0U3Rvcm1JbiAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5lbFN0b3JtVmFsLnRleHRDb250ZW50ID0gYFJhaW4gaW4gJHtyZXMubmV4dFN0b3JtSW4udG9GaXhlZCgxKX1zYDtcbiAgICAgIHRoaXMuZWxTdG9ybVBpbGwuY2xhc3NMaXN0LmFkZCgnc3Rvcm0td2FybicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU3Rvcm1WYWwudGV4dENvbnRlbnQgPSAnUGFzc2VkJztcbiAgICB9XG5cbiAgICBjb25zdCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBsdmwudGltZUxpbWl0IC0gcmVzLmVsYXBzZWQpO1xuICAgIHRoaXMuZWxUaW1lclZhbC50ZXh0Q29udGVudCA9IGAke3JlbWFpbmluZy50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMuZWxIb3N0c1ZhbC50ZXh0Q29udGVudCA9IGAke3Jlcy5oaWphY2tlZEhvc3RzfS8ke3Jlcy5yZXF1aXJlZEhvc3RzfWA7XG4gICAgdGhpcy5lbFNjb3JlVmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlRGF0YS50b3RhbFNjb3JlfWA7XG5cbiAgICAvLyBPYmplY3RpdmUgLyBzdGF0dXMgYmFubmVyXG4gICAgdGhpcy5lbE9iamVjdGl2ZS5jbGFzc0xpc3QucmVtb3ZlKCdlcnJvcicsICdzdWNjZXNzJyk7XG4gICAgaWYgKHJlcy5waGFzZSA9PT0gJ2ZhaWxlZCcgJiYgcmVzLmZhaWxSZWFzb24pIHtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUudGV4dENvbnRlbnQgPSByZXMuZmFpbFJlYXNvbjtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUuY2xhc3NMaXN0LmFkZCgnZXJyb3InKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5waGFzZSA9PT0gJ3dvbicpIHtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUudGV4dENvbnRlbnQgPSBgTGlmZSBjeWNsZSBjb21wbGV0ZSEgJHtsdmwudGl0bGV9IG1hc3RlcmVkLmA7XG4gICAgICB0aGlzLmVsT2JqZWN0aXZlLmNsYXNzTGlzdC5hZGQoJ3N1Y2Nlc3MnKTtcbiAgICB9IGVsc2UgaWYgKGx2bC50dXRvcmlhbEhpbnQgJiYgdGhpcy5zaW0ucm90YXRpb25zIDwgMikge1xuICAgICAgdGhpcy5lbE9iamVjdGl2ZS50ZXh0Q29udGVudCA9IGx2bC50dXRvcmlhbEhpbnQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUudGV4dENvbnRlbnQgPSBsdmwub2JqZWN0aXZlO1xuICAgIH1cblxuICAgIC8vIFRvb2xzIHZpc2liaWxpdHkgJiBjb3VudHNcbiAgICB0aGlzLmJ0blRvb2xSb3RhdGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zZWxlY3RlZFRvb2wgPT09ICdyb3RhdGUnKTtcblxuICAgIGNvbnN0IGhhc0JyaWRnZSA9IGx2bC50b29scy5jYW5vcHlfYnJpZGdlID4gMDtcbiAgICB0aGlzLmJ0blRvb2xCcmlkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc0JyaWRnZSk7XG4gICAgdGhpcy5idG5Ub29sQnJpZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2VsZWN0ZWRUb29sID09PSAnY2Fub3B5X2JyaWRnZScpO1xuICAgIHRoaXMuYmFkZ2VCcmlkZ2UudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uaW52ZW50b3J5LmNhbm9weV9icmlkZ2UpO1xuXG4gICAgY29uc3QgaGFzU3RlYWx0aCA9IGx2bC50b29scy5zdGVhbHRoX3RveGluID4gMDtcbiAgICB0aGlzLmJ0blRvb2xTdGVhbHRoLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFoYXNTdGVhbHRoKTtcbiAgICB0aGlzLmJ0blRvb2xTdGVhbHRoLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2VsZWN0ZWRUb29sID09PSAnc3RlYWx0aF90b3hpbicpO1xuICAgIHRoaXMuYmFkZ2VTdGVhbHRoLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLmludmVudG9yeS5zdGVhbHRoX3RveGluKTtcblxuICAgIGNvbnN0IGhhc1N0b3JtID0gbHZsLnRvb2xzLnN0b3JtX215Y2VsaXVtID4gMDtcbiAgICB0aGlzLmJ0blRvb2xTdG9ybS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaGFzU3Rvcm0pO1xuICAgIHRoaXMuYnRuVG9vbFN0b3JtLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2VsZWN0ZWRUb29sID09PSAnc3Rvcm1fbXljZWxpdW0nKTtcbiAgICB0aGlzLmJhZGdlU3Rvcm0udGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uaW52ZW50b3J5LnN0b3JtX215Y2VsaXVtKTtcblxuICAgIHRoaXMuYnRuVG9vbFJhcGlkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFsdmwucmFwaWRTcG9ydWxhdGlvbkF2YWlsYWJsZSk7XG4gICAgdGhpcy5idG5Ub29sUmFwaWQuY2xhc3NMaXN0LnRvZ2dsZSgnYm9vc3Qtb24nLCB0aGlzLnNpbS5yYXBpZEJvb3N0KTtcbiAgICB0aGlzLmJ0blRvb2xSYXBpZC50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnJhcGlkQm9vc3RcbiAgICAgID8gJ1x1MjZBMSBSYXBpZCBTcG9yZXM6IE9OJ1xuICAgICAgOiAnXHUyNkExIFJhcGlkIFNwb3JlczogT0ZGJztcblxuICAgIC8vIFByaW1hcnkgQ1RBXG4gICAgaWYgKHJlcy5waGFzZSA9PT0gJ3NpbXVsYXRpbmcnKSB7XG4gICAgICB0aGlzLmJ0blJlbGVhc2UudGV4dENvbnRlbnQgPSAnQWJvcnQgUHVsc2UnO1xuICAgICAgdGhpcy5idG5SZWxlYXNlLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5LXB1bHNlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuUmVsZWFzZS50ZXh0Q29udGVudCA9ICdSZWxlYXNlIFNwb3Jlcyc7XG4gICAgICB0aGlzLmJ0blJlbGVhc2UuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHktcHVsc2UnLCB0aGlzLnNpbS5yZWFjaGVzVGFyZ2V0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdEdhbWVwYWRQb2xsIDwgMTIwKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLmxhc3RHcEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEyKSB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPCAtMC42KSB0aGlzLm1vdmVDdXJzb3IoMCwgLTEpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEzKSB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjYpIHRoaXMubW92ZUN1cnNvcigwLCAxKTtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxNCkgfHwgKHBhZC5heGVzWzBdID8/IDApIDwgLTAuNikgdGhpcy5tb3ZlQ3Vyc29yKC0xLCAwKTtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxNSkgfHwgKHBhZC5heGVzWzBdID8/IDApID4gMC42KSB0aGlzLm1vdmVDdXJzb3IoMSwgMCk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkgJiYgdGhpcy5jdXJzb3JDZWxsKSB0aGlzLmludGVyYWN0Q2VsbCh0aGlzLmN1cnNvckNlbGwueCwgdGhpcy5jdXJzb3JDZWxsLnksIDEpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDIpKSB0aGlzLnRyaWdnZXJQdWxzZSgpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB7XG4gICAgICAgIHRoaXMuc2ltLmJ1aWxkR3JpZCgpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHcEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgdGhpcy5sYXN0R2FtZXBhZFBvbGwgPSBub3c7XG4gIH1cblxuICBwcml2YXRlIG1vdmVDdXJzb3IoZHg6IG51bWJlciwgZHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJzb3JDZWxsKSB7XG4gICAgICB0aGlzLmN1cnNvckNlbGwgPSB7IHg6IDEsIHk6IE1hdGguZmxvb3IodGhpcy5zaW0ubGV2ZWwucm93cyAvIDIpIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY3Vyc29yQ2VsbCA9IHtcbiAgICAgIHg6ICh0aGlzLmN1cnNvckNlbGwueCArIGR4ICsgdGhpcy5zaW0ubGV2ZWwuY29scykgJSB0aGlzLnNpbS5sZXZlbC5jb2xzLFxuICAgICAgeTogKHRoaXMuY3Vyc29yQ2VsbC55ICsgZHkgKyB0aGlzLnNpbS5sZXZlbC5yb3dzKSAlIHRoaXMuc2ltLmxldmVsLnJvd3MsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXZFbGFwc2VkID0gdGhpcy5zaW0uZWxhcHNlZDtcbiAgICBjb25zdCBwcmV2UGhhc2UgPSB0aGlzLnNpbS5waGFzZTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICBpZiAoXG4gICAgICB0aGlzLnNpbS5waGFzZSAhPT0gcHJldlBoYXNlIHx8XG4gICAgICBNYXRoLmZsb29yKHByZXZFbGFwc2VkICogMTApICE9PSBNYXRoLmZsb29yKHRoaXMuc2ltLmVsYXBzZWQgKiAxMClcbiAgICApIHtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0aW1lc3RhbXA6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHJhd0R0ID0gKHRpbWVzdGFtcCAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHRpbWVzdGFtcDtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCByYXdEdCkpO1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZCh0aW1lc3RhbXApO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoXG4gICAgICB0aGlzLmN0eCxcbiAgICAgIHRoaXMudmlld1csXG4gICAgICB0aGlzLnZpZXdILFxuICAgICAgdGhpcy5zaW0sXG4gICAgICBkdCxcbiAgICAgIHRoaXMuaG92ZXJDZWxsLFxuICAgICAgdGhpcy5jdXJzb3JDZWxsLFxuICAgICAgdGhpcy5zZWxlY3RlZFRvb2wsXG4gICAgKTtcblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFwcCA9IHRoaXM7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogYXBwLnNjcmVlbixcbiAgICAgICAgICBsZXZlbDogYXBwLmxldmVsSW5kZXggKyAxLFxuICAgICAgICAgIGxldmVsQ291bnQ6IExFVkVMUy5sZW5ndGgsXG4gICAgICAgICAgcGhhc2U6IGFwcC5zaW0ucGhhc2UsXG4gICAgICAgICAgc2NvcmU6IGFwcC5zYXZlRGF0YS50b3RhbFNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAxLFxuICAgICAgICAgIHJvdGF0aW9uczogYXBwLnNpbS5yb3RhdGlvbnMsXG4gICAgICAgICAgc3Rvcm1BY3RpdmU6IGFwcC5zaW0uc3Rvcm1BY3RpdmUsXG4gICAgICAgICAgY29ubmVjdGVkQ291bnQ6IGFwcC5zaW0uY29ubmVjdGVkQ291bnQsXG4gICAgICAgICAgaGlqYWNrZWRIb3N0czogYXBwLnNpbS5oaWphY2tlZEhvc3RzLFxuICAgICAgICAgIHJlcXVpcmVkSG9zdHM6IGFwcC5zaW0ucmVxdWlyZWRIb3N0cyxcbiAgICAgICAgICBzZWxlY3RlZFRvb2w6IGFwcC5zZWxlY3RlZFRvb2wsXG4gICAgICAgICAgcmFwaWRCb29zdDogYXBwLnNpbS5yYXBpZEJvb3N0LFxuICAgICAgICAgIHBsYXllcjogYXBwLmN1cnNvckNlbGwgPyB7IC4uLmFwcC5jdXJzb3JDZWxsIH0gOiB7IHg6IDAsIHk6IDIgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYXBwLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBhcHAucmVuZGVyZXIucmVuZGVyKFxuICAgICAgICAgIGFwcC5jdHgsXG4gICAgICAgICAgYXBwLnZpZXdXLFxuICAgICAgICAgIGFwcC52aWV3SCxcbiAgICAgICAgICBhcHAuc2ltLFxuICAgICAgICAgIDAuMDE2LFxuICAgICAgICAgIGFwcC5ob3ZlckNlbGwsXG4gICAgICAgICAgYXBwLmN1cnNvckNlbGwsXG4gICAgICAgICAgYXBwLnNlbGVjdGVkVG9vbCxcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBhcHAucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TGV2ZWwoaWR4OiBudW1iZXIpIHtcbiAgICAgICAgYXBwLmxvYWRMZXZlbChpZHgpO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaFB1bHNlKCkge1xuICAgICAgICBhcHAudHJpZ2dlclB1bHNlKCk7XG4gICAgICB9LFxuICAgICAgcmVzZXRMZXZlbCgpIHtcbiAgICAgICAgYXBwLnNpbS5idWlsZEdyaWQoKTtcbiAgICAgICAgYXBwLnN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICByb3RhdGVUaWxlKHg6IG51bWJlciwgeTogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IG9rID0gYXBwLnNpbS5yb3RhdGVUaWxlKHgsIHksIDEpO1xuICAgICAgICBpZiAob2spIGFwcC5zeW5jSHVkKCk7XG4gICAgICAgIHJldHVybiBvaztcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgU3BvcmVTeW5hcHNlQXBwKCk7XG52b2lkIGFwcC5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUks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QUFJO0FBQUEsWUFDckIsZ0JBQWdCQSxLQUFJLElBQUk7QUFBQSxZQUN4QixlQUFlQSxLQUFJLElBQUk7QUFBQSxZQUN2QixlQUFlQSxLQUFJLElBQUk7QUFBQSxZQUN2QixjQUFjQSxLQUFJO0FBQUEsWUFDbEIsWUFBWUEsS0FBSSxJQUFJO0FBQUEsWUFDcEIsUUFBUUEsS0FBSSxhQUFhLEVBQUUsR0FBR0EsS0FBSSxXQUFXLElBQUksRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsVUFDaEU7QUFBQSxRQUNGO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ2pELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsWUFBQUEsS0FBSSxlQUFlLEVBQUU7QUFBQSxVQUN2QjtBQUNBLFVBQUFBLEtBQUksU0FBUztBQUFBLFlBQ1hBLEtBQUk7QUFBQSxZQUNKQSxLQUFJO0FBQUEsWUFDSkEsS0FBSTtBQUFBLFlBQ0pBLEtBQUk7QUFBQSxZQUNKO0FBQUEsWUFDQUEsS0FBSTtBQUFBLFlBQ0pBLEtBQUk7QUFBQSxZQUNKQSxLQUFJO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixVQUFBQSxLQUFJLFNBQVM7QUFBQSxRQUNmO0FBQUEsUUFDQSxTQUFTO0FBQ1AsVUFBQUEsS0FBSSxTQUFTO0FBQUEsUUFDZjtBQUFBLFFBQ0EsWUFBWSxLQUFhO0FBQ3ZCLFVBQUFBLEtBQUksVUFBVSxHQUFHO0FBQUEsUUFDbkI7QUFBQSxRQUNBLGNBQWM7QUFDWixVQUFBQSxLQUFJLGFBQWE7QUFBQSxRQUNuQjtBQUFBLFFBQ0EsYUFBYTtBQUNYLFVBQUFBLEtBQUksSUFBSSxVQUFVO0FBQ2xCLFVBQUFBLEtBQUksUUFBUTtBQUFBLFFBQ2Q7QUFBQSxRQUNBLFdBQVcsR0FBVyxHQUFXO0FBQy9CLGdCQUFNLEtBQUtBLEtBQUksSUFBSSxXQUFXLEdBQUcsR0FBRyxDQUFDO0FBQ3JDLGNBQUksR0FBSSxDQUFBQSxLQUFJLFFBQVE7QUFDcEIsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUNBLGFBQU8sT0FBTztBQUFBLElBQ2hCO0FBQUEsRUFDRjtBQUVBLE1BQU0sTUFBTSxJQUFJLGdCQUFnQjtBQUNoQyxPQUFLLElBQUksS0FBSzsiLAogICJuYW1lcyI6IFsiY3R4IiwgInN4IiwgInN5IiwgImFwcCJdCn0K
