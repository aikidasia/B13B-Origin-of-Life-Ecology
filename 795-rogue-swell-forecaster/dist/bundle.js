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
  var ForecasterAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    lastDialSfxMs = 0;
    lastCreakSfxMs = 0;
    lastAlarmSfxMs = 0;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muted: initialMuted,
        muteStorageKey: "rogue_swell_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({
          bgm: "assets/audio/bgm_abyss.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getSynthBus() {
      if (this.mgr.isMuted()) return null;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    /** Crisp mechanical oscilloscope dial click */
    playDialClick(pitchNorm = 0.5) {
      const nowMs = performance.now();
      if (nowMs - this.lastDialSfxMs < 55) return;
      this.lastDialSfxMs = nowMs;
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 520 + pitchNorm * 420;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, t + 0.032);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.035);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.04);
    }
    /** Harmonic lock ping when oscilloscope syncs with ocean buoys */
    playSyncLock() {
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [660, 990].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + idx * 0.06);
        gain.gain.setValueAtTime(1e-3, t + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.14, t + idx * 0.06 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + idx * 0.06 + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.3);
      });
    }
    /** Sonar blip when placing/moving a ship waypoint */
    playWaypointPing() {
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180, t);
      osc.frequency.exponentialRampToValueAtTime(840, t + 0.11);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.14);
    }
    /** Low metallic hull creak + sonar caution when entering >23m waves */
    playHullCreak() {
      const nowMs = performance.now();
      if (nowMs - this.lastCreakSfxMs < 550) return;
      this.lastCreakSfxMs = nowMs;
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115, t);
      osc.frequency.linearRampToValueAtTime(78, t + 0.22);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(240, t);
      filter.Q.setValueAtTime(4.5, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.25);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.27);
    }
    /** Urgent sonar warning pulse when rogue wave looms near a ship */
    playRogueWarning() {
      const nowMs = performance.now();
      if (nowMs - this.lastAlarmSfxMs < 950) return;
      this.lastAlarmSfxMs = nowMs;
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        const st = t + i * 0.11;
        osc.frequency.setValueAtTime(740, st);
        gain.gain.setValueAtTime(0.075, st);
        gain.gain.exponentialRampToValueAtTime(1e-3, st + 0.08);
        osc.connect(gain);
        gain.connect(out);
        osc.start(st);
        osc.stop(st + 0.09);
      }
    }
    /** Dramatic hull fracture crunch + sub-bass wave impact */
    playHullFracture() {
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(120, t);
      sub.frequency.exponentialRampToValueAtTime(28, t + 0.55);
      subGain.gain.setValueAtTime(0.38, t);
      subGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.62);
      sub.connect(subGain);
      subGain.connect(out);
      sub.start(t);
      sub.stop(t + 0.65);
      const bufLen = Math.floor(ctx.sampleRate * 0.45);
      const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(680, t);
      bp.frequency.exponentialRampToValueAtTime(160, t + 0.42);
      bp.Q.setValueAtTime(1.8, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.34, t);
      nGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.44);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(out);
      noise.start(t);
    }
    /** Storm surge squall sweep */
    playStormSurge() {
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 1.1);
      const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(220, t);
      filter.frequency.exponentialRampToValueAtTime(920, t + 0.55);
      filter.frequency.exponentialRampToValueAtTime(280, t + 1.05);
      filter.Q.setValueAtTime(3.2, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.35);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 1.08);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(t);
    }
    /** Crisp maritime safe-arrival harmonic chime */
    playSafeArrival() {
      const bus = this.getSynthBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const st = t + idx * 0.065;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(1e-3, st);
        gain.gain.linearRampToValueAtTime(0.13, st + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, st + 0.38);
        osc.connect(gain);
        gain.connect(out);
        osc.start(st);
        osc.stop(st + 0.42);
      });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/physics.ts
  var GRID_COLS = 128;
  var GRID_ROWS = 76;
  var TWO_PI = Math.PI * 2;
  var DEG_TO_RAD = Math.PI / 180;
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }
  function wrapDeg(deg) {
    let d = deg % 360;
    if (d < 0) d += 360;
    return d;
  }
  function angularDiffDeg(a, b) {
    let d = Math.abs(wrapDeg(a) - wrapDeg(b));
    if (d > 180) d = 360 - d;
    return d;
  }
  var WavePhysicsEngine = class {
    elevation = new Float32Array(GRID_COLS * GRID_ROWS);
    heightMap = new Float32Array(GRID_COLS * GRID_ROWS);
    convergenceZones = [];
    maxWaveHeight = 14;
    rogueProbability = 20;
    forecastSync = 50;
    locks = { freq: false, current: false, phase: false };
    effectiveTarget = { frequency: 0.13, currentSpeed: 3.2, phaseDeg: 110 };
    /** Compute live effective ocean target parameters accounting for active storm surges */
    computeEffectiveTarget(zone, surge) {
      const k = surge.intensity;
      return {
        frequency: clamp(zone.targetTuning.frequency + surge.freqOffset * k, 0.06, 0.24),
        currentSpeed: clamp(zone.targetTuning.currentSpeed + surge.currentOffset * k, 0.5, 6),
        phaseDeg: wrapDeg(zone.targetTuning.phaseDeg + surge.phaseOffset * k)
      };
    }
    /** Compute Forecast Sync (0..100%) comparing player's tuning to true ocean telemetry */
    computeForecastSync(playerTuning, target) {
      const freqErr = Math.abs(playerTuning.frequency - target.frequency) / 0.065;
      const currErr = Math.abs(playerTuning.currentSpeed - target.currentSpeed) / 2.2;
      const phaseErr = angularDiffDeg(playerTuning.phaseDeg, target.phaseDeg) / 85;
      const freqScore = clamp(1 - freqErr, 0, 1);
      const currScore = clamp(1 - currErr, 0, 1);
      const phaseScore = clamp(1 - phaseErr, 0, 1);
      const sync = Math.round((freqScore * 0.36 + currScore * 0.34 + phaseScore * 0.3) ** 0.85 * 100);
      return {
        sync: clamp(sync, 0, 100),
        locks: {
          freq: Math.abs(playerTuning.frequency - target.frequency) <= 0.012,
          current: Math.abs(playerTuning.currentSpeed - target.currentSpeed) <= 0.35,
          phase: angularDiffDeg(playerTuning.phaseDeg, target.phaseDeg) <= 16
        }
      };
    }
    /**
     * Evaluate exact wave height (meters) at normalized coordinates (x, y) and time t.
     * Uses the true ocean state (zone + surge) plus subtle harmonic response from player's
     * oscilloscope tuning so the live wave tank feels physically responsive.
     */
    sampleOcean(zone, surge, t, x, y, tuningOverride) {
      const target = tuningOverride ?? this.effectiveTarget;
      const freqScale = target.frequency / Math.max(0.05, zone.targetTuning.frequency);
      const phaseRad = (target.phaseDeg - zone.targetTuning.phaseDeg) * DEG_TO_RAD;
      const currentSpeed = target.currentSpeed;
      const ampBoost = 1 + surge.ampBoost * surge.intensity;
      const meander = 0.065 * Math.sin(x * 4.8 + t * 0.22 + zone.id);
      const dyCurrent = y - (zone.current.yCenter + meander);
      const currentGauss = Math.exp(
        -(dyCurrent * dyCurrent) / (2 * zone.current.bandWidth * zone.current.bandWidth)
      );
      const currentStrength = currentSpeed * currentGauss;
      const leftFade = clamp((x - 0.04) / 0.09, 0, 1);
      const rightFade = clamp((0.96 - x) / 0.09, 0, 1);
      const harborCalm = leftFade * rightFade;
      let eta = 0;
      let absSum = 0;
      let cosAcc = 0;
      let sinAcc = 0;
      const doppler = 1 + currentStrength * 0.045;
      for (let i = 0; i < zone.swells.length; i++) {
        const band = zone.swells[i];
        const k = band.frequency * freqScale * doppler * TWO_PI;
        const cosA = Math.cos(band.angle);
        const sinA = Math.sin(band.angle);
        const bandPhase = band.phase + (i % 2 === 1 ? phaseRad : -phaseRad * 0.35);
        const arg = k * (x * cosA + y * sinA * 0.78) - band.speed * t + bandPhase;
        const amp = band.amplitude * ampBoost * (0.82 + currentStrength * 0.065);
        const c = Math.cos(arg);
        const s = Math.sin(arg);
        eta += amp * c;
        absSum += Math.abs(amp * c);
        cosAcc += amp * c;
        sinAcc += amp * s;
      }
      const resultant = Math.hypot(cosAcc, sinAcc);
      const ambientSea = (absSum * 0.62 + resultant * 0.48) * 0.85;
      const pShift = phaseRad * 0.22;
      const p1X = 0.36 + 0.09 * Math.sin(t * 0.24 + zone.id * 1.1 + pShift);
      const p1Y = zone.current.yCenter + 0.05 * Math.cos(t * 0.2 + zone.id * 1.7);
      const p2X = 0.65 + 0.09 * Math.cos(t * 0.21 - zone.id * 0.8 - pShift);
      const p2Y = zone.current.yCenter - 0.14 * Math.sin(t * 0.18 + zone.id * 2.3);
      const p3X = 0.5 + 0.14 * Math.sin(t * 0.15 + zone.id * 2.9 + pShift * 0.6);
      const p3Y = clamp(zone.current.yCenter + 0.22 * Math.cos(t * 0.19 - zone.id), 0.2, 0.8);
      const d1 = ((x - p1X) / 0.115) ** 2 + ((y - p1Y) / 0.135) ** 2;
      const d2 = ((x - p2X) / 0.115) ** 2 + ((y - p2Y) / 0.135) ** 2;
      const d3 = ((x - p3X) / 0.105) ** 2 + ((y - p3Y) / 0.125) ** 2;
      const pulse1 = 0.72 + 0.28 * Math.sin(t * 0.9 + zone.id) ** 2;
      const pulse2 = 0.68 + 0.32 * Math.cos(t * 0.82 - zone.id * 1.3) ** 2;
      const pulse3 = zone.id >= 2 ? 0.65 + 0.35 * Math.sin(t * 0.75 + zone.id * 2) ** 2 : 0.35;
      const focusPacket = Math.exp(-d1) * pulse1 + Math.exp(-d2) * pulse2 + Math.exp(-d3) * pulse3;
      const currentBoost = 1 + currentStrength * 0.075;
      const rogueSpike = focusPacket * (14.5 + currentStrength * 1.4) * zone.focusGain * (1 + surge.ampBoost * surge.intensity * 0.65);
      const rawHeight = (ambientSea * currentBoost + rogueSpike) * (0.28 + 0.72 * harborCalm);
      const height = clamp(rawHeight, 0, 35.5);
      const elevation = clamp(
        (eta * 0.95 + Math.sin(x * 18 - t * 2.4) * focusPacket * 7.5) * (0.35 + 0.65 * harborCalm),
        -18,
        26
      );
      return { elevation, height, currentStrength };
    }
    /**
     * Sample 1D oscilloscope trace at normalized u ∈ [0, 1] for either
     * the ocean buoy telemetry (true state) or the player's oscilloscope dial model.
     */
    sampleOscilloscopeTrace(zone, tuning, t, u) {
      const freqScale = tuning.frequency / 0.13;
      const phaseRad = tuning.phaseDeg * DEG_TO_RAD;
      const currFactor = 0.65 + tuning.currentSpeed / 6 * 0.65;
      const w1 = Math.sin(u * TWO_PI * 2.2 * freqScale - t * 2.8);
      const w2 = Math.sin(u * TWO_PI * 3.1 * freqScale - t * 2.1 + phaseRad);
      const w3 = zone.swells.length >= 3 ? 0.45 * Math.sin(u * TWO_PI * 1.6 * freqScale + t * 1.6 - phaseRad * 0.5) : 0;
      return (w1 + w2 * 0.85 + w3) / (1.85 + (zone.swells.length >= 3 ? 0.45 : 0)) * currFactor;
    }
    /** Recompute the full 2D wave tank field and locate rogue convergence zones */
    updateField(zone, playerTuning, surge, t) {
      this.effectiveTarget = this.computeEffectiveTarget(zone, surge);
      const syncInfo = this.computeForecastSync(playerTuning, this.effectiveTarget);
      this.forecastSync = syncInfo.sync;
      this.locks = syncInfo.locks;
      let maxH = 0;
      for (let row = 0; row < GRID_ROWS; row++) {
        const y = (row + 0.5) / GRID_ROWS;
        const rowOff = row * GRID_COLS;
        for (let col = 0; col < GRID_COLS; col++) {
          const x = (col + 0.5) / GRID_COLS;
          const sample = this.sampleOcean(zone, surge, t, x, y, this.effectiveTarget);
          const idx = rowOff + col;
          this.elevation[idx] = sample.elevation;
          this.heightMap[idx] = sample.height;
          if (sample.height > maxH) maxH = sample.height;
        }
      }
      this.maxWaveHeight = maxH;
      const candidates = [];
      const stride = 4;
      for (let row = 6; row < GRID_ROWS - 6; row += stride) {
        for (let col = 12; col < GRID_COLS - 12; col += stride) {
          const h = this.heightMap[row * GRID_COLS + col];
          if (h < 21.5) continue;
          let isLocalMax = true;
          for (let dr = -stride; dr <= stride && isLocalMax; dr += stride) {
            for (let dc = -stride; dc <= stride; dc += stride) {
              if (dr === 0 && dc === 0) continue;
              const nr = row + dr;
              const nc = col + dc;
              if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS) {
                if (this.heightMap[nr * GRID_COLS + nc] > h) {
                  isLocalMax = false;
                  break;
                }
              }
            }
          }
          if (isLocalMax) {
            const x = (col + 0.5) / GRID_COLS;
            const y = (row + 0.5) / GRID_ROWS;
            const severity = clamp((h - 20) / 14, 0, 1);
            candidates.push({
              x,
              y,
              peakHeight: h,
              radius: 0.048 + severity * 0.036,
              severity,
              isRogue: h >= 26.5
            });
          }
        }
      }
      candidates.sort((a, b) => b.peakHeight - a.peakHeight);
      const merged = [];
      for (const c of candidates) {
        let tooClose = false;
        for (const m of merged) {
          const dist = Math.hypot(c.x - m.x, (c.y - m.y) * 0.72);
          if (dist < 0.13) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) {
          merged.push(c);
          if (merged.length >= 6) break;
        }
      }
      this.convergenceZones = merged;
      const tunedCurrRisk = clamp(playerTuning.currentSpeed / 5.5 * 48, 0, 52);
      const tunedFreqRisk = clamp((playerTuning.frequency - 0.06) / 0.18 * 28, 0, 30);
      const phaseCoherence = Math.abs(Math.cos((playerTuning.phaseDeg - this.effectiveTarget.phaseDeg) * 0.5 * DEG_TO_RAD));
      const livePeakRisk = clamp((maxH - 16) / 16 * 85, 10, 96);
      const syncWeight = this.forecastSync / 100;
      const rawProb = livePeakRisk * (0.45 + 0.55 * syncWeight) + (tunedCurrRisk + tunedFreqRisk * phaseCoherence) * (0.55 - 0.55 * syncWeight);
      this.rogueProbability = Math.round(clamp(rawProb, 8, 99));
      return {
        elevation: this.elevation,
        heightMap: this.heightMap,
        convergenceZones: this.convergenceZones,
        maxWaveHeight: this.maxWaveHeight,
        rogueProbability: this.rogueProbability,
        effectiveTarget: this.effectiveTarget,
        forecastSync: this.forecastSync,
        locks: this.locks
      };
    }
    /** Fast bilinear lookup of current wave height at normalized ship coordinate (x, y) */
    getWaveHeightAt(x, y) {
      const fx = clamp(x * GRID_COLS - 0.5, 0, GRID_COLS - 1.001);
      const fy = clamp(y * GRID_ROWS - 0.5, 0, GRID_ROWS - 1.001);
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = fx - x0;
      const ty = fy - y0;
      const i00 = y0 * GRID_COLS + x0;
      const h00 = this.heightMap[i00];
      const h10 = this.heightMap[i00 + 1];
      const h01 = this.heightMap[i00 + GRID_COLS];
      const h11 = this.heightMap[i00 + GRID_COLS + 1];
      const top = h00 + (h10 - h00) * tx;
      const bot = h01 + (h11 - h01) * tx;
      return top + (bot - top) * ty;
    }
    /** Advance one cargo ship along its waypoints and compute hull stress */
    stepShip(ship, zoneTime, dt, speedMultiplier) {
      const result = {
        justDeparted: false,
        justArrived: false,
        justFractured: false,
        creaking: false
      };
      if (ship.arrived || ship.fractured) return result;
      if (!ship.departed) {
        if (zoneTime >= ship.departDelay) {
          ship.departed = true;
          result.justDeparted = true;
        } else {
          return result;
        }
      }
      let targetX = ship.destX;
      let targetY = ship.destY;
      let activeWpIndex = -1;
      for (let i = 0; i < ship.waypoints.length; i++) {
        if (!ship.waypoints[i].reached) {
          targetX = ship.waypoints[i].x;
          targetY = ship.waypoints[i].y;
          activeWpIndex = i;
          break;
        }
      }
      const dx = targetX - ship.x;
      const dy = targetY - ship.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = ship.speed * speedMultiplier * dt;
      if (dist <= Math.max(0.022, stepDist)) {
        if (activeWpIndex >= 0) {
          ship.waypoints[activeWpIndex].reached = true;
        } else {
          ship.x = ship.destX;
          ship.y = ship.destY;
          ship.arrived = true;
          result.justArrived = true;
          return result;
        }
      } else {
        const desiredHeading = Math.atan2(dy, dx);
        let diff = desiredHeading - ship.heading;
        while (diff > Math.PI) diff -= TWO_PI;
        while (diff < -Math.PI) diff += TWO_PI;
        ship.heading += diff * Math.min(1, dt * 6.5);
        ship.vx = Math.cos(ship.heading) * ship.speed * speedMultiplier;
        ship.vy = Math.sin(ship.heading) * ship.speed * speedMultiplier;
        ship.x = clamp(ship.x + ship.vx * dt, 0.02, 0.98);
        ship.y = clamp(ship.y + ship.vy * dt, 0.05, 0.95);
      }
      if (ship.wakeTrail.length === 0 || Math.hypot(
        ship.x - ship.wakeTrail[ship.wakeTrail.length - 1].x,
        ship.y - ship.wakeTrail[ship.wakeTrail.length - 1].y
      ) > 0.012) {
        ship.wakeTrail.push({ x: ship.x, y: ship.y, age: 0 });
        if (ship.wakeTrail.length > 26) ship.wakeTrail.shift();
      }
      for (let i = ship.wakeTrail.length - 1; i >= 0; i--) {
        ship.wakeTrail[i].age += dt;
        if (ship.wakeTrail[i].age > 3.2) ship.wakeTrail.splice(i, 1);
      }
      const localWave = this.getWaveHeightAt(ship.x, ship.y);
      ship.currentWaveHeight = localWave;
      if (localWave > ship.maxWaveEncountered) {
        ship.maxWaveEncountered = localWave;
      }
      const inHarbor = ship.x < 0.085 || ship.x > 0.915;
      if (!inHarbor) {
        if (localWave >= 29) {
          ship.hullStress = clamp(ship.hullStress + 95 * dt, 0, 100);
          ship.warningTimer += dt;
          result.creaking = true;
        } else if (localWave >= 23.5) {
          const excess = (localWave - 23.5) / 5.5;
          ship.hullStress = clamp(ship.hullStress + (16 + excess * 36) * dt, 0, 100);
          ship.warningTimer += dt;
          result.creaking = true;
        } else if (localWave >= 18.5) {
          ship.hullStress = clamp(ship.hullStress + 4.5 * dt, 0, 100);
        } else {
          ship.hullStress = clamp(ship.hullStress - 5.5 * dt, 0, 100);
        }
        if (ship.hullStress >= 100) {
          ship.fractured = true;
          result.justFractured = true;
        }
      }
      return result;
    }
  };

  // src/renderer.ts
  var OscilloscopeRenderer = class {
    offCanvas;
    offCtx;
    imgData;
    constructor() {
      this.offCanvas = document.createElement("canvas");
      this.offCanvas.width = GRID_COLS;
      this.offCanvas.height = GRID_ROWS;
      const ctx = this.offCanvas.getContext("2d");
      if (!ctx) throw new Error("Failed to create offscreen 2D context");
      this.offCtx = ctx;
      this.imgData = ctx.createImageData(GRID_COLS, GRID_ROWS);
    }
    /** Render the main 2D dark-sea oscilloscope wave tank */
    renderTank(canvas, ctx, physics, state) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      ctx.save();
      if (state.shakeTimer > 0) {
        const mag = state.shakeMagnitude * state.shakeTimer;
        const ox = (Math.random() - 0.5) * mag;
        const oy = (Math.random() - 0.5) * mag;
        ctx.translate(ox, oy);
      }
      this.paintHeightfield(physics);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.offCanvas, 0, 0, w, h);
      this.drawCoordinateGrid(ctx, w, h, state.zone);
      this.drawOscilloscopeCrests(ctx, w, h, physics);
      this.drawCurrentStreamlines(ctx, w, h, state.zone, state.surge, state.time);
      this.drawPorts(ctx, w, h, state.ships, state.time);
      this.drawBuoys(ctx, w, h, state.zone, physics.forecastSync, state.time);
      this.drawConvergenceZones(
        ctx,
        w,
        h,
        physics.convergenceZones,
        physics.forecastSync,
        state.time
      );
      this.drawRoutesAndWaypoints(ctx, w, h, state);
      this.drawShips(ctx, w, h, state);
      this.drawParticles(ctx, w, h, state.particles);
      if (state.surge.intensity > 0.02) {
        this.drawStormSurgeOverlay(ctx, w, h, state.surge, state.time);
      }
      if (state.fractureFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 32, 72, ${clamp(state.fractureFlash * 0.42, 0, 0.45)})`;
        ctx.fillRect(0, 0, w, h);
      }
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,6,14,0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    paintHeightfield(physics) {
      const data = this.imgData.data;
      const hMap = physics.heightMap;
      const elev = physics.elevation;
      for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
        const H = hMap[i];
        const E = elev[i];
        const crestBoost = E > 0 ? clamp(E / 14, 0, 1) : 0;
        let r = 3;
        let g = 10;
        let b = 20;
        if (H < 10) {
          const t = H / 10;
          r = 3 + t * 5;
          g = 10 + t * 24;
          b = 20 + t * 34;
        } else if (H < 18) {
          const t = (H - 10) / 8;
          r = 8 + t * 8;
          g = 34 + t * 62;
          b = 54 + t * 72;
        } else if (H < 24) {
          const t = (H - 18) / 6;
          r = 16 + t * 175;
          g = 96 + t * 64;
          b = 126 - t * 68;
        } else if (H < 29) {
          const t = (H - 24) / 5;
          r = 191 + t * 60;
          g = 160 - t * 108;
          b = 58 + t * 24;
        } else {
          const t = clamp((H - 29) / 7, 0, 1);
          r = 251 + t * 4;
          g = 52 + t * 145;
          b = 82 + t * 130;
        }
        const hl = crestBoost * 26;
        const p = i * 4;
        data[p] = clamp(r + hl * 0.6, 0, 255);
        data[p + 1] = clamp(g + hl * 1.1, 0, 255);
        data[p + 2] = clamp(b + hl * 1.2, 0, 255);
        data[p + 3] = 255;
      }
      this.offCtx.putImageData(this.imgData, 0, 0);
    }
    drawCoordinateGrid(ctx, w, h, zone) {
      const cols = 10;
      const rows = 6;
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
      ctx.beginPath();
      for (let c = 1; c < cols; c++) {
        const x = Math.round(c / cols * w) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.round(r / rows * h) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
      ctx.beginPath();
      for (let c = 1; c < cols; c += 2) {
        const x = c / cols * w;
        for (let r = 1; r < rows; r += 2) {
          const y = r / rows * h;
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
        }
      }
      ctx.stroke();
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(103, 232, 249, 0.45)";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${zone.latLabel}  ${zone.lonLabel} \xB7 GRID 2.5 NM`, w - 12, h - 8);
    }
    drawOscilloscopeCrests(ctx, w, h, physics) {
      const scanRows = 20;
      const sampleCols = 64;
      const elev = physics.elevation;
      const hMap = physics.heightMap;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let sr = 1; sr < scanRows; sr++) {
        const ny = sr / scanRows;
        const gRow = clamp(Math.floor(ny * GRID_ROWS), 0, GRID_ROWS - 1);
        const baseY = ny * h;
        for (let sc = 0; sc < sampleCols - 1; sc++) {
          const nx0 = sc / (sampleCols - 1);
          const nx1 = (sc + 1) / (sampleCols - 1);
          const gCol0 = clamp(Math.floor(nx0 * (GRID_COLS - 1)), 0, GRID_COLS - 1);
          const gCol1 = clamp(Math.floor(nx1 * (GRID_COLS - 1)), 0, GRID_COLS - 1);
          const idx0 = gRow * GRID_COLS + gCol0;
          const idx1 = gRow * GRID_COLS + gCol1;
          const hAvg = (hMap[idx0] + hMap[idx1]) * 0.5;
          if (hAvg < 9.5) continue;
          const disp0 = -clamp(elev[idx0], -18, 28) * (h * 145e-5);
          const disp1 = -clamp(elev[idx1], -18, 28) * (h * 145e-5);
          let stroke;
          let lw = 1.1;
          if (hAvg >= 27.5) {
            stroke = "rgba(255, 62, 108, 0.92)";
            lw = 2.1;
          } else if (hAvg >= 22) {
            stroke = "rgba(251, 191, 36, 0.78)";
            lw = 1.6;
          } else if (hAvg >= 15.5) {
            stroke = "rgba(34, 238, 240, 0.52)";
            lw = 1.25;
          } else {
            stroke = "rgba(20, 184, 166, 0.26)";
            lw = 1;
          }
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(nx0 * w, baseY + disp0);
          ctx.lineTo(nx1 * w, baseY + disp1);
          ctx.stroke();
        }
      }
    }
    drawCurrentStreamlines(ctx, w, h, zone, surge, time) {
      const speed = zone.current.speed + surge.currentOffset * surge.intensity;
      const bandTop = (zone.current.yCenter - zone.current.bandWidth * 0.85) * h;
      const bandBot = (zone.current.yCenter + zone.current.bandWidth * 0.85) * h;
      const grad = ctx.createLinearGradient(0, bandTop, 0, bandBot);
      grad.addColorStop(0, "rgba(6, 182, 212, 0)");
      grad.addColorStop(0.5, "rgba(6, 182, 212, 0.075)");
      grad.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(w * 0.09, bandTop, w * 0.82, bandBot - bandTop);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 1.25;
      const rows = 3;
      const cols = 7;
      const drift = time * (0.045 + speed * 0.012) % 1;
      for (let r = 0; r < rows; r++) {
        const ry = zone.current.yCenter + (r - 1) * zone.current.bandWidth * 0.65;
        for (let c = 0; c < cols; c++) {
          let nx = 0.12 + (c / cols - drift + 1) % 1 * 0.76;
          const meander = 0.045 * Math.sin(nx * 5.2 + time * 0.18 + zone.id);
          const px = nx * w;
          const py = (ry + meander) * h;
          ctx.beginPath();
          ctx.moveTo(px + 10, py);
          ctx.lineTo(px - 8, py);
          ctx.moveTo(px - 3, py - 4);
          ctx.lineTo(px - 8, py);
          ctx.lineTo(px - 3, py + 4);
          ctx.stroke();
        }
      }
    }
    drawPorts(ctx, w, h, ships, time) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 3);
      const westGrad = ctx.createLinearGradient(0, 0, w * 0.08, 0);
      westGrad.addColorStop(0, "rgba(14, 165, 233, 0.20)");
      westGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = westGrad;
      ctx.fillRect(0, 0, w * 0.08, h);
      const eastGrad = ctx.createLinearGradient(w * 0.92, 0, w, 0);
      eastGrad.addColorStop(0, "rgba(16, 185, 129, 0)");
      eastGrad.addColorStop(1, `rgba(16, 185, 129, ${0.18 + pulse * 0.08})`);
      ctx.fillStyle = eastGrad;
      ctx.fillRect(w * 0.92, 0, w * 0.08, h);
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.moveTo(w * 0.075, 16);
      ctx.lineTo(w * 0.075, h - 16);
      ctx.stroke();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      ctx.beginPath();
      ctx.moveTo(w * 0.925, 16);
      ctx.lineTo(w * 0.925, h - 16);
      ctx.stroke();
      ctx.restore();
      for (const ship of ships) {
        const dx = ship.destX * w;
        const dy = ship.destY * h;
        ctx.save();
        ctx.strokeStyle = ship.arrived ? "#34d399" : ship.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(dx, dy, 11 + pulse * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = ship.arrived ? "rgba(52, 211, 153, 0.45)" : "rgba(16, 185, 129, 0.25)";
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 9px "Space Mono", monospace';
        ctx.fillStyle = "#a7f3d0";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(ship.arrived ? "DOCKED" : "PORT", dx - 16, dy);
        ctx.restore();
      }
    }
    drawBuoys(ctx, w, h, zone, forecastSync, time) {
      const synced = forecastSync >= 82;
      for (let i = 0; i < zone.buoys.length; i++) {
        const buoy = zone.buoys[i];
        const bx = buoy.x * w;
        const by = buoy.y * h;
        const ping = (time * 0.7 + i * 0.37) % 1;
        ctx.strokeStyle = synced ? `rgba(52, 211, 153, ${(1 - ping) * 0.55})` : `rgba(245, 158, 11, ${(1 - ping) * 0.5})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, 5 + ping * 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = synced ? "#34d399" : "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(bx, by - 5);
        ctx.lineTo(bx + 5, by);
        ctx.lineTo(bx, by + 5);
        ctx.lineTo(bx - 5, by);
        ctx.closePath();
        ctx.fill();
        ctx.font = '600 9px "Space Mono", monospace';
        ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(buoy.label, bx, by + 7);
      }
    }
    drawConvergenceZones(ctx, w, h, zones, forecastSync, time) {
      const syncNorm = clamp(forecastSync / 100, 0.25, 1);
      for (const cz of zones) {
        const cx = cz.x * w;
        const cy = cz.y * h;
        const radPx = cz.radius * Math.min(w, h) * 1.12;
        const pulse = 0.5 + 0.5 * Math.sin(time * (cz.isRogue ? 7 : 4.2));
        ctx.save();
        const baseAlpha = (0.3 + 0.65 * syncNorm) * (cz.isRogue ? 1 : 0.78);
        const color = cz.isRogue ? "255, 46, 85" : "245, 158, 11";
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radPx * 1.25);
        grad.addColorStop(0, `rgba(${color}, ${baseAlpha * 0.36})`);
        grad.addColorStop(0.65, `rgba(${color}, ${baseAlpha * 0.14})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radPx * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${color}, ${baseAlpha * (0.55 + pulse * 0.45)})`;
        ctx.lineWidth = cz.isRogue ? 2 : 1.4;
        ctx.setLineDash(cz.isRogue ? [6, 4] : [4, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, radPx * (0.94 + pulse * 0.12), 0, Math.PI * 2);
        ctx.stroke();
        if (forecastSync >= 45) {
          ctx.setLineDash([]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx - 8, cy);
          ctx.lineTo(cx + 8, cy);
          ctx.moveTo(cx, cy - 8);
          ctx.lineTo(cx, cy + 8);
          ctx.stroke();
          const label = cz.isRogue ? `${cz.peakHeight.toFixed(1)}m ROGUE` : `${cz.peakHeight.toFixed(1)}m PEAK`;
          ctx.font = '700 10px "Space Mono", monospace';
          const tw = ctx.measureText(label).width;
          const px = cx - tw / 2 - 5;
          const py = cy - radPx - 16;
          ctx.fillStyle = "rgba(4, 11, 20, 0.82)";
          ctx.fillRect(px, py - 8, tw + 10, 15);
          ctx.strokeStyle = `rgba(${color}, ${baseAlpha * 0.8})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py - 8, tw + 10, 15);
          ctx.fillStyle = cz.isRogue ? "#ff6b8b" : "#fcd34d";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, cx, py);
        }
        ctx.restore();
      }
    }
    drawRoutesAndWaypoints(ctx, w, h, state) {
      for (const ship of state.ships) {
        if (ship.arrived || ship.fractured) continue;
        const isSelected = ship.id === state.selectedShipId;
        ctx.save();
        ctx.strokeStyle = isSelected ? ship.color : "rgba(148, 163, 184, 0.42)";
        ctx.lineWidth = isSelected ? 2.2 : 1.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(ship.x * w, ship.y * h);
        for (const wp of ship.waypoints) {
          if (!wp.reached) {
            ctx.lineTo(wp.x * w, wp.y * h);
          }
        }
        ctx.lineTo(ship.destX * w, ship.destY * h);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < ship.waypoints.length; i++) {
          const wp = ship.waypoints[i];
          if (wp.reached) continue;
          const wx = wp.x * w;
          const wy = wp.y * h;
          const isDrag = state.draggingWaypoint?.shipId === ship.id && state.draggingWaypoint?.wpIndex === i;
          const isHover = state.hoverWaypoint?.shipId === ship.id && state.hoverWaypoint?.wpIndex === i;
          const r = isDrag ? 11 : isHover ? 9.5 : isSelected ? 8 : 6;
          ctx.fillStyle = isDrag ? "rgba(56, 189, 248, 0.35)" : isSelected ? "rgba(56, 189, 248, 0.16)" : "rgba(148, 163, 184, 0.12)";
          ctx.beginPath();
          ctx.arc(wx, wy, r + 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#040d1a";
          ctx.strokeStyle = isDrag || isHover ? "#ffffff" : ship.color;
          ctx.lineWidth = isDrag ? 2.4 : 1.8;
          ctx.beginPath();
          ctx.arc(wx, wy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = ship.color;
          ctx.beginPath();
          ctx.arc(wx, wy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          if (isSelected) {
            ctx.font = '700 9px "Space Mono", monospace';
            ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillText(`W${i + 1}`, wx, wy - r - 4);
          }
        }
        ctx.restore();
      }
    }
    drawShips(ctx, w, h, state) {
      for (const ship of state.ships) {
        if (ship.fractured || ship.arrived) continue;
        const sx = ship.x * w;
        const sy = ship.y * h;
        const isSelected = ship.id === state.selectedShipId;
        if (ship.wakeTrail.length > 1) {
          ctx.save();
          for (let i = 1; i < ship.wakeTrail.length; i++) {
            const p0 = ship.wakeTrail[i - 1];
            const p1 = ship.wakeTrail[i];
            const alpha = clamp(1 - p1.age / 3.2, 0, 1) * 0.42;
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
            ctx.lineWidth = 1.5 + i / ship.wakeTrail.length * 2.5;
            ctx.beginPath();
            ctx.moveTo(p0.x * w, p0.y * h);
            ctx.lineTo(p1.x * w, p1.y * h);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.save();
        ctx.translate(sx, sy);
        if (!ship.departed) {
          const remain = Math.max(0, ship.departDelay - state.zoneTime);
          ctx.font = '700 10px "Space Mono", monospace';
          ctx.fillStyle = "#bae6fd";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(`T-${remain.toFixed(0)}s`, 16, 0);
        }
        if (isSelected) {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (ship.hullStress > 4) {
          const stressRatio = clamp(ship.hullStress / 100, 0, 1);
          ctx.strokeStyle = stressRatio > 0.65 ? "#ff2e55" : stressRatio > 0.3 ? "#f59e0b" : "#38bdf8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + stressRatio * Math.PI * 2);
          ctx.stroke();
        }
        ctx.rotate(ship.heading);
        ctx.fillStyle = "#0c1f35";
        ctx.strokeStyle = ship.hullStress > 65 ? "#ff4d6d" : ship.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(7, -6);
        ctx.lineTo(-13, -6);
        ctx.lineTo(-14, -4);
        ctx.lineTo(-14, 4);
        ctx.lineTo(-13, 6);
        ctx.lineTo(7, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ship.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-5, -3.5, 5, 7);
        ctx.fillRect(1.5, -3.5, 4.5, 7);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(-11.5, -3.5, 3.5, 7);
        ctx.fillStyle = "rgba(186, 230, 253, 0.25)";
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(30, -7);
        ctx.lineTo(30, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.font = '700 10px "Space Mono", monospace';
        const waveStr = `${ship.currentWaveHeight.toFixed(0)}m`;
        const tag = `${ship.name} \xB7 ${waveStr}`;
        const tw = ctx.measureText(tag).width;
        const tx = sx - tw / 2 - 4;
        const ty = sy + 20;
        ctx.fillStyle = "rgba(4, 10, 20, 0.84)";
        ctx.fillRect(tx, ty - 7, tw + 8, 14);
        ctx.fillStyle = ship.currentWaveHeight >= 25 ? "#ff6b8b" : ship.currentWaveHeight >= 19 ? "#fcd34d" : "#e0f2fe";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tag, sx, ty);
        ctx.restore();
      }
    }
    drawParticles(ctx, w, h, particles) {
      for (const p of particles) {
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        const px = p.x * w;
        const py = p.y * h;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.type === "ring") {
          const radius = p.size * (1.8 - alpha * 1.2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5 * alpha;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2, radius), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }
    }
    drawStormSurgeOverlay(ctx, w, h, surge, time) {
      const k = surge.intensity;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.22 * k})`;
      ctx.lineWidth = 1.2;
      const dx = Math.cos(surge.windAngle) * 44;
      const dy = Math.sin(surge.windAngle) * 44;
      for (let i = 0; i < 26; i++) {
        const seed = i * 97.3;
        const px = ((seed * 13.7 + time * dx * 4.5) % w + w) % w;
        const py = ((seed * 29.1 + time * dy * 4.5) % h + h) % h;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py + dy);
        ctx.stroke();
      }
      const pulse = 0.5 + 0.5 * Math.sin(time * 8);
      ctx.strokeStyle = `rgba(245, 158, 11, ${(0.35 + pulse * 0.35) * k})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.restore();
    }
    /** Render the live dual-trace oscilloscope monitor (Buoy Telemetry vs. Player Forecast) */
    renderOscilloscope(canvas, ctx, physics, zone, playerTuning, time) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#030b14";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 8; i++) {
        const x = i / 8 * w;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let j = 1; j < 4; j++) {
        const y = j / 4 * h;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      const samples = 72;
      const midY = h * 0.5;
      const ampY = h * 0.36;
      ctx.save();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const val = physics.sampleOscilloscopeTrace(zone, physics.effectiveTarget, time, u);
        const px = u * w;
        const py = midY - val * ampY;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      const locked = physics.forecastSync >= 85;
      ctx.save();
      ctx.strokeStyle = locked ? "#34d399" : "#22d3ee";
      ctx.lineWidth = 2;
      ctx.shadowColor = locked ? "rgba(52, 211, 153, 0.65)" : "rgba(34, 211, 238, 0.65)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const val = physics.sampleOscilloscopeTrace(zone, playerTuning, time, u);
        const px = u * w;
        const py = midY - val * ampY;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText("--- BUOY", 6, 4);
      ctx.textAlign = "right";
      ctx.fillStyle = locked ? "#34d399" : "#22d3ee";
      ctx.fillText(locked ? "LOCKED" : "MODEL", w - 6, 4);
    }
  };

  // src/zones.ts
  var OCEAN_ZONES = [
    {
      id: 1,
      code: "ZONE 01",
      name: "Agulhas Fringe",
      subtitle: "Opposing current shears dual swells into localized 30m peaks",
      latLabel: "34\xB048\u2032S",
      lonLabel: "24\xB012\u2032E",
      swells: [
        { amplitude: 5.4, frequency: 2.8, angle: 0.28, speed: 1.45, phase: 0.4 },
        { amplitude: 4.8, frequency: 3.1, angle: -0.46, speed: 1.28, phase: 1.9 }
      ],
      current: {
        yCenter: 0.5,
        bandWidth: 0.19,
        speed: 3.2,
        angle: Math.PI
      },
      targetTuning: {
        frequency: 0.13,
        currentSpeed: 3.2,
        phaseDeg: 110
      },
      initialTuning: {
        frequency: 0.1,
        currentSpeed: 2.1,
        phaseDeg: 65
      },
      focusGain: 1.22,
      buoys: [
        { x: 0.34, y: 0.26, label: "B-01" },
        { x: 0.66, y: 0.72, label: "B-02" }
      ],
      ships: [
        {
          id: "ship-1",
          name: "MV HORIZON",
          departDelay: 0,
          startY: 0.5,
          destY: 0.48,
          speed: 0.042,
          cargoValue: 2500,
          color: "#38bdf8"
        }
      ],
      surges: []
    },
    {
      id: 2,
      code: "ZONE 02",
      name: "Draupner Bank",
      subtitle: "North Sea crossing swells with mid-voyage Storm Surge shift",
      latLabel: "58\xB011\u2032N",
      lonLabel: "02\xB028\u2032E",
      swells: [
        { amplitude: 5.6, frequency: 3.2, angle: 0.42, speed: 1.55, phase: 0.9 },
        { amplitude: 5.2, frequency: 3.5, angle: -0.52, speed: 1.38, phase: 2.5 }
      ],
      current: {
        yCenter: 0.46,
        bandWidth: 0.21,
        speed: 3.8,
        angle: Math.PI + 0.08
      },
      targetTuning: {
        frequency: 0.16,
        currentSpeed: 3.8,
        phaseDeg: 185
      },
      initialTuning: {
        frequency: 0.12,
        currentSpeed: 2.5,
        phaseDeg: 130
      },
      focusGain: 1.28,
      buoys: [
        { x: 0.28, y: 0.3, label: "B-04" },
        { x: 0.56, y: 0.52, label: "B-05" },
        { x: 0.78, y: 0.74, label: "B-06" }
      ],
      ships: [
        {
          id: "ship-1",
          name: "MV BOREALIS",
          departDelay: 0,
          startY: 0.34,
          destY: 0.38,
          speed: 0.04,
          cargoValue: 2800,
          color: "#38bdf8"
        },
        {
          id: "ship-2",
          name: "MV PELAGIC",
          departDelay: 5,
          startY: 0.68,
          destY: 0.64,
          speed: 0.041,
          cargoValue: 2800,
          color: "#34d399"
        }
      ],
      surges: [
        {
          triggerTime: 10.5,
          duration: 12,
          freqShift: 0.04,
          currentShift: 1.1,
          phaseShift: 65,
          ampBoost: 0.14,
          windAngle: 2.65
        }
      ]
    },
    {
      id: 3,
      code: "ZONE 03",
      name: "Cape Horn Shear",
      subtitle: "Triple swell intersection across a narrow opposing current jet",
      latLabel: "55\xB058\u2032S",
      lonLabel: "67\xB016\u2032W",
      swells: [
        { amplitude: 5, frequency: 3.4, angle: 0.35, speed: 1.65, phase: 0.2 },
        { amplitude: 4.8, frequency: 3.8, angle: -0.48, speed: 1.48, phase: 1.7 },
        { amplitude: 3.4, frequency: 2.5, angle: 0.92, speed: 1.15, phase: 3.4 }
      ],
      current: {
        yCenter: 0.52,
        bandWidth: 0.23,
        speed: 4.4,
        angle: Math.PI - 0.1
      },
      targetTuning: {
        frequency: 0.18,
        currentSpeed: 4.4,
        phaseDeg: 245
      },
      initialTuning: {
        frequency: 0.13,
        currentSpeed: 3,
        phaseDeg: 175
      },
      focusGain: 1.3,
      buoys: [
        { x: 0.3, y: 0.24, label: "C-01" },
        { x: 0.52, y: 0.55, label: "C-02" },
        { x: 0.74, y: 0.28, label: "C-03" }
      ],
      ships: [
        {
          id: "ship-1",
          name: "MV MAGELLAN",
          departDelay: 0,
          startY: 0.26,
          destY: 0.7,
          speed: 0.039,
          cargoValue: 3400,
          color: "#38bdf8"
        },
        {
          id: "ship-2",
          name: "MV ALBATROSS",
          departDelay: 3.5,
          startY: 0.74,
          destY: 0.3,
          speed: 0.039,
          cargoValue: 3400,
          color: "#34d399"
        }
      ],
      surges: [
        {
          triggerTime: 9,
          duration: 13,
          freqShift: -0.04,
          currentShift: 1.2,
          phaseShift: -75,
          ampBoost: 0.16,
          windAngle: 3.45
        }
      ]
    },
    {
      id: 4,
      code: "ZONE 04",
      name: "North Atlantic Trench",
      subtitle: "Three-vessel convoy navigating twin convergence corridors",
      latLabel: "47\xB019\u2032N",
      lonLabel: "31\xB045\u2032W",
      swells: [
        { amplitude: 5.2, frequency: 3.7, angle: 0.44, speed: 1.72, phase: 1.1 },
        { amplitude: 4.9, frequency: 4.1, angle: -0.56, speed: 1.54, phase: 2.8 },
        { amplitude: 3.7, frequency: 2.9, angle: -1.05, speed: 1.26, phase: 0.6 }
      ],
      current: {
        yCenter: 0.48,
        bandWidth: 0.25,
        speed: 4.7,
        angle: Math.PI + 0.12
      },
      targetTuning: {
        frequency: 0.2,
        currentSpeed: 4.7,
        phaseDeg: 310
      },
      initialTuning: {
        frequency: 0.14,
        currentSpeed: 3.1,
        phaseDeg: 220
      },
      focusGain: 1.32,
      buoys: [
        { x: 0.26, y: 0.7, label: "N-11" },
        { x: 0.5, y: 0.3, label: "N-12" },
        { x: 0.75, y: 0.62, label: "N-13" }
      ],
      ships: [
        {
          id: "ship-1",
          name: "MV VANGUARD",
          departDelay: 0,
          startY: 0.24,
          destY: 0.26,
          speed: 0.038,
          cargoValue: 3800,
          color: "#38bdf8"
        },
        {
          id: "ship-2",
          name: "MV MERIDIAN",
          departDelay: 4.5,
          startY: 0.52,
          destY: 0.5,
          speed: 0.04,
          cargoValue: 3800,
          color: "#34d399"
        },
        {
          id: "ship-3",
          name: "MV SOLSTICE",
          departDelay: 9,
          startY: 0.78,
          destY: 0.74,
          speed: 0.039,
          cargoValue: 3800,
          color: "#a78bfa"
        }
      ],
      surges: [
        {
          triggerTime: 8.5,
          duration: 11,
          freqShift: 0.03,
          currentShift: 1,
          phaseShift: 80,
          ampBoost: 0.18,
          windAngle: 2.35
        }
      ]
    },
    {
      id: 5,
      code: "ZONE 05",
      name: "Southern Ocean Abyss",
      subtitle: "Quad-band constructive interference & double squall front",
      latLabel: "61\xB004\u2032S",
      lonLabel: "104\xB050\u2032E",
      swells: [
        { amplitude: 4.9, frequency: 3.9, angle: 0.36, speed: 1.82, phase: 0.5 },
        { amplitude: 4.8, frequency: 4.3, angle: -0.5, speed: 1.62, phase: 2.1 },
        { amplitude: 3.5, frequency: 3, angle: 0.98, speed: 1.32, phase: 4 },
        { amplitude: 3.1, frequency: 2.6, angle: -1.12, speed: 1.18, phase: 1.3 }
      ],
      current: {
        yCenter: 0.5,
        bandWidth: 0.28,
        speed: 5.1,
        angle: Math.PI
      },
      targetTuning: {
        frequency: 0.21,
        currentSpeed: 5.1,
        phaseDeg: 75
      },
      initialTuning: {
        frequency: 0.14,
        currentSpeed: 3.4,
        phaseDeg: 170
      },
      focusGain: 1.35,
      buoys: [
        { x: 0.25, y: 0.28, label: "S-01" },
        { x: 0.5, y: 0.5, label: "S-02" },
        { x: 0.76, y: 0.72, label: "S-03" }
      ],
      ships: [
        {
          id: "ship-1",
          name: "MV LEVIATHAN",
          departDelay: 0,
          startY: 0.22,
          destY: 0.72,
          speed: 0.037,
          cargoValue: 4800,
          color: "#38bdf8"
        },
        {
          id: "ship-2",
          name: "MV ENDURANCE",
          departDelay: 4,
          startY: 0.5,
          destY: 0.24,
          speed: 0.039,
          cargoValue: 4800,
          color: "#34d399"
        },
        {
          id: "ship-3",
          name: "MV KESTREL",
          departDelay: 8.5,
          startY: 0.78,
          destY: 0.54,
          speed: 0.038,
          cargoValue: 4800,
          color: "#a78bfa"
        }
      ],
      surges: [
        {
          triggerTime: 7.5,
          duration: 8.5,
          freqShift: -0.05,
          currentShift: 0.8,
          phaseShift: 95,
          ampBoost: 0.18,
          windAngle: 2.85
        },
        {
          triggerTime: 18,
          duration: 9,
          freqShift: 0.03,
          currentShift: 0.9,
          phaseShift: -85,
          ampBoost: 0.2,
          windAngle: 3.6
        }
      ]
    }
  ];

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestUnlockedZone: 0,
    totalFunding: 0,
    bestFunding: 0,
    zonesCleared: 0,
    muted: false
  };
  var SAVE_KEY = "rogue_swell_save_v1";
  var RogueSwellGame = class {
    tankCanvas;
    tankCtx;
    scopeCanvas;
    scopeCtx;
    physics = new WavePhysicsEngine();
    renderer = new OscilloscopeRenderer();
    audio = new ForecasterAudio(false);
    screen = "title";
    paused = false;
    speedMultiplier = 1;
    zoneIndex = 0;
    zone = OCEAN_ZONES[0];
    time = 0;
    zoneTime = 0;
    tuning = { ...OCEAN_ZONES[0].initialTuning };
    ships = [];
    selectedShipId = null;
    particles = [];
    surge = {
      active: false,
      intensity: 0,
      warningBannerTimer: 0,
      windAngle: 2.8,
      triggeredIndices: [],
      freqOffset: 0,
      currentOffset: 0,
      phaseOffset: 0,
      ampBoost: 0
    };
    draggingWaypoint = null;
    hoverWaypoint = null;
    shakeTimer = 0;
    shakeMagnitude = 0;
    fractureFlash = 0;
    fracturedReason = "";
    syncSamples = 0;
    syncAccumulator = 0;
    wasLocked = false;
    funding = 0;
    saveData = { ...DEFAULT_SAVE };
    lastReward = null;
    isCoarsePointer = false;
    rafId = 0;
    lastFrameMs = 0;
    uiUpdateAccum = 0;
    keysDown = /* @__PURE__ */ new Set();
    unsubscribeAutoSave = null;
    // Cached DOM references
    elZoneBadge;
    elConvoyCount;
    elFunding;
    elRogueProb;
    elRogueBar;
    elMaxWave;
    elSyncBadge;
    elSurgeBanner;
    elControlHint;
    elHullStress;
    elStressBar;
    elZoneSub;
    elFreqInput;
    elCurrInput;
    elPhaseInput;
    elFreqVal;
    elCurrVal;
    elPhaseVal;
    elFreqRow;
    elCurrRow;
    elPhaseRow;
    elBtnMute;
    elBtnSpeed;
    elBtnResetRoute;
    elShipTabs;
    elTitleOverlay;
    elZoneClearOverlay;
    elFractureOverlay;
    elVictoryOverlay;
    elBtnStart;
    elBtnNextZone;
    elBtnRetry;
    elBtnPlayAgain;
    elClearTitle;
    elClearCargo;
    elClearStress;
    elClearSync;
    elClearTotal;
    elFractureDesc;
    elVictoryFunding;
    elVictoryBest;
    constructor() {
      const tank = document.getElementById("wave-tank");
      const scope = document.getElementById("oscilloscope-canvas");
      if (!tank || !scope) throw new Error("Missing canvas elements");
      const tCtx = tank.getContext("2d");
      const sCtx = scope.getContext("2d");
      if (!tCtx || !sCtx) throw new Error("Unable to acquire 2D contexts");
      this.tankCanvas = tank;
      this.tankCtx = tCtx;
      this.scopeCanvas = scope;
      this.scopeCtx = sCtx;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindDom();
      this.bindEvents();
      this.registerWindowHandle();
    }
    async init() {
      await Promise.allSettled([
        document.fonts?.ready,
        this.audio.preload(),
        this.hydrateSave()
      ]);
      this.loadZone(0, false);
      this.resizeCanvases();
      this.updateHintCopy();
      this.syncOverlayVisibility();
      this.updateHudDom();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: {
            ...this.saveData,
            totalFunding: this.funding,
            bestFunding: Math.max(this.saveData.bestFunding, this.funding),
            muted: this.audio.isMuted()
          }
        }),
        { intervalMs: 12e3 }
      );
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            ...DEFAULT_SAVE,
            ...loaded,
            highestUnlockedZone: Number.isFinite(loaded.highestUnlockedZone) ? clamp(Math.floor(loaded.highestUnlockedZone), 0, OCEAN_ZONES.length - 1) : 0,
            totalFunding: Number.isFinite(loaded.totalFunding) ? loaded.totalFunding : 0,
            bestFunding: Number.isFinite(loaded.bestFunding) ? loaded.bestFunding : 0,
            zonesCleared: Number.isFinite(loaded.zonesCleared) ? loaded.zonesCleared : 0,
            muted: Boolean(loaded.muted)
          };
          this.audio.setMuted(this.saveData.muted);
        }
      } catch {
        this.saveData = { ...DEFAULT_SAVE };
      }
    }
    persistSave() {
      this.saveData.bestFunding = Math.max(this.saveData.bestFunding, this.funding);
      this.saveData.totalFunding = this.funding;
      this.saveData.muted = this.audio.isMuted();
      void saveState(SAVE_KEY, this.saveData);
    }
    bindDom() {
      const q = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing DOM element #${id}`);
        return el;
      };
      this.elZoneBadge = q("hud-zone-badge");
      this.elConvoyCount = q("hud-convoy-count");
      this.elFunding = q("hud-funding");
      this.elRogueProb = q("hud-rogue-prob");
      this.elRogueBar = q("hud-rogue-bar");
      this.elMaxWave = q("hud-max-wave");
      this.elSyncBadge = q("hud-sync-badge");
      this.elSurgeBanner = q("storm-surge-banner");
      this.elControlHint = q("control-hint");
      this.elHullStress = q("hud-hull-stress");
      this.elStressBar = q("hud-stress-bar");
      this.elZoneSub = q("hud-zone-sub");
      this.elFreqInput = q("dial-freq");
      this.elCurrInput = q("dial-curr");
      this.elPhaseInput = q("dial-phase");
      this.elFreqVal = q("val-freq");
      this.elCurrVal = q("val-curr");
      this.elPhaseVal = q("val-phase");
      this.elFreqRow = q("row-freq");
      this.elCurrRow = q("row-curr");
      this.elPhaseRow = q("row-phase");
      this.elBtnMute = q("btn-mute");
      this.elBtnSpeed = q("btn-speed");
      this.elBtnResetRoute = q("btn-reset-route");
      this.elShipTabs = q("ship-tabs");
      this.elTitleOverlay = q("overlay-title");
      this.elZoneClearOverlay = q("overlay-zone-clear");
      this.elFractureOverlay = q("overlay-fracture");
      this.elVictoryOverlay = q("overlay-victory");
      this.elBtnStart = q("btn-start");
      this.elBtnNextZone = q("btn-next-zone");
      this.elBtnRetry = q("btn-retry");
      this.elBtnPlayAgain = q("btn-play-again");
      this.elClearTitle = q("clear-title");
      this.elClearCargo = q("clear-cargo");
      this.elClearStress = q("clear-stress");
      this.elClearSync = q("clear-sync");
      this.elClearTotal = q("clear-total");
      this.elFractureDesc = q("fracture-desc");
      this.elVictoryFunding = q("victory-funding");
      this.elVictoryBest = q("victory-best");
    }
    bindEvents() {
      window.addEventListener("resize", () => this.resizeCanvases());
      const unlockOnce = () => {
        this.audio.unlockAndStartBgm();
      };
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("keydown", unlockOnce, { passive: true });
      this.elBtnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSyncLock();
        this.startNewCampaign();
      });
      this.elBtnNextZone.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playWaypointPing();
        if (this.zoneIndex + 1 < OCEAN_ZONES.length) {
          this.loadZone(this.zoneIndex + 1, true);
        } else {
          this.screen = "victory";
          this.syncOverlayVisibility();
        }
      });
      this.elBtnRetry.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playWaypointPing();
        this.loadZone(this.zoneIndex, true);
      });
      this.elBtnPlayAgain.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSyncLock();
        this.startNewCampaign();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
        this.persistSave();
      });
      this.elBtnSpeed.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.speedMultiplier = this.speedMultiplier === 1 ? 0.5 : 1;
        this.elBtnSpeed.textContent = this.speedMultiplier === 1 ? "1.0\xD7" : "0.5\xD7";
        this.elBtnSpeed.classList.toggle("active", this.speedMultiplier < 1);
        this.audio.playDialClick(0.6);
      });
      this.elBtnResetRoute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.resetSelectedShipWaypoints();
        this.audio.playWaypointPing();
      });
      this.elFreqInput.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.tuning.frequency = parseFloat(this.elFreqInput.value);
        this.audio.playDialClick((this.tuning.frequency - 0.06) / 0.18);
        this.updateSliderReadouts();
      });
      this.elCurrInput.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.tuning.currentSpeed = parseFloat(this.elCurrInput.value);
        this.audio.playDialClick(this.tuning.currentSpeed / 6);
        this.updateSliderReadouts();
      });
      this.elPhaseInput.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.tuning.phaseDeg = parseFloat(this.elPhaseInput.value);
        this.audio.playDialClick(this.tuning.phaseDeg / 360);
        this.updateSliderReadouts();
      });
      this.tankCanvas.addEventListener("pointerdown", (e) => this.onTankPointerDown(e));
      window.addEventListener("pointermove", (e) => this.onTankPointerMove(e));
      window.addEventListener("pointerup", () => this.onTankPointerUp());
      window.addEventListener("pointercancel", () => this.onTankPointerUp());
      window.addEventListener("keydown", (e) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          if (document.activeElement?.tagName !== "INPUT") {
            e.preventDefault();
          }
        }
        this.keysDown.add(e.code);
        if (e.code === "Enter" || e.code === "Space") {
          if (this.screen === "title") {
            this.audio.unlockAndStartBgm();
            this.audio.playSyncLock();
            this.startNewCampaign();
            return;
          }
          if (this.screen === "gameover") {
            this.loadZone(this.zoneIndex, true);
            return;
          }
          if (this.screen === "zone_clear") {
            if (this.zoneIndex + 1 < OCEAN_ZONES.length) {
              this.loadZone(this.zoneIndex + 1, true);
            } else {
              this.screen = "victory";
              this.syncOverlayVisibility();
            }
            return;
          }
          if (this.screen === "victory") {
            this.startNewCampaign();
            return;
          }
          if (this.screen === "playing" && e.code === "Space") {
            this.speedMultiplier = this.speedMultiplier === 1 ? 0.5 : 1;
            this.elBtnSpeed.textContent = this.speedMultiplier === 1 ? "1.0\xD7" : "0.5\xD7";
            this.elBtnSpeed.classList.toggle("active", this.speedMultiplier < 1);
          }
        }
        if (this.screen === "playing") {
          if (e.code === "KeyR") {
            this.loadZone(this.zoneIndex, true);
          } else if (e.code === "KeyM") {
            this.audio.toggleMute();
            this.updateMuteButton();
          } else if (e.code === "Digit1" && this.ships[0]) {
            this.selectShip(this.ships[0].id);
          } else if (e.code === "Digit2" && this.ships[1]) {
            this.selectShip(this.ships[1].id);
          } else if (e.code === "Digit3" && this.ships[2]) {
            this.selectShip(this.ships[2].id);
          }
        }
      });
      window.addEventListener("keyup", (e) => {
        this.keysDown.delete(e.code);
      });
    }
    resizeCanvases() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tRect = this.tankCanvas.getBoundingClientRect();
      if (tRect.width > 0 && tRect.height > 0) {
        this.tankCanvas.width = Math.round(tRect.width * dpr);
        this.tankCanvas.height = Math.round(tRect.height * dpr);
        this.tankCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const sRect = this.scopeCanvas.getBoundingClientRect();
      if (sRect.width > 0 && sRect.height > 0) {
        this.scopeCanvas.width = Math.round(sRect.width * dpr);
        this.scopeCanvas.height = Math.round(sRect.height * dpr);
        this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    updateHintCopy() {
      if (this.isCoarsePointer) {
        this.elControlHint.textContent = "Drag waypoints or tap sea to steer \xB7 Align 3 dials to lock 30m rogue waves";
      } else {
        this.elControlHint.textContent = "Drag waypoints or click sea to steer \xB7 Tune FREQ / CURR / PHASE to expose 30m rogue peaks \xB7 SPACE: Slow-Mo";
      }
    }
    startNewCampaign() {
      this.funding = 0;
      this.loadZone(0, true);
    }
    loadZone(index, startPlaying) {
      this.zoneIndex = clamp(index, 0, OCEAN_ZONES.length - 1);
      this.zone = OCEAN_ZONES[this.zoneIndex];
      this.zoneTime = 0;
      this.tuning = { ...this.zone.initialTuning };
      this.particles = [];
      this.draggingWaypoint = null;
      this.hoverWaypoint = null;
      this.shakeTimer = 0;
      this.fractureFlash = 0;
      this.fracturedReason = "";
      this.syncSamples = 0;
      this.syncAccumulator = 0;
      this.wasLocked = false;
      this.speedMultiplier = 1;
      this.elBtnSpeed.textContent = "1.0\xD7";
      this.elBtnSpeed.classList.remove("active");
      this.surge = {
        active: false,
        intensity: 0,
        warningBannerTimer: 0,
        windAngle: 2.8,
        triggeredIndices: [],
        freqOffset: 0,
        currentOffset: 0,
        phaseOffset: 0,
        ampBoost: 0
      };
      this.ships = this.zone.ships.map((tpl) => {
        const y1 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.25, 0.14, 0.86);
        const y2 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.55, 0.14, 0.86);
        const y3 = clamp(tpl.startY + (tpl.destY - tpl.startY) * 0.82, 0.14, 0.86);
        return {
          id: tpl.id,
          name: tpl.name,
          x: 0.055,
          y: tpl.startY,
          vx: 0,
          vy: 0,
          heading: 0,
          speed: tpl.speed,
          departDelay: tpl.departDelay,
          departed: tpl.departDelay <= 0,
          arrived: false,
          fractured: false,
          hullStress: 0,
          maxWaveEncountered: 0,
          currentWaveHeight: 8,
          cargoValue: tpl.cargoValue,
          color: tpl.color,
          waypoints: [
            { x: 0.28, y: y1, reached: false },
            { x: 0.53, y: y2, reached: false },
            { x: 0.77, y: y3, reached: false }
          ],
          destX: 0.945,
          destY: tpl.destY,
          wakeTrail: [],
          warningTimer: 0
        };
      });
      this.selectedShipId = this.ships[0]?.id ?? null;
      this.elFreqInput.value = this.tuning.frequency.toFixed(3);
      this.elCurrInput.value = this.tuning.currentSpeed.toFixed(1);
      this.elPhaseInput.value = String(Math.round(this.tuning.phaseDeg));
      this.updateSliderReadouts();
      this.rebuildShipTabs();
      if (startPlaying) {
        this.screen = "playing";
      }
      this.syncOverlayVisibility();
      this.physics.updateField(this.zone, this.tuning, this.surge, this.time);
      this.updateHudDom();
    }
    resetSelectedShipWaypoints() {
      const ship = this.ships.find((s) => s.id === this.selectedShipId);
      if (!ship || ship.arrived || ship.fractured) return;
      const rem = ship.waypoints.filter((w) => !w.reached);
      const n = rem.length;
      if (n === 0) return;
      for (let i = 0; i < n; i++) {
        const frac = (i + 1) / (n + 1);
        rem[i].x = clamp(ship.x + (ship.destX - ship.x) * frac, 0.12, 0.88);
        rem[i].y = clamp(ship.y + (ship.destY - ship.y) * frac, 0.12, 0.88);
      }
    }
    selectShip(shipId) {
      this.selectedShipId = shipId;
      this.rebuildShipTabs();
    }
    rebuildShipTabs() {
      this.elShipTabs.innerHTML = "";
      for (let i = 0; i < this.ships.length; i++) {
        const ship = this.ships[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ship-tab";
        if (ship.id === this.selectedShipId) btn.classList.add("selected");
        if (ship.arrived) btn.classList.add("arrived");
        if (ship.fractured) btn.classList.add("fractured");
        btn.style.setProperty("--ship-color", ship.color);
        btn.textContent = `${i + 1}\xB7${ship.name.replace("MV ", "")}`;
        btn.addEventListener("click", () => {
          this.selectShip(ship.id);
          this.audio.playDialClick(0.7);
        });
        this.elShipTabs.appendChild(btn);
      }
    }
    getTankNormalizedCoords(e) {
      const rect = this.tankCanvas.getBoundingClientRect();
      const x = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0.04, 0.96);
      const y = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0.06, 0.94);
      return { x, y };
    }
    findClosestWaypoint(nx, ny, maxDistPx) {
      const rect = this.tankCanvas.getBoundingClientRect();
      const px = nx * rect.width;
      const py = ny * rect.height;
      let best = null;
      let bestDist = maxDistPx;
      for (const ship of this.ships) {
        if (ship.arrived || ship.fractured) continue;
        for (let i = 0; i < ship.waypoints.length; i++) {
          const wp = ship.waypoints[i];
          if (wp.reached) continue;
          const d = Math.hypot(wp.x * rect.width - px, wp.y * rect.height - py);
          if (d < bestDist) {
            bestDist = d;
            best = { shipId: ship.id, wpIndex: i };
          }
        }
      }
      return best;
    }
    onTankPointerDown(e) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const { x, y } = this.getTankNormalizedCoords(e);
      const hitRadius = this.isCoarsePointer ? 34 : 26;
      const hitWp = this.findClosestWaypoint(x, y, hitRadius);
      if (hitWp) {
        this.draggingWaypoint = hitWp;
        this.selectShip(hitWp.shipId);
        this.audio.playWaypointPing();
        return;
      }
      const rect = this.tankCanvas.getBoundingClientRect();
      for (const ship2 of this.ships) {
        if (ship2.arrived || ship2.fractured) continue;
        const d = Math.hypot((ship2.x - x) * rect.width, (ship2.y - y) * rect.height);
        if (d < 28) {
          this.selectShip(ship2.id);
          this.audio.playDialClick(0.8);
          return;
        }
      }
      const ship = this.ships.find((s) => s.id === this.selectedShipId && !s.arrived && !s.fractured) ?? this.ships.find((s) => !s.arrived && !s.fractured);
      if (!ship) return;
      this.selectShip(ship.id);
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < ship.waypoints.length; i++) {
        const wp = ship.waypoints[i];
        if (wp.reached) continue;
        const d = Math.hypot(wp.x - x, wp.y - y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        ship.waypoints[bestIdx].x = clamp(x, 0.1, 0.9);
        ship.waypoints[bestIdx].y = clamp(y, 0.08, 0.92);
        this.draggingWaypoint = { shipId: ship.id, wpIndex: bestIdx };
        this.audio.playWaypointPing();
      }
    }
    onTankPointerMove(e) {
      if (this.screen !== "playing") return;
      const { x, y } = this.getTankNormalizedCoords(e);
      if (this.draggingWaypoint) {
        const ship = this.ships.find((s) => s.id === this.draggingWaypoint.shipId);
        const wp = ship?.waypoints[this.draggingWaypoint.wpIndex];
        if (wp && !wp.reached) {
          wp.x = clamp(x, 0.1, 0.9);
          wp.y = clamp(y, 0.08, 0.92);
        }
        return;
      }
      this.hoverWaypoint = this.findClosestWaypoint(x, y, 24);
      this.tankCanvas.style.cursor = this.hoverWaypoint ? "grab" : "crosshair";
    }
    onTankPointerUp() {
      this.draggingWaypoint = null;
    }
    pollKeyboardAndGamepad(dt) {
      if (this.screen !== "playing") return;
      let freqDelta = 0;
      let currDelta = 0;
      let phaseDelta = 0;
      if (this.keysDown.has("KeyQ")) freqDelta -= 0.06 * dt;
      if (this.keysDown.has("KeyE")) freqDelta += 0.06 * dt;
      if (this.keysDown.has("KeyA") || this.keysDown.has("ArrowLeft")) currDelta -= 2.2 * dt;
      if (this.keysDown.has("KeyD") || this.keysDown.has("ArrowRight")) currDelta += 2.2 * dt;
      if (this.keysDown.has("KeyZ") || this.keysDown.has("ArrowDown")) phaseDelta -= 110 * dt;
      if (this.keysDown.has("KeyC") || this.keysDown.has("ArrowUp")) phaseDelta += 110 * dt;
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const lx = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
        const ly = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
        const rx = Math.abs(pad.axes[2] ?? 0) > 0.2 ? pad.axes[2] : 0;
        if (lx) currDelta += lx * 2.4 * dt;
        if (ly) freqDelta -= ly * 0.06 * dt;
        if (rx) phaseDelta += rx * 120 * dt;
      }
      if (freqDelta !== 0 || currDelta !== 0 || phaseDelta !== 0) {
        this.tuning.frequency = clamp(this.tuning.frequency + freqDelta, 0.06, 0.24);
        this.tuning.currentSpeed = clamp(this.tuning.currentSpeed + currDelta, 0, 6);
        this.tuning.phaseDeg = wrapDeg(this.tuning.phaseDeg + phaseDelta);
        this.elFreqInput.value = this.tuning.frequency.toFixed(3);
        this.elCurrInput.value = this.tuning.currentSpeed.toFixed(1);
        this.elPhaseInput.value = String(Math.round(this.tuning.phaseDeg));
        this.updateSliderReadouts();
      }
    }
    spawnFractureParticles(x, y) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0.75,
        maxLife: 0.75,
        size: 56,
        color: "#ff2e55",
        type: "ring"
      });
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.03 + Math.random() * 0.14;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.55,
          maxLife: 1.1,
          size: 3 + Math.random() * 4,
          color: i % 3 === 0 ? "#ff2e55" : i % 3 === 1 ? "#fbbf24" : "#e0f2fe",
          type: "debris"
        });
      }
    }
    spawnArrivalParticles(x, y, color) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0.65,
        maxLife: 0.65,
        size: 42,
        color: "#34d399",
        type: "ring"
      });
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.02 + Math.random() * 0.07;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.5 + Math.random() * 0.4,
          maxLife: 0.9,
          size: 3,
          color: i % 2 === 0 ? "#34d399" : color,
          type: "spark"
        });
      }
    }
    stepStormSurges(dt) {
      let anyActive = false;
      let targetFreqOff = 0;
      let targetCurrOff = 0;
      let targetPhaseOff = 0;
      let targetAmpBoost = 0;
      let windAngle = this.surge.windAngle;
      for (let i = 0; i < this.zone.surges.length; i++) {
        const cfg = this.zone.surges[i];
        if (this.zoneTime >= cfg.triggerTime && this.zoneTime <= cfg.triggerTime + cfg.duration) {
          anyActive = true;
          targetFreqOff += cfg.freqShift;
          targetCurrOff += cfg.currentShift;
          targetPhaseOff += cfg.phaseShift;
          targetAmpBoost = Math.max(targetAmpBoost, cfg.ampBoost);
          windAngle = cfg.windAngle;
          if (!this.surge.triggeredIndices.includes(i)) {
            this.surge.triggeredIndices.push(i);
            this.surge.warningBannerTimer = 4.2;
            this.audio.playStormSurge();
          }
        }
      }
      this.surge.active = anyActive;
      const targetIntensity = anyActive ? 1 : 0;
      this.surge.intensity += (targetIntensity - this.surge.intensity) * Math.min(1, dt * 1.4);
      this.surge.windAngle = windAngle;
      if (anyActive) {
        this.surge.freqOffset = targetFreqOff;
        this.surge.currentOffset = targetCurrOff;
        this.surge.phaseOffset = targetPhaseOff;
        this.surge.ampBoost = targetAmpBoost;
      }
      if (this.surge.warningBannerTimer > 0) {
        this.surge.warningBannerTimer = Math.max(0, this.surge.warningBannerTimer - dt);
      }
    }
    /** Advance simulation deterministically by dt seconds */
    step(dt) {
      const safeDt = clamp(dt, 0, 0.1);
      this.time += safeDt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      if (this.fractureFlash > 0) this.fractureFlash = Math.max(0, this.fractureFlash - safeDt * 1.6);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.life -= safeDt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      if (this.screen === "playing" && !this.paused) {
        this.pollKeyboardAndGamepad(safeDt);
        this.zoneTime += safeDt * this.speedMultiplier;
        this.stepStormSurges(safeDt * this.speedMultiplier);
      }
      const snap = this.physics.updateField(this.zone, this.tuning, this.surge, this.time);
      const isNowLocked = snap.forecastSync >= 85;
      if (this.screen === "playing" && isNowLocked && !this.wasLocked) {
        this.audio.playSyncLock();
      }
      this.wasLocked = isNowLocked;
      if (this.screen === "playing" && !this.paused) {
        this.syncSamples += 1;
        this.syncAccumulator += snap.forecastSync;
        let allArrived = true;
        let anyWarning = false;
        for (const ship of this.ships) {
          const res = this.physics.stepShip(ship, this.zoneTime, safeDt, this.speedMultiplier);
          if (res.creaking) {
            anyWarning = true;
            this.audio.playHullCreak();
          }
          if (res.justArrived) {
            this.audio.playSafeArrival();
            this.spawnArrivalParticles(ship.x, ship.y, ship.color);
            this.rebuildShipTabs();
            const nextActive = this.ships.find((s) => !s.arrived && !s.fractured);
            if (nextActive) this.selectShip(nextActive.id);
          }
          if (res.justFractured) {
            this.triggerHullFracture(ship);
            return;
          }
          if (!ship.arrived) allArrived = false;
        }
        if (anyWarning && snap.rogueProbability >= 65) {
          this.audio.playRogueWarning();
        }
        if (allArrived && this.ships.length > 0) {
          this.completeZone();
        }
      }
      this.uiUpdateAccum += safeDt;
      if (this.uiUpdateAccum >= 0.08) {
        this.uiUpdateAccum = 0;
        this.updateHudDom();
      }
    }
    triggerHullFracture(ship) {
      this.audio.playHullFracture();
      this.spawnFractureParticles(ship.x, ship.y);
      this.shakeTimer = 0.55;
      this.shakeMagnitude = 16;
      this.fractureFlash = 1;
      this.fracturedReason = `${ship.name} suffered catastrophic hull fracture in a ${ship.currentWaveHeight.toFixed(1)}m constructive wave peak.`;
      this.screen = "gameover";
      this.elFractureDesc.textContent = this.fracturedReason;
      this.syncOverlayVisibility();
      this.updateHudDom();
    }
    completeZone() {
      const baseCargo = this.ships.reduce((sum, s) => sum + s.cargoValue, 0);
      const maxStress = Math.max(...this.ships.map((s) => s.hullStress));
      const avgSync = this.syncSamples > 0 ? Math.round(this.syncAccumulator / this.syncSamples) : this.physics.forecastSync;
      const lowStressBonus = maxStress < 15 ? Math.round(baseCargo * 0.4) : maxStress < 45 ? Math.round(baseCargo * 0.2) : 0;
      const forecastSyncBonus = Math.round(avgSync / 100 * 1500);
      const totalEarned = baseCargo + lowStressBonus + forecastSyncBonus;
      this.funding += totalEarned;
      this.saveData.zonesCleared = Math.max(this.saveData.zonesCleared, this.zoneIndex + 1);
      this.saveData.highestUnlockedZone = Math.max(
        this.saveData.highestUnlockedZone,
        Math.min(OCEAN_ZONES.length - 1, this.zoneIndex + 1)
      );
      this.persistSave();
      this.lastReward = {
        baseCargo,
        lowStressBonus,
        forecastSyncBonus,
        totalEarned,
        avgSync,
        maxStress
      };
      this.elClearTitle.textContent = `${this.zone.code} CLEARED \u2014 ${this.zone.name.toUpperCase()}`;
      this.elClearCargo.textContent = `+$${baseCargo.toLocaleString()}`;
      this.elClearStress.textContent = `+$${lowStressBonus.toLocaleString()} (${Math.round(maxStress)}% peak stress)`;
      this.elClearSync.textContent = `+$${forecastSyncBonus.toLocaleString()} (${avgSync}% avg sync)`;
      this.elClearTotal.textContent = `$${this.funding.toLocaleString()}`;
      this.elBtnNextZone.textContent = this.zoneIndex + 1 < OCEAN_ZONES.length ? "NEXT OCEAN ZONE" : "VIEW FINAL REPORT";
      if (this.zoneIndex + 1 >= OCEAN_ZONES.length) {
        this.elVictoryFunding.textContent = `$${this.funding.toLocaleString()}`;
        this.elVictoryBest.textContent = `$${Math.max(this.saveData.bestFunding, this.funding).toLocaleString()}`;
      }
      this.screen = "zone_clear";
      this.syncOverlayVisibility();
      this.updateHudDom();
    }
    updateSliderReadouts() {
      this.elFreqVal.textContent = `${this.tuning.frequency.toFixed(2)} Hz`;
      this.elCurrVal.textContent = `${this.tuning.currentSpeed.toFixed(1)} kt`;
      this.elPhaseVal.textContent = `${Math.round(this.tuning.phaseDeg)}\xB0`;
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.elBtnMute.textContent = muted ? "MUTED" : "AUDIO";
      this.elBtnMute.classList.toggle("muted", muted);
    }
    syncOverlayVisibility() {
      this.elTitleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.elZoneClearOverlay.classList.toggle("hidden", this.screen !== "zone_clear");
      this.elFractureOverlay.classList.toggle("hidden", this.screen !== "gameover");
      this.elVictoryOverlay.classList.toggle("hidden", this.screen !== "victory");
    }
    updateHudDom() {
      const arrivedCount = this.ships.filter((s) => s.arrived).length;
      this.elZoneBadge.textContent = `${this.zone.code} \xB7 ${this.zone.name.toUpperCase()}`;
      this.elConvoyCount.textContent = `${arrivedCount}/${this.ships.length} SAFE`;
      this.elFunding.textContent = `$${this.funding.toLocaleString()}`;
      const prob = this.physics.rogueProbability;
      this.elRogueProb.textContent = `${prob}%`;
      this.elRogueBar.style.width = `${prob}%`;
      this.elRogueBar.className = "prob-fill " + (prob >= 72 ? "critical" : prob >= 45 ? "elevated" : "low");
      this.elMaxWave.textContent = `PEAK ${this.physics.maxWaveHeight.toFixed(1)}m`;
      const sync = this.physics.forecastSync;
      this.elSyncBadge.textContent = `SYNC ${sync}%`;
      this.elSyncBadge.className = "sync-badge " + (sync >= 85 ? "locked" : sync >= 55 ? "partial" : "low");
      this.elFreqRow.classList.toggle("locked", this.physics.locks.freq);
      this.elCurrRow.classList.toggle("locked", this.physics.locks.current);
      this.elPhaseRow.classList.toggle("locked", this.physics.locks.phase);
      const activeShip = this.ships.find((s) => s.id === this.selectedShipId) ?? this.ships[0];
      const stress = Math.round(activeShip?.hullStress ?? 0);
      this.elHullStress.textContent = `${stress}%`;
      this.elStressBar.style.width = `${stress}%`;
      this.elStressBar.className = "prob-fill " + (stress >= 65 ? "critical" : stress >= 30 ? "elevated" : "low");
      this.elZoneSub.textContent = this.zone.subtitle;
      this.elSurgeBanner.classList.toggle(
        "visible",
        this.screen === "playing" && (this.surge.active || this.surge.warningBannerTimer > 0)
      );
      this.updateMuteButton();
    }
    render() {
      this.renderer.renderTank(this.tankCanvas, this.tankCtx, this.physics, {
        zone: this.zone,
        time: this.time,
        zoneTime: this.zoneTime,
        tuning: this.tuning,
        surge: this.surge,
        ships: this.ships,
        selectedShipId: this.selectedShipId,
        draggingWaypoint: this.draggingWaypoint,
        hoverWaypoint: this.hoverWaypoint,
        particles: this.particles,
        shakeTimer: this.shakeTimer,
        shakeMagnitude: this.shakeMagnitude,
        fractureFlash: this.fractureFlash,
        speedMultiplier: this.speedMultiplier,
        isCoarsePointer: this.isCoarsePointer
      });
      this.renderer.renderOscilloscope(
        this.scopeCanvas,
        this.scopeCtx,
        this.physics,
        this.zone,
        this.tuning,
        this.time
      );
    }
    loop = (nowMs) => {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const primary = self.ships.find((s) => s.id === self.selectedShipId) ?? self.ships[0];
          return {
            screen: self.screen,
            score: self.funding,
            lives: self.ships.filter((s) => !s.fractured).length,
            zoneIndex: self.zoneIndex,
            zoneName: self.zone.name,
            rogueProbability: self.physics.rogueProbability,
            maxWaveHeight: Number(self.physics.maxWaveHeight.toFixed(1)),
            forecastSync: self.physics.forecastSync,
            stormSurgeActive: self.surge.active,
            shipsArrived: self.ships.filter((s) => s.arrived).length,
            shipsTotal: self.ships.length,
            player: {
              x: Number((primary?.x ?? 0).toFixed(3)),
              y: Number((primary?.y ?? 0.5).toFixed(3)),
              hullStress: Math.round(primary?.hullStress ?? 0)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(stepDt);
          }
          self.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startZone(index) {
          self.loadZone(index, true);
          self.render();
        },
        setTuning(partial) {
          if (partial.frequency !== void 0) {
            self.tuning.frequency = clamp(partial.frequency, 0.06, 0.24);
            self.elFreqInput.value = self.tuning.frequency.toFixed(3);
          }
          if (partial.currentSpeed !== void 0) {
            self.tuning.currentSpeed = clamp(partial.currentSpeed, 0, 6);
            self.elCurrInput.value = self.tuning.currentSpeed.toFixed(1);
          }
          if (partial.phaseDeg !== void 0) {
            self.tuning.phaseDeg = wrapDeg(partial.phaseDeg);
            self.elPhaseInput.value = String(Math.round(self.tuning.phaseDeg));
          }
          self.updateSliderReadouts();
          self.physics.updateField(self.zone, self.tuning, self.surge, self.time);
          self.updateHudDom();
          self.render();
        },
        triggerStormSurgeNow() {
          self.surge.active = true;
          self.surge.intensity = 1;
          self.surge.warningBannerTimer = 4;
          self.surge.freqOffset = 0.04;
          self.surge.currentOffset = 1.1;
          self.surge.phaseOffset = 75;
          self.surge.ampBoost = 0.16;
          self.physics.updateField(self.zone, self.tuning, self.surge, self.time);
          self.updateHudDom();
          self.render();
        }
      };
    }
  };
  var app = new RogueSwellGame();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3pvbmVzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBGb3JlY2FzdGVyQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0RGlhbFNmeE1zID0gMDtcbiAgcHJpdmF0ZSBsYXN0Q3JlYWtTZnhNcyA9IDA7XG4gIHByaXZhdGUgbGFzdEFsYXJtU2Z4TXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlZDogaW5pdGlhbE11dGVkLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyb2d1ZV9zd2VsbF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2FieXNzLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3ludGhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICAvKiogQ3Jpc3AgbWVjaGFuaWNhbCBvc2NpbGxvc2NvcGUgZGlhbCBjbGljayAqL1xuICBwdWJsaWMgcGxheURpYWxDbGljayhwaXRjaE5vcm0gPSAwLjUpOiB2b2lkIHtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdERpYWxTZnhNcyA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0RGlhbFNmeE1zID0gbm93TXM7XG5cbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFN5bnRoQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gNTIwICsgcGl0Y2hOb3JtICogNDIwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuNDUsIHQgKyAwLjAzMik7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOCwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjAzNSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMDQpO1xuICB9XG5cbiAgLyoqIEhhcm1vbmljIGxvY2sgcGluZyB3aGVuIG9zY2lsbG9zY29wZSBzeW5jcyB3aXRoIG9jZWFuIGJ1b3lzICovXG4gIHB1YmxpYyBwbGF5U3luY0xvY2soKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTeW50aEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbNjYwLCA5OTBdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpZHggKiAwLjA2KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCArIGlkeCAqIDAuMDYpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyBpZHggKiAwLjA2ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpZHggKiAwLjA2ICsgMC4yOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQgKyBpZHggKiAwLjA2KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpZHggKiAwLjA2ICsgMC4zKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTb25hciBibGlwIHdoZW4gcGxhY2luZy9tb3ZpbmcgYSBzaGlwIHdheXBvaW50ICovXG4gIHB1YmxpYyBwbGF5V2F5cG9pbnRQaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U3ludGhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExODAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4NDAsIHQgKyAwLjExKTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjExLCB0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTMpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjE0KTtcbiAgfVxuXG4gIC8qKiBMb3cgbWV0YWxsaWMgaHVsbCBjcmVhayArIHNvbmFyIGNhdXRpb24gd2hlbiBlbnRlcmluZyA+MjNtIHdhdmVzICovXG4gIHB1YmxpYyBwbGF5SHVsbENyZWFrKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0Q3JlYWtTZnhNcyA8IDU1MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdENyZWFrU2Z4TXMgPSBub3dNcztcblxuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U3ludGhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTUsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoNzgsIHQgKyAwLjIyKTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIHQpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDQuNSwgdCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI1KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjI3KTtcbiAgfVxuXG4gIC8qKiBVcmdlbnQgc29uYXIgd2FybmluZyBwdWxzZSB3aGVuIHJvZ3VlIHdhdmUgbG9vbXMgbmVhciBhIHNoaXAgKi9cbiAgcHVibGljIHBsYXlSb2d1ZVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RBbGFybVNmeE1zIDwgOTUwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0QWxhcm1TZnhNcyA9IG5vd01zO1xuXG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTeW50aEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc3F1YXJlJztcbiAgICAgIGNvbnN0IHN0ID0gdCArIGkgKiAwLjExO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3NDAsIHN0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA3NSwgc3QpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHN0ICsgMC4wOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHN0KTtcbiAgICAgIG9zYy5zdG9wKHN0ICsgMC4wOSk7XG4gICAgfVxuICB9XG5cbiAgLyoqIERyYW1hdGljIGh1bGwgZnJhY3R1cmUgY3J1bmNoICsgc3ViLWJhc3Mgd2F2ZSBpbXBhY3QgKi9cbiAgcHVibGljIHBsYXlIdWxsRnJhY3R1cmUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTeW50aEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBTdWItYmFzcyBpbXBhY3QgZHJvcFxuICAgIGNvbnN0IHN1YiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgc3ViR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgc3ViLnR5cGUgPSAnc2luZSc7XG4gICAgc3ViLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMjAsIHQpO1xuICAgIHN1Yi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyOCwgdCArIDAuNTUpO1xuICAgIHN1YkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjM4LCB0KTtcbiAgICBzdWJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNjIpO1xuICAgIHN1Yi5jb25uZWN0KHN1YkdhaW4pO1xuICAgIHN1YkdhaW4uY29ubmVjdChvdXQpO1xuICAgIHN1Yi5zdGFydCh0KTtcbiAgICBzdWIuc3RvcCh0ICsgMC42NSk7XG5cbiAgICAvLyBGaWx0ZXJlZCBub2lzZSBtZXRhbGxpYyBzaGF0dGVyXG4gICAgY29uc3QgYnVmTGVuID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuNDUpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZkxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChjdHguc2FtcGxlUmF0ZSAqIDAuMTQpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgYnAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgYnAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgdCk7XG4gICAgYnAuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTYwLCB0ICsgMC40Mik7XG4gICAgYnAuUS5zZXRWYWx1ZUF0VGltZSgxLjgsIHQpO1xuXG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zNCwgdCk7XG4gICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NCk7XG5cbiAgICBub2lzZS5jb25uZWN0KGJwKTtcbiAgICBicC5jb25uZWN0KG5HYWluKTtcbiAgICBuR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQodCk7XG4gIH1cblxuICAvKiogU3Rvcm0gc3VyZ2Ugc3F1YWxsIHN3ZWVwICovXG4gIHB1YmxpYyBwbGF5U3Rvcm1TdXJnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFN5bnRoQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGJ1ZkxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAxLjEpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZkxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCB0KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCB0ICsgMC41NSk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI4MCwgdCArIDEuMDUpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDMuMiwgdCk7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCB0ICsgMC4zNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAxLjA4KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydCh0KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBtYXJpdGltZSBzYWZlLWFycml2YWwgaGFybW9uaWMgY2hpbWUgKi9cbiAgcHVibGljIHBsYXlTYWZlQXJyaXZhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFN5bnRoQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCBzdCA9IHQgKyBpZHggKiAwLjA2NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3QpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMywgc3QgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdCArIDAuMzgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChzdCk7XG4gICAgICBvc2Muc3RvcChzdCArIDAuNDIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDYXJnb1NoaXAsXG4gIENvbnZlcmdlbmNlWm9uZSxcbiAgU3Rvcm1TdXJnZVJ1bnRpbWUsXG4gIFR1bmluZ1N0YXRlLFxuICBab25lQ29uZmlnLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdSSURfQ09MUyA9IDEyODtcbmV4cG9ydCBjb25zdCBHUklEX1JPV1MgPSA3NjtcblxuY29uc3QgVFdPX1BJID0gTWF0aC5QSSAqIDI7XG5jb25zdCBERUdfVE9fUkFEID0gTWF0aC5QSSAvIDE4MDtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHYgPCBtaW4gPyBtaW4gOiB2ID4gbWF4ID8gbWF4IDogdjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdyYXBEZWcoZGVnOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgZCA9IGRlZyAlIDM2MDtcbiAgaWYgKGQgPCAwKSBkICs9IDM2MDtcbiAgcmV0dXJuIGQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhbmd1bGFyRGlmZkRlZyhhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkID0gTWF0aC5hYnMod3JhcERlZyhhKSAtIHdyYXBEZWcoYikpO1xuICBpZiAoZCA+IDE4MCkgZCA9IDM2MCAtIGQ7XG4gIHJldHVybiBkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFdhdmVGaWVsZFNuYXBzaG90IHtcbiAgLyoqIFNpZ25lZCBzdXJmYWNlIGVsZXZhdGlvbiBpbiBtZXRlcnMgKC0xOC4uKzM1KSBmb3IgZWFjaCBncmlkIGNlbGwgKi9cbiAgZWxldmF0aW9uOiBGbG9hdDMyQXJyYXk7XG4gIC8qKiBXYXZlIGhlaWdodCAoY3Jlc3QtdG8tdHJvdWdoIGVmZmVjdGl2ZSBoZWlnaHQgaW4gbWV0ZXJzLCAwLi4zOCkgKi9cbiAgaGVpZ2h0TWFwOiBGbG9hdDMyQXJyYXk7XG4gIC8qKiBEZXRlY3RlZCBoaWdoLXJpc2sgY29uc3RydWN0aXZlIGludGVyZmVyZW5jZSBjb252ZXJnZW5jZSB6b25lcyAqL1xuICBjb252ZXJnZW5jZVpvbmVzOiBDb252ZXJnZW5jZVpvbmVbXTtcbiAgLyoqIEdsb2JhbCBwZWFrIHdhdmUgaGVpZ2h0IGluIG1ldGVycyBhY3Jvc3MgdGhlIHRhbmsgKi9cbiAgbWF4V2F2ZUhlaWdodDogbnVtYmVyO1xuICAvKiogQ2FsY3VsYXRlZCByb2d1ZS13YXZlIHByb2JhYmlsaXR5ICgwLi45OSkgKi9cbiAgcm9ndWVQcm9iYWJpbGl0eTogbnVtYmVyO1xuICAvKiogTGl2ZSB0YXJnZXQgcGFyYW1ldGVycyBpbmNsdWRpbmcgYW55IGFjdGl2ZSBzdG9ybSBzdXJnZSBzaGlmdCAqL1xuICBlZmZlY3RpdmVUYXJnZXQ6IFR1bmluZ1N0YXRlO1xuICAvKiogSG93IGNsb3NlbHkgdGhlIHBsYXllcidzIG9zY2lsbG9zY29wZSBkaWFscyBtYXRjaCB0aGUgb2NlYW4gdGVsZW1ldHJ5ICgwLi4xMDApICovXG4gIGZvcmVjYXN0U3luYzogbnVtYmVyO1xuICAvKiogUGVyLWRpYWwgbG9jayBmbGFncyBmb3IgY3Jpc3AgSFVEIGZlZWRiYWNrICovXG4gIGxvY2tzOiB7IGZyZXE6IGJvb2xlYW47IGN1cnJlbnQ6IGJvb2xlYW47IHBoYXNlOiBib29sZWFuIH07XG59XG5cbmV4cG9ydCBjbGFzcyBXYXZlUGh5c2ljc0VuZ2luZSB7XG4gIHB1YmxpYyBlbGV2YXRpb24gPSBuZXcgRmxvYXQzMkFycmF5KEdSSURfQ09MUyAqIEdSSURfUk9XUyk7XG4gIHB1YmxpYyBoZWlnaHRNYXAgPSBuZXcgRmxvYXQzMkFycmF5KEdSSURfQ09MUyAqIEdSSURfUk9XUyk7XG4gIHB1YmxpYyBjb252ZXJnZW5jZVpvbmVzOiBDb252ZXJnZW5jZVpvbmVbXSA9IFtdO1xuICBwdWJsaWMgbWF4V2F2ZUhlaWdodCA9IDE0O1xuICBwdWJsaWMgcm9ndWVQcm9iYWJpbGl0eSA9IDIwO1xuICBwdWJsaWMgZm9yZWNhc3RTeW5jID0gNTA7XG4gIHB1YmxpYyBsb2NrcyA9IHsgZnJlcTogZmFsc2UsIGN1cnJlbnQ6IGZhbHNlLCBwaGFzZTogZmFsc2UgfTtcbiAgcHVibGljIGVmZmVjdGl2ZVRhcmdldDogVHVuaW5nU3RhdGUgPSB7IGZyZXF1ZW5jeTogMC4xMywgY3VycmVudFNwZWVkOiAzLjIsIHBoYXNlRGVnOiAxMTAgfTtcblxuICAvKiogQ29tcHV0ZSBsaXZlIGVmZmVjdGl2ZSBvY2VhbiB0YXJnZXQgcGFyYW1ldGVycyBhY2NvdW50aW5nIGZvciBhY3RpdmUgc3Rvcm0gc3VyZ2VzICovXG4gIHB1YmxpYyBjb21wdXRlRWZmZWN0aXZlVGFyZ2V0KHpvbmU6IFpvbmVDb25maWcsIHN1cmdlOiBTdG9ybVN1cmdlUnVudGltZSk6IFR1bmluZ1N0YXRlIHtcbiAgICBjb25zdCBrID0gc3VyZ2UuaW50ZW5zaXR5O1xuICAgIHJldHVybiB7XG4gICAgICBmcmVxdWVuY3k6IGNsYW1wKHpvbmUudGFyZ2V0VHVuaW5nLmZyZXF1ZW5jeSArIHN1cmdlLmZyZXFPZmZzZXQgKiBrLCAwLjA2LCAwLjI0KSxcbiAgICAgIGN1cnJlbnRTcGVlZDogY2xhbXAoem9uZS50YXJnZXRUdW5pbmcuY3VycmVudFNwZWVkICsgc3VyZ2UuY3VycmVudE9mZnNldCAqIGssIDAuNSwgNi4wKSxcbiAgICAgIHBoYXNlRGVnOiB3cmFwRGVnKHpvbmUudGFyZ2V0VHVuaW5nLnBoYXNlRGVnICsgc3VyZ2UucGhhc2VPZmZzZXQgKiBrKSxcbiAgICB9O1xuICB9XG5cbiAgLyoqIENvbXB1dGUgRm9yZWNhc3QgU3luYyAoMC4uMTAwJSkgY29tcGFyaW5nIHBsYXllcidzIHR1bmluZyB0byB0cnVlIG9jZWFuIHRlbGVtZXRyeSAqL1xuICBwdWJsaWMgY29tcHV0ZUZvcmVjYXN0U3luYyhcbiAgICBwbGF5ZXJUdW5pbmc6IFR1bmluZ1N0YXRlLFxuICAgIHRhcmdldDogVHVuaW5nU3RhdGUsXG4gICk6IHsgc3luYzogbnVtYmVyOyBsb2NrczogeyBmcmVxOiBib29sZWFuOyBjdXJyZW50OiBib29sZWFuOyBwaGFzZTogYm9vbGVhbiB9IH0ge1xuICAgIGNvbnN0IGZyZXFFcnIgPSBNYXRoLmFicyhwbGF5ZXJUdW5pbmcuZnJlcXVlbmN5IC0gdGFyZ2V0LmZyZXF1ZW5jeSkgLyAwLjA2NTtcbiAgICBjb25zdCBjdXJyRXJyID0gTWF0aC5hYnMocGxheWVyVHVuaW5nLmN1cnJlbnRTcGVlZCAtIHRhcmdldC5jdXJyZW50U3BlZWQpIC8gMi4yO1xuICAgIGNvbnN0IHBoYXNlRXJyID0gYW5ndWxhckRpZmZEZWcocGxheWVyVHVuaW5nLnBoYXNlRGVnLCB0YXJnZXQucGhhc2VEZWcpIC8gODU7XG5cbiAgICBjb25zdCBmcmVxU2NvcmUgPSBjbGFtcCgxIC0gZnJlcUVyciwgMCwgMSk7XG4gICAgY29uc3QgY3VyclNjb3JlID0gY2xhbXAoMSAtIGN1cnJFcnIsIDAsIDEpO1xuICAgIGNvbnN0IHBoYXNlU2NvcmUgPSBjbGFtcCgxIC0gcGhhc2VFcnIsIDAsIDEpO1xuXG4gICAgY29uc3Qgc3luYyA9IE1hdGgucm91bmQoKChmcmVxU2NvcmUgKiAwLjM2ICsgY3VyclNjb3JlICogMC4zNCArIHBoYXNlU2NvcmUgKiAwLjMwKSAqKiAwLjg1KSAqIDEwMCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN5bmM6IGNsYW1wKHN5bmMsIDAsIDEwMCksXG4gICAgICBsb2Nrczoge1xuICAgICAgICBmcmVxOiBNYXRoLmFicyhwbGF5ZXJUdW5pbmcuZnJlcXVlbmN5IC0gdGFyZ2V0LmZyZXF1ZW5jeSkgPD0gMC4wMTIsXG4gICAgICAgIGN1cnJlbnQ6IE1hdGguYWJzKHBsYXllclR1bmluZy5jdXJyZW50U3BlZWQgLSB0YXJnZXQuY3VycmVudFNwZWVkKSA8PSAwLjM1LFxuICAgICAgICBwaGFzZTogYW5ndWxhckRpZmZEZWcocGxheWVyVHVuaW5nLnBoYXNlRGVnLCB0YXJnZXQucGhhc2VEZWcpIDw9IDE2LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgLyoqXG4gICAqIEV2YWx1YXRlIGV4YWN0IHdhdmUgaGVpZ2h0IChtZXRlcnMpIGF0IG5vcm1hbGl6ZWQgY29vcmRpbmF0ZXMgKHgsIHkpIGFuZCB0aW1lIHQuXG4gICAqIFVzZXMgdGhlIHRydWUgb2NlYW4gc3RhdGUgKHpvbmUgKyBzdXJnZSkgcGx1cyBzdWJ0bGUgaGFybW9uaWMgcmVzcG9uc2UgZnJvbSBwbGF5ZXInc1xuICAgKiBvc2NpbGxvc2NvcGUgdHVuaW5nIHNvIHRoZSBsaXZlIHdhdmUgdGFuayBmZWVscyBwaHlzaWNhbGx5IHJlc3BvbnNpdmUuXG4gICAqL1xuICBwdWJsaWMgc2FtcGxlT2NlYW4oXG4gICAgem9uZTogWm9uZUNvbmZpZyxcbiAgICBzdXJnZTogU3Rvcm1TdXJnZVJ1bnRpbWUsXG4gICAgdDogbnVtYmVyLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdHVuaW5nT3ZlcnJpZGU/OiBUdW5pbmdTdGF0ZSxcbiAgKTogeyBlbGV2YXRpb246IG51bWJlcjsgaGVpZ2h0OiBudW1iZXI7IGN1cnJlbnRTdHJlbmd0aDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHRhcmdldCA9IHR1bmluZ092ZXJyaWRlID8/IHRoaXMuZWZmZWN0aXZlVGFyZ2V0O1xuICAgIGNvbnN0IGZyZXFTY2FsZSA9IHRhcmdldC5mcmVxdWVuY3kgLyBNYXRoLm1heCgwLjA1LCB6b25lLnRhcmdldFR1bmluZy5mcmVxdWVuY3kpO1xuICAgIGNvbnN0IHBoYXNlUmFkID0gKHRhcmdldC5waGFzZURlZyAtIHpvbmUudGFyZ2V0VHVuaW5nLnBoYXNlRGVnKSAqIERFR19UT19SQUQ7XG4gICAgY29uc3QgY3VycmVudFNwZWVkID0gdGFyZ2V0LmN1cnJlbnRTcGVlZDtcbiAgICBjb25zdCBhbXBCb29zdCA9IDEgKyBzdXJnZS5hbXBCb29zdCAqIHN1cmdlLmludGVuc2l0eTtcblxuICAgIC8vIE9wcG9zaW5nIGN1cnJlbnQgamV0IHByb2ZpbGUgKEdhdXNzaWFuIGFjcm9zcyBZIHdpdGggZ2VudGxlIG1lYW5kZXIgaW4gWClcbiAgICBjb25zdCBtZWFuZGVyID0gMC4wNjUgKiBNYXRoLnNpbih4ICogNC44ICsgdCAqIDAuMjIgKyB6b25lLmlkKTtcbiAgICBjb25zdCBkeUN1cnJlbnQgPSB5IC0gKHpvbmUuY3VycmVudC55Q2VudGVyICsgbWVhbmRlcik7XG4gICAgY29uc3QgY3VycmVudEdhdXNzID0gTWF0aC5leHAoXG4gICAgICAtKGR5Q3VycmVudCAqIGR5Q3VycmVudCkgLyAoMiAqIHpvbmUuY3VycmVudC5iYW5kV2lkdGggKiB6b25lLmN1cnJlbnQuYmFuZFdpZHRoKSxcbiAgICApO1xuICAgIGNvbnN0IGN1cnJlbnRTdHJlbmd0aCA9IGN1cnJlbnRTcGVlZCAqIGN1cnJlbnRHYXVzcztcblxuICAgIC8vIFNhZmUgcG9ydCBhcHByb2FjaCBhcHJvbnMgb24gZmFyIGxlZnQgKHggPCAwLjA5KSBhbmQgZmFyIHJpZ2h0ICh4ID4gMC45MSlcbiAgICBjb25zdCBsZWZ0RmFkZSA9IGNsYW1wKCh4IC0gMC4wNCkgLyAwLjA5LCAwLCAxKTtcbiAgICBjb25zdCByaWdodEZhZGUgPSBjbGFtcCgoMC45NiAtIHgpIC8gMC4wOSwgMCwgMSk7XG4gICAgY29uc3QgaGFyYm9yQ2FsbSA9IGxlZnRGYWRlICogcmlnaHRGYWRlO1xuXG4gICAgbGV0IGV0YSA9IDA7XG4gICAgbGV0IGFic1N1bSA9IDA7XG4gICAgbGV0IGNvc0FjYyA9IDA7XG4gICAgbGV0IHNpbkFjYyA9IDA7XG5cbiAgICAvLyBEb3BwbGVyIHdhdmVsZW5ndGggY29tcHJlc3Npb24gZnJvbSBvcHBvc2luZyBjdXJyZW50XG4gICAgY29uc3QgZG9wcGxlciA9IDEgKyBjdXJyZW50U3RyZW5ndGggKiAwLjA0NTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgem9uZS5zd2VsbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhbmQgPSB6b25lLnN3ZWxsc1tpXTtcbiAgICAgIGNvbnN0IGsgPSBiYW5kLmZyZXF1ZW5jeSAqIGZyZXFTY2FsZSAqIGRvcHBsZXIgKiBUV09fUEk7XG4gICAgICBjb25zdCBjb3NBID0gTWF0aC5jb3MoYmFuZC5hbmdsZSk7XG4gICAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4oYmFuZC5hbmdsZSk7XG4gICAgICAvLyBDcm9zc2luZyBzd2VsbHMgc2hpZnQgcmVsYXRpdmUgcGhhc2VcbiAgICAgIGNvbnN0IGJhbmRQaGFzZSA9IGJhbmQucGhhc2UgKyAoaSAlIDIgPT09IDEgPyBwaGFzZVJhZCA6IC1waGFzZVJhZCAqIDAuMzUpO1xuICAgICAgY29uc3QgYXJnID0gayAqICh4ICogY29zQSArIHkgKiBzaW5BICogMC43OCkgLSBiYW5kLnNwZWVkICogdCArIGJhbmRQaGFzZTtcblxuICAgICAgY29uc3QgYW1wID0gYmFuZC5hbXBsaXR1ZGUgKiBhbXBCb29zdCAqICgwLjgyICsgY3VycmVudFN0cmVuZ3RoICogMC4wNjUpO1xuICAgICAgY29uc3QgYyA9IE1hdGguY29zKGFyZyk7XG4gICAgICBjb25zdCBzID0gTWF0aC5zaW4oYXJnKTtcbiAgICAgIGV0YSArPSBhbXAgKiBjO1xuICAgICAgYWJzU3VtICs9IE1hdGguYWJzKGFtcCAqIGMpO1xuICAgICAgY29zQWNjICs9IGFtcCAqIGM7XG4gICAgICBzaW5BY2MgKz0gYW1wICogcztcbiAgICB9XG5cbiAgICAvLyBDb25zdHJ1Y3RpdmUgaW50ZXJmZXJlbmNlIGZvY3VzaW5nIChjcm9zc2luZy1zd2VsbCBlbnZlbG9wZSArIG9wcG9zaW5nIGN1cnJlbnQpXG4gICAgY29uc3QgcmVzdWx0YW50ID0gTWF0aC5oeXBvdChjb3NBY2MsIHNpbkFjYyk7XG4gICAgY29uc3QgYW1iaWVudFNlYSA9IChhYnNTdW0gKiAwLjYyICsgcmVzdWx0YW50ICogMC40OCkgKiAwLjg1O1xuXG4gICAgLy8gTG9jYWxpemVkIHJvZ3VlLXdhdmUgY29uc3RydWN0aXZlIGNvbnZlcmdlbmNlIHBhY2tldHMgaW5zaWRlIHRoZSBzaGlwcGluZyBjb3JyaWRvclxuICAgIC8vIFBvc2l0aW9uZWQgc28gc3RyYWlnaHQtbGluZSByb3V0ZXMgZW5jb3VudGVyIHJlYWwgaGF6YXJkcyBhbmQgbXVzdCBiZW5kIGFyb3VuZCB0aGVtXG4gICAgY29uc3QgcFNoaWZ0ID0gcGhhc2VSYWQgKiAwLjIyO1xuICAgIGNvbnN0IHAxWCA9IDAuMzYgKyAwLjA5ICogTWF0aC5zaW4odCAqIDAuMjQgKyB6b25lLmlkICogMS4xICsgcFNoaWZ0KTtcbiAgICBjb25zdCBwMVkgPSB6b25lLmN1cnJlbnQueUNlbnRlciArIDAuMDUgKiBNYXRoLmNvcyh0ICogMC4yMCArIHpvbmUuaWQgKiAxLjcpO1xuXG4gICAgY29uc3QgcDJYID0gMC42NSArIDAuMDkgKiBNYXRoLmNvcyh0ICogMC4yMSAtIHpvbmUuaWQgKiAwLjggLSBwU2hpZnQpO1xuICAgIGNvbnN0IHAyWSA9IHpvbmUuY3VycmVudC55Q2VudGVyIC0gMC4xNCAqIE1hdGguc2luKHQgKiAwLjE4ICsgem9uZS5pZCAqIDIuMyk7XG5cbiAgICBjb25zdCBwM1ggPSAwLjUwICsgMC4xNCAqIE1hdGguc2luKHQgKiAwLjE1ICsgem9uZS5pZCAqIDIuOSArIHBTaGlmdCAqIDAuNik7XG4gICAgY29uc3QgcDNZID0gY2xhbXAoem9uZS5jdXJyZW50LnlDZW50ZXIgKyAwLjIyICogTWF0aC5jb3ModCAqIDAuMTkgLSB6b25lLmlkKSwgMC4yMCwgMC44MCk7XG5cbiAgICBjb25zdCBkMSA9ICgoeCAtIHAxWCkgLyAwLjExNSkgKiogMiArICgoeSAtIHAxWSkgLyAwLjEzNSkgKiogMjtcbiAgICBjb25zdCBkMiA9ICgoeCAtIHAyWCkgLyAwLjExNSkgKiogMiArICgoeSAtIHAyWSkgLyAwLjEzNSkgKiogMjtcbiAgICBjb25zdCBkMyA9ICgoeCAtIHAzWCkgLyAwLjEwNSkgKiogMiArICgoeSAtIHAzWSkgLyAwLjEyNSkgKiogMjtcblxuICAgIGNvbnN0IHB1bHNlMSA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4odCAqIDAuOSArIHpvbmUuaWQpICoqIDI7XG4gICAgY29uc3QgcHVsc2UyID0gMC42OCArIDAuMzIgKiBNYXRoLmNvcyh0ICogMC44MiAtIHpvbmUuaWQgKiAxLjMpICoqIDI7XG4gICAgY29uc3QgcHVsc2UzID0gem9uZS5pZCA+PSAyID8gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0ICogMC43NSArIHpvbmUuaWQgKiAyKSAqKiAyIDogMC4zNTtcblxuICAgIGNvbnN0IGZvY3VzUGFja2V0ID1cbiAgICAgIE1hdGguZXhwKC1kMSkgKiBwdWxzZTEgK1xuICAgICAgTWF0aC5leHAoLWQyKSAqIHB1bHNlMiArXG4gICAgICBNYXRoLmV4cCgtZDMpICogcHVsc2UzO1xuXG4gICAgY29uc3QgY3VycmVudEJvb3N0ID0gMSArIGN1cnJlbnRTdHJlbmd0aCAqIDAuMDc1O1xuICAgIGNvbnN0IHJvZ3VlU3Bpa2UgPVxuICAgICAgZm9jdXNQYWNrZXQgKiAoMTQuNSArIGN1cnJlbnRTdHJlbmd0aCAqIDEuNCkgKiB6b25lLmZvY3VzR2FpbiAqICgxICsgc3VyZ2UuYW1wQm9vc3QgKiBzdXJnZS5pbnRlbnNpdHkgKiAwLjY1KTtcblxuICAgIC8vIEVmZmVjdGl2ZSBjcmVzdC10by10cm91Z2ggd2F2ZSBoZWlnaHQgaW4gbWV0ZXJzIChjYXBwZWQgY2xlYW5seSB0byByZWFsaXN0aWMgMzVtIG1heClcbiAgICBjb25zdCByYXdIZWlnaHQgPSAoYW1iaWVudFNlYSAqIGN1cnJlbnRCb29zdCArIHJvZ3VlU3Bpa2UpICogKDAuMjggKyAwLjcyICogaGFyYm9yQ2FsbSk7XG4gICAgY29uc3QgaGVpZ2h0ID0gY2xhbXAocmF3SGVpZ2h0LCAwLCAzNS41KTtcbiAgICBjb25zdCBlbGV2YXRpb24gPSBjbGFtcChcbiAgICAgIChldGEgKiAwLjk1ICsgTWF0aC5zaW4oeCAqIDE4IC0gdCAqIDIuNCkgKiBmb2N1c1BhY2tldCAqIDcuNSkgKiAoMC4zNSArIDAuNjUgKiBoYXJib3JDYWxtKSxcbiAgICAgIC0xOCxcbiAgICAgIDI2LFxuICAgICk7XG5cbiAgICByZXR1cm4geyBlbGV2YXRpb24sIGhlaWdodCwgY3VycmVudFN0cmVuZ3RoIH07XG4gIH1cblxuICAvKipcbiAgICogU2FtcGxlIDFEIG9zY2lsbG9zY29wZSB0cmFjZSBhdCBub3JtYWxpemVkIHUgXHUyMjA4IFswLCAxXSBmb3IgZWl0aGVyXG4gICAqIHRoZSBvY2VhbiBidW95IHRlbGVtZXRyeSAodHJ1ZSBzdGF0ZSkgb3IgdGhlIHBsYXllcidzIG9zY2lsbG9zY29wZSBkaWFsIG1vZGVsLlxuICAgKi9cbiAgcHVibGljIHNhbXBsZU9zY2lsbG9zY29wZVRyYWNlKFxuICAgIHpvbmU6IFpvbmVDb25maWcsXG4gICAgdHVuaW5nOiBUdW5pbmdTdGF0ZSxcbiAgICB0OiBudW1iZXIsXG4gICAgdTogbnVtYmVyLFxuICApOiBudW1iZXIge1xuICAgIGNvbnN0IGZyZXFTY2FsZSA9IHR1bmluZy5mcmVxdWVuY3kgLyAwLjEzO1xuICAgIGNvbnN0IHBoYXNlUmFkID0gdHVuaW5nLnBoYXNlRGVnICogREVHX1RPX1JBRDtcbiAgICBjb25zdCBjdXJyRmFjdG9yID0gMC42NSArICh0dW5pbmcuY3VycmVudFNwZWVkIC8gNi4wKSAqIDAuNjU7XG5cbiAgICBjb25zdCB3MSA9IE1hdGguc2luKHUgKiBUV09fUEkgKiAyLjIgKiBmcmVxU2NhbGUgLSB0ICogMi44KTtcbiAgICBjb25zdCB3MiA9IE1hdGguc2luKHUgKiBUV09fUEkgKiAzLjEgKiBmcmVxU2NhbGUgLSB0ICogMi4xICsgcGhhc2VSYWQpO1xuICAgIGNvbnN0IHczID1cbiAgICAgIHpvbmUuc3dlbGxzLmxlbmd0aCA+PSAzXG4gICAgICAgID8gMC40NSAqIE1hdGguc2luKHUgKiBUV09fUEkgKiAxLjYgKiBmcmVxU2NhbGUgKyB0ICogMS42IC0gcGhhc2VSYWQgKiAwLjUpXG4gICAgICAgIDogMDtcblxuICAgIHJldHVybiAoKHcxICsgdzIgKiAwLjg1ICsgdzMpIC8gKDEuODUgKyAoem9uZS5zd2VsbHMubGVuZ3RoID49IDMgPyAwLjQ1IDogMCkpKSAqIGN1cnJGYWN0b3I7XG4gIH1cblxuICAvKiogUmVjb21wdXRlIHRoZSBmdWxsIDJEIHdhdmUgdGFuayBmaWVsZCBhbmQgbG9jYXRlIHJvZ3VlIGNvbnZlcmdlbmNlIHpvbmVzICovXG4gIHB1YmxpYyB1cGRhdGVGaWVsZChcbiAgICB6b25lOiBab25lQ29uZmlnLFxuICAgIHBsYXllclR1bmluZzogVHVuaW5nU3RhdGUsXG4gICAgc3VyZ2U6IFN0b3JtU3VyZ2VSdW50aW1lLFxuICAgIHQ6IG51bWJlcixcbiAgKTogV2F2ZUZpZWxkU25hcHNob3Qge1xuICAgIHRoaXMuZWZmZWN0aXZlVGFyZ2V0ID0gdGhpcy5jb21wdXRlRWZmZWN0aXZlVGFyZ2V0KHpvbmUsIHN1cmdlKTtcbiAgICBjb25zdCBzeW5jSW5mbyA9IHRoaXMuY29tcHV0ZUZvcmVjYXN0U3luYyhwbGF5ZXJUdW5pbmcsIHRoaXMuZWZmZWN0aXZlVGFyZ2V0KTtcbiAgICB0aGlzLmZvcmVjYXN0U3luYyA9IHN5bmNJbmZvLnN5bmM7XG4gICAgdGhpcy5sb2NrcyA9IHN5bmNJbmZvLmxvY2tzO1xuXG4gICAgLy8gQmxlbmQgc2xpZ2h0bHkgd2l0aCBwbGF5ZXIncyB0dW5pbmcgZm9yIHZpc3VhbCBmZWVkYmFjayB3aGVuIGV4cGxvcmluZyxcbiAgICAvLyB3aGlsZSBrZWVwaW5nIGFjdHVhbCBwaHlzaWNhbCBoYXphcmRzIGFuY2hvcmVkIHRvIGVmZmVjdGl2ZVRhcmdldFxuICAgIGxldCBtYXhIID0gMDtcblxuICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IEdSSURfUk9XUzsgcm93KyspIHtcbiAgICAgIGNvbnN0IHkgPSAocm93ICsgMC41KSAvIEdSSURfUk9XUztcbiAgICAgIGNvbnN0IHJvd09mZiA9IHJvdyAqIEdSSURfQ09MUztcbiAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IEdSSURfQ09MUzsgY29sKyspIHtcbiAgICAgICAgY29uc3QgeCA9IChjb2wgKyAwLjUpIC8gR1JJRF9DT0xTO1xuICAgICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZU9jZWFuKHpvbmUsIHN1cmdlLCB0LCB4LCB5LCB0aGlzLmVmZmVjdGl2ZVRhcmdldCk7XG4gICAgICAgIGNvbnN0IGlkeCA9IHJvd09mZiArIGNvbDtcbiAgICAgICAgdGhpcy5lbGV2YXRpb25baWR4XSA9IHNhbXBsZS5lbGV2YXRpb247XG4gICAgICAgIHRoaXMuaGVpZ2h0TWFwW2lkeF0gPSBzYW1wbGUuaGVpZ2h0O1xuICAgICAgICBpZiAoc2FtcGxlLmhlaWdodCA+IG1heEgpIG1heEggPSBzYW1wbGUuaGVpZ2h0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubWF4V2F2ZUhlaWdodCA9IG1heEg7XG5cbiAgICAvLyBEZXRlY3QgbG9jYWwgbWF4aW1hIChjb252ZXJnZW5jZSB6b25lcykgdmlhIGNvYXJzZSBzdHJpZGUgc2NhbiArIG5vbi1tYXggc3VwcHJlc3Npb25cbiAgICBjb25zdCBjYW5kaWRhdGVzOiBDb252ZXJnZW5jZVpvbmVbXSA9IFtdO1xuICAgIGNvbnN0IHN0cmlkZSA9IDQ7XG4gICAgZm9yIChsZXQgcm93ID0gNjsgcm93IDwgR1JJRF9ST1dTIC0gNjsgcm93ICs9IHN0cmlkZSkge1xuICAgICAgZm9yIChsZXQgY29sID0gMTI7IGNvbCA8IEdSSURfQ09MUyAtIDEyOyBjb2wgKz0gc3RyaWRlKSB7XG4gICAgICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodE1hcFtyb3cgKiBHUklEX0NPTFMgKyBjb2xdO1xuICAgICAgICBpZiAoaCA8IDIxLjUpIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIENoZWNrIGxvY2FsIG5laWdoYm9yaG9vZCBwZWFrXG4gICAgICAgIGxldCBpc0xvY2FsTWF4ID0gdHJ1ZTtcbiAgICAgICAgZm9yIChsZXQgZHIgPSAtc3RyaWRlOyBkciA8PSBzdHJpZGUgJiYgaXNMb2NhbE1heDsgZHIgKz0gc3RyaWRlKSB7XG4gICAgICAgICAgZm9yIChsZXQgZGMgPSAtc3RyaWRlOyBkYyA8PSBzdHJpZGU7IGRjICs9IHN0cmlkZSkge1xuICAgICAgICAgICAgaWYgKGRyID09PSAwICYmIGRjID09PSAwKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IG5yID0gcm93ICsgZHI7XG4gICAgICAgICAgICBjb25zdCBuYyA9IGNvbCArIGRjO1xuICAgICAgICAgICAgaWYgKG5yID49IDAgJiYgbnIgPCBHUklEX1JPV1MgJiYgbmMgPj0gMCAmJiBuYyA8IEdSSURfQ09MUykge1xuICAgICAgICAgICAgICBpZiAodGhpcy5oZWlnaHRNYXBbbnIgKiBHUklEX0NPTFMgKyBuY10gPiBoKSB7XG4gICAgICAgICAgICAgICAgaXNMb2NhbE1heCA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChpc0xvY2FsTWF4KSB7XG4gICAgICAgICAgY29uc3QgeCA9IChjb2wgKyAwLjUpIC8gR1JJRF9DT0xTO1xuICAgICAgICAgIGNvbnN0IHkgPSAocm93ICsgMC41KSAvIEdSSURfUk9XUztcbiAgICAgICAgICBjb25zdCBzZXZlcml0eSA9IGNsYW1wKChoIC0gMjApIC8gMTQsIDAsIDEpO1xuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICAgICAgICB4LFxuICAgICAgICAgICAgeSxcbiAgICAgICAgICAgIHBlYWtIZWlnaHQ6IGgsXG4gICAgICAgICAgICByYWRpdXM6IDAuMDQ4ICsgc2V2ZXJpdHkgKiAwLjAzNixcbiAgICAgICAgICAgIHNldmVyaXR5LFxuICAgICAgICAgICAgaXNSb2d1ZTogaCA+PSAyNi41LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU29ydCBzdHJvbmdlc3QgZmlyc3QgYW5kIG1lcmdlIG5lYXJieSBwZWFrcyB3aXRoaW4gMC4xNCBub3JtYWxpemVkIGRpc3RhbmNlXG4gICAgY2FuZGlkYXRlcy5zb3J0KChhLCBiKSA9PiBiLnBlYWtIZWlnaHQgLSBhLnBlYWtIZWlnaHQpO1xuICAgIGNvbnN0IG1lcmdlZDogQ29udmVyZ2VuY2Vab25lW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcykge1xuICAgICAgbGV0IHRvb0Nsb3NlID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgbWVyZ2VkKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGMueCAtIG0ueCwgKGMueSAtIG0ueSkgKiAwLjcyKTtcbiAgICAgICAgaWYgKGRpc3QgPCAwLjEzKSB7XG4gICAgICAgICAgdG9vQ2xvc2UgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIXRvb0Nsb3NlKSB7XG4gICAgICAgIG1lcmdlZC5wdXNoKGMpO1xuICAgICAgICBpZiAobWVyZ2VkLmxlbmd0aCA+PSA2KSBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jb252ZXJnZW5jZVpvbmVzID0gbWVyZ2VkO1xuXG4gICAgLy8gUm9ndWUtd2F2ZSBwcm9iYWJpbGl0eSBiYXNlZCBvbiBwbGF5ZXIncyB0dW5lZCBtb2RlbCAoc28gdHVuaW5nIHNsaWRlcnMgZHluYW1pY2FsbHlcbiAgICAvLyBtb3ZlIHRoZSBwcm9iYWJpbGl0eSBtZXRlcikgYmxlbmRlZCB3aXRoIGxpdmUgb2NlYW4gcmlza1xuICAgIGNvbnN0IHR1bmVkQ3VyclJpc2sgPSBjbGFtcCgocGxheWVyVHVuaW5nLmN1cnJlbnRTcGVlZCAvIDUuNSkgKiA0OCwgMCwgNTIpO1xuICAgIGNvbnN0IHR1bmVkRnJlcVJpc2sgPSBjbGFtcCgoKHBsYXllclR1bmluZy5mcmVxdWVuY3kgLSAwLjA2KSAvIDAuMTgpICogMjgsIDAsIDMwKTtcbiAgICBjb25zdCBwaGFzZUNvaGVyZW5jZSA9IE1hdGguYWJzKE1hdGguY29zKChwbGF5ZXJUdW5pbmcucGhhc2VEZWcgLSB0aGlzLmVmZmVjdGl2ZVRhcmdldC5waGFzZURlZykgKiAwLjUgKiBERUdfVE9fUkFEKSk7XG4gICAgY29uc3QgbGl2ZVBlYWtSaXNrID0gY2xhbXAoKChtYXhIIC0gMTYpIC8gMTYpICogODUsIDEwLCA5Nik7XG4gICAgY29uc3Qgc3luY1dlaWdodCA9IHRoaXMuZm9yZWNhc3RTeW5jIC8gMTAwO1xuICAgIGNvbnN0IHJhd1Byb2IgPVxuICAgICAgbGl2ZVBlYWtSaXNrICogKDAuNDUgKyAwLjU1ICogc3luY1dlaWdodCkgK1xuICAgICAgKHR1bmVkQ3VyclJpc2sgKyB0dW5lZEZyZXFSaXNrICogcGhhc2VDb2hlcmVuY2UpICogKDAuNTUgLSAwLjU1ICogc3luY1dlaWdodCk7XG4gICAgdGhpcy5yb2d1ZVByb2JhYmlsaXR5ID0gTWF0aC5yb3VuZChjbGFtcChyYXdQcm9iLCA4LCA5OSkpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGVsZXZhdGlvbjogdGhpcy5lbGV2YXRpb24sXG4gICAgICBoZWlnaHRNYXA6IHRoaXMuaGVpZ2h0TWFwLFxuICAgICAgY29udmVyZ2VuY2Vab25lczogdGhpcy5jb252ZXJnZW5jZVpvbmVzLFxuICAgICAgbWF4V2F2ZUhlaWdodDogdGhpcy5tYXhXYXZlSGVpZ2h0LFxuICAgICAgcm9ndWVQcm9iYWJpbGl0eTogdGhpcy5yb2d1ZVByb2JhYmlsaXR5LFxuICAgICAgZWZmZWN0aXZlVGFyZ2V0OiB0aGlzLmVmZmVjdGl2ZVRhcmdldCxcbiAgICAgIGZvcmVjYXN0U3luYzogdGhpcy5mb3JlY2FzdFN5bmMsXG4gICAgICBsb2NrczogdGhpcy5sb2NrcyxcbiAgICB9O1xuICB9XG5cbiAgLyoqIEZhc3QgYmlsaW5lYXIgbG9va3VwIG9mIGN1cnJlbnQgd2F2ZSBoZWlnaHQgYXQgbm9ybWFsaXplZCBzaGlwIGNvb3JkaW5hdGUgKHgsIHkpICovXG4gIHB1YmxpYyBnZXRXYXZlSGVpZ2h0QXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGZ4ID0gY2xhbXAoeCAqIEdSSURfQ09MUyAtIDAuNSwgMCwgR1JJRF9DT0xTIC0gMS4wMDEpO1xuICAgIGNvbnN0IGZ5ID0gY2xhbXAoeSAqIEdSSURfUk9XUyAtIDAuNSwgMCwgR1JJRF9ST1dTIC0gMS4wMDEpO1xuICAgIGNvbnN0IHgwID0gTWF0aC5mbG9vcihmeCk7XG4gICAgY29uc3QgeTAgPSBNYXRoLmZsb29yKGZ5KTtcbiAgICBjb25zdCB0eCA9IGZ4IC0geDA7XG4gICAgY29uc3QgdHkgPSBmeSAtIHkwO1xuXG4gICAgY29uc3QgaTAwID0geTAgKiBHUklEX0NPTFMgKyB4MDtcbiAgICBjb25zdCBoMDAgPSB0aGlzLmhlaWdodE1hcFtpMDBdO1xuICAgIGNvbnN0IGgxMCA9IHRoaXMuaGVpZ2h0TWFwW2kwMCArIDFdO1xuICAgIGNvbnN0IGgwMSA9IHRoaXMuaGVpZ2h0TWFwW2kwMCArIEdSSURfQ09MU107XG4gICAgY29uc3QgaDExID0gdGhpcy5oZWlnaHRNYXBbaTAwICsgR1JJRF9DT0xTICsgMV07XG5cbiAgICBjb25zdCB0b3AgPSBoMDAgKyAoaDEwIC0gaDAwKSAqIHR4O1xuICAgIGNvbnN0IGJvdCA9IGgwMSArIChoMTEgLSBoMDEpICogdHg7XG4gICAgcmV0dXJuIHRvcCArIChib3QgLSB0b3ApICogdHk7XG4gIH1cblxuICAvKiogQWR2YW5jZSBvbmUgY2FyZ28gc2hpcCBhbG9uZyBpdHMgd2F5cG9pbnRzIGFuZCBjb21wdXRlIGh1bGwgc3RyZXNzICovXG4gIHB1YmxpYyBzdGVwU2hpcChcbiAgICBzaGlwOiBDYXJnb1NoaXAsXG4gICAgem9uZVRpbWU6IG51bWJlcixcbiAgICBkdDogbnVtYmVyLFxuICAgIHNwZWVkTXVsdGlwbGllcjogbnVtYmVyLFxuICApOiB7XG4gICAganVzdERlcGFydGVkOiBib29sZWFuO1xuICAgIGp1c3RBcnJpdmVkOiBib29sZWFuO1xuICAgIGp1c3RGcmFjdHVyZWQ6IGJvb2xlYW47XG4gICAgY3JlYWtpbmc6IGJvb2xlYW47XG4gIH0ge1xuICAgIGNvbnN0IHJlc3VsdCA9IHtcbiAgICAgIGp1c3REZXBhcnRlZDogZmFsc2UsXG4gICAgICBqdXN0QXJyaXZlZDogZmFsc2UsXG4gICAgICBqdXN0RnJhY3R1cmVkOiBmYWxzZSxcbiAgICAgIGNyZWFraW5nOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgaWYgKHNoaXAuYXJyaXZlZCB8fCBzaGlwLmZyYWN0dXJlZCkgcmV0dXJuIHJlc3VsdDtcblxuICAgIGlmICghc2hpcC5kZXBhcnRlZCkge1xuICAgICAgaWYgKHpvbmVUaW1lID49IHNoaXAuZGVwYXJ0RGVsYXkpIHtcbiAgICAgICAgc2hpcC5kZXBhcnRlZCA9IHRydWU7XG4gICAgICAgIHJlc3VsdC5qdXN0RGVwYXJ0ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGaW5kIG5leHQgdW5yZWFjaGVkIHdheXBvaW50LCBvciBkZXN0aW5hdGlvbiBwb3J0XG4gICAgbGV0IHRhcmdldFggPSBzaGlwLmRlc3RYO1xuICAgIGxldCB0YXJnZXRZID0gc2hpcC5kZXN0WTtcbiAgICBsZXQgYWN0aXZlV3BJbmRleCA9IC0xO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2hpcC53YXlwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICghc2hpcC53YXlwb2ludHNbaV0ucmVhY2hlZCkge1xuICAgICAgICB0YXJnZXRYID0gc2hpcC53YXlwb2ludHNbaV0ueDtcbiAgICAgICAgdGFyZ2V0WSA9IHNoaXAud2F5cG9pbnRzW2ldLnk7XG4gICAgICAgIGFjdGl2ZVdwSW5kZXggPSBpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBkeCA9IHRhcmdldFggLSBzaGlwLng7XG4gICAgY29uc3QgZHkgPSB0YXJnZXRZIC0gc2hpcC55O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICBjb25zdCBzdGVwRGlzdCA9IHNoaXAuc3BlZWQgKiBzcGVlZE11bHRpcGxpZXIgKiBkdDtcbiAgICBpZiAoZGlzdCA8PSBNYXRoLm1heCgwLjAyMiwgc3RlcERpc3QpKSB7XG4gICAgICBpZiAoYWN0aXZlV3BJbmRleCA+PSAwKSB7XG4gICAgICAgIHNoaXAud2F5cG9pbnRzW2FjdGl2ZVdwSW5kZXhdLnJlYWNoZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2hpcC54ID0gc2hpcC5kZXN0WDtcbiAgICAgICAgc2hpcC55ID0gc2hpcC5kZXN0WTtcbiAgICAgICAgc2hpcC5hcnJpdmVkID0gdHJ1ZTtcbiAgICAgICAgcmVzdWx0Lmp1c3RBcnJpdmVkID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZGVzaXJlZEhlYWRpbmcgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICAvLyBTbW9vdGggYW5ndWxhciBzdGVlcmluZ1xuICAgICAgbGV0IGRpZmYgPSBkZXNpcmVkSGVhZGluZyAtIHNoaXAuaGVhZGluZztcbiAgICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBUV09fUEk7XG4gICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IFRXT19QSTtcbiAgICAgIHNoaXAuaGVhZGluZyArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiA2LjUpO1xuXG4gICAgICBzaGlwLnZ4ID0gTWF0aC5jb3Moc2hpcC5oZWFkaW5nKSAqIHNoaXAuc3BlZWQgKiBzcGVlZE11bHRpcGxpZXI7XG4gICAgICBzaGlwLnZ5ID0gTWF0aC5zaW4oc2hpcC5oZWFkaW5nKSAqIHNoaXAuc3BlZWQgKiBzcGVlZE11bHRpcGxpZXI7XG4gICAgICBzaGlwLnggPSBjbGFtcChzaGlwLnggKyBzaGlwLnZ4ICogZHQsIDAuMDIsIDAuOTgpO1xuICAgICAgc2hpcC55ID0gY2xhbXAoc2hpcC55ICsgc2hpcC52eSAqIGR0LCAwLjA1LCAwLjk1KTtcbiAgICB9XG5cbiAgICAvLyBXYWtlIHRyYWlsIHVwZGF0ZVxuICAgIGlmIChcbiAgICAgIHNoaXAud2FrZVRyYWlsLmxlbmd0aCA9PT0gMCB8fFxuICAgICAgTWF0aC5oeXBvdChcbiAgICAgICAgc2hpcC54IC0gc2hpcC53YWtlVHJhaWxbc2hpcC53YWtlVHJhaWwubGVuZ3RoIC0gMV0ueCxcbiAgICAgICAgc2hpcC55IC0gc2hpcC53YWtlVHJhaWxbc2hpcC53YWtlVHJhaWwubGVuZ3RoIC0gMV0ueSxcbiAgICAgICkgPiAwLjAxMlxuICAgICkge1xuICAgICAgc2hpcC53YWtlVHJhaWwucHVzaCh7IHg6IHNoaXAueCwgeTogc2hpcC55LCBhZ2U6IDAgfSk7XG4gICAgICBpZiAoc2hpcC53YWtlVHJhaWwubGVuZ3RoID4gMjYpIHNoaXAud2FrZVRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSBzaGlwLndha2VUcmFpbC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgc2hpcC53YWtlVHJhaWxbaV0uYWdlICs9IGR0O1xuICAgICAgaWYgKHNoaXAud2FrZVRyYWlsW2ldLmFnZSA+IDMuMikgc2hpcC53YWtlVHJhaWwuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFdhdmUgaGVpZ2h0ICYgaHVsbCBzdHJ1Y3R1cmFsIHN0cmVzcyBwaHlzaWNzXG4gICAgY29uc3QgbG9jYWxXYXZlID0gdGhpcy5nZXRXYXZlSGVpZ2h0QXQoc2hpcC54LCBzaGlwLnkpO1xuICAgIHNoaXAuY3VycmVudFdhdmVIZWlnaHQgPSBsb2NhbFdhdmU7XG4gICAgaWYgKGxvY2FsV2F2ZSA+IHNoaXAubWF4V2F2ZUVuY291bnRlcmVkKSB7XG4gICAgICBzaGlwLm1heFdhdmVFbmNvdW50ZXJlZCA9IGxvY2FsV2F2ZTtcbiAgICB9XG5cbiAgICAvLyBTYWZlIGhhcmJvciBidWZmZXIgbmVhciBwb3J0c1xuICAgIGNvbnN0IGluSGFyYm9yID0gc2hpcC54IDwgMC4wODUgfHwgc2hpcC54ID4gMC45MTU7XG4gICAgaWYgKCFpbkhhcmJvcikge1xuICAgICAgaWYgKGxvY2FsV2F2ZSA+PSAyOS4wKSB7XG4gICAgICAgIC8vIERpcmVjdCAzMG0gcm9ndWUgd2F2ZSBpbXBhY3Q6IGV4dHJlbWUgc3RydWN0dXJhbCBzdHJlc3Mgc3Bpa2VcbiAgICAgICAgc2hpcC5odWxsU3RyZXNzID0gY2xhbXAoc2hpcC5odWxsU3RyZXNzICsgOTUgKiBkdCwgMCwgMTAwKTtcbiAgICAgICAgc2hpcC53YXJuaW5nVGltZXIgKz0gZHQ7XG4gICAgICAgIHJlc3VsdC5jcmVha2luZyA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGxvY2FsV2F2ZSA+PSAyMy41KSB7XG4gICAgICAgIC8vIEhpZ2gtcmlzayBjb25zdHJ1Y3RpdmUgc3dlbGwgem9uZVxuICAgICAgICBjb25zdCBleGNlc3MgPSAobG9jYWxXYXZlIC0gMjMuNSkgLyA1LjU7IC8vIDAuLjFcbiAgICAgICAgc2hpcC5odWxsU3RyZXNzID0gY2xhbXAoc2hpcC5odWxsU3RyZXNzICsgKDE2ICsgZXhjZXNzICogMzYpICogZHQsIDAsIDEwMCk7XG4gICAgICAgIHNoaXAud2FybmluZ1RpbWVyICs9IGR0O1xuICAgICAgICByZXN1bHQuY3JlYWtpbmcgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChsb2NhbFdhdmUgPj0gMTguNSkge1xuICAgICAgICAvLyBIZWF2eSBjaG9wOiBtaWxkIHN0cmVzc1xuICAgICAgICBzaGlwLmh1bGxTdHJlc3MgPSBjbGFtcChzaGlwLmh1bGxTdHJlc3MgKyA0LjUgKiBkdCwgMCwgMTAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENhbG0gY29ycmlkb3I6IHNsaWdodCBzdHJ1Y3R1cmFsIHJlY292ZXJ5XG4gICAgICAgIHNoaXAuaHVsbFN0cmVzcyA9IGNsYW1wKHNoaXAuaHVsbFN0cmVzcyAtIDUuNSAqIGR0LCAwLCAxMDApO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2hpcC5odWxsU3RyZXNzID49IDEwMCkge1xuICAgICAgICBzaGlwLmZyYWN0dXJlZCA9IHRydWU7XG4gICAgICAgIHJlc3VsdC5qdXN0RnJhY3R1cmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR1JJRF9DT0xTLCBHUklEX1JPV1MsIFdhdmVQaHlzaWNzRW5naW5lLCBjbGFtcCB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgdHlwZSB7XG4gIENhcmdvU2hpcCxcbiAgQ29udmVyZ2VuY2Vab25lLFxuICBQYXJ0aWNsZSxcbiAgU3Rvcm1TdXJnZVJ1bnRpbWUsXG4gIFR1bmluZ1N0YXRlLFxuICBab25lQ29uZmlnLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICB6b25lOiBab25lQ29uZmlnO1xuICB0aW1lOiBudW1iZXI7XG4gIHpvbmVUaW1lOiBudW1iZXI7XG4gIHR1bmluZzogVHVuaW5nU3RhdGU7XG4gIHN1cmdlOiBTdG9ybVN1cmdlUnVudGltZTtcbiAgc2hpcHM6IENhcmdvU2hpcFtdO1xuICBzZWxlY3RlZFNoaXBJZDogc3RyaW5nIHwgbnVsbDtcbiAgZHJhZ2dpbmdXYXlwb2ludDogeyBzaGlwSWQ6IHN0cmluZzsgd3BJbmRleDogbnVtYmVyIH0gfCBudWxsO1xuICBob3ZlcldheXBvaW50OiB7IHNoaXBJZDogc3RyaW5nOyB3cEluZGV4OiBudW1iZXIgfSB8IG51bGw7XG4gIHBhcnRpY2xlczogUGFydGljbGVbXTtcbiAgc2hha2VUaW1lcjogbnVtYmVyO1xuICBzaGFrZU1hZ25pdHVkZTogbnVtYmVyO1xuICBmcmFjdHVyZUZsYXNoOiBudW1iZXI7XG4gIHNwZWVkTXVsdGlwbGllcjogbnVtYmVyO1xuICBpc0NvYXJzZVBvaW50ZXI6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBPc2NpbGxvc2NvcGVSZW5kZXJlciB7XG4gIHByaXZhdGUgb2ZmQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBvZmZDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBpbWdEYXRhOiBJbWFnZURhdGE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5vZmZDYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICB0aGlzLm9mZkNhbnZhcy53aWR0aCA9IEdSSURfQ09MUztcbiAgICB0aGlzLm9mZkNhbnZhcy5oZWlnaHQgPSBHUklEX1JPV1M7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5vZmZDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdGYWlsZWQgdG8gY3JlYXRlIG9mZnNjcmVlbiAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy5vZmZDdHggPSBjdHg7XG4gICAgdGhpcy5pbWdEYXRhID0gY3R4LmNyZWF0ZUltYWdlRGF0YShHUklEX0NPTFMsIEdSSURfUk9XUyk7XG4gIH1cblxuICAvKiogUmVuZGVyIHRoZSBtYWluIDJEIGRhcmstc2VhIG9zY2lsbG9zY29wZSB3YXZlIHRhbmsgKi9cbiAgcHVibGljIHJlbmRlclRhbmsoXG4gICAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwaHlzaWNzOiBXYXZlUGh5c2ljc0VuZ2luZSxcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gY2FudmFzLmNsaWVudFdpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuY2xpZW50SGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU2NyZWVuIHNoYWtlIG9uIGh1bGwgZnJhY3R1cmUgb3IgaGVhdnkgcm9ndWUgaGl0XG4gICAgaWYgKHN0YXRlLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBtYWcgPSBzdGF0ZS5zaGFrZU1hZ25pdHVkZSAqIHN0YXRlLnNoYWtlVGltZXI7XG4gICAgICBjb25zdCBveCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZztcbiAgICAgIGNvbnN0IG95ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnO1xuICAgICAgY3R4LnRyYW5zbGF0ZShveCwgb3kpO1xuICAgIH1cblxuICAgIC8vIDEuIFBhaW50IGRhcmstc2VhIGhlaWdodGZpZWxkIGludG8gb2Zmc2NyZWVuIEltYWdlRGF0YSBhbmQgYmxpdCBzbW9vdGhseVxuICAgIHRoaXMucGFpbnRIZWlnaHRmaWVsZChwaHlzaWNzKTtcbiAgICBjdHguaW1hZ2VTbW9vdGhpbmdFbmFibGVkID0gdHJ1ZTtcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMub2ZmQ2FudmFzLCAwLCAwLCB3LCBoKTtcblxuICAgIC8vIDIuIFN1YnRsZSBwaG9zcGhvciBjb29yZGluYXRlIGdyaWQgJiBlZGdlIHRpY2tzXG4gICAgdGhpcy5kcmF3Q29vcmRpbmF0ZUdyaWQoY3R4LCB3LCBoLCBzdGF0ZS56b25lKTtcblxuICAgIC8vIDMuIEx1bWlub3VzIG9zY2lsbG9zY29wZSB3YXZlLWNyZXN0IHNjYW5saW5lcyAoc2lnbmF0dXJlIGRhcmstc2VhIG9zY2lsbG9zY29wZSBsb29rKVxuICAgIHRoaXMuZHJhd09zY2lsbG9zY29wZUNyZXN0cyhjdHgsIHcsIGgsIHBoeXNpY3MpO1xuXG4gICAgLy8gNC4gT3Bwb3NpbmcgY3VycmVudCBqZXQgc3RyZWFtbGluZXNcbiAgICB0aGlzLmRyYXdDdXJyZW50U3RyZWFtbGluZXMoY3R4LCB3LCBoLCBzdGF0ZS56b25lLCBzdGF0ZS5zdXJnZSwgc3RhdGUudGltZSk7XG5cbiAgICAvLyA1LiBTdGFydCAmIERlc3RpbmF0aW9uIFBvcnRzXG4gICAgdGhpcy5kcmF3UG9ydHMoY3R4LCB3LCBoLCBzdGF0ZS5zaGlwcywgc3RhdGUudGltZSk7XG5cbiAgICAvLyA2LiBUZWxlbWV0cnkgQnVveXNcbiAgICB0aGlzLmRyYXdCdW95cyhjdHgsIHcsIGgsIHN0YXRlLnpvbmUsIHBoeXNpY3MuZm9yZWNhc3RTeW5jLCBzdGF0ZS50aW1lKTtcblxuICAgIC8vIDcuIENvbnN0cnVjdGl2ZS1JbnRlcmZlcmVuY2UgQ29udmVyZ2VuY2UgWm9uZXMgKHB1bHNpbmcgZGFuZ2VyIHJpbmdzKVxuICAgIHRoaXMuZHJhd0NvbnZlcmdlbmNlWm9uZXMoXG4gICAgICBjdHgsXG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIHBoeXNpY3MuY29udmVyZ2VuY2Vab25lcyxcbiAgICAgIHBoeXNpY3MuZm9yZWNhc3RTeW5jLFxuICAgICAgc3RhdGUudGltZSxcbiAgICApO1xuXG4gICAgLy8gOC4gQ2FyZ28gU2hpcCBSb3V0ZXMgJiBJbnRlcmFjdGl2ZSBXYXlwb2ludHNcbiAgICB0aGlzLmRyYXdSb3V0ZXNBbmRXYXlwb2ludHMoY3R4LCB3LCBoLCBzdGF0ZSk7XG5cbiAgICAvLyA5LiBDYXJnbyBTaGlwcyAmIFdha2VzXG4gICAgdGhpcy5kcmF3U2hpcHMoY3R4LCB3LCBoLCBzdGF0ZSk7XG5cbiAgICAvLyAxMC4gUGFydGljbGVzIChkZWJyaXMsIHNob2Nrd2F2ZXMsIHNwcmF5KVxuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHcsIGgsIHN0YXRlLnBhcnRpY2xlcyk7XG5cbiAgICAvLyAxMS4gU3Rvcm0gU3VyZ2Ugd2luZCBzdHJlYWtzICYgc3F1YWxsIHZpZ25ldHRlXG4gICAgaWYgKHN0YXRlLnN1cmdlLmludGVuc2l0eSA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZHJhd1N0b3JtU3VyZ2VPdmVybGF5KGN0eCwgdywgaCwgc3RhdGUuc3VyZ2UsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIDEyLiBIdWxsIGZyYWN0dXJlIGNyaW1zb24gZmxhc2hcbiAgICBpZiAoc3RhdGUuZnJhY3R1cmVGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDMyLCA3MiwgJHtjbGFtcChzdGF0ZS5mcmFjdHVyZUZsYXNoICogMC40MiwgMCwgMC40NSl9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIENSVCBlZGdlIHZpZ25ldHRlXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWluKHcsIGgpICogMC4zNiwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjcyKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyLDYsMTQsMC41MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHBhaW50SGVpZ2h0ZmllbGQocGh5c2ljczogV2F2ZVBoeXNpY3NFbmdpbmUpOiB2b2lkIHtcbiAgICBjb25zdCBkYXRhID0gdGhpcy5pbWdEYXRhLmRhdGE7XG4gICAgY29uc3QgaE1hcCA9IHBoeXNpY3MuaGVpZ2h0TWFwO1xuICAgIGNvbnN0IGVsZXYgPSBwaHlzaWNzLmVsZXZhdGlvbjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgR1JJRF9DT0xTICogR1JJRF9ST1dTOyBpKyspIHtcbiAgICAgIGNvbnN0IEggPSBoTWFwW2ldO1xuICAgICAgY29uc3QgRSA9IGVsZXZbaV07XG4gICAgICBjb25zdCBjcmVzdEJvb3N0ID0gRSA+IDAgPyBjbGFtcChFIC8gMTQsIDAsIDEpIDogMDtcblxuICAgICAgbGV0IHIgPSAzO1xuICAgICAgbGV0IGcgPSAxMDtcbiAgICAgIGxldCBiID0gMjA7XG5cbiAgICAgIGlmIChIIDwgMTApIHtcbiAgICAgICAgY29uc3QgdCA9IEggLyAxMDtcbiAgICAgICAgciA9IDMgKyB0ICogNTtcbiAgICAgICAgZyA9IDEwICsgdCAqIDI0O1xuICAgICAgICBiID0gMjAgKyB0ICogMzQ7XG4gICAgICB9IGVsc2UgaWYgKEggPCAxOCkge1xuICAgICAgICBjb25zdCB0ID0gKEggLSAxMCkgLyA4O1xuICAgICAgICByID0gOCArIHQgKiA4O1xuICAgICAgICBnID0gMzQgKyB0ICogNjI7XG4gICAgICAgIGIgPSA1NCArIHQgKiA3MjtcbiAgICAgIH0gZWxzZSBpZiAoSCA8IDI0KSB7XG4gICAgICAgIGNvbnN0IHQgPSAoSCAtIDE4KSAvIDY7XG4gICAgICAgIHIgPSAxNiArIHQgKiAxNzU7XG4gICAgICAgIGcgPSA5NiArIHQgKiA2NDtcbiAgICAgICAgYiA9IDEyNiAtIHQgKiA2ODtcbiAgICAgIH0gZWxzZSBpZiAoSCA8IDI5KSB7XG4gICAgICAgIGNvbnN0IHQgPSAoSCAtIDI0KSAvIDU7XG4gICAgICAgIHIgPSAxOTEgKyB0ICogNjA7XG4gICAgICAgIGcgPSAxNjAgLSB0ICogMTA4O1xuICAgICAgICBiID0gNTggKyB0ICogMjQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB0ID0gY2xhbXAoKEggLSAyOSkgLyA3LCAwLCAxKTtcbiAgICAgICAgciA9IDI1MSArIHQgKiA0O1xuICAgICAgICBnID0gNTIgKyB0ICogMTQ1O1xuICAgICAgICBiID0gODIgKyB0ICogMTMwO1xuICAgICAgfVxuXG4gICAgICAvLyBBZGQgc3VidGxlIGx1bWlub3VzIGNyZXN0IGhpZ2hsaWdodFxuICAgICAgY29uc3QgaGwgPSBjcmVzdEJvb3N0ICogMjY7XG4gICAgICBjb25zdCBwID0gaSAqIDQ7XG4gICAgICBkYXRhW3BdID0gY2xhbXAociArIGhsICogMC42LCAwLCAyNTUpO1xuICAgICAgZGF0YVtwICsgMV0gPSBjbGFtcChnICsgaGwgKiAxLjEsIDAsIDI1NSk7XG4gICAgICBkYXRhW3AgKyAyXSA9IGNsYW1wKGIgKyBobCAqIDEuMiwgMCwgMjU1KTtcbiAgICAgIGRhdGFbcCArIDNdID0gMjU1O1xuICAgIH1cblxuICAgIHRoaXMub2ZmQ3R4LnB1dEltYWdlRGF0YSh0aGlzLmltZ0RhdGEsIDAsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29vcmRpbmF0ZUdyaWQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB6b25lOiBab25lQ29uZmlnLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb2xzID0gMTA7XG4gICAgY29uc3Qgcm93cyA9IDY7XG5cbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuMDgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgYyA9IDE7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IHggPSBNYXRoLnJvdW5kKChjIC8gY29scykgKiB3KSArIDAuNTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gMTsgciA8IHJvd3M7IHIrKykge1xuICAgICAgY29uc3QgeSA9IE1hdGgucm91bmQoKHIgLyByb3dzKSAqIGgpICsgMC41O1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3NzaGFpciByZXRpY2xlcyBhdCBpbnRlcnNlY3Rpb25zXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjIyKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGMgPSAxOyBjIDwgY29sczsgYyArPSAyKSB7XG4gICAgICBjb25zdCB4ID0gKGMgLyBjb2xzKSAqIHc7XG4gICAgICBmb3IgKGxldCByID0gMTsgciA8IHJvd3M7IHIgKz0gMikge1xuICAgICAgICBjb25zdCB5ID0gKHIgLyByb3dzKSAqIGg7XG4gICAgICAgIGN0eC5tb3ZlVG8oeCAtIDQsIHkpO1xuICAgICAgICBjdHgubGluZVRvKHggKyA0LCB5KTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4LCB5IC0gNCk7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgeSArIDQpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgY29vcmRpbmF0ZSBzdGFtcCBib3R0b20tcmlnaHQgaW5zaWRlIHRhbmtcbiAgICBjdHguZm9udCA9ICc2MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC40NSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoYCR7em9uZS5sYXRMYWJlbH0gICR7em9uZS5sb25MYWJlbH0gXHUwMEI3IEdSSUQgMi41IE5NYCwgdyAtIDEyLCBoIC0gOCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPc2NpbGxvc2NvcGVDcmVzdHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBwaHlzaWNzOiBXYXZlUGh5c2ljc0VuZ2luZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhblJvd3MgPSAyMDtcbiAgICBjb25zdCBzYW1wbGVDb2xzID0gNjQ7XG4gICAgY29uc3QgZWxldiA9IHBoeXNpY3MuZWxldmF0aW9uO1xuICAgIGNvbnN0IGhNYXAgPSBwaHlzaWNzLmhlaWdodE1hcDtcblxuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgZm9yIChsZXQgc3IgPSAxOyBzciA8IHNjYW5Sb3dzOyBzcisrKSB7XG4gICAgICBjb25zdCBueSA9IHNyIC8gc2NhblJvd3M7XG4gICAgICBjb25zdCBnUm93ID0gY2xhbXAoTWF0aC5mbG9vcihueSAqIEdSSURfUk9XUyksIDAsIEdSSURfUk9XUyAtIDEpO1xuICAgICAgY29uc3QgYmFzZVkgPSBueSAqIGg7XG5cbiAgICAgIC8vIERyYXcgc2VnbWVudGVkIHRyYWNlIGNvbG9yZWQgYnkgbG9jYWwgd2F2ZSBpbnRlbnNpdHlcbiAgICAgIGZvciAobGV0IHNjID0gMDsgc2MgPCBzYW1wbGVDb2xzIC0gMTsgc2MrKykge1xuICAgICAgICBjb25zdCBueDAgPSBzYyAvIChzYW1wbGVDb2xzIC0gMSk7XG4gICAgICAgIGNvbnN0IG54MSA9IChzYyArIDEpIC8gKHNhbXBsZUNvbHMgLSAxKTtcbiAgICAgICAgY29uc3QgZ0NvbDAgPSBjbGFtcChNYXRoLmZsb29yKG54MCAqIChHUklEX0NPTFMgLSAxKSksIDAsIEdSSURfQ09MUyAtIDEpO1xuICAgICAgICBjb25zdCBnQ29sMSA9IGNsYW1wKE1hdGguZmxvb3IobngxICogKEdSSURfQ09MUyAtIDEpKSwgMCwgR1JJRF9DT0xTIC0gMSk7XG5cbiAgICAgICAgY29uc3QgaWR4MCA9IGdSb3cgKiBHUklEX0NPTFMgKyBnQ29sMDtcbiAgICAgICAgY29uc3QgaWR4MSA9IGdSb3cgKiBHUklEX0NPTFMgKyBnQ29sMTtcbiAgICAgICAgY29uc3QgaEF2ZyA9IChoTWFwW2lkeDBdICsgaE1hcFtpZHgxXSkgKiAwLjU7XG4gICAgICAgIGlmIChoQXZnIDwgOS41KSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBkaXNwMCA9IC1jbGFtcChlbGV2W2lkeDBdLCAtMTgsIDI4KSAqIChoICogMC4wMDE0NSk7XG4gICAgICAgIGNvbnN0IGRpc3AxID0gLWNsYW1wKGVsZXZbaWR4MV0sIC0xOCwgMjgpICogKGggKiAwLjAwMTQ1KTtcblxuICAgICAgICBsZXQgc3Ryb2tlOiBzdHJpbmc7XG4gICAgICAgIGxldCBsdyA9IDEuMTtcbiAgICAgICAgaWYgKGhBdmcgPj0gMjcuNSkge1xuICAgICAgICAgIHN0cm9rZSA9ICdyZ2JhKDI1NSwgNjIsIDEwOCwgMC45MiknO1xuICAgICAgICAgIGx3ID0gMi4xO1xuICAgICAgICB9IGVsc2UgaWYgKGhBdmcgPj0gMjIuMCkge1xuICAgICAgICAgIHN0cm9rZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43OCknO1xuICAgICAgICAgIGx3ID0gMS42O1xuICAgICAgICB9IGVsc2UgaWYgKGhBdmcgPj0gMTUuNSkge1xuICAgICAgICAgIHN0cm9rZSA9ICdyZ2JhKDM0LCAyMzgsIDI0MCwgMC41MiknO1xuICAgICAgICAgIGx3ID0gMS4yNTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzdHJva2UgPSAncmdiYSgyMCwgMTg0LCAxNjYsIDAuMjYpJztcbiAgICAgICAgICBsdyA9IDEuMDtcbiAgICAgICAgfVxuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IGx3O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8obngwICogdywgYmFzZVkgKyBkaXNwMCk7XG4gICAgICAgIGN0eC5saW5lVG8obngxICogdywgYmFzZVkgKyBkaXNwMSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDdXJyZW50U3RyZWFtbGluZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB6b25lOiBab25lQ29uZmlnLFxuICAgIHN1cmdlOiBTdG9ybVN1cmdlUnVudGltZSxcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWVkID0gem9uZS5jdXJyZW50LnNwZWVkICsgc3VyZ2UuY3VycmVudE9mZnNldCAqIHN1cmdlLmludGVuc2l0eTtcbiAgICBjb25zdCBiYW5kVG9wID0gKHpvbmUuY3VycmVudC55Q2VudGVyIC0gem9uZS5jdXJyZW50LmJhbmRXaWR0aCAqIDAuODUpICogaDtcbiAgICBjb25zdCBiYW5kQm90ID0gKHpvbmUuY3VycmVudC55Q2VudGVyICsgem9uZS5jdXJyZW50LmJhbmRXaWR0aCAqIDAuODUpICogaDtcblxuICAgIC8vIFN1YnRsZSBvcHBvc2luZyBjdXJyZW50IGNvcnJpZG9yIHRpbnRcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIGJhbmRUb3AsIDAsIGJhbmRCb3QpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDYsIDE4MiwgMjEyLCAwKScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNiwgMTgyLCAyMTIsIDAuMDc1KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDYsIDE4MiwgMjEyLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCh3ICogMC4wOSwgYmFuZFRvcCwgdyAqIDAuODIsIGJhbmRCb3QgLSBiYW5kVG9wKTtcblxuICAgIC8vIEFuaW1hdGVkIGxlZnR3YXJkIGNoZXZyb24gc3RyZWFtbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjb25zdCByb3dzID0gMztcbiAgICBjb25zdCBjb2xzID0gNztcbiAgICBjb25zdCBkcmlmdCA9ICh0aW1lICogKDAuMDQ1ICsgc3BlZWQgKiAwLjAxMikpICUgMTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBjb25zdCByeSA9IHpvbmUuY3VycmVudC55Q2VudGVyICsgKHIgLSAxKSAqIHpvbmUuY3VycmVudC5iYW5kV2lkdGggKiAwLjY1O1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgbGV0IG54ID0gMC4xMiArICgoYyAvIGNvbHMgLSBkcmlmdCArIDEpICUgMSkgKiAwLjc2O1xuICAgICAgICBjb25zdCBtZWFuZGVyID0gMC4wNDUgKiBNYXRoLnNpbihueCAqIDUuMiArIHRpbWUgKiAwLjE4ICsgem9uZS5pZCk7XG4gICAgICAgIGNvbnN0IHB4ID0gbnggKiB3O1xuICAgICAgICBjb25zdCBweSA9IChyeSArIG1lYW5kZXIpICogaDtcblxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHggKyAxMCwgcHkpO1xuICAgICAgICBjdHgubGluZVRvKHB4IC0gOCwgcHkpO1xuICAgICAgICBjdHgubW92ZVRvKHB4IC0gMywgcHkgLSA0KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCAtIDgsIHB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCAtIDMsIHB5ICsgNCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb3J0cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHNoaXBzOiBDYXJnb1NoaXBbXSxcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDMuMCk7XG5cbiAgICAvLyBXZXN0IGRlcGFydHVyZSBzdHJpcFxuICAgIGNvbnN0IHdlc3RHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHcgKiAwLjA4LCAwKTtcbiAgICB3ZXN0R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTQsIDE2NSwgMjMzLCAwLjIwKScpO1xuICAgIHdlc3RHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNCwgMTY1LCAyMzMsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHdlc3RHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3ICogMC4wOCwgaCk7XG5cbiAgICAvLyBFYXN0IGRlc3RpbmF0aW9uIHN0cmlwXG4gICAgY29uc3QgZWFzdEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodyAqIDAuOTIsIDAsIHcsIDApO1xuICAgIGVhc3RHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNiwgMTg1LCAxMjksIDApJyk7XG4gICAgZWFzdEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDE2LCAxODUsIDEyOSwgJHswLjE4ICsgcHVsc2UgKiAwLjA4fSlgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZWFzdEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KHcgKiAwLjkyLCAwLCB3ICogMC4wOCwgaCk7XG5cbiAgICAvLyBEYXNoZWQgaGFyYm9yIGJvdW5kYXJ5IGxpbmVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDZdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh3ICogMC4wNzUsIDE2KTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjA3NSwgaCAtIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuNDUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh3ICogMC45MjUsIDE2KTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjkyNSwgaCAtIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERlc3RpbmF0aW9uIHBvcnQgYmVhY29ucyBmb3IgZWFjaCBzaGlwXG4gICAgZm9yIChjb25zdCBzaGlwIG9mIHNoaXBzKSB7XG4gICAgICBjb25zdCBkeCA9IHNoaXAuZGVzdFggKiB3O1xuICAgICAgY29uc3QgZHkgPSBzaGlwLmRlc3RZICogaDtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaGlwLmFycml2ZWQgPyAnIzM0ZDM5OScgOiBzaGlwLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZHgsIGR5LCAxMSArIHB1bHNlICogMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gc2hpcC5hcnJpdmVkID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjQ1KScgOiAncmdiYSgxNiwgMTg1LCAxMjksIDAuMjUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZHgsIGR5LCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBTbWFsbCBwb3J0IHRhZ1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2E3ZjNkMCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChzaGlwLmFycml2ZWQgPyAnRE9DS0VEJyA6ICdQT1JUJywgZHggLSAxNiwgZHkpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCdW95cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHpvbmU6IFpvbmVDb25maWcsXG4gICAgZm9yZWNhc3RTeW5jOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzeW5jZWQgPSBmb3JlY2FzdFN5bmMgPj0gODI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB6b25lLmJ1b3lzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBidW95ID0gem9uZS5idW95c1tpXTtcbiAgICAgIGNvbnN0IGJ4ID0gYnVveS54ICogdztcbiAgICAgIGNvbnN0IGJ5ID0gYnVveS55ICogaDtcbiAgICAgIGNvbnN0IHBpbmcgPSAodGltZSAqIDAuNyArIGkgKiAwLjM3KSAlIDE7XG5cbiAgICAgIC8vIFNvbmFyIHJpbmdcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN5bmNlZFxuICAgICAgICA/IGByZ2JhKDUyLCAyMTEsIDE1MywgJHsoMSAtIHBpbmcpICogMC41NX0pYFxuICAgICAgICA6IGByZ2JhKDI0NSwgMTU4LCAxMSwgJHsoMSAtIHBpbmcpICogMC41MH0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGJ4LCBieSwgNSArIHBpbmcgKiAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBCdW95IGRpYW1vbmRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzeW5jZWQgPyAnIzM0ZDM5OScgOiAnI2Y1OWUwYic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGJ4LCBieSAtIDUpO1xuICAgICAgY3R4LmxpbmVUbyhieCArIDUsIGJ5KTtcbiAgICAgIGN0eC5saW5lVG8oYngsIGJ5ICsgNSk7XG4gICAgICBjdHgubGluZVRvKGJ4IC0gNSwgYnkpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnNjAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjcyKSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoYnVveS5sYWJlbCwgYngsIGJ5ICsgNyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udmVyZ2VuY2Vab25lcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHpvbmVzOiBDb252ZXJnZW5jZVpvbmVbXSxcbiAgICBmb3JlY2FzdFN5bmM6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIC8vIFZpc2liaWxpdHkgJiBjbGFyaXR5IHNjYWxlIHdpdGggRm9yZWNhc3QgU3luYyAoYWx3YXlzIGF0IGxlYXN0IGZhaW50IGhpbnQgYWJvdmUgMjVtKVxuICAgIGNvbnN0IHN5bmNOb3JtID0gY2xhbXAoZm9yZWNhc3RTeW5jIC8gMTAwLCAwLjI1LCAxKTtcblxuICAgIGZvciAoY29uc3QgY3ogb2Ygem9uZXMpIHtcbiAgICAgIGNvbnN0IGN4ID0gY3oueCAqIHc7XG4gICAgICBjb25zdCBjeSA9IGN6LnkgKiBoO1xuICAgICAgY29uc3QgcmFkUHggPSBjei5yYWRpdXMgKiBNYXRoLm1pbih3LCBoKSAqIDEuMTI7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiAoY3ouaXNSb2d1ZSA/IDcuMCA6IDQuMikpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY29uc3QgYmFzZUFscGhhID0gKDAuMzAgKyAwLjY1ICogc3luY05vcm0pICogKGN6LmlzUm9ndWUgPyAxIDogMC43OCk7XG4gICAgICBjb25zdCBjb2xvciA9IGN6LmlzUm9ndWUgPyAnMjU1LCA0NiwgODUnIDogJzI0NSwgMTU4LCAxMSc7XG5cbiAgICAgIC8vIFNvZnQgcmFkaWFsIGRhbmdlciBnbG93XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgMiwgY3gsIGN5LCByYWRQeCAqIDEuMjUpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtjb2xvcn0sICR7YmFzZUFscGhhICogMC4zNn0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCBgcmdiYSgke2NvbG9yfSwgJHtiYXNlQWxwaGEgKiAwLjE0fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKCR7Y29sb3J9LCAwKWApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkUHggKiAxLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBQdWxzaW5nIG91dGVyIHdhcm5pbmcgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtjb2xvcn0sICR7YmFzZUFscGhhICogKDAuNTUgKyBwdWxzZSAqIDAuNDUpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGN6LmlzUm9ndWUgPyAyLjAgOiAxLjQ7XG4gICAgICBjdHguc2V0TGluZURhc2goY3ouaXNSb2d1ZSA/IFs2LCA0XSA6IFs0LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkUHggKiAoMC45NCArIHB1bHNlICogMC4xMiksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgY3Jvc3NoYWlyIHJldGljbGUgd2hlbiBmb3JlY2FzdCBzeW5jIGlzIGRlY2VudFxuICAgICAgaWYgKGZvcmVjYXN0U3luYyA+PSA0NSkge1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3ggLSA4LCBjeSk7XG4gICAgICAgIGN0eC5saW5lVG8oY3ggKyA4LCBjeSk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gOCk7XG4gICAgICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgOCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBDcmlzcCBwZWFrIGhlaWdodCBwaWxsXG4gICAgICAgIGNvbnN0IGxhYmVsID0gY3ouaXNSb2d1ZVxuICAgICAgICAgID8gYCR7Y3oucGVha0hlaWdodC50b0ZpeGVkKDEpfW0gUk9HVUVgXG4gICAgICAgICAgOiBgJHtjei5wZWFrSGVpZ2h0LnRvRml4ZWQoMSl9bSBQRUFLYDtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICAgICAgY29uc3QgcHggPSBjeCAtIHR3IC8gMiAtIDU7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgLSByYWRQeCAtIDE2O1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCAxMSwgMjAsIDAuODIpJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KHB4LCBweSAtIDgsIHR3ICsgMTAsIDE1KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtjb2xvcn0sICR7YmFzZUFscGhhICogMC44fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QocHgsIHB5IC0gOCwgdHcgKyAxMCwgMTUpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjei5pc1JvZ3VlID8gJyNmZjZiOGInIDogJyNmY2QzNGQnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBjeCwgcHkpO1xuICAgICAgfVxuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvdXRlc0FuZFdheXBvaW50cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2hpcCBvZiBzdGF0ZS5zaGlwcykge1xuICAgICAgaWYgKHNoaXAuYXJyaXZlZCB8fCBzaGlwLmZyYWN0dXJlZCkgY29udGludWU7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc2hpcC5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRTaGlwSWQ7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBEcmF3IGRhc2hlZCBwcm9qZWN0ZWQgcm91dGUgdGhyb3VnaCB1bnJlYWNoZWQgd2F5cG9pbnRzIHRvIGRlc3RpbmF0aW9uXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkID8gc2hpcC5jb2xvciA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi4yIDogMS40O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHNoaXAueCAqIHcsIHNoaXAueSAqIGgpO1xuICAgICAgZm9yIChjb25zdCB3cCBvZiBzaGlwLndheXBvaW50cykge1xuICAgICAgICBpZiAoIXdwLnJlYWNoZWQpIHtcbiAgICAgICAgICBjdHgubGluZVRvKHdwLnggKiB3LCB3cC55ICogaCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5saW5lVG8oc2hpcC5kZXN0WCAqIHcsIHNoaXAuZGVzdFkgKiBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIERyYXcgZHJhZ2dhYmxlIHdheXBvaW50IGhhbmRsZXNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2hpcC53YXlwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3Qgd3AgPSBzaGlwLndheXBvaW50c1tpXTtcbiAgICAgICAgaWYgKHdwLnJlYWNoZWQpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHd4ID0gd3AueCAqIHc7XG4gICAgICAgIGNvbnN0IHd5ID0gd3AueSAqIGg7XG4gICAgICAgIGNvbnN0IGlzRHJhZyA9XG4gICAgICAgICAgc3RhdGUuZHJhZ2dpbmdXYXlwb2ludD8uc2hpcElkID09PSBzaGlwLmlkICYmXG4gICAgICAgICAgc3RhdGUuZHJhZ2dpbmdXYXlwb2ludD8ud3BJbmRleCA9PT0gaTtcbiAgICAgICAgY29uc3QgaXNIb3ZlciA9XG4gICAgICAgICAgc3RhdGUuaG92ZXJXYXlwb2ludD8uc2hpcElkID09PSBzaGlwLmlkICYmXG4gICAgICAgICAgc3RhdGUuaG92ZXJXYXlwb2ludD8ud3BJbmRleCA9PT0gaTtcblxuICAgICAgICBjb25zdCByID0gaXNEcmFnID8gMTEgOiBpc0hvdmVyID8gOS41IDogaXNTZWxlY3RlZCA/IDggOiA2O1xuXG4gICAgICAgIC8vIE91dGVyIGhhbG9cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzRHJhZ1xuICAgICAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM1KSdcbiAgICAgICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE2KSdcbiAgICAgICAgICAgIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMiknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMod3gsIHd5LCByICsgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIENyaXNwIG5vZGUgcmluZ1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwNDBkMWEnO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0RyYWcgfHwgaXNIb3ZlciA/ICcjZmZmZmZmJyA6IHNoaXAuY29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBpc0RyYWcgPyAyLjQgOiAxLjg7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh3eCwgd3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENlbnRlciBkb3RcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHNoaXAuY29sb3I7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh3eCwgd3ksIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjI0LCAyNDIsIDI1NCwgMC44NSknO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KGBXJHtpICsgMX1gLCB3eCwgd3kgLSByIC0gNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hpcHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNoaXAgb2Ygc3RhdGUuc2hpcHMpIHtcbiAgICAgIGlmIChzaGlwLmZyYWN0dXJlZCB8fCBzaGlwLmFycml2ZWQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBzeCA9IHNoaXAueCAqIHc7XG4gICAgICBjb25zdCBzeSA9IHNoaXAueSAqIGg7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc2hpcC5pZCA9PT0gc3RhdGUuc2VsZWN0ZWRTaGlwSWQ7XG5cbiAgICAgIC8vIFdha2UgdHJhaWxcbiAgICAgIGlmIChzaGlwLndha2VUcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2hpcC53YWtlVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBwMCA9IHNoaXAud2FrZVRyYWlsW2kgLSAxXTtcbiAgICAgICAgICBjb25zdCBwMSA9IHNoaXAud2FrZVRyYWlsW2ldO1xuICAgICAgICAgIGNvbnN0IGFscGhhID0gY2xhbXAoMSAtIHAxLmFnZSAvIDMuMiwgMCwgMSkgKiAwLjQyO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDEyNSwgMjExLCAyNTIsICR7YWxwaGF9KWA7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNSArIChpIC8gc2hpcC53YWtlVHJhaWwubGVuZ3RoKSAqIDIuNTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhwMC54ICogdywgcDAueSAqIGgpO1xuICAgICAgICAgIGN0eC5saW5lVG8ocDEueCAqIHcsIHAxLnkgKiBoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcblxuICAgICAgLy8gV2FpdGluZyBhdCBwb3J0IGNvdW50ZG93biBpbmRpY2F0b3JcbiAgICAgIGlmICghc2hpcC5kZXBhcnRlZCkge1xuICAgICAgICBjb25zdCByZW1haW4gPSBNYXRoLm1heCgwLCBzaGlwLmRlcGFydERlbGF5IC0gc3RhdGUuem9uZVRpbWUpO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYmFlNmZkJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQoYFQtJHtyZW1haW4udG9GaXhlZCgwKX1zYCwgMTYsIDApO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3Rpb24gcmluZ1xuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjU1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAyMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEh1bGwgc3RyZXNzIHdhcm5pbmcgcmluZyBpZiB1bmRlciBzdHJlc3NcbiAgICAgIGlmIChzaGlwLmh1bGxTdHJlc3MgPiA0KSB7XG4gICAgICAgIGNvbnN0IHN0cmVzc1JhdGlvID0gY2xhbXAoc2hpcC5odWxsU3RyZXNzIC8gMTAwLCAwLCAxKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgICBzdHJlc3NSYXRpbyA+IDAuNjUgPyAnI2ZmMmU1NScgOiBzdHJlc3NSYXRpbyA+IDAuMyA/ICcjZjU5ZTBiJyA6ICcjMzhiZGY4JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAxNywgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBzdHJlc3NSYXRpbyAqIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBSb3RhdGUgdG8gaGVhZGluZyBhbmQgZHJhdyBjcmlzcCBpbGx1bWluYXRlZCB0b3AtZG93biBjYXJnbyB2ZXNzZWxcbiAgICAgIGN0eC5yb3RhdGUoc2hpcC5oZWFkaW5nKTtcblxuICAgICAgLy8gSHVsbCBib2R5XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwYzFmMzUnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2hpcC5odWxsU3RyZXNzID4gNjUgPyAnI2ZmNGQ2ZCcgOiBzaGlwLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE1LCAwKTsgLy8gU2hhcnAgYm93XG4gICAgICBjdHgubGluZVRvKDcsIC02KTtcbiAgICAgIGN0eC5saW5lVG8oLTEzLCAtNik7XG4gICAgICBjdHgubGluZVRvKC0xNCwgLTQpO1xuICAgICAgY3R4LmxpbmVUbygtMTQsIDQpO1xuICAgICAgY3R4LmxpbmVUbygtMTMsIDYpO1xuICAgICAgY3R4LmxpbmVUbyg3LCA2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENhcmdvIGNvbnRhaW5lciBiYXlzXG4gICAgICBjdHguZmlsbFN0eWxlID0gc2hpcC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODU7XG4gICAgICBjdHguZmlsbFJlY3QoLTUsIC0zLjUsIDUsIDcpO1xuICAgICAgY3R4LmZpbGxSZWN0KDEuNSwgLTMuNSwgNC41LCA3KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAgIC8vIEFmdCBicmlkZ2UgLyBkZWNraG91c2VcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICBjdHguZmlsbFJlY3QoLTExLjUsIC0zLjUsIDMuNSwgNyk7XG5cbiAgICAgIC8vIEJvdyBoZWFkbGlnaHQgY29uZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4NiwgMjMwLCAyNTMsIDAuMjUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTUsIDApO1xuICAgICAgY3R4LmxpbmVUbygzMCwgLTcpO1xuICAgICAgY3R4LmxpbmVUbygzMCwgNyk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBDcmlzcCB2ZXNzZWwgbGFiZWwgKyBsaXZlIGtlZWwgd2F2ZSByZWFkb3V0XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB3YXZlU3RyID0gYCR7c2hpcC5jdXJyZW50V2F2ZUhlaWdodC50b0ZpeGVkKDApfW1gO1xuICAgICAgY29uc3QgdGFnID0gYCR7c2hpcC5uYW1lfSBcdTAwQjcgJHt3YXZlU3RyfWA7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoO1xuICAgICAgY29uc3QgdHggPSBzeCAtIHR3IC8gMiAtIDQ7XG4gICAgICBjb25zdCB0eSA9IHN5ICsgMjA7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCAxMCwgMjAsIDAuODQpJztcbiAgICAgIGN0eC5maWxsUmVjdCh0eCwgdHkgLSA3LCB0dyArIDgsIDE0KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgICBzaGlwLmN1cnJlbnRXYXZlSGVpZ2h0ID49IDI1XG4gICAgICAgICAgPyAnI2ZmNmI4YidcbiAgICAgICAgICA6IHNoaXAuY3VycmVudFdhdmVIZWlnaHQgPj0gMTlcbiAgICAgICAgICAgID8gJyNmY2QzNGQnXG4gICAgICAgICAgICA6ICcjZTBmMmZlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCh0YWcsIHN4LCB0eSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHBhcnRpY2xlczogUGFydGljbGVbXSxcbiAgKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBjbGFtcChwLmxpZmUgLyBwLm1heExpZmUsIDAsIDEpO1xuICAgICAgY29uc3QgcHggPSBwLnggKiB3O1xuICAgICAgY29uc3QgcHkgPSBwLnkgKiBoO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgaWYgKHAudHlwZSA9PT0gJ3JpbmcnKSB7XG4gICAgICAgIGNvbnN0IHJhZGl1cyA9IHAuc2l6ZSAqICgxLjggLSBhbHBoYSAqIDEuMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjUgKiBhbHBoYTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgTWF0aC5tYXgoMiwgcmFkaXVzKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgICAgY3R4LmZpbGxSZWN0KHB4IC0gcC5zaXplIC8gMiwgcHkgLSBwLnNpemUgLyAyLCBwLnNpemUsIHAuc2l6ZSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0b3JtU3VyZ2VPdmVybGF5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3VyZ2U6IFN0b3JtU3VyZ2VSdW50aW1lLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgayA9IHN1cmdlLmludGVuc2l0eTtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gRGlhZ29uYWwgd2luZCBzcXVhbGwgc3RyZWFrc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1MSwgMTkxLCAzNiwgJHswLjIyICoga30pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGNvbnN0IGR4ID0gTWF0aC5jb3Moc3VyZ2Uud2luZEFuZ2xlKSAqIDQ0O1xuICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4oc3VyZ2Uud2luZEFuZ2xlKSAqIDQ0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjY7IGkrKykge1xuICAgICAgY29uc3Qgc2VlZCA9IGkgKiA5Ny4zO1xuICAgICAgY29uc3QgcHggPSAoKChzZWVkICogMTMuNyArIHRpbWUgKiBkeCAqIDQuNSkgJSB3KSArIHcpICUgdztcbiAgICAgIGNvbnN0IHB5ID0gKCgoc2VlZCAqIDI5LjEgKyB0aW1lICogZHkgKiA0LjUpICUgaCkgKyBoKSAlIGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgZHgsIHB5ICsgZHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFB1bHNpbmcgYW1iZXIgcGVyaW1ldGVyIGFsZXJ0IGdsb3dcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiA4KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDUsIDE1OCwgMTEsICR7KDAuMzUgKyBwdWxzZSAqIDAuMzUpICoga30pYDtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguc3Ryb2tlUmVjdCgyLCAyLCB3IC0gNCwgaCAtIDQpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8qKiBSZW5kZXIgdGhlIGxpdmUgZHVhbC10cmFjZSBvc2NpbGxvc2NvcGUgbW9uaXRvciAoQnVveSBUZWxlbWV0cnkgdnMuIFBsYXllciBGb3JlY2FzdCkgKi9cbiAgcHVibGljIHJlbmRlck9zY2lsbG9zY29wZShcbiAgICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHBoeXNpY3M6IFdhdmVQaHlzaWNzRW5naW5lLFxuICAgIHpvbmU6IFpvbmVDb25maWcsXG4gICAgcGxheWVyVHVuaW5nOiBUdW5pbmdTdGF0ZSxcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBjYW52YXMuY2xpZW50V2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5jbGllbnRIZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEYXJrIHBob3NwaG9yIHNjcmVlbiBiYWNrZHJvcFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzAzMGIxNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gT3NjaWxsb3Njb3BlIGdyYXRpY3VsZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgeCA9IChpIC8gOCkgKiB3O1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IGogPSAxOyBqIDwgNDsgaisrKSB7XG4gICAgICBjb25zdCB5ID0gKGogLyA0KSAqIGg7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudGVyIGF4aXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuMjIpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBoICogMC41KTtcbiAgICBjdHgubGluZVRvKHcsIGggKiAwLjUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHNhbXBsZXMgPSA3MjtcbiAgICBjb25zdCBtaWRZID0gaCAqIDAuNTtcbiAgICBjb25zdCBhbXBZID0gaCAqIDAuMzY7XG5cbiAgICAvLyAxLiBMaXZlIEJ1b3kgVGVsZW1ldHJ5IFRyYWNlIChhbWJlciBkYXNoZWQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuODUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IHZhbCA9IHBoeXNpY3Muc2FtcGxlT3NjaWxsb3Njb3BlVHJhY2Uoem9uZSwgcGh5c2ljcy5lZmZlY3RpdmVUYXJnZXQsIHRpbWUsIHUpO1xuICAgICAgY29uc3QgcHggPSB1ICogdztcbiAgICAgIGNvbnN0IHB5ID0gbWlkWSAtIHZhbCAqIGFtcFk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMi4gUGxheWVyIE9zY2lsbG9zY29wZSBNb2RlbCBUcmFjZSAobHVtaW5vdXMgY3lhbiAvIGVtZXJhbGQgd2hlbiBzeW5jZWQpXG4gICAgY29uc3QgbG9ja2VkID0gcGh5c2ljcy5mb3JlY2FzdFN5bmMgPj0gODU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBsb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzIyZDNlZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMDtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBsb2NrZWQgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuNjUpJyA6ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC42NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gaSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCB2YWwgPSBwaHlzaWNzLnNhbXBsZU9zY2lsbG9zY29wZVRyYWNlKHpvbmUsIHBsYXllclR1bmluZywgdGltZSwgdSk7XG4gICAgICBjb25zdCBweCA9IHUgKiB3O1xuICAgICAgY29uc3QgcHkgPSBtaWRZIC0gdmFsICogYW1wWTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUaW55IGxlZ2VuZCBsYWJlbHNcbiAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmZpbGxUZXh0KCctLS0gQlVPWScsIDYsIDQpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsb2NrZWQgPyAnIzM0ZDM5OScgOiAnIzIyZDNlZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxvY2tlZCA/ICdMT0NLRUQnIDogJ01PREVMJywgdyAtIDYsIDQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBab25lQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBPQ0VBTl9aT05FUzogWm9uZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ1pPTkUgMDEnLFxuICAgIG5hbWU6ICdBZ3VsaGFzIEZyaW5nZScsXG4gICAgc3VidGl0bGU6ICdPcHBvc2luZyBjdXJyZW50IHNoZWFycyBkdWFsIHN3ZWxscyBpbnRvIGxvY2FsaXplZCAzMG0gcGVha3MnLFxuICAgIGxhdExhYmVsOiAnMzRcdTAwQjA0OFx1MjAzMlMnLFxuICAgIGxvbkxhYmVsOiAnMjRcdTAwQjAxMlx1MjAzMkUnLFxuICAgIHN3ZWxsczogW1xuICAgICAgeyBhbXBsaXR1ZGU6IDUuNCwgZnJlcXVlbmN5OiAyLjgsIGFuZ2xlOiAwLjI4LCBzcGVlZDogMS40NSwgcGhhc2U6IDAuNCB9LFxuICAgICAgeyBhbXBsaXR1ZGU6IDQuOCwgZnJlcXVlbmN5OiAzLjEsIGFuZ2xlOiAtMC40Niwgc3BlZWQ6IDEuMjgsIHBoYXNlOiAxLjkgfSxcbiAgICBdLFxuICAgIGN1cnJlbnQ6IHtcbiAgICAgIHlDZW50ZXI6IDAuNTAsXG4gICAgICBiYW5kV2lkdGg6IDAuMTksXG4gICAgICBzcGVlZDogMy4yLFxuICAgICAgYW5nbGU6IE1hdGguUEksXG4gICAgfSxcbiAgICB0YXJnZXRUdW5pbmc6IHtcbiAgICAgIGZyZXF1ZW5jeTogMC4xMyxcbiAgICAgIGN1cnJlbnRTcGVlZDogMy4yLFxuICAgICAgcGhhc2VEZWc6IDExMCxcbiAgICB9LFxuICAgIGluaXRpYWxUdW5pbmc6IHtcbiAgICAgIGZyZXF1ZW5jeTogMC4xMCxcbiAgICAgIGN1cnJlbnRTcGVlZDogMi4xLFxuICAgICAgcGhhc2VEZWc6IDY1LFxuICAgIH0sXG4gICAgZm9jdXNHYWluOiAxLjIyLFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IHg6IDAuMzQsIHk6IDAuMjYsIGxhYmVsOiAnQi0wMScgfSxcbiAgICAgIHsgeDogMC42NiwgeTogMC43MiwgbGFiZWw6ICdCLTAyJyB9LFxuICAgIF0sXG4gICAgc2hpcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzaGlwLTEnLFxuICAgICAgICBuYW1lOiAnTVYgSE9SSVpPTicsXG4gICAgICAgIGRlcGFydERlbGF5OiAwLjAsXG4gICAgICAgIHN0YXJ0WTogMC41MCxcbiAgICAgICAgZGVzdFk6IDAuNDgsXG4gICAgICAgIHNwZWVkOiAwLjA0MixcbiAgICAgICAgY2FyZ29WYWx1ZTogMjUwMCxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdXJnZXM6IFtdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ1pPTkUgMDInLFxuICAgIG5hbWU6ICdEcmF1cG5lciBCYW5rJyxcbiAgICBzdWJ0aXRsZTogJ05vcnRoIFNlYSBjcm9zc2luZyBzd2VsbHMgd2l0aCBtaWQtdm95YWdlIFN0b3JtIFN1cmdlIHNoaWZ0JyxcbiAgICBsYXRMYWJlbDogJzU4XHUwMEIwMTFcdTIwMzJOJyxcbiAgICBsb25MYWJlbDogJzAyXHUwMEIwMjhcdTIwMzJFJyxcbiAgICBzd2VsbHM6IFtcbiAgICAgIHsgYW1wbGl0dWRlOiA1LjYsIGZyZXF1ZW5jeTogMy4yLCBhbmdsZTogMC40Miwgc3BlZWQ6IDEuNTUsIHBoYXNlOiAwLjkgfSxcbiAgICAgIHsgYW1wbGl0dWRlOiA1LjIsIGZyZXF1ZW5jeTogMy41LCBhbmdsZTogLTAuNTIsIHNwZWVkOiAxLjM4LCBwaGFzZTogMi41IH0sXG4gICAgXSxcbiAgICBjdXJyZW50OiB7XG4gICAgICB5Q2VudGVyOiAwLjQ2LFxuICAgICAgYmFuZFdpZHRoOiAwLjIxLFxuICAgICAgc3BlZWQ6IDMuOCxcbiAgICAgIGFuZ2xlOiBNYXRoLlBJICsgMC4wOCxcbiAgICB9LFxuICAgIHRhcmdldFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjE2LFxuICAgICAgY3VycmVudFNwZWVkOiAzLjgsXG4gICAgICBwaGFzZURlZzogMTg1LFxuICAgIH0sXG4gICAgaW5pdGlhbFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjEyLFxuICAgICAgY3VycmVudFNwZWVkOiAyLjUsXG4gICAgICBwaGFzZURlZzogMTMwLFxuICAgIH0sXG4gICAgZm9jdXNHYWluOiAxLjI4LFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IHg6IDAuMjgsIHk6IDAuMzAsIGxhYmVsOiAnQi0wNCcgfSxcbiAgICAgIHsgeDogMC41NiwgeTogMC41MiwgbGFiZWw6ICdCLTA1JyB9LFxuICAgICAgeyB4OiAwLjc4LCB5OiAwLjc0LCBsYWJlbDogJ0ItMDYnIH0sXG4gICAgXSxcbiAgICBzaGlwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMScsXG4gICAgICAgIG5hbWU6ICdNViBCT1JFQUxJUycsXG4gICAgICAgIGRlcGFydERlbGF5OiAwLjAsXG4gICAgICAgIHN0YXJ0WTogMC4zNCxcbiAgICAgICAgZGVzdFk6IDAuMzgsXG4gICAgICAgIHNwZWVkOiAwLjA0MCxcbiAgICAgICAgY2FyZ29WYWx1ZTogMjgwMCxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2hpcC0yJyxcbiAgICAgICAgbmFtZTogJ01WIFBFTEFHSUMnLFxuICAgICAgICBkZXBhcnREZWxheTogNS4wLFxuICAgICAgICBzdGFydFk6IDAuNjgsXG4gICAgICAgIGRlc3RZOiAwLjY0LFxuICAgICAgICBzcGVlZDogMC4wNDEsXG4gICAgICAgIGNhcmdvVmFsdWU6IDI4MDAsXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3VyZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIHRyaWdnZXJUaW1lOiAxMC41LFxuICAgICAgICBkdXJhdGlvbjogMTIuMCxcbiAgICAgICAgZnJlcVNoaWZ0OiAwLjA0LFxuICAgICAgICBjdXJyZW50U2hpZnQ6IDEuMSxcbiAgICAgICAgcGhhc2VTaGlmdDogNjUsXG4gICAgICAgIGFtcEJvb3N0OiAwLjE0LFxuICAgICAgICB3aW5kQW5nbGU6IDIuNjUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnWk9ORSAwMycsXG4gICAgbmFtZTogJ0NhcGUgSG9ybiBTaGVhcicsXG4gICAgc3VidGl0bGU6ICdUcmlwbGUgc3dlbGwgaW50ZXJzZWN0aW9uIGFjcm9zcyBhIG5hcnJvdyBvcHBvc2luZyBjdXJyZW50IGpldCcsXG4gICAgbGF0TGFiZWw6ICc1NVx1MDBCMDU4XHUyMDMyUycsXG4gICAgbG9uTGFiZWw6ICc2N1x1MDBCMDE2XHUyMDMyVycsXG4gICAgc3dlbGxzOiBbXG4gICAgICB7IGFtcGxpdHVkZTogNS4wLCBmcmVxdWVuY3k6IDMuNCwgYW5nbGU6IDAuMzUsIHNwZWVkOiAxLjY1LCBwaGFzZTogMC4yIH0sXG4gICAgICB7IGFtcGxpdHVkZTogNC44LCBmcmVxdWVuY3k6IDMuOCwgYW5nbGU6IC0wLjQ4LCBzcGVlZDogMS40OCwgcGhhc2U6IDEuNyB9LFxuICAgICAgeyBhbXBsaXR1ZGU6IDMuNCwgZnJlcXVlbmN5OiAyLjUsIGFuZ2xlOiAwLjkyLCBzcGVlZDogMS4xNSwgcGhhc2U6IDMuNCB9LFxuICAgIF0sXG4gICAgY3VycmVudDoge1xuICAgICAgeUNlbnRlcjogMC41MixcbiAgICAgIGJhbmRXaWR0aDogMC4yMyxcbiAgICAgIHNwZWVkOiA0LjQsXG4gICAgICBhbmdsZTogTWF0aC5QSSAtIDAuMSxcbiAgICB9LFxuICAgIHRhcmdldFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjE4LFxuICAgICAgY3VycmVudFNwZWVkOiA0LjQsXG4gICAgICBwaGFzZURlZzogMjQ1LFxuICAgIH0sXG4gICAgaW5pdGlhbFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjEzLFxuICAgICAgY3VycmVudFNwZWVkOiAzLjAsXG4gICAgICBwaGFzZURlZzogMTc1LFxuICAgIH0sXG4gICAgZm9jdXNHYWluOiAxLjMwLFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IHg6IDAuMzAsIHk6IDAuMjQsIGxhYmVsOiAnQy0wMScgfSxcbiAgICAgIHsgeDogMC41MiwgeTogMC41NSwgbGFiZWw6ICdDLTAyJyB9LFxuICAgICAgeyB4OiAwLjc0LCB5OiAwLjI4LCBsYWJlbDogJ0MtMDMnIH0sXG4gICAgXSxcbiAgICBzaGlwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMScsXG4gICAgICAgIG5hbWU6ICdNViBNQUdFTExBTicsXG4gICAgICAgIGRlcGFydERlbGF5OiAwLjAsXG4gICAgICAgIHN0YXJ0WTogMC4yNixcbiAgICAgICAgZGVzdFk6IDAuNzAsXG4gICAgICAgIHNwZWVkOiAwLjAzOSxcbiAgICAgICAgY2FyZ29WYWx1ZTogMzQwMCxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2hpcC0yJyxcbiAgICAgICAgbmFtZTogJ01WIEFMQkFUUk9TUycsXG4gICAgICAgIGRlcGFydERlbGF5OiAzLjUsXG4gICAgICAgIHN0YXJ0WTogMC43NCxcbiAgICAgICAgZGVzdFk6IDAuMzAsXG4gICAgICAgIHNwZWVkOiAwLjAzOSxcbiAgICAgICAgY2FyZ29WYWx1ZTogMzQwMCxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdXJnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgdHJpZ2dlclRpbWU6IDkuMCxcbiAgICAgICAgZHVyYXRpb246IDEzLjAsXG4gICAgICAgIGZyZXFTaGlmdDogLTAuMDQsXG4gICAgICAgIGN1cnJlbnRTaGlmdDogMS4yLFxuICAgICAgICBwaGFzZVNoaWZ0OiAtNzUsXG4gICAgICAgIGFtcEJvb3N0OiAwLjE2LFxuICAgICAgICB3aW5kQW5nbGU6IDMuNDUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBjb2RlOiAnWk9ORSAwNCcsXG4gICAgbmFtZTogJ05vcnRoIEF0bGFudGljIFRyZW5jaCcsXG4gICAgc3VidGl0bGU6ICdUaHJlZS12ZXNzZWwgY29udm95IG5hdmlnYXRpbmcgdHdpbiBjb252ZXJnZW5jZSBjb3JyaWRvcnMnLFxuICAgIGxhdExhYmVsOiAnNDdcdTAwQjAxOVx1MjAzMk4nLFxuICAgIGxvbkxhYmVsOiAnMzFcdTAwQjA0NVx1MjAzMlcnLFxuICAgIHN3ZWxsczogW1xuICAgICAgeyBhbXBsaXR1ZGU6IDUuMiwgZnJlcXVlbmN5OiAzLjcsIGFuZ2xlOiAwLjQ0LCBzcGVlZDogMS43MiwgcGhhc2U6IDEuMSB9LFxuICAgICAgeyBhbXBsaXR1ZGU6IDQuOSwgZnJlcXVlbmN5OiA0LjEsIGFuZ2xlOiAtMC41Niwgc3BlZWQ6IDEuNTQsIHBoYXNlOiAyLjggfSxcbiAgICAgIHsgYW1wbGl0dWRlOiAzLjcsIGZyZXF1ZW5jeTogMi45LCBhbmdsZTogLTEuMDUsIHNwZWVkOiAxLjI2LCBwaGFzZTogMC42IH0sXG4gICAgXSxcbiAgICBjdXJyZW50OiB7XG4gICAgICB5Q2VudGVyOiAwLjQ4LFxuICAgICAgYmFuZFdpZHRoOiAwLjI1LFxuICAgICAgc3BlZWQ6IDQuNyxcbiAgICAgIGFuZ2xlOiBNYXRoLlBJICsgMC4xMixcbiAgICB9LFxuICAgIHRhcmdldFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjIwLFxuICAgICAgY3VycmVudFNwZWVkOiA0LjcsXG4gICAgICBwaGFzZURlZzogMzEwLFxuICAgIH0sXG4gICAgaW5pdGlhbFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjE0LFxuICAgICAgY3VycmVudFNwZWVkOiAzLjEsXG4gICAgICBwaGFzZURlZzogMjIwLFxuICAgIH0sXG4gICAgZm9jdXNHYWluOiAxLjMyLFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IHg6IDAuMjYsIHk6IDAuNzAsIGxhYmVsOiAnTi0xMScgfSxcbiAgICAgIHsgeDogMC41MCwgeTogMC4zMCwgbGFiZWw6ICdOLTEyJyB9LFxuICAgICAgeyB4OiAwLjc1LCB5OiAwLjYyLCBsYWJlbDogJ04tMTMnIH0sXG4gICAgXSxcbiAgICBzaGlwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMScsXG4gICAgICAgIG5hbWU6ICdNViBWQU5HVUFSRCcsXG4gICAgICAgIGRlcGFydERlbGF5OiAwLjAsXG4gICAgICAgIHN0YXJ0WTogMC4yNCxcbiAgICAgICAgZGVzdFk6IDAuMjYsXG4gICAgICAgIHNwZWVkOiAwLjAzOCxcbiAgICAgICAgY2FyZ29WYWx1ZTogMzgwMCxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2hpcC0yJyxcbiAgICAgICAgbmFtZTogJ01WIE1FUklESUFOJyxcbiAgICAgICAgZGVwYXJ0RGVsYXk6IDQuNSxcbiAgICAgICAgc3RhcnRZOiAwLjUyLFxuICAgICAgICBkZXN0WTogMC41MCxcbiAgICAgICAgc3BlZWQ6IDAuMDQwLFxuICAgICAgICBjYXJnb1ZhbHVlOiAzODAwLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzaGlwLTMnLFxuICAgICAgICBuYW1lOiAnTVYgU09MU1RJQ0UnLFxuICAgICAgICBkZXBhcnREZWxheTogOS4wLFxuICAgICAgICBzdGFydFk6IDAuNzgsXG4gICAgICAgIGRlc3RZOiAwLjc0LFxuICAgICAgICBzcGVlZDogMC4wMzksXG4gICAgICAgIGNhcmdvVmFsdWU6IDM4MDAsXG4gICAgICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3VyZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIHRyaWdnZXJUaW1lOiA4LjUsXG4gICAgICAgIGR1cmF0aW9uOiAxMS4wLFxuICAgICAgICBmcmVxU2hpZnQ6IDAuMDMsXG4gICAgICAgIGN1cnJlbnRTaGlmdDogMS4wLFxuICAgICAgICBwaGFzZVNoaWZ0OiA4MCxcbiAgICAgICAgYW1wQm9vc3Q6IDAuMTgsXG4gICAgICAgIHdpbmRBbmdsZTogMi4zNSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdaT05FIDA1JyxcbiAgICBuYW1lOiAnU291dGhlcm4gT2NlYW4gQWJ5c3MnLFxuICAgIHN1YnRpdGxlOiAnUXVhZC1iYW5kIGNvbnN0cnVjdGl2ZSBpbnRlcmZlcmVuY2UgJiBkb3VibGUgc3F1YWxsIGZyb250JyxcbiAgICBsYXRMYWJlbDogJzYxXHUwMEIwMDRcdTIwMzJTJyxcbiAgICBsb25MYWJlbDogJzEwNFx1MDBCMDUwXHUyMDMyRScsXG4gICAgc3dlbGxzOiBbXG4gICAgICB7IGFtcGxpdHVkZTogNC45LCBmcmVxdWVuY3k6IDMuOSwgYW5nbGU6IDAuMzYsIHNwZWVkOiAxLjgyLCBwaGFzZTogMC41IH0sXG4gICAgICB7IGFtcGxpdHVkZTogNC44LCBmcmVxdWVuY3k6IDQuMywgYW5nbGU6IC0wLjUwLCBzcGVlZDogMS42MiwgcGhhc2U6IDIuMSB9LFxuICAgICAgeyBhbXBsaXR1ZGU6IDMuNSwgZnJlcXVlbmN5OiAzLjAsIGFuZ2xlOiAwLjk4LCBzcGVlZDogMS4zMiwgcGhhc2U6IDQuMCB9LFxuICAgICAgeyBhbXBsaXR1ZGU6IDMuMSwgZnJlcXVlbmN5OiAyLjYsIGFuZ2xlOiAtMS4xMiwgc3BlZWQ6IDEuMTgsIHBoYXNlOiAxLjMgfSxcbiAgICBdLFxuICAgIGN1cnJlbnQ6IHtcbiAgICAgIHlDZW50ZXI6IDAuNTAsXG4gICAgICBiYW5kV2lkdGg6IDAuMjgsXG4gICAgICBzcGVlZDogNS4xLFxuICAgICAgYW5nbGU6IE1hdGguUEksXG4gICAgfSxcbiAgICB0YXJnZXRUdW5pbmc6IHtcbiAgICAgIGZyZXF1ZW5jeTogMC4yMSxcbiAgICAgIGN1cnJlbnRTcGVlZDogNS4xLFxuICAgICAgcGhhc2VEZWc6IDc1LFxuICAgIH0sXG4gICAgaW5pdGlhbFR1bmluZzoge1xuICAgICAgZnJlcXVlbmN5OiAwLjE0LFxuICAgICAgY3VycmVudFNwZWVkOiAzLjQsXG4gICAgICBwaGFzZURlZzogMTcwLFxuICAgIH0sXG4gICAgZm9jdXNHYWluOiAxLjM1LFxuICAgIGJ1b3lzOiBbXG4gICAgICB7IHg6IDAuMjUsIHk6IDAuMjgsIGxhYmVsOiAnUy0wMScgfSxcbiAgICAgIHsgeDogMC41MCwgeTogMC41MCwgbGFiZWw6ICdTLTAyJyB9LFxuICAgICAgeyB4OiAwLjc2LCB5OiAwLjcyLCBsYWJlbDogJ1MtMDMnIH0sXG4gICAgXSxcbiAgICBzaGlwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMScsXG4gICAgICAgIG5hbWU6ICdNViBMRVZJQVRIQU4nLFxuICAgICAgICBkZXBhcnREZWxheTogMC4wLFxuICAgICAgICBzdGFydFk6IDAuMjIsXG4gICAgICAgIGRlc3RZOiAwLjcyLFxuICAgICAgICBzcGVlZDogMC4wMzcsXG4gICAgICAgIGNhcmdvVmFsdWU6IDQ4MDAsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMicsXG4gICAgICAgIG5hbWU6ICdNViBFTkRVUkFOQ0UnLFxuICAgICAgICBkZXBhcnREZWxheTogNC4wLFxuICAgICAgICBzdGFydFk6IDAuNTAsXG4gICAgICAgIGRlc3RZOiAwLjI0LFxuICAgICAgICBzcGVlZDogMC4wMzksXG4gICAgICAgIGNhcmdvVmFsdWU6IDQ4MDAsXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NoaXAtMycsXG4gICAgICAgIG5hbWU6ICdNViBLRVNUUkVMJyxcbiAgICAgICAgZGVwYXJ0RGVsYXk6IDguNSxcbiAgICAgICAgc3RhcnRZOiAwLjc4LFxuICAgICAgICBkZXN0WTogMC41NCxcbiAgICAgICAgc3BlZWQ6IDAuMDM4LFxuICAgICAgICBjYXJnb1ZhbHVlOiA0ODAwLFxuICAgICAgICBjb2xvcjogJyNhNzhiZmEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHN1cmdlczogW1xuICAgICAge1xuICAgICAgICB0cmlnZ2VyVGltZTogNy41LFxuICAgICAgICBkdXJhdGlvbjogOC41LFxuICAgICAgICBmcmVxU2hpZnQ6IC0wLjA1LFxuICAgICAgICBjdXJyZW50U2hpZnQ6IDAuOCxcbiAgICAgICAgcGhhc2VTaGlmdDogOTUsXG4gICAgICAgIGFtcEJvb3N0OiAwLjE4LFxuICAgICAgICB3aW5kQW5nbGU6IDIuODUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0cmlnZ2VyVGltZTogMTguMCxcbiAgICAgICAgZHVyYXRpb246IDkuMCxcbiAgICAgICAgZnJlcVNoaWZ0OiAwLjAzLFxuICAgICAgICBjdXJyZW50U2hpZnQ6IDAuOSxcbiAgICAgICAgcGhhc2VTaGlmdDogLTg1LFxuICAgICAgICBhbXBCb29zdDogMC4yMCxcbiAgICAgICAgd2luZEFuZ2xlOiAzLjYsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBGb3JlY2FzdGVyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFdhdmVQaHlzaWNzRW5naW5lLCBjbGFtcCwgd3JhcERlZyB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgeyBPc2NpbGxvc2NvcGVSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBDYXJnb1NoaXAsXG4gIEdhbWVQdWJsaWNTdGF0ZSxcbiAgUGFydGljbGUsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3Rvcm1TdXJnZVJ1bnRpbWUsXG4gIFR1bmluZ1N0YXRlLFxuICBab25lQ29uZmlnLFxuICBab25lUmV3YXJkU3VtbWFyeSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPQ0VBTl9aT05FUyB9IGZyb20gJy4vem9uZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoZXN0VW5sb2NrZWRab25lOiAwLFxuICB0b3RhbEZ1bmRpbmc6IDAsXG4gIGJlc3RGdW5kaW5nOiAwLFxuICB6b25lc0NsZWFyZWQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3JvZ3VlX3N3ZWxsX3NhdmVfdjEnO1xuXG5jbGFzcyBSb2d1ZVN3ZWxsR2FtZSB7XG4gIHByaXZhdGUgdGFua0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdGFua0N0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNjb3BlQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29wZUN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuXG4gIHByaXZhdGUgcGh5c2ljcyA9IG5ldyBXYXZlUGh5c2ljc0VuZ2luZSgpO1xuICBwcml2YXRlIHJlbmRlcmVyID0gbmV3IE9zY2lsbG9zY29wZVJlbmRlcmVyKCk7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgRm9yZWNhc3RlckF1ZGlvKGZhbHNlKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwZWVkTXVsdGlwbGllciA9IDEuMDtcblxuICBwcml2YXRlIHpvbmVJbmRleCA9IDA7XG4gIHByaXZhdGUgem9uZTogWm9uZUNvbmZpZyA9IE9DRUFOX1pPTkVTWzBdO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHpvbmVUaW1lID0gMDtcblxuICBwcml2YXRlIHR1bmluZzogVHVuaW5nU3RhdGUgPSB7IC4uLk9DRUFOX1pPTkVTWzBdLmluaXRpYWxUdW5pbmcgfTtcbiAgcHJpdmF0ZSBzaGlwczogQ2FyZ29TaGlwW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBzdXJnZTogU3Rvcm1TdXJnZVJ1bnRpbWUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBpbnRlbnNpdHk6IDAsXG4gICAgd2FybmluZ0Jhbm5lclRpbWVyOiAwLFxuICAgIHdpbmRBbmdsZTogMi44LFxuICAgIHRyaWdnZXJlZEluZGljZXM6IFtdLFxuICAgIGZyZXFPZmZzZXQ6IDAsXG4gICAgY3VycmVudE9mZnNldDogMCxcbiAgICBwaGFzZU9mZnNldDogMCxcbiAgICBhbXBCb29zdDogMCxcbiAgfTtcblxuICBwcml2YXRlIGRyYWdnaW5nV2F5cG9pbnQ6IHsgc2hpcElkOiBzdHJpbmc7IHdwSW5kZXg6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJXYXlwb2ludDogeyBzaGlwSWQ6IHN0cmluZzsgd3BJbmRleDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlTWFnbml0dWRlID0gMDtcbiAgcHJpdmF0ZSBmcmFjdHVyZUZsYXNoID0gMDtcbiAgcHJpdmF0ZSBmcmFjdHVyZWRSZWFzb24gPSAnJztcblxuICBwcml2YXRlIHN5bmNTYW1wbGVzID0gMDtcbiAgcHJpdmF0ZSBzeW5jQWNjdW11bGF0b3IgPSAwO1xuICBwcml2YXRlIHdhc0xvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGZ1bmRpbmcgPSAwO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgbGFzdFJld2FyZDogWm9uZVJld2FyZFN1bW1hcnkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG4gIHByaXZhdGUgdWlVcGRhdGVBY2N1bSA9IDA7XG4gIHByaXZhdGUga2V5c0Rvd24gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbFpvbmVCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29udm95Q291bnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZ1bmRpbmchOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJvZ3VlUHJvYiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUm9ndWVCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1heFdhdmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN5bmNCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3VyZ2VCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbnRyb2xIaW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWxsU3RyZXNzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdHJlc3NCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFpvbmVTdWIhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsRnJlcUlucHV0ITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbEN1cnJJbnB1dCE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQaGFzZUlucHV0ITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZyZXFWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEN1cnJWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBoYXNlVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGcmVxUm93ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDdXJyUm93ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQaGFzZVJvdyE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxCdG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5TcGVlZCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUmVzZXRSb3V0ZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsU2hpcFRhYnMhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxab25lQ2xlYXJPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGcmFjdHVyZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFZpY3RvcnlPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5OZXh0Wm9uZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUmV0cnkhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blBsYXlBZ2FpbiE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxDbGVhclRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDbGVhckNhcmdvITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDbGVhclN0cmVzcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2xlYXJTeW5jITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDbGVhclRvdGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGcmFjdHVyZURlc2MhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFZpY3RvcnlGdW5kaW5nITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxWaWN0b3J5QmVzdCE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IHRhbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F2ZS10YW5rJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IHNjb3BlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29zY2lsbG9zY29wZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCF0YW5rIHx8ICFzY29wZSkgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nIGNhbnZhcyBlbGVtZW50cycpO1xuXG4gICAgY29uc3QgdEN0eCA9IHRhbmsuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBjb25zdCBzQ3R4ID0gc2NvcGUuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIXRDdHggfHwgIXNDdHgpIHRocm93IG5ldyBFcnJvcignVW5hYmxlIHRvIGFjcXVpcmUgMkQgY29udGV4dHMnKTtcblxuICAgIHRoaXMudGFua0NhbnZhcyA9IHRhbms7XG4gICAgdGhpcy50YW5rQ3R4ID0gdEN0eDtcbiAgICB0aGlzLnNjb3BlQ2FudmFzID0gc2NvcGU7XG4gICAgdGhpcy5zY29wZUN0eCA9IHNDdHg7XG5cbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IFByb21pc2UuYWxsU2V0dGxlZChbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHksXG4gICAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKSxcbiAgICAgIHRoaXMuaHlkcmF0ZVNhdmUoKSxcbiAgICBdKTtcblxuICAgIHRoaXMubG9hZFpvbmUoMCwgZmFsc2UpO1xuICAgIHRoaXMucmVzaXplQ2FudmFzZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUhpbnRDb3B5KCk7XG4gICAgdGhpcy5zeW5jT3ZlcmxheVZpc2liaWxpdHkoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZERvbSgpO1xuXG4gICAgLy8gQXV0by1zYXZlIG9uIHRhYiBjbG9zZSAvIHBlcmlvZGljIGNoZWNrcG9pbnRcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXToge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICAgICAgdG90YWxGdW5kaW5nOiB0aGlzLmZ1bmRpbmcsXG4gICAgICAgICAgYmVzdEZ1bmRpbmc6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdEZ1bmRpbmcsIHRoaXMuZnVuZGluZyksXG4gICAgICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcblxuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgICAgaGlnaGVzdFVubG9ja2VkWm9uZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoZXN0VW5sb2NrZWRab25lKVxuICAgICAgICAgICAgPyBjbGFtcChNYXRoLmZsb29yKGxvYWRlZC5oaWdoZXN0VW5sb2NrZWRab25lISksIDAsIE9DRUFOX1pPTkVTLmxlbmd0aCAtIDEpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgdG90YWxGdW5kaW5nOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnRvdGFsRnVuZGluZykgPyBsb2FkZWQudG90YWxGdW5kaW5nISA6IDAsXG4gICAgICAgICAgYmVzdEZ1bmRpbmc6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdEZ1bmRpbmcpID8gbG9hZGVkLmJlc3RGdW5kaW5nISA6IDAsXG4gICAgICAgICAgem9uZXNDbGVhcmVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnpvbmVzQ2xlYXJlZCkgPyBsb2FkZWQuem9uZXNDbGVhcmVkISA6IDAsXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4obG9hZGVkLm11dGVkKSxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0aGlzLnNhdmVEYXRhLm11dGVkKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0RnVuZGluZyA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdEZ1bmRpbmcsIHRoaXMuZnVuZGluZyk7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbEZ1bmRpbmcgPSB0aGlzLmZ1bmRpbmc7XG4gICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbSgpOiB2b2lkIHtcbiAgICBjb25zdCBxID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4ge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCkgYXMgVCB8IG51bGw7XG4gICAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgICByZXR1cm4gZWw7XG4gICAgfTtcblxuICAgIHRoaXMuZWxab25lQmFkZ2UgPSBxKCdodWQtem9uZS1iYWRnZScpO1xuICAgIHRoaXMuZWxDb252b3lDb3VudCA9IHEoJ2h1ZC1jb252b3ktY291bnQnKTtcbiAgICB0aGlzLmVsRnVuZGluZyA9IHEoJ2h1ZC1mdW5kaW5nJyk7XG4gICAgdGhpcy5lbFJvZ3VlUHJvYiA9IHEoJ2h1ZC1yb2d1ZS1wcm9iJyk7XG4gICAgdGhpcy5lbFJvZ3VlQmFyID0gcSgnaHVkLXJvZ3VlLWJhcicpO1xuICAgIHRoaXMuZWxNYXhXYXZlID0gcSgnaHVkLW1heC13YXZlJyk7XG4gICAgdGhpcy5lbFN5bmNCYWRnZSA9IHEoJ2h1ZC1zeW5jLWJhZGdlJyk7XG4gICAgdGhpcy5lbFN1cmdlQmFubmVyID0gcSgnc3Rvcm0tc3VyZ2UtYmFubmVyJyk7XG4gICAgdGhpcy5lbENvbnRyb2xIaW50ID0gcSgnY29udHJvbC1oaW50Jyk7XG4gICAgdGhpcy5lbEh1bGxTdHJlc3MgPSBxKCdodWQtaHVsbC1zdHJlc3MnKTtcbiAgICB0aGlzLmVsU3RyZXNzQmFyID0gcSgnaHVkLXN0cmVzcy1iYXInKTtcbiAgICB0aGlzLmVsWm9uZVN1YiA9IHEoJ2h1ZC16b25lLXN1YicpO1xuXG4gICAgdGhpcy5lbEZyZXFJbnB1dCA9IHE8SFRNTElucHV0RWxlbWVudD4oJ2RpYWwtZnJlcScpO1xuICAgIHRoaXMuZWxDdXJySW5wdXQgPSBxPEhUTUxJbnB1dEVsZW1lbnQ+KCdkaWFsLWN1cnInKTtcbiAgICB0aGlzLmVsUGhhc2VJbnB1dCA9IHE8SFRNTElucHV0RWxlbWVudD4oJ2RpYWwtcGhhc2UnKTtcbiAgICB0aGlzLmVsRnJlcVZhbCA9IHEoJ3ZhbC1mcmVxJyk7XG4gICAgdGhpcy5lbEN1cnJWYWwgPSBxKCd2YWwtY3VycicpO1xuICAgIHRoaXMuZWxQaGFzZVZhbCA9IHEoJ3ZhbC1waGFzZScpO1xuICAgIHRoaXMuZWxGcmVxUm93ID0gcSgncm93LWZyZXEnKTtcbiAgICB0aGlzLmVsQ3VyclJvdyA9IHEoJ3Jvdy1jdXJyJyk7XG4gICAgdGhpcy5lbFBoYXNlUm93ID0gcSgncm93LXBoYXNlJyk7XG5cbiAgICB0aGlzLmVsQnRuTXV0ZSA9IHE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuICAgIHRoaXMuZWxCdG5TcGVlZCA9IHE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3BlZWQnKTtcbiAgICB0aGlzLmVsQnRuUmVzZXRSb3V0ZSA9IHE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzZXQtcm91dGUnKTtcbiAgICB0aGlzLmVsU2hpcFRhYnMgPSBxKCdzaGlwLXRhYnMnKTtcblxuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBxKCdvdmVybGF5LXRpdGxlJyk7XG4gICAgdGhpcy5lbFpvbmVDbGVhck92ZXJsYXkgPSBxKCdvdmVybGF5LXpvbmUtY2xlYXInKTtcbiAgICB0aGlzLmVsRnJhY3R1cmVPdmVybGF5ID0gcSgnb3ZlcmxheS1mcmFjdHVyZScpO1xuICAgIHRoaXMuZWxWaWN0b3J5T3ZlcmxheSA9IHEoJ292ZXJsYXktdmljdG9yeScpO1xuXG4gICAgdGhpcy5lbEJ0blN0YXJ0ID0gcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICAgIHRoaXMuZWxCdG5OZXh0Wm9uZSA9IHE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dC16b25lJyk7XG4gICAgdGhpcy5lbEJ0blJldHJ5ID0gcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXRyeScpO1xuICAgIHRoaXMuZWxCdG5QbGF5QWdhaW4gPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBsYXktYWdhaW4nKTtcblxuICAgIHRoaXMuZWxDbGVhclRpdGxlID0gcSgnY2xlYXItdGl0bGUnKTtcbiAgICB0aGlzLmVsQ2xlYXJDYXJnbyA9IHEoJ2NsZWFyLWNhcmdvJyk7XG4gICAgdGhpcy5lbENsZWFyU3RyZXNzID0gcSgnY2xlYXItc3RyZXNzJyk7XG4gICAgdGhpcy5lbENsZWFyU3luYyA9IHEoJ2NsZWFyLXN5bmMnKTtcbiAgICB0aGlzLmVsQ2xlYXJUb3RhbCA9IHEoJ2NsZWFyLXRvdGFsJyk7XG4gICAgdGhpcy5lbEZyYWN0dXJlRGVzYyA9IHEoJ2ZyYWN0dXJlLWRlc2MnKTtcbiAgICB0aGlzLmVsVmljdG9yeUZ1bmRpbmcgPSBxKCd2aWN0b3J5LWZ1bmRpbmcnKTtcbiAgICB0aGlzLmVsVmljdG9yeUJlc3QgPSBxKCd2aWN0b3J5LWJlc3QnKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5yZXNpemVDYW52YXNlcygpKTtcblxuICAgIC8vIEZpcnN0IGdlc3R1cmUgdW5sb2NrcyBhdWRpbyBjbGVhbmx5XG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAgIC8vIFByaW1hcnkgQ1RBIGJ1dHRvbnNcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTeW5jTG9jaygpO1xuICAgICAgdGhpcy5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTmV4dFpvbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXYXlwb2ludFBpbmcoKTtcbiAgICAgIGlmICh0aGlzLnpvbmVJbmRleCArIDEgPCBPQ0VBTl9aT05FUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5sb2FkWm9uZSh0aGlzLnpvbmVJbmRleCArIDEsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXYXlwb2ludFBpbmcoKTtcbiAgICAgIHRoaXMubG9hZFpvbmUodGhpcy56b25lSW5kZXgsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN5bmNMb2NrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICB9KTtcblxuICAgIC8vIFRvcCBiYXIgY29udHJvbHNcbiAgICB0aGlzLmVsQnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IHRoaXMuc3BlZWRNdWx0aXBsaWVyID09PSAxLjAgPyAwLjUgOiAxLjA7XG4gICAgICB0aGlzLmVsQnRuU3BlZWQudGV4dENvbnRlbnQgPSB0aGlzLnNwZWVkTXVsdGlwbGllciA9PT0gMS4wID8gJzEuMFx1MDBENycgOiAnMC41XHUwMEQ3JztcbiAgICAgIHRoaXMuZWxCdG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNwZWVkTXVsdGlwbGllciA8IDEuMCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2soMC42KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5SZXNldFJvdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5yZXNldFNlbGVjdGVkU2hpcFdheXBvaW50cygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2F5cG9pbnRQaW5nKCk7XG4gICAgfSk7XG5cbiAgICAvLyBPc2NpbGxvc2NvcGUgdHVuaW5nIHNsaWRlcnNcbiAgICB0aGlzLmVsRnJlcUlucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50dW5pbmcuZnJlcXVlbmN5ID0gcGFyc2VGbG9hdCh0aGlzLmVsRnJlcUlucHV0LnZhbHVlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpYWxDbGljaygodGhpcy50dW5pbmcuZnJlcXVlbmN5IC0gMC4wNikgLyAwLjE4KTtcbiAgICAgIHRoaXMudXBkYXRlU2xpZGVyUmVhZG91dHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxDdXJySW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnR1bmluZy5jdXJyZW50U3BlZWQgPSBwYXJzZUZsb2F0KHRoaXMuZWxDdXJySW5wdXQudmFsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGlhbENsaWNrKHRoaXMudHVuaW5nLmN1cnJlbnRTcGVlZCAvIDYuMCk7XG4gICAgICB0aGlzLnVwZGF0ZVNsaWRlclJlYWRvdXRzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsUGhhc2VJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHVuaW5nLnBoYXNlRGVnID0gcGFyc2VGbG9hdCh0aGlzLmVsUGhhc2VJbnB1dC52YWx1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaWFsQ2xpY2sodGhpcy50dW5pbmcucGhhc2VEZWcgLyAzNjApO1xuICAgICAgdGhpcy51cGRhdGVTbGlkZXJSZWFkb3V0cygpO1xuICAgIH0pO1xuXG4gICAgLy8gV2F2ZSB0YW5rIHBvaW50ZXIgaW50ZXJhY3Rpb25zIChkcmFnIHdheXBvaW50cyBvciB0YXAgdG8gc3RlZXIpXG4gICAgdGhpcy50YW5rQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMub25UYW5rUG9pbnRlckRvd24oZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB0aGlzLm9uVGFua1BvaW50ZXJNb3ZlKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4gdGhpcy5vblRhbmtQb2ludGVyVXAoKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoKSA9PiB0aGlzLm9uVGFua1BvaW50ZXJVcCgpKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKFsnQXJyb3dVcCcsICdBcnJvd0Rvd24nLCAnQXJyb3dMZWZ0JywgJ0Fycm93UmlnaHQnLCAnU3BhY2UnXS5pbmNsdWRlcyhlLmNvZGUpKSB7XG4gICAgICAgIC8vIERvbid0IGhpamFjayByYW5nZSBpbnB1dCBhcnJvdyBhZGp1c3RtZW50cyBpZiBmb2N1c2VkIG9uIHNsaWRlclxuICAgICAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudD8udGFnTmFtZSAhPT0gJ0lOUFVUJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5rZXlzRG93bi5hZGQoZS5jb2RlKTtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN5bmNMb2NrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMubG9hZFpvbmUodGhpcy56b25lSW5kZXgsIHRydWUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd6b25lX2NsZWFyJykge1xuICAgICAgICAgIGlmICh0aGlzLnpvbmVJbmRleCArIDEgPCBPQ0VBTl9aT05FUy5sZW5ndGgpIHtcbiAgICAgICAgICAgIHRoaXMubG9hZFpvbmUodGhpcy56b25lSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICAgICAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSB0aGlzLnNwZWVkTXVsdGlwbGllciA9PT0gMS4wID8gMC41IDogMS4wO1xuICAgICAgICAgIHRoaXMuZWxCdG5TcGVlZC50ZXh0Q29udGVudCA9IHRoaXMuc3BlZWRNdWx0aXBsaWVyID09PSAxLjAgPyAnMS4wXHUwMEQ3JyA6ICcwLjVcdTAwRDcnO1xuICAgICAgICAgIHRoaXMuZWxCdG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNwZWVkTXVsdGlwbGllciA8IDEuMCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgICAgdGhpcy5sb2FkWm9uZSh0aGlzLnpvbmVJbmRleCwgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDEnICYmIHRoaXMuc2hpcHNbMF0pIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdFNoaXAodGhpcy5zaGlwc1swXS5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQyJyAmJiB0aGlzLnNoaXBzWzFdKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RTaGlwKHRoaXMuc2hpcHNbMV0uaWQpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MycgJiYgdGhpcy5zaGlwc1syXSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0U2hpcCh0aGlzLnNoaXBzWzJdLmlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIHRoaXMua2V5c0Rvd24uZGVsZXRlKGUuY29kZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlc2l6ZUNhbnZhc2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgY29uc3QgdFJlY3QgPSB0aGlzLnRhbmtDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHRSZWN0LndpZHRoID4gMCAmJiB0UmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICB0aGlzLnRhbmtDYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRSZWN0LndpZHRoICogZHByKTtcbiAgICAgIHRoaXMudGFua0NhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRSZWN0LmhlaWdodCAqIGRwcik7XG4gICAgICB0aGlzLnRhbmtDdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICB9XG5cbiAgICBjb25zdCBzUmVjdCA9IHRoaXMuc2NvcGVDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHNSZWN0LndpZHRoID4gMCAmJiBzUmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICB0aGlzLnNjb3BlQ2FudmFzLndpZHRoID0gTWF0aC5yb3VuZChzUmVjdC53aWR0aCAqIGRwcik7XG4gICAgICB0aGlzLnNjb3BlQ2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoc1JlY3QuaGVpZ2h0ICogZHByKTtcbiAgICAgIHRoaXMuc2NvcGVDdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhpbnRDb3B5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzQ29hcnNlUG9pbnRlcikge1xuICAgICAgdGhpcy5lbENvbnRyb2xIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgd2F5cG9pbnRzIG9yIHRhcCBzZWEgdG8gc3RlZXIgXHUwMEI3IEFsaWduIDMgZGlhbHMgdG8gbG9jayAzMG0gcm9ndWUgd2F2ZXMnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQ29udHJvbEhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAnRHJhZyB3YXlwb2ludHMgb3IgY2xpY2sgc2VhIHRvIHN0ZWVyIFx1MDBCNyBUdW5lIEZSRVEgLyBDVVJSIC8gUEhBU0UgdG8gZXhwb3NlIDMwbSByb2d1ZSBwZWFrcyBcdTAwQjcgU1BBQ0U6IFNsb3ctTW8nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdDYW1wYWlnbigpOiB2b2lkIHtcbiAgICB0aGlzLmZ1bmRpbmcgPSAwO1xuICAgIHRoaXMubG9hZFpvbmUoMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRab25lKGluZGV4OiBudW1iZXIsIHN0YXJ0UGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuem9uZUluZGV4ID0gY2xhbXAoaW5kZXgsIDAsIE9DRUFOX1pPTkVTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuem9uZSA9IE9DRUFOX1pPTkVTW3RoaXMuem9uZUluZGV4XTtcbiAgICB0aGlzLnpvbmVUaW1lID0gMDtcbiAgICB0aGlzLnR1bmluZyA9IHsgLi4udGhpcy56b25lLmluaXRpYWxUdW5pbmcgfTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dpbmdXYXlwb2ludCA9IG51bGw7XG4gICAgdGhpcy5ob3ZlcldheXBvaW50ID0gbnVsbDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwO1xuICAgIHRoaXMuZnJhY3R1cmVGbGFzaCA9IDA7XG4gICAgdGhpcy5mcmFjdHVyZWRSZWFzb24gPSAnJztcbiAgICB0aGlzLnN5bmNTYW1wbGVzID0gMDtcbiAgICB0aGlzLnN5bmNBY2N1bXVsYXRvciA9IDA7XG4gICAgdGhpcy53YXNMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDEuMDtcbiAgICB0aGlzLmVsQnRuU3BlZWQudGV4dENvbnRlbnQgPSAnMS4wXHUwMEQ3JztcbiAgICB0aGlzLmVsQnRuU3BlZWQuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG5cbiAgICB0aGlzLnN1cmdlID0ge1xuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIGludGVuc2l0eTogMCxcbiAgICAgIHdhcm5pbmdCYW5uZXJUaW1lcjogMCxcbiAgICAgIHdpbmRBbmdsZTogMi44LFxuICAgICAgdHJpZ2dlcmVkSW5kaWNlczogW10sXG4gICAgICBmcmVxT2Zmc2V0OiAwLFxuICAgICAgY3VycmVudE9mZnNldDogMCxcbiAgICAgIHBoYXNlT2Zmc2V0OiAwLFxuICAgICAgYW1wQm9vc3Q6IDAsXG4gICAgfTtcblxuICAgIC8vIEluc3RhbnRpYXRlIGNhcmdvIHNoaXBzIHdpdGggMyBlZGl0YWJsZSB3YXlwb2ludHMgYWNyb3NzIHRoZSBvY2VhbiB0YW5rXG4gICAgdGhpcy5zaGlwcyA9IHRoaXMuem9uZS5zaGlwcy5tYXAoKHRwbCkgPT4ge1xuICAgICAgY29uc3QgeTEgPSBjbGFtcCh0cGwuc3RhcnRZICsgKHRwbC5kZXN0WSAtIHRwbC5zdGFydFkpICogMC4yNSwgMC4xNCwgMC44Nik7XG4gICAgICBjb25zdCB5MiA9IGNsYW1wKHRwbC5zdGFydFkgKyAodHBsLmRlc3RZIC0gdHBsLnN0YXJ0WSkgKiAwLjU1LCAwLjE0LCAwLjg2KTtcbiAgICAgIGNvbnN0IHkzID0gY2xhbXAodHBsLnN0YXJ0WSArICh0cGwuZGVzdFkgLSB0cGwuc3RhcnRZKSAqIDAuODIsIDAuMTQsIDAuODYpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaWQ6IHRwbC5pZCxcbiAgICAgICAgbmFtZTogdHBsLm5hbWUsXG4gICAgICAgIHg6IDAuMDU1LFxuICAgICAgICB5OiB0cGwuc3RhcnRZLFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIGhlYWRpbmc6IDAsXG4gICAgICAgIHNwZWVkOiB0cGwuc3BlZWQsXG4gICAgICAgIGRlcGFydERlbGF5OiB0cGwuZGVwYXJ0RGVsYXksXG4gICAgICAgIGRlcGFydGVkOiB0cGwuZGVwYXJ0RGVsYXkgPD0gMCxcbiAgICAgICAgYXJyaXZlZDogZmFsc2UsXG4gICAgICAgIGZyYWN0dXJlZDogZmFsc2UsXG4gICAgICAgIGh1bGxTdHJlc3M6IDAsXG4gICAgICAgIG1heFdhdmVFbmNvdW50ZXJlZDogMCxcbiAgICAgICAgY3VycmVudFdhdmVIZWlnaHQ6IDgsXG4gICAgICAgIGNhcmdvVmFsdWU6IHRwbC5jYXJnb1ZhbHVlLFxuICAgICAgICBjb2xvcjogdHBsLmNvbG9yLFxuICAgICAgICB3YXlwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDAuMjgsIHk6IHkxLCByZWFjaGVkOiBmYWxzZSB9LFxuICAgICAgICAgIHsgeDogMC41MywgeTogeTIsIHJlYWNoZWQ6IGZhbHNlIH0sXG4gICAgICAgICAgeyB4OiAwLjc3LCB5OiB5MywgcmVhY2hlZDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGVzdFg6IDAuOTQ1LFxuICAgICAgICBkZXN0WTogdHBsLmRlc3RZLFxuICAgICAgICB3YWtlVHJhaWw6IFtdLFxuICAgICAgICB3YXJuaW5nVGltZXI6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZWxlY3RlZFNoaXBJZCA9IHRoaXMuc2hpcHNbMF0/LmlkID8/IG51bGw7XG5cbiAgICAvLyBTeW5jIHNsaWRlcnMgdG8gaW5pdGlhbCB0dW5pbmdcbiAgICB0aGlzLmVsRnJlcUlucHV0LnZhbHVlID0gdGhpcy50dW5pbmcuZnJlcXVlbmN5LnRvRml4ZWQoMyk7XG4gICAgdGhpcy5lbEN1cnJJbnB1dC52YWx1ZSA9IHRoaXMudHVuaW5nLmN1cnJlbnRTcGVlZC50b0ZpeGVkKDEpO1xuICAgIHRoaXMuZWxQaGFzZUlucHV0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy50dW5pbmcucGhhc2VEZWcpKTtcbiAgICB0aGlzLnVwZGF0ZVNsaWRlclJlYWRvdXRzKCk7XG4gICAgdGhpcy5yZWJ1aWxkU2hpcFRhYnMoKTtcblxuICAgIGlmIChzdGFydFBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH1cbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgIHRoaXMucGh5c2ljcy51cGRhdGVGaWVsZCh0aGlzLnpvbmUsIHRoaXMudHVuaW5nLCB0aGlzLnN1cmdlLCB0aGlzLnRpbWUpO1xuICAgIHRoaXMudXBkYXRlSHVkRG9tKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0U2VsZWN0ZWRTaGlwV2F5cG9pbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNoaXAgPSB0aGlzLnNoaXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRTaGlwSWQpO1xuICAgIGlmICghc2hpcCB8fCBzaGlwLmFycml2ZWQgfHwgc2hpcC5mcmFjdHVyZWQpIHJldHVybjtcbiAgICBjb25zdCByZW0gPSBzaGlwLndheXBvaW50cy5maWx0ZXIoKHcpID0+ICF3LnJlYWNoZWQpO1xuICAgIGNvbnN0IG4gPSByZW0ubGVuZ3RoO1xuICAgIGlmIChuID09PSAwKSByZXR1cm47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSAoaSArIDEpIC8gKG4gKyAxKTtcbiAgICAgIHJlbVtpXS54ID0gY2xhbXAoc2hpcC54ICsgKHNoaXAuZGVzdFggLSBzaGlwLngpICogZnJhYywgMC4xMiwgMC44OCk7XG4gICAgICByZW1baV0ueSA9IGNsYW1wKHNoaXAueSArIChzaGlwLmRlc3RZIC0gc2hpcC55KSAqIGZyYWMsIDAuMTIsIDAuODgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0U2hpcChzaGlwSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRTaGlwSWQgPSBzaGlwSWQ7XG4gICAgdGhpcy5yZWJ1aWxkU2hpcFRhYnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFNoaXBUYWJzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxTaGlwVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2hpcHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNoaXAgPSB0aGlzLnNoaXBzW2ldO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzaGlwLXRhYic7XG4gICAgICBpZiAoc2hpcC5pZCA9PT0gdGhpcy5zZWxlY3RlZFNoaXBJZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICBpZiAoc2hpcC5hcnJpdmVkKSBidG4uY2xhc3NMaXN0LmFkZCgnYXJyaXZlZCcpO1xuICAgICAgaWYgKHNoaXAuZnJhY3R1cmVkKSBidG4uY2xhc3NMaXN0LmFkZCgnZnJhY3R1cmVkJyk7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tc2hpcC1jb2xvcicsIHNoaXAuY29sb3IpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7aSArIDF9XHUwMEI3JHtzaGlwLm5hbWUucmVwbGFjZSgnTVYgJywgJycpfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0U2hpcChzaGlwLmlkKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RGlhbENsaWNrKDAuNyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxTaGlwVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGFua05vcm1hbGl6ZWRDb29yZHMoZTogUG9pbnRlckV2ZW50KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy50YW5rQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGFtcCgoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIE1hdGgubWF4KDEsIHJlY3Qud2lkdGgpLCAwLjA0LCAwLjk2KTtcbiAgICBjb25zdCB5ID0gY2xhbXAoKGUuY2xpZW50WSAtIHJlY3QudG9wKSAvIE1hdGgubWF4KDEsIHJlY3QuaGVpZ2h0KSwgMC4wNiwgMC45NCk7XG4gICAgcmV0dXJuIHsgeCwgeSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQ2xvc2VzdFdheXBvaW50KFxuICAgIG54OiBudW1iZXIsXG4gICAgbnk6IG51bWJlcixcbiAgICBtYXhEaXN0UHg6IG51bWJlcixcbiAgKTogeyBzaGlwSWQ6IHN0cmluZzsgd3BJbmRleDogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy50YW5rQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHB4ID0gbnggKiByZWN0LndpZHRoO1xuICAgIGNvbnN0IHB5ID0gbnkgKiByZWN0LmhlaWdodDtcblxuICAgIGxldCBiZXN0OiB7IHNoaXBJZDogc3RyaW5nOyB3cEluZGV4OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IG1heERpc3RQeDtcblxuICAgIGZvciAoY29uc3Qgc2hpcCBvZiB0aGlzLnNoaXBzKSB7XG4gICAgICBpZiAoc2hpcC5hcnJpdmVkIHx8IHNoaXAuZnJhY3R1cmVkKSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2hpcC53YXlwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3Qgd3AgPSBzaGlwLndheXBvaW50c1tpXTtcbiAgICAgICAgaWYgKHdwLnJlYWNoZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh3cC54ICogcmVjdC53aWR0aCAtIHB4LCB3cC55ICogcmVjdC5oZWlnaHQgLSBweSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdCA9IHsgc2hpcElkOiBzaGlwLmlkLCB3cEluZGV4OiBpIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIG9uVGFua1BvaW50ZXJEb3duKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgeyB4LCB5IH0gPSB0aGlzLmdldFRhbmtOb3JtYWxpemVkQ29vcmRzKGUpO1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gMzQgOiAyNjtcblxuICAgIC8vIDEuIENoZWNrIGlmIGdyYWJiaW5nIGFuIGV4aXN0aW5nIHdheXBvaW50IGhhbmRsZVxuICAgIGNvbnN0IGhpdFdwID0gdGhpcy5maW5kQ2xvc2VzdFdheXBvaW50KHgsIHksIGhpdFJhZGl1cyk7XG4gICAgaWYgKGhpdFdwKSB7XG4gICAgICB0aGlzLmRyYWdnaW5nV2F5cG9pbnQgPSBoaXRXcDtcbiAgICAgIHRoaXMuc2VsZWN0U2hpcChoaXRXcC5zaGlwSWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2F5cG9pbnRQaW5nKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgaWYgdGFwcGluZyBhIHNoaXAgdG8gc2VsZWN0IGl0XG4gICAgY29uc3QgcmVjdCA9IHRoaXMudGFua0NhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBmb3IgKGNvbnN0IHNoaXAgb2YgdGhpcy5zaGlwcykge1xuICAgICAgaWYgKHNoaXAuYXJyaXZlZCB8fCBzaGlwLmZyYWN0dXJlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCgoc2hpcC54IC0geCkgKiByZWN0LndpZHRoLCAoc2hpcC55IC0geSkgKiByZWN0LmhlaWdodCk7XG4gICAgICBpZiAoZCA8IDI4KSB7XG4gICAgICAgIHRoaXMuc2VsZWN0U2hpcChzaGlwLmlkKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RGlhbENsaWNrKDAuOCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBPdGhlcndpc2UsIG1vdmUgdGhlIGNsb3Nlc3QgdW5yZWFjaGVkIHdheXBvaW50IG9mIHRoZSBzZWxlY3RlZCBzaGlwIHRvIHRoZSBjbGlja2VkIHBvaW50XG4gICAgY29uc3Qgc2hpcCA9XG4gICAgICB0aGlzLnNoaXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRTaGlwSWQgJiYgIXMuYXJyaXZlZCAmJiAhcy5mcmFjdHVyZWQpID8/XG4gICAgICB0aGlzLnNoaXBzLmZpbmQoKHMpID0+ICFzLmFycml2ZWQgJiYgIXMuZnJhY3R1cmVkKTtcbiAgICBpZiAoIXNoaXApIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0U2hpcChzaGlwLmlkKTtcbiAgICBsZXQgYmVzdElkeCA9IC0xO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2hpcC53YXlwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHdwID0gc2hpcC53YXlwb2ludHNbaV07XG4gICAgICBpZiAod3AucmVhY2hlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh3cC54IC0geCwgd3AueSAtIHkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RJZHggPSBpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYmVzdElkeCA+PSAwKSB7XG4gICAgICBzaGlwLndheXBvaW50c1tiZXN0SWR4XS54ID0gY2xhbXAoeCwgMC4xMCwgMC45MCk7XG4gICAgICBzaGlwLndheXBvaW50c1tiZXN0SWR4XS55ID0gY2xhbXAoeSwgMC4wOCwgMC45Mik7XG4gICAgICB0aGlzLmRyYWdnaW5nV2F5cG9pbnQgPSB7IHNoaXBJZDogc2hpcC5pZCwgd3BJbmRleDogYmVzdElkeCB9O1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2F5cG9pbnRQaW5nKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblRhbmtQb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5nZXRUYW5rTm9ybWFsaXplZENvb3JkcyhlKTtcblxuICAgIGlmICh0aGlzLmRyYWdnaW5nV2F5cG9pbnQpIHtcbiAgICAgIGNvbnN0IHNoaXAgPSB0aGlzLnNoaXBzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuZHJhZ2dpbmdXYXlwb2ludCEuc2hpcElkKTtcbiAgICAgIGNvbnN0IHdwID0gc2hpcD8ud2F5cG9pbnRzW3RoaXMuZHJhZ2dpbmdXYXlwb2ludC53cEluZGV4XTtcbiAgICAgIGlmICh3cCAmJiAhd3AucmVhY2hlZCkge1xuICAgICAgICB3cC54ID0gY2xhbXAoeCwgMC4xMCwgMC45MCk7XG4gICAgICAgIHdwLnkgPSBjbGFtcCh5LCAwLjA4LCAwLjkyKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmhvdmVyV2F5cG9pbnQgPSB0aGlzLmZpbmRDbG9zZXN0V2F5cG9pbnQoeCwgeSwgMjQpO1xuICAgIHRoaXMudGFua0NhbnZhcy5zdHlsZS5jdXJzb3IgPSB0aGlzLmhvdmVyV2F5cG9pbnQgPyAnZ3JhYicgOiAnY3Jvc3NoYWlyJztcbiAgfVxuXG4gIHByaXZhdGUgb25UYW5rUG9pbnRlclVwKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhZ2dpbmdXYXlwb2ludCA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHBvbGxLZXlib2FyZEFuZEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBsZXQgZnJlcURlbHRhID0gMDtcbiAgICBsZXQgY3VyckRlbHRhID0gMDtcbiAgICBsZXQgcGhhc2VEZWx0YSA9IDA7XG5cbiAgICBpZiAodGhpcy5rZXlzRG93bi5oYXMoJ0tleVEnKSkgZnJlcURlbHRhIC09IDAuMDYgKiBkdDtcbiAgICBpZiAodGhpcy5rZXlzRG93bi5oYXMoJ0tleUUnKSkgZnJlcURlbHRhICs9IDAuMDYgKiBkdDtcbiAgICBpZiAodGhpcy5rZXlzRG93bi5oYXMoJ0tleUEnKSB8fCB0aGlzLmtleXNEb3duLmhhcygnQXJyb3dMZWZ0JykpIGN1cnJEZWx0YSAtPSAyLjIgKiBkdDtcbiAgICBpZiAodGhpcy5rZXlzRG93bi5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXNEb3duLmhhcygnQXJyb3dSaWdodCcpKSBjdXJyRGVsdGEgKz0gMi4yICogZHQ7XG4gICAgaWYgKHRoaXMua2V5c0Rvd24uaGFzKCdLZXlaJykgfHwgdGhpcy5rZXlzRG93bi5oYXMoJ0Fycm93RG93bicpKSBwaGFzZURlbHRhIC09IDExMCAqIGR0O1xuICAgIGlmICh0aGlzLmtleXNEb3duLmhhcygnS2V5QycpIHx8IHRoaXMua2V5c0Rvd24uaGFzKCdBcnJvd1VwJykpIHBoYXNlRGVsdGEgKz0gMTEwICogZHQ7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnQgKG9wdGlvbmFsKVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBseCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgICAgY29uc3QgbHkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMiA/IHBhZC5heGVzWzFdIDogMDtcbiAgICAgIGNvbnN0IHJ4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMl0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1syXSA6IDA7XG4gICAgICBpZiAobHgpIGN1cnJEZWx0YSArPSBseCAqIDIuNCAqIGR0O1xuICAgICAgaWYgKGx5KSBmcmVxRGVsdGEgLT0gbHkgKiAwLjA2ICogZHQ7XG4gICAgICBpZiAocngpIHBoYXNlRGVsdGEgKz0gcnggKiAxMjAgKiBkdDtcbiAgICB9XG5cbiAgICBpZiAoZnJlcURlbHRhICE9PSAwIHx8IGN1cnJEZWx0YSAhPT0gMCB8fCBwaGFzZURlbHRhICE9PSAwKSB7XG4gICAgICB0aGlzLnR1bmluZy5mcmVxdWVuY3kgPSBjbGFtcCh0aGlzLnR1bmluZy5mcmVxdWVuY3kgKyBmcmVxRGVsdGEsIDAuMDYsIDAuMjQpO1xuICAgICAgdGhpcy50dW5pbmcuY3VycmVudFNwZWVkID0gY2xhbXAodGhpcy50dW5pbmcuY3VycmVudFNwZWVkICsgY3VyckRlbHRhLCAwLjAsIDYuMCk7XG4gICAgICB0aGlzLnR1bmluZy5waGFzZURlZyA9IHdyYXBEZWcodGhpcy50dW5pbmcucGhhc2VEZWcgKyBwaGFzZURlbHRhKTtcbiAgICAgIHRoaXMuZWxGcmVxSW5wdXQudmFsdWUgPSB0aGlzLnR1bmluZy5mcmVxdWVuY3kudG9GaXhlZCgzKTtcbiAgICAgIHRoaXMuZWxDdXJySW5wdXQudmFsdWUgPSB0aGlzLnR1bmluZy5jdXJyZW50U3BlZWQudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuZWxQaGFzZUlucHV0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy50dW5pbmcucGhhc2VEZWcpKTtcbiAgICAgIHRoaXMudXBkYXRlU2xpZGVyUmVhZG91dHMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRnJhY3R1cmVQYXJ0aWNsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGxpZmU6IDAuNzUsXG4gICAgICBtYXhMaWZlOiAwLjc1LFxuICAgICAgc2l6ZTogNTYsXG4gICAgICBjb2xvcjogJyNmZjJlNTUnLFxuICAgICAgdHlwZTogJ3JpbmcnLFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMC4wMyArIE1hdGgucmFuZG9tKCkgKiAwLjE0O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBtYXhMaWZlOiAxLjEsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyNmZjJlNTUnIDogaSAlIDMgPT09IDEgPyAnI2ZiYmYyNCcgOiAnI2UwZjJmZScsXG4gICAgICAgIHR5cGU6ICdkZWJyaXMnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkFycml2YWxQYXJ0aWNsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGxpZmU6IDAuNjUsXG4gICAgICBtYXhMaWZlOiAwLjY1LFxuICAgICAgc2l6ZTogNDIsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgdHlwZTogJ3JpbmcnLFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMC4wMiArIE1hdGgucmFuZG9tKCkgKiAwLjA3O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC41ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgbWF4TGlmZTogMC45LFxuICAgICAgICBzaXplOiAzLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAnIzM0ZDM5OScgOiBjb2xvcixcbiAgICAgICAgdHlwZTogJ3NwYXJrJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFN0b3JtU3VyZ2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgYW55QWN0aXZlID0gZmFsc2U7XG4gICAgbGV0IHRhcmdldEZyZXFPZmYgPSAwO1xuICAgIGxldCB0YXJnZXRDdXJyT2ZmID0gMDtcbiAgICBsZXQgdGFyZ2V0UGhhc2VPZmYgPSAwO1xuICAgIGxldCB0YXJnZXRBbXBCb29zdCA9IDA7XG4gICAgbGV0IHdpbmRBbmdsZSA9IHRoaXMuc3VyZ2Uud2luZEFuZ2xlO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnpvbmUuc3VyZ2VzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjZmcgPSB0aGlzLnpvbmUuc3VyZ2VzW2ldO1xuICAgICAgaWYgKHRoaXMuem9uZVRpbWUgPj0gY2ZnLnRyaWdnZXJUaW1lICYmIHRoaXMuem9uZVRpbWUgPD0gY2ZnLnRyaWdnZXJUaW1lICsgY2ZnLmR1cmF0aW9uKSB7XG4gICAgICAgIGFueUFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRhcmdldEZyZXFPZmYgKz0gY2ZnLmZyZXFTaGlmdDtcbiAgICAgICAgdGFyZ2V0Q3Vyck9mZiArPSBjZmcuY3VycmVudFNoaWZ0O1xuICAgICAgICB0YXJnZXRQaGFzZU9mZiArPSBjZmcucGhhc2VTaGlmdDtcbiAgICAgICAgdGFyZ2V0QW1wQm9vc3QgPSBNYXRoLm1heCh0YXJnZXRBbXBCb29zdCwgY2ZnLmFtcEJvb3N0KTtcbiAgICAgICAgd2luZEFuZ2xlID0gY2ZnLndpbmRBbmdsZTtcblxuICAgICAgICBpZiAoIXRoaXMuc3VyZ2UudHJpZ2dlcmVkSW5kaWNlcy5pbmNsdWRlcyhpKSkge1xuICAgICAgICAgIHRoaXMuc3VyZ2UudHJpZ2dlcmVkSW5kaWNlcy5wdXNoKGkpO1xuICAgICAgICAgIHRoaXMuc3VyZ2Uud2FybmluZ0Jhbm5lclRpbWVyID0gNC4yO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN0b3JtU3VyZ2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3VyZ2UuYWN0aXZlID0gYW55QWN0aXZlO1xuICAgIGNvbnN0IHRhcmdldEludGVuc2l0eSA9IGFueUFjdGl2ZSA/IDEgOiAwO1xuICAgIHRoaXMuc3VyZ2UuaW50ZW5zaXR5ICs9ICh0YXJnZXRJbnRlbnNpdHkgLSB0aGlzLnN1cmdlLmludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCAqIDEuNCk7XG4gICAgdGhpcy5zdXJnZS53aW5kQW5nbGUgPSB3aW5kQW5nbGU7XG4gICAgaWYgKGFueUFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZS5mcmVxT2Zmc2V0ID0gdGFyZ2V0RnJlcU9mZjtcbiAgICAgIHRoaXMuc3VyZ2UuY3VycmVudE9mZnNldCA9IHRhcmdldEN1cnJPZmY7XG4gICAgICB0aGlzLnN1cmdlLnBoYXNlT2Zmc2V0ID0gdGFyZ2V0UGhhc2VPZmY7XG4gICAgICB0aGlzLnN1cmdlLmFtcEJvb3N0ID0gdGFyZ2V0QW1wQm9vc3Q7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3VyZ2Uud2FybmluZ0Jhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdXJnZS53YXJuaW5nQmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN1cmdlLndhcm5pbmdCYW5uZXJUaW1lciAtIGR0KTtcbiAgICB9XG4gIH1cblxuICAvKiogQWR2YW5jZSBzaW11bGF0aW9uIGRldGVybWluaXN0aWNhbGx5IGJ5IGR0IHNlY29uZHMgKi9cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IGNsYW1wKGR0LCAwLCAwLjEpO1xuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gc2FmZUR0KTtcbiAgICBpZiAodGhpcy5mcmFjdHVyZUZsYXNoID4gMCkgdGhpcy5mcmFjdHVyZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5mcmFjdHVyZUZsYXNoIC0gc2FmZUR0ICogMS42KTtcblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAueCArPSBwLnZ4ICogc2FmZUR0O1xuICAgICAgcC55ICs9IHAudnkgKiBzYWZlRHQ7XG4gICAgICBwLmxpZmUgLT0gc2FmZUR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnBvbGxLZXlib2FyZEFuZEdhbWVwYWQoc2FmZUR0KTtcbiAgICAgIHRoaXMuem9uZVRpbWUgKz0gc2FmZUR0ICogdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gICAgICB0aGlzLnN0ZXBTdG9ybVN1cmdlcyhzYWZlRHQgKiB0aGlzLnNwZWVkTXVsdGlwbGllcik7XG4gICAgfVxuXG4gICAgLy8gQWx3YXlzIHVwZGF0ZSB0aGUgbGl2ZSBvY2VhbiB3YXZlIHRhbmsgZmllbGQgKHNvIHRpdGxlIHNjcmVlbiBpcyBhbGl2ZSEpXG4gICAgY29uc3Qgc25hcCA9IHRoaXMucGh5c2ljcy51cGRhdGVGaWVsZCh0aGlzLnpvbmUsIHRoaXMudHVuaW5nLCB0aGlzLnN1cmdlLCB0aGlzLnRpbWUpO1xuXG4gICAgLy8gQ2hlY2sgc3luYyBsb2NrIGF1ZGlvIGNoaW1lXG4gICAgY29uc3QgaXNOb3dMb2NrZWQgPSBzbmFwLmZvcmVjYXN0U3luYyA+PSA4NTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBpc05vd0xvY2tlZCAmJiAhdGhpcy53YXNMb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN5bmNMb2NrKCk7XG4gICAgfVxuICAgIHRoaXMud2FzTG9ja2VkID0gaXNOb3dMb2NrZWQ7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3luY1NhbXBsZXMgKz0gMTtcbiAgICAgIHRoaXMuc3luY0FjY3VtdWxhdG9yICs9IHNuYXAuZm9yZWNhc3RTeW5jO1xuXG4gICAgICBsZXQgYWxsQXJyaXZlZCA9IHRydWU7XG4gICAgICBsZXQgYW55V2FybmluZyA9IGZhbHNlO1xuXG4gICAgICBmb3IgKGNvbnN0IHNoaXAgb2YgdGhpcy5zaGlwcykge1xuICAgICAgICBjb25zdCByZXMgPSB0aGlzLnBoeXNpY3Muc3RlcFNoaXAoc2hpcCwgdGhpcy56b25lVGltZSwgc2FmZUR0LCB0aGlzLnNwZWVkTXVsdGlwbGllcik7XG4gICAgICAgIGlmIChyZXMuY3JlYWtpbmcpIHtcbiAgICAgICAgICBhbnlXYXJuaW5nID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlIdWxsQ3JlYWsoKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocmVzLmp1c3RBcnJpdmVkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2FmZUFycml2YWwoKTtcbiAgICAgICAgICB0aGlzLnNwYXduQXJyaXZhbFBhcnRpY2xlcyhzaGlwLngsIHNoaXAueSwgc2hpcC5jb2xvcik7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkU2hpcFRhYnMoKTtcbiAgICAgICAgICAvLyBBdXRvLXNlbGVjdCBuZXh0IGFjdGl2ZSBzaGlwXG4gICAgICAgICAgY29uc3QgbmV4dEFjdGl2ZSA9IHRoaXMuc2hpcHMuZmluZCgocykgPT4gIXMuYXJyaXZlZCAmJiAhcy5mcmFjdHVyZWQpO1xuICAgICAgICAgIGlmIChuZXh0QWN0aXZlKSB0aGlzLnNlbGVjdFNoaXAobmV4dEFjdGl2ZS5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHJlcy5qdXN0RnJhY3R1cmVkKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VySHVsbEZyYWN0dXJlKHNoaXApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoIXNoaXAuYXJyaXZlZCkgYWxsQXJyaXZlZCA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICBpZiAoYW55V2FybmluZyAmJiBzbmFwLnJvZ3VlUHJvYmFiaWxpdHkgPj0gNjUpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Um9ndWVXYXJuaW5nKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChhbGxBcnJpdmVkICYmIHRoaXMuc2hpcHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlWm9uZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudWlVcGRhdGVBY2N1bSArPSBzYWZlRHQ7XG4gICAgaWYgKHRoaXMudWlVcGRhdGVBY2N1bSA+PSAwLjA4KSB7XG4gICAgICB0aGlzLnVpVXBkYXRlQWNjdW0gPSAwO1xuICAgICAgdGhpcy51cGRhdGVIdWREb20oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJIdWxsRnJhY3R1cmUoc2hpcDogQ2FyZ29TaGlwKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5SHVsbEZyYWN0dXJlKCk7XG4gICAgdGhpcy5zcGF3bkZyYWN0dXJlUGFydGljbGVzKHNoaXAueCwgc2hpcC55KTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjU1O1xuICAgIHRoaXMuc2hha2VNYWduaXR1ZGUgPSAxNjtcbiAgICB0aGlzLmZyYWN0dXJlRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5mcmFjdHVyZWRSZWFzb24gPSBgJHtzaGlwLm5hbWV9IHN1ZmZlcmVkIGNhdGFzdHJvcGhpYyBodWxsIGZyYWN0dXJlIGluIGEgJHtzaGlwLmN1cnJlbnRXYXZlSGVpZ2h0LnRvRml4ZWQoMSl9bSBjb25zdHJ1Y3RpdmUgd2F2ZSBwZWFrLmA7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZWxGcmFjdHVyZURlc2MudGV4dENvbnRlbnQgPSB0aGlzLmZyYWN0dXJlZFJlYXNvbjtcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgIHRoaXMudXBkYXRlSHVkRG9tKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlWm9uZSgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlQ2FyZ28gPSB0aGlzLnNoaXBzLnJlZHVjZSgoc3VtLCBzKSA9PiBzdW0gKyBzLmNhcmdvVmFsdWUsIDApO1xuICAgIGNvbnN0IG1heFN0cmVzcyA9IE1hdGgubWF4KC4uLnRoaXMuc2hpcHMubWFwKChzKSA9PiBzLmh1bGxTdHJlc3MpKTtcbiAgICBjb25zdCBhdmdTeW5jID1cbiAgICAgIHRoaXMuc3luY1NhbXBsZXMgPiAwID8gTWF0aC5yb3VuZCh0aGlzLnN5bmNBY2N1bXVsYXRvciAvIHRoaXMuc3luY1NhbXBsZXMpIDogdGhpcy5waHlzaWNzLmZvcmVjYXN0U3luYztcblxuICAgIGNvbnN0IGxvd1N0cmVzc0JvbnVzID0gbWF4U3RyZXNzIDwgMTUgPyBNYXRoLnJvdW5kKGJhc2VDYXJnbyAqIDAuNCkgOiBtYXhTdHJlc3MgPCA0NSA/IE1hdGgucm91bmQoYmFzZUNhcmdvICogMC4yKSA6IDA7XG4gICAgY29uc3QgZm9yZWNhc3RTeW5jQm9udXMgPSBNYXRoLnJvdW5kKChhdmdTeW5jIC8gMTAwKSAqIDE1MDApO1xuICAgIGNvbnN0IHRvdGFsRWFybmVkID0gYmFzZUNhcmdvICsgbG93U3RyZXNzQm9udXMgKyBmb3JlY2FzdFN5bmNCb251cztcblxuICAgIHRoaXMuZnVuZGluZyArPSB0b3RhbEVhcm5lZDtcbiAgICB0aGlzLnNhdmVEYXRhLnpvbmVzQ2xlYXJlZCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuem9uZXNDbGVhcmVkLCB0aGlzLnpvbmVJbmRleCArIDEpO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFVubG9ja2VkWm9uZSA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0VW5sb2NrZWRab25lLFxuICAgICAgTWF0aC5taW4oT0NFQU5fWk9ORVMubGVuZ3RoIC0gMSwgdGhpcy56b25lSW5kZXggKyAxKSxcbiAgICApO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgIHRoaXMubGFzdFJld2FyZCA9IHtcbiAgICAgIGJhc2VDYXJnbyxcbiAgICAgIGxvd1N0cmVzc0JvbnVzLFxuICAgICAgZm9yZWNhc3RTeW5jQm9udXMsXG4gICAgICB0b3RhbEVhcm5lZCxcbiAgICAgIGF2Z1N5bmMsXG4gICAgICBtYXhTdHJlc3MsXG4gICAgfTtcblxuICAgIHRoaXMuZWxDbGVhclRpdGxlLnRleHRDb250ZW50ID0gYCR7dGhpcy56b25lLmNvZGV9IENMRUFSRUQgXHUyMDE0ICR7dGhpcy56b25lLm5hbWUudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMuZWxDbGVhckNhcmdvLnRleHRDb250ZW50ID0gYCskJHtiYXNlQ2FyZ28udG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMuZWxDbGVhclN0cmVzcy50ZXh0Q29udGVudCA9IGArJCR7bG93U3RyZXNzQm9udXMudG9Mb2NhbGVTdHJpbmcoKX0gKCR7TWF0aC5yb3VuZChtYXhTdHJlc3MpfSUgcGVhayBzdHJlc3MpYDtcbiAgICB0aGlzLmVsQ2xlYXJTeW5jLnRleHRDb250ZW50ID0gYCskJHtmb3JlY2FzdFN5bmNCb251cy50b0xvY2FsZVN0cmluZygpfSAoJHthdmdTeW5jfSUgYXZnIHN5bmMpYDtcbiAgICB0aGlzLmVsQ2xlYXJUb3RhbC50ZXh0Q29udGVudCA9IGAkJHt0aGlzLmZ1bmRpbmcudG9Mb2NhbGVTdHJpbmcoKX1gO1xuXG4gICAgdGhpcy5lbEJ0bk5leHRab25lLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuem9uZUluZGV4ICsgMSA8IE9DRUFOX1pPTkVTLmxlbmd0aCA/ICdORVhUIE9DRUFOIFpPTkUnIDogJ1ZJRVcgRklOQUwgUkVQT1JUJztcblxuICAgIGlmICh0aGlzLnpvbmVJbmRleCArIDEgPj0gT0NFQU5fWk9ORVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmVsVmljdG9yeUZ1bmRpbmcudGV4dENvbnRlbnQgPSBgJCR7dGhpcy5mdW5kaW5nLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICAgIHRoaXMuZWxWaWN0b3J5QmVzdC50ZXh0Q29udGVudCA9IGAkJHtNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RGdW5kaW5nLCB0aGlzLmZ1bmRpbmcpLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICd6b25lX2NsZWFyJztcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgIHRoaXMudXBkYXRlSHVkRG9tKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsaWRlclJlYWRvdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxGcmVxVmFsLnRleHRDb250ZW50ID0gYCR7dGhpcy50dW5pbmcuZnJlcXVlbmN5LnRvRml4ZWQoMil9IEh6YDtcbiAgICB0aGlzLmVsQ3VyclZhbC50ZXh0Q29udGVudCA9IGAke3RoaXMudHVuaW5nLmN1cnJlbnRTcGVlZC50b0ZpeGVkKDEpfSBrdGA7XG4gICAgdGhpcy5lbFBoYXNlVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLnR1bmluZy5waGFzZURlZyl9XHUwMEIwYDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ0FVRElPJztcbiAgICB0aGlzLmVsQnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZWxab25lQ2xlYXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAnem9uZV9jbGVhcicpO1xuICAgIHRoaXMuZWxGcmFjdHVyZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuZWxWaWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ3ZpY3RvcnknKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkRG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IGFycml2ZWRDb3VudCA9IHRoaXMuc2hpcHMuZmlsdGVyKChzKSA9PiBzLmFycml2ZWQpLmxlbmd0aDtcbiAgICB0aGlzLmVsWm9uZUJhZGdlLnRleHRDb250ZW50ID0gYCR7dGhpcy56b25lLmNvZGV9IFx1MDBCNyAke3RoaXMuem9uZS5uYW1lLnRvVXBwZXJDYXNlKCl9YDtcbiAgICB0aGlzLmVsQ29udm95Q291bnQudGV4dENvbnRlbnQgPSBgJHthcnJpdmVkQ291bnR9LyR7dGhpcy5zaGlwcy5sZW5ndGh9IFNBRkVgO1xuICAgIHRoaXMuZWxGdW5kaW5nLnRleHRDb250ZW50ID0gYCQke3RoaXMuZnVuZGluZy50b0xvY2FsZVN0cmluZygpfWA7XG5cbiAgICBjb25zdCBwcm9iID0gdGhpcy5waHlzaWNzLnJvZ3VlUHJvYmFiaWxpdHk7XG4gICAgdGhpcy5lbFJvZ3VlUHJvYi50ZXh0Q29udGVudCA9IGAke3Byb2J9JWA7XG4gICAgdGhpcy5lbFJvZ3VlQmFyLnN0eWxlLndpZHRoID0gYCR7cHJvYn0lYDtcbiAgICB0aGlzLmVsUm9ndWVCYXIuY2xhc3NOYW1lID1cbiAgICAgICdwcm9iLWZpbGwgJyArIChwcm9iID49IDcyID8gJ2NyaXRpY2FsJyA6IHByb2IgPj0gNDUgPyAnZWxldmF0ZWQnIDogJ2xvdycpO1xuXG4gICAgdGhpcy5lbE1heFdhdmUudGV4dENvbnRlbnQgPSBgUEVBSyAke3RoaXMucGh5c2ljcy5tYXhXYXZlSGVpZ2h0LnRvRml4ZWQoMSl9bWA7XG5cbiAgICBjb25zdCBzeW5jID0gdGhpcy5waHlzaWNzLmZvcmVjYXN0U3luYztcbiAgICB0aGlzLmVsU3luY0JhZGdlLnRleHRDb250ZW50ID0gYFNZTkMgJHtzeW5jfSVgO1xuICAgIHRoaXMuZWxTeW5jQmFkZ2UuY2xhc3NOYW1lID0gJ3N5bmMtYmFkZ2UgJyArIChzeW5jID49IDg1ID8gJ2xvY2tlZCcgOiBzeW5jID49IDU1ID8gJ3BhcnRpYWwnIDogJ2xvdycpO1xuXG4gICAgdGhpcy5lbEZyZXFSb3cuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgdGhpcy5waHlzaWNzLmxvY2tzLmZyZXEpO1xuICAgIHRoaXMuZWxDdXJyUm93LmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIHRoaXMucGh5c2ljcy5sb2Nrcy5jdXJyZW50KTtcbiAgICB0aGlzLmVsUGhhc2VSb3cuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgdGhpcy5waHlzaWNzLmxvY2tzLnBoYXNlKTtcblxuICAgIGNvbnN0IGFjdGl2ZVNoaXAgPVxuICAgICAgdGhpcy5zaGlwcy5maW5kKChzKSA9PiBzLmlkID09PSB0aGlzLnNlbGVjdGVkU2hpcElkKSA/PyB0aGlzLnNoaXBzWzBdO1xuICAgIGNvbnN0IHN0cmVzcyA9IE1hdGgucm91bmQoYWN0aXZlU2hpcD8uaHVsbFN0cmVzcyA/PyAwKTtcbiAgICB0aGlzLmVsSHVsbFN0cmVzcy50ZXh0Q29udGVudCA9IGAke3N0cmVzc30lYDtcbiAgICB0aGlzLmVsU3RyZXNzQmFyLnN0eWxlLndpZHRoID0gYCR7c3RyZXNzfSVgO1xuICAgIHRoaXMuZWxTdHJlc3NCYXIuY2xhc3NOYW1lID1cbiAgICAgICdwcm9iLWZpbGwgJyArIChzdHJlc3MgPj0gNjUgPyAnY3JpdGljYWwnIDogc3RyZXNzID49IDMwID8gJ2VsZXZhdGVkJyA6ICdsb3cnKTtcbiAgICB0aGlzLmVsWm9uZVN1Yi50ZXh0Q29udGVudCA9IHRoaXMuem9uZS5zdWJ0aXRsZTtcblxuICAgIHRoaXMuZWxTdXJnZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ3Zpc2libGUnLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAodGhpcy5zdXJnZS5hY3RpdmUgfHwgdGhpcy5zdXJnZS53YXJuaW5nQmFubmVyVGltZXIgPiAwKSxcbiAgICApO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXJUYW5rKHRoaXMudGFua0NhbnZhcywgdGhpcy50YW5rQ3R4LCB0aGlzLnBoeXNpY3MsIHtcbiAgICAgIHpvbmU6IHRoaXMuem9uZSxcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIHpvbmVUaW1lOiB0aGlzLnpvbmVUaW1lLFxuICAgICAgdHVuaW5nOiB0aGlzLnR1bmluZyxcbiAgICAgIHN1cmdlOiB0aGlzLnN1cmdlLFxuICAgICAgc2hpcHM6IHRoaXMuc2hpcHMsXG4gICAgICBzZWxlY3RlZFNoaXBJZDogdGhpcy5zZWxlY3RlZFNoaXBJZCxcbiAgICAgIGRyYWdnaW5nV2F5cG9pbnQ6IHRoaXMuZHJhZ2dpbmdXYXlwb2ludCxcbiAgICAgIGhvdmVyV2F5cG9pbnQ6IHRoaXMuaG92ZXJXYXlwb2ludCxcbiAgICAgIHBhcnRpY2xlczogdGhpcy5wYXJ0aWNsZXMsXG4gICAgICBzaGFrZVRpbWVyOiB0aGlzLnNoYWtlVGltZXIsXG4gICAgICBzaGFrZU1hZ25pdHVkZTogdGhpcy5zaGFrZU1hZ25pdHVkZSxcbiAgICAgIGZyYWN0dXJlRmxhc2g6IHRoaXMuZnJhY3R1cmVGbGFzaCxcbiAgICAgIHNwZWVkTXVsdGlwbGllcjogdGhpcy5zcGVlZE11bHRpcGxpZXIsXG4gICAgICBpc0NvYXJzZVBvaW50ZXI6IHRoaXMuaXNDb2Fyc2VQb2ludGVyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXJPc2NpbGxvc2NvcGUoXG4gICAgICB0aGlzLnNjb3BlQ2FudmFzLFxuICAgICAgdGhpcy5zY29wZUN0eCxcbiAgICAgIHRoaXMucGh5c2ljcyxcbiAgICAgIHRoaXMuem9uZSxcbiAgICAgIHRoaXMudHVuaW5nLFxuICAgICAgdGhpcy50aW1lLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93TXM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3dNcyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcblxuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVQdWJsaWNTdGF0ZSB7XG4gICAgICAgIGNvbnN0IHByaW1hcnkgPVxuICAgICAgICAgIHNlbGYuc2hpcHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2VsZi5zZWxlY3RlZFNoaXBJZCkgPz8gc2VsZi5zaGlwc1swXTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNlbGYuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLmZ1bmRpbmcsXG4gICAgICAgICAgbGl2ZXM6IHNlbGYuc2hpcHMuZmlsdGVyKChzKSA9PiAhcy5mcmFjdHVyZWQpLmxlbmd0aCxcbiAgICAgICAgICB6b25lSW5kZXg6IHNlbGYuem9uZUluZGV4LFxuICAgICAgICAgIHpvbmVOYW1lOiBzZWxmLnpvbmUubmFtZSxcbiAgICAgICAgICByb2d1ZVByb2JhYmlsaXR5OiBzZWxmLnBoeXNpY3Mucm9ndWVQcm9iYWJpbGl0eSxcbiAgICAgICAgICBtYXhXYXZlSGVpZ2h0OiBOdW1iZXIoc2VsZi5waHlzaWNzLm1heFdhdmVIZWlnaHQudG9GaXhlZCgxKSksXG4gICAgICAgICAgZm9yZWNhc3RTeW5jOiBzZWxmLnBoeXNpY3MuZm9yZWNhc3RTeW5jLFxuICAgICAgICAgIHN0b3JtU3VyZ2VBY3RpdmU6IHNlbGYuc3VyZ2UuYWN0aXZlLFxuICAgICAgICAgIHNoaXBzQXJyaXZlZDogc2VsZi5zaGlwcy5maWx0ZXIoKHMpID0+IHMuYXJyaXZlZCkubGVuZ3RoLFxuICAgICAgICAgIHNoaXBzVG90YWw6IHNlbGYuc2hpcHMubGVuZ3RoLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgeDogTnVtYmVyKChwcmltYXJ5Py54ID8/IDApLnRvRml4ZWQoMykpLFxuICAgICAgICAgICAgeTogTnVtYmVyKChwcmltYXJ5Py55ID8/IDAuNSkudG9GaXhlZCgzKSksXG4gICAgICAgICAgICBodWxsU3RyZXNzOiBNYXRoLnJvdW5kKHByaW1hcnk/Lmh1bGxTdHJlc3MgPz8gMCksXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0Wm9uZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNlbGYubG9hZFpvbmUoaW5kZXgsIHRydWUpO1xuICAgICAgICBzZWxmLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHNldFR1bmluZyhwYXJ0aWFsOiBQYXJ0aWFsPFR1bmluZ1N0YXRlPik6IHZvaWQge1xuICAgICAgICBpZiAocGFydGlhbC5mcmVxdWVuY3kgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgIHNlbGYudHVuaW5nLmZyZXF1ZW5jeSA9IGNsYW1wKHBhcnRpYWwuZnJlcXVlbmN5LCAwLjA2LCAwLjI0KTtcbiAgICAgICAgICBzZWxmLmVsRnJlcUlucHV0LnZhbHVlID0gc2VsZi50dW5pbmcuZnJlcXVlbmN5LnRvRml4ZWQoMyk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHBhcnRpYWwuY3VycmVudFNwZWVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICBzZWxmLnR1bmluZy5jdXJyZW50U3BlZWQgPSBjbGFtcChwYXJ0aWFsLmN1cnJlbnRTcGVlZCwgMC4wLCA2LjApO1xuICAgICAgICAgIHNlbGYuZWxDdXJySW5wdXQudmFsdWUgPSBzZWxmLnR1bmluZy5jdXJyZW50U3BlZWQudG9GaXhlZCgxKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocGFydGlhbC5waGFzZURlZyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgc2VsZi50dW5pbmcucGhhc2VEZWcgPSB3cmFwRGVnKHBhcnRpYWwucGhhc2VEZWcpO1xuICAgICAgICAgIHNlbGYuZWxQaGFzZUlucHV0LnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc2VsZi50dW5pbmcucGhhc2VEZWcpKTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnVwZGF0ZVNsaWRlclJlYWRvdXRzKCk7XG4gICAgICAgIHNlbGYucGh5c2ljcy51cGRhdGVGaWVsZChzZWxmLnpvbmUsIHNlbGYudHVuaW5nLCBzZWxmLnN1cmdlLCBzZWxmLnRpbWUpO1xuICAgICAgICBzZWxmLnVwZGF0ZUh1ZERvbSgpO1xuICAgICAgICBzZWxmLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTdG9ybVN1cmdlTm93KCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN1cmdlLmFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHNlbGYuc3VyZ2UuaW50ZW5zaXR5ID0gMTtcbiAgICAgICAgc2VsZi5zdXJnZS53YXJuaW5nQmFubmVyVGltZXIgPSA0LjA7XG4gICAgICAgIHNlbGYuc3VyZ2UuZnJlcU9mZnNldCA9IDAuMDQ7XG4gICAgICAgIHNlbGYuc3VyZ2UuY3VycmVudE9mZnNldCA9IDEuMTtcbiAgICAgICAgc2VsZi5zdXJnZS5waGFzZU9mZnNldCA9IDc1O1xuICAgICAgICBzZWxmLnN1cmdlLmFtcEJvb3N0ID0gMC4xNjtcbiAgICAgICAgc2VsZi5waHlzaWNzLnVwZGF0ZUZpZWxkKHNlbGYuem9uZSwgc2VsZi50dW5pbmcsIHNlbGYuc3VyZ2UsIHNlbGYudGltZSk7XG4gICAgICAgIHNlbGYudXBkYXRlSHVkRG9tKCk7XG4gICAgICAgIHNlbGYucmVuZGVyKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IFJvZ3VlU3dlbGxHYW1lKCk7XG52b2lkIGFwcC5pbml0KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sa0JBQU4sTUFBc0I7QUFBQSxJQUNuQjtBQUFBLElBQ0EsWUFBWTtBQUFBLElBQ1osYUFBYTtBQUFBLElBQ2IsZ0JBQWdCO0FBQUEsSUFDaEIsaUJBQWlCO0FBQUEsSUFDakIsaUJBQWlCO0FBQUEsSUFFekIsWUFBWSxlQUFlLE9BQU87QUFDaEMsV0FBSyxNQUFNLFlBQVk7QUFBQSxRQUNyQixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsTUFBYSxVQUF5QjtBQUNwQyxVQUFJO0FBQ0YsY0FBTSxNQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUs7QUFBQSxVQUM5QixLQUFLO0FBQUEsUUFDUCxDQUFDO0FBQ0QsYUFBSyxZQUFZLElBQUksT0FBTyxTQUFTLEtBQUs7QUFBQSxNQUM1QyxRQUFRO0FBQ04sYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsVUFBSSxDQUFDLEtBQUssY0FBYyxLQUFLLFdBQVc7QUFDdEMsYUFBSyxhQUFhO0FBQ2xCLGFBQUssSUFBSSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDbkU7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixhQUFPLEtBQUssSUFBSSxXQUFXO0FBQUEsSUFDN0I7QUFBQSxJQUVPLFNBQVMsT0FBc0I7QUFDcEMsV0FBSyxJQUFJLFNBQVMsS0FBSztBQUFBLElBQ3pCO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxJQUVRLGNBQTJEO0FBQ2pFLFVBQUksS0FBSyxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQy9CLFlBQU0sTUFBTSxLQUFLLElBQUk7QUFDckIsWUFBTSxNQUFNLEtBQUssSUFBSTtBQUNyQixVQUFJLENBQUMsT0FBTyxDQUFDLE9BQU8sSUFBSSxVQUFVLFVBQVcsUUFBTztBQUNwRCxhQUFPLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDcEI7QUFBQTtBQUFBLElBR08sY0FBYyxZQUFZLEtBQVc7QUFDMUMsWUFBTSxRQUFRLFlBQVksSUFBSTtBQUM5QixVQUFJLFFBQVEsS0FBSyxnQkFBZ0IsR0FBSTtBQUNyQyxXQUFLLGdCQUFnQjtBQUVyQixZQUFNLE1BQU0sS0FBSyxZQUFZO0FBQzdCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sSUFBSSxJQUFJO0FBRWQsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsWUFBTSxXQUFXLE1BQU0sWUFBWTtBQUNuQyxVQUFJLFVBQVUsZUFBZSxVQUFVLENBQUM7QUFDeEMsVUFBSSxVQUFVLDZCQUE2QixXQUFXLE1BQU0sSUFBSSxLQUFLO0FBRXJFLFdBQUssS0FBSyxlQUFlLE1BQU0sQ0FBQztBQUNoQyxXQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxLQUFLO0FBRXZELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxDQUFDO0FBQ1gsVUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLElBQ25CO0FBQUE7QUFBQSxJQUdPLGVBQXFCO0FBQzFCLFlBQU0sTUFBTSxLQUFLLFlBQVk7QUFDN0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxJQUFJLElBQUk7QUFFZCxPQUFDLEtBQUssR0FBRyxFQUFFLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDaEMsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsTUFBTSxJQUFJLE1BQU0sSUFBSTtBQUNqRCxhQUFLLEtBQUssZUFBZSxNQUFPLElBQUksTUFBTSxJQUFJO0FBQzlDLGFBQUssS0FBSyx3QkFBd0IsTUFBTSxJQUFJLE1BQU0sT0FBTyxLQUFLO0FBQzlELGFBQUssS0FBSyw2QkFBNkIsTUFBTyxJQUFJLE1BQU0sT0FBTyxJQUFJO0FBQ25FLFlBQUksUUFBUSxJQUFJO0FBQ2hCLGFBQUssUUFBUSxHQUFHO0FBQ2hCLFlBQUksTUFBTSxJQUFJLE1BQU0sSUFBSTtBQUN4QixZQUFJLEtBQUssSUFBSSxNQUFNLE9BQU8sR0FBRztBQUFBLE1BQy9CLENBQUM7QUFBQSxJQUNIO0FBQUE7QUFBQSxJQUdPLG1CQUF5QjtBQUM5QixZQUFNLE1BQU0sS0FBSyxZQUFZO0FBQzdCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sSUFBSSxJQUFJO0FBRWQsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxVQUFVLGVBQWUsTUFBTSxDQUFDO0FBQ3BDLFVBQUksVUFBVSw2QkFBNkIsS0FBSyxJQUFJLElBQUk7QUFFeEQsV0FBSyxLQUFLLGVBQWUsTUFBTSxDQUFDO0FBQ2hDLFdBQUssS0FBSyw2QkFBNkIsTUFBTyxJQUFJLElBQUk7QUFFdEQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLEdBQUc7QUFDaEIsVUFBSSxNQUFNLENBQUM7QUFDWCxVQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsSUFDbkI7QUFBQTtBQUFBLElBR08sZ0JBQXNCO0FBQzNCLFlBQU0sUUFBUSxZQUFZLElBQUk7QUFDOUIsVUFBSSxRQUFRLEtBQUssaUJBQWlCLElBQUs7QUFDdkMsV0FBSyxpQkFBaUI7QUFFdEIsWUFBTSxNQUFNLEtBQUssWUFBWTtBQUM3QixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLElBQUksSUFBSTtBQUVkLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssQ0FBQztBQUNuQyxVQUFJLFVBQVUsd0JBQXdCLElBQUksSUFBSSxJQUFJO0FBRWxELFlBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxhQUFPLE9BQU87QUFDZCxhQUFPLFVBQVUsZUFBZSxLQUFLLENBQUM7QUFDdEMsYUFBTyxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBRTlCLFdBQUssS0FBSyxlQUFlLE1BQU0sQ0FBQztBQUNoQyxXQUFLLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBRXRELFVBQUksUUFBUSxNQUFNO0FBQ2xCLGFBQU8sUUFBUSxJQUFJO0FBQ25CLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxDQUFDO0FBQ1gsVUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLElBQ25CO0FBQUE7QUFBQSxJQUdPLG1CQUF5QjtBQUM5QixZQUFNLFFBQVEsWUFBWSxJQUFJO0FBQzlCLFVBQUksUUFBUSxLQUFLLGlCQUFpQixJQUFLO0FBQ3ZDLFdBQUssaUJBQWlCO0FBRXRCLFlBQU0sTUFBTSxLQUFLLFlBQVk7QUFDN0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxJQUFJLElBQUk7QUFFZCxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixZQUFJLE9BQU87QUFDWCxjQUFNLEtBQUssSUFBSSxJQUFJO0FBQ25CLFlBQUksVUFBVSxlQUFlLEtBQUssRUFBRTtBQUNwQyxhQUFLLEtBQUssZUFBZSxPQUFPLEVBQUU7QUFDbEMsYUFBSyxLQUFLLDZCQUE2QixNQUFPLEtBQUssSUFBSTtBQUN2RCxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsR0FBRztBQUNoQixZQUFJLE1BQU0sRUFBRTtBQUNaLFlBQUksS0FBSyxLQUFLLElBQUk7QUFBQSxNQUNwQjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR08sbUJBQXlCO0FBQzlCLFlBQU0sTUFBTSxLQUFLLFlBQVk7QUFDN0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxJQUFJLElBQUk7QUFHZCxZQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsWUFBTSxVQUFVLElBQUksV0FBVztBQUMvQixVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsZUFBZSxLQUFLLENBQUM7QUFDbkMsVUFBSSxVQUFVLDZCQUE2QixJQUFJLElBQUksSUFBSTtBQUN2RCxjQUFRLEtBQUssZUFBZSxNQUFNLENBQUM7QUFDbkMsY0FBUSxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUN6RCxVQUFJLFFBQVEsT0FBTztBQUNuQixjQUFRLFFBQVEsR0FBRztBQUNuQixVQUFJLE1BQU0sQ0FBQztBQUNYLFVBQUksS0FBSyxJQUFJLElBQUk7QUFHakIsWUFBTSxTQUFTLEtBQUssTUFBTSxJQUFJLGFBQWEsSUFBSTtBQUMvQyxZQUFNLFNBQVMsSUFBSSxhQUFhLEdBQUcsUUFBUSxJQUFJLFVBQVU7QUFDekQsWUFBTSxPQUFPLE9BQU8sZUFBZSxDQUFDO0FBQ3BDLGVBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxLQUFLO0FBQy9CLGFBQUssQ0FBQyxLQUFLLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksQ0FBQyxLQUFLLElBQUksYUFBYSxLQUFLO0FBQUEsTUFDM0U7QUFDQSxZQUFNLFFBQVEsSUFBSSxtQkFBbUI7QUFDckMsWUFBTSxTQUFTO0FBRWYsWUFBTSxLQUFLLElBQUksbUJBQW1CO0FBQ2xDLFNBQUcsT0FBTztBQUNWLFNBQUcsVUFBVSxlQUFlLEtBQUssQ0FBQztBQUNsQyxTQUFHLFVBQVUsNkJBQTZCLEtBQUssSUFBSSxJQUFJO0FBQ3ZELFNBQUcsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUUxQixZQUFNLFFBQVEsSUFBSSxXQUFXO0FBQzdCLFlBQU0sS0FBSyxlQUFlLE1BQU0sQ0FBQztBQUNqQyxZQUFNLEtBQUssNkJBQTZCLE1BQU8sSUFBSSxJQUFJO0FBRXZELFlBQU0sUUFBUSxFQUFFO0FBQ2hCLFNBQUcsUUFBUSxLQUFLO0FBQ2hCLFlBQU0sUUFBUSxHQUFHO0FBQ2pCLFlBQU0sTUFBTSxDQUFDO0FBQUEsSUFDZjtBQUFBO0FBQUEsSUFHTyxpQkFBdUI7QUFDNUIsWUFBTSxNQUFNLEtBQUssWUFBWTtBQUM3QixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLElBQUksSUFBSTtBQUVkLFlBQU0sU0FBUyxLQUFLLE1BQU0sSUFBSSxhQUFhLEdBQUc7QUFDOUMsWUFBTSxTQUFTLElBQUksYUFBYSxHQUFHLFFBQVEsSUFBSSxVQUFVO0FBQ3pELFlBQU0sT0FBTyxPQUFPLGVBQWUsQ0FBQztBQUNwQyxlQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsS0FBSztBQUMvQixhQUFLLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQUEsTUFDaEM7QUFDQSxZQUFNLFFBQVEsSUFBSSxtQkFBbUI7QUFDckMsWUFBTSxTQUFTO0FBRWYsWUFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGFBQU8sT0FBTztBQUNkLGFBQU8sVUFBVSxlQUFlLEtBQUssQ0FBQztBQUN0QyxhQUFPLFVBQVUsNkJBQTZCLEtBQUssSUFBSSxJQUFJO0FBQzNELGFBQU8sVUFBVSw2QkFBNkIsS0FBSyxJQUFJLElBQUk7QUFDM0QsYUFBTyxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBRTlCLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsV0FBSyxLQUFLLGVBQWUsTUFBTyxDQUFDO0FBQ2pDLFdBQUssS0FBSyx3QkFBd0IsTUFBTSxJQUFJLElBQUk7QUFDaEQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUV0RCxZQUFNLFFBQVEsTUFBTTtBQUNwQixhQUFPLFFBQVEsSUFBSTtBQUNuQixXQUFLLFFBQVEsR0FBRztBQUNoQixZQUFNLE1BQU0sQ0FBQztBQUFBLElBQ2Y7QUFBQTtBQUFBLElBR08sa0JBQXdCO0FBQzdCLFlBQU0sTUFBTSxLQUFLLFlBQVk7QUFDN0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxJQUFJLElBQUk7QUFFZCxPQUFDLFFBQVEsUUFBUSxRQUFRLE1BQU0sRUFBRSxRQUFRLENBQUMsTUFBTSxRQUFRO0FBQ3RELGNBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFlBQUksT0FBTztBQUNYLGNBQU0sS0FBSyxJQUFJLE1BQU07QUFDckIsWUFBSSxVQUFVLGVBQWUsTUFBTSxFQUFFO0FBQ3JDLGFBQUssS0FBSyxlQUFlLE1BQU8sRUFBRTtBQUNsQyxhQUFLLEtBQUssd0JBQXdCLE1BQU0sS0FBSyxJQUFJO0FBQ2pELGFBQUssS0FBSyw2QkFBNkIsTUFBTyxLQUFLLElBQUk7QUFDdkQsWUFBSSxRQUFRLElBQUk7QUFDaEIsYUFBSyxRQUFRLEdBQUc7QUFDaEIsWUFBSSxNQUFNLEVBQUU7QUFDWixZQUFJLEtBQUssS0FBSyxJQUFJO0FBQUEsTUFDcEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssSUFBSSxRQUFRO0FBQUEsSUFDbkI7QUFBQSxFQUNGOzs7QUM5Uk8sTUFBTSxZQUFZO0FBQ2xCLE1BQU0sWUFBWTtBQUV6QixNQUFNLFNBQVMsS0FBSyxLQUFLO0FBQ3pCLE1BQU0sYUFBYSxLQUFLLEtBQUs7QUFFdEIsV0FBUyxNQUFNLEdBQVcsS0FBYSxLQUFxQjtBQUNqRSxXQUFPLElBQUksTUFBTSxNQUFNLElBQUksTUFBTSxNQUFNO0FBQUEsRUFDekM7QUFFTyxXQUFTLFFBQVEsS0FBcUI7QUFDM0MsUUFBSSxJQUFJLE1BQU07QUFDZCxRQUFJLElBQUksRUFBRyxNQUFLO0FBQ2hCLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxlQUFlLEdBQVcsR0FBbUI7QUFDM0QsUUFBSSxJQUFJLEtBQUssSUFBSSxRQUFRLENBQUMsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUN4QyxRQUFJLElBQUksSUFBSyxLQUFJLE1BQU07QUFDdkIsV0FBTztBQUFBLEVBQ1Q7QUFxQk8sTUFBTSxvQkFBTixNQUF3QjtBQUFBLElBQ3RCLFlBQVksSUFBSSxhQUFhLFlBQVksU0FBUztBQUFBLElBQ2xELFlBQVksSUFBSSxhQUFhLFlBQVksU0FBUztBQUFBLElBQ2xELG1CQUFzQyxDQUFDO0FBQUEsSUFDdkMsZ0JBQWdCO0FBQUEsSUFDaEIsbUJBQW1CO0FBQUEsSUFDbkIsZUFBZTtBQUFBLElBQ2YsUUFBUSxFQUFFLE1BQU0sT0FBTyxTQUFTLE9BQU8sT0FBTyxNQUFNO0FBQUEsSUFDcEQsa0JBQStCLEVBQUUsV0FBVyxNQUFNLGNBQWMsS0FBSyxVQUFVLElBQUk7QUFBQTtBQUFBLElBR25GLHVCQUF1QixNQUFrQixPQUF1QztBQUNyRixZQUFNLElBQUksTUFBTTtBQUNoQixhQUFPO0FBQUEsUUFDTCxXQUFXLE1BQU0sS0FBSyxhQUFhLFlBQVksTUFBTSxhQUFhLEdBQUcsTUFBTSxJQUFJO0FBQUEsUUFDL0UsY0FBYyxNQUFNLEtBQUssYUFBYSxlQUFlLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxDQUFHO0FBQUEsUUFDdEYsVUFBVSxRQUFRLEtBQUssYUFBYSxXQUFXLE1BQU0sY0FBYyxDQUFDO0FBQUEsTUFDdEU7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdPLG9CQUNMLGNBQ0EsUUFDOEU7QUFDOUUsWUFBTSxVQUFVLEtBQUssSUFBSSxhQUFhLFlBQVksT0FBTyxTQUFTLElBQUk7QUFDdEUsWUFBTSxVQUFVLEtBQUssSUFBSSxhQUFhLGVBQWUsT0FBTyxZQUFZLElBQUk7QUFDNUUsWUFBTSxXQUFXLGVBQWUsYUFBYSxVQUFVLE9BQU8sUUFBUSxJQUFJO0FBRTFFLFlBQU0sWUFBWSxNQUFNLElBQUksU0FBUyxHQUFHLENBQUM7QUFDekMsWUFBTSxZQUFZLE1BQU0sSUFBSSxTQUFTLEdBQUcsQ0FBQztBQUN6QyxZQUFNLGFBQWEsTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBRTNDLFlBQU0sT0FBTyxLQUFLLE9BQVEsWUFBWSxPQUFPLFlBQVksT0FBTyxhQUFhLFFBQVMsT0FBUSxHQUFHO0FBQ2pHLGFBQU87QUFBQSxRQUNMLE1BQU0sTUFBTSxNQUFNLEdBQUcsR0FBRztBQUFBLFFBQ3hCLE9BQU87QUFBQSxVQUNMLE1BQU0sS0FBSyxJQUFJLGFBQWEsWUFBWSxPQUFPLFNBQVMsS0FBSztBQUFBLFVBQzdELFNBQVMsS0FBSyxJQUFJLGFBQWEsZUFBZSxPQUFPLFlBQVksS0FBSztBQUFBLFVBQ3RFLE9BQU8sZUFBZSxhQUFhLFVBQVUsT0FBTyxRQUFRLEtBQUs7QUFBQSxRQUNuRTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBT08sWUFDTCxNQUNBLE9BQ0EsR0FDQSxHQUNBLEdBQ0EsZ0JBQ2dFO0FBQ2hFLFlBQU0sU0FBUyxrQkFBa0IsS0FBSztBQUN0QyxZQUFNLFlBQVksT0FBTyxZQUFZLEtBQUssSUFBSSxNQUFNLEtBQUssYUFBYSxTQUFTO0FBQy9FLFlBQU0sWUFBWSxPQUFPLFdBQVcsS0FBSyxhQUFhLFlBQVk7QUFDbEUsWUFBTSxlQUFlLE9BQU87QUFDNUIsWUFBTSxXQUFXLElBQUksTUFBTSxXQUFXLE1BQU07QUFHNUMsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLE9BQU8sS0FBSyxFQUFFO0FBQzdELFlBQU0sWUFBWSxLQUFLLEtBQUssUUFBUSxVQUFVO0FBQzlDLFlBQU0sZUFBZSxLQUFLO0FBQUEsUUFDeEIsRUFBRSxZQUFZLGNBQWMsSUFBSSxLQUFLLFFBQVEsWUFBWSxLQUFLLFFBQVE7QUFBQSxNQUN4RTtBQUNBLFlBQU0sa0JBQWtCLGVBQWU7QUFHdkMsWUFBTSxXQUFXLE9BQU8sSUFBSSxRQUFRLE1BQU0sR0FBRyxDQUFDO0FBQzlDLFlBQU0sWUFBWSxPQUFPLE9BQU8sS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUMvQyxZQUFNLGFBQWEsV0FBVztBQUU5QixVQUFJLE1BQU07QUFDVixVQUFJLFNBQVM7QUFDYixVQUFJLFNBQVM7QUFDYixVQUFJLFNBQVM7QUFHYixZQUFNLFVBQVUsSUFBSSxrQkFBa0I7QUFFdEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQzNDLGNBQU0sT0FBTyxLQUFLLE9BQU8sQ0FBQztBQUMxQixjQUFNLElBQUksS0FBSyxZQUFZLFlBQVksVUFBVTtBQUNqRCxjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSztBQUNoQyxjQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSztBQUVoQyxjQUFNLFlBQVksS0FBSyxTQUFTLElBQUksTUFBTSxJQUFJLFdBQVcsQ0FBQyxXQUFXO0FBQ3JFLGNBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxJQUFJLE9BQU8sUUFBUSxLQUFLLFFBQVEsSUFBSTtBQUVoRSxjQUFNLE1BQU0sS0FBSyxZQUFZLFlBQVksT0FBTyxrQkFBa0I7QUFDbEUsY0FBTSxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQ3RCLGNBQU0sSUFBSSxLQUFLLElBQUksR0FBRztBQUN0QixlQUFPLE1BQU07QUFDYixrQkFBVSxLQUFLLElBQUksTUFBTSxDQUFDO0FBQzFCLGtCQUFVLE1BQU07QUFDaEIsa0JBQVUsTUFBTTtBQUFBLE1BQ2xCO0FBR0EsWUFBTSxZQUFZLEtBQUssTUFBTSxRQUFRLE1BQU07QUFDM0MsWUFBTSxjQUFjLFNBQVMsT0FBTyxZQUFZLFFBQVE7QUFJeEQsWUFBTSxTQUFTLFdBQVc7QUFDMUIsWUFBTSxNQUFNLE9BQU8sT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxNQUFNLE1BQU07QUFDcEUsWUFBTSxNQUFNLEtBQUssUUFBUSxVQUFVLE9BQU8sS0FBSyxJQUFJLElBQUksTUFBTyxLQUFLLEtBQUssR0FBRztBQUUzRSxZQUFNLE1BQU0sT0FBTyxPQUFPLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSyxLQUFLLE1BQU0sTUFBTTtBQUNwRSxZQUFNLE1BQU0sS0FBSyxRQUFRLFVBQVUsT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxHQUFHO0FBRTNFLFlBQU0sTUFBTSxNQUFPLE9BQU8sS0FBSyxJQUFJLElBQUksT0FBTyxLQUFLLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFDMUUsWUFBTSxNQUFNLE1BQU0sS0FBSyxRQUFRLFVBQVUsT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssRUFBRSxHQUFHLEtBQU0sR0FBSTtBQUV4RixZQUFNLE9BQU8sSUFBSSxPQUFPLFVBQVUsTUFBTSxJQUFJLE9BQU8sVUFBVTtBQUM3RCxZQUFNLE9BQU8sSUFBSSxPQUFPLFVBQVUsTUFBTSxJQUFJLE9BQU8sVUFBVTtBQUM3RCxZQUFNLE9BQU8sSUFBSSxPQUFPLFVBQVUsTUFBTSxJQUFJLE9BQU8sVUFBVTtBQUU3RCxZQUFNLFNBQVMsT0FBTyxPQUFPLEtBQUssSUFBSSxJQUFJLE1BQU0sS0FBSyxFQUFFLEtBQUs7QUFDNUQsWUFBTSxTQUFTLE9BQU8sT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLEtBQUs7QUFDbkUsWUFBTSxTQUFTLEtBQUssTUFBTSxJQUFJLE9BQU8sT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxDQUFDLEtBQUssSUFBSTtBQUVwRixZQUFNLGNBQ0osS0FBSyxJQUFJLENBQUMsRUFBRSxJQUFJLFNBQ2hCLEtBQUssSUFBSSxDQUFDLEVBQUUsSUFBSSxTQUNoQixLQUFLLElBQUksQ0FBQyxFQUFFLElBQUk7QUFFbEIsWUFBTSxlQUFlLElBQUksa0JBQWtCO0FBQzNDLFlBQU0sYUFDSixlQUFlLE9BQU8sa0JBQWtCLE9BQU8sS0FBSyxhQUFhLElBQUksTUFBTSxXQUFXLE1BQU0sWUFBWTtBQUcxRyxZQUFNLGFBQWEsYUFBYSxlQUFlLGVBQWUsT0FBTyxPQUFPO0FBQzVFLFlBQU0sU0FBUyxNQUFNLFdBQVcsR0FBRyxJQUFJO0FBQ3ZDLFlBQU0sWUFBWTtBQUFBLFNBQ2YsTUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksY0FBYyxRQUFRLE9BQU8sT0FBTztBQUFBLFFBQy9FO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFFQSxhQUFPLEVBQUUsV0FBVyxRQUFRLGdCQUFnQjtBQUFBLElBQzlDO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1PLHdCQUNMLE1BQ0EsUUFDQSxHQUNBLEdBQ1E7QUFDUixZQUFNLFlBQVksT0FBTyxZQUFZO0FBQ3JDLFlBQU0sV0FBVyxPQUFPLFdBQVc7QUFDbkMsWUFBTSxhQUFhLE9BQVEsT0FBTyxlQUFlLElBQU87QUFFeEQsWUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLFNBQVMsTUFBTSxZQUFZLElBQUksR0FBRztBQUMxRCxZQUFNLEtBQUssS0FBSyxJQUFJLElBQUksU0FBUyxNQUFNLFlBQVksSUFBSSxNQUFNLFFBQVE7QUFDckUsWUFBTSxLQUNKLEtBQUssT0FBTyxVQUFVLElBQ2xCLE9BQU8sS0FBSyxJQUFJLElBQUksU0FBUyxNQUFNLFlBQVksSUFBSSxNQUFNLFdBQVcsR0FBRyxJQUN2RTtBQUVOLGNBQVMsS0FBSyxLQUFLLE9BQU8sT0FBTyxRQUFRLEtBQUssT0FBTyxVQUFVLElBQUksT0FBTyxNQUFPO0FBQUEsSUFDbkY7QUFBQTtBQUFBLElBR08sWUFDTCxNQUNBLGNBQ0EsT0FDQSxHQUNtQjtBQUNuQixXQUFLLGtCQUFrQixLQUFLLHVCQUF1QixNQUFNLEtBQUs7QUFDOUQsWUFBTSxXQUFXLEtBQUssb0JBQW9CLGNBQWMsS0FBSyxlQUFlO0FBQzVFLFdBQUssZUFBZSxTQUFTO0FBQzdCLFdBQUssUUFBUSxTQUFTO0FBSXRCLFVBQUksT0FBTztBQUVYLGVBQVMsTUFBTSxHQUFHLE1BQU0sV0FBVyxPQUFPO0FBQ3hDLGNBQU0sS0FBSyxNQUFNLE9BQU87QUFDeEIsY0FBTSxTQUFTLE1BQU07QUFDckIsaUJBQVMsTUFBTSxHQUFHLE1BQU0sV0FBVyxPQUFPO0FBQ3hDLGdCQUFNLEtBQUssTUFBTSxPQUFPO0FBQ3hCLGdCQUFNLFNBQVMsS0FBSyxZQUFZLE1BQU0sT0FBTyxHQUFHLEdBQUcsR0FBRyxLQUFLLGVBQWU7QUFDMUUsZ0JBQU0sTUFBTSxTQUFTO0FBQ3JCLGVBQUssVUFBVSxHQUFHLElBQUksT0FBTztBQUM3QixlQUFLLFVBQVUsR0FBRyxJQUFJLE9BQU87QUFDN0IsY0FBSSxPQUFPLFNBQVMsS0FBTSxRQUFPLE9BQU87QUFBQSxRQUMxQztBQUFBLE1BQ0Y7QUFFQSxXQUFLLGdCQUFnQjtBQUdyQixZQUFNLGFBQWdDLENBQUM7QUFDdkMsWUFBTSxTQUFTO0FBQ2YsZUFBUyxNQUFNLEdBQUcsTUFBTSxZQUFZLEdBQUcsT0FBTyxRQUFRO0FBQ3BELGlCQUFTLE1BQU0sSUFBSSxNQUFNLFlBQVksSUFBSSxPQUFPLFFBQVE7QUFDdEQsZ0JBQU0sSUFBSSxLQUFLLFVBQVUsTUFBTSxZQUFZLEdBQUc7QUFDOUMsY0FBSSxJQUFJLEtBQU07QUFHZCxjQUFJLGFBQWE7QUFDakIsbUJBQVMsS0FBSyxDQUFDLFFBQVEsTUFBTSxVQUFVLFlBQVksTUFBTSxRQUFRO0FBQy9ELHFCQUFTLEtBQUssQ0FBQyxRQUFRLE1BQU0sUUFBUSxNQUFNLFFBQVE7QUFDakQsa0JBQUksT0FBTyxLQUFLLE9BQU8sRUFBRztBQUMxQixvQkFBTSxLQUFLLE1BQU07QUFDakIsb0JBQU0sS0FBSyxNQUFNO0FBQ2pCLGtCQUFJLE1BQU0sS0FBSyxLQUFLLGFBQWEsTUFBTSxLQUFLLEtBQUssV0FBVztBQUMxRCxvQkFBSSxLQUFLLFVBQVUsS0FBSyxZQUFZLEVBQUUsSUFBSSxHQUFHO0FBQzNDLCtCQUFhO0FBQ2I7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUNBLGNBQUksWUFBWTtBQUNkLGtCQUFNLEtBQUssTUFBTSxPQUFPO0FBQ3hCLGtCQUFNLEtBQUssTUFBTSxPQUFPO0FBQ3hCLGtCQUFNLFdBQVcsT0FBTyxJQUFJLE1BQU0sSUFBSSxHQUFHLENBQUM7QUFDMUMsdUJBQVcsS0FBSztBQUFBLGNBQ2Q7QUFBQSxjQUNBO0FBQUEsY0FDQSxZQUFZO0FBQUEsY0FDWixRQUFRLFFBQVEsV0FBVztBQUFBLGNBQzNCO0FBQUEsY0FDQSxTQUFTLEtBQUs7QUFBQSxZQUNoQixDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsaUJBQVcsS0FBSyxDQUFDLEdBQUcsTUFBTSxFQUFFLGFBQWEsRUFBRSxVQUFVO0FBQ3JELFlBQU0sU0FBNEIsQ0FBQztBQUNuQyxpQkFBVyxLQUFLLFlBQVk7QUFDMUIsWUFBSSxXQUFXO0FBQ2YsbUJBQVcsS0FBSyxRQUFRO0FBQ3RCLGdCQUFNLE9BQU8sS0FBSyxNQUFNLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQ3JELGNBQUksT0FBTyxNQUFNO0FBQ2YsdUJBQVc7QUFDWDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQ0EsWUFBSSxDQUFDLFVBQVU7QUFDYixpQkFBTyxLQUFLLENBQUM7QUFDYixjQUFJLE9BQU8sVUFBVSxFQUFHO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxtQkFBbUI7QUFJeEIsWUFBTSxnQkFBZ0IsTUFBTyxhQUFhLGVBQWUsTUFBTyxJQUFJLEdBQUcsRUFBRTtBQUN6RSxZQUFNLGdCQUFnQixPQUFRLGFBQWEsWUFBWSxRQUFRLE9BQVEsSUFBSSxHQUFHLEVBQUU7QUFDaEYsWUFBTSxpQkFBaUIsS0FBSyxJQUFJLEtBQUssS0FBSyxhQUFhLFdBQVcsS0FBSyxnQkFBZ0IsWUFBWSxNQUFNLFVBQVUsQ0FBQztBQUNwSCxZQUFNLGVBQWUsT0FBUSxPQUFPLE1BQU0sS0FBTSxJQUFJLElBQUksRUFBRTtBQUMxRCxZQUFNLGFBQWEsS0FBSyxlQUFlO0FBQ3ZDLFlBQU0sVUFDSixnQkFBZ0IsT0FBTyxPQUFPLGVBQzdCLGdCQUFnQixnQkFBZ0IsbUJBQW1CLE9BQU8sT0FBTztBQUNwRSxXQUFLLG1CQUFtQixLQUFLLE1BQU0sTUFBTSxTQUFTLEdBQUcsRUFBRSxDQUFDO0FBRXhELGFBQU87QUFBQSxRQUNMLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLGtCQUFrQixLQUFLO0FBQUEsUUFDdkIsZUFBZSxLQUFLO0FBQUEsUUFDcEIsa0JBQWtCLEtBQUs7QUFBQSxRQUN2QixpQkFBaUIsS0FBSztBQUFBLFFBQ3RCLGNBQWMsS0FBSztBQUFBLFFBQ25CLE9BQU8sS0FBSztBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdPLGdCQUFnQixHQUFXLEdBQW1CO0FBQ25ELFlBQU0sS0FBSyxNQUFNLElBQUksWUFBWSxLQUFLLEdBQUcsWUFBWSxLQUFLO0FBQzFELFlBQU0sS0FBSyxNQUFNLElBQUksWUFBWSxLQUFLLEdBQUcsWUFBWSxLQUFLO0FBQzFELFlBQU0sS0FBSyxLQUFLLE1BQU0sRUFBRTtBQUN4QixZQUFNLEtBQUssS0FBSyxNQUFNLEVBQUU7QUFDeEIsWUFBTSxLQUFLLEtBQUs7QUFDaEIsWUFBTSxLQUFLLEtBQUs7QUFFaEIsWUFBTSxNQUFNLEtBQUssWUFBWTtBQUM3QixZQUFNLE1BQU0sS0FBSyxVQUFVLEdBQUc7QUFDOUIsWUFBTSxNQUFNLEtBQUssVUFBVSxNQUFNLENBQUM7QUFDbEMsWUFBTSxNQUFNLEtBQUssVUFBVSxNQUFNLFNBQVM7QUFDMUMsWUFBTSxNQUFNLEtBQUssVUFBVSxNQUFNLFlBQVksQ0FBQztBQUU5QyxZQUFNLE1BQU0sT0FBTyxNQUFNLE9BQU87QUFDaEMsWUFBTSxNQUFNLE9BQU8sTUFBTSxPQUFPO0FBQ2hDLGFBQU8sT0FBTyxNQUFNLE9BQU87QUFBQSxJQUM3QjtBQUFBO0FBQUEsSUFHTyxTQUNMLE1BQ0EsVUFDQSxJQUNBLGlCQU1BO0FBQ0EsWUFBTSxTQUFTO0FBQUEsUUFDYixjQUFjO0FBQUEsUUFDZCxhQUFhO0FBQUEsUUFDYixlQUFlO0FBQUEsUUFDZixVQUFVO0FBQUEsTUFDWjtBQUVBLFVBQUksS0FBSyxXQUFXLEtBQUssVUFBVyxRQUFPO0FBRTNDLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsWUFBSSxZQUFZLEtBQUssYUFBYTtBQUNoQyxlQUFLLFdBQVc7QUFDaEIsaUJBQU8sZUFBZTtBQUFBLFFBQ3hCLE9BQU87QUFDTCxpQkFBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBR0EsVUFBSSxVQUFVLEtBQUs7QUFDbkIsVUFBSSxVQUFVLEtBQUs7QUFDbkIsVUFBSSxnQkFBZ0I7QUFDcEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFVBQVUsUUFBUSxLQUFLO0FBQzlDLFlBQUksQ0FBQyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVM7QUFDOUIsb0JBQVUsS0FBSyxVQUFVLENBQUMsRUFBRTtBQUM1QixvQkFBVSxLQUFLLFVBQVUsQ0FBQyxFQUFFO0FBQzVCLDBCQUFnQjtBQUNoQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsWUFBTSxLQUFLLFVBQVUsS0FBSztBQUMxQixZQUFNLEtBQUssVUFBVSxLQUFLO0FBQzFCLFlBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBRTlCLFlBQU0sV0FBVyxLQUFLLFFBQVEsa0JBQWtCO0FBQ2hELFVBQUksUUFBUSxLQUFLLElBQUksT0FBTyxRQUFRLEdBQUc7QUFDckMsWUFBSSxpQkFBaUIsR0FBRztBQUN0QixlQUFLLFVBQVUsYUFBYSxFQUFFLFVBQVU7QUFBQSxRQUMxQyxPQUFPO0FBQ0wsZUFBSyxJQUFJLEtBQUs7QUFDZCxlQUFLLElBQUksS0FBSztBQUNkLGVBQUssVUFBVTtBQUNmLGlCQUFPLGNBQWM7QUFDckIsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRixPQUFPO0FBQ0wsY0FBTSxpQkFBaUIsS0FBSyxNQUFNLElBQUksRUFBRTtBQUV4QyxZQUFJLE9BQU8saUJBQWlCLEtBQUs7QUFDakMsZUFBTyxPQUFPLEtBQUssR0FBSSxTQUFRO0FBQy9CLGVBQU8sT0FBTyxDQUFDLEtBQUssR0FBSSxTQUFRO0FBQ2hDLGFBQUssV0FBVyxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRztBQUUzQyxhQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssUUFBUTtBQUNoRCxhQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssUUFBUTtBQUNoRCxhQUFLLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJO0FBQ2hELGFBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUk7QUFBQSxNQUNsRDtBQUdBLFVBQ0UsS0FBSyxVQUFVLFdBQVcsS0FDMUIsS0FBSztBQUFBLFFBQ0gsS0FBSyxJQUFJLEtBQUssVUFBVSxLQUFLLFVBQVUsU0FBUyxDQUFDLEVBQUU7QUFBQSxRQUNuRCxLQUFLLElBQUksS0FBSyxVQUFVLEtBQUssVUFBVSxTQUFTLENBQUMsRUFBRTtBQUFBLE1BQ3JELElBQUksT0FDSjtBQUNBLGFBQUssVUFBVSxLQUFLLEVBQUUsR0FBRyxLQUFLLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFDcEQsWUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFJLE1BQUssVUFBVSxNQUFNO0FBQUEsTUFDdkQ7QUFDQSxlQUFTLElBQUksS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNuRCxhQUFLLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFDekIsWUFBSSxLQUFLLFVBQVUsQ0FBQyxFQUFFLE1BQU0sSUFBSyxNQUFLLFVBQVUsT0FBTyxHQUFHLENBQUM7QUFBQSxNQUM3RDtBQUdBLFlBQU0sWUFBWSxLQUFLLGdCQUFnQixLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3JELFdBQUssb0JBQW9CO0FBQ3pCLFVBQUksWUFBWSxLQUFLLG9CQUFvQjtBQUN2QyxhQUFLLHFCQUFxQjtBQUFBLE1BQzVCO0FBR0EsWUFBTSxXQUFXLEtBQUssSUFBSSxTQUFTLEtBQUssSUFBSTtBQUM1QyxVQUFJLENBQUMsVUFBVTtBQUNiLFlBQUksYUFBYSxJQUFNO0FBRXJCLGVBQUssYUFBYSxNQUFNLEtBQUssYUFBYSxLQUFLLElBQUksR0FBRyxHQUFHO0FBQ3pELGVBQUssZ0JBQWdCO0FBQ3JCLGlCQUFPLFdBQVc7QUFBQSxRQUNwQixXQUFXLGFBQWEsTUFBTTtBQUU1QixnQkFBTSxVQUFVLFlBQVksUUFBUTtBQUNwQyxlQUFLLGFBQWEsTUFBTSxLQUFLLGNBQWMsS0FBSyxTQUFTLE1BQU0sSUFBSSxHQUFHLEdBQUc7QUFDekUsZUFBSyxnQkFBZ0I7QUFDckIsaUJBQU8sV0FBVztBQUFBLFFBQ3BCLFdBQVcsYUFBYSxNQUFNO0FBRTVCLGVBQUssYUFBYSxNQUFNLEtBQUssYUFBYSxNQUFNLElBQUksR0FBRyxHQUFHO0FBQUEsUUFDNUQsT0FBTztBQUVMLGVBQUssYUFBYSxNQUFNLEtBQUssYUFBYSxNQUFNLElBQUksR0FBRyxHQUFHO0FBQUEsUUFDNUQ7QUFFQSxZQUFJLEtBQUssY0FBYyxLQUFLO0FBQzFCLGVBQUssWUFBWTtBQUNqQixpQkFBTyxnQkFBZ0I7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFFQSxhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7OztBQ2xjTyxNQUFNLHVCQUFOLE1BQTJCO0FBQUEsSUFDeEI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRVIsY0FBYztBQUNaLFdBQUssWUFBWSxTQUFTLGNBQWMsUUFBUTtBQUNoRCxXQUFLLFVBQVUsUUFBUTtBQUN2QixXQUFLLFVBQVUsU0FBUztBQUN4QixZQUFNLE1BQU0sS0FBSyxVQUFVLFdBQVcsSUFBSTtBQUMxQyxVQUFJLENBQUMsSUFBSyxPQUFNLElBQUksTUFBTSx1Q0FBdUM7QUFDakUsV0FBSyxTQUFTO0FBQ2QsV0FBSyxVQUFVLElBQUksZ0JBQWdCLFdBQVcsU0FBUztBQUFBLElBQ3pEO0FBQUE7QUFBQSxJQUdPLFdBQ0wsUUFDQSxLQUNBLFNBQ0EsT0FDTTtBQUNOLFlBQU0sSUFBSSxPQUFPO0FBQ2pCLFlBQU0sSUFBSSxPQUFPO0FBQ2pCLFVBQUksS0FBSyxLQUFLLEtBQUssRUFBRztBQUV0QixVQUFJLEtBQUs7QUFHVCxVQUFJLE1BQU0sYUFBYSxHQUFHO0FBQ3hCLGNBQU0sTUFBTSxNQUFNLGlCQUFpQixNQUFNO0FBQ3pDLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ25DLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ25DLFlBQUksVUFBVSxJQUFJLEVBQUU7QUFBQSxNQUN0QjtBQUdBLFdBQUssaUJBQWlCLE9BQU87QUFDN0IsVUFBSSx3QkFBd0I7QUFDNUIsVUFBSSxVQUFVLEtBQUssV0FBVyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBR3hDLFdBQUssbUJBQW1CLEtBQUssR0FBRyxHQUFHLE1BQU0sSUFBSTtBQUc3QyxXQUFLLHVCQUF1QixLQUFLLEdBQUcsR0FBRyxPQUFPO0FBRzlDLFdBQUssdUJBQXVCLEtBQUssR0FBRyxHQUFHLE1BQU0sTUFBTSxNQUFNLE9BQU8sTUFBTSxJQUFJO0FBRzFFLFdBQUssVUFBVSxLQUFLLEdBQUcsR0FBRyxNQUFNLE9BQU8sTUFBTSxJQUFJO0FBR2pELFdBQUssVUFBVSxLQUFLLEdBQUcsR0FBRyxNQUFNLE1BQU0sUUFBUSxjQUFjLE1BQU0sSUFBSTtBQUd0RSxXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixNQUFNO0FBQUEsTUFDUjtBQUdBLFdBQUssdUJBQXVCLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFHNUMsV0FBSyxVQUFVLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFHL0IsV0FBSyxjQUFjLEtBQUssR0FBRyxHQUFHLE1BQU0sU0FBUztBQUc3QyxVQUFJLE1BQU0sTUFBTSxZQUFZLE1BQU07QUFDaEMsYUFBSyxzQkFBc0IsS0FBSyxHQUFHLEdBQUcsTUFBTSxPQUFPLE1BQU0sSUFBSTtBQUFBLE1BQy9EO0FBR0EsVUFBSSxNQUFNLGdCQUFnQixNQUFNO0FBQzlCLFlBQUksWUFBWSxxQkFBcUIsTUFBTSxNQUFNLGdCQUFnQixNQUFNLEdBQUcsSUFBSSxDQUFDO0FBQy9FLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekI7QUFHQSxZQUFNLE1BQU0sSUFBSSxxQkFBcUIsSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksTUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSSxJQUFJO0FBQ3JILFVBQUksYUFBYSxHQUFHLGVBQWU7QUFDbkMsVUFBSSxhQUFhLEdBQUcsbUJBQW1CO0FBQ3ZDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUV2QixVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxpQkFBaUIsU0FBa0M7QUFDekQsWUFBTSxPQUFPLEtBQUssUUFBUTtBQUMxQixZQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFNLE9BQU8sUUFBUTtBQUVyQixlQUFTLElBQUksR0FBRyxJQUFJLFlBQVksV0FBVyxLQUFLO0FBQzlDLGNBQU0sSUFBSSxLQUFLLENBQUM7QUFDaEIsY0FBTSxJQUFJLEtBQUssQ0FBQztBQUNoQixjQUFNLGFBQWEsSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBRWpELFlBQUksSUFBSTtBQUNSLFlBQUksSUFBSTtBQUNSLFlBQUksSUFBSTtBQUVSLFlBQUksSUFBSSxJQUFJO0FBQ1YsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBSSxJQUFJLElBQUk7QUFDWixjQUFJLEtBQUssSUFBSTtBQUNiLGNBQUksS0FBSyxJQUFJO0FBQUEsUUFDZixXQUFXLElBQUksSUFBSTtBQUNqQixnQkFBTSxLQUFLLElBQUksTUFBTTtBQUNyQixjQUFJLElBQUksSUFBSTtBQUNaLGNBQUksS0FBSyxJQUFJO0FBQ2IsY0FBSSxLQUFLLElBQUk7QUFBQSxRQUNmLFdBQVcsSUFBSSxJQUFJO0FBQ2pCLGdCQUFNLEtBQUssSUFBSSxNQUFNO0FBQ3JCLGNBQUksS0FBSyxJQUFJO0FBQ2IsY0FBSSxLQUFLLElBQUk7QUFDYixjQUFJLE1BQU0sSUFBSTtBQUFBLFFBQ2hCLFdBQVcsSUFBSSxJQUFJO0FBQ2pCLGdCQUFNLEtBQUssSUFBSSxNQUFNO0FBQ3JCLGNBQUksTUFBTSxJQUFJO0FBQ2QsY0FBSSxNQUFNLElBQUk7QUFDZCxjQUFJLEtBQUssSUFBSTtBQUFBLFFBQ2YsT0FBTztBQUNMLGdCQUFNLElBQUksT0FBTyxJQUFJLE1BQU0sR0FBRyxHQUFHLENBQUM7QUFDbEMsY0FBSSxNQUFNLElBQUk7QUFDZCxjQUFJLEtBQUssSUFBSTtBQUNiLGNBQUksS0FBSyxJQUFJO0FBQUEsUUFDZjtBQUdBLGNBQU0sS0FBSyxhQUFhO0FBQ3hCLGNBQU0sSUFBSSxJQUFJO0FBQ2QsYUFBSyxDQUFDLElBQUksTUFBTSxJQUFJLEtBQUssS0FBSyxHQUFHLEdBQUc7QUFDcEMsYUFBSyxJQUFJLENBQUMsSUFBSSxNQUFNLElBQUksS0FBSyxLQUFLLEdBQUcsR0FBRztBQUN4QyxhQUFLLElBQUksQ0FBQyxJQUFJLE1BQU0sSUFBSSxLQUFLLEtBQUssR0FBRyxHQUFHO0FBQ3hDLGFBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxNQUNoQjtBQUVBLFdBQUssT0FBTyxhQUFhLEtBQUssU0FBUyxHQUFHLENBQUM7QUFBQSxJQUM3QztBQUFBLElBRVEsbUJBQ04sS0FDQSxHQUNBLEdBQ0EsTUFDTTtBQUNOLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUViLFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsY0FBTSxJQUFJLEtBQUssTUFBTyxJQUFJLE9BQVEsQ0FBQyxJQUFJO0FBQ3ZDLFlBQUksT0FBTyxHQUFHLENBQUM7QUFDZixZQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDakI7QUFDQSxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixjQUFNLElBQUksS0FBSyxNQUFPLElBQUksT0FBUSxDQUFDLElBQUk7QUFDdkMsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxNQUNqQjtBQUNBLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFVBQVU7QUFDZCxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSyxHQUFHO0FBQ2hDLGNBQU0sSUFBSyxJQUFJLE9BQVE7QUFDdkIsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLLEdBQUc7QUFDaEMsZ0JBQU0sSUFBSyxJQUFJLE9BQVE7QUFDdkIsY0FBSSxPQUFPLElBQUksR0FBRyxDQUFDO0FBQ25CLGNBQUksT0FBTyxJQUFJLEdBQUcsQ0FBQztBQUNuQixjQUFJLE9BQU8sR0FBRyxJQUFJLENBQUM7QUFDbkIsY0FBSSxPQUFPLEdBQUcsSUFBSSxDQUFDO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxPQUFPO0FBR1gsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxTQUFTLEdBQUcsS0FBSyxRQUFRLEtBQUssS0FBSyxRQUFRLHFCQUFrQixJQUFJLElBQUksSUFBSSxDQUFDO0FBQUEsSUFDaEY7QUFBQSxJQUVRLHVCQUNOLEtBQ0EsR0FDQSxHQUNBLFNBQ007QUFDTixZQUFNLFdBQVc7QUFDakIsWUFBTSxhQUFhO0FBQ25CLFlBQU0sT0FBTyxRQUFRO0FBQ3JCLFlBQU0sT0FBTyxRQUFRO0FBRXJCLFVBQUksVUFBVTtBQUNkLFVBQUksV0FBVztBQUVmLGVBQVMsS0FBSyxHQUFHLEtBQUssVUFBVSxNQUFNO0FBQ3BDLGNBQU0sS0FBSyxLQUFLO0FBQ2hCLGNBQU0sT0FBTyxNQUFNLEtBQUssTUFBTSxLQUFLLFNBQVMsR0FBRyxHQUFHLFlBQVksQ0FBQztBQUMvRCxjQUFNLFFBQVEsS0FBSztBQUduQixpQkFBUyxLQUFLLEdBQUcsS0FBSyxhQUFhLEdBQUcsTUFBTTtBQUMxQyxnQkFBTSxNQUFNLE1BQU0sYUFBYTtBQUMvQixnQkFBTSxPQUFPLEtBQUssTUFBTSxhQUFhO0FBQ3JDLGdCQUFNLFFBQVEsTUFBTSxLQUFLLE1BQU0sT0FBTyxZQUFZLEVBQUUsR0FBRyxHQUFHLFlBQVksQ0FBQztBQUN2RSxnQkFBTSxRQUFRLE1BQU0sS0FBSyxNQUFNLE9BQU8sWUFBWSxFQUFFLEdBQUcsR0FBRyxZQUFZLENBQUM7QUFFdkUsZ0JBQU0sT0FBTyxPQUFPLFlBQVk7QUFDaEMsZ0JBQU0sT0FBTyxPQUFPLFlBQVk7QUFDaEMsZ0JBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSztBQUN6QyxjQUFJLE9BQU8sSUFBSztBQUVoQixnQkFBTSxRQUFRLENBQUMsTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQ2pELGdCQUFNLFFBQVEsQ0FBQyxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssRUFBRSxLQUFLLElBQUk7QUFFakQsY0FBSTtBQUNKLGNBQUksS0FBSztBQUNULGNBQUksUUFBUSxNQUFNO0FBQ2hCLHFCQUFTO0FBQ1QsaUJBQUs7QUFBQSxVQUNQLFdBQVcsUUFBUSxJQUFNO0FBQ3ZCLHFCQUFTO0FBQ1QsaUJBQUs7QUFBQSxVQUNQLFdBQVcsUUFBUSxNQUFNO0FBQ3ZCLHFCQUFTO0FBQ1QsaUJBQUs7QUFBQSxVQUNQLE9BQU87QUFDTCxxQkFBUztBQUNULGlCQUFLO0FBQUEsVUFDUDtBQUVBLGNBQUksY0FBYztBQUNsQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLE1BQU0sR0FBRyxRQUFRLEtBQUs7QUFDakMsY0FBSSxPQUFPLE1BQU0sR0FBRyxRQUFRLEtBQUs7QUFDakMsY0FBSSxPQUFPO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFDTixLQUNBLEdBQ0EsR0FDQSxNQUNBLE9BQ0EsTUFDTTtBQUNOLFlBQU0sUUFBUSxLQUFLLFFBQVEsUUFBUSxNQUFNLGdCQUFnQixNQUFNO0FBQy9ELFlBQU0sV0FBVyxLQUFLLFFBQVEsVUFBVSxLQUFLLFFBQVEsWUFBWSxRQUFRO0FBQ3pFLFlBQU0sV0FBVyxLQUFLLFFBQVEsVUFBVSxLQUFLLFFBQVEsWUFBWSxRQUFRO0FBR3pFLFlBQU0sT0FBTyxJQUFJLHFCQUFxQixHQUFHLFNBQVMsR0FBRyxPQUFPO0FBQzVELFdBQUssYUFBYSxHQUFHLHNCQUFzQjtBQUMzQyxXQUFLLGFBQWEsS0FBSywwQkFBMEI7QUFDakQsV0FBSyxhQUFhLEdBQUcsc0JBQXNCO0FBQzNDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsSUFBSSxNQUFNLFNBQVMsSUFBSSxNQUFNLFVBQVUsT0FBTztBQUczRCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sUUFBUyxRQUFRLFFBQVEsUUFBUSxTQUFVO0FBRWpELGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQU0sS0FBSyxLQUFLLFFBQVEsV0FBVyxJQUFJLEtBQUssS0FBSyxRQUFRLFlBQVk7QUFDckUsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQUksS0FBSyxRQUFTLElBQUksT0FBTyxRQUFRLEtBQUssSUFBSztBQUMvQyxnQkFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJLEtBQUssTUFBTSxPQUFPLE9BQU8sS0FBSyxFQUFFO0FBQ2pFLGdCQUFNLEtBQUssS0FBSztBQUNoQixnQkFBTSxNQUFNLEtBQUssV0FBVztBQUU1QixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFDdEIsY0FBSSxPQUFPLEtBQUssR0FBRyxFQUFFO0FBQ3JCLGNBQUksT0FBTyxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3pCLGNBQUksT0FBTyxLQUFLLEdBQUcsRUFBRTtBQUNyQixjQUFJLE9BQU8sS0FBSyxHQUFHLEtBQUssQ0FBQztBQUN6QixjQUFJLE9BQU87QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFVBQ04sS0FDQSxHQUNBLEdBQ0EsT0FDQSxNQUNNO0FBQ04sWUFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksT0FBTyxDQUFHO0FBRzdDLFlBQU0sV0FBVyxJQUFJLHFCQUFxQixHQUFHLEdBQUcsSUFBSSxNQUFNLENBQUM7QUFDM0QsZUFBUyxhQUFhLEdBQUcsMEJBQTBCO0FBQ25ELGVBQVMsYUFBYSxHQUFHLHVCQUF1QjtBQUNoRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsR0FBRyxJQUFJLE1BQU0sQ0FBQztBQUc5QixZQUFNLFdBQVcsSUFBSSxxQkFBcUIsSUFBSSxNQUFNLEdBQUcsR0FBRyxDQUFDO0FBQzNELGVBQVMsYUFBYSxHQUFHLHVCQUF1QjtBQUNoRCxlQUFTLGFBQWEsR0FBRyxzQkFBc0IsT0FBTyxRQUFRLElBQUksR0FBRztBQUNyRSxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLElBQUksTUFBTSxHQUFHLElBQUksTUFBTSxDQUFDO0FBR3JDLFVBQUksS0FBSztBQUNULFVBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksT0FBTyxFQUFFO0FBQ3hCLFVBQUksT0FBTyxJQUFJLE9BQU8sSUFBSSxFQUFFO0FBQzVCLFVBQUksT0FBTztBQUVYLFVBQUksY0FBYztBQUNsQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxPQUFPLEVBQUU7QUFDeEIsVUFBSSxPQUFPLElBQUksT0FBTyxJQUFJLEVBQUU7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBR1osaUJBQVcsUUFBUSxPQUFPO0FBQ3hCLGNBQU0sS0FBSyxLQUFLLFFBQVE7QUFDeEIsY0FBTSxLQUFLLEtBQUssUUFBUTtBQUN4QixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWMsS0FBSyxVQUFVLFlBQVksS0FBSztBQUNsRCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLFFBQVEsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzlDLFlBQUksT0FBTztBQUVYLFlBQUksWUFBWSxLQUFLLFVBQVUsNkJBQTZCO0FBQzVELFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pDLFlBQUksS0FBSztBQUdULFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxlQUFlO0FBQ25CLFlBQUksU0FBUyxLQUFLLFVBQVUsV0FBVyxRQUFRLEtBQUssSUFBSSxFQUFFO0FBQzFELFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUNOLEtBQ0EsR0FDQSxHQUNBLE1BQ0EsY0FDQSxNQUNNO0FBQ04sWUFBTSxTQUFTLGdCQUFnQjtBQUMvQixlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxRQUFRLEtBQUs7QUFDMUMsY0FBTSxPQUFPLEtBQUssTUFBTSxDQUFDO0FBQ3pCLGNBQU0sS0FBSyxLQUFLLElBQUk7QUFDcEIsY0FBTSxLQUFLLEtBQUssSUFBSTtBQUNwQixjQUFNLFFBQVEsT0FBTyxNQUFNLElBQUksUUFBUTtBQUd2QyxZQUFJLGNBQWMsU0FDZCx1QkFBdUIsSUFBSSxRQUFRLElBQUksTUFDdkMsdUJBQXVCLElBQUksUUFBUSxHQUFJO0FBQzNDLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsWUFBSSxPQUFPO0FBR1gsWUFBSSxZQUFZLFNBQVMsWUFBWTtBQUNyQyxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxLQUFLLENBQUM7QUFDckIsWUFBSSxPQUFPLEtBQUssR0FBRyxFQUFFO0FBQ3JCLFlBQUksT0FBTyxJQUFJLEtBQUssQ0FBQztBQUNyQixZQUFJLE9BQU8sS0FBSyxHQUFHLEVBQUU7QUFDckIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxLQUFLO0FBRVQsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxTQUFTLEtBQUssT0FBTyxJQUFJLEtBQUssQ0FBQztBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQ04sS0FDQSxHQUNBLEdBQ0EsT0FDQSxjQUNBLE1BQ007QUFFTixZQUFNLFdBQVcsTUFBTSxlQUFlLEtBQUssTUFBTSxDQUFDO0FBRWxELGlCQUFXLE1BQU0sT0FBTztBQUN0QixjQUFNLEtBQUssR0FBRyxJQUFJO0FBQ2xCLGNBQU0sS0FBSyxHQUFHLElBQUk7QUFDbEIsY0FBTSxRQUFRLEdBQUcsU0FBUyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUk7QUFDM0MsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksUUFBUSxHQUFHLFVBQVUsSUFBTSxJQUFJO0FBRWxFLFlBQUksS0FBSztBQUNULGNBQU0sYUFBYSxNQUFPLE9BQU8sYUFBYSxHQUFHLFVBQVUsSUFBSTtBQUMvRCxjQUFNLFFBQVEsR0FBRyxVQUFVLGdCQUFnQjtBQUczQyxjQUFNLE9BQU8sSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUNyRSxhQUFLLGFBQWEsR0FBRyxRQUFRLEtBQUssS0FBSyxZQUFZLElBQUksR0FBRztBQUMxRCxhQUFLLGFBQWEsTUFBTSxRQUFRLEtBQUssS0FBSyxZQUFZLElBQUksR0FBRztBQUM3RCxhQUFLLGFBQWEsR0FBRyxRQUFRLEtBQUssTUFBTTtBQUN4QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxRQUFRLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM1QyxZQUFJLEtBQUs7QUFHVCxZQUFJLGNBQWMsUUFBUSxLQUFLLEtBQUssYUFBYSxPQUFPLFFBQVEsS0FBSztBQUNyRSxZQUFJLFlBQVksR0FBRyxVQUFVLElBQU07QUFDbkMsWUFBSSxZQUFZLEdBQUcsVUFBVSxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDNUMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxTQUFTLE9BQU8sUUFBUSxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0QsWUFBSSxPQUFPO0FBR1gsWUFBSSxnQkFBZ0IsSUFBSTtBQUN0QixjQUFJLFlBQVksQ0FBQyxDQUFDO0FBQ2xCLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sS0FBSyxHQUFHLEVBQUU7QUFDckIsY0FBSSxPQUFPLEtBQUssR0FBRyxFQUFFO0FBQ3JCLGNBQUksT0FBTyxJQUFJLEtBQUssQ0FBQztBQUNyQixjQUFJLE9BQU8sSUFBSSxLQUFLLENBQUM7QUFDckIsY0FBSSxPQUFPO0FBR1gsZ0JBQU0sUUFBUSxHQUFHLFVBQ2IsR0FBRyxHQUFHLFdBQVcsUUFBUSxDQUFDLENBQUMsWUFDM0IsR0FBRyxHQUFHLFdBQVcsUUFBUSxDQUFDLENBQUM7QUFDL0IsY0FBSSxPQUFPO0FBQ1gsZ0JBQU0sS0FBSyxJQUFJLFlBQVksS0FBSyxFQUFFO0FBQ2xDLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUk7QUFDekIsZ0JBQU0sS0FBSyxLQUFLLFFBQVE7QUFFeEIsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxJQUFJLEtBQUssR0FBRyxLQUFLLElBQUksRUFBRTtBQUNwQyxjQUFJLGNBQWMsUUFBUSxLQUFLLEtBQUssWUFBWSxHQUFHO0FBQ25ELGNBQUksWUFBWTtBQUNoQixjQUFJLFdBQVcsSUFBSSxLQUFLLEdBQUcsS0FBSyxJQUFJLEVBQUU7QUFFdEMsY0FBSSxZQUFZLEdBQUcsVUFBVSxZQUFZO0FBQ3pDLGNBQUksWUFBWTtBQUNoQixjQUFJLGVBQWU7QUFDbkIsY0FBSSxTQUFTLE9BQU8sSUFBSSxFQUFFO0FBQUEsUUFDNUI7QUFFQSxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQ04sS0FDQSxHQUNBLEdBQ0EsT0FDTTtBQUNOLGlCQUFXLFFBQVEsTUFBTSxPQUFPO0FBQzlCLFlBQUksS0FBSyxXQUFXLEtBQUssVUFBVztBQUNwQyxjQUFNLGFBQWEsS0FBSyxPQUFPLE1BQU07QUFFckMsWUFBSSxLQUFLO0FBRVQsWUFBSSxjQUFjLGFBQWEsS0FBSyxRQUFRO0FBQzVDLFlBQUksWUFBWSxhQUFhLE1BQU07QUFDbkMsWUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxDQUFDO0FBQ2pDLG1CQUFXLE1BQU0sS0FBSyxXQUFXO0FBQy9CLGNBQUksQ0FBQyxHQUFHLFNBQVM7QUFDZixnQkFBSSxPQUFPLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxDQUFDO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQ0EsWUFBSSxPQUFPLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBQ3pDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWSxDQUFDLENBQUM7QUFHbEIsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxVQUFVLFFBQVEsS0FBSztBQUM5QyxnQkFBTSxLQUFLLEtBQUssVUFBVSxDQUFDO0FBQzNCLGNBQUksR0FBRyxRQUFTO0FBRWhCLGdCQUFNLEtBQUssR0FBRyxJQUFJO0FBQ2xCLGdCQUFNLEtBQUssR0FBRyxJQUFJO0FBQ2xCLGdCQUFNLFNBQ0osTUFBTSxrQkFBa0IsV0FBVyxLQUFLLE1BQ3hDLE1BQU0sa0JBQWtCLFlBQVk7QUFDdEMsZ0JBQU0sVUFDSixNQUFNLGVBQWUsV0FBVyxLQUFLLE1BQ3JDLE1BQU0sZUFBZSxZQUFZO0FBRW5DLGdCQUFNLElBQUksU0FBUyxLQUFLLFVBQVUsTUFBTSxhQUFhLElBQUk7QUFHekQsY0FBSSxZQUFZLFNBQ1osNkJBQ0EsYUFDRSw2QkFDQTtBQUNOLGNBQUksVUFBVTtBQUNkLGNBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDckMsY0FBSSxLQUFLO0FBR1QsY0FBSSxZQUFZO0FBQ2hCLGNBQUksY0FBYyxVQUFVLFVBQVUsWUFBWSxLQUFLO0FBQ3ZELGNBQUksWUFBWSxTQUFTLE1BQU07QUFDL0IsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDakMsY0FBSSxLQUFLO0FBQ1QsY0FBSSxPQUFPO0FBR1gsY0FBSSxZQUFZLEtBQUs7QUFDckIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsY0FBSSxLQUFLO0FBRVQsY0FBSSxZQUFZO0FBQ2QsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFlBQVk7QUFDaEIsZ0JBQUksWUFBWTtBQUNoQixnQkFBSSxlQUFlO0FBQ25CLGdCQUFJLFNBQVMsSUFBSSxJQUFJLENBQUMsSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQUEsVUFDMUM7QUFBQSxRQUNGO0FBQ0EsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLFVBQ04sS0FDQSxHQUNBLEdBQ0EsT0FDTTtBQUNOLGlCQUFXLFFBQVEsTUFBTSxPQUFPO0FBQzlCLFlBQUksS0FBSyxhQUFhLEtBQUssUUFBUztBQUVwQyxjQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3BCLGNBQU0sS0FBSyxLQUFLLElBQUk7QUFDcEIsY0FBTSxhQUFhLEtBQUssT0FBTyxNQUFNO0FBR3JDLFlBQUksS0FBSyxVQUFVLFNBQVMsR0FBRztBQUM3QixjQUFJLEtBQUs7QUFDVCxtQkFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFVBQVUsUUFBUSxLQUFLO0FBQzlDLGtCQUFNLEtBQUssS0FBSyxVQUFVLElBQUksQ0FBQztBQUMvQixrQkFBTSxLQUFLLEtBQUssVUFBVSxDQUFDO0FBQzNCLGtCQUFNLFFBQVEsTUFBTSxJQUFJLEdBQUcsTUFBTSxLQUFLLEdBQUcsQ0FBQyxJQUFJO0FBQzlDLGdCQUFJLGNBQWMsdUJBQXVCLEtBQUs7QUFDOUMsZ0JBQUksWUFBWSxNQUFPLElBQUksS0FBSyxVQUFVLFNBQVU7QUFDcEQsZ0JBQUksVUFBVTtBQUNkLGdCQUFJLE9BQU8sR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLENBQUM7QUFDN0IsZ0JBQUksT0FBTyxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUM3QixnQkFBSSxPQUFPO0FBQUEsVUFDYjtBQUNBLGNBQUksUUFBUTtBQUFBLFFBQ2Q7QUFFQSxZQUFJLEtBQUs7QUFDVCxZQUFJLFVBQVUsSUFBSSxFQUFFO0FBR3BCLFlBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsZ0JBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLGNBQWMsTUFBTSxRQUFRO0FBQzVELGNBQUksT0FBTztBQUNYLGNBQUksWUFBWTtBQUNoQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxlQUFlO0FBQ25CLGNBQUksU0FBUyxLQUFLLE9BQU8sUUFBUSxDQUFDLENBQUMsS0FBSyxJQUFJLENBQUM7QUFBQSxRQUMvQztBQUdBLFlBQUksWUFBWTtBQUNkLGNBQUksY0FBYztBQUNsQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDaEMsY0FBSSxPQUFPO0FBQUEsUUFDYjtBQUdBLFlBQUksS0FBSyxhQUFhLEdBQUc7QUFDdkIsZ0JBQU0sY0FBYyxNQUFNLEtBQUssYUFBYSxLQUFLLEdBQUcsQ0FBQztBQUNyRCxjQUFJLGNBQ0YsY0FBYyxPQUFPLFlBQVksY0FBYyxNQUFNLFlBQVk7QUFDbkUsY0FBSSxZQUFZO0FBQ2hCLGNBQUksVUFBVTtBQUNkLGNBQUksSUFBSSxHQUFHLEdBQUcsSUFBSSxDQUFDLEtBQUssS0FBSyxHQUFHLENBQUMsS0FBSyxLQUFLLElBQUksY0FBYyxLQUFLLEtBQUssQ0FBQztBQUN4RSxjQUFJLE9BQU87QUFBQSxRQUNiO0FBR0EsWUFBSSxPQUFPLEtBQUssT0FBTztBQUd2QixZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjLEtBQUssYUFBYSxLQUFLLFlBQVksS0FBSztBQUMxRCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksQ0FBQztBQUNoQixZQUFJLE9BQU8sR0FBRyxFQUFFO0FBQ2hCLFlBQUksT0FBTyxLQUFLLEVBQUU7QUFDbEIsWUFBSSxPQUFPLEtBQUssRUFBRTtBQUNsQixZQUFJLE9BQU8sS0FBSyxDQUFDO0FBQ2pCLFlBQUksT0FBTyxLQUFLLENBQUM7QUFDakIsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksVUFBVTtBQUNkLFlBQUksS0FBSztBQUNULFlBQUksT0FBTztBQUdYLFlBQUksWUFBWSxLQUFLO0FBQ3JCLFlBQUksY0FBYztBQUNsQixZQUFJLFNBQVMsSUFBSSxNQUFNLEdBQUcsQ0FBQztBQUMzQixZQUFJLFNBQVMsS0FBSyxNQUFNLEtBQUssQ0FBQztBQUM5QixZQUFJLGNBQWM7QUFHbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxPQUFPLE1BQU0sS0FBSyxDQUFDO0FBR2hDLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxDQUFDO0FBQ2hCLFlBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsWUFBSSxPQUFPLElBQUksQ0FBQztBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLEtBQUs7QUFFVCxZQUFJLFFBQVE7QUFHWixZQUFJLEtBQUs7QUFDVCxZQUFJLE9BQU87QUFDWCxjQUFNLFVBQVUsR0FBRyxLQUFLLGtCQUFrQixRQUFRLENBQUMsQ0FBQztBQUNwRCxjQUFNLE1BQU0sR0FBRyxLQUFLLElBQUksU0FBTSxPQUFPO0FBQ3JDLGNBQU0sS0FBSyxJQUFJLFlBQVksR0FBRyxFQUFFO0FBQ2hDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSTtBQUN6QixjQUFNLEtBQUssS0FBSztBQUVoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLElBQUksS0FBSyxHQUFHLEtBQUssR0FBRyxFQUFFO0FBQ25DLFlBQUksWUFDRixLQUFLLHFCQUFxQixLQUN0QixZQUNBLEtBQUsscUJBQXFCLEtBQ3hCLFlBQ0E7QUFDUixZQUFJLFlBQVk7QUFDaEIsWUFBSSxlQUFlO0FBQ25CLFlBQUksU0FBUyxLQUFLLElBQUksRUFBRTtBQUN4QixZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FDTixLQUNBLEdBQ0EsR0FDQSxXQUNNO0FBQ04saUJBQVcsS0FBSyxXQUFXO0FBQ3pCLGNBQU0sUUFBUSxNQUFNLEVBQUUsT0FBTyxFQUFFLFNBQVMsR0FBRyxDQUFDO0FBQzVDLGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEVBQUUsSUFBSTtBQUNqQixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxFQUFFLFNBQVMsUUFBUTtBQUNyQixnQkFBTSxTQUFTLEVBQUUsUUFBUSxNQUFNLFFBQVE7QUFDdkMsY0FBSSxjQUFjLEVBQUU7QUFDcEIsY0FBSSxZQUFZLE1BQU07QUFDdEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxNQUFNLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNuRCxjQUFJLE9BQU87QUFBQSxRQUNiLE9BQU87QUFDTCxjQUFJLFlBQVksRUFBRTtBQUNsQixjQUFJLFNBQVMsS0FBSyxFQUFFLE9BQU8sR0FBRyxLQUFLLEVBQUUsT0FBTyxHQUFHLEVBQUUsTUFBTSxFQUFFLElBQUk7QUFBQSxRQUMvRDtBQUNBLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxzQkFDTixLQUNBLEdBQ0EsR0FDQSxPQUNBLE1BQ007QUFDTixZQUFNLElBQUksTUFBTTtBQUNoQixVQUFJLEtBQUs7QUFHVCxVQUFJLGNBQWMsc0JBQXNCLE9BQU8sQ0FBQztBQUNoRCxVQUFJLFlBQVk7QUFDaEIsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFNBQVMsSUFBSTtBQUN2QyxZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUyxJQUFJO0FBQ3ZDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sT0FBTyxJQUFJO0FBQ2pCLGNBQU0sT0FBUSxPQUFPLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSyxLQUFLO0FBQ3pELGNBQU0sT0FBUSxPQUFPLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSyxLQUFLO0FBQ3pELFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsWUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLEVBQUU7QUFDM0IsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFlBQU0sUUFBUSxNQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sQ0FBQztBQUMzQyxVQUFJLGNBQWMsdUJBQXVCLE9BQU8sUUFBUSxRQUFRLENBQUM7QUFDakUsVUFBSSxZQUFZO0FBQ2hCLFVBQUksV0FBVyxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUVqQyxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUE7QUFBQSxJQUdPLG1CQUNMLFFBQ0EsS0FDQSxTQUNBLE1BQ0EsY0FDQSxNQUNNO0FBQ04sWUFBTSxJQUFJLE9BQU87QUFDakIsWUFBTSxJQUFJLE9BQU87QUFDakIsVUFBSSxLQUFLLEtBQUssS0FBSyxFQUFHO0FBRXRCLFVBQUksVUFBVSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBR3hCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd2QixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sSUFBSyxJQUFJLElBQUs7QUFDcEIsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxNQUNqQjtBQUNBLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sSUFBSyxJQUFJLElBQUs7QUFDcEIsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxNQUNqQjtBQUNBLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sR0FBRyxJQUFJLEdBQUc7QUFDckIsVUFBSSxPQUFPLEdBQUcsSUFBSSxHQUFHO0FBQ3JCLFVBQUksT0FBTztBQUVYLFlBQU0sVUFBVTtBQUNoQixZQUFNLE9BQU8sSUFBSTtBQUNqQixZQUFNLE9BQU8sSUFBSTtBQUdqQixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQ2pDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxNQUFNLFFBQVEsd0JBQXdCLE1BQU0sUUFBUSxpQkFBaUIsTUFBTSxDQUFDO0FBQ2xGLGNBQU0sS0FBSyxJQUFJO0FBQ2YsY0FBTSxLQUFLLE9BQU8sTUFBTTtBQUN4QixZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsWUFDekIsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLE1BQ3hCO0FBQ0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBR1osWUFBTSxTQUFTLFFBQVEsZ0JBQWdCO0FBQ3ZDLFVBQUksS0FBSztBQUNULFVBQUksY0FBYyxTQUFTLFlBQVk7QUFDdkMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYyxTQUFTLDZCQUE2QjtBQUN4RCxVQUFJLGFBQWE7QUFDakIsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsS0FBSyxTQUFTLEtBQUs7QUFDakMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE1BQU0sUUFBUSx3QkFBd0IsTUFBTSxjQUFjLE1BQU0sQ0FBQztBQUN2RSxjQUFNLEtBQUssSUFBSTtBQUNmLGNBQU0sS0FBSyxPQUFPLE1BQU07QUFDeEIsWUFBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLFlBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxNQUN4QjtBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUdaLFVBQUksT0FBTztBQUNYLFVBQUksZUFBZTtBQUNuQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxZQUFZLEdBQUcsQ0FBQztBQUM3QixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZLFNBQVMsWUFBWTtBQUNyQyxVQUFJLFNBQVMsU0FBUyxXQUFXLFNBQVMsSUFBSSxHQUFHLENBQUM7QUFBQSxJQUNwRDtBQUFBLEVBQ0Y7OztBQ3YyQk8sTUFBTSxjQUE0QjtBQUFBLElBQ3ZDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxNQUFNLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUN2RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxPQUFPLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxNQUMxRTtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsU0FBUztBQUFBLFFBQ1QsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsT0FBTyxLQUFLO0FBQUEsTUFDZDtBQUFBLE1BQ0EsY0FBYztBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sT0FBTyxPQUFPO0FBQUEsUUFDbEMsRUFBRSxHQUFHLE1BQU0sR0FBRyxNQUFNLE9BQU8sT0FBTztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRLENBQUM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLFFBQ04sRUFBRSxXQUFXLEtBQUssV0FBVyxLQUFLLE9BQU8sTUFBTSxPQUFPLE1BQU0sT0FBTyxJQUFJO0FBQUEsUUFDdkUsRUFBRSxXQUFXLEtBQUssV0FBVyxLQUFLLE9BQU8sT0FBTyxPQUFPLE1BQU0sT0FBTyxJQUFJO0FBQUEsTUFDMUU7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQLFNBQVM7QUFBQSxRQUNULFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLE9BQU8sS0FBSyxLQUFLO0FBQUEsTUFDbkI7QUFBQSxNQUNBLGNBQWM7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxlQUFlO0FBQUEsUUFDYixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFNLE9BQU8sT0FBTztBQUFBLFFBQ2xDLEVBQUUsR0FBRyxNQUFNLEdBQUcsTUFBTSxPQUFPLE9BQU87QUFBQSxRQUNsQyxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sT0FBTyxPQUFPO0FBQUEsTUFDcEM7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLFdBQVcsR0FBSyxXQUFXLEtBQUssT0FBTyxNQUFNLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUN2RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxPQUFPLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUN4RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxNQUFNLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxNQUN6RTtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsU0FBUztBQUFBLFFBQ1QsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsT0FBTyxLQUFLLEtBQUs7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsY0FBYztBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBTSxHQUFHLE1BQU0sT0FBTyxPQUFPO0FBQUEsUUFDbEMsRUFBRSxHQUFHLE1BQU0sR0FBRyxNQUFNLE9BQU8sT0FBTztBQUFBLFFBQ2xDLEVBQUUsR0FBRyxNQUFNLEdBQUcsTUFBTSxPQUFPLE9BQU87QUFBQSxNQUNwQztBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsYUFBYTtBQUFBLFVBQ2IsVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxRQUNOLEVBQUUsV0FBVyxLQUFLLFdBQVcsS0FBSyxPQUFPLE1BQU0sT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQ3ZFLEVBQUUsV0FBVyxLQUFLLFdBQVcsS0FBSyxPQUFPLE9BQU8sT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQ3hFLEVBQUUsV0FBVyxLQUFLLFdBQVcsS0FBSyxPQUFPLE9BQU8sT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLE1BQzFFO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUCxTQUFTO0FBQUEsUUFDVCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxPQUFPLEtBQUssS0FBSztBQUFBLE1BQ25CO0FBQUEsTUFDQSxjQUFjO0FBQUEsUUFDWixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsZUFBZTtBQUFBLFFBQ2IsV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxRQUNMLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBTSxPQUFPLE9BQU87QUFBQSxRQUNsQyxFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQU0sT0FBTyxPQUFPO0FBQUEsUUFDbEMsRUFBRSxHQUFHLE1BQU0sR0FBRyxNQUFNLE9BQU8sT0FBTztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsUUFDTixFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxNQUFNLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUN2RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxNQUFPLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUN4RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEdBQUssT0FBTyxNQUFNLE9BQU8sTUFBTSxPQUFPLEVBQUk7QUFBQSxRQUN2RSxFQUFFLFdBQVcsS0FBSyxXQUFXLEtBQUssT0FBTyxPQUFPLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxNQUMxRTtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsU0FBUztBQUFBLFFBQ1QsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsT0FBTyxLQUFLO0FBQUEsTUFDZDtBQUFBLE1BQ0EsY0FBYztBQUFBLFFBQ1osV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsVUFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLFVBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sT0FBTyxPQUFPO0FBQUEsUUFDbEMsRUFBRSxHQUFHLEtBQU0sR0FBRyxLQUFNLE9BQU8sT0FBTztBQUFBLFFBQ2xDLEVBQUUsR0FBRyxNQUFNLEdBQUcsTUFBTSxPQUFPLE9BQU87QUFBQSxNQUNwQztBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLE9BQU87QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osT0FBTztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxhQUFhO0FBQUEsVUFDYixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLGFBQWE7QUFBQSxVQUNiLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUM3VUEsTUFBTSxlQUF5QjtBQUFBLElBQzdCLGVBQWU7QUFBQSxJQUNmLHFCQUFxQjtBQUFBLElBQ3JCLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLGNBQWM7QUFBQSxJQUNkLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBTSxXQUFXO0FBRWpCLE1BQU0saUJBQU4sTUFBcUI7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxVQUFVLElBQUksa0JBQWtCO0FBQUEsSUFDaEMsV0FBVyxJQUFJLHFCQUFxQjtBQUFBLElBQ3BDLFFBQVEsSUFBSSxnQkFBZ0IsS0FBSztBQUFBLElBRWpDLFNBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1Qsa0JBQWtCO0FBQUEsSUFFbEIsWUFBWTtBQUFBLElBQ1osT0FBbUIsWUFBWSxDQUFDO0FBQUEsSUFDaEMsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLElBRVgsU0FBc0IsRUFBRSxHQUFHLFlBQVksQ0FBQyxFQUFFLGNBQWM7QUFBQSxJQUN4RCxRQUFxQixDQUFDO0FBQUEsSUFDdEIsaUJBQWdDO0FBQUEsSUFDaEMsWUFBd0IsQ0FBQztBQUFBLElBRXpCLFFBQTJCO0FBQUEsTUFDakMsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsb0JBQW9CO0FBQUEsTUFDcEIsV0FBVztBQUFBLE1BQ1gsa0JBQWtCLENBQUM7QUFBQSxNQUNuQixZQUFZO0FBQUEsTUFDWixlQUFlO0FBQUEsTUFDZixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBRVEsbUJBQStEO0FBQUEsSUFDL0QsZ0JBQTREO0FBQUEsSUFFNUQsYUFBYTtBQUFBLElBQ2IsaUJBQWlCO0FBQUEsSUFDakIsZ0JBQWdCO0FBQUEsSUFDaEIsa0JBQWtCO0FBQUEsSUFFbEIsY0FBYztBQUFBLElBQ2Qsa0JBQWtCO0FBQUEsSUFDbEIsWUFBWTtBQUFBLElBQ1osVUFBVTtBQUFBLElBQ1YsV0FBcUIsRUFBRSxHQUFHLGFBQWE7QUFBQSxJQUN2QyxhQUF1QztBQUFBLElBRXZDLGtCQUFrQjtBQUFBLElBQ2xCLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxJQUNkLGdCQUFnQjtBQUFBLElBQ2hCLFdBQVcsb0JBQUksSUFBWTtBQUFBLElBQzNCLHNCQUEyQztBQUFBO0FBQUEsSUFHM0M7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxPQUFPLFNBQVMsZUFBZSxXQUFXO0FBQ2hELFlBQU0sUUFBUSxTQUFTLGVBQWUscUJBQXFCO0FBQzNELFVBQUksQ0FBQyxRQUFRLENBQUMsTUFBTyxPQUFNLElBQUksTUFBTSx5QkFBeUI7QUFFOUQsWUFBTSxPQUFPLEtBQUssV0FBVyxJQUFJO0FBQ2pDLFlBQU0sT0FBTyxNQUFNLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsUUFBUSxDQUFDLEtBQU0sT0FBTSxJQUFJLE1BQU0sK0JBQStCO0FBRW5FLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVU7QUFDZixXQUFLLGNBQWM7QUFDbkIsV0FBSyxXQUFXO0FBRWhCLFdBQUssa0JBQWtCLE9BQU8sYUFBYSxtQkFBbUIsRUFBRSxXQUFXO0FBRTNFLFdBQUssUUFBUTtBQUNiLFdBQUssV0FBVztBQUNoQixXQUFLLHFCQUFxQjtBQUFBLElBQzVCO0FBQUEsSUFFQSxNQUFhLE9BQXNCO0FBQ2pDLFlBQU0sUUFBUSxXQUFXO0FBQUEsUUFDdkIsU0FBUyxPQUFPO0FBQUEsUUFDaEIsS0FBSyxNQUFNLFFBQVE7QUFBQSxRQUNuQixLQUFLLFlBQVk7QUFBQSxNQUNuQixDQUFDO0FBRUQsV0FBSyxTQUFTLEdBQUcsS0FBSztBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssYUFBYTtBQUdsQixXQUFLLHNCQUFzQjtBQUFBLFFBQ3pCLE9BQU87QUFBQSxVQUNMLENBQUMsUUFBUSxHQUFHO0FBQUEsWUFDVixHQUFHLEtBQUs7QUFBQSxZQUNSLGNBQWMsS0FBSztBQUFBLFlBQ25CLGFBQWEsS0FBSyxJQUFJLEtBQUssU0FBUyxhQUFhLEtBQUssT0FBTztBQUFBLFlBQzdELE9BQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxVQUM1QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEVBQUUsWUFBWSxLQUFNO0FBQUEsTUFDdEI7QUFFQSxXQUFLLGNBQWMsWUFBWSxJQUFJO0FBQ25DLFdBQUssUUFBUSxzQkFBc0IsS0FBSyxJQUFJO0FBQUEsSUFDOUM7QUFBQSxJQUVBLE1BQWMsY0FBNkI7QUFDekMsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNLFVBQTZCLFVBQVUsWUFBWTtBQUN4RSxZQUFJLFVBQVUsT0FBTyxXQUFXLFVBQVU7QUFDeEMsZUFBSyxXQUFXO0FBQUEsWUFDZCxHQUFHO0FBQUEsWUFDSCxHQUFHO0FBQUEsWUFDSCxxQkFBcUIsT0FBTyxTQUFTLE9BQU8sbUJBQW1CLElBQzNELE1BQU0sS0FBSyxNQUFNLE9BQU8sbUJBQW9CLEdBQUcsR0FBRyxZQUFZLFNBQVMsQ0FBQyxJQUN4RTtBQUFBLFlBQ0osY0FBYyxPQUFPLFNBQVMsT0FBTyxZQUFZLElBQUksT0FBTyxlQUFnQjtBQUFBLFlBQzVFLGFBQWEsT0FBTyxTQUFTLE9BQU8sV0FBVyxJQUFJLE9BQU8sY0FBZTtBQUFBLFlBQ3pFLGNBQWMsT0FBTyxTQUFTLE9BQU8sWUFBWSxJQUFJLE9BQU8sZUFBZ0I7QUFBQSxZQUM1RSxPQUFPLFFBQVEsT0FBTyxLQUFLO0FBQUEsVUFDN0I7QUFDQSxlQUFLLE1BQU0sU0FBUyxLQUFLLFNBQVMsS0FBSztBQUFBLFFBQ3pDO0FBQUEsTUFDRixRQUFRO0FBQ04sYUFBSyxXQUFXLEVBQUUsR0FBRyxhQUFhO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLFNBQVMsY0FBYyxLQUFLLElBQUksS0FBSyxTQUFTLGFBQWEsS0FBSyxPQUFPO0FBQzVFLFdBQUssU0FBUyxlQUFlLEtBQUs7QUFDbEMsV0FBSyxTQUFTLFFBQVEsS0FBSyxNQUFNLFFBQVE7QUFDekMsV0FBSyxVQUFVLFVBQVUsS0FBSyxRQUFRO0FBQUEsSUFDeEM7QUFBQSxJQUVRLFVBQWdCO0FBQ3RCLFlBQU0sSUFBSSxDQUF3QixPQUFrQjtBQUNsRCxjQUFNLEtBQUssU0FBUyxlQUFlLEVBQUU7QUFDckMsWUFBSSxDQUFDLEdBQUksT0FBTSxJQUFJLE1BQU0sd0JBQXdCLEVBQUUsRUFBRTtBQUNyRCxlQUFPO0FBQUEsTUFDVDtBQUVBLFdBQUssY0FBYyxFQUFFLGdCQUFnQjtBQUNyQyxXQUFLLGdCQUFnQixFQUFFLGtCQUFrQjtBQUN6QyxXQUFLLFlBQVksRUFBRSxhQUFhO0FBQ2hDLFdBQUssY0FBYyxFQUFFLGdCQUFnQjtBQUNyQyxXQUFLLGFBQWEsRUFBRSxlQUFlO0FBQ25DLFdBQUssWUFBWSxFQUFFLGNBQWM7QUFDakMsV0FBSyxjQUFjLEVBQUUsZ0JBQWdCO0FBQ3JDLFdBQUssZ0JBQWdCLEVBQUUsb0JBQW9CO0FBQzNDLFdBQUssZ0JBQWdCLEVBQUUsY0FBYztBQUNyQyxXQUFLLGVBQWUsRUFBRSxpQkFBaUI7QUFDdkMsV0FBSyxjQUFjLEVBQUUsZ0JBQWdCO0FBQ3JDLFdBQUssWUFBWSxFQUFFLGNBQWM7QUFFakMsV0FBSyxjQUFjLEVBQW9CLFdBQVc7QUFDbEQsV0FBSyxjQUFjLEVBQW9CLFdBQVc7QUFDbEQsV0FBSyxlQUFlLEVBQW9CLFlBQVk7QUFDcEQsV0FBSyxZQUFZLEVBQUUsVUFBVTtBQUM3QixXQUFLLFlBQVksRUFBRSxVQUFVO0FBQzdCLFdBQUssYUFBYSxFQUFFLFdBQVc7QUFDL0IsV0FBSyxZQUFZLEVBQUUsVUFBVTtBQUM3QixXQUFLLFlBQVksRUFBRSxVQUFVO0FBQzdCLFdBQUssYUFBYSxFQUFFLFdBQVc7QUFFL0IsV0FBSyxZQUFZLEVBQXFCLFVBQVU7QUFDaEQsV0FBSyxhQUFhLEVBQXFCLFdBQVc7QUFDbEQsV0FBSyxrQkFBa0IsRUFBcUIsaUJBQWlCO0FBQzdELFdBQUssYUFBYSxFQUFFLFdBQVc7QUFFL0IsV0FBSyxpQkFBaUIsRUFBRSxlQUFlO0FBQ3ZDLFdBQUsscUJBQXFCLEVBQUUsb0JBQW9CO0FBQ2hELFdBQUssb0JBQW9CLEVBQUUsa0JBQWtCO0FBQzdDLFdBQUssbUJBQW1CLEVBQUUsaUJBQWlCO0FBRTNDLFdBQUssYUFBYSxFQUFxQixXQUFXO0FBQ2xELFdBQUssZ0JBQWdCLEVBQXFCLGVBQWU7QUFDekQsV0FBSyxhQUFhLEVBQXFCLFdBQVc7QUFDbEQsV0FBSyxpQkFBaUIsRUFBcUIsZ0JBQWdCO0FBRTNELFdBQUssZUFBZSxFQUFFLGFBQWE7QUFDbkMsV0FBSyxlQUFlLEVBQUUsYUFBYTtBQUNuQyxXQUFLLGdCQUFnQixFQUFFLGNBQWM7QUFDckMsV0FBSyxjQUFjLEVBQUUsWUFBWTtBQUNqQyxXQUFLLGVBQWUsRUFBRSxhQUFhO0FBQ25DLFdBQUssaUJBQWlCLEVBQUUsZUFBZTtBQUN2QyxXQUFLLG1CQUFtQixFQUFFLGlCQUFpQjtBQUMzQyxXQUFLLGdCQUFnQixFQUFFLGNBQWM7QUFBQSxJQUN2QztBQUFBLElBRVEsYUFBbUI7QUFDekIsYUFBTyxpQkFBaUIsVUFBVSxNQUFNLEtBQUssZUFBZSxDQUFDO0FBRzdELFlBQU0sYUFBYSxNQUFNO0FBQ3ZCLGFBQUssTUFBTSxrQkFBa0I7QUFBQSxNQUMvQjtBQUNBLGFBQU8saUJBQWlCLGVBQWUsWUFBWSxFQUFFLFNBQVMsS0FBSyxDQUFDO0FBQ3BFLGFBQU8saUJBQWlCLFdBQVcsWUFBWSxFQUFFLFNBQVMsS0FBSyxDQUFDO0FBR2hFLFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLGFBQWE7QUFDeEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBRUQsV0FBSyxjQUFjLGlCQUFpQixTQUFTLE1BQU07QUFDakQsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0saUJBQWlCO0FBQzVCLFlBQUksS0FBSyxZQUFZLElBQUksWUFBWSxRQUFRO0FBQzNDLGVBQUssU0FBUyxLQUFLLFlBQVksR0FBRyxJQUFJO0FBQUEsUUFDeEMsT0FBTztBQUNMLGVBQUssU0FBUztBQUNkLGVBQUssc0JBQXNCO0FBQUEsUUFDN0I7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxpQkFBaUI7QUFDNUIsYUFBSyxTQUFTLEtBQUssV0FBVyxJQUFJO0FBQUEsTUFDcEMsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLGFBQWE7QUFDeEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBR0QsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLGlCQUFpQjtBQUN0QixhQUFLLFlBQVk7QUFBQSxNQUNuQixDQUFDO0FBRUQsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLGtCQUFrQixLQUFLLG9CQUFvQixJQUFNLE1BQU07QUFDNUQsYUFBSyxXQUFXLGNBQWMsS0FBSyxvQkFBb0IsSUFBTSxZQUFTO0FBQ3RFLGFBQUssV0FBVyxVQUFVLE9BQU8sVUFBVSxLQUFLLGtCQUFrQixDQUFHO0FBQ3JFLGFBQUssTUFBTSxjQUFjLEdBQUc7QUFBQSxNQUM5QixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssMkJBQTJCO0FBQ2hDLGFBQUssTUFBTSxpQkFBaUI7QUFBQSxNQUM5QixDQUFDO0FBR0QsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE9BQU8sWUFBWSxXQUFXLEtBQUssWUFBWSxLQUFLO0FBQ3pELGFBQUssTUFBTSxlQUFlLEtBQUssT0FBTyxZQUFZLFFBQVEsSUFBSTtBQUM5RCxhQUFLLHFCQUFxQjtBQUFBLE1BQzVCLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssT0FBTyxlQUFlLFdBQVcsS0FBSyxZQUFZLEtBQUs7QUFDNUQsYUFBSyxNQUFNLGNBQWMsS0FBSyxPQUFPLGVBQWUsQ0FBRztBQUN2RCxhQUFLLHFCQUFxQjtBQUFBLE1BQzVCLENBQUM7QUFFRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssT0FBTyxXQUFXLFdBQVcsS0FBSyxhQUFhLEtBQUs7QUFDekQsYUFBSyxNQUFNLGNBQWMsS0FBSyxPQUFPLFdBQVcsR0FBRztBQUNuRCxhQUFLLHFCQUFxQjtBQUFBLE1BQzVCLENBQUM7QUFHRCxXQUFLLFdBQVcsaUJBQWlCLGVBQWUsQ0FBQyxNQUFNLEtBQUssa0JBQWtCLENBQUMsQ0FBQztBQUNoRixhQUFPLGlCQUFpQixlQUFlLENBQUMsTUFBTSxLQUFLLGtCQUFrQixDQUFDLENBQUM7QUFDdkUsYUFBTyxpQkFBaUIsYUFBYSxNQUFNLEtBQUssZ0JBQWdCLENBQUM7QUFDakUsYUFBTyxpQkFBaUIsaUJBQWlCLE1BQU0sS0FBSyxnQkFBZ0IsQ0FBQztBQUdyRSxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLENBQUMsV0FBVyxhQUFhLGFBQWEsY0FBYyxPQUFPLEVBQUUsU0FBUyxFQUFFLElBQUksR0FBRztBQUVqRixjQUFJLFNBQVMsZUFBZSxZQUFZLFNBQVM7QUFDL0MsY0FBRSxlQUFlO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQ0EsYUFBSyxTQUFTLElBQUksRUFBRSxJQUFJO0FBRXhCLFlBQUksRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDNUMsY0FBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixpQkFBSyxNQUFNLGtCQUFrQjtBQUM3QixpQkFBSyxNQUFNLGFBQWE7QUFDeEIsaUJBQUssaUJBQWlCO0FBQ3RCO0FBQUEsVUFDRjtBQUNBLGNBQUksS0FBSyxXQUFXLFlBQVk7QUFDOUIsaUJBQUssU0FBUyxLQUFLLFdBQVcsSUFBSTtBQUNsQztBQUFBLFVBQ0Y7QUFDQSxjQUFJLEtBQUssV0FBVyxjQUFjO0FBQ2hDLGdCQUFJLEtBQUssWUFBWSxJQUFJLFlBQVksUUFBUTtBQUMzQyxtQkFBSyxTQUFTLEtBQUssWUFBWSxHQUFHLElBQUk7QUFBQSxZQUN4QyxPQUFPO0FBQ0wsbUJBQUssU0FBUztBQUNkLG1CQUFLLHNCQUFzQjtBQUFBLFlBQzdCO0FBQ0E7QUFBQSxVQUNGO0FBQ0EsY0FBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixpQkFBSyxpQkFBaUI7QUFDdEI7QUFBQSxVQUNGO0FBQ0EsY0FBSSxLQUFLLFdBQVcsYUFBYSxFQUFFLFNBQVMsU0FBUztBQUNuRCxpQkFBSyxrQkFBa0IsS0FBSyxvQkFBb0IsSUFBTSxNQUFNO0FBQzVELGlCQUFLLFdBQVcsY0FBYyxLQUFLLG9CQUFvQixJQUFNLFlBQVM7QUFDdEUsaUJBQUssV0FBVyxVQUFVLE9BQU8sVUFBVSxLQUFLLGtCQUFrQixDQUFHO0FBQUEsVUFDdkU7QUFBQSxRQUNGO0FBRUEsWUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixjQUFJLEVBQUUsU0FBUyxRQUFRO0FBQ3JCLGlCQUFLLFNBQVMsS0FBSyxXQUFXLElBQUk7QUFBQSxVQUNwQyxXQUFXLEVBQUUsU0FBUyxRQUFRO0FBQzVCLGlCQUFLLE1BQU0sV0FBVztBQUN0QixpQkFBSyxpQkFBaUI7QUFBQSxVQUN4QixXQUFXLEVBQUUsU0FBUyxZQUFZLEtBQUssTUFBTSxDQUFDLEdBQUc7QUFDL0MsaUJBQUssV0FBVyxLQUFLLE1BQU0sQ0FBQyxFQUFFLEVBQUU7QUFBQSxVQUNsQyxXQUFXLEVBQUUsU0FBUyxZQUFZLEtBQUssTUFBTSxDQUFDLEdBQUc7QUFDL0MsaUJBQUssV0FBVyxLQUFLLE1BQU0sQ0FBQyxFQUFFLEVBQUU7QUFBQSxVQUNsQyxXQUFXLEVBQUUsU0FBUyxZQUFZLEtBQUssTUFBTSxDQUFDLEdBQUc7QUFDL0MsaUJBQUssV0FBVyxLQUFLLE1BQU0sQ0FBQyxFQUFFLEVBQUU7QUFBQSxVQUNsQztBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFFRCxhQUFPLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUN0QyxhQUFLLFNBQVMsT0FBTyxFQUFFLElBQUk7QUFBQSxNQUM3QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBRXBELFlBQU0sUUFBUSxLQUFLLFdBQVcsc0JBQXNCO0FBQ3BELFVBQUksTUFBTSxRQUFRLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFDdkMsYUFBSyxXQUFXLFFBQVEsS0FBSyxNQUFNLE1BQU0sUUFBUSxHQUFHO0FBQ3BELGFBQUssV0FBVyxTQUFTLEtBQUssTUFBTSxNQUFNLFNBQVMsR0FBRztBQUN0RCxhQUFLLFFBQVEsYUFBYSxLQUFLLEdBQUcsR0FBRyxLQUFLLEdBQUcsQ0FBQztBQUFBLE1BQ2hEO0FBRUEsWUFBTSxRQUFRLEtBQUssWUFBWSxzQkFBc0I7QUFDckQsVUFBSSxNQUFNLFFBQVEsS0FBSyxNQUFNLFNBQVMsR0FBRztBQUN2QyxhQUFLLFlBQVksUUFBUSxLQUFLLE1BQU0sTUFBTSxRQUFRLEdBQUc7QUFDckQsYUFBSyxZQUFZLFNBQVMsS0FBSyxNQUFNLE1BQU0sU0FBUyxHQUFHO0FBQ3ZELGFBQUssU0FBUyxhQUFhLEtBQUssR0FBRyxHQUFHLEtBQUssR0FBRyxDQUFDO0FBQUEsTUFDakQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixhQUFLLGNBQWMsY0FDakI7QUFBQSxNQUNKLE9BQU87QUFDTCxhQUFLLGNBQWMsY0FDakI7QUFBQSxNQUNKO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFdBQUssVUFBVTtBQUNmLFdBQUssU0FBUyxHQUFHLElBQUk7QUFBQSxJQUN2QjtBQUFBLElBRVEsU0FBUyxPQUFlLGNBQTZCO0FBQzNELFdBQUssWUFBWSxNQUFNLE9BQU8sR0FBRyxZQUFZLFNBQVMsQ0FBQztBQUN2RCxXQUFLLE9BQU8sWUFBWSxLQUFLLFNBQVM7QUFDdEMsV0FBSyxXQUFXO0FBQ2hCLFdBQUssU0FBUyxFQUFFLEdBQUcsS0FBSyxLQUFLLGNBQWM7QUFDM0MsV0FBSyxZQUFZLENBQUM7QUFDbEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssY0FBYztBQUNuQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLFlBQVk7QUFDakIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxXQUFXLGNBQWM7QUFDOUIsV0FBSyxXQUFXLFVBQVUsT0FBTyxRQUFRO0FBRXpDLFdBQUssUUFBUTtBQUFBLFFBQ1gsUUFBUTtBQUFBLFFBQ1IsV0FBVztBQUFBLFFBQ1gsb0JBQW9CO0FBQUEsUUFDcEIsV0FBVztBQUFBLFFBQ1gsa0JBQWtCLENBQUM7QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixlQUFlO0FBQUEsUUFDZixhQUFhO0FBQUEsUUFDYixVQUFVO0FBQUEsTUFDWjtBQUdBLFdBQUssUUFBUSxLQUFLLEtBQUssTUFBTSxJQUFJLENBQUMsUUFBUTtBQUN4QyxjQUFNLEtBQUssTUFBTSxJQUFJLFVBQVUsSUFBSSxRQUFRLElBQUksVUFBVSxNQUFNLE1BQU0sSUFBSTtBQUN6RSxjQUFNLEtBQUssTUFBTSxJQUFJLFVBQVUsSUFBSSxRQUFRLElBQUksVUFBVSxNQUFNLE1BQU0sSUFBSTtBQUN6RSxjQUFNLEtBQUssTUFBTSxJQUFJLFVBQVUsSUFBSSxRQUFRLElBQUksVUFBVSxNQUFNLE1BQU0sSUFBSTtBQUN6RSxlQUFPO0FBQUEsVUFDTCxJQUFJLElBQUk7QUFBQSxVQUNSLE1BQU0sSUFBSTtBQUFBLFVBQ1YsR0FBRztBQUFBLFVBQ0gsR0FBRyxJQUFJO0FBQUEsVUFDUCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixTQUFTO0FBQUEsVUFDVCxPQUFPLElBQUk7QUFBQSxVQUNYLGFBQWEsSUFBSTtBQUFBLFVBQ2pCLFVBQVUsSUFBSSxlQUFlO0FBQUEsVUFDN0IsU0FBUztBQUFBLFVBQ1QsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIsbUJBQW1CO0FBQUEsVUFDbkIsWUFBWSxJQUFJO0FBQUEsVUFDaEIsT0FBTyxJQUFJO0FBQUEsVUFDWCxXQUFXO0FBQUEsWUFDVCxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUksU0FBUyxNQUFNO0FBQUEsWUFDakMsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUFBLFlBQ2pDLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFBQSxVQUNuQztBQUFBLFVBQ0EsT0FBTztBQUFBLFVBQ1AsT0FBTyxJQUFJO0FBQUEsVUFDWCxXQUFXLENBQUM7QUFBQSxVQUNaLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssaUJBQWlCLEtBQUssTUFBTSxDQUFDLEdBQUcsTUFBTTtBQUczQyxXQUFLLFlBQVksUUFBUSxLQUFLLE9BQU8sVUFBVSxRQUFRLENBQUM7QUFDeEQsV0FBSyxZQUFZLFFBQVEsS0FBSyxPQUFPLGFBQWEsUUFBUSxDQUFDO0FBQzNELFdBQUssYUFBYSxRQUFRLE9BQU8sS0FBSyxNQUFNLEtBQUssT0FBTyxRQUFRLENBQUM7QUFDakUsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxnQkFBZ0I7QUFFckIsVUFBSSxjQUFjO0FBQ2hCLGFBQUssU0FBUztBQUFBLE1BQ2hCO0FBQ0EsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxRQUFRLFlBQVksS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQ3RFLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSw2QkFBbUM7QUFDekMsWUFBTSxPQUFPLEtBQUssTUFBTSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sS0FBSyxjQUFjO0FBQ2hFLFVBQUksQ0FBQyxRQUFRLEtBQUssV0FBVyxLQUFLLFVBQVc7QUFDN0MsWUFBTSxNQUFNLEtBQUssVUFBVSxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTztBQUNuRCxZQUFNLElBQUksSUFBSTtBQUNkLFVBQUksTUFBTSxFQUFHO0FBQ2IsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxRQUFRLElBQUksTUFBTSxJQUFJO0FBQzVCLFlBQUksQ0FBQyxFQUFFLElBQUksTUFBTSxLQUFLLEtBQUssS0FBSyxRQUFRLEtBQUssS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUNsRSxZQUFJLENBQUMsRUFBRSxJQUFJLE1BQU0sS0FBSyxLQUFLLEtBQUssUUFBUSxLQUFLLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxNQUNwRTtBQUFBLElBQ0Y7QUFBQSxJQUVRLFdBQVcsUUFBc0I7QUFDdkMsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFdBQUssV0FBVyxZQUFZO0FBQzVCLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUMxQyxjQUFNLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFDekIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLEtBQUssT0FBTyxLQUFLLGVBQWdCLEtBQUksVUFBVSxJQUFJLFVBQVU7QUFDakUsWUFBSSxLQUFLLFFBQVMsS0FBSSxVQUFVLElBQUksU0FBUztBQUM3QyxZQUFJLEtBQUssVUFBVyxLQUFJLFVBQVUsSUFBSSxXQUFXO0FBQ2pELFlBQUksTUFBTSxZQUFZLGdCQUFnQixLQUFLLEtBQUs7QUFDaEQsWUFBSSxjQUFjLEdBQUcsSUFBSSxDQUFDLE9BQUksS0FBSyxLQUFLLFFBQVEsT0FBTyxFQUFFLENBQUM7QUFDMUQsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGVBQUssV0FBVyxLQUFLLEVBQUU7QUFDdkIsZUFBSyxNQUFNLGNBQWMsR0FBRztBQUFBLFFBQzlCLENBQUM7QUFDRCxhQUFLLFdBQVcsWUFBWSxHQUFHO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsSUFFUSx3QkFBd0IsR0FBMkM7QUFDekUsWUFBTSxPQUFPLEtBQUssV0FBVyxzQkFBc0I7QUFDbkQsWUFBTSxJQUFJLE9BQU8sRUFBRSxVQUFVLEtBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssR0FBRyxNQUFNLElBQUk7QUFDN0UsWUFBTSxJQUFJLE9BQU8sRUFBRSxVQUFVLEtBQUssT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sR0FBRyxNQUFNLElBQUk7QUFDN0UsYUFBTyxFQUFFLEdBQUcsRUFBRTtBQUFBLElBQ2hCO0FBQUEsSUFFUSxvQkFDTixJQUNBLElBQ0EsV0FDNEM7QUFDNUMsWUFBTSxPQUFPLEtBQUssV0FBVyxzQkFBc0I7QUFDbkQsWUFBTSxLQUFLLEtBQUssS0FBSztBQUNyQixZQUFNLEtBQUssS0FBSyxLQUFLO0FBRXJCLFVBQUksT0FBbUQ7QUFDdkQsVUFBSSxXQUFXO0FBRWYsaUJBQVcsUUFBUSxLQUFLLE9BQU87QUFDN0IsWUFBSSxLQUFLLFdBQVcsS0FBSyxVQUFXO0FBQ3BDLGlCQUFTLElBQUksR0FBRyxJQUFJLEtBQUssVUFBVSxRQUFRLEtBQUs7QUFDOUMsZ0JBQU0sS0FBSyxLQUFLLFVBQVUsQ0FBQztBQUMzQixjQUFJLEdBQUcsUUFBUztBQUNoQixnQkFBTSxJQUFJLEtBQUssTUFBTSxHQUFHLElBQUksS0FBSyxRQUFRLElBQUksR0FBRyxJQUFJLEtBQUssU0FBUyxFQUFFO0FBQ3BFLGNBQUksSUFBSSxVQUFVO0FBQ2hCLHVCQUFXO0FBQ1gsbUJBQU8sRUFBRSxRQUFRLEtBQUssSUFBSSxTQUFTLEVBQUU7QUFBQSxVQUN2QztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGtCQUFrQixHQUF1QjtBQUMvQyxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssTUFBTSxrQkFBa0I7QUFFN0IsWUFBTSxFQUFFLEdBQUcsRUFBRSxJQUFJLEtBQUssd0JBQXdCLENBQUM7QUFDL0MsWUFBTSxZQUFZLEtBQUssa0JBQWtCLEtBQUs7QUFHOUMsWUFBTSxRQUFRLEtBQUssb0JBQW9CLEdBQUcsR0FBRyxTQUFTO0FBQ3RELFVBQUksT0FBTztBQUNULGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssV0FBVyxNQUFNLE1BQU07QUFDNUIsYUFBSyxNQUFNLGlCQUFpQjtBQUM1QjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLE9BQU8sS0FBSyxXQUFXLHNCQUFzQjtBQUNuRCxpQkFBV0EsU0FBUSxLQUFLLE9BQU87QUFDN0IsWUFBSUEsTUFBSyxXQUFXQSxNQUFLLFVBQVc7QUFDcEMsY0FBTSxJQUFJLEtBQUssT0FBT0EsTUFBSyxJQUFJLEtBQUssS0FBSyxRQUFRQSxNQUFLLElBQUksS0FBSyxLQUFLLE1BQU07QUFDMUUsWUFBSSxJQUFJLElBQUk7QUFDVixlQUFLLFdBQVdBLE1BQUssRUFBRTtBQUN2QixlQUFLLE1BQU0sY0FBYyxHQUFHO0FBQzVCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLE9BQ0osS0FBSyxNQUFNLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLGtCQUFrQixDQUFDLEVBQUUsV0FBVyxDQUFDLEVBQUUsU0FBUyxLQUNqRixLQUFLLE1BQU0sS0FBSyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFdBQVcsQ0FBQyxFQUFFLFNBQVM7QUFDbkQsVUFBSSxDQUFDLEtBQU07QUFFWCxXQUFLLFdBQVcsS0FBSyxFQUFFO0FBQ3ZCLFVBQUksVUFBVTtBQUNkLFVBQUksV0FBVztBQUNmLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxVQUFVLFFBQVEsS0FBSztBQUM5QyxjQUFNLEtBQUssS0FBSyxVQUFVLENBQUM7QUFDM0IsWUFBSSxHQUFHLFFBQVM7QUFDaEIsY0FBTSxJQUFJLEtBQUssTUFBTSxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUN2QyxZQUFJLElBQUksVUFBVTtBQUNoQixxQkFBVztBQUNYLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFdBQVcsR0FBRztBQUNoQixhQUFLLFVBQVUsT0FBTyxFQUFFLElBQUksTUFBTSxHQUFHLEtBQU0sR0FBSTtBQUMvQyxhQUFLLFVBQVUsT0FBTyxFQUFFLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBSTtBQUMvQyxhQUFLLG1CQUFtQixFQUFFLFFBQVEsS0FBSyxJQUFJLFNBQVMsUUFBUTtBQUM1RCxhQUFLLE1BQU0saUJBQWlCO0FBQUEsTUFDOUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsR0FBdUI7QUFDL0MsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixZQUFNLEVBQUUsR0FBRyxFQUFFLElBQUksS0FBSyx3QkFBd0IsQ0FBQztBQUUvQyxVQUFJLEtBQUssa0JBQWtCO0FBQ3pCLGNBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssaUJBQWtCLE1BQU07QUFDMUUsY0FBTSxLQUFLLE1BQU0sVUFBVSxLQUFLLGlCQUFpQixPQUFPO0FBQ3hELFlBQUksTUFBTSxDQUFDLEdBQUcsU0FBUztBQUNyQixhQUFHLElBQUksTUFBTSxHQUFHLEtBQU0sR0FBSTtBQUMxQixhQUFHLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBSTtBQUFBLFFBQzVCO0FBQ0E7QUFBQSxNQUNGO0FBRUEsV0FBSyxnQkFBZ0IsS0FBSyxvQkFBb0IsR0FBRyxHQUFHLEVBQUU7QUFDdEQsV0FBSyxXQUFXLE1BQU0sU0FBUyxLQUFLLGdCQUFnQixTQUFTO0FBQUEsSUFDL0Q7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixXQUFLLG1CQUFtQjtBQUFBLElBQzFCO0FBQUEsSUFFUSx1QkFBdUIsSUFBa0I7QUFDL0MsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUUvQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksYUFBYTtBQUVqQixVQUFJLEtBQUssU0FBUyxJQUFJLE1BQU0sRUFBRyxjQUFhLE9BQU87QUFDbkQsVUFBSSxLQUFLLFNBQVMsSUFBSSxNQUFNLEVBQUcsY0FBYSxPQUFPO0FBQ25ELFVBQUksS0FBSyxTQUFTLElBQUksTUFBTSxLQUFLLEtBQUssU0FBUyxJQUFJLFdBQVcsRUFBRyxjQUFhLE1BQU07QUFDcEYsVUFBSSxLQUFLLFNBQVMsSUFBSSxNQUFNLEtBQUssS0FBSyxTQUFTLElBQUksWUFBWSxFQUFHLGNBQWEsTUFBTTtBQUNyRixVQUFJLEtBQUssU0FBUyxJQUFJLE1BQU0sS0FBSyxLQUFLLFNBQVMsSUFBSSxXQUFXLEVBQUcsZUFBYyxNQUFNO0FBQ3JGLFVBQUksS0FBSyxTQUFTLElBQUksTUFBTSxLQUFLLEtBQUssU0FBUyxJQUFJLFNBQVMsRUFBRyxlQUFjLE1BQU07QUFHbkYsWUFBTSxPQUFPLFVBQVUsY0FBYztBQUNyQyxZQUFNLE1BQU0sT0FBTyxDQUFDO0FBQ3BCLFVBQUksS0FBSztBQUNQLGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzVELGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzVELGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzVELFlBQUksR0FBSSxjQUFhLEtBQUssTUFBTTtBQUNoQyxZQUFJLEdBQUksY0FBYSxLQUFLLE9BQU87QUFDakMsWUFBSSxHQUFJLGVBQWMsS0FBSyxNQUFNO0FBQUEsTUFDbkM7QUFFQSxVQUFJLGNBQWMsS0FBSyxjQUFjLEtBQUssZUFBZSxHQUFHO0FBQzFELGFBQUssT0FBTyxZQUFZLE1BQU0sS0FBSyxPQUFPLFlBQVksV0FBVyxNQUFNLElBQUk7QUFDM0UsYUFBSyxPQUFPLGVBQWUsTUFBTSxLQUFLLE9BQU8sZUFBZSxXQUFXLEdBQUssQ0FBRztBQUMvRSxhQUFLLE9BQU8sV0FBVyxRQUFRLEtBQUssT0FBTyxXQUFXLFVBQVU7QUFDaEUsYUFBSyxZQUFZLFFBQVEsS0FBSyxPQUFPLFVBQVUsUUFBUSxDQUFDO0FBQ3hELGFBQUssWUFBWSxRQUFRLEtBQUssT0FBTyxhQUFhLFFBQVEsQ0FBQztBQUMzRCxhQUFLLGFBQWEsUUFBUSxPQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sUUFBUSxDQUFDO0FBQ2pFLGFBQUsscUJBQXFCO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBdUIsR0FBVyxHQUFpQjtBQUN6RCxXQUFLLFVBQVUsS0FBSztBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sU0FBUztBQUFBLFFBQ1QsTUFBTTtBQUFBLFFBQ04sT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUNELGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDdEMsY0FBTSxNQUFNLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFDbkMsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQjtBQUFBLFVBQ0E7QUFBQSxVQUNBLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzdCLFNBQVM7QUFBQSxVQUNULE1BQU0sSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzFCLE9BQU8sSUFBSSxNQUFNLElBQUksWUFBWSxJQUFJLE1BQU0sSUFBSSxZQUFZO0FBQUEsVUFDM0QsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxzQkFBc0IsR0FBVyxHQUFXLE9BQXFCO0FBQ3ZFLFdBQUssVUFBVSxLQUFLO0FBQUEsUUFDbEI7QUFBQSxRQUNBO0FBQUEsUUFDQSxJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsUUFDVCxNQUFNO0FBQUEsUUFDTixPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsTUFDUixDQUFDO0FBQ0QsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN0QyxjQUFNLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUNuQyxhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCO0FBQUEsVUFDQTtBQUFBLFVBQ0EsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDNUIsU0FBUztBQUFBLFVBQ1QsTUFBTTtBQUFBLFVBQ04sT0FBTyxJQUFJLE1BQU0sSUFBSSxZQUFZO0FBQUEsVUFDakMsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBZ0IsSUFBa0I7QUFDeEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZ0JBQWdCO0FBQ3BCLFVBQUksZ0JBQWdCO0FBQ3BCLFVBQUksaUJBQWlCO0FBQ3JCLFVBQUksaUJBQWlCO0FBQ3JCLFVBQUksWUFBWSxLQUFLLE1BQU07QUFFM0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDaEQsY0FBTSxNQUFNLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDOUIsWUFBSSxLQUFLLFlBQVksSUFBSSxlQUFlLEtBQUssWUFBWSxJQUFJLGNBQWMsSUFBSSxVQUFVO0FBQ3ZGLHNCQUFZO0FBQ1osMkJBQWlCLElBQUk7QUFDckIsMkJBQWlCLElBQUk7QUFDckIsNEJBQWtCLElBQUk7QUFDdEIsMkJBQWlCLEtBQUssSUFBSSxnQkFBZ0IsSUFBSSxRQUFRO0FBQ3RELHNCQUFZLElBQUk7QUFFaEIsY0FBSSxDQUFDLEtBQUssTUFBTSxpQkFBaUIsU0FBUyxDQUFDLEdBQUc7QUFDNUMsaUJBQUssTUFBTSxpQkFBaUIsS0FBSyxDQUFDO0FBQ2xDLGlCQUFLLE1BQU0scUJBQXFCO0FBQ2hDLGlCQUFLLE1BQU0sZUFBZTtBQUFBLFVBQzVCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLE1BQU0sU0FBUztBQUNwQixZQUFNLGtCQUFrQixZQUFZLElBQUk7QUFDeEMsV0FBSyxNQUFNLGNBQWMsa0JBQWtCLEtBQUssTUFBTSxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRztBQUN2RixXQUFLLE1BQU0sWUFBWTtBQUN2QixVQUFJLFdBQVc7QUFDYixhQUFLLE1BQU0sYUFBYTtBQUN4QixhQUFLLE1BQU0sZ0JBQWdCO0FBQzNCLGFBQUssTUFBTSxjQUFjO0FBQ3pCLGFBQUssTUFBTSxXQUFXO0FBQUEsTUFDeEI7QUFFQSxVQUFJLEtBQUssTUFBTSxxQkFBcUIsR0FBRztBQUNyQyxhQUFLLE1BQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxxQkFBcUIsRUFBRTtBQUFBLE1BQ2hGO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHTyxLQUFLLElBQWtCO0FBQzVCLFlBQU0sU0FBUyxNQUFNLElBQUksR0FBRyxHQUFHO0FBQy9CLFdBQUssUUFBUTtBQUViLFVBQUksS0FBSyxhQUFhLEVBQUcsTUFBSyxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssYUFBYSxNQUFNO0FBQy9FLFVBQUksS0FBSyxnQkFBZ0IsRUFBRyxNQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixTQUFTLEdBQUc7QUFHOUYsZUFBUyxJQUFJLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbkQsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRyxNQUFLLFVBQVUsT0FBTyxHQUFHLENBQUM7QUFBQSxNQUM3QztBQUVBLFVBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLFFBQVE7QUFDN0MsYUFBSyx1QkFBdUIsTUFBTTtBQUNsQyxhQUFLLFlBQVksU0FBUyxLQUFLO0FBQy9CLGFBQUssZ0JBQWdCLFNBQVMsS0FBSyxlQUFlO0FBQUEsTUFDcEQ7QUFHQSxZQUFNLE9BQU8sS0FBSyxRQUFRLFlBQVksS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBR25GLFlBQU0sY0FBYyxLQUFLLGdCQUFnQjtBQUN6QyxVQUFJLEtBQUssV0FBVyxhQUFhLGVBQWUsQ0FBQyxLQUFLLFdBQVc7QUFDL0QsYUFBSyxNQUFNLGFBQWE7QUFBQSxNQUMxQjtBQUNBLFdBQUssWUFBWTtBQUVqQixVQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsS0FBSyxRQUFRO0FBQzdDLGFBQUssZUFBZTtBQUNwQixhQUFLLG1CQUFtQixLQUFLO0FBRTdCLFlBQUksYUFBYTtBQUNqQixZQUFJLGFBQWE7QUFFakIsbUJBQVcsUUFBUSxLQUFLLE9BQU87QUFDN0IsZ0JBQU0sTUFBTSxLQUFLLFFBQVEsU0FBUyxNQUFNLEtBQUssVUFBVSxRQUFRLEtBQUssZUFBZTtBQUNuRixjQUFJLElBQUksVUFBVTtBQUNoQix5QkFBYTtBQUNiLGlCQUFLLE1BQU0sY0FBYztBQUFBLFVBQzNCO0FBQ0EsY0FBSSxJQUFJLGFBQWE7QUFDbkIsaUJBQUssTUFBTSxnQkFBZ0I7QUFDM0IsaUJBQUssc0JBQXNCLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxLQUFLO0FBQ3JELGlCQUFLLGdCQUFnQjtBQUVyQixrQkFBTSxhQUFhLEtBQUssTUFBTSxLQUFLLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxDQUFDLEVBQUUsU0FBUztBQUNwRSxnQkFBSSxXQUFZLE1BQUssV0FBVyxXQUFXLEVBQUU7QUFBQSxVQUMvQztBQUNBLGNBQUksSUFBSSxlQUFlO0FBQ3JCLGlCQUFLLG9CQUFvQixJQUFJO0FBQzdCO0FBQUEsVUFDRjtBQUNBLGNBQUksQ0FBQyxLQUFLLFFBQVMsY0FBYTtBQUFBLFFBQ2xDO0FBRUEsWUFBSSxjQUFjLEtBQUssb0JBQW9CLElBQUk7QUFDN0MsZUFBSyxNQUFNLGlCQUFpQjtBQUFBLFFBQzlCO0FBRUEsWUFBSSxjQUFjLEtBQUssTUFBTSxTQUFTLEdBQUc7QUFDdkMsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxNQUNGO0FBRUEsV0FBSyxpQkFBaUI7QUFDdEIsVUFBSSxLQUFLLGlCQUFpQixNQUFNO0FBQzlCLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQW9CLE1BQXVCO0FBQ2pELFdBQUssTUFBTSxpQkFBaUI7QUFDNUIsV0FBSyx1QkFBdUIsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUMxQyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxrQkFBa0IsR0FBRyxLQUFLLElBQUksNkNBQTZDLEtBQUssa0JBQWtCLFFBQVEsQ0FBQyxDQUFDO0FBQ2pILFdBQUssU0FBUztBQUNkLFdBQUssZUFBZSxjQUFjLEtBQUs7QUFDdkMsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sWUFBWSxLQUFLLE1BQU0sT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEVBQUUsWUFBWSxDQUFDO0FBQ3JFLFlBQU0sWUFBWSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sSUFBSSxDQUFDLE1BQU0sRUFBRSxVQUFVLENBQUM7QUFDakUsWUFBTSxVQUNKLEtBQUssY0FBYyxJQUFJLEtBQUssTUFBTSxLQUFLLGtCQUFrQixLQUFLLFdBQVcsSUFBSSxLQUFLLFFBQVE7QUFFNUYsWUFBTSxpQkFBaUIsWUFBWSxLQUFLLEtBQUssTUFBTSxZQUFZLEdBQUcsSUFBSSxZQUFZLEtBQUssS0FBSyxNQUFNLFlBQVksR0FBRyxJQUFJO0FBQ3JILFlBQU0sb0JBQW9CLEtBQUssTUFBTyxVQUFVLE1BQU8sSUFBSTtBQUMzRCxZQUFNLGNBQWMsWUFBWSxpQkFBaUI7QUFFakQsV0FBSyxXQUFXO0FBQ2hCLFdBQUssU0FBUyxlQUFlLEtBQUssSUFBSSxLQUFLLFNBQVMsY0FBYyxLQUFLLFlBQVksQ0FBQztBQUNwRixXQUFLLFNBQVMsc0JBQXNCLEtBQUs7QUFBQSxRQUN2QyxLQUFLLFNBQVM7QUFBQSxRQUNkLEtBQUssSUFBSSxZQUFZLFNBQVMsR0FBRyxLQUFLLFlBQVksQ0FBQztBQUFBLE1BQ3JEO0FBQ0EsV0FBSyxZQUFZO0FBRWpCLFdBQUssYUFBYTtBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBRUEsV0FBSyxhQUFhLGNBQWMsR0FBRyxLQUFLLEtBQUssSUFBSSxtQkFBYyxLQUFLLEtBQUssS0FBSyxZQUFZLENBQUM7QUFDM0YsV0FBSyxhQUFhLGNBQWMsS0FBSyxVQUFVLGVBQWUsQ0FBQztBQUMvRCxXQUFLLGNBQWMsY0FBYyxLQUFLLGVBQWUsZUFBZSxDQUFDLEtBQUssS0FBSyxNQUFNLFNBQVMsQ0FBQztBQUMvRixXQUFLLFlBQVksY0FBYyxLQUFLLGtCQUFrQixlQUFlLENBQUMsS0FBSyxPQUFPO0FBQ2xGLFdBQUssYUFBYSxjQUFjLElBQUksS0FBSyxRQUFRLGVBQWUsQ0FBQztBQUVqRSxXQUFLLGNBQWMsY0FDakIsS0FBSyxZQUFZLElBQUksWUFBWSxTQUFTLG9CQUFvQjtBQUVoRSxVQUFJLEtBQUssWUFBWSxLQUFLLFlBQVksUUFBUTtBQUM1QyxhQUFLLGlCQUFpQixjQUFjLElBQUksS0FBSyxRQUFRLGVBQWUsQ0FBQztBQUNyRSxhQUFLLGNBQWMsY0FBYyxJQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsYUFBYSxLQUFLLE9BQU8sRUFBRSxlQUFlLENBQUM7QUFBQSxNQUN6RztBQUVBLFdBQUssU0FBUztBQUNkLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsV0FBSyxVQUFVLGNBQWMsR0FBRyxLQUFLLE9BQU8sVUFBVSxRQUFRLENBQUMsQ0FBQztBQUNoRSxXQUFLLFVBQVUsY0FBYyxHQUFHLEtBQUssT0FBTyxhQUFhLFFBQVEsQ0FBQyxDQUFDO0FBQ25FLFdBQUssV0FBVyxjQUFjLEdBQUcsS0FBSyxNQUFNLEtBQUssT0FBTyxRQUFRLENBQUM7QUFBQSxJQUNuRTtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sUUFBUSxLQUFLLE1BQU0sUUFBUTtBQUNqQyxXQUFLLFVBQVUsY0FBYyxRQUFRLFVBQVU7QUFDL0MsV0FBSyxVQUFVLFVBQVUsT0FBTyxTQUFTLEtBQUs7QUFBQSxJQUNoRDtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFdBQUssZUFBZSxVQUFVLE9BQU8sVUFBVSxLQUFLLFdBQVcsT0FBTztBQUN0RSxXQUFLLG1CQUFtQixVQUFVLE9BQU8sVUFBVSxLQUFLLFdBQVcsWUFBWTtBQUMvRSxXQUFLLGtCQUFrQixVQUFVLE9BQU8sVUFBVSxLQUFLLFdBQVcsVUFBVTtBQUM1RSxXQUFLLGlCQUFpQixVQUFVLE9BQU8sVUFBVSxLQUFLLFdBQVcsU0FBUztBQUFBLElBQzVFO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLGVBQWUsS0FBSyxNQUFNLE9BQU8sQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFO0FBQ3pELFdBQUssWUFBWSxjQUFjLEdBQUcsS0FBSyxLQUFLLElBQUksU0FBTSxLQUFLLEtBQUssS0FBSyxZQUFZLENBQUM7QUFDbEYsV0FBSyxjQUFjLGNBQWMsR0FBRyxZQUFZLElBQUksS0FBSyxNQUFNLE1BQU07QUFDckUsV0FBSyxVQUFVLGNBQWMsSUFBSSxLQUFLLFFBQVEsZUFBZSxDQUFDO0FBRTlELFlBQU0sT0FBTyxLQUFLLFFBQVE7QUFDMUIsV0FBSyxZQUFZLGNBQWMsR0FBRyxJQUFJO0FBQ3RDLFdBQUssV0FBVyxNQUFNLFFBQVEsR0FBRyxJQUFJO0FBQ3JDLFdBQUssV0FBVyxZQUNkLGdCQUFnQixRQUFRLEtBQUssYUFBYSxRQUFRLEtBQUssYUFBYTtBQUV0RSxXQUFLLFVBQVUsY0FBYyxRQUFRLEtBQUssUUFBUSxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBRTFFLFlBQU0sT0FBTyxLQUFLLFFBQVE7QUFDMUIsV0FBSyxZQUFZLGNBQWMsUUFBUSxJQUFJO0FBQzNDLFdBQUssWUFBWSxZQUFZLGlCQUFpQixRQUFRLEtBQUssV0FBVyxRQUFRLEtBQUssWUFBWTtBQUUvRixXQUFLLFVBQVUsVUFBVSxPQUFPLFVBQVUsS0FBSyxRQUFRLE1BQU0sSUFBSTtBQUNqRSxXQUFLLFVBQVUsVUFBVSxPQUFPLFVBQVUsS0FBSyxRQUFRLE1BQU0sT0FBTztBQUNwRSxXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsS0FBSyxRQUFRLE1BQU0sS0FBSztBQUVuRSxZQUFNLGFBQ0osS0FBSyxNQUFNLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLGNBQWMsS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUN0RSxZQUFNLFNBQVMsS0FBSyxNQUFNLFlBQVksY0FBYyxDQUFDO0FBQ3JELFdBQUssYUFBYSxjQUFjLEdBQUcsTUFBTTtBQUN6QyxXQUFLLFlBQVksTUFBTSxRQUFRLEdBQUcsTUFBTTtBQUN4QyxXQUFLLFlBQVksWUFDZixnQkFBZ0IsVUFBVSxLQUFLLGFBQWEsVUFBVSxLQUFLLGFBQWE7QUFDMUUsV0FBSyxVQUFVLGNBQWMsS0FBSyxLQUFLO0FBRXZDLFdBQUssY0FBYyxVQUFVO0FBQUEsUUFDM0I7QUFBQSxRQUNBLEtBQUssV0FBVyxjQUFjLEtBQUssTUFBTSxVQUFVLEtBQUssTUFBTSxxQkFBcUI7QUFBQSxNQUNyRjtBQUNBLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVRLFNBQWU7QUFDckIsV0FBSyxTQUFTLFdBQVcsS0FBSyxZQUFZLEtBQUssU0FBUyxLQUFLLFNBQVM7QUFBQSxRQUNwRSxNQUFNLEtBQUs7QUFBQSxRQUNYLE1BQU0sS0FBSztBQUFBLFFBQ1gsVUFBVSxLQUFLO0FBQUEsUUFDZixRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixnQkFBZ0IsS0FBSztBQUFBLFFBQ3JCLGtCQUFrQixLQUFLO0FBQUEsUUFDdkIsZUFBZSxLQUFLO0FBQUEsUUFDcEIsV0FBVyxLQUFLO0FBQUEsUUFDaEIsWUFBWSxLQUFLO0FBQUEsUUFDakIsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixlQUFlLEtBQUs7QUFBQSxRQUNwQixpQkFBaUIsS0FBSztBQUFBLFFBQ3RCLGlCQUFpQixLQUFLO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssU0FBUztBQUFBLFFBQ1osS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLE1BQ1A7QUFBQSxJQUNGO0FBQUEsSUFFUSxPQUFPLENBQUMsVUFBd0I7QUFDdEMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxPQUFRLFFBQVEsS0FBSyxlQUFlLEdBQUksQ0FBQztBQUM1RSxXQUFLLGNBQWM7QUFFbkIsV0FBSyxLQUFLLEVBQUU7QUFDWixXQUFLLE9BQU87QUFFWixXQUFLLFFBQVEsc0JBQXNCLEtBQUssSUFBSTtBQUFBLElBQzlDO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxPQUFPO0FBQ2IsYUFBTyxPQUFPO0FBQUEsUUFDWixJQUFJLFFBQXlCO0FBQzNCLGdCQUFNLFVBQ0osS0FBSyxNQUFNLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLGNBQWMsS0FBSyxLQUFLLE1BQU0sQ0FBQztBQUN0RSxpQkFBTztBQUFBLFlBQ0wsUUFBUSxLQUFLO0FBQUEsWUFDYixPQUFPLEtBQUs7QUFBQSxZQUNaLE9BQU8sS0FBSyxNQUFNLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFBQSxZQUM5QyxXQUFXLEtBQUs7QUFBQSxZQUNoQixVQUFVLEtBQUssS0FBSztBQUFBLFlBQ3BCLGtCQUFrQixLQUFLLFFBQVE7QUFBQSxZQUMvQixlQUFlLE9BQU8sS0FBSyxRQUFRLGNBQWMsUUFBUSxDQUFDLENBQUM7QUFBQSxZQUMzRCxjQUFjLEtBQUssUUFBUTtBQUFBLFlBQzNCLGtCQUFrQixLQUFLLE1BQU07QUFBQSxZQUM3QixjQUFjLEtBQUssTUFBTSxPQUFPLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUFBLFlBQ2xELFlBQVksS0FBSyxNQUFNO0FBQUEsWUFDdkIsUUFBUTtBQUFBLGNBQ04sR0FBRyxRQUFRLFNBQVMsS0FBSyxHQUFHLFFBQVEsQ0FBQyxDQUFDO0FBQUEsY0FDdEMsR0FBRyxRQUFRLFNBQVMsS0FBSyxLQUFLLFFBQVEsQ0FBQyxDQUFDO0FBQUEsY0FDeEMsWUFBWSxLQUFLLE1BQU0sU0FBUyxjQUFjLENBQUM7QUFBQSxZQUNqRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLFNBQVMsVUFBVTtBQUN6QixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxNQUFNO0FBQUEsVUFDbEI7QUFDQSxlQUFLLE9BQU87QUFBQSxRQUNkO0FBQUEsUUFDQSxRQUFjO0FBQ1osZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFNBQWU7QUFDYixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsVUFBVSxPQUFxQjtBQUM3QixlQUFLLFNBQVMsT0FBTyxJQUFJO0FBQ3pCLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxRQUNBLFVBQVUsU0FBcUM7QUFDN0MsY0FBSSxRQUFRLGNBQWMsUUFBVztBQUNuQyxpQkFBSyxPQUFPLFlBQVksTUFBTSxRQUFRLFdBQVcsTUFBTSxJQUFJO0FBQzNELGlCQUFLLFlBQVksUUFBUSxLQUFLLE9BQU8sVUFBVSxRQUFRLENBQUM7QUFBQSxVQUMxRDtBQUNBLGNBQUksUUFBUSxpQkFBaUIsUUFBVztBQUN0QyxpQkFBSyxPQUFPLGVBQWUsTUFBTSxRQUFRLGNBQWMsR0FBSyxDQUFHO0FBQy9ELGlCQUFLLFlBQVksUUFBUSxLQUFLLE9BQU8sYUFBYSxRQUFRLENBQUM7QUFBQSxVQUM3RDtBQUNBLGNBQUksUUFBUSxhQUFhLFFBQVc7QUFDbEMsaUJBQUssT0FBTyxXQUFXLFFBQVEsUUFBUSxRQUFRO0FBQy9DLGlCQUFLLGFBQWEsUUFBUSxPQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sUUFBUSxDQUFDO0FBQUEsVUFDbkU7QUFDQSxlQUFLLHFCQUFxQjtBQUMxQixlQUFLLFFBQVEsWUFBWSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssT0FBTyxLQUFLLElBQUk7QUFDdEUsZUFBSyxhQUFhO0FBQ2xCLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxRQUNBLHVCQUE2QjtBQUMzQixlQUFLLE1BQU0sU0FBUztBQUNwQixlQUFLLE1BQU0sWUFBWTtBQUN2QixlQUFLLE1BQU0scUJBQXFCO0FBQ2hDLGVBQUssTUFBTSxhQUFhO0FBQ3hCLGVBQUssTUFBTSxnQkFBZ0I7QUFDM0IsZUFBSyxNQUFNLGNBQWM7QUFDekIsZUFBSyxNQUFNLFdBQVc7QUFDdEIsZUFBSyxRQUFRLFlBQVksS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQ3RFLGVBQUssYUFBYTtBQUNsQixlQUFLLE9BQU87QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxNQUFNLElBQUksZUFBZTtBQUMvQixPQUFLLElBQUksS0FBSzsiLAogICJuYW1lcyI6IFsic2hpcCJdCn0K
