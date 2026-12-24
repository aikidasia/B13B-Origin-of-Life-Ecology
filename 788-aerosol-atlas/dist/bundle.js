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
  var AtmosphericAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    lastSfxTime = /* @__PURE__ */ new Map();
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "aerosol_atlas_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async initAndUnlock() {
      this.manager.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        try {
          await this.manager.load({
            bgm: "assets/audio/ambient_atmosphere.mp3"
          });
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 1200 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    canPlay(key, gapMs) {
      if (this.manager.isMuted()) return false;
      const ctx = this.manager.context;
      if (!ctx || ctx.state !== "running") return false;
      const now = performance.now();
      const prev = this.lastSfxTime.get(key) ?? 0;
      if (now - prev < gapMs) return false;
      this.lastSfxTime.set(key, now);
      return true;
    }
    getBus() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state !== "running" || this.manager.isMuted()) {
        return null;
      }
      return { ctx, out };
    }
    playNodePlace() {
      if (!this.canPlay("nodePlace", 80)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [523.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.28 + i * 0.04);
        gain.gain.setValueAtTime(1e-3, t + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.14 - i * 0.03, t + 0.02 + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.34 + i * 0.04);
        osc.connect(gain).connect(out);
        osc.start(t + i * 0.04);
        osc.stop(t + 0.38 + i * 0.04);
      });
    }
    playNodeRemove() {
      if (!this.canPlay("nodeRemove", 80)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 0.16);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.18);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.2);
    }
    playAmazonFertilize() {
      if (!this.canPlay("amazon", 260)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const notes = [392, 493.88, 587.33];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + idx * 0.045);
        gain.gain.setValueAtTime(1e-3, t + idx * 0.045);
        gain.gain.linearRampToValueAtTime(0.09, t + idx * 0.045 + 0.025);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + idx * 0.045 + 0.36);
        osc.connect(gain).connect(out);
        osc.start(t + idx * 0.045);
        osc.stop(t + idx * 0.045 + 0.4);
      });
    }
    playAlgalBloom() {
      if (!this.canPlay("bloom", 320)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        const start = t + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.085, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + 0.48);
        osc.connect(gain).connect(out);
        osc.start(start);
        osc.stop(start + 0.52);
      });
    }
    playRainSeed() {
      if (!this.canPlay("rain", 350)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [659.25, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + i * 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.25 + i * 0.06);
        gain.gain.setValueAtTime(1e-3, t + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.02 + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.3 + i * 0.06);
        osc.connect(gain).connect(out);
        osc.start(t + i * 0.06);
        osc.stop(t + 0.34 + i * 0.06);
      });
    }
    playCityFilter() {
      if (!this.canPlay("filter", 120)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.16);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.26);
    }
    playCityAlert() {
      if (!this.canPlay("cityAlert", 1800)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [0, 0.14].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(310, t + offset);
        gain.gain.setValueAtTime(1e-3, t + offset);
        gain.gain.linearRampToValueAtTime(0.09, t + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + offset + 0.11);
        osc.connect(gain).connect(out);
        osc.start(t + offset);
        osc.stop(t + offset + 0.13);
      });
    }
    playVolcanoErupt() {
      if (!this.canPlay("volcano", 500)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const duration = 0.7;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.05 * white) / 1.05;
        data[i] = last * 3.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220, t);
      filter.frequency.exponentialRampToValueAtTime(75, t + duration);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.26, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + duration);
      noise.connect(filter).connect(gain).connect(out);
      noise.start(t);
      noise.stop(t + duration);
    }
    playAshDisperse() {
      if (!this.canPlay("disperse", 100)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.22);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.25);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.27);
    }
    playStardust() {
      if (!this.canPlay("stardust", 400)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [1046.5, 1318.5, 1567.98].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + i * 0.05);
        gain.gain.setValueAtTime(1e-3, t + i * 0.05);
        gain.gain.linearRampToValueAtTime(0.075, t + i * 0.05 + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + i * 0.05 + 0.42);
        osc.connect(gain).connect(out);
        osc.start(t + i * 0.05);
        osc.stop(t + i * 0.05 + 0.45);
      });
    }
    playSatelliteToggle(enabled) {
      if (!this.canPlay("sat", 90)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(enabled ? 480 : 720, t);
      osc.frequency.exponentialRampToValueAtTime(enabled ? 860 : 420, t + 0.14);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.17);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.18);
    }
    playCycleComplete() {
      if (!this.canPlay("cycle", 400)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const st = t + i * 0.08;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(1e-3, st);
        gain.gain.linearRampToValueAtTime(0.12, st + 0.025);
        gain.gain.exponentialRampToValueAtTime(8e-4, st + 0.55);
        osc.connect(gain).connect(out);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    }
    playGameOver() {
      if (!this.canPlay("gameover", 400)) return;
      const bus = this.getBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const t = ctx.currentTime;
      [392, 349.23, 293.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 600;
        const st = t + i * 0.16;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(1e-3, st);
        gain.gain.linearRampToValueAtTime(0.09, st + 0.03);
        gain.gain.exponentialRampToValueAtTime(8e-4, st + 0.5);
        osc.connect(filter).connect(gain).connect(out);
        osc.start(st);
        osc.stop(st + 0.55);
      });
    }
  };

  // src/worldData.ts
  var CONTINENTS = [
    {
      name: "NORTH AMERICA",
      labelPos: { x: 0.14, y: 0.25 },
      points: [
        { x: 0.04, y: 0.14 },
        { x: 0.12, y: 0.11 },
        { x: 0.21, y: 0.12 },
        { x: 0.27, y: 0.17 },
        { x: 0.29, y: 0.24 },
        { x: 0.25, y: 0.3 },
        { x: 0.23, y: 0.37 },
        { x: 0.21, y: 0.42 },
        { x: 0.18, y: 0.45 },
        { x: 0.14, y: 0.43 },
        { x: 0.11, y: 0.38 },
        { x: 0.07, y: 0.31 },
        { x: 0.04, y: 0.22 }
      ]
    },
    {
      name: "GREENLAND",
      points: [
        { x: 0.3, y: 0.08 },
        { x: 0.37, y: 0.07 },
        { x: 0.4, y: 0.13 },
        { x: 0.35, y: 0.18 },
        { x: 0.3, y: 0.15 }
      ]
    },
    {
      name: "SOUTH AMERICA",
      labelPos: { x: 0.28, y: 0.72 },
      accent: "forest",
      points: [
        { x: 0.2, y: 0.49 },
        { x: 0.26, y: 0.49 },
        { x: 0.33, y: 0.55 },
        { x: 0.37, y: 0.63 },
        { x: 0.35, y: 0.74 },
        { x: 0.3, y: 0.84 },
        { x: 0.25, y: 0.91 },
        { x: 0.22, y: 0.87 },
        { x: 0.21, y: 0.75 },
        { x: 0.18, y: 0.63 },
        { x: 0.18, y: 0.54 }
      ]
    },
    {
      name: "EUROPE",
      labelPos: { x: 0.54, y: 0.2 },
      points: [
        { x: 0.46, y: 0.26 },
        { x: 0.48, y: 0.19 },
        { x: 0.53, y: 0.13 },
        { x: 0.6, y: 0.12 },
        { x: 0.64, y: 0.17 },
        { x: 0.63, y: 0.26 },
        { x: 0.58, y: 0.3 },
        { x: 0.52, y: 0.3 },
        { x: 0.46, y: 0.3 }
      ]
    },
    {
      name: "AFRICA",
      labelPos: { x: 0.55, y: 0.67 },
      accent: "desert",
      points: [
        { x: 0.45, y: 0.35 },
        { x: 0.52, y: 0.33 },
        { x: 0.6, y: 0.35 },
        { x: 0.65, y: 0.44 },
        { x: 0.67, y: 0.53 },
        { x: 0.63, y: 0.66 },
        { x: 0.59, y: 0.78 },
        { x: 0.54, y: 0.84 },
        { x: 0.5, y: 0.76 },
        { x: 0.49, y: 0.63 },
        { x: 0.45, y: 0.55 },
        { x: 0.43, y: 0.44 }
      ]
    },
    {
      name: "ASIA",
      labelPos: { x: 0.76, y: 0.24 },
      points: [
        { x: 0.64, y: 0.14 },
        { x: 0.74, y: 0.11 },
        { x: 0.86, y: 0.13 },
        { x: 0.94, y: 0.19 },
        { x: 0.93, y: 0.31 },
        { x: 0.88, y: 0.41 },
        { x: 0.83, y: 0.49 },
        { x: 0.77, y: 0.47 },
        { x: 0.73, y: 0.54 },
        { x: 0.69, y: 0.45 },
        { x: 0.65, y: 0.4 },
        { x: 0.64, y: 0.29 }
      ]
    },
    {
      name: "JAPAN",
      points: [
        { x: 0.9, y: 0.32 },
        { x: 0.93, y: 0.34 },
        { x: 0.91, y: 0.4 },
        { x: 0.88, y: 0.38 }
      ]
    },
    {
      name: "AUSTRALIA",
      labelPos: { x: 0.85, y: 0.78 },
      points: [
        { x: 0.79, y: 0.71 },
        { x: 0.87, y: 0.69 },
        { x: 0.92, y: 0.75 },
        { x: 0.9, y: 0.84 },
        { x: 0.83, y: 0.85 },
        { x: 0.78, y: 0.79 }
      ]
    }
  ];
  var OCEAN_LABELS = [
    { name: "ATLANTIC OCEAN", x: 0.37, y: 0.3 },
    { name: "SOUTH ATLANTIC", x: 0.42, y: 0.75 },
    { name: "INDIAN OCEAN", x: 0.7, y: 0.68 },
    { name: "PACIFIC", x: 0.95, y: 0.6 }
  ];
  var CYCLES = [
    {
      cycle: 1,
      title: "SAHARAN TRADE WINDS",
      subtitle: "Guide golden phosphorus to the Amazon & iron to the Warm Atlantic",
      duration: 42,
      dustRate: 1,
      volcanoInterval: 999,
      stardustInterval: 17
    },
    {
      cycle: 2,
      title: "MONSOON & ASH CLASH",
      subtitle: "Seed rainclouds & deflect or disperse volcanic ash plumes",
      duration: 46,
      dustRate: 1.2,
      volcanoInterval: 17,
      stardustInterval: 14
    },
    {
      cycle: 3,
      title: "TRANS-PACIFIC ENGINE",
      subtitle: "Gobi dust & Pacific Warm Pool active \u2014 shield Tokyo & Madrid",
      duration: 48,
      dustRate: 1.4,
      volcanoInterval: 15,
      stardustInterval: 12
    },
    {
      cycle: 4,
      title: "PLANETARY EQUILIBRIUM",
      subtitle: "Sustain global biosphere & clean air to complete the Atlas",
      duration: 50,
      dustRate: 1.55,
      volcanoInterval: 13,
      stardustInterval: 10
    }
  ];
  function createInitialDustSources() {
    return [
      {
        id: "sahara",
        name: "SAHARA ENGINE",
        x: 0.53,
        y: 0.45,
        radius: 0.052,
        baseAngle: Math.PI * 0.96,
        // Blows westward across the Atlantic
        activeFromCycle: 1,
        emitTimer: 0,
        pulse: 0
      },
      {
        id: "gobi",
        name: "GOBI ENGINE",
        x: 0.8,
        y: 0.3,
        radius: 0.044,
        baseAngle: Math.PI * 0.3,
        // Blows southeast toward Pacific / Tokyo
        activeFromCycle: 3,
        emitTimer: 0,
        pulse: 0
      }
    ];
  }
  function createInitialEcosystems() {
    return [
      {
        id: "amazon",
        name: "Amazon Rainforest",
        shortLabel: "AMAZON",
        kind: "forest",
        x: 0.26,
        y: 0.6,
        radius: 0.068,
        level: 58,
        pulse: 0,
        activeFromCycle: 1,
        waterTemp: 0.45,
        bloomCount: 0
      },
      {
        id: "atlantic_warm",
        name: "Warm Atlantic Gyre",
        shortLabel: "WARM GYRE",
        kind: "ocean",
        x: 0.39,
        y: 0.5,
        radius: 0.058,
        level: 52,
        pulse: 0,
        activeFromCycle: 1,
        waterTemp: 0.95,
        bloomCount: 0
      },
      {
        id: "caribbean_clouds",
        name: "Trade Cloud Belt",
        shortLabel: "CLOUD BELT",
        kind: "cloud",
        x: 0.34,
        y: 0.31,
        radius: 0.054,
        level: 54,
        pulse: 0,
        activeFromCycle: 1,
        waterTemp: 0.62,
        bloomCount: 0
      },
      {
        id: "pacific_warm",
        name: "Indo-Pacific Warm Pool",
        shortLabel: "WARM POOL",
        kind: "ocean",
        x: 0.78,
        y: 0.56,
        radius: 0.064,
        level: 60,
        pulse: 0,
        activeFromCycle: 3,
        waterTemp: 0.98,
        bloomCount: 0
      }
    ];
  }
  function createInitialCities() {
    return [
      {
        id: "miami",
        name: "MIAMI",
        x: 0.22,
        y: 0.4,
        radius: 0.036,
        pm25: 10,
        filterLevel: 1,
        scrubFlash: 0,
        activeFromCycle: 1,
        alertCooldown: 0
      },
      {
        id: "lagos",
        name: "LAGOS",
        x: 0.49,
        y: 0.58,
        radius: 0.036,
        pm25: 14,
        filterLevel: 1,
        scrubFlash: 0,
        activeFromCycle: 1,
        alertCooldown: 0
      },
      {
        id: "madrid",
        name: "MADRID",
        x: 0.48,
        y: 0.27,
        radius: 0.036,
        pm25: 8,
        filterLevel: 1,
        scrubFlash: 0,
        activeFromCycle: 2,
        alertCooldown: 0
      },
      {
        id: "tokyo",
        name: "TOKYO",
        x: 0.9,
        y: 0.36,
        radius: 0.036,
        pm25: 8,
        filterLevel: 1,
        scrubFlash: 0,
        activeFromCycle: 3,
        alertCooldown: 0
      }
    ];
  }
  function createInitialVolcanoes() {
    return [
      {
        id: "canary",
        name: "CANARY RIDGE",
        x: 0.43,
        y: 0.39,
        activeFromCycle: 2,
        state: "dormant",
        timer: 8,
        eruptDuration: 8,
        ashAngle: Math.PI * 0.92
      },
      {
        id: "iceland",
        name: "MID-ATLANTIC RIFT",
        x: 0.41,
        y: 0.19,
        activeFromCycle: 2,
        state: "dormant",
        timer: 18,
        eruptDuration: 7.5,
        ashAngle: Math.PI * 0.34
      },
      {
        id: "ring_of_fire",
        name: "PACIFIC ARC",
        x: 0.89,
        y: 0.49,
        activeFromCycle: 3,
        state: "dormant",
        timer: 11,
        eruptDuration: 8,
        ashAngle: -Math.PI * 0.65
      }
    ];
  }
  function sampleBaseWind(x, y) {
    if (x < 0.66) {
      if (y < 0.32) {
        return { x: 0.048, y: 0.012 + Math.sin(x * 9) * 0.01 };
      }
      if (y < 0.68) {
        const southBias = x < 0.42 ? 0.024 : 0.014;
        return { x: -0.072, y: southBias + Math.sin(x * 11 + y * 5) * 8e-3 };
      }
      return { x: 0.042, y: -8e-3 };
    }
    if (y < 0.45) {
      return { x: 0.044, y: 0.042 };
    }
    return { x: -0.036, y: 0.022 };
  }

  // src/renderer.ts
  var STREAMLINE_SEEDS = [
    { x: 0.62, y: 0.42 },
    { x: 0.58, y: 0.47 },
    { x: 0.55, y: 0.52 },
    { x: 0.5, y: 0.4 },
    { x: 0.46, y: 0.55 },
    { x: 0.4, y: 0.44 },
    { x: 0.36, y: 0.56 },
    { x: 0.3, y: 0.48 },
    { x: 0.25, y: 0.34 },
    { x: 0.46, y: 0.24 },
    { x: 0.72, y: 0.28 },
    { x: 0.84, y: 0.35 },
    { x: 0.88, y: 0.5 },
    { x: 0.76, y: 0.64 },
    { x: 0.16, y: 0.68 },
    { x: 0.6, y: 0.76 }
  ];
  var PlanetaryRenderer = class {
    canvas;
    ctx;
    mapCache;
    cacheWidth = 0;
    cacheHeight = 0;
    cacheSatellite = false;
    viewport = { x: 0, y: 0, w: 1280, h: 720 };
    constructor(canvas2) {
      this.canvas = canvas2;
      const ctx = canvas2.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.mapCache = document.createElement("canvas");
    }
    resize(cssWidth, cssHeight) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      this.canvas.height = Math.max(1, Math.round(cssHeight * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewport = { x: 0, y: 0, w: cssWidth, h: cssHeight };
      this.cacheWidth = 0;
    }
    worldToScreen(wx, wy) {
      return {
        x: this.viewport.x + wx * this.viewport.w,
        y: this.viewport.y + wy * this.viewport.h
      };
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.viewport.x) / Math.max(1, this.viewport.w),
        y: (sy - this.viewport.y) / Math.max(1, this.viewport.h)
      };
    }
    ensureMapCache(satelliteView) {
      const { w, h } = this.viewport;
      if (this.cacheWidth === Math.round(w) && this.cacheHeight === Math.round(h) && this.cacheSatellite === satelliteView) {
        return;
      }
      this.cacheWidth = Math.round(w);
      this.cacheHeight = Math.round(h);
      this.cacheSatellite = satelliteView;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.mapCache.width = Math.max(1, Math.round(w * dpr));
      this.mapCache.height = Math.max(1, Math.round(h * dpr));
      const c = this.mapCache.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const oceanGrad = c.createRadialGradient(w * 0.45, h * 0.48, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      if (satelliteView) {
        oceanGrad.addColorStop(0, "#091a34");
        oceanGrad.addColorStop(0.55, "#071226");
        oceanGrad.addColorStop(1, "#040914");
      } else {
        oceanGrad.addColorStop(0, "#0e1d44");
        oceanGrad.addColorStop(0.55, "#09132e");
        oceanGrad.addColorStop(1, "#050a1a");
      }
      c.fillStyle = oceanGrad;
      c.fillRect(0, 0, w, h);
      c.save();
      c.strokeStyle = satelliteView ? "rgba(56, 189, 248, 0.14)" : "rgba(110, 168, 254, 0.09)";
      c.lineWidth = 1;
      const cols = 12;
      const rows = 6;
      for (let i = 1; i < cols; i++) {
        const x = i / cols * w;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      for (let j = 1; j < rows; j++) {
        const y = j / rows * h;
        c.beginPath();
        c.setLineDash(j === 3 ? [6, 6] : []);
        c.strokeStyle = j === 3 ? satelliteView ? "rgba(251, 146, 60, 0.25)" : "rgba(255, 211, 107, 0.18)" : satelliteView ? "rgba(56, 189, 248, 0.12)" : "rgba(110, 168, 254, 0.08)";
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      c.setLineDash([]);
      c.restore();
      for (const poly of CONTINENTS) {
        c.save();
        c.beginPath();
        poly.points.forEach((pt, idx) => {
          const px = pt.x * w;
          const py = pt.y * h;
          if (idx === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        });
        c.closePath();
        if (satelliteView) {
          c.fillStyle = poly.accent === "desert" ? "rgba(120, 45, 28, 0.45)" : "rgba(22, 42, 74, 0.58)";
        } else if (poly.accent === "desert") {
          c.fillStyle = "rgba(42, 34, 28, 0.56)";
        } else if (poly.accent === "forest") {
          c.fillStyle = "rgba(14, 42, 44, 0.58)";
        } else {
          c.fillStyle = "rgba(18, 34, 68, 0.56)";
        }
        c.fill();
        c.shadowColor = satelliteView ? "rgba(56, 189, 248, 0.55)" : poly.accent === "desert" ? "rgba(255, 198, 92, 0.55)" : poly.accent === "forest" ? "rgba(52, 211, 153, 0.5)" : "rgba(96, 165, 250, 0.48)";
        c.shadowBlur = 14;
        c.strokeStyle = satelliteView ? "rgba(125, 211, 252, 0.72)" : poly.accent === "desert" ? "rgba(255, 214, 118, 0.72)" : poly.accent === "forest" ? "rgba(94, 234, 212, 0.65)" : "rgba(147, 197, 253, 0.58)";
        c.lineWidth = 1.65;
        c.stroke();
        c.shadowBlur = 0;
        c.strokeStyle = "rgba(255, 255, 255, 0.08)";
        c.lineWidth = 0.8;
        c.stroke();
        c.restore();
        if (poly.labelPos && w >= 620) {
          c.save();
          c.font = '600 10px "Space Mono", monospace';
          c.fillStyle = satelliteView ? "rgba(186, 230, 253, 0.34)" : "rgba(191, 219, 254, 0.28)";
          c.textAlign = "center";
          c.fillText(poly.name, poly.labelPos.x * w, poly.labelPos.y * h);
          c.restore();
        }
      }
      if (w >= 680) {
        c.save();
        c.font = '600 10px "Space Mono", monospace';
        c.fillStyle = "rgba(147, 197, 253, 0.18)";
        c.textAlign = "center";
        for (const lbl of OCEAN_LABELS) {
          c.fillText(lbl.name, lbl.x * w, lbl.y * h);
        }
        c.restore();
      }
    }
    render(sim2, dragPreview2) {
      const { w, h } = this.viewport;
      if (w <= 0 || h <= 0) return;
      this.ensureMapCache(sim2.satelliteView);
      const ctx = this.ctx;
      ctx.drawImage(this.mapCache, 0, 0, w, h);
      if (sim2.satelliteView) {
        this.drawSatelliteThermalLayer(ctx, sim2, w, h);
      }
      this.drawWindStreamRibbons(ctx, sim2, w, h);
      this.drawEcosystemZones(ctx, sim2, w, h);
      this.drawAlgalBlooms(ctx, sim2, w, h);
      this.drawDustSources(ctx, sim2, w, h);
      this.drawVolcanoes(ctx, sim2, w, h);
      this.drawParticles(ctx, sim2, w, h);
      this.drawRainclouds(ctx, sim2, w, h);
      this.drawMeteors(ctx, sim2, w, h);
      this.drawUrbanCenters(ctx, sim2, w, h);
      this.drawWindNodes(ctx, sim2, w, h, dragPreview2);
      this.drawPulseRingsAndCallouts(ctx, sim2, w, h);
    }
    drawSatelliteThermalLayer(ctx, sim2, w, h) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const eco of sim2.ecosystems) {
        if (eco.activeFromCycle > sim2.cycle) continue;
        if (eco.kind !== "ocean") continue;
        const sx = eco.x * w;
        const sy = eco.y * h;
        const rad = eco.radius * w * 1.95;
        const grad = ctx.createRadialGradient(sx, sy, rad * 0.1, sx, sy, rad);
        grad.addColorStop(0, "rgba(255, 115, 29, 0.42)");
        grad.addColorStop(0.5, "rgba(236, 72, 153, 0.22)");
        grad.addColorStop(1, "rgba(236, 72, 153, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const src of sim2.sources) {
        if (src.activeFromCycle > sim2.cycle) continue;
        const sx = src.x * w;
        const sy = src.y * h;
        const rad = src.radius * w * 2.1;
        const grad = ctx.createRadialGradient(sx, sy, rad * 0.1, sx, sy, rad);
        grad.addColorStop(0, "rgba(251, 146, 60, 0.34)");
        grad.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < sim2.particles.length; i += 3) {
        const p = sim2.particles[i];
        if (!p.active) continue;
        const sx = p.x * w;
        const sy = p.y * h;
        const rad = p.kind === "ash" ? 24 : 18;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        if (p.kind === "ash") {
          grad.addColorStop(0, "rgba(239, 68, 68, 0.28)");
          grad.addColorStop(1, "rgba(239, 68, 68, 0)");
        } else {
          grad.addColorStop(0, "rgba(103, 232, 249, 0.18)");
          grad.addColorStop(1, "rgba(103, 232, 249, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      const scanY = sim2.elapsed * 0.14 % 1 * h;
      const scanGrad = ctx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
      scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      scanGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.14)");
      scanGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 26, w, 52);
      ctx.restore();
    }
    drawWindStreamRibbons(ctx, sim2, w, h) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const phase = sim2.elapsed * 1.1;
      for (let s = 0; s < STREAMLINE_SEEDS.length; s++) {
        let x = STREAMLINE_SEEDS[s].x;
        let y = STREAMLINE_SEEDS[s].y;
        const pts = [{ x: x * w, y: y * h }];
        const steps = 20;
        for (let k = 0; k < steps; k++) {
          const v = sim2.sampleWind(x, y);
          x += v.x * 0.16;
          y += v.y * 0.16;
          if (x < 0.01 || x > 0.99 || y < 0.04 || y > 0.96) break;
          pts.push({ x: x * w, y: y * h });
        }
        if (pts.length < 4) continue;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = sim2.satelliteView ? "rgba(125, 211, 252, 0.19)" : "rgba(255, 212, 112, 0.21)";
        ctx.lineWidth = 1.9;
        ctx.stroke();
        const tPos = (phase + s * 0.37) % 1 * (pts.length - 4);
        const startIdx = Math.floor(tPos);
        const endIdx = Math.min(pts.length - 1, startIdx + 4);
        const grad = ctx.createLinearGradient(
          pts[startIdx].x,
          pts[startIdx].y,
          pts[endIdx].x,
          pts[endIdx].y
        );
        if (sim2.satelliteView) {
          grad.addColorStop(0, "rgba(56, 189, 248, 0)");
          grad.addColorStop(0.6, "rgba(125, 211, 252, 0.62)");
          grad.addColorStop(1, "rgba(224, 242, 254, 0)");
        } else {
          grad.addColorStop(0, "rgba(255, 200, 87, 0)");
          grad.addColorStop(0.55, "rgba(255, 222, 128, 0.72)");
          grad.addColorStop(1, "rgba(255, 248, 220, 0)");
        }
        ctx.beginPath();
        ctx.moveTo(pts[startIdx].x, pts[startIdx].y);
        for (let i = startIdx + 1; i <= endIdx; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDustSources(ctx, sim2, w, h) {
      for (const src of sim2.sources) {
        if (src.activeFromCycle > sim2.cycle) continue;
        const sx = src.x * w;
        const sy = src.y * h;
        const r = src.radius * Math.min(w, h) * 1.15;
        ctx.save();
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 1.4);
        grad.addColorStop(0, "rgba(255, 216, 107, 0.46)");
        grad.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(sx, sy);
        ctx.rotate(sim2.elapsed * 0.55);
        ctx.strokeStyle = "rgba(255, 214, 112, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = `rgba(255, 216, 107, ${(1 - src.pulse) * 0.42})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, r * (0.45 + src.pulse * 0.9), 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 4;
        ctx.fillText(src.name, sx, sy + r * 1.05 + 10);
        ctx.restore();
      }
    }
    drawEcosystemZones(ctx, sim2, w, h) {
      const scale = Math.min(w, h);
      for (const eco of sim2.ecosystems) {
        if (eco.activeFromCycle > sim2.cycle) continue;
        const sx = eco.x * w;
        const sy = eco.y * h;
        const r = eco.radius * scale * 1.1;
        const baseColor = eco.kind === "forest" ? { fill: "rgba(16, 185, 129, 0.16)", stroke: "#34d399", text: "#a7f3d0" } : eco.kind === "ocean" ? { fill: "rgba(20, 184, 166, 0.16)", stroke: "#2dd4bf", text: "#99f6e4" } : { fill: "rgba(96, 165, 250, 0.15)", stroke: "#93c5fd", text: "#dbeafe" };
        ctx.save();
        const grad = ctx.createRadialGradient(sx, sy, r * 0.15, sx, sy, r * 1.25);
        grad.addColorStop(0, baseColor.fill);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = baseColor.stroke;
        ctx.globalAlpha = 0.45 + eco.pulse * 0.4;
        ctx.lineWidth = 1.4 + eco.pulse * 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const progressAngle = eco.level / 100 * Math.PI * 2;
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = eco.level < 30 ? "#fbbf24" : baseColor.stroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 4, -Math.PI / 2, -Math.PI / 2 + progressAngle);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = baseColor.text;
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 5;
        ctx.fillText(`${eco.shortLabel} ${Math.round(eco.level)}%`, sx, sy + r + 16);
        ctx.restore();
      }
    }
    drawAlgalBlooms(ctx, sim2, w, h) {
      const scale = Math.min(w, h);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const b of sim2.algalBlooms) {
        const alpha = Math.sin(b.life / b.maxLife * Math.PI);
        const sx = b.x * w;
        const sy = b.y * h;
        const r = b.radius * scale * 1.4;
        if (r <= 1) continue;
        const grad = ctx.createRadialGradient(sx, sy, r * 0.08, sx, sy, r);
        grad.addColorStop(0, `rgba(110, 255, 224, ${alpha * 0.65})`);
        grad.addColorStop(0.5, `rgba(20, 184, 166, ${alpha * 0.42})`);
        grad.addColorStop(1, "rgba(6, 95, 70, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const ang = b.seed + i * 1.05 + b.life * 0.9;
          const dist = r * (0.3 + i * 0.17 % 0.6);
          ctx.fillStyle = `rgba(167, 243, 208, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawRainclouds(ctx, sim2, w, h) {
      const scale = Math.min(w, h);
      ctx.save();
      for (const c of sim2.rainclouds) {
        const alpha = Math.sin(Math.min(1, c.life / c.maxLife) * Math.PI) * 0.88;
        const sx = c.x * w;
        const sy = c.y * h;
        const r = c.radius * scale;
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha * 0.34})`;
        ctx.shadowColor = "rgba(125, 211, 252, 0.5)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sx - r * 0.35, sy, r * 0.52, 0, Math.PI * 2);
        ctx.arc(sx + r * 0.32, sy + r * 0.06, r * 0.48, 0, Math.PI * 2);
        ctx.arc(sx, sy - r * 0.18, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha * 0.75})`;
        ctx.lineWidth = 1.2;
        for (let i = -2; i <= 2; i++) {
          const rx = sx + i * r * 0.25;
          const dropOffset = (sim2.elapsed * 32 + i * 7) % 12;
          ctx.beginPath();
          ctx.moveTo(rx, sy + r * 0.3 + dropOffset);
          ctx.lineTo(rx - 2.5, sy + r * 0.58 + dropOffset);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawVolcanoes(ctx, sim2, w, h) {
      for (const v of sim2.volcanoes) {
        if (v.activeFromCycle > sim2.cycle) continue;
        const sx = v.x * w;
        const sy = v.y * h;
        ctx.save();
        if (v.state === "warning" || v.state === "erupting") {
          const pulse = sim2.elapsed * 2.4 % 1;
          ctx.strokeStyle = v.state === "erupting" ? `rgba(255, 77, 79, ${(1 - pulse) * 0.85})` : `rgba(251, 146, 60, ${(1 - pulse) * 0.8})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 12 + pulse * 30, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(sx, sy - 9);
        ctx.lineTo(sx + 9, sy + 7);
        ctx.lineTo(sx - 9, sy + 7);
        ctx.closePath();
        ctx.fillStyle = v.state === "erupting" ? "#ff4d4f" : v.state === "warning" ? "#fb923c" : "#64748b";
        ctx.fill();
        ctx.strokeStyle = v.state === "dormant" ? "rgba(248, 113, 113, 0.55)" : "#fecaca";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (v.state !== "dormant") {
          ctx.font = '700 9px "Space Mono", monospace';
          ctx.fillStyle = "#fca5a5";
          ctx.textAlign = "center";
          ctx.fillText(v.state === "erupting" ? "ASH PLUME" : "SEISMIC", sx, sy + 18);
        }
        ctx.restore();
      }
    }
    drawParticles(ctx, sim2, w, h) {
      ctx.save();
      for (const p of sim2.particles) {
        if (!p.active) continue;
        const lifeFade = Math.min(1, p.life * 2.4) * Math.min(1, (p.maxLife - p.life) * 1.4);
        const sx = p.x * w;
        const sy = p.y * h;
        const col = particleColors(p.kind);
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x * w, p.trail[0].y * h);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x * w, p.trail[i].y * h);
          }
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = col.trail;
          ctx.globalAlpha = lifeFade * (p.kind === "ash" ? 0.65 : 0.42);
          ctx.lineWidth = p.kind === "ash" ? 3.4 : 1.7;
          ctx.stroke();
        }
        ctx.globalAlpha = lifeFade * 0.95;
        ctx.fillStyle = col.core;
        if (p.kind === "ash") {
          ctx.beginPath();
          ctx.moveTo(sx, sy - p.size * 1.3);
          ctx.lineTo(sx + p.size * 1.2, sy + p.size * 0.3);
          ctx.lineTo(sx - p.size * 0.4, sy + p.size * 1.2);
          ctx.lineTo(sx - p.size * 1.2, sy - p.size * 0.2);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawMeteors(ctx, sim2, w, h) {
      if (sim2.meteors.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const m of sim2.meteors) {
        if (m.trail.length > 1) {
          const first = m.trail[0];
          const grad = ctx.createLinearGradient(first.x * w, first.y * h, m.x * w, m.y * h);
          grad.addColorStop(0, "rgba(232, 121, 249, 0)");
          grad.addColorStop(0.6, "rgba(240, 171, 252, 0.7)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0.98)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(first.x * w, first.y * h);
          for (let i = 1; i < m.trail.length; i++) {
            ctx.lineTo(m.trail[i].x * w, m.trail[i].y * h);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawUrbanCenters(ctx, sim2, w, h) {
      for (const city of sim2.cities) {
        if (city.activeFromCycle > sim2.cycle) continue;
        const sx = city.x * w;
        const sy = city.y * h;
        const isDanger = city.pm25 > 55;
        const isWarn = city.pm25 > 30;
        ctx.save();
        if (isDanger) {
          const pulse = sim2.elapsed * 2.2 % 1;
          ctx.strokeStyle = `rgba(251, 113, 133, ${(1 - pulse) * 0.85})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 15 + pulse * 18, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (city.scrubFlash > 0) {
          ctx.fillStyle = `rgba(91, 231, 255, ${city.scrubFlash * 0.35})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(7, 14, 30, 0.88)";
        ctx.beginPath();
        ctx.arc(sx, sy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, 15, 0, Math.PI * 2);
        ctx.stroke();
        if (city.pm25 > 1) {
          ctx.strokeStyle = isDanger ? "#fb7185" : isWarn ? "#fbbf24" : "#38bdf8";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(sx, sy, 15, -Math.PI / 2, -Math.PI / 2 + city.pm25 / 100 * Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isDanger ? "#fda4af" : "#e0f2fe";
        ctx.beginPath();
        ctx.moveTo(sx, sy - 5.5);
        ctx.lineTo(sx + 5.5, sy);
        ctx.lineTo(sx, sy + 5.5);
        ctx.lineTo(sx - 5.5, sy);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 3; i++) {
          const px = sx + (i - 1) * 6;
          const py = sy + 21;
          ctx.fillStyle = i < city.filterLevel ? "#38bdf8" : "rgba(148, 163, 184, 0.25)";
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.fillStyle = isDanger ? "#fda4af" : "#e2e8f0";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 4;
        ctx.fillText(city.name, sx, sy - 20);
        ctx.restore();
      }
    }
    drawWindNodes(ctx, sim2, w, h, dragPreview2) {
      const scale = Math.min(w, h);
      for (const node of sim2.nodes) {
        this.drawSingleWindNode(ctx, node, node.id === sim2.selectedNodeId, w, h, scale, false);
      }
      if (dragPreview2 && dragPreview2.active && dragPreview2.mode === "create") {
        const ghost = {
          id: -1,
          x: dragPreview2.x,
          y: dragPreview2.y,
          angle: dragPreview2.angle,
          strength: 1.05,
          radius: 0.115,
          pulse: 0.5
        };
        this.drawSingleWindNode(ctx, ghost, true, w, h, scale, true);
      }
    }
    drawSingleWindNode(ctx, node, selected, w, h, scale, isGhost) {
      const sx = node.x * w;
      const sy = node.y * h;
      const influenceR = node.radius * scale * 0.92;
      const handleDist = 30;
      const hx = sx + Math.cos(node.angle) * handleDist;
      const hy = sy + Math.sin(node.angle) * handleDist;
      ctx.save();
      ctx.globalAlpha = isGhost ? 0.72 : 1;
      const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, influenceR);
      grad.addColorStop(0, selected ? "rgba(255, 214, 102, 0.22)" : "rgba(255, 214, 102, 0.12)");
      grad.addColorStop(1, "rgba(255, 214, 102, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, influenceR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = selected ? "rgba(255, 224, 130, 0.65)" : "rgba(255, 214, 102, 0.28)";
      ctx.lineWidth = selected ? 1.5 : 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(sx, sy, influenceR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(10, 18, 38, 0.9)";
      ctx.strokeStyle = selected ? "#fef08a" : "#fbbf24";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.translate(hx, hy);
      ctx.rotate(node.angle);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, -6);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawPulseRingsAndCallouts(ctx, sim2, w, h) {
      const scale = Math.min(w, h);
      ctx.save();
      for (const r of sim2.pulseRings) {
        const alpha = Math.max(0, 1 - r.life / r.maxLife);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.8;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(r.x * w, r.y * h, r.radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      for (const c of sim2.callouts) {
        const alpha = Math.min(1, (1 - c.life / c.maxLife) * 1.6);
        ctx.globalAlpha = alpha;
        ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x * w, c.y * h);
      }
      ctx.restore();
    }
  };
  function particleColors(kind) {
    switch (kind) {
      case "phosphorus":
        return { core: "#ffe07d", trail: "#f59e0b" };
      case "iron":
        return { core: "#ffb469", trail: "#ea580c" };
      case "mineral":
        return { core: "#e0f2fe", trail: "#7dd3fc" };
      case "stardust":
        return { core: "#f5d0fe", trail: "#d946ef" };
      case "ash":
        return { core: "#fb7185", trail: "#475569" };
    }
  }

  // src/simulation.ts
  var MAX_PARTICLES = 680;
  var MAX_NODES = 8;
  var NODE_COST = 15;
  var NODE_REFUND = 10;
  var FILTER_COST = 20;
  var DISPERSE_COST = 12;
  var AerosolSimulation = class {
    screen = "title";
    score = 0;
    highScore = 0;
    equilibrium = 0;
    biosphere = 72;
    airQuality = 94;
    energy = 55;
    maxEnergy = 100;
    cycle = 1;
    cycleTimer = 0;
    elapsed = 0;
    satelliteView = false;
    paused = false;
    speed = 1;
    endReason = "";
    sources = [];
    ecosystems = [];
    cities = [];
    volcanoes = [];
    nodes = [];
    particles = [];
    algalBlooms = [];
    rainclouds = [];
    meteors = [];
    callouts = [];
    pulseRings = [];
    selectedNodeId = null;
    nextNodeId = 1;
    stardustTimer = 9;
    volcanoGlobalTimer = 10;
    placedAnyNode = false;
    toggledSatellite = false;
    upgradedCity = false;
    stats = {
      amazonDeliveries: 0,
      algalBlooms: 0,
      cloudsSeeded: 0,
      ashDispersed: 0,
      stardustCaptured: 0,
      filtersUpgraded: 0
    };
    audio;
    constructor(audio2) {
      this.audio = audio2;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        this.particles.push({
          active: false,
          kind: "phosphorus",
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 1,
          size: 2,
          trail: []
        });
      }
      this.resetWorld("title");
    }
    resetWorld(targetScreen) {
      this.screen = targetScreen;
      this.score = 0;
      this.equilibrium = 0;
      this.biosphere = 72;
      this.airQuality = 94;
      this.energy = 55;
      this.cycle = 1;
      this.cycleTimer = 0;
      this.elapsed = 0;
      this.paused = false;
      this.speed = 1;
      this.endReason = "";
      this.selectedNodeId = null;
      this.nextNodeId = 1;
      this.stardustTimer = 9;
      this.volcanoGlobalTimer = 9;
      this.placedAnyNode = false;
      this.toggledSatellite = false;
      this.upgradedCity = false;
      this.sources = createInitialDustSources();
      this.ecosystems = createInitialEcosystems();
      this.cities = createInitialCities();
      this.volcanoes = createInitialVolcanoes();
      this.nodes = [];
      this.algalBlooms = [];
      this.rainclouds = [];
      this.meteors = [];
      this.callouts = [];
      this.pulseRings = [];
      this.stats = {
        amazonDeliveries: 0,
        algalBlooms: 0,
        cloudsSeeded: 0,
        ashDispersed: 0,
        stardustCaptured: 0,
        filtersUpgraded: 0
      };
      for (const p of this.particles) {
        p.active = false;
        p.trail.length = 0;
      }
      this.nodes.push({
        id: this.nextNodeId++,
        x: 0.45,
        y: 0.48,
        angle: Math.PI * 0.89,
        strength: 1.05,
        radius: 0.115,
        pulse: 0
      });
      const savedScreen = this.screen;
      this.screen = "title";
      for (let i = 0; i < 110; i++) {
        this.stepInternal(0.05, true);
      }
      this.screen = savedScreen;
      this.score = 0;
      this.equilibrium = 0;
      this.biosphere = 72;
      this.airQuality = 94;
      this.energy = 55;
      this.callouts.length = 0;
    }
    startGame() {
      this.resetWorld("playing");
      this.audio.playCycleComplete();
    }
    toggleSatellite() {
      this.satelliteView = !this.satelliteView;
      this.toggledSatellite = true;
      this.audio.playSatelliteToggle(this.satelliteView);
    }
    togglePause() {
      if (this.screen !== "playing") return;
      this.paused = !this.paused;
    }
    toggleSpeed() {
      this.speed = this.speed === 1 ? 2 : 1;
    }
    sampleWind(x, y) {
      const base = sampleBaseWind(x, y);
      let vx = base.x;
      let vy = base.y;
      for (const node of this.nodes) {
        const dx = x - node.x;
        const dy = y - node.y;
        const distSq = dx * dx + dy * dy;
        const rSq = node.radius * node.radius;
        if (distSq < rSq * 2.2) {
          const w = Math.exp(-distSq / (rSq * 0.62));
          const targetSpeed = 0.125 * node.strength;
          const nvx = Math.cos(node.angle) * targetSpeed;
          const nvy = Math.sin(node.angle) * targetSpeed;
          vx = vx * (1 - w * 0.84) + nvx * (w * 0.84);
          vy = vy * (1 - w * 0.84) + nvy * (w * 0.84);
        }
      }
      return { x: vx, y: vy };
    }
    placeNode(x, y, angle) {
      if (this.screen !== "playing") return null;
      if (this.nodes.length >= MAX_NODES) {
        this.addCallout(x, y - 0.03, "MAX 8 NODES", "#f8b45c");
        return null;
      }
      if (this.energy < NODE_COST) {
        this.addCallout(x, y - 0.03, "NEED 15 ENERGY", "#f87171");
        return null;
      }
      this.energy -= NODE_COST;
      const node = {
        id: this.nextNodeId++,
        x: clamp(x, 0.05, 0.95),
        y: clamp(y, 0.1, 0.9),
        angle,
        strength: 1.05,
        radius: 0.115,
        pulse: 1
      };
      this.nodes.push(node);
      this.selectedNodeId = node.id;
      this.placedAnyNode = true;
      this.addPulseRing(node.x, node.y, 0.08, "#ffd36b");
      this.audio.playNodePlace();
      return node;
    }
    removeNode(id) {
      const idx = this.nodes.findIndex((n) => n.id === id);
      if (idx === -1) return false;
      const removed = this.nodes[idx];
      this.nodes.splice(idx, 1);
      if (this.selectedNodeId === id) this.selectedNodeId = null;
      if (this.screen === "playing") {
        this.energy = Math.min(this.maxEnergy, this.energy + NODE_REFUND);
        this.addCallout(removed.x, removed.y - 0.02, `+${NODE_REFUND} ENERGY`, "#ffd36b");
      }
      this.audio.playNodeRemove();
      return true;
    }
    clearAllNodes() {
      if (this.screen !== "playing" || this.nodes.length === 0) return;
      const refund = this.nodes.length * NODE_REFUND;
      this.nodes = [];
      this.selectedNodeId = null;
      this.energy = Math.min(this.maxEnergy, this.energy + refund);
      this.audio.playNodeRemove();
    }
    upgradeOrScrubCity(cityId) {
      if (this.screen !== "playing") return false;
      const city = this.cities.find((c) => c.id === cityId && c.activeFromCycle <= this.cycle);
      if (!city) return false;
      if (city.filterLevel < 3 && this.energy >= FILTER_COST) {
        this.energy -= FILTER_COST;
        city.filterLevel += 1;
        city.pm25 = Math.max(0, city.pm25 - 38);
        city.scrubFlash = 1;
        this.upgradedCity = true;
        this.stats.filtersUpgraded += 1;
        this.airQuality = Math.min(100, this.airQuality + 5);
        this.score += 75;
        this.addPulseRing(city.x, city.y, 0.07, "#5be7ff");
        this.addCallout(city.x, city.y - 0.035, `${city.name} FILTER LV.${city.filterLevel}`, "#5be7ff");
        this.audio.playCityFilter();
        return true;
      }
      if (city.pm25 > 12 && this.energy >= 10) {
        this.energy -= 10;
        city.pm25 = Math.max(0, city.pm25 - 45);
        city.scrubFlash = 1;
        this.airQuality = Math.min(100, this.airQuality + 4);
        this.addPulseRing(city.x, city.y, 0.065, "#5be7ff");
        this.addCallout(city.x, city.y - 0.035, `${city.name} SCRUBBED`, "#7cf5ff");
        this.audio.playCityFilter();
        return true;
      }
      if (city.filterLevel >= 3) {
        this.addCallout(city.x, city.y - 0.035, "MAX FILTER LV.3", "#94a3b8");
      } else {
        this.addCallout(city.x, city.y - 0.035, "NEED 20 ENERGY", "#f87171");
      }
      return false;
    }
    tryDisperseAshAt(x, y) {
      if (this.screen !== "playing") return false;
      const radius = 0.085;
      let count = 0;
      for (const p of this.particles) {
        if (!p.active || p.kind !== "ash") continue;
        if (hypot(p.x - x, p.y - y) <= radius) count++;
      }
      if (count < 2) return false;
      if (this.energy < DISPERSE_COST) {
        this.addCallout(x, y - 0.03, "NEED 12 ENERGY", "#f87171");
        return false;
      }
      this.energy -= DISPERSE_COST;
      let cleared = 0;
      for (const p of this.particles) {
        if (!p.active || p.kind !== "ash") continue;
        if (hypot(p.x - x, p.y - y) <= radius * 1.25) {
          p.active = false;
          cleared++;
        }
      }
      this.stats.ashDispersed += cleared;
      this.score += cleared * 12;
      this.airQuality = Math.min(100, this.airQuality + 2.5);
      this.addPulseRing(x, y, 0.095, "#ff7b54");
      this.addCallout(x, y - 0.03, `ASH DISPERSED (-${cleared})`, "#ff9c75");
      this.audio.playAshDisperse();
      return true;
    }
    step(dt) {
      const clamped = Math.min(dt, 0.05);
      if (this.screen === "playing" && this.paused) return;
      const effectiveDt = this.screen === "playing" ? clamped * this.speed : clamped;
      this.stepInternal(effectiveDt, false);
    }
    // Deterministic stepping helper for window.game.sim(seconds)
    simSeconds(seconds) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepInternal(dt, false);
      }
    }
    stepInternal(dt, warmup) {
      this.elapsed += dt;
      const isPlaying = this.screen === "playing" && !warmup;
      const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];
      if (isPlaying) {
        this.energy = Math.min(this.maxEnergy, this.energy + dt * 3.1);
        this.cycleTimer += dt;
        if (this.cycleTimer >= cfg.duration) {
          if (this.cycle < CYCLES.length) {
            this.cycle += 1;
            this.cycleTimer = 0;
            this.energy = Math.min(this.maxEnergy, this.energy + 20);
            const nextCfg = CYCLES[this.cycle - 1];
            this.addCallout(0.5, 0.22, `CYCLE ${this.cycle}: ${nextCfg.title}`, "#ffd36b");
            this.audio.playCycleComplete();
          } else {
            this.equilibrium = 100;
            this.triggerVictory("All 4 global aerosol cycles stabilized!");
            return;
          }
        }
      }
      for (const src of this.sources) {
        if (src.activeFromCycle > this.cycle) continue;
        src.pulse = (src.pulse + dt * 1.4) % 1;
        src.emitTimer += dt * cfg.dustRate;
        const emitInterval = src.id === "sahara" ? 0.12 : 0.17;
        while (src.emitTimer >= emitInterval) {
          src.emitTimer -= emitInterval;
          const r = Math.random();
          let kind = "phosphorus";
          if (src.id === "sahara") {
            kind = r < 0.48 ? "phosphorus" : r < 0.8 ? "iron" : "mineral";
          } else {
            kind = r < 0.52 ? "iron" : "mineral";
          }
          const spread = (Math.random() - 0.5) * 0.55;
          const dist = Math.random() * src.radius * 0.7;
          const a = Math.random() * Math.PI * 2;
          this.spawnParticle(
            kind,
            src.x + Math.cos(a) * dist,
            src.y + Math.sin(a) * dist,
            Math.cos(src.baseAngle + spread) * 0.055,
            Math.sin(src.baseAngle + spread) * 0.055,
            12 + Math.random() * 5
          );
        }
      }
      if (isPlaying) {
        this.stardustTimer -= dt;
        if (this.stardustTimer <= 0) {
          this.stardustTimer = cfg.stardustInterval * (0.85 + Math.random() * 0.3);
          this.spawnStardustMeteor();
        }
      }
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.trail.push({ x: m.x, y: m.y });
        if (m.trail.length > 16) m.trail.shift();
        if (Math.random() < dt * 18) {
          this.spawnParticle("stardust", m.x, m.y, m.vx * 0.12, m.vy * 0.12, 11);
        }
        if (m.life >= m.maxLife) {
          this.meteors.splice(i, 1);
        }
      }
      if (isPlaying && this.cycle >= 2) {
        const activeVolcanoes = this.volcanoes.filter((v) => v.activeFromCycle <= this.cycle);
        const anyActive = activeVolcanoes.some((v) => v.state !== "dormant");
        if (!anyActive) {
          this.volcanoGlobalTimer -= dt;
          if (this.volcanoGlobalTimer <= 0 && activeVolcanoes.length > 0) {
            const v = activeVolcanoes[Math.floor(Math.random() * activeVolcanoes.length)];
            v.state = "warning";
            v.timer = 3.2;
            this.volcanoGlobalTimer = cfg.volcanoInterval;
            this.addPulseRing(v.x, v.y, 0.075, "#ff595e");
            this.addCallout(v.x, v.y - 0.035, `SEISMIC ALERT: ${v.name}`, "#ff6b6b");
          }
        }
        for (const v of activeVolcanoes) {
          if (v.state === "warning") {
            v.timer -= dt;
            if (v.timer <= 0) {
              v.state = "erupting";
              v.timer = v.eruptDuration;
              this.addPulseRing(v.x, v.y, 0.11, "#ff4d4f");
              this.addCallout(v.x, v.y - 0.035, `ERUPTION: ${v.name}!`, "#ff595e");
              this.audio.playVolcanoErupt();
            }
          } else if (v.state === "erupting") {
            v.timer -= dt;
            if (Math.random() < dt * 11) {
              const spread = (Math.random() - 0.5) * 0.7;
              this.spawnParticle(
                "ash",
                v.x + (Math.random() - 0.5) * 0.014,
                v.y + (Math.random() - 0.5) * 0.014,
                Math.cos(v.ashAngle + spread) * 0.048,
                Math.sin(v.ashAngle + spread) * 0.048,
                11 + Math.random() * 4
              );
            }
            if (v.timer <= 0) {
              v.state = "dormant";
            }
          }
        }
      }
      for (const p of this.particles) {
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife || p.x < -0.02 || p.x > 1.02 || p.y < 0.02 || p.y > 0.98) {
          p.active = false;
          continue;
        }
        const wind = this.sampleWind(p.x, p.y);
        const drag = p.kind === "ash" ? 2.2 : 3.2;
        p.vx += (wind.x - p.vx) * Math.min(1, dt * drag);
        p.vy += (wind.y - p.vy) * Math.min(1, dt * drag);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.trail.length === 0 || hypot(p.x - p.trail[p.trail.length - 1].x, p.y - p.trail[p.trail.length - 1].y) > 55e-4) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 7) p.trail.shift();
        }
        if (p.kind !== "ash") {
          let consumed = false;
          for (const eco of this.ecosystems) {
            if (eco.activeFromCycle > this.cycle) continue;
            if (hypot(p.x - eco.x, p.y - eco.y) <= eco.radius) {
              const isMatch = p.kind === "stardust" || eco.kind === "forest" && p.kind === "phosphorus" || eco.kind === "ocean" && p.kind === "iron" || eco.kind === "cloud" && p.kind === "mineral";
              if (isMatch) {
                consumed = true;
                const boost = p.kind === "stardust" ? 9.5 : 3.2;
                eco.level = Math.min(100, eco.level + boost);
                eco.pulse = 1;
                if (isPlaying) {
                  if (p.kind === "stardust") {
                    this.stats.stardustCaptured += 1;
                    this.energy = Math.min(this.maxEnergy, this.energy + 6);
                    this.score += 65;
                    this.equilibrium = Math.min(100, this.equilibrium + 1.5);
                  } else {
                    this.score += 18;
                    this.energy = Math.min(this.maxEnergy, this.energy + 1.15);
                    this.equilibrium = Math.min(100, this.equilibrium + 0.42);
                  }
                  this.biosphere = Math.min(100, this.biosphere + (p.kind === "stardust" ? 1.8 : 0.48));
                  if (eco.kind === "forest") {
                    this.stats.amazonDeliveries += 1;
                    if (this.stats.amazonDeliveries % 6 === 1 || p.kind === "stardust") {
                      this.addPulseRing(eco.x, eco.y, eco.radius * 1.35, "#4ade80");
                      this.addCallout(eco.x, eco.y - 0.04, "+PHOSPHORUS FERTILITY", "#6ee7b7");
                      this.audio.playAmazonFertilize();
                    }
                  } else if (eco.kind === "ocean") {
                    eco.bloomCount += 1;
                    if (eco.bloomCount % 4 === 1 || p.kind === "stardust") {
                      this.stats.algalBlooms += 1;
                      this.algalBlooms.push({
                        x: eco.x + (Math.random() - 0.5) * eco.radius * 0.9,
                        y: eco.y + (Math.random() - 0.5) * eco.radius * 0.9,
                        radius: 0.012,
                        maxRadius: 0.055 + Math.random() * 0.024,
                        life: 0,
                        maxLife: 4.5,
                        seed: Math.random() * 100
                      });
                      this.addCallout(eco.x, eco.y - 0.04, "ALGAL BLOOM!", "#2dd4bf");
                      this.audio.playAlgalBloom();
                    }
                  } else if (eco.kind === "cloud") {
                    eco.bloomCount += 1;
                    if (eco.bloomCount % 4 === 1 || p.kind === "stardust") {
                      this.stats.cloudsSeeded += 1;
                      this.rainclouds.push({
                        x: eco.x + (Math.random() - 0.5) * 0.04,
                        y: eco.y + (Math.random() - 0.5) * 0.03,
                        vx: -0.015 + Math.random() * 0.01,
                        vy: 4e-3,
                        radius: 0.036,
                        life: 0,
                        maxLife: 7.5
                      });
                      this.addCallout(eco.x, eco.y - 0.04, "RAINCLOUD SEEDED", "#93c5fd");
                      this.audio.playRainSeed();
                    }
                  }
                } else if (eco.kind === "ocean" && Math.random() < 0.08 && this.algalBlooms.length < 4) {
                  this.algalBlooms.push({
                    x: eco.x + (Math.random() - 0.5) * eco.radius * 0.7,
                    y: eco.y + (Math.random() - 0.5) * eco.radius * 0.7,
                    radius: 0.01,
                    maxRadius: 0.05,
                    life: 0,
                    maxLife: 4.2,
                    seed: Math.random() * 100
                  });
                }
                break;
              }
            }
          }
          if (consumed) {
            p.active = false;
            continue;
          }
        }
        for (const city of this.cities) {
          if (city.activeFromCycle > this.cycle) continue;
          if (hypot(p.x - city.x, p.y - city.y) <= city.radius) {
            const filterMitigation = city.filterLevel === 1 ? 0.8 : city.filterLevel === 2 ? 0.45 : 0.22;
            const baseImpact = p.kind === "ash" ? 11.5 : p.kind === "stardust" ? 0 : 4.2;
            if (baseImpact > 0 && isPlaying) {
              city.pm25 = Math.min(100, city.pm25 + baseImpact * filterMitigation);
              if (city.pm25 > 65 && city.alertCooldown <= 0) {
                city.alertCooldown = 4;
                this.addCallout(city.x, city.y - 0.035, `${city.name} PM2.5 HIGH!`, "#fb7185");
                this.audio.playCityAlert();
              }
            }
            p.active = false;
            break;
          }
        }
      }
      if (isPlaying && this.cycle >= 2) {
        for (let i = 0; i < this.particles.length; i++) {
          const a = this.particles[i];
          if (!a.active || a.kind !== "ash") continue;
          for (let j = 0; j < this.particles.length; j++) {
            const b = this.particles[j];
            if (!b.active || b.kind === "ash" || b.kind === "stardust") continue;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (dx * dx + dy * dy < 28e-5) {
              b.active = false;
              a.life += 1.2;
              break;
            }
          }
        }
      }
      let ecoDecayTotal = 0;
      for (const eco of this.ecosystems) {
        if (eco.activeFromCycle > this.cycle) continue;
        eco.pulse = Math.max(0, eco.pulse - dt * 1.8);
        if (isPlaying) {
          eco.level = Math.max(0, eco.level - dt * 1.45);
          if (eco.level < 30) {
            ecoDecayTotal += dt * 0.9;
          }
        }
      }
      let pollutedCities = 0;
      for (const city of this.cities) {
        if (city.activeFromCycle > this.cycle) continue;
        city.scrubFlash = Math.max(0, city.scrubFlash - dt * 2.2);
        city.alertCooldown = Math.max(0, city.alertCooldown - dt);
        const naturalClean = 2.4 + city.filterLevel * 2.4;
        city.pm25 = Math.max(0, city.pm25 - dt * naturalClean);
        if (city.pm25 > 55) pollutedCities += 1;
      }
      for (let i = this.rainclouds.length - 1; i >= 0; i--) {
        const c = this.rainclouds[i];
        c.life += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        for (const city of this.cities) {
          if (hypot(c.x - city.x, c.y - city.y) < 0.14) {
            city.pm25 = Math.max(0, city.pm25 - dt * 5);
          }
        }
        if (c.life >= c.maxLife) this.rainclouds.splice(i, 1);
      }
      for (let i = this.algalBlooms.length - 1; i >= 0; i--) {
        const b = this.algalBlooms[i];
        b.life += dt;
        const t = b.life / b.maxLife;
        b.radius = b.maxRadius * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.5);
        if (b.life >= b.maxLife) this.algalBlooms.splice(i, 1);
      }
      for (const n of this.nodes) {
        n.pulse = Math.max(0, n.pulse - dt * 2.2);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += dt;
        c.y -= dt * 0.018;
        if (c.life >= c.maxLife) this.callouts.splice(i, 1);
      }
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const r = this.pulseRings[i];
        r.life += dt;
        r.radius = r.maxRadius * (r.life / r.maxLife);
        if (r.life >= r.maxLife) this.pulseRings.splice(i, 1);
      }
      if (isPlaying) {
        if (ecoDecayTotal > 0) {
          this.biosphere = Math.max(0, this.biosphere - ecoDecayTotal);
        } else {
          this.biosphere = Math.max(0, this.biosphere - dt * 0.25);
        }
        if (pollutedCities > 0) {
          this.airQuality = Math.max(0, this.airQuality - dt * pollutedCities * 2.4);
        } else {
          this.airQuality = Math.min(100, this.airQuality + dt * 0.9);
        }
        if (this.equilibrium >= 100) {
          this.triggerVictory("Planetary Equilibrium achieved! Global dust engines are thriving.");
        } else if (this.biosphere <= 0) {
          this.triggerGameOver("Biosphere Health collapsed \u2014 Amazon & oceans were starved of mineral nutrients.");
        } else if (this.airQuality <= 0) {
          this.triggerGameOver("Urban Air Quality collapsed \u2014 unchecked PM2.5 & volcanic ash overwhelmed cities.");
        }
      }
    }
    spawnParticle(kind, x, y, vx, vy, maxLife) {
      for (const p of this.particles) {
        if (!p.active) {
          p.active = true;
          p.kind = kind;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.life = 0;
          p.maxLife = maxLife;
          p.size = kind === "ash" ? 3.2 : kind === "stardust" ? 2.8 : 2.2;
          p.trail.length = 0;
          p.trail.push({ x, y });
          return;
        }
      }
    }
    spawnStardustMeteor() {
      const startX = 0.15 + Math.random() * 0.7;
      const startY = 0.06;
      const vx = (Math.random() - 0.5) * 0.16;
      const vy = 0.17 + Math.random() * 0.08;
      this.meteors.push({
        x: startX,
        y: startY,
        vx,
        vy,
        life: 0,
        maxLife: 2.3,
        trail: [{ x: startX, y: startY }]
      });
      this.addCallout(startX, startY + 0.04, "COSMIC STARDUST SHOWER", "#e879f9");
      this.audio.playStardust();
    }
    addCallout(x, y, text, color) {
      const duplicate = this.callouts.find(
        (c) => c.text === text && c.life < 1.2 && hypot(c.x - x, c.y - y) < 0.12
      );
      if (duplicate) return;
      if (this.callouts.length > 8) this.callouts.shift();
      this.callouts.push({ x, y, text, color, life: 0, maxLife: 2 });
    }
    addPulseRing(x, y, maxRadius, color) {
      this.pulseRings.push({ x, y, radius: 8e-3, maxRadius, color, life: 0, maxLife: 0.85 });
    }
    triggerVictory(reason) {
      this.screen = "victory";
      this.endReason = reason;
      this.score += Math.round(this.biosphere * 10 + this.airQuality * 10);
      if (this.score > this.highScore) this.highScore = this.score;
      this.audio.playCycleComplete();
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.endReason = reason;
      if (this.score > this.highScore) this.highScore = this.score;
      this.audio.playGameOver();
    }
    getHintText() {
      if (!this.placedAnyNode) {
        return "Drag anywhere on the map to place & aim a Wind Node \u2014 guide golden dust to the Amazon & Warm Gyre.";
      }
      if (!this.toggledSatellite) {
        return "Tip: Toggle Thermal View [T] to spot warm ocean currents for Iron Algal Blooms & albedo cooling.";
      }
      if (this.cycle >= 2 && this.volcanoes.some((v) => v.state === "erupting")) {
        return "Volcanic Ash! Steer ash out to open sea or tap the ash cloud to trigger Ion Dispersal.";
      }
      if (!this.upgradedCity && this.cities.some((c) => c.pm25 > 35)) {
        return "City PM2.5 rising! Tap a city marker to upgrade its Air-Quality Filter or deflect dust away.";
      }
      const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];
      return cfg.subtitle;
    }
    getHudSnapshot() {
      const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];
      return {
        screen: this.screen,
        score: Math.round(this.score),
        highScore: Math.round(this.highScore),
        equilibrium: Math.round(this.equilibrium),
        biosphere: Math.round(this.biosphere),
        airQuality: Math.round(this.airQuality),
        energy: Math.floor(this.energy),
        maxEnergy: this.maxEnergy,
        cycle: this.cycle,
        maxCycles: CYCLES.length,
        cycleTitle: cfg.title,
        cycleProgress: clamp(this.cycleTimer / cfg.duration, 0, 1),
        nodeCount: this.nodes.length,
        maxNodes: MAX_NODES,
        satelliteView: this.satelliteView,
        paused: this.paused,
        speed: this.speed,
        muted: this.audio.isMuted(),
        hintText: this.getHintText(),
        endReason: this.endReason,
        stats: { ...this.stats },
        selectedNodeId: this.selectedNodeId
      };
    }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function hypot(dx, dy) {
    return Math.sqrt(dx * dx + dy * dy);
  }

  // src/main.ts
  var HIGH_SCORE_KEY = "aerosol_atlas_high_score";
  var canvas = document.getElementById("game-canvas");
  var hudLayer = document.getElementById("hud-layer");
  var titleOverlay = document.getElementById("title-overlay");
  var endOverlay = document.getElementById("end-overlay");
  var elEqVal = document.getElementById("val-eq");
  var elEqBar = document.getElementById("bar-eq");
  var elBioVal = document.getElementById("val-bio");
  var elBioBar = document.getElementById("bar-bio");
  var elAqiVal = document.getElementById("val-aqi");
  var elAqiBar = document.getElementById("bar-aqi");
  var elCycle = document.getElementById("val-cycle");
  var elEnergy = document.getElementById("val-energy");
  var elScore = document.getElementById("val-score");
  var elNodes = document.getElementById("val-nodes");
  var elHint = document.getElementById("hint-pill");
  var elThermalLegend = document.getElementById("thermal-legend");
  var elTitleBest = document.getElementById("title-best");
  var btnStart = document.getElementById("btn-start");
  var btnRestart = document.getElementById("btn-restart");
  var btnThermal = document.getElementById("btn-thermal");
  var btnSpeed = document.getElementById("btn-speed");
  var btnPause = document.getElementById("btn-pause");
  var btnDelNode = document.getElementById("btn-del-node");
  var btnMute = document.getElementById("btn-mute");
  var elEndEyebrow = document.getElementById("end-eyebrow");
  var elEndTitle = document.getElementById("end-title");
  var elEndReason = document.getElementById("end-reason");
  var elStatScore = document.getElementById("stat-score");
  var elStatBest = document.getElementById("stat-best");
  var elStatAmazon = document.getElementById("stat-amazon");
  var elStatBlooms = document.getElementById("stat-blooms");
  var elStatClouds = document.getElementById("stat-clouds");
  var elStatAsh = document.getElementById("stat-ash");
  var audio = new AtmosphericAudio();
  var sim = new AerosolSimulation(audio);
  var renderer = new PlanetaryRenderer(canvas);
  var dragPreview = null;
  var dragNodeId = null;
  var pointerWorld = { x: 0.5, y: 0.5 };
  var lastSavedHigh = 0;
  var lastScreen = sim.screen;
  function handleResize() {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", handleResize);
  handleResize();
  document.fonts?.ready.then(() => {
    handleResize();
  });
  loadState(HIGH_SCORE_KEY, 0).then((saved) => {
    if (Number.isFinite(saved) && saved > 0) {
      sim.highScore = Math.max(sim.highScore, saved);
      lastSavedHigh = sim.highScore;
      elTitleBest.textContent = `BEST RECORD: ${Math.round(sim.highScore)} PTS`;
    }
  });
  function startRun() {
    void audio.initAndUnlock();
    sim.startGame();
    syncHud(sim.getHudSnapshot());
  }
  btnStart.addEventListener("click", startRun);
  btnRestart.addEventListener("click", startRun);
  btnThermal.addEventListener("click", () => {
    void audio.initAndUnlock();
    sim.toggleSatellite();
  });
  btnSpeed.addEventListener("click", () => {
    void audio.initAndUnlock();
    sim.toggleSpeed();
  });
  btnPause.addEventListener("click", () => {
    void audio.initAndUnlock();
    sim.togglePause();
  });
  btnDelNode.addEventListener("click", () => {
    if (sim.selectedNodeId !== null) {
      sim.removeNode(sim.selectedNodeId);
    }
  });
  btnMute.addEventListener("click", () => {
    void audio.initAndUnlock();
    audio.toggleMute();
  });
  function getPointerPos(ev) {
    const rect = canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;
    const world = renderer.screenToWorld(sx, sy);
    return { sx, sy, wx: world.x, wy: world.y };
  }
  canvas.addEventListener("contextmenu", (ev) => {
    ev.preventDefault();
    if (sim.screen !== "playing") return;
    const { sx, sy } = getPointerPos(ev);
    for (const node of sim.nodes) {
      const pos = renderer.worldToScreen(node.x, node.y);
      if (Math.hypot(sx - pos.x, sy - pos.y) <= 28) {
        sim.removeNode(node.id);
        return;
      }
    }
  });
  canvas.addEventListener("pointerdown", (ev) => {
    if (ev.button === 2) return;
    void audio.initAndUnlock();
    if (sim.screen !== "playing") return;
    canvas.setPointerCapture(ev.pointerId);
    const { sx, sy, wx, wy } = getPointerPos(ev);
    pointerWorld = { x: wx, y: wy };
    for (const node of sim.nodes) {
      const pos = renderer.worldToScreen(node.x, node.y);
      const hx = pos.x + Math.cos(node.angle) * 30;
      const hy = pos.y + Math.sin(node.angle) * 30;
      if (Math.hypot(sx - hx, sy - hy) <= 20) {
        sim.selectedNodeId = node.id;
        dragNodeId = node.id;
        dragPreview = { active: true, mode: "rotate", x: node.x, y: node.y, angle: node.angle };
        return;
      }
      if (Math.hypot(sx - pos.x, sy - pos.y) <= 22) {
        sim.selectedNodeId = node.id;
        dragNodeId = node.id;
        dragPreview = { active: true, mode: "move", x: node.x, y: node.y, angle: node.angle };
        return;
      }
    }
    for (const city of sim.cities) {
      if (city.activeFromCycle > sim.cycle) continue;
      const pos = renderer.worldToScreen(city.x, city.y);
      if (Math.hypot(sx - pos.x, sy - pos.y) <= 26) {
        sim.upgradeOrScrubCity(city.id);
        return;
      }
    }
    if (sim.tryDisperseAshAt(wx, wy)) {
      return;
    }
    sim.selectedNodeId = null;
    dragNodeId = null;
    dragPreview = {
      active: true,
      mode: "create",
      x: wx,
      y: wy,
      angle: Math.PI * 0.92
    };
  });
  canvas.addEventListener("pointermove", (ev) => {
    const { sx, sy, wx, wy } = getPointerPos(ev);
    pointerWorld = { x: wx, y: wy };
    if (!dragPreview || !dragPreview.active) return;
    if (dragPreview.mode === "create") {
      const origin = renderer.worldToScreen(dragPreview.x, dragPreview.y);
      const dx = sx - origin.x;
      const dy = sy - origin.y;
      if (Math.hypot(dx, dy) > 10) {
        dragPreview.angle = Math.atan2(dy, dx);
      }
    } else if (dragPreview.mode === "rotate" && dragNodeId !== null) {
      const node = sim.nodes.find((n) => n.id === dragNodeId);
      if (node) {
        const origin = renderer.worldToScreen(node.x, node.y);
        node.angle = Math.atan2(sy - origin.y, sx - origin.x);
        dragPreview.angle = node.angle;
      }
    } else if (dragPreview.mode === "move" && dragNodeId !== null) {
      const node = sim.nodes.find((n) => n.id === dragNodeId);
      if (node) {
        node.x = Math.max(0.05, Math.min(0.95, wx));
        node.y = Math.max(0.1, Math.min(0.9, wy));
        dragPreview.x = node.x;
        dragPreview.y = node.y;
      }
    }
  });
  function finishDrag() {
    if (!dragPreview || !dragPreview.active) return;
    if (dragPreview.mode === "create") {
      sim.placeNode(dragPreview.x, dragPreview.y, dragPreview.angle);
    }
    dragPreview = null;
    dragNodeId = null;
  }
  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      if (sim.screen === "title" || sim.screen === "victory" || sim.screen === "gameover") {
        ev.preventDefault();
        startRun();
        return;
      }
      if (ev.key === " " && sim.screen === "playing") {
        ev.preventDefault();
        sim.togglePause();
      }
    } else if (ev.key === "t" || ev.key === "T") {
      if (sim.screen === "playing") sim.toggleSatellite();
    } else if (ev.key === "m" || ev.key === "M") {
      void audio.initAndUnlock();
      audio.toggleMute();
    } else if (ev.key === "Delete" || ev.key === "Backspace") {
      if (sim.screen === "playing" && sim.selectedNodeId !== null) {
        sim.removeNode(sim.selectedNodeId);
      }
    }
  });
  var prevGamepadA = false;
  var prevGamepadY = false;
  function pollGamepad(dt) {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
    const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
    pointerWorld.x = Math.max(0.05, Math.min(0.95, pointerWorld.x + ax * dt * 0.45));
    pointerWorld.y = Math.max(0.1, Math.min(0.9, pointerWorld.y + ay * dt * 0.45));
    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnY = Boolean(pad.buttons[3]?.pressed);
    if (btnA && !prevGamepadA) {
      if (sim.screen !== "playing") startRun();
      else sim.placeNode(pointerWorld.x, pointerWorld.y, Math.PI * 0.9);
    }
    if (btnY && !prevGamepadY && sim.screen === "playing") {
      sim.toggleSatellite();
    }
    prevGamepadA = btnA;
    prevGamepadY = btnY;
  }
  function syncHud(snap) {
    titleOverlay.classList.toggle("hidden", snap.screen !== "title");
    hudLayer.classList.toggle("hidden", snap.screen !== "playing");
    endOverlay.classList.toggle("hidden", snap.screen !== "victory" && snap.screen !== "gameover");
    if (snap.screen === "playing") {
      elEqVal.textContent = `${snap.equilibrium}%`;
      elEqBar.style.width = `${snap.equilibrium}%`;
      elBioVal.textContent = `${snap.biosphere}%`;
      elBioBar.style.width = `${snap.biosphere}%`;
      elBioBar.classList.toggle("danger", snap.biosphere < 30);
      elAqiVal.textContent = `${snap.airQuality}%`;
      elAqiBar.style.width = `${snap.airQuality}%`;
      elAqiBar.classList.toggle("danger", snap.airQuality < 35);
      elCycle.textContent = `CYCLE ${snap.cycle}/${snap.maxCycles}`;
      elEnergy.textContent = `\u26A1 ${snap.energy}`;
      elScore.textContent = `${snap.score} PTS`;
      elNodes.textContent = `NODES ${snap.nodeCount}/${snap.maxNodes}`;
      elHint.textContent = snap.hintText;
      btnThermal.classList.toggle("active", snap.satelliteView);
      elThermalLegend.classList.toggle("visible", snap.satelliteView);
      btnSpeed.textContent = `${snap.speed}X`;
      btnPause.textContent = snap.paused ? "RESUME" : "PAUSE";
      btnDelNode.disabled = snap.selectedNodeId === null;
      btnMute.textContent = snap.muted ? "MUTED" : "AUDIO ON";
    }
    if ((snap.screen === "victory" || snap.screen === "gameover") && lastScreen !== snap.screen) {
      elEndEyebrow.textContent = snap.screen === "victory" ? "Planetary Equilibrium" : "Atmospheric Alert";
      elEndTitle.textContent = snap.screen === "victory" ? "ATLAS COMPLETE" : "ECOSYSTEM COLLAPSE";
      elEndReason.textContent = snap.endReason;
      elStatScore.textContent = `${snap.score}`;
      elStatBest.textContent = `${snap.highScore}`;
      elStatAmazon.textContent = `${snap.stats.amazonDeliveries}`;
      elStatBlooms.textContent = `${snap.stats.algalBlooms}`;
      elStatClouds.textContent = `${snap.stats.cloudsSeeded}`;
      elStatAsh.textContent = `${snap.stats.ashDispersed}`;
      if (snap.highScore > lastSavedHigh) {
        lastSavedHigh = snap.highScore;
        void saveState(HIGH_SCORE_KEY, lastSavedHigh);
      }
    }
    lastScreen = snap.screen;
  }
  var gameHandle = {
    get state() {
      const snap = sim.getHudSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: Math.max(0, Math.ceil(snap.biosphere / 34)),
        equilibrium: snap.equilibrium,
        biosphere: snap.biosphere,
        airQuality: snap.airQuality,
        energy: snap.energy,
        cycle: snap.cycle,
        nodeCount: snap.nodeCount,
        satelliteView: snap.satelliteView,
        paused: snap.paused,
        player: { x: Math.round(pointerWorld.x * 1e3) / 1e3, y: Math.round(pointerWorld.y * 1e3) / 1e3 }
      };
    },
    sim(seconds) {
      sim.simSeconds(seconds);
      renderer.render(sim, dragPreview);
      syncHud(sim.getHudSnapshot());
    },
    pause() {
      sim.paused = true;
      syncHud(sim.getHudSnapshot());
    },
    resume() {
      sim.paused = false;
      syncHud(sim.getHudSnapshot());
    },
    toggleSatellite() {
      sim.toggleSatellite();
      renderer.render(sim, dragPreview);
      syncHud(sim.getHudSnapshot());
    },
    startGame() {
      startRun();
    }
  };
  window.game = gameHandle;
  var lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1e3, 0.05);
    lastTime = now;
    pollGamepad(dt);
    sim.step(dt);
    renderer.render(sim, dragPreview);
    syncHud(sim.getHudSnapshot());
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvd29ybGREYXRhLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQXRtb3NwaGVyaWNBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U2Z4VGltZSA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhZXJvc29sX2F0bGFzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfYXRtb3NwaGVyZS5tcDMnLFxuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBDb250aW51ZSBncmFjZWZ1bGx5IHdpdGggcHJvY2VkdXJhbCBTRlggaWYgQkdNIGZhaWxzIHRvIGRlY29kZVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5QbGF5KGtleTogc3RyaW5nLCBnYXBNczogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RTZnhUaW1lLmdldChrZXkpID8/IDA7XG4gICAgaWYgKG5vdyAtIHByZXYgPCBnYXBNcykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMubGFzdFNmeFRpbWUuc2V0KGtleSwgbm93KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICBwbGF5Tm9kZVBsYWNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5QbGF5KCdub2RlUGxhY2UnLCA4MCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBSZXNvbmFudCB3aW5kLWNoaW1lIGZpZnRoXG4gICAgWzUyMy4yNSwgNzgzLjk5XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCArIGkgKiAwLjA0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4wMywgdCArIDAuMjggKyBpICogMC4wNCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpICogMC4wNCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCAtIGkgKiAwLjAzLCB0ICsgMC4wMiArIGkgKiAwLjA0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIDAuMzQgKyBpICogMC4wNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCArIGkgKiAwLjA0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM4ICsgaSAqIDAuMDQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheU5vZGVSZW1vdmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ25vZGVSZW1vdmUnLCA4MCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg0MjAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyMTAsIHQgKyAwLjE2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjIpO1xuICB9XG5cbiAgcGxheUFtYXpvbkZlcnRpbGl6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuUGxheSgnYW1hem9uJywgMjYwKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFszOTIuMCwgNDkzLjg4LCA1ODcuMzNdOyAvLyBHNCwgQjQsIEQ1IHdhcm0gbHVzaCB0cmlhZFxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpZHggKiAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpZHggKiAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOSwgdCArIGlkeCAqIDAuMDQ1ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0ICsgaWR4ICogMC4wNDUgKyAwLjM2KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0ICsgaWR4ICogMC4wNDUpO1xuICAgICAgb3NjLnN0b3AodCArIGlkeCAqIDAuMDQ1ICsgMC40KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlBbGdhbEJsb29tKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5QbGF5KCdibG9vbScsIDMyMCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gU2hpbW1lcmluZyBiaW9sdW1pbmVzY2VudCBhcXVhdGljIGFycGVnZ2lvXG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNSwgODgwLCAxMTA4LjczXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wODUsIHN0YXJ0ICsgMC4wMyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0YXJ0ICsgMC40OCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjUyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlSYWluU2VlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuUGxheSgncmFpbicsIDM1MCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgWzY1OS4yNSwgOTg3Ljc3XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCArIGkgKiAwLjA2KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMC45NiwgdCArIDAuMjUgKyBpICogMC4wNik7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpICogMC4wNik7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgdCArIDAuMDIgKyBpICogMC4wNik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHQgKyAwLjMgKyBpICogMC4wNik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCArIGkgKiAwLjA2KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM0ICsgaSAqIDAuMDYpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUNpdHlGaWx0ZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ2ZpbHRlcicsIDEyMCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIHQgKyAwLjE2KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMywgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjI2KTtcbiAgfVxuXG4gIHBsYXlDaXR5QWxlcnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ2NpdHlBbGVydCcsIDE4MDApKSByZXR1cm47XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFswLCAwLjE0XS5mb3JFYWNoKChvZmZzZXQpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzMTAsIHQgKyBvZmZzZXQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgb2Zmc2V0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCB0ICsgb2Zmc2V0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHQgKyBvZmZzZXQgKyAwLjExKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0ICsgb2Zmc2V0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBvZmZzZXQgKyAwLjEzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlWb2xjYW5vRXJ1cHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ3ZvbGNhbm8nLCA1MDApKSByZXR1cm47XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gRGVlcCBmaWx0ZXJlZCBydW1ibGUgdXNpbmcgYnJvd24taXNoIG5vaXNlIGJ1ZmZlclxuICAgIGNvbnN0IGR1cmF0aW9uID0gMC43O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyYXRpb24pO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgbGV0IGxhc3QgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBjb25zdCB3aGl0ZSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICAgIGxhc3QgPSAobGFzdCArIDAuMDUgKiB3aGl0ZSkgLyAxLjA1O1xuICAgICAgZGF0YVtpXSA9IGxhc3QgKiAzLjU7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgdCk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc1LCB0ICsgZHVyYXRpb24pO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNiwgdCArIDAuMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgZHVyYXRpb24pO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KHQpO1xuICAgIG5vaXNlLnN0b3AodCArIGR1cmF0aW9uKTtcbiAgfVxuXG4gIHBsYXlBc2hEaXNwZXJzZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuUGxheSgnZGlzcGVyc2UnLCAxMDApKSByZXR1cm47XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3NjAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIHQgKyAwLjIyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjI3KTtcbiAgfVxuXG4gIHBsYXlTdGFyZHVzdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuUGxheSgnc3RhcmR1c3QnLCA0MDApKSByZXR1cm47XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFsxMDQ2LjUsIDEzMTguNSwgMTU2Ny45OF0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpICogMC4wNSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpICogMC4wNSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNzUsIHQgKyBpICogMC4wNSArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIGkgKiAwLjA1ICsgMC40Mik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCArIGkgKiAwLjA1KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpICogMC4wNSArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVNhdGVsbGl0ZVRvZ2dsZShlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ3NhdCcsIDkwKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZW5hYmxlZCA/IDQ4MCA6IDcyMCwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGVuYWJsZWQgPyA4NjAgOiA0MjAsIHQgKyAwLjE0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE3KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjE4KTtcbiAgfVxuXG4gIHBsYXlDeWNsZUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5QbGF5KCdjeWNsZScsIDQwMCkpIHJldHVybjtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3Qgc3QgPSB0ICsgaSAqIDAuMDg7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3QpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIHN0ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBzdCArIDAuNTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHN0KTtcbiAgICAgIG9zYy5zdG9wKHN0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5R2FtZU92ZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhblBsYXkoJ2dhbWVvdmVyJywgNDAwKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbMzkyLCAzNDkuMjMsIDI5My42Nl0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gNjAwO1xuICAgICAgY29uc3Qgc3QgPSB0ICsgaSAqIDAuMTY7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3QpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIHN0ICsgMC4wMyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0ICsgMC41KTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcikuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3QpO1xuICAgICAgb3NjLnN0b3Aoc3QgKyAwLjU1KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ3ljbGVDb25maWcsXG4gIER1c3RTb3VyY2UsXG4gIEVjb3N5c3RlbVpvbmUsXG4gIFVyYmFuQ2VudGVyLFxuICBWZWMyLFxuICBWb2xjYW5vU2l0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29udGluZW50UG9seSB7XG4gIG5hbWU6IHN0cmluZztcbiAgbGFiZWxQb3M/OiBWZWMyO1xuICBwb2ludHM6IFZlYzJbXTtcbiAgYWNjZW50PzogJ2Rlc2VydCcgfCAnZm9yZXN0JyB8ICdzdGFuZGFyZCc7XG59XG5cbi8vIFN0eWxpemVkLCBpbW1lZGlhdGVseSByZWNvZ25pemFibGUgcGxhbmV0YXJ5IHZlY3RvciBtYXAgaW4gbm9ybWFsaXplZCBbMC4uMV0geCBbMC4uMV0gY29vcmRpbmF0ZXMuXG4vLyBGb2N1c2VkIG9uIHRoZSBBdGxhbnRpYy1TYWhhcmEtQW1hem9uLUV1cmFzaWEtUGFjaWZpYyBkdXN0IGNvcnJpZG9ycy5cbmV4cG9ydCBjb25zdCBDT05USU5FTlRTOiBDb250aW5lbnRQb2x5W10gPSBbXG4gIHtcbiAgICBuYW1lOiAnTk9SVEggQU1FUklDQScsXG4gICAgbGFiZWxQb3M6IHsgeDogMC4xNCwgeTogMC4yNSB9LFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjA0LCB5OiAwLjE0IH0sXG4gICAgICB7IHg6IDAuMTIsIHk6IDAuMTEgfSxcbiAgICAgIHsgeDogMC4yMSwgeTogMC4xMiB9LFxuICAgICAgeyB4OiAwLjI3LCB5OiAwLjE3IH0sXG4gICAgICB7IHg6IDAuMjksIHk6IDAuMjQgfSxcbiAgICAgIHsgeDogMC4yNSwgeTogMC4zMCB9LFxuICAgICAgeyB4OiAwLjIzLCB5OiAwLjM3IH0sXG4gICAgICB7IHg6IDAuMjEsIHk6IDAuNDIgfSxcbiAgICAgIHsgeDogMC4xOCwgeTogMC40NSB9LFxuICAgICAgeyB4OiAwLjE0LCB5OiAwLjQzIH0sXG4gICAgICB7IHg6IDAuMTEsIHk6IDAuMzggfSxcbiAgICAgIHsgeDogMC4wNywgeTogMC4zMSB9LFxuICAgICAgeyB4OiAwLjA0LCB5OiAwLjIyIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdHUkVFTkxBTkQnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjMwLCB5OiAwLjA4IH0sXG4gICAgICB7IHg6IDAuMzcsIHk6IDAuMDcgfSxcbiAgICAgIHsgeDogMC40MCwgeTogMC4xMyB9LFxuICAgICAgeyB4OiAwLjM1LCB5OiAwLjE4IH0sXG4gICAgICB7IHg6IDAuMzAsIHk6IDAuMTUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ1NPVVRIIEFNRVJJQ0EnLFxuICAgIGxhYmVsUG9zOiB7IHg6IDAuMjgsIHk6IDAuNzIgfSxcbiAgICBhY2NlbnQ6ICdmb3Jlc3QnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjIwLCB5OiAwLjQ5IH0sXG4gICAgICB7IHg6IDAuMjYsIHk6IDAuNDkgfSxcbiAgICAgIHsgeDogMC4zMywgeTogMC41NSB9LFxuICAgICAgeyB4OiAwLjM3LCB5OiAwLjYzIH0sXG4gICAgICB7IHg6IDAuMzUsIHk6IDAuNzQgfSxcbiAgICAgIHsgeDogMC4zMCwgeTogMC44NCB9LFxuICAgICAgeyB4OiAwLjI1LCB5OiAwLjkxIH0sXG4gICAgICB7IHg6IDAuMjIsIHk6IDAuODcgfSxcbiAgICAgIHsgeDogMC4yMSwgeTogMC43NSB9LFxuICAgICAgeyB4OiAwLjE4LCB5OiAwLjYzIH0sXG4gICAgICB7IHg6IDAuMTgsIHk6IDAuNTQgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0VVUk9QRScsXG4gICAgbGFiZWxQb3M6IHsgeDogMC41NCwgeTogMC4yMCB9LFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAwLjQ2LCB5OiAwLjI2IH0sXG4gICAgICB7IHg6IDAuNDgsIHk6IDAuMTkgfSxcbiAgICAgIHsgeDogMC41MywgeTogMC4xMyB9LFxuICAgICAgeyB4OiAwLjYwLCB5OiAwLjEyIH0sXG4gICAgICB7IHg6IDAuNjQsIHk6IDAuMTcgfSxcbiAgICAgIHsgeDogMC42MywgeTogMC4yNiB9LFxuICAgICAgeyB4OiAwLjU4LCB5OiAwLjMwIH0sXG4gICAgICB7IHg6IDAuNTIsIHk6IDAuMzAgfSxcbiAgICAgIHsgeDogMC40NiwgeTogMC4zMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnQUZSSUNBJyxcbiAgICBsYWJlbFBvczogeyB4OiAwLjU1LCB5OiAwLjY3IH0sXG4gICAgYWNjZW50OiAnZGVzZXJ0JyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMC40NSwgeTogMC4zNSB9LFxuICAgICAgeyB4OiAwLjUyLCB5OiAwLjMzIH0sXG4gICAgICB7IHg6IDAuNjAsIHk6IDAuMzUgfSxcbiAgICAgIHsgeDogMC42NSwgeTogMC40NCB9LFxuICAgICAgeyB4OiAwLjY3LCB5OiAwLjUzIH0sXG4gICAgICB7IHg6IDAuNjMsIHk6IDAuNjYgfSxcbiAgICAgIHsgeDogMC41OSwgeTogMC43OCB9LFxuICAgICAgeyB4OiAwLjU0LCB5OiAwLjg0IH0sXG4gICAgICB7IHg6IDAuNTAsIHk6IDAuNzYgfSxcbiAgICAgIHsgeDogMC40OSwgeTogMC42MyB9LFxuICAgICAgeyB4OiAwLjQ1LCB5OiAwLjU1IH0sXG4gICAgICB7IHg6IDAuNDMsIHk6IDAuNDQgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0FTSUEnLFxuICAgIGxhYmVsUG9zOiB7IHg6IDAuNzYsIHk6IDAuMjQgfSxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMC42NCwgeTogMC4xNCB9LFxuICAgICAgeyB4OiAwLjc0LCB5OiAwLjExIH0sXG4gICAgICB7IHg6IDAuODYsIHk6IDAuMTMgfSxcbiAgICAgIHsgeDogMC45NCwgeTogMC4xOSB9LFxuICAgICAgeyB4OiAwLjkzLCB5OiAwLjMxIH0sXG4gICAgICB7IHg6IDAuODgsIHk6IDAuNDEgfSxcbiAgICAgIHsgeDogMC44MywgeTogMC40OSB9LFxuICAgICAgeyB4OiAwLjc3LCB5OiAwLjQ3IH0sXG4gICAgICB7IHg6IDAuNzMsIHk6IDAuNTQgfSxcbiAgICAgIHsgeDogMC42OSwgeTogMC40NSB9LFxuICAgICAgeyB4OiAwLjY1LCB5OiAwLjQwIH0sXG4gICAgICB7IHg6IDAuNjQsIHk6IDAuMjkgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0pBUEFOJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMC45MCwgeTogMC4zMiB9LFxuICAgICAgeyB4OiAwLjkzLCB5OiAwLjM0IH0sXG4gICAgICB7IHg6IDAuOTEsIHk6IDAuNDAgfSxcbiAgICAgIHsgeDogMC44OCwgeTogMC4zOCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnQVVTVFJBTElBJyxcbiAgICBsYWJlbFBvczogeyB4OiAwLjg1LCB5OiAwLjc4IH0sXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDAuNzksIHk6IDAuNzEgfSxcbiAgICAgIHsgeDogMC44NywgeTogMC42OSB9LFxuICAgICAgeyB4OiAwLjkyLCB5OiAwLjc1IH0sXG4gICAgICB7IHg6IDAuOTAsIHk6IDAuODQgfSxcbiAgICAgIHsgeDogMC44MywgeTogMC44NSB9LFxuICAgICAgeyB4OiAwLjc4LCB5OiAwLjc5IH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbi8vIE9jZWFuIHJlZ2lvbiBsYWJlbHMgZm9yIGF0bW9zcGhlcmljIGRlcHRoXG5leHBvcnQgY29uc3QgT0NFQU5fTEFCRUxTOiBBcnJheTx7IG5hbWU6IHN0cmluZzsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gIHsgbmFtZTogJ0FUTEFOVElDIE9DRUFOJywgeDogMC4zNywgeTogMC4zMCB9LFxuICB7IG5hbWU6ICdTT1VUSCBBVExBTlRJQycsIHg6IDAuNDIsIHk6IDAuNzUgfSxcbiAgeyBuYW1lOiAnSU5ESUFOIE9DRUFOJywgeDogMC43MCwgeTogMC42OCB9LFxuICB7IG5hbWU6ICdQQUNJRklDJywgeDogMC45NSwgeTogMC42MCB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENZQ0xFUzogQ3ljbGVDb25maWdbXSA9IFtcbiAge1xuICAgIGN5Y2xlOiAxLFxuICAgIHRpdGxlOiAnU0FIQVJBTiBUUkFERSBXSU5EUycsXG4gICAgc3VidGl0bGU6ICdHdWlkZSBnb2xkZW4gcGhvc3Bob3J1cyB0byB0aGUgQW1hem9uICYgaXJvbiB0byB0aGUgV2FybSBBdGxhbnRpYycsXG4gICAgZHVyYXRpb246IDQyLFxuICAgIGR1c3RSYXRlOiAxLjAsXG4gICAgdm9sY2Fub0ludGVydmFsOiA5OTksXG4gICAgc3RhcmR1c3RJbnRlcnZhbDogMTcsXG4gIH0sXG4gIHtcbiAgICBjeWNsZTogMixcbiAgICB0aXRsZTogJ01PTlNPT04gJiBBU0ggQ0xBU0gnLFxuICAgIHN1YnRpdGxlOiAnU2VlZCByYWluY2xvdWRzICYgZGVmbGVjdCBvciBkaXNwZXJzZSB2b2xjYW5pYyBhc2ggcGx1bWVzJyxcbiAgICBkdXJhdGlvbjogNDYsXG4gICAgZHVzdFJhdGU6IDEuMixcbiAgICB2b2xjYW5vSW50ZXJ2YWw6IDE3LFxuICAgIHN0YXJkdXN0SW50ZXJ2YWw6IDE0LFxuICB9LFxuICB7XG4gICAgY3ljbGU6IDMsXG4gICAgdGl0bGU6ICdUUkFOUy1QQUNJRklDIEVOR0lORScsXG4gICAgc3VidGl0bGU6ICdHb2JpIGR1c3QgJiBQYWNpZmljIFdhcm0gUG9vbCBhY3RpdmUgXHUyMDE0IHNoaWVsZCBUb2t5byAmIE1hZHJpZCcsXG4gICAgZHVyYXRpb246IDQ4LFxuICAgIGR1c3RSYXRlOiAxLjQsXG4gICAgdm9sY2Fub0ludGVydmFsOiAxNSxcbiAgICBzdGFyZHVzdEludGVydmFsOiAxMixcbiAgfSxcbiAge1xuICAgIGN5Y2xlOiA0LFxuICAgIHRpdGxlOiAnUExBTkVUQVJZIEVRVUlMSUJSSVVNJyxcbiAgICBzdWJ0aXRsZTogJ1N1c3RhaW4gZ2xvYmFsIGJpb3NwaGVyZSAmIGNsZWFuIGFpciB0byBjb21wbGV0ZSB0aGUgQXRsYXMnLFxuICAgIGR1cmF0aW9uOiA1MCxcbiAgICBkdXN0UmF0ZTogMS41NSxcbiAgICB2b2xjYW5vSW50ZXJ2YWw6IDEzLFxuICAgIHN0YXJkdXN0SW50ZXJ2YWw6IDEwLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxEdXN0U291cmNlcygpOiBEdXN0U291cmNlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAnc2FoYXJhJyxcbiAgICAgIG5hbWU6ICdTQUhBUkEgRU5HSU5FJyxcbiAgICAgIHg6IDAuNTMsXG4gICAgICB5OiAwLjQ1LFxuICAgICAgcmFkaXVzOiAwLjA1MixcbiAgICAgIGJhc2VBbmdsZTogTWF0aC5QSSAqIDAuOTYsIC8vIEJsb3dzIHdlc3R3YXJkIGFjcm9zcyB0aGUgQXRsYW50aWNcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMSxcbiAgICAgIGVtaXRUaW1lcjogMCxcbiAgICAgIHB1bHNlOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdnb2JpJyxcbiAgICAgIG5hbWU6ICdHT0JJIEVOR0lORScsXG4gICAgICB4OiAwLjgwLFxuICAgICAgeTogMC4zMCxcbiAgICAgIHJhZGl1czogMC4wNDQsXG4gICAgICBiYXNlQW5nbGU6IE1hdGguUEkgKiAwLjMwLCAvLyBCbG93cyBzb3V0aGVhc3QgdG93YXJkIFBhY2lmaWMgLyBUb2t5b1xuICAgICAgYWN0aXZlRnJvbUN5Y2xlOiAzLFxuICAgICAgZW1pdFRpbWVyOiAwLFxuICAgICAgcHVsc2U6IDAsXG4gICAgfSxcbiAgXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxFY29zeXN0ZW1zKCk6IEVjb3N5c3RlbVpvbmVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdhbWF6b24nLFxuICAgICAgbmFtZTogJ0FtYXpvbiBSYWluZm9yZXN0JyxcbiAgICAgIHNob3J0TGFiZWw6ICdBTUFaT04nLFxuICAgICAga2luZDogJ2ZvcmVzdCcsXG4gICAgICB4OiAwLjI2LFxuICAgICAgeTogMC42MCxcbiAgICAgIHJhZGl1czogMC4wNjgsXG4gICAgICBsZXZlbDogNTgsXG4gICAgICBwdWxzZTogMCxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMSxcbiAgICAgIHdhdGVyVGVtcDogMC40NSxcbiAgICAgIGJsb29tQ291bnQ6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2F0bGFudGljX3dhcm0nLFxuICAgICAgbmFtZTogJ1dhcm0gQXRsYW50aWMgR3lyZScsXG4gICAgICBzaG9ydExhYmVsOiAnV0FSTSBHWVJFJyxcbiAgICAgIGtpbmQ6ICdvY2VhbicsXG4gICAgICB4OiAwLjM5LFxuICAgICAgeTogMC41MCxcbiAgICAgIHJhZGl1czogMC4wNTgsXG4gICAgICBsZXZlbDogNTIsXG4gICAgICBwdWxzZTogMCxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMSxcbiAgICAgIHdhdGVyVGVtcDogMC45NSxcbiAgICAgIGJsb29tQ291bnQ6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2NhcmliYmVhbl9jbG91ZHMnLFxuICAgICAgbmFtZTogJ1RyYWRlIENsb3VkIEJlbHQnLFxuICAgICAgc2hvcnRMYWJlbDogJ0NMT1VEIEJFTFQnLFxuICAgICAga2luZDogJ2Nsb3VkJyxcbiAgICAgIHg6IDAuMzQsXG4gICAgICB5OiAwLjMxLFxuICAgICAgcmFkaXVzOiAwLjA1NCxcbiAgICAgIGxldmVsOiA1NCxcbiAgICAgIHB1bHNlOiAwLFxuICAgICAgYWN0aXZlRnJvbUN5Y2xlOiAxLFxuICAgICAgd2F0ZXJUZW1wOiAwLjYyLFxuICAgICAgYmxvb21Db3VudDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncGFjaWZpY193YXJtJyxcbiAgICAgIG5hbWU6ICdJbmRvLVBhY2lmaWMgV2FybSBQb29sJyxcbiAgICAgIHNob3J0TGFiZWw6ICdXQVJNIFBPT0wnLFxuICAgICAga2luZDogJ29jZWFuJyxcbiAgICAgIHg6IDAuNzgsXG4gICAgICB5OiAwLjU2LFxuICAgICAgcmFkaXVzOiAwLjA2NCxcbiAgICAgIGxldmVsOiA2MCxcbiAgICAgIHB1bHNlOiAwLFxuICAgICAgYWN0aXZlRnJvbUN5Y2xlOiAzLFxuICAgICAgd2F0ZXJUZW1wOiAwLjk4LFxuICAgICAgYmxvb21Db3VudDogMCxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbENpdGllcygpOiBVcmJhbkNlbnRlcltdIHtcbiAgcmV0dXJuIFtcbiAgICB7XG4gICAgICBpZDogJ21pYW1pJyxcbiAgICAgIG5hbWU6ICdNSUFNSScsXG4gICAgICB4OiAwLjIyLFxuICAgICAgeTogMC40MCxcbiAgICAgIHJhZGl1czogMC4wMzYsXG4gICAgICBwbTI1OiAxMCxcbiAgICAgIGZpbHRlckxldmVsOiAxLFxuICAgICAgc2NydWJGbGFzaDogMCxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMSxcbiAgICAgIGFsZXJ0Q29vbGRvd246IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2xhZ29zJyxcbiAgICAgIG5hbWU6ICdMQUdPUycsXG4gICAgICB4OiAwLjQ5LFxuICAgICAgeTogMC41OCxcbiAgICAgIHJhZGl1czogMC4wMzYsXG4gICAgICBwbTI1OiAxNCxcbiAgICAgIGZpbHRlckxldmVsOiAxLFxuICAgICAgc2NydWJGbGFzaDogMCxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMSxcbiAgICAgIGFsZXJ0Q29vbGRvd246IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ21hZHJpZCcsXG4gICAgICBuYW1lOiAnTUFEUklEJyxcbiAgICAgIHg6IDAuNDgsXG4gICAgICB5OiAwLjI3LFxuICAgICAgcmFkaXVzOiAwLjAzNixcbiAgICAgIHBtMjU6IDgsXG4gICAgICBmaWx0ZXJMZXZlbDogMSxcbiAgICAgIHNjcnViRmxhc2g6IDAsXG4gICAgICBhY3RpdmVGcm9tQ3ljbGU6IDIsXG4gICAgICBhbGVydENvb2xkb3duOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICd0b2t5bycsXG4gICAgICBuYW1lOiAnVE9LWU8nLFxuICAgICAgeDogMC45MCxcbiAgICAgIHk6IDAuMzYsXG4gICAgICByYWRpdXM6IDAuMDM2LFxuICAgICAgcG0yNTogOCxcbiAgICAgIGZpbHRlckxldmVsOiAxLFxuICAgICAgc2NydWJGbGFzaDogMCxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMyxcbiAgICAgIGFsZXJ0Q29vbGRvd246IDAsXG4gICAgfSxcbiAgXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxWb2xjYW5vZXMoKTogVm9sY2Fub1NpdGVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdjYW5hcnknLFxuICAgICAgbmFtZTogJ0NBTkFSWSBSSURHRScsXG4gICAgICB4OiAwLjQzLFxuICAgICAgeTogMC4zOSxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMixcbiAgICAgIHN0YXRlOiAnZG9ybWFudCcsXG4gICAgICB0aW1lcjogOCxcbiAgICAgIGVydXB0RHVyYXRpb246IDgsXG4gICAgICBhc2hBbmdsZTogTWF0aC5QSSAqIDAuOTIsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2ljZWxhbmQnLFxuICAgICAgbmFtZTogJ01JRC1BVExBTlRJQyBSSUZUJyxcbiAgICAgIHg6IDAuNDEsXG4gICAgICB5OiAwLjE5LFxuICAgICAgYWN0aXZlRnJvbUN5Y2xlOiAyLFxuICAgICAgc3RhdGU6ICdkb3JtYW50JyxcbiAgICAgIHRpbWVyOiAxOCxcbiAgICAgIGVydXB0RHVyYXRpb246IDcuNSxcbiAgICAgIGFzaEFuZ2xlOiBNYXRoLlBJICogMC4zNCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncmluZ19vZl9maXJlJyxcbiAgICAgIG5hbWU6ICdQQUNJRklDIEFSQycsXG4gICAgICB4OiAwLjg5LFxuICAgICAgeTogMC40OSxcbiAgICAgIGFjdGl2ZUZyb21DeWNsZTogMyxcbiAgICAgIHN0YXRlOiAnZG9ybWFudCcsXG4gICAgICB0aW1lcjogMTEsXG4gICAgICBlcnVwdER1cmF0aW9uOiA4LFxuICAgICAgYXNoQW5nbGU6IC1NYXRoLlBJICogMC42NSxcbiAgICB9LFxuICBdO1xufVxuXG4vLyBCYXNlbGluZSBnbG9iYWwgd2luZCB2ZWN0b3IgZmllbGQgKG5vcm1hbGl6ZWQgdW5pdHMgcGVyIHNlY29uZClcbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVCYXNlV2luZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IFZlYzIge1xuICAvLyBFcXVhdG9yaWFsIFRyYWRlIFdpbmRzICh5OiAwLjMyLi4wLjY2KSBibG93IGdlbmVyYWxseSB3ZXN0LXNvdXRod2VzdCBhY3Jvc3MgQXRsYW50aWNcbiAgaWYgKHggPCAwLjY2KSB7XG4gICAgaWYgKHkgPCAwLjMyKSB7XG4gICAgICAvLyBOb3J0aGVybiBXZXN0ZXJsaWVzXG4gICAgICByZXR1cm4geyB4OiAwLjA0OCwgeTogMC4wMTIgKyBNYXRoLnNpbih4ICogOSkgKiAwLjAxIH07XG4gICAgfVxuICAgIGlmICh5IDwgMC42OCkge1xuICAgICAgLy8gU2FoYXJhbiBUcmFkZSBXaW5kIENvcnJpZG9yIHRvd2FyZCBBdGxhbnRpYyAmIEFtYXpvblxuICAgICAgY29uc3Qgc291dGhCaWFzID0geCA8IDAuNDIgPyAwLjAyNCA6IDAuMDE0O1xuICAgICAgcmV0dXJuIHsgeDogLTAuMDcyLCB5OiBzb3V0aEJpYXMgKyBNYXRoLnNpbih4ICogMTEgKyB5ICogNSkgKiAwLjAwOCB9O1xuICAgIH1cbiAgICAvLyBTb3V0aGVybiBSb2FyaW5nIEZvcnRpZXNcbiAgICByZXR1cm4geyB4OiAwLjA0MiwgeTogLTAuMDA4IH07XG4gIH1cbiAgLy8gRWFzdGVybiBIZW1pc3BoZXJlIC8gQXNpYS1QYWNpZmljIHdpbmRzIChHb2JpIC0+IFBhY2lmaWMgV2FybSBQb29sKVxuICBpZiAoeSA8IDAuNDUpIHtcbiAgICByZXR1cm4geyB4OiAwLjA0NCwgeTogMC4wNDIgfTtcbiAgfVxuICByZXR1cm4geyB4OiAtMC4wMzYsIHk6IDAuMDIyIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBZXJvc29sU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFBhcnRpY2xlS2luZCwgVmVjMiwgV2luZE5vZGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENPTlRJTkVOVFMsIE9DRUFOX0xBQkVMUyB9IGZyb20gJy4vd29ybGREYXRhJztcblxuZXhwb3J0IGludGVyZmFjZSBEcmFnUHJldmlldyB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgbW9kZTogJ2NyZWF0ZScgfCAncm90YXRlJyB8ICdtb3ZlJztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWFwVmlld3BvcnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmNvbnN0IFNUUkVBTUxJTkVfU0VFRFM6IFZlYzJbXSA9IFtcbiAgeyB4OiAwLjYyLCB5OiAwLjQyIH0sXG4gIHsgeDogMC41OCwgeTogMC40NyB9LFxuICB7IHg6IDAuNTUsIHk6IDAuNTIgfSxcbiAgeyB4OiAwLjUwLCB5OiAwLjQwIH0sXG4gIHsgeDogMC40NiwgeTogMC41NSB9LFxuICB7IHg6IDAuNDAsIHk6IDAuNDQgfSxcbiAgeyB4OiAwLjM2LCB5OiAwLjU2IH0sXG4gIHsgeDogMC4zMCwgeTogMC40OCB9LFxuICB7IHg6IDAuMjUsIHk6IDAuMzQgfSxcbiAgeyB4OiAwLjQ2LCB5OiAwLjI0IH0sXG4gIHsgeDogMC43MiwgeTogMC4yOCB9LFxuICB7IHg6IDAuODQsIHk6IDAuMzUgfSxcbiAgeyB4OiAwLjg4LCB5OiAwLjUwIH0sXG4gIHsgeDogMC43NiwgeTogMC42NCB9LFxuICB7IHg6IDAuMTYsIHk6IDAuNjggfSxcbiAgeyB4OiAwLjYwLCB5OiAwLjc2IH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgUGxhbmV0YXJ5UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgbWFwQ2FjaGU6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGNhY2hlV2lkdGggPSAwO1xuICBwcml2YXRlIGNhY2hlSGVpZ2h0ID0gMDtcbiAgcHJpdmF0ZSBjYWNoZVNhdGVsbGl0ZSA9IGZhbHNlO1xuICB2aWV3cG9ydDogTWFwVmlld3BvcnQgPSB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDcyMCB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjYW52YXMgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMubWFwQ2FjaGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgfVxuXG4gIHJlc2l6ZShjc3NXaWR0aDogbnVtYmVyLCBjc3NIZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChjc3NXaWR0aCAqIGRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoY3NzSGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIC8vIEZpbGwgdGhlIGZ1bGwgdmlld3BvcnQgY2xlYW5seSB3aGlsZSBrZWVwaW5nIHN1YnRsZSBlZGdlIHBhZGRpbmcgZm9yIEhVRCBjbGFyaXR5XG4gICAgdGhpcy52aWV3cG9ydCA9IHsgeDogMCwgeTogMCwgdzogY3NzV2lkdGgsIGg6IGNzc0hlaWdodCB9O1xuICAgIHRoaXMuY2FjaGVXaWR0aCA9IDA7XG4gIH1cblxuICB3b3JsZFRvU2NyZWVuKHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiBWZWMyIHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy52aWV3cG9ydC54ICsgd3ggKiB0aGlzLnZpZXdwb3J0LncsXG4gICAgICB5OiB0aGlzLnZpZXdwb3J0LnkgKyB3eSAqIHRoaXMudmlld3BvcnQuaCxcbiAgICB9O1xuICB9XG5cbiAgc2NyZWVuVG9Xb3JsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMudmlld3BvcnQueCkgLyBNYXRoLm1heCgxLCB0aGlzLnZpZXdwb3J0LncpLFxuICAgICAgeTogKHN5IC0gdGhpcy52aWV3cG9ydC55KSAvIE1hdGgubWF4KDEsIHRoaXMudmlld3BvcnQuaCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlTWFwQ2FjaGUoc2F0ZWxsaXRlVmlldzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy52aWV3cG9ydDtcbiAgICBpZiAoXG4gICAgICB0aGlzLmNhY2hlV2lkdGggPT09IE1hdGgucm91bmQodykgJiZcbiAgICAgIHRoaXMuY2FjaGVIZWlnaHQgPT09IE1hdGgucm91bmQoaCkgJiZcbiAgICAgIHRoaXMuY2FjaGVTYXRlbGxpdGUgPT09IHNhdGVsbGl0ZVZpZXdcbiAgICApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jYWNoZVdpZHRoID0gTWF0aC5yb3VuZCh3KTtcbiAgICB0aGlzLmNhY2hlSGVpZ2h0ID0gTWF0aC5yb3VuZChoKTtcbiAgICB0aGlzLmNhY2hlU2F0ZWxsaXRlID0gc2F0ZWxsaXRlVmlldztcblxuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMubWFwQ2FjaGUud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHcgKiBkcHIpKTtcbiAgICB0aGlzLm1hcENhY2hlLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoaCAqIGRwcikpO1xuICAgIGNvbnN0IGMgPSB0aGlzLm1hcENhY2hlLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjKSByZXR1cm47XG4gICAgYy5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gMS4gRGVlcCBtaWRuaWdodC1pbmRpZ28gcGxhbmV0YXJ5IG9jZWFuIGJhY2tkcm9wXG4gICAgY29uc3Qgb2NlYW5HcmFkID0gYy5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC40NSwgaCAqIDAuNDgsIHcgKiAwLjA1LCB3ICogMC41LCBoICogMC41LCB3ICogMC43Mik7XG4gICAgaWYgKHNhdGVsbGl0ZVZpZXcpIHtcbiAgICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwOTFhMzQnKTtcbiAgICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNzEyMjYnKTtcbiAgICAgIG9jZWFuR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNDA5MTQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBlMWQ0NCcpO1xuICAgICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA5MTMyZScpO1xuICAgICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA1MGExYScpO1xuICAgIH1cbiAgICBjLmZpbGxTdHlsZSA9IG9jZWFuR3JhZDtcbiAgICBjLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMi4gU3VidGxlIHBsYW5ldGFyeSBsYXQvbG9uIHZlY3RvciBncmF0aWN1bGVcbiAgICBjLnNhdmUoKTtcbiAgICBjLnN0cm9rZVN0eWxlID0gc2F0ZWxsaXRlVmlldyA/ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNCknIDogJ3JnYmEoMTEwLCAxNjgsIDI1NCwgMC4wOSknO1xuICAgIGMubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBjb2xzID0gMTI7XG4gICAgY29uc3Qgcm93cyA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb2xzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSAoaSAvIGNvbHMpICogdztcbiAgICAgIGMuYmVnaW5QYXRoKCk7XG4gICAgICBjLm1vdmVUbyh4LCAwKTtcbiAgICAgIGMubGluZVRvKHgsIGgpO1xuICAgICAgYy5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaiA9IDE7IGogPCByb3dzOyBqKyspIHtcbiAgICAgIGNvbnN0IHkgPSAoaiAvIHJvd3MpICogaDtcbiAgICAgIGMuYmVnaW5QYXRoKCk7XG4gICAgICBjLnNldExpbmVEYXNoKGogPT09IDMgPyBbNiwgNl0gOiBbXSk7XG4gICAgICBjLnN0cm9rZVN0eWxlID1cbiAgICAgICAgaiA9PT0gM1xuICAgICAgICAgID8gc2F0ZWxsaXRlVmlld1xuICAgICAgICAgICAgPyAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMjUpJ1xuICAgICAgICAgICAgOiAncmdiYSgyNTUsIDIxMSwgMTA3LCAwLjE4KSdcbiAgICAgICAgICA6IHNhdGVsbGl0ZVZpZXdcbiAgICAgICAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEyKSdcbiAgICAgICAgICAgIDogJ3JnYmEoMTEwLCAxNjgsIDI1NCwgMC4wOCknO1xuICAgICAgYy5tb3ZlVG8oMCwgeSk7XG4gICAgICBjLmxpbmVUbyh3LCB5KTtcbiAgICAgIGMuc3Ryb2tlKCk7XG4gICAgfVxuICAgIGMuc2V0TGluZURhc2goW10pO1xuICAgIGMucmVzdG9yZSgpO1xuXG4gICAgLy8gMy4gQ3Jpc3AgZ2xvd2luZyB2ZWN0b3IgY29udGluZW50c1xuICAgIGZvciAoY29uc3QgcG9seSBvZiBDT05USU5FTlRTKSB7XG4gICAgICBjLnNhdmUoKTtcbiAgICAgIGMuYmVnaW5QYXRoKCk7XG4gICAgICBwb2x5LnBvaW50cy5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0gcHQueCAqIHc7XG4gICAgICAgIGNvbnN0IHB5ID0gcHQueSAqIGg7XG4gICAgICAgIGlmIChpZHggPT09IDApIGMubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgYy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH0pO1xuICAgICAgYy5jbG9zZVBhdGgoKTtcblxuICAgICAgLy8gU3VidGxlIHRvcG9ncmFwaGljIGZpbGxcbiAgICAgIGlmIChzYXRlbGxpdGVWaWV3KSB7XG4gICAgICAgIGMuZmlsbFN0eWxlID0gcG9seS5hY2NlbnQgPT09ICdkZXNlcnQnID8gJ3JnYmEoMTIwLCA0NSwgMjgsIDAuNDUpJyA6ICdyZ2JhKDIyLCA0MiwgNzQsIDAuNTgpJztcbiAgICAgIH0gZWxzZSBpZiAocG9seS5hY2NlbnQgPT09ICdkZXNlcnQnKSB7XG4gICAgICAgIGMuZmlsbFN0eWxlID0gJ3JnYmEoNDIsIDM0LCAyOCwgMC41NiknO1xuICAgICAgfSBlbHNlIGlmIChwb2x5LmFjY2VudCA9PT0gJ2ZvcmVzdCcpIHtcbiAgICAgICAgYy5maWxsU3R5bGUgPSAncmdiYSgxNCwgNDIsIDQ0LCAwLjU4KSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjLmZpbGxTdHlsZSA9ICdyZ2JhKDE4LCAzNCwgNjgsIDAuNTYpJztcbiAgICAgIH1cbiAgICAgIGMuZmlsbCgpO1xuXG4gICAgICAvLyBPdXRlciBhdG1vc3BoZXJpYyBjb2FzdGxpbmUgZ2xvd1xuICAgICAgYy5zaGFkb3dDb2xvciA9IHNhdGVsbGl0ZVZpZXdcbiAgICAgICAgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJ1xuICAgICAgICA6IHBvbHkuYWNjZW50ID09PSAnZGVzZXJ0J1xuICAgICAgICAgID8gJ3JnYmEoMjU1LCAxOTgsIDkyLCAwLjU1KSdcbiAgICAgICAgICA6IHBvbHkuYWNjZW50ID09PSAnZm9yZXN0J1xuICAgICAgICAgICAgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuNSknXG4gICAgICAgICAgICA6ICdyZ2JhKDk2LCAxNjUsIDI1MCwgMC40OCknO1xuICAgICAgYy5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjLnN0cm9rZVN0eWxlID0gc2F0ZWxsaXRlVmlld1xuICAgICAgICA/ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNzIpJ1xuICAgICAgICA6IHBvbHkuYWNjZW50ID09PSAnZGVzZXJ0J1xuICAgICAgICAgID8gJ3JnYmEoMjU1LCAyMTQsIDExOCwgMC43MiknXG4gICAgICAgICAgOiBwb2x5LmFjY2VudCA9PT0gJ2ZvcmVzdCdcbiAgICAgICAgICAgID8gJ3JnYmEoOTQsIDIzNCwgMjEyLCAwLjY1KSdcbiAgICAgICAgICAgIDogJ3JnYmEoMTQ3LCAxOTcsIDI1MywgMC41OCknO1xuICAgICAgYy5saW5lV2lkdGggPSAxLjY1O1xuICAgICAgYy5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgc3VidGxlIGNvbnRvdXIgZWNob1xuICAgICAgYy5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGMuc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSc7XG4gICAgICBjLmxpbmVXaWR0aCA9IDAuODtcbiAgICAgIGMuc3Ryb2tlKCk7XG4gICAgICBjLnJlc3RvcmUoKTtcblxuICAgICAgLy8gQ29udGluZW50IGxhYmVsc1xuICAgICAgaWYgKHBvbHkubGFiZWxQb3MgJiYgdyA+PSA2MjApIHtcbiAgICAgICAgYy5zYXZlKCk7XG4gICAgICAgIGMuZm9udCA9ICc2MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgYy5maWxsU3R5bGUgPSBzYXRlbGxpdGVWaWV3ID8gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC4zNCknIDogJ3JnYmEoMTkxLCAyMTksIDI1NCwgMC4yOCknO1xuICAgICAgICBjLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjLmZpbGxUZXh0KHBvbHkubmFtZSwgcG9seS5sYWJlbFBvcy54ICogdywgcG9seS5sYWJlbFBvcy55ICogaCk7XG4gICAgICAgIGMucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE9jZWFuIGxhYmVsc1xuICAgIGlmICh3ID49IDY4MCkge1xuICAgICAgYy5zYXZlKCk7XG4gICAgICBjLmZvbnQgPSAnNjAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjLmZpbGxTdHlsZSA9ICdyZ2JhKDE0NywgMTk3LCAyNTMsIDAuMTgpJztcbiAgICAgIGMudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBmb3IgKGNvbnN0IGxibCBvZiBPQ0VBTl9MQUJFTFMpIHtcbiAgICAgICAgYy5maWxsVGV4dChsYmwubmFtZSwgbGJsLnggKiB3LCBsYmwueSAqIGgpO1xuICAgICAgfVxuICAgICAgYy5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKHNpbTogQWVyb3NvbFNpbXVsYXRpb24sIGRyYWdQcmV2aWV3OiBEcmFnUHJldmlldyB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMudmlld3BvcnQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIHRoaXMuZW5zdXJlTWFwQ2FjaGUoc2ltLnNhdGVsbGl0ZVZpZXcpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuXG4gICAgLy8gMS4gRHJhdyBjYWNoZWQgcGxhbmV0YXJ5IHZlY3RvciBtYXBcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMubWFwQ2FjaGUsIDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMi4gU2F0ZWxsaXRlIFRoZXJtYWwgLyBBbGJlZG8gSGVhdCBTaWduYXR1cmVzIE92ZXJsYXlcbiAgICBpZiAoc2ltLnNhdGVsbGl0ZVZpZXcpIHtcbiAgICAgIHRoaXMuZHJhd1NhdGVsbGl0ZVRoZXJtYWxMYXllcihjdHgsIHNpbSwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gMy4gQW5pbWF0ZWQgR29sZGVuIFdpbmQtU3RyZWFtIFJpYmJvbnMgKGZvbGxvdyBsaXZlIHZlY3RvciBmaWVsZCArIHBsYXllciBub2RlcylcbiAgICB0aGlzLmRyYXdXaW5kU3RyZWFtUmliYm9ucyhjdHgsIHNpbSwgdywgaCk7XG5cbiAgICAvLyA0LiBFY29zeXN0ZW0gdGFyZ2V0IHpvbmVzIChBbWF6b24sIFdhcm0gT2NlYW4gR3lyZXMsIENsb3VkIEJlbHRzKVxuICAgIHRoaXMuZHJhd0Vjb3N5c3RlbVpvbmVzKGN0eCwgc2ltLCB3LCBoKTtcblxuICAgIC8vIDUuIEV4cGxvZGluZyBCaW9sdW1pbmVzY2VudCBPY2VhbiBBbGdhbCBCbG9vbXNcbiAgICB0aGlzLmRyYXdBbGdhbEJsb29tcyhjdHgsIHNpbSwgdywgaCk7XG5cbiAgICAvLyA2LiBEdXN0IEVuZ2luZSBTb3VyY2VzIChTYWhhcmEsIEdvYmkpXG4gICAgdGhpcy5kcmF3RHVzdFNvdXJjZXMoY3R4LCBzaW0sIHcsIGgpO1xuXG4gICAgLy8gNy4gVm9sY2Fub2VzICYgU2Vpc21pYyBXYXJuaW5nIFJpbmdzXG4gICAgdGhpcy5kcmF3Vm9sY2Fub2VzKGN0eCwgc2ltLCB3LCBoKTtcblxuICAgIC8vIDguIEx1bWlub3VzIER1c3QsIFN0YXJkdXN0ICYgVm9sY2FuaWMgQXNoIFBhcnRpY2xlcyAoYWRkaXRpdmUgZ2xvdylcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4LCBzaW0sIHcsIGgpO1xuXG4gICAgLy8gOS4gTHVtaW5vdXMgU2VlZGVkIFJhaW5jbG91ZHNcbiAgICB0aGlzLmRyYXdSYWluY2xvdWRzKGN0eCwgc2ltLCB3LCBoKTtcblxuICAgIC8vIDEwLiBDb3NtaWMgU3RhcmR1c3QgTWV0ZW9yc1xuICAgIHRoaXMuZHJhd01ldGVvcnMoY3R4LCBzaW0sIHcsIGgpO1xuXG4gICAgLy8gMTEuIFVyYmFuIENlbnRlcnMgJiBQTTIuNSBBaXItUXVhbGl0eSBSaW5nc1xuICAgIHRoaXMuZHJhd1VyYmFuQ2VudGVycyhjdHgsIHNpbSwgdywgaCk7XG5cbiAgICAvLyAxMi4gUGxheWVyIFdpbmQgRGVmbGVjdG9yIE5vZGVzICsgRHJhZyBQcmV2aWV3XG4gICAgdGhpcy5kcmF3V2luZE5vZGVzKGN0eCwgc2ltLCB3LCBoLCBkcmFnUHJldmlldyk7XG5cbiAgICAvLyAxMy4gRXhwYW5kaW5nIFB1bHNlIFJpbmdzICYgRmxvYXRpbmcgU2NpZW50aWZpYyBDYWxsb3V0c1xuICAgIHRoaXMuZHJhd1B1bHNlUmluZ3NBbmRDYWxsb3V0cyhjdHgsIHNpbSwgdywgaCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTYXRlbGxpdGVUaGVybWFsTGF5ZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBZXJvc29sU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICAvLyBXYXJtIG9jZWFuIHRoZXJtYWwgaG90c3BvdHMgKHdoZXJlIGlyb24gdHJpZ2dlcnMgYWxnYWwgYmxvb21zISlcbiAgICBmb3IgKGNvbnN0IGVjbyBvZiBzaW0uZWNvc3lzdGVtcykge1xuICAgICAgaWYgKGVjby5hY3RpdmVGcm9tQ3ljbGUgPiBzaW0uY3ljbGUpIGNvbnRpbnVlO1xuICAgICAgaWYgKGVjby5raW5kICE9PSAnb2NlYW4nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gZWNvLnggKiB3O1xuICAgICAgY29uc3Qgc3kgPSBlY28ueSAqIGg7XG4gICAgICBjb25zdCByYWQgPSBlY28ucmFkaXVzICogdyAqIDEuOTU7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN4LCBzeSwgcmFkICogMC4xLCBzeCwgc3ksIHJhZCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDExNSwgMjksIDAuNDIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDIzNiwgNzIsIDE1MywgMC4yMiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzNiwgNzIsIDE1MywgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTYWhhcmFuIHRoZXJtYWwgcGx1bWUgaGVhdCBzb3VyY2VcbiAgICBmb3IgKGNvbnN0IHNyYyBvZiBzaW0uc291cmNlcykge1xuICAgICAgaWYgKHNyYy5hY3RpdmVGcm9tQ3ljbGUgPiBzaW0uY3ljbGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSBzcmMueCAqIHc7XG4gICAgICBjb25zdCBzeSA9IHNyYy55ICogaDtcbiAgICAgIGNvbnN0IHJhZCA9IHNyYy5yYWRpdXMgKiB3ICogMi4xO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzeCwgc3ksIHJhZCAqIDAuMSwgc3gsIHN5LCByYWQpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjM0KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjUxLCAxNDYsIDYwLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgcmFkLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFBhcnRpY2xlIGFsYmVkbyBjb29saW5nIChicmlnaHQgbWluZXJhbCBkdXN0IHJlZmxlY3RzIHN1bmxpZ2h0IC0+IGN5YW4gaGFsbylcbiAgICAvLyB2cy4gVm9sY2FuaWMgYXNoIGhlYXQgdHJhcHBpbmcgKGNyaW1zb24gdGhlcm1hbCBzaWduYXR1cmUpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaW0ucGFydGljbGVzLmxlbmd0aDsgaSArPSAzKSB7XG4gICAgICBjb25zdCBwID0gc2ltLnBhcnRpY2xlc1tpXTtcbiAgICAgIGlmICghcC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSBwLnggKiB3O1xuICAgICAgY29uc3Qgc3kgPSBwLnkgKiBoO1xuICAgICAgY29uc3QgcmFkID0gcC5raW5kID09PSAnYXNoJyA/IDI0IDogMTg7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN4LCBzeSwgMiwgc3gsIHN5LCByYWQpO1xuICAgICAgaWYgKHAua2luZCA9PT0gJ2FzaCcpIHtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjM5LCA2OCwgNjgsIDAuMjgpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzOSwgNjgsIDY4LCAwKScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC4xOCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMCknKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBPcmJpdGFsIHRlbGVtZXRyeSBzY2FubGluZSBzd2VlcFxuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc291cmNlLW92ZXInO1xuICAgIGNvbnN0IHNjYW5ZID0gKChzaW0uZWxhcHNlZCAqIDAuMTQpICUgMSkgKiBoO1xuICAgIGNvbnN0IHNjYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHNjYW5ZIC0gMjYsIDAsIHNjYW5ZICsgMjYpO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE0KScpO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNjYW5HcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCBzY2FuWSAtIDI2LCB3LCA1Mik7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2luZFN0cmVhbVJpYmJvbnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBZXJvc29sU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgY29uc3QgcGhhc2UgPSBzaW0uZWxhcHNlZCAqIDEuMTtcblxuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgU1RSRUFNTElORV9TRUVEUy5sZW5ndGg7IHMrKykge1xuICAgICAgbGV0IHggPSBTVFJFQU1MSU5FX1NFRURTW3NdLng7XG4gICAgICBsZXQgeSA9IFNUUkVBTUxJTkVfU0VFRFNbc10ueTtcbiAgICAgIGNvbnN0IHB0czogVmVjMltdID0gW3sgeDogeCAqIHcsIHk6IHkgKiBoIH1dO1xuICAgICAgY29uc3Qgc3RlcHMgPSAyMDtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgc3RlcHM7IGsrKykge1xuICAgICAgICBjb25zdCB2ID0gc2ltLnNhbXBsZVdpbmQoeCwgeSk7XG4gICAgICAgIHggKz0gdi54ICogMC4xNjtcbiAgICAgICAgeSArPSB2LnkgKiAwLjE2O1xuICAgICAgICBpZiAoeCA8IDAuMDEgfHwgeCA+IDAuOTkgfHwgeSA8IDAuMDQgfHwgeSA+IDAuOTYpIGJyZWFrO1xuICAgICAgICBwdHMucHVzaCh7IHg6IHggKiB3LCB5OiB5ICogaCB9KTtcbiAgICAgIH1cbiAgICAgIGlmIChwdHMubGVuZ3RoIDwgNCkgY29udGludWU7XG5cbiAgICAgIC8vIEZhaW50IGdvbGRlbiByaWJib24gc3BpbmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNpbS5zYXRlbGxpdGVWaWV3XG4gICAgICAgID8gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4xOSknXG4gICAgICAgIDogJ3JnYmEoMjU1LCAyMTIsIDExMiwgMC4yMSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuOTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgbHVtaW5vdXMgcHVsc2Ugc2VnbWVudCB0cmF2ZWxsaW5nIGFsb25nIHRoZSB3aW5kIHN0cmVhbVxuICAgICAgY29uc3QgdFBvcyA9ICgocGhhc2UgKyBzICogMC4zNykgJSAxKSAqIChwdHMubGVuZ3RoIC0gNCk7XG4gICAgICBjb25zdCBzdGFydElkeCA9IE1hdGguZmxvb3IodFBvcyk7XG4gICAgICBjb25zdCBlbmRJZHggPSBNYXRoLm1pbihwdHMubGVuZ3RoIC0gMSwgc3RhcnRJZHggKyA0KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoXG4gICAgICAgIHB0c1tzdGFydElkeF0ueCxcbiAgICAgICAgcHRzW3N0YXJ0SWR4XS55LFxuICAgICAgICBwdHNbZW5kSWR4XS54LFxuICAgICAgICBwdHNbZW5kSWR4XS55LFxuICAgICAgKTtcbiAgICAgIGlmIChzaW0uc2F0ZWxsaXRlVmlldykge1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC42MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjI0LCAyNDIsIDI1NCwgMCknKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjAwLCA4NywgMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LCAyMjIsIDEyOCwgMC43MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyNDgsIDIyMCwgMCknKTtcbiAgICAgIH1cblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwdHNbc3RhcnRJZHhdLngsIHB0c1tzdGFydElkeF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gc3RhcnRJZHggKyAxOyBpIDw9IGVuZElkeDsgaSsrKSB7XG4gICAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy4wO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEdXN0U291cmNlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEFlcm9zb2xTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3JjIG9mIHNpbS5zb3VyY2VzKSB7XG4gICAgICBpZiAoc3JjLmFjdGl2ZUZyb21DeWNsZSA+IHNpbS5jeWNsZSkgY29udGludWU7XG4gICAgICBjb25zdCBzeCA9IHNyYy54ICogdztcbiAgICAgIGNvbnN0IHN5ID0gc3JjLnkgKiBoO1xuICAgICAgY29uc3QgciA9IHNyYy5yYWRpdXMgKiBNYXRoLm1pbih3LCBoKSAqIDEuMTU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBHbG93aW5nIGdvbGRlbiBkZXNlcnQgZW5naW5lIGNvcmVcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCAyLCBzeCwgc3ksIHIgKiAxLjQpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMTYsIDEwNywgMC40NiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xNiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NSwgMTU4LCAxMSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHIgKiAxLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFJvdGF0aW5nIGRhc2hlZCB2b3J0ZXggcmluZ1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgICAgY3R4LnJvdGF0ZShzaW0uZWxhcHNlZCAqIDAuNTUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMTQsIDExMiwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogMC43MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIEV4cGFuZGluZyBwdWxzZSByaW5nXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMTYsIDEwNywgJHsoMSAtIHNyYy5wdWxzZSkgKiAwLjQyfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCByICogKDAuNDUgKyBzcmMucHVsc2UgKiAwLjkpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENyaXNwIGxhYmVsXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTY4YSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjg1KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDQ7XG4gICAgICBjdHguZmlsbFRleHQoc3JjLm5hbWUsIHN4LCBzeSArIHIgKiAxLjA1ICsgMTApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFY29zeXN0ZW1ab25lcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEFlcm9zb2xTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4odywgaCk7XG4gICAgZm9yIChjb25zdCBlY28gb2Ygc2ltLmVjb3N5c3RlbXMpIHtcbiAgICAgIGlmIChlY28uYWN0aXZlRnJvbUN5Y2xlID4gc2ltLmN5Y2xlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gZWNvLnggKiB3O1xuICAgICAgY29uc3Qgc3kgPSBlY28ueSAqIGg7XG4gICAgICBjb25zdCByID0gZWNvLnJhZGl1cyAqIHNjYWxlICogMS4xO1xuXG4gICAgICBjb25zdCBiYXNlQ29sb3IgPVxuICAgICAgICBlY28ua2luZCA9PT0gJ2ZvcmVzdCdcbiAgICAgICAgICA/IHsgZmlsbDogJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjE2KScsIHN0cm9rZTogJyMzNGQzOTknLCB0ZXh0OiAnI2E3ZjNkMCcgfVxuICAgICAgICAgIDogZWNvLmtpbmQgPT09ICdvY2VhbidcbiAgICAgICAgICAgID8geyBmaWxsOiAncmdiYSgyMCwgMTg0LCAxNjYsIDAuMTYpJywgc3Ryb2tlOiAnIzJkZDRiZicsIHRleHQ6ICcjOTlmNmU0JyB9XG4gICAgICAgICAgICA6IHsgZmlsbDogJ3JnYmEoOTYsIDE2NSwgMjUwLCAwLjE1KScsIHN0cm9rZTogJyM5M2M1ZmQnLCB0ZXh0OiAnI2RiZWFmZScgfTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIFNvZnQgcmFkaWFsIGF1cmFcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCByICogMC4xNSwgc3gsIHN5LCByICogMS4yNSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBiYXNlQ29sb3IuZmlsbCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgciAqIDEuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIE91dGVyIGRhc2hlZCBzY2llbnRpZmljIHpvbmUgYm91bmRhcnlcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhc2VDb2xvci5zdHJva2U7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1ICsgZWNvLnB1bHNlICogMC40O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNCArIGVjby5wdWxzZSAqIDEuMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIEZlcnRpbGl0eSAvIEJsb29tIHByb2dyZXNzIGFyY1xuICAgICAgY29uc3QgcHJvZ3Jlc3NBbmdsZSA9IChlY28ubGV2ZWwgLyAxMDApICogTWF0aC5QSSAqIDI7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjkyO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZWNvLmxldmVsIDwgMzAgPyAnI2ZiYmYyNCcgOiBiYXNlQ29sb3Iuc3Ryb2tlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgciArIDQsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgcHJvZ3Jlc3NBbmdsZSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIExhYmVsICsgcGVyY2VudGFnZSByZWFkb3V0XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmFzZUNvbG9yLnRleHQ7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjg1KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDU7XG4gICAgICBjdHguZmlsbFRleHQoYCR7ZWNvLnNob3J0TGFiZWx9ICR7TWF0aC5yb3VuZChlY28ubGV2ZWwpfSVgLCBzeCwgc3kgKyByICsgMTYpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbGdhbEJsb29tcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEFlcm9zb2xTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4odywgaCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGZvciAoY29uc3QgYiBvZiBzaW0uYWxnYWxCbG9vbXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oKGIubGlmZSAvIGIubWF4TGlmZSkgKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IHN4ID0gYi54ICogdztcbiAgICAgIGNvbnN0IHN5ID0gYi55ICogaDtcbiAgICAgIGNvbnN0IHIgPSBiLnJhZGl1cyAqIHNjYWxlICogMS40O1xuICAgICAgaWYgKHIgPD0gMSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCByICogMC4wOCwgc3gsIHN5LCByKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDExMCwgMjU1LCAyMjQsICR7YWxwaGEgKiAwLjY1fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgYHJnYmEoMjAsIDE4NCwgMTY2LCAke2FscGhhICogMC40Mn0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCA5NSwgNzAsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBCaW9sdW1pbmVzY2VudCBwbGFua3RvbiBzcGFya2xlc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gYi5zZWVkICsgaSAqIDEuMDUgKyBiLmxpZmUgKiAwLjk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSByICogKDAuMyArICgoaSAqIDAuMTcpICUgMC42KSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxNjcsIDI0MywgMjA4LCAke2FscGhhICogMC45fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc3ggKyBNYXRoLmNvcyhhbmcpICogZGlzdCwgc3kgKyBNYXRoLnNpbihhbmcpICogZGlzdCwgMS44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWluY2xvdWRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogQWVyb3NvbFNpbXVsYXRpb24sXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbih3LCBoKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgYyBvZiBzaW0ucmFpbmNsb3Vkcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihNYXRoLm1pbigxLCBjLmxpZmUgLyBjLm1heExpZmUpICogTWF0aC5QSSkgKiAwLjg4O1xuICAgICAgY29uc3Qgc3ggPSBjLnggKiB3O1xuICAgICAgY29uc3Qgc3kgPSBjLnkgKiBoO1xuICAgICAgY29uc3QgciA9IGMucmFkaXVzICogc2NhbGU7XG5cbiAgICAgIC8vIFNvZnQgbHVtaW5vdXMgY2xvdWQgcHVmZnNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxODYsIDIzMCwgMjUzLCAke2FscGhhICogMC4zNH0pYDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNSknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3ggLSByICogMC4zNSwgc3ksIHIgKiAwLjUyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKHN4ICsgciAqIDAuMzIsIHN5ICsgciAqIDAuMDYsIHIgKiAwLjQ4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKHN4LCBzeSAtIHIgKiAwLjE4LCByICogMC42MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gU2lsdmVyLWN5YW4gcmFpbiBzdHJlYWtzIHVuZGVybmVhdGhcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDEyNSwgMjExLCAyNTIsICR7YWxwaGEgKiAwLjc1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGZvciAobGV0IGkgPSAtMjsgaSA8PSAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSBzeCArIGkgKiByICogMC4yNTtcbiAgICAgICAgY29uc3QgZHJvcE9mZnNldCA9ICgoc2ltLmVsYXBzZWQgKiAzMiArIGkgKiA3KSAlIDEyKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCBzeSArIHIgKiAwLjMgKyBkcm9wT2Zmc2V0KTtcbiAgICAgICAgY3R4LmxpbmVUbyhyeCAtIDIuNSwgc3kgKyByICogMC41OCArIGRyb3BPZmZzZXQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWb2xjYW5vZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBZXJvc29sU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHYgb2Ygc2ltLnZvbGNhbm9lcykge1xuICAgICAgaWYgKHYuYWN0aXZlRnJvbUN5Y2xlID4gc2ltLmN5Y2xlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN4ID0gdi54ICogdztcbiAgICAgIGNvbnN0IHN5ID0gdi55ICogaDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGlmICh2LnN0YXRlID09PSAnd2FybmluZycgfHwgdi5zdGF0ZSA9PT0gJ2VydXB0aW5nJykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IChzaW0uZWxhcHNlZCAqIDIuNCkgJSAxO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgIHYuc3RhdGUgPT09ICdlcnVwdGluZydcbiAgICAgICAgICAgID8gYHJnYmEoMjU1LCA3NywgNzksICR7KDEgLSBwdWxzZSkgKiAwLjg1fSlgXG4gICAgICAgICAgICA6IGByZ2JhKDI1MSwgMTQ2LCA2MCwgJHsoMSAtIHB1bHNlKSAqIDAuOH0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIDEyICsgcHVsc2UgKiAzMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyaXNwIHZvbGNhbmljIHRyaWFuZ2xlIG1hcmtlclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeCwgc3kgLSA5KTtcbiAgICAgIGN0eC5saW5lVG8oc3ggKyA5LCBzeSArIDcpO1xuICAgICAgY3R4LmxpbmVUbyhzeCAtIDksIHN5ICsgNyk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdi5zdGF0ZSA9PT0gJ2VydXB0aW5nJyA/ICcjZmY0ZDRmJyA6IHYuc3RhdGUgPT09ICd3YXJuaW5nJyA/ICcjZmI5MjNjJyA6ICcjNjQ3NDhiJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB2LnN0YXRlID09PSAnZG9ybWFudCcgPyAncmdiYSgyNDgsIDExMywgMTEzLCAwLjU1KScgOiAnI2ZlY2FjYSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBpZiAodi5zdGF0ZSAhPT0gJ2Rvcm1hbnQnKSB7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZjYTVhNSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHYuc3RhdGUgPT09ICdlcnVwdGluZycgPyAnQVNIIFBMVU1FJyA6ICdTRUlTTUlDJywgc3gsIHN5ICsgMTgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBZXJvc29sU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGxpZmVGYWRlID0gTWF0aC5taW4oMSwgcC5saWZlICogMi40KSAqIE1hdGgubWluKDEsIChwLm1heExpZmUgLSBwLmxpZmUpICogMS40KTtcbiAgICAgIGNvbnN0IHN4ID0gcC54ICogdztcbiAgICAgIGNvbnN0IHN5ID0gcC55ICogaDtcbiAgICAgIGNvbnN0IGNvbCA9IHBhcnRpY2xlQ29sb3JzKHAua2luZCk7XG5cbiAgICAgIC8vIEx1bWlub3VzIG1vdGlvbiB0cmFpbFxuICAgICAgaWYgKHAudHJhaWwubGVuZ3RoID4gMSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocC50cmFpbFswXS54ICogdywgcC50cmFpbFswXS55ICogaCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcC50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGN0eC5saW5lVG8ocC50cmFpbFtpXS54ICogdywgcC50cmFpbFtpXS55ICogaCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmxpbmVUbyhzeCwgc3kpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2wudHJhaWw7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGxpZmVGYWRlICogKHAua2luZCA9PT0gJ2FzaCcgPyAwLjY1IDogMC40Mik7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBwLmtpbmQgPT09ICdhc2gnID8gMy40IDogMS43O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFBhcnRpY2xlIGNvcmVcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGxpZmVGYWRlICogMC45NTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2wuY29yZTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdhc2gnKSB7XG4gICAgICAgIC8vIEphZ2dlZCBhc2ggc2hhcmRcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHN4LCBzeSAtIHAuc2l6ZSAqIDEuMyk7XG4gICAgICAgIGN0eC5saW5lVG8oc3ggKyBwLnNpemUgKiAxLjIsIHN5ICsgcC5zaXplICogMC4zKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzeCAtIHAuc2l6ZSAqIDAuNCwgc3kgKyBwLnNpemUgKiAxLjIpO1xuICAgICAgICBjdHgubGluZVRvKHN4IC0gcC5zaXplICogMS4yLCBzeSAtIHAuc2l6ZSAqIDAuMik7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIHAuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWV0ZW9ycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEFlcm9zb2xTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmIChzaW0ubWV0ZW9ycy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChjb25zdCBtIG9mIHNpbS5tZXRlb3JzKSB7XG4gICAgICBpZiAobS50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gbS50cmFpbFswXTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChmaXJzdC54ICogdywgZmlyc3QueSAqIGgsIG0ueCAqIHcsIG0ueSAqIGgpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMzIsIDEyMSwgMjQ5LCAwKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDI0MCwgMTcxLCAyNTIsIDAuNyknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45OCknKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhmaXJzdC54ICogdywgZmlyc3QueSAqIGgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IG0udHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjdHgubGluZVRvKG0udHJhaWxbaV0ueCAqIHcsIG0udHJhaWxbaV0ueSAqIGgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIDQuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1VyYmFuQ2VudGVycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEFlcm9zb2xTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiBzaW0uY2l0aWVzKSB7XG4gICAgICBpZiAoY2l0eS5hY3RpdmVGcm9tQ3ljbGUgPiBzaW0uY3ljbGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSBjaXR5LnggKiB3O1xuICAgICAgY29uc3Qgc3kgPSBjaXR5LnkgKiBoO1xuICAgICAgY29uc3QgaXNEYW5nZXIgPSBjaXR5LnBtMjUgPiA1NTtcbiAgICAgIGNvbnN0IGlzV2FybiA9IGNpdHkucG0yNSA+IDMwO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuXG4gICAgICAvLyBXYXJuaW5nIHB1bHNlIGlmIFBNMi41IGlzIGhpZ2hcbiAgICAgIGlmIChpc0Rhbmdlcikge1xuICAgICAgICBjb25zdCBwdWxzZSA9IChzaW0uZWxhcHNlZCAqIDIuMikgJSAxO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTEsIDExMywgMTMzLCAkeygxIC0gcHVsc2UpICogMC44NX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIDE1ICsgcHVsc2UgKiAxOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcnViIHNoaWVsZCBmbGFzaFxuICAgICAgaWYgKGNpdHkuc2NydWJGbGFzaCA+IDApIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDkxLCAyMzEsIDI1NSwgJHtjaXR5LnNjcnViRmxhc2ggKiAwLjM1fSlgO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoc3gsIHN5LCAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEYXJrIGJhY2tpbmcgZGlzYyBmb3IgY29udHJhc3RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxNCwgMzAsIDAuODgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3gsIHN5LCAxNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gUE0yLjUgY2lyY3VsYXIgZ2F1Z2UgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgaWYgKGNpdHkucG0yNSA+IDEpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNEYW5nZXIgPyAnI2ZiNzE4NScgOiBpc1dhcm4gPyAnI2ZiYmYyNCcgOiAnIzM4YmRmOCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIDE1LCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIChjaXR5LnBtMjUgLyAxMDApICogTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFyY2hpdGVjdHVyYWwgZGlhbW9uZCBjZW50ZXJcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0RhbmdlciA/ICcjZmRhNGFmJyA6ICcjZTBmMmZlJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3gsIHN5IC0gNS41KTtcbiAgICAgIGN0eC5saW5lVG8oc3ggKyA1LjUsIHN5KTtcbiAgICAgIGN0eC5saW5lVG8oc3gsIHN5ICsgNS41KTtcbiAgICAgIGN0eC5saW5lVG8oc3ggLSA1LjUsIHN5KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEZpbHRlciBsZXZlbCBwaXBzIGJlbG93IHJpbmdcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gc3ggKyAoaSAtIDEpICogNjtcbiAgICAgICAgY29uc3QgcHkgPSBzeSArIDIxO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaSA8IGNpdHkuZmlsdGVyTGV2ZWwgPyAnIzM4YmRmOCcgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjI1KSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaXR5IGxhYmVsXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0RhbmdlciA/ICcjZmRhNGFmJyA6ICcjZTJlOGYwJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsMCwwLDAuOSknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA0O1xuICAgICAgY3R4LmZpbGxUZXh0KGNpdHkubmFtZSwgc3gsIHN5IC0gMjApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXaW5kTm9kZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBBZXJvc29sU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGRyYWdQcmV2aWV3OiBEcmFnUHJldmlldyB8IG51bGwsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4odywgaCk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHNpbS5ub2Rlcykge1xuICAgICAgdGhpcy5kcmF3U2luZ2xlV2luZE5vZGUoY3R4LCBub2RlLCBub2RlLmlkID09PSBzaW0uc2VsZWN0ZWROb2RlSWQsIHcsIGgsIHNjYWxlLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKGRyYWdQcmV2aWV3ICYmIGRyYWdQcmV2aWV3LmFjdGl2ZSAmJiBkcmFnUHJldmlldy5tb2RlID09PSAnY3JlYXRlJykge1xuICAgICAgY29uc3QgZ2hvc3Q6IFdpbmROb2RlID0ge1xuICAgICAgICBpZDogLTEsXG4gICAgICAgIHg6IGRyYWdQcmV2aWV3LngsXG4gICAgICAgIHk6IGRyYWdQcmV2aWV3LnksXG4gICAgICAgIGFuZ2xlOiBkcmFnUHJldmlldy5hbmdsZSxcbiAgICAgICAgc3RyZW5ndGg6IDEuMDUsXG4gICAgICAgIHJhZGl1czogMC4xMTUsXG4gICAgICAgIHB1bHNlOiAwLjUsXG4gICAgICB9O1xuICAgICAgdGhpcy5kcmF3U2luZ2xlV2luZE5vZGUoY3R4LCBnaG9zdCwgdHJ1ZSwgdywgaCwgc2NhbGUsIHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpbmdsZVdpbmROb2RlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG5vZGU6IFdpbmROb2RlLFxuICAgIHNlbGVjdGVkOiBib29sZWFuLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgICBpc0dob3N0OiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzeCA9IG5vZGUueCAqIHc7XG4gICAgY29uc3Qgc3kgPSBub2RlLnkgKiBoO1xuICAgIGNvbnN0IGluZmx1ZW5jZVIgPSBub2RlLnJhZGl1cyAqIHNjYWxlICogMC45MjtcbiAgICBjb25zdCBoYW5kbGVEaXN0ID0gMzA7XG4gICAgY29uc3QgaHggPSBzeCArIE1hdGguY29zKG5vZGUuYW5nbGUpICogaGFuZGxlRGlzdDtcbiAgICBjb25zdCBoeSA9IHN5ICsgTWF0aC5zaW4obm9kZS5hbmdsZSkgKiBoYW5kbGVEaXN0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc0dob3N0ID8gMC43MiA6IDE7XG5cbiAgICAvLyBJbmZsdWVuY2UgZmllbGQgZ2xvd1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCA0LCBzeCwgc3ksIGluZmx1ZW5jZVIpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHNlbGVjdGVkID8gJ3JnYmEoMjU1LCAyMTQsIDEwMiwgMC4yMiknIDogJ3JnYmEoMjU1LCAyMTQsIDEwMiwgMC4xMiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDIxNCwgMTAyLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgaW5mbHVlbmNlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBJbmZsdWVuY2UgYm91bmRhcnkgcmluZ1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHNlbGVjdGVkID8gJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMC42NSknIDogJ3JnYmEoMjU1LCAyMTQsIDEwMiwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSBzZWxlY3RlZCA/IDEuNSA6IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3gsIHN5LCBpbmZsdWVuY2VSICogMC43MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQ29yZSBub2RlIHJpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE4LCAzOCwgMC45KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc2VsZWN0ZWQgPyAnI2ZlZjA4YScgOiAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEaXJlY3Rpb25hbCBqZXQtc3RyZWFtIHZlY3RvciBhcnJvd1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmRlMDQ3JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgY3R4LmxpbmVUbyhoeCwgaHkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFycm93aGVhZCAvIGRyYWdnYWJsZSBhaW0gaGFuZGxlXG4gICAgY3R4LnRyYW5zbGF0ZShoeCwgaHkpO1xuICAgIGN0eC5yb3RhdGUobm9kZS5hbmdsZSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmMDhhJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg5LCAwKTtcbiAgICBjdHgubGluZVRvKC01LCAtNik7XG4gICAgY3R4LmxpbmVUbygtMiwgMCk7XG4gICAgY3R4LmxpbmVUbygtNSwgNik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHVsc2VSaW5nc0FuZENhbGxvdXRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogQWVyb3NvbFNpbXVsYXRpb24sXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbih3LCBoKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgciBvZiBzaW0ucHVsc2VSaW5ncykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gci5saWZlIC8gci5tYXhMaWZlKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHIuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYSAqIDAuODtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHIueCAqIHcsIHIueSAqIGgsIHIucmFkaXVzICogc2NhbGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IGMgb2Ygc2ltLmNhbGxvdXRzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsICgxIC0gYy5saWZlIC8gYy5tYXhMaWZlKSAqIDEuNik7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuOTIpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGMudGV4dCwgYy54ICogdywgYy55ICogaCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcGFydGljbGVDb2xvcnMoa2luZDogUGFydGljbGVLaW5kKTogeyBjb3JlOiBzdHJpbmc7IHRyYWlsOiBzdHJpbmcgfSB7XG4gIHN3aXRjaCAoa2luZCkge1xuICAgIGNhc2UgJ3Bob3NwaG9ydXMnOlxuICAgICAgcmV0dXJuIHsgY29yZTogJyNmZmUwN2QnLCB0cmFpbDogJyNmNTllMGInIH07XG4gICAgY2FzZSAnaXJvbic6XG4gICAgICByZXR1cm4geyBjb3JlOiAnI2ZmYjQ2OScsIHRyYWlsOiAnI2VhNTgwYycgfTtcbiAgICBjYXNlICdtaW5lcmFsJzpcbiAgICAgIHJldHVybiB7IGNvcmU6ICcjZTBmMmZlJywgdHJhaWw6ICcjN2RkM2ZjJyB9O1xuICAgIGNhc2UgJ3N0YXJkdXN0JzpcbiAgICAgIHJldHVybiB7IGNvcmU6ICcjZjVkMGZlJywgdHJhaWw6ICcjZDk0NmVmJyB9O1xuICAgIGNhc2UgJ2FzaCc6XG4gICAgICByZXR1cm4geyBjb3JlOiAnI2ZiNzE4NScsIHRyYWlsOiAnIzQ3NTU2OScgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF0bW9zcGhlcmljQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgQWxnYWxCbG9vbUVmZmVjdCxcbiAgRHVzdFNvdXJjZSxcbiAgRWNvc3lzdGVtWm9uZSxcbiAgRmxvYXRpbmdDYWxsb3V0LFxuICBHYW1lU2NyZWVuLFxuICBIdWRTbmFwc2hvdCxcbiAgUGFydGljbGUsXG4gIFBhcnRpY2xlS2luZCxcbiAgUHVsc2VSaW5nLFxuICBSYWluY2xvdWRFZmZlY3QsXG4gIFNpbVN0YXRzLFxuICBTdGFyZHVzdE1ldGVvcixcbiAgVXJiYW5DZW50ZXIsXG4gIFZlYzIsXG4gIFZvbGNhbm9TaXRlLFxuICBXaW5kTm9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBDWUNMRVMsXG4gIGNyZWF0ZUluaXRpYWxDaXRpZXMsXG4gIGNyZWF0ZUluaXRpYWxEdXN0U291cmNlcyxcbiAgY3JlYXRlSW5pdGlhbEVjb3N5c3RlbXMsXG4gIGNyZWF0ZUluaXRpYWxWb2xjYW5vZXMsXG4gIHNhbXBsZUJhc2VXaW5kLFxufSBmcm9tICcuL3dvcmxkRGF0YSc7XG5cbmNvbnN0IE1BWF9QQVJUSUNMRVMgPSA2ODA7XG5jb25zdCBNQVhfTk9ERVMgPSA4O1xuY29uc3QgTk9ERV9DT1NUID0gMTU7XG5jb25zdCBOT0RFX1JFRlVORCA9IDEwO1xuY29uc3QgRklMVEVSX0NPU1QgPSAyMDtcbmNvbnN0IERJU1BFUlNFX0NPU1QgPSAxMjtcblxuZXhwb3J0IGNsYXNzIEFlcm9zb2xTaW11bGF0aW9uIHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgc2NvcmUgPSAwO1xuICBoaWdoU2NvcmUgPSAwO1xuICBlcXVpbGlicml1bSA9IDA7XG4gIGJpb3NwaGVyZSA9IDcyO1xuICBhaXJRdWFsaXR5ID0gOTQ7XG4gIGVuZXJneSA9IDU1O1xuICByZWFkb25seSBtYXhFbmVyZ3kgPSAxMDA7XG5cbiAgY3ljbGUgPSAxO1xuICBjeWNsZVRpbWVyID0gMDtcbiAgZWxhcHNlZCA9IDA7XG5cbiAgc2F0ZWxsaXRlVmlldyA9IGZhbHNlO1xuICBwYXVzZWQgPSBmYWxzZTtcbiAgc3BlZWQ6IDEgfCAyID0gMTtcbiAgZW5kUmVhc29uID0gJyc7XG5cbiAgc291cmNlczogRHVzdFNvdXJjZVtdID0gW107XG4gIGVjb3N5c3RlbXM6IEVjb3N5c3RlbVpvbmVbXSA9IFtdO1xuICBjaXRpZXM6IFVyYmFuQ2VudGVyW10gPSBbXTtcbiAgdm9sY2Fub2VzOiBWb2xjYW5vU2l0ZVtdID0gW107XG4gIG5vZGVzOiBXaW5kTm9kZVtdID0gW107XG4gIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBhbGdhbEJsb29tczogQWxnYWxCbG9vbUVmZmVjdFtdID0gW107XG4gIHJhaW5jbG91ZHM6IFJhaW5jbG91ZEVmZmVjdFtdID0gW107XG4gIG1ldGVvcnM6IFN0YXJkdXN0TWV0ZW9yW10gPSBbXTtcbiAgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdID0gW107XG4gIHB1bHNlUmluZ3M6IFB1bHNlUmluZ1tdID0gW107XG5cbiAgc2VsZWN0ZWROb2RlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG5leHROb2RlSWQgPSAxO1xuICBwcml2YXRlIHN0YXJkdXN0VGltZXIgPSA5O1xuICBwcml2YXRlIHZvbGNhbm9HbG9iYWxUaW1lciA9IDEwO1xuICBwcml2YXRlIHBsYWNlZEFueU5vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b2dnbGVkU2F0ZWxsaXRlID0gZmFsc2U7XG4gIHByaXZhdGUgdXBncmFkZWRDaXR5ID0gZmFsc2U7XG5cbiAgc3RhdHM6IFNpbVN0YXRzID0ge1xuICAgIGFtYXpvbkRlbGl2ZXJpZXM6IDAsXG4gICAgYWxnYWxCbG9vbXM6IDAsXG4gICAgY2xvdWRzU2VlZGVkOiAwLFxuICAgIGFzaERpc3BlcnNlZDogMCxcbiAgICBzdGFyZHVzdENhcHR1cmVkOiAwLFxuICAgIGZpbHRlcnNVcGdyYWRlZDogMCxcbiAgfTtcblxuICBwcml2YXRlIGF1ZGlvOiBBdG1vc3BoZXJpY0F1ZGlvO1xuXG4gIGNvbnN0cnVjdG9yKGF1ZGlvOiBBdG1vc3BoZXJpY0F1ZGlvKSB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX1BBUlRJQ0xFUzsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgICAga2luZDogJ3Bob3NwaG9ydXMnLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEsXG4gICAgICAgIHNpemU6IDIsXG4gICAgICAgIHRyYWlsOiBbXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJlc2V0V29ybGQoJ3RpdGxlJyk7XG4gIH1cblxuICByZXNldFdvcmxkKHRhcmdldFNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdGFyZ2V0U2NyZWVuO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZXF1aWxpYnJpdW0gPSAwO1xuICAgIHRoaXMuYmlvc3BoZXJlID0gNzI7XG4gICAgdGhpcy5haXJRdWFsaXR5ID0gOTQ7XG4gICAgdGhpcy5lbmVyZ3kgPSA1NTtcbiAgICB0aGlzLmN5Y2xlID0gMTtcbiAgICB0aGlzLmN5Y2xlVGltZXIgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLmVuZFJlYXNvbiA9ICcnO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMubmV4dE5vZGVJZCA9IDE7XG4gICAgdGhpcy5zdGFyZHVzdFRpbWVyID0gOTtcbiAgICB0aGlzLnZvbGNhbm9HbG9iYWxUaW1lciA9IDk7XG4gICAgdGhpcy5wbGFjZWRBbnlOb2RlID0gZmFsc2U7XG4gICAgdGhpcy50b2dnbGVkU2F0ZWxsaXRlID0gZmFsc2U7XG4gICAgdGhpcy51cGdyYWRlZENpdHkgPSBmYWxzZTtcblxuICAgIHRoaXMuc291cmNlcyA9IGNyZWF0ZUluaXRpYWxEdXN0U291cmNlcygpO1xuICAgIHRoaXMuZWNvc3lzdGVtcyA9IGNyZWF0ZUluaXRpYWxFY29zeXN0ZW1zKCk7XG4gICAgdGhpcy5jaXRpZXMgPSBjcmVhdGVJbml0aWFsQ2l0aWVzKCk7XG4gICAgdGhpcy52b2xjYW5vZXMgPSBjcmVhdGVJbml0aWFsVm9sY2Fub2VzKCk7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuICAgIHRoaXMuYWxnYWxCbG9vbXMgPSBbXTtcbiAgICB0aGlzLnJhaW5jbG91ZHMgPSBbXTtcbiAgICB0aGlzLm1ldGVvcnMgPSBbXTtcbiAgICB0aGlzLmNhbGxvdXRzID0gW107XG4gICAgdGhpcy5wdWxzZVJpbmdzID0gW107XG4gICAgdGhpcy5zdGF0cyA9IHtcbiAgICAgIGFtYXpvbkRlbGl2ZXJpZXM6IDAsXG4gICAgICBhbGdhbEJsb29tczogMCxcbiAgICAgIGNsb3Vkc1NlZWRlZDogMCxcbiAgICAgIGFzaERpc3BlcnNlZDogMCxcbiAgICAgIHN0YXJkdXN0Q2FwdHVyZWQ6IDAsXG4gICAgICBmaWx0ZXJzVXBncmFkZWQ6IDAsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIHAudHJhaWwubGVuZ3RoID0gMDtcbiAgICB9XG5cbiAgICAvLyBTZWVkIG9uZSBoZWxwZnVsIHN0YXJ0ZXIgV2luZCBEZWZsZWN0b3IgTm9kZSBtaWQtQXRsYW50aWMgc28gcGxheWVycyBpbW1lZGlhdGVseVxuICAgIC8vIHNlZSBob3cgZ29sZGVuIGNvcnJpZG9ycyBiZW5kIHRvd2FyZCB0aGUgQW1hem9uICYgV2FybSBHeXJlLlxuICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0Tm9kZUlkKyssXG4gICAgICB4OiAwLjQ1LFxuICAgICAgeTogMC40OCxcbiAgICAgIGFuZ2xlOiBNYXRoLlBJICogMC44OSxcbiAgICAgIHN0cmVuZ3RoOiAxLjA1LFxuICAgICAgcmFkaXVzOiAwLjExNSxcbiAgICAgIHB1bHNlOiAwLFxuICAgIH0pO1xuXG4gICAgLy8gV2FybS1zdGFydCB0aGUgc2ltdWxhdGlvbiBmb3IgNS41cyBzbyBmcmFtZSAxIGFscmVhZHkgc2hvd3MgbHVtaW5vdXMgZ29sZGVuXG4gICAgLy8gU2FoYXJhbiBkdXN0IHN0cmVhbXMgY3VydmluZyBhY3Jvc3MgdGhlIEF0bGFudGljIVxuICAgIGNvbnN0IHNhdmVkU2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RlcEludGVybmFsKDAuMDUsIHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9IHNhdmVkU2NyZWVuO1xuICAgIC8vIFJlc2V0IHNjb3JlL2VxdWlsaWJyaXVtIGNsZWFubHkgYWZ0ZXIgd2FybS1zdGFydFxuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZXF1aWxpYnJpdW0gPSAwO1xuICAgIHRoaXMuYmlvc3BoZXJlID0gNzI7XG4gICAgdGhpcy5haXJRdWFsaXR5ID0gOTQ7XG4gICAgdGhpcy5lbmVyZ3kgPSA1NTtcbiAgICB0aGlzLmNhbGxvdXRzLmxlbmd0aCA9IDA7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFdvcmxkKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q3ljbGVDb21wbGV0ZSgpO1xuICB9XG5cbiAgdG9nZ2xlU2F0ZWxsaXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F0ZWxsaXRlVmlldyA9ICF0aGlzLnNhdGVsbGl0ZVZpZXc7XG4gICAgdGhpcy50b2dnbGVkU2F0ZWxsaXRlID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTYXRlbGxpdGVUb2dnbGUodGhpcy5zYXRlbGxpdGVWaWV3KTtcbiAgfVxuXG4gIHRvZ2dsZVBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5wYXVzZWQgPSAhdGhpcy5wYXVzZWQ7XG4gIH1cblxuICB0b2dnbGVTcGVlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkID0gdGhpcy5zcGVlZCA9PT0gMSA/IDIgOiAxO1xuICB9XG5cbiAgc2FtcGxlV2luZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IFZlYzIge1xuICAgIGNvbnN0IGJhc2UgPSBzYW1wbGVCYXNlV2luZCh4LCB5KTtcbiAgICBsZXQgdnggPSBiYXNlLng7XG4gICAgbGV0IHZ5ID0gYmFzZS55O1xuXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0geCAtIG5vZGUueDtcbiAgICAgIGNvbnN0IGR5ID0geSAtIG5vZGUueTtcbiAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgY29uc3QgclNxID0gbm9kZS5yYWRpdXMgKiBub2RlLnJhZGl1cztcbiAgICAgIGlmIChkaXN0U3EgPCByU3EgKiAyLjIpIHtcbiAgICAgICAgY29uc3QgdyA9IE1hdGguZXhwKC1kaXN0U3EgLyAoclNxICogMC42MikpO1xuICAgICAgICBjb25zdCB0YXJnZXRTcGVlZCA9IDAuMTI1ICogbm9kZS5zdHJlbmd0aDtcbiAgICAgICAgY29uc3QgbnZ4ID0gTWF0aC5jb3Mobm9kZS5hbmdsZSkgKiB0YXJnZXRTcGVlZDtcbiAgICAgICAgY29uc3QgbnZ5ID0gTWF0aC5zaW4obm9kZS5hbmdsZSkgKiB0YXJnZXRTcGVlZDtcbiAgICAgICAgLy8gQmxlbmQgc21vb3RobHkgdG93YXJkIG5vZGUgdmVjdG9yIGFuZCBzbGlnaHRseSBwdWxsIHBhcnRpY2xlcyBpbnRvIHRoZSBqZXQgY29yZVxuICAgICAgICB2eCA9IHZ4ICogKDEgLSB3ICogMC44NCkgKyBudnggKiAodyAqIDAuODQpO1xuICAgICAgICB2eSA9IHZ5ICogKDEgLSB3ICogMC44NCkgKyBudnkgKiAodyAqIDAuODQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4geyB4OiB2eCwgeTogdnkgfTtcbiAgfVxuXG4gIHBsYWNlTm9kZSh4OiBudW1iZXIsIHk6IG51bWJlciwgYW5nbGU6IG51bWJlcik6IFdpbmROb2RlIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICAgIGlmICh0aGlzLm5vZGVzLmxlbmd0aCA+PSBNQVhfTk9ERVMpIHtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dCh4LCB5IC0gMC4wMywgJ01BWCA4IE5PREVTJywgJyNmOGI0NWMnKTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy5lbmVyZ3kgPCBOT0RFX0NPU1QpIHtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dCh4LCB5IC0gMC4wMywgJ05FRUQgMTUgRU5FUkdZJywgJyNmODcxNzEnKTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICB0aGlzLmVuZXJneSAtPSBOT0RFX0NPU1Q7XG4gICAgY29uc3Qgbm9kZTogV2luZE5vZGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Tm9kZUlkKyssXG4gICAgICB4OiBjbGFtcCh4LCAwLjA1LCAwLjk1KSxcbiAgICAgIHk6IGNsYW1wKHksIDAuMTAsIDAuOTApLFxuICAgICAgYW5nbGUsXG4gICAgICBzdHJlbmd0aDogMS4wNSxcbiAgICAgIHJhZGl1czogMC4xMTUsXG4gICAgICBwdWxzZTogMSxcbiAgICB9O1xuICAgIHRoaXMubm9kZXMucHVzaChub2RlKTtcbiAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbm9kZS5pZDtcbiAgICB0aGlzLnBsYWNlZEFueU5vZGUgPSB0cnVlO1xuICAgIHRoaXMuYWRkUHVsc2VSaW5nKG5vZGUueCwgbm9kZS55LCAwLjA4LCAnI2ZmZDM2YicpO1xuICAgIHRoaXMuYXVkaW8ucGxheU5vZGVQbGFjZSgpO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcmVtb3ZlTm9kZShpZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5ub2Rlcy5maW5kSW5kZXgoKG4pID0+IG4uaWQgPT09IGlkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLm5vZGVzW2lkeF07XG4gICAgdGhpcy5ub2Rlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZE5vZGVJZCA9PT0gaWQpIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIE5PREVfUkVGVU5EKTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChyZW1vdmVkLngsIHJlbW92ZWQueSAtIDAuMDIsIGArJHtOT0RFX1JFRlVORH0gRU5FUkdZYCwgJyNmZmQzNmInKTtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5Tm9kZVJlbW92ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgY2xlYXJBbGxOb2RlcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm5vZGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlZnVuZCA9IHRoaXMubm9kZXMubGVuZ3RoICogTk9ERV9SRUZVTkQ7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgcmVmdW5kKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlOb2RlUmVtb3ZlKCk7XG4gIH1cblxuICB1cGdyYWRlT3JTY3J1YkNpdHkoY2l0eUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNpdHkgPSB0aGlzLmNpdGllcy5maW5kKChjKSA9PiBjLmlkID09PSBjaXR5SWQgJiYgYy5hY3RpdmVGcm9tQ3ljbGUgPD0gdGhpcy5jeWNsZSk7XG4gICAgaWYgKCFjaXR5KSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBJZiBjaXR5IGlzIGJlbG93IEx2IDMgYW5kIHdlIGhhdmUgZW5vdWdoIGVuZXJneSwgdXBncmFkZSBmaWx0ZXIgKyBzY3J1YiBpbW1lZGlhdGVseVxuICAgIGlmIChjaXR5LmZpbHRlckxldmVsIDwgMyAmJiB0aGlzLmVuZXJneSA+PSBGSUxURVJfQ09TVCkge1xuICAgICAgdGhpcy5lbmVyZ3kgLT0gRklMVEVSX0NPU1Q7XG4gICAgICBjaXR5LmZpbHRlckxldmVsICs9IDE7XG4gICAgICBjaXR5LnBtMjUgPSBNYXRoLm1heCgwLCBjaXR5LnBtMjUgLSAzOCk7XG4gICAgICBjaXR5LnNjcnViRmxhc2ggPSAxO1xuICAgICAgdGhpcy51cGdyYWRlZENpdHkgPSB0cnVlO1xuICAgICAgdGhpcy5zdGF0cy5maWx0ZXJzVXBncmFkZWQgKz0gMTtcbiAgICAgIHRoaXMuYWlyUXVhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5haXJRdWFsaXR5ICsgNSk7XG4gICAgICB0aGlzLnNjb3JlICs9IDc1O1xuICAgICAgdGhpcy5hZGRQdWxzZVJpbmcoY2l0eS54LCBjaXR5LnksIDAuMDcsICcjNWJlN2ZmJyk7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoY2l0eS54LCBjaXR5LnkgLSAwLjAzNSwgYCR7Y2l0eS5uYW1lfSBGSUxURVIgTFYuJHtjaXR5LmZpbHRlckxldmVsfWAsICcjNWJlN2ZmJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaXR5RmlsdGVyKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2UgaWYgY2l0eSBoYXMgZWxldmF0ZWQgUE0yLjUsIGFsbG93IGEgcXVpY2sgZW1lcmdlbmN5IHNjcnViIHB1bHNlIGZvciAxMCBlbmVyZ3lcbiAgICBpZiAoY2l0eS5wbTI1ID4gMTIgJiYgdGhpcy5lbmVyZ3kgPj0gMTApIHtcbiAgICAgIHRoaXMuZW5lcmd5IC09IDEwO1xuICAgICAgY2l0eS5wbTI1ID0gTWF0aC5tYXgoMCwgY2l0eS5wbTI1IC0gNDUpO1xuICAgICAgY2l0eS5zY3J1YkZsYXNoID0gMTtcbiAgICAgIHRoaXMuYWlyUXVhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5haXJRdWFsaXR5ICsgNCk7XG4gICAgICB0aGlzLmFkZFB1bHNlUmluZyhjaXR5LngsIGNpdHkueSwgMC4wNjUsICcjNWJlN2ZmJyk7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoY2l0eS54LCBjaXR5LnkgLSAwLjAzNSwgYCR7Y2l0eS5uYW1lfSBTQ1JVQkJFRGAsICcjN2NmNWZmJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDaXR5RmlsdGVyKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoY2l0eS5maWx0ZXJMZXZlbCA+PSAzKSB7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoY2l0eS54LCBjaXR5LnkgLSAwLjAzNSwgJ01BWCBGSUxURVIgTFYuMycsICcjOTRhM2I4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChjaXR5LngsIGNpdHkueSAtIDAuMDM1LCAnTkVFRCAyMCBFTkVSR1knLCAnI2Y4NzE3MScpO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICB0cnlEaXNwZXJzZUFzaEF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICAvLyBDaGVjayBpZiB0aGVyZSBhcmUgdm9sY2FuaWMgYXNoIHBhcnRpY2xlcyBuZWFyICh4LCB5KVxuICAgIGNvbnN0IHJhZGl1cyA9IDAuMDg1O1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlIHx8IHAua2luZCAhPT0gJ2FzaCcpIGNvbnRpbnVlO1xuICAgICAgaWYgKGh5cG90KHAueCAtIHgsIHAueSAtIHkpIDw9IHJhZGl1cykgY291bnQrKztcbiAgICB9XG4gICAgaWYgKGNvdW50IDwgMikgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IERJU1BFUlNFX0NPU1QpIHtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dCh4LCB5IC0gMC4wMywgJ05FRUQgMTIgRU5FUkdZJywgJyNmODcxNzEnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5lbmVyZ3kgLT0gRElTUEVSU0VfQ09TVDtcbiAgICBsZXQgY2xlYXJlZCA9IDA7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlIHx8IHAua2luZCAhPT0gJ2FzaCcpIGNvbnRpbnVlO1xuICAgICAgaWYgKGh5cG90KHAueCAtIHgsIHAueSAtIHkpIDw9IHJhZGl1cyAqIDEuMjUpIHtcbiAgICAgICAgcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgY2xlYXJlZCsrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN0YXRzLmFzaERpc3BlcnNlZCArPSBjbGVhcmVkO1xuICAgIHRoaXMuc2NvcmUgKz0gY2xlYXJlZCAqIDEyO1xuICAgIHRoaXMuYWlyUXVhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5haXJRdWFsaXR5ICsgMi41KTtcbiAgICB0aGlzLmFkZFB1bHNlUmluZyh4LCB5LCAwLjA5NSwgJyNmZjdiNTQnKTtcbiAgICB0aGlzLmFkZENhbGxvdXQoeCwgeSAtIDAuMDMsIGBBU0ggRElTUEVSU0VEICgtJHtjbGVhcmVkfSlgLCAnI2ZmOWM3NScpO1xuICAgIHRoaXMuYXVkaW8ucGxheUFzaERpc3BlcnNlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZWZmZWN0aXZlRHQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gY2xhbXBlZCAqIHRoaXMuc3BlZWQgOiBjbGFtcGVkO1xuICAgIHRoaXMuc3RlcEludGVybmFsKGVmZmVjdGl2ZUR0LCBmYWxzZSk7XG4gIH1cblxuICAvLyBEZXRlcm1pbmlzdGljIHN0ZXBwaW5nIGhlbHBlciBmb3Igd2luZG93LmdhbWUuc2ltKHNlY29uZHMpXG4gIHNpbVNlY29uZHMoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5zdGVwSW50ZXJuYWwoZHQsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBJbnRlcm5hbChkdDogbnVtYmVyLCB3YXJtdXA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhd2FybXVwO1xuICAgIGNvbnN0IGNmZyA9IENZQ0xFU1tNYXRoLm1pbih0aGlzLmN5Y2xlIC0gMSwgQ1lDTEVTLmxlbmd0aCAtIDEpXTtcblxuICAgIC8vIFBhc3NpdmUgZW5lcmd5IHJlZ2VuZXJhdGlvbiBkdXJpbmcgZ2FtZXBsYXlcbiAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIGR0ICogMy4xKTtcbiAgICAgIHRoaXMuY3ljbGVUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmN5Y2xlVGltZXIgPj0gY2ZnLmR1cmF0aW9uKSB7XG4gICAgICAgIGlmICh0aGlzLmN5Y2xlIDwgQ1lDTEVTLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuY3ljbGUgKz0gMTtcbiAgICAgICAgICB0aGlzLmN5Y2xlVGltZXIgPSAwO1xuICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgMjApO1xuICAgICAgICAgIGNvbnN0IG5leHRDZmcgPSBDWUNMRVNbdGhpcy5jeWNsZSAtIDFdO1xuICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dCgwLjUsIDAuMjIsIGBDWUNMRSAke3RoaXMuY3ljbGV9OiAke25leHRDZmcudGl0bGV9YCwgJyNmZmQzNmInKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDeWNsZUNvbXBsZXRlKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQ29tcGxldGVkIGFsbCA0IGN5Y2xlcyB3aXRoIGJpb3NwaGVyZSAmIGFpciBxdWFsaXR5IGludGFjdCAtPiBWaWN0b3J5IVxuICAgICAgICAgIHRoaXMuZXF1aWxpYnJpdW0gPSAxMDA7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeSgnQWxsIDQgZ2xvYmFsIGFlcm9zb2wgY3ljbGVzIHN0YWJpbGl6ZWQhJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMS4gRW1pdCBkdXN0IGZyb20gYWN0aXZlIGR1c3QgZW5naW5lc1xuICAgIGZvciAoY29uc3Qgc3JjIG9mIHRoaXMuc291cmNlcykge1xuICAgICAgaWYgKHNyYy5hY3RpdmVGcm9tQ3ljbGUgPiB0aGlzLmN5Y2xlKSBjb250aW51ZTtcbiAgICAgIHNyYy5wdWxzZSA9IChzcmMucHVsc2UgKyBkdCAqIDEuNCkgJSAxO1xuICAgICAgc3JjLmVtaXRUaW1lciArPSBkdCAqIGNmZy5kdXN0UmF0ZTtcbiAgICAgIGNvbnN0IGVtaXRJbnRlcnZhbCA9IHNyYy5pZCA9PT0gJ3NhaGFyYScgPyAwLjEyIDogMC4xNztcbiAgICAgIHdoaWxlIChzcmMuZW1pdFRpbWVyID49IGVtaXRJbnRlcnZhbCkge1xuICAgICAgICBzcmMuZW1pdFRpbWVyIC09IGVtaXRJbnRlcnZhbDtcbiAgICAgICAgY29uc3QgciA9IE1hdGgucmFuZG9tKCk7XG4gICAgICAgIGxldCBraW5kOiBQYXJ0aWNsZUtpbmQgPSAncGhvc3Bob3J1cyc7XG4gICAgICAgIGlmIChzcmMuaWQgPT09ICdzYWhhcmEnKSB7XG4gICAgICAgICAga2luZCA9IHIgPCAwLjQ4ID8gJ3Bob3NwaG9ydXMnIDogciA8IDAuODAgPyAnaXJvbicgOiAnbWluZXJhbCc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAga2luZCA9IHIgPCAwLjUyID8gJ2lyb24nIDogJ21pbmVyYWwnO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHNwcmVhZCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNTU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnJhbmRvbSgpICogc3JjLnJhZGl1cyAqIDAuNztcbiAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgIGtpbmQsXG4gICAgICAgICAgc3JjLnggKyBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgICAgc3JjLnkgKyBNYXRoLnNpbihhKSAqIGRpc3QsXG4gICAgICAgICAgTWF0aC5jb3Moc3JjLmJhc2VBbmdsZSArIHNwcmVhZCkgKiAwLjA1NSxcbiAgICAgICAgICBNYXRoLnNpbihzcmMuYmFzZUFuZ2xlICsgc3ByZWFkKSAqIDAuMDU1LFxuICAgICAgICAgIDEyICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ29zbWljIE1pY3JvbWV0ZW9yaXRlIFN0YXJkdXN0IGV2ZW50c1xuICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuc3RhcmR1c3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0YXJkdXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnN0YXJkdXN0VGltZXIgPSBjZmcuc3RhcmR1c3RJbnRlcnZhbCAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyk7XG4gICAgICAgIHRoaXMuc3Bhd25TdGFyZHVzdE1ldGVvcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLm1ldGVvcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1ldGVvcnNbaV07XG4gICAgICBtLmxpZmUgKz0gZHQ7XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgIG0udHJhaWwucHVzaCh7IHg6IG0ueCwgeTogbS55IH0pO1xuICAgICAgaWYgKG0udHJhaWwubGVuZ3RoID4gMTYpIG0udHJhaWwuc2hpZnQoKTtcblxuICAgICAgLy8gU3ByaW5rbGUgaGlnaC1hbHRpdHVkZSBzdGFyZHVzdCBwYXJ0aWNsZXMgYWxvbmcgcGF0aFxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdCAqIDE4KSB7XG4gICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZSgnc3RhcmR1c3QnLCBtLngsIG0ueSwgbS52eCAqIDAuMTIsIG0udnkgKiAwLjEyLCAxMSk7XG4gICAgICB9XG4gICAgICBpZiAobS5saWZlID49IG0ubWF4TGlmZSkge1xuICAgICAgICB0aGlzLm1ldGVvcnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFZvbGNhbmljIEFzaCBQbHVtZXMgKEN5Y2xlIDIrKVxuICAgIGlmIChpc1BsYXlpbmcgJiYgdGhpcy5jeWNsZSA+PSAyKSB7XG4gICAgICBjb25zdCBhY3RpdmVWb2xjYW5vZXMgPSB0aGlzLnZvbGNhbm9lcy5maWx0ZXIoKHYpID0+IHYuYWN0aXZlRnJvbUN5Y2xlIDw9IHRoaXMuY3ljbGUpO1xuICAgICAgY29uc3QgYW55QWN0aXZlID0gYWN0aXZlVm9sY2Fub2VzLnNvbWUoKHYpID0+IHYuc3RhdGUgIT09ICdkb3JtYW50Jyk7XG4gICAgICBpZiAoIWFueUFjdGl2ZSkge1xuICAgICAgICB0aGlzLnZvbGNhbm9HbG9iYWxUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudm9sY2Fub0dsb2JhbFRpbWVyIDw9IDAgJiYgYWN0aXZlVm9sY2Fub2VzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBjb25zdCB2ID0gYWN0aXZlVm9sY2Fub2VzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGFjdGl2ZVZvbGNhbm9lcy5sZW5ndGgpXTtcbiAgICAgICAgICB2LnN0YXRlID0gJ3dhcm5pbmcnO1xuICAgICAgICAgIHYudGltZXIgPSAzLjI7XG4gICAgICAgICAgdGhpcy52b2xjYW5vR2xvYmFsVGltZXIgPSBjZmcudm9sY2Fub0ludGVydmFsO1xuICAgICAgICAgIHRoaXMuYWRkUHVsc2VSaW5nKHYueCwgdi55LCAwLjA3NSwgJyNmZjU5NWUnKTtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQodi54LCB2LnkgLSAwLjAzNSwgYFNFSVNNSUMgQUxFUlQ6ICR7di5uYW1lfWAsICcjZmY2YjZiJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCB2IG9mIGFjdGl2ZVZvbGNhbm9lcykge1xuICAgICAgICBpZiAodi5zdGF0ZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgICAgdi50aW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAodi50aW1lciA8PSAwKSB7XG4gICAgICAgICAgICB2LnN0YXRlID0gJ2VydXB0aW5nJztcbiAgICAgICAgICAgIHYudGltZXIgPSB2LmVydXB0RHVyYXRpb247XG4gICAgICAgICAgICB0aGlzLmFkZFB1bHNlUmluZyh2LngsIHYueSwgMC4xMSwgJyNmZjRkNGYnKTtcbiAgICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dCh2LngsIHYueSAtIDAuMDM1LCBgRVJVUFRJT046ICR7di5uYW1lfSFgLCAnI2ZmNTk1ZScpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5Vm9sY2Fub0VydXB0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHYuc3RhdGUgPT09ICdlcnVwdGluZycpIHtcbiAgICAgICAgICB2LnRpbWVyIC09IGR0O1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiAxMSkge1xuICAgICAgICAgICAgY29uc3Qgc3ByZWFkID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC43O1xuICAgICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICAgICAnYXNoJyxcbiAgICAgICAgICAgICAgdi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMTQsXG4gICAgICAgICAgICAgIHYueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDE0LFxuICAgICAgICAgICAgICBNYXRoLmNvcyh2LmFzaEFuZ2xlICsgc3ByZWFkKSAqIDAuMDQ4LFxuICAgICAgICAgICAgICBNYXRoLnNpbih2LmFzaEFuZ2xlICsgc3ByZWFkKSAqIDAuMDQ4LFxuICAgICAgICAgICAgICAxMSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHYudGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdi5zdGF0ZSA9ICdkb3JtYW50JztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgcGFydGljbGVzICYgaW50ZXJhY3Rpb25zXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlIHx8IHAueCA8IC0wLjAyIHx8IHAueCA+IDEuMDIgfHwgcC55IDwgMC4wMiB8fCBwLnkgPiAwLjk4KSB7XG4gICAgICAgIHAuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB3aW5kID0gdGhpcy5zYW1wbGVXaW5kKHAueCwgcC55KTtcbiAgICAgIGNvbnN0IGRyYWcgPSBwLmtpbmQgPT09ICdhc2gnID8gMi4yIDogMy4yO1xuICAgICAgcC52eCArPSAod2luZC54IC0gcC52eCkgKiBNYXRoLm1pbigxLCBkdCAqIGRyYWcpO1xuICAgICAgcC52eSArPSAod2luZC55IC0gcC52eSkgKiBNYXRoLm1pbigxLCBkdCAqIGRyYWcpO1xuXG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcblxuICAgICAgaWYgKHAudHJhaWwubGVuZ3RoID09PSAwIHx8IGh5cG90KHAueCAtIHAudHJhaWxbcC50cmFpbC5sZW5ndGggLSAxXS54LCBwLnkgLSBwLnRyYWlsW3AudHJhaWwubGVuZ3RoIC0gMV0ueSkgPiAwLjAwNTUpIHtcbiAgICAgICAgcC50cmFpbC5wdXNoKHsgeDogcC54LCB5OiBwLnkgfSk7XG4gICAgICAgIGlmIChwLnRyYWlsLmxlbmd0aCA+IDcpIHAudHJhaWwuc2hpZnQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRWNvc3lzdGVtIHpvbmUgYWJzb3JwdGlvblxuICAgICAgaWYgKHAua2luZCAhPT0gJ2FzaCcpIHtcbiAgICAgICAgbGV0IGNvbnN1bWVkID0gZmFsc2U7XG4gICAgICAgIGZvciAoY29uc3QgZWNvIG9mIHRoaXMuZWNvc3lzdGVtcykge1xuICAgICAgICAgIGlmIChlY28uYWN0aXZlRnJvbUN5Y2xlID4gdGhpcy5jeWNsZSkgY29udGludWU7XG4gICAgICAgICAgaWYgKGh5cG90KHAueCAtIGVjby54LCBwLnkgLSBlY28ueSkgPD0gZWNvLnJhZGl1cykge1xuICAgICAgICAgICAgY29uc3QgaXNNYXRjaCA9XG4gICAgICAgICAgICAgIHAua2luZCA9PT0gJ3N0YXJkdXN0JyB8fFxuICAgICAgICAgICAgICAoZWNvLmtpbmQgPT09ICdmb3Jlc3QnICYmIHAua2luZCA9PT0gJ3Bob3NwaG9ydXMnKSB8fFxuICAgICAgICAgICAgICAoZWNvLmtpbmQgPT09ICdvY2VhbicgJiYgcC5raW5kID09PSAnaXJvbicpIHx8XG4gICAgICAgICAgICAgIChlY28ua2luZCA9PT0gJ2Nsb3VkJyAmJiBwLmtpbmQgPT09ICdtaW5lcmFsJyk7XG5cbiAgICAgICAgICAgIGlmIChpc01hdGNoKSB7XG4gICAgICAgICAgICAgIGNvbnN1bWVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgY29uc3QgYm9vc3QgPSBwLmtpbmQgPT09ICdzdGFyZHVzdCcgPyA5LjUgOiAzLjI7XG4gICAgICAgICAgICAgIGVjby5sZXZlbCA9IE1hdGgubWluKDEwMCwgZWNvLmxldmVsICsgYm9vc3QpO1xuICAgICAgICAgICAgICBlY28ucHVsc2UgPSAxO1xuXG4gICAgICAgICAgICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgICAgICAgICAgICBpZiAocC5raW5kID09PSAnc3RhcmR1c3QnKSB7XG4gICAgICAgICAgICAgICAgICB0aGlzLnN0YXRzLnN0YXJkdXN0Q2FwdHVyZWQgKz0gMTtcbiAgICAgICAgICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgNik7XG4gICAgICAgICAgICAgICAgICB0aGlzLnNjb3JlICs9IDY1O1xuICAgICAgICAgICAgICAgICAgdGhpcy5lcXVpbGlicml1bSA9IE1hdGgubWluKDEwMCwgdGhpcy5lcXVpbGlicml1bSArIDEuNSk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTg7XG4gICAgICAgICAgICAgICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIDEuMTUpO1xuICAgICAgICAgICAgICAgICAgdGhpcy5lcXVpbGlicml1bSA9IE1hdGgubWluKDEwMCwgdGhpcy5lcXVpbGlicml1bSArIDAuNDIpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB0aGlzLmJpb3NwaGVyZSA9IE1hdGgubWluKDEwMCwgdGhpcy5iaW9zcGhlcmUgKyAocC5raW5kID09PSAnc3RhcmR1c3QnID8gMS44IDogMC40OCkpO1xuXG4gICAgICAgICAgICAgICAgaWYgKGVjby5raW5kID09PSAnZm9yZXN0Jykge1xuICAgICAgICAgICAgICAgICAgdGhpcy5zdGF0cy5hbWF6b25EZWxpdmVyaWVzICs9IDE7XG4gICAgICAgICAgICAgICAgICBpZiAodGhpcy5zdGF0cy5hbWF6b25EZWxpdmVyaWVzICUgNiA9PT0gMSB8fCBwLmtpbmQgPT09ICdzdGFyZHVzdCcpIHtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5hZGRQdWxzZVJpbmcoZWNvLngsIGVjby55LCBlY28ucmFkaXVzICogMS4zNSwgJyM0YWRlODAnKTtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KGVjby54LCBlY28ueSAtIDAuMDQsICcrUEhPU1BIT1JVUyBGRVJUSUxJVFknLCAnIzZlZTdiNycpO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlBbWF6b25GZXJ0aWxpemUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKGVjby5raW5kID09PSAnb2NlYW4nKSB7XG4gICAgICAgICAgICAgICAgICBlY28uYmxvb21Db3VudCArPSAxO1xuICAgICAgICAgICAgICAgICAgaWYgKGVjby5ibG9vbUNvdW50ICUgNCA9PT0gMSB8fCBwLmtpbmQgPT09ICdzdGFyZHVzdCcpIHtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5zdGF0cy5hbGdhbEJsb29tcyArPSAxO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmFsZ2FsQmxvb21zLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICAgIHg6IGVjby54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogZWNvLnJhZGl1cyAqIDAuOSxcbiAgICAgICAgICAgICAgICAgICAgICB5OiBlY28ueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGVjby5yYWRpdXMgKiAwLjksXG4gICAgICAgICAgICAgICAgICAgICAgcmFkaXVzOiAwLjAxMixcbiAgICAgICAgICAgICAgICAgICAgICBtYXhSYWRpdXM6IDAuMDU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDI0LFxuICAgICAgICAgICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgICAgICAgICAgbWF4TGlmZTogNC41LFxuICAgICAgICAgICAgICAgICAgICAgIHNlZWQ6IE1hdGgucmFuZG9tKCkgKiAxMDAsXG4gICAgICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmFkZENhbGxvdXQoZWNvLngsIGVjby55IC0gMC4wNCwgJ0FMR0FMIEJMT09NIScsICcjMmRkNGJmJyk7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUFsZ2FsQmxvb20oKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKGVjby5raW5kID09PSAnY2xvdWQnKSB7XG4gICAgICAgICAgICAgICAgICBlY28uYmxvb21Db3VudCArPSAxO1xuICAgICAgICAgICAgICAgICAgaWYgKGVjby5ibG9vbUNvdW50ICUgNCA9PT0gMSB8fCBwLmtpbmQgPT09ICdzdGFyZHVzdCcpIHtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5zdGF0cy5jbG91ZHNTZWVkZWQgKz0gMTtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5yYWluY2xvdWRzLnB1c2goe1xuICAgICAgICAgICAgICAgICAgICAgIHg6IGVjby54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wNCxcbiAgICAgICAgICAgICAgICAgICAgICB5OiBlY28ueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDMsXG4gICAgICAgICAgICAgICAgICAgICAgdng6IC0wLjAxNSArIE1hdGgucmFuZG9tKCkgKiAwLjAxLFxuICAgICAgICAgICAgICAgICAgICAgIHZ5OiAwLjAwNCxcbiAgICAgICAgICAgICAgICAgICAgICByYWRpdXM6IDAuMDM2LFxuICAgICAgICAgICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgICAgICAgICAgbWF4TGlmZTogNy41LFxuICAgICAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KGVjby54LCBlY28ueSAtIDAuMDQsICdSQUlOQ0xPVUQgU0VFREVEJywgJyM5M2M1ZmQnKTtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5UmFpblNlZWQoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAoZWNvLmtpbmQgPT09ICdvY2VhbicgJiYgTWF0aC5yYW5kb20oKSA8IDAuMDggJiYgdGhpcy5hbGdhbEJsb29tcy5sZW5ndGggPCA0KSB7XG4gICAgICAgICAgICAgICAgLy8gR2VudGxlIGxpdmUgYWxnYWwgYmxvb20gb24gdGl0bGUgc2NyZWVuXG4gICAgICAgICAgICAgICAgdGhpcy5hbGdhbEJsb29tcy5wdXNoKHtcbiAgICAgICAgICAgICAgICAgIHg6IGVjby54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogZWNvLnJhZGl1cyAqIDAuNyxcbiAgICAgICAgICAgICAgICAgIHk6IGVjby55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogZWNvLnJhZGl1cyAqIDAuNyxcbiAgICAgICAgICAgICAgICAgIHJhZGl1czogMC4wMSxcbiAgICAgICAgICAgICAgICAgIG1heFJhZGl1czogMC4wNSxcbiAgICAgICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgICAgICBtYXhMaWZlOiA0LjIsXG4gICAgICAgICAgICAgICAgICBzZWVkOiBNYXRoLnJhbmRvbSgpICogMTAwLFxuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoY29uc3VtZWQpIHtcbiAgICAgICAgICBwLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFVyYmFuIENlbnRlciBQTTIuNSBjb2xsaXNpb25zXG4gICAgICBmb3IgKGNvbnN0IGNpdHkgb2YgdGhpcy5jaXRpZXMpIHtcbiAgICAgICAgaWYgKGNpdHkuYWN0aXZlRnJvbUN5Y2xlID4gdGhpcy5jeWNsZSkgY29udGludWU7XG4gICAgICAgIGlmIChoeXBvdChwLnggLSBjaXR5LngsIHAueSAtIGNpdHkueSkgPD0gY2l0eS5yYWRpdXMpIHtcbiAgICAgICAgICBjb25zdCBmaWx0ZXJNaXRpZ2F0aW9uID0gY2l0eS5maWx0ZXJMZXZlbCA9PT0gMSA/IDAuOCA6IGNpdHkuZmlsdGVyTGV2ZWwgPT09IDIgPyAwLjQ1IDogMC4yMjtcbiAgICAgICAgICBjb25zdCBiYXNlSW1wYWN0ID0gcC5raW5kID09PSAnYXNoJyA/IDExLjUgOiBwLmtpbmQgPT09ICdzdGFyZHVzdCcgPyAwIDogNC4yO1xuICAgICAgICAgIGlmIChiYXNlSW1wYWN0ID4gMCAmJiBpc1BsYXlpbmcpIHtcbiAgICAgICAgICAgIGNpdHkucG0yNSA9IE1hdGgubWluKDEwMCwgY2l0eS5wbTI1ICsgYmFzZUltcGFjdCAqIGZpbHRlck1pdGlnYXRpb24pO1xuICAgICAgICAgICAgaWYgKGNpdHkucG0yNSA+IDY1ICYmIGNpdHkuYWxlcnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgICAgIGNpdHkuYWxlcnRDb29sZG93biA9IDQuMDtcbiAgICAgICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KGNpdHkueCwgY2l0eS55IC0gMC4wMzUsIGAke2NpdHkubmFtZX0gUE0yLjUgSElHSCFgLCAnI2ZiNzE4NScpO1xuICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDaXR5QWxlcnQoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZvbGNhbmljIGFzaCBjbGFzaGluZyB3aXRoIG5lYXJieSBnb2xkZW4gZHVzdCBwYXJ0aWNsZXNcbiAgICBpZiAoaXNQbGF5aW5nICYmIHRoaXMuY3ljbGUgPj0gMikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICAgIGlmICghYS5hY3RpdmUgfHwgYS5raW5kICE9PSAnYXNoJykgY29udGludWU7XG4gICAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICBjb25zdCBiID0gdGhpcy5wYXJ0aWNsZXNbal07XG4gICAgICAgICAgaWYgKCFiLmFjdGl2ZSB8fCBiLmtpbmQgPT09ICdhc2gnIHx8IGIua2luZCA9PT0gJ3N0YXJkdXN0JykgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZHggPSBhLnggLSBiLng7XG4gICAgICAgICAgY29uc3QgZHkgPSBhLnkgLSBiLnk7XG4gICAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDwgMC4wMDAyOCkge1xuICAgICAgICAgICAgYi5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgIGEubGlmZSArPSAxLjI7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgZWNvc3lzdGVtcywgY2l0aWVzLCBub2RlcywgYmxvb21zLCByYWluY2xvdWRzLCBjYWxsb3V0c1xuICAgIGxldCBlY29EZWNheVRvdGFsID0gMDtcbiAgICBmb3IgKGNvbnN0IGVjbyBvZiB0aGlzLmVjb3N5c3RlbXMpIHtcbiAgICAgIGlmIChlY28uYWN0aXZlRnJvbUN5Y2xlID4gdGhpcy5jeWNsZSkgY29udGludWU7XG4gICAgICBlY28ucHVsc2UgPSBNYXRoLm1heCgwLCBlY28ucHVsc2UgLSBkdCAqIDEuOCk7XG4gICAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICAgIGVjby5sZXZlbCA9IE1hdGgubWF4KDAsIGVjby5sZXZlbCAtIGR0ICogMS40NSk7XG4gICAgICAgIGlmIChlY28ubGV2ZWwgPCAzMCkge1xuICAgICAgICAgIGVjb0RlY2F5VG90YWwgKz0gZHQgKiAwLjk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgcG9sbHV0ZWRDaXRpZXMgPSAwO1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiB0aGlzLmNpdGllcykge1xuICAgICAgaWYgKGNpdHkuYWN0aXZlRnJvbUN5Y2xlID4gdGhpcy5jeWNsZSkgY29udGludWU7XG4gICAgICBjaXR5LnNjcnViRmxhc2ggPSBNYXRoLm1heCgwLCBjaXR5LnNjcnViRmxhc2ggLSBkdCAqIDIuMik7XG4gICAgICBjaXR5LmFsZXJ0Q29vbGRvd24gPSBNYXRoLm1heCgwLCBjaXR5LmFsZXJ0Q29vbGRvd24gLSBkdCk7XG4gICAgICBjb25zdCBuYXR1cmFsQ2xlYW4gPSAyLjQgKyBjaXR5LmZpbHRlckxldmVsICogMi40O1xuICAgICAgY2l0eS5wbTI1ID0gTWF0aC5tYXgoMCwgY2l0eS5wbTI1IC0gZHQgKiBuYXR1cmFsQ2xlYW4pO1xuICAgICAgaWYgKGNpdHkucG0yNSA+IDU1KSBwb2xsdXRlZENpdGllcyArPSAxO1xuICAgIH1cblxuICAgIC8vIFJhaW5jbG91ZHMgaHlkcmF0ZSAmIGdlbnRseSB3YXNoIG5lYXJieSBjaXRpZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yYWluY2xvdWRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5yYWluY2xvdWRzW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgYy54ICs9IGMudnggKiBkdDtcbiAgICAgIGMueSArPSBjLnZ5ICogZHQ7XG4gICAgICBmb3IgKGNvbnN0IGNpdHkgb2YgdGhpcy5jaXRpZXMpIHtcbiAgICAgICAgaWYgKGh5cG90KGMueCAtIGNpdHkueCwgYy55IC0gY2l0eS55KSA8IDAuMTQpIHtcbiAgICAgICAgICBjaXR5LnBtMjUgPSBNYXRoLm1heCgwLCBjaXR5LnBtMjUgLSBkdCAqIDUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoYy5saWZlID49IGMubWF4TGlmZSkgdGhpcy5yYWluY2xvdWRzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5hbGdhbEJsb29tcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYWxnYWxCbG9vbXNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBjb25zdCB0ID0gYi5saWZlIC8gYi5tYXhMaWZlO1xuICAgICAgYi5yYWRpdXMgPSBiLm1heFJhZGl1cyAqIE1hdGguc2luKE1hdGgubWluKDEsIHQgKiAxLjUpICogTWF0aC5QSSAqIDAuNSk7XG4gICAgICBpZiAoYi5saWZlID49IGIubWF4TGlmZSkgdGhpcy5hbGdhbEJsb29tcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG4ucHVsc2UgPSBNYXRoLm1heCgwLCBuLnB1bHNlIC0gZHQgKiAyLjIpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMubGlmZSArPSBkdDtcbiAgICAgIGMueSAtPSBkdCAqIDAuMDE4O1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnB1bHNlUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnB1bHNlUmluZ3NbaV07XG4gICAgICByLmxpZmUgKz0gZHQ7XG4gICAgICByLnJhZGl1cyA9IHIubWF4UmFkaXVzICogKHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICBpZiAoci5saWZlID49IHIubWF4TGlmZSkgdGhpcy5wdWxzZVJpbmdzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICAvLyA2LiBQbGFuZXRhcnkgaGVhbHRoICYgd2luL2xvc3MgY2hlY2tzXG4gICAgaWYgKGlzUGxheWluZykge1xuICAgICAgaWYgKGVjb0RlY2F5VG90YWwgPiAwKSB7XG4gICAgICAgIHRoaXMuYmlvc3BoZXJlID0gTWF0aC5tYXgoMCwgdGhpcy5iaW9zcGhlcmUgLSBlY29EZWNheVRvdGFsKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYmlvc3BoZXJlID0gTWF0aC5tYXgoMCwgdGhpcy5iaW9zcGhlcmUgLSBkdCAqIDAuMjUpO1xuICAgICAgfVxuXG4gICAgICBpZiAocG9sbHV0ZWRDaXRpZXMgPiAwKSB7XG4gICAgICAgIHRoaXMuYWlyUXVhbGl0eSA9IE1hdGgubWF4KDAsIHRoaXMuYWlyUXVhbGl0eSAtIGR0ICogcG9sbHV0ZWRDaXRpZXMgKiAyLjQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5haXJRdWFsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmFpclF1YWxpdHkgKyBkdCAqIDAuOSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmVxdWlsaWJyaXVtID49IDEwMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJWaWN0b3J5KCdQbGFuZXRhcnkgRXF1aWxpYnJpdW0gYWNoaWV2ZWQhIEdsb2JhbCBkdXN0IGVuZ2luZXMgYXJlIHRocml2aW5nLicpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmJpb3NwaGVyZSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdCaW9zcGhlcmUgSGVhbHRoIGNvbGxhcHNlZCBcdTIwMTQgQW1hem9uICYgb2NlYW5zIHdlcmUgc3RhcnZlZCBvZiBtaW5lcmFsIG51dHJpZW50cy4nKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5haXJRdWFsaXR5IDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ1VyYmFuIEFpciBRdWFsaXR5IGNvbGxhcHNlZCBcdTIwMTQgdW5jaGVja2VkIFBNMi41ICYgdm9sY2FuaWMgYXNoIG92ZXJ3aGVsbWVkIGNpdGllcy4nKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGUoXG4gICAga2luZDogUGFydGljbGVLaW5kLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdng6IG51bWJlcixcbiAgICB2eTogbnVtYmVyLFxuICAgIG1heExpZmU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSB7XG4gICAgICAgIHAuYWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgcC5raW5kID0ga2luZDtcbiAgICAgICAgcC54ID0geDtcbiAgICAgICAgcC55ID0geTtcbiAgICAgICAgcC52eCA9IHZ4O1xuICAgICAgICBwLnZ5ID0gdnk7XG4gICAgICAgIHAubGlmZSA9IDA7XG4gICAgICAgIHAubWF4TGlmZSA9IG1heExpZmU7XG4gICAgICAgIHAuc2l6ZSA9IGtpbmQgPT09ICdhc2gnID8gMy4yIDoga2luZCA9PT0gJ3N0YXJkdXN0JyA/IDIuOCA6IDIuMjtcbiAgICAgICAgcC50cmFpbC5sZW5ndGggPSAwO1xuICAgICAgICBwLnRyYWlsLnB1c2goeyB4LCB5IH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YXJkdXN0TWV0ZW9yKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0WCA9IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC43O1xuICAgIGNvbnN0IHN0YXJ0WSA9IDAuMDY7XG4gICAgY29uc3QgdnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjE2O1xuICAgIGNvbnN0IHZ5ID0gMC4xNyArIE1hdGgucmFuZG9tKCkgKiAwLjA4O1xuICAgIHRoaXMubWV0ZW9ycy5wdXNoKHtcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHZ4LFxuICAgICAgdnksXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMi4zLFxuICAgICAgdHJhaWw6IFt7IHg6IHN0YXJ0WCwgeTogc3RhcnRZIH1dLFxuICAgIH0pO1xuICAgIHRoaXMuYWRkQ2FsbG91dChzdGFydFgsIHN0YXJ0WSArIDAuMDQsICdDT1NNSUMgU1RBUkRVU1QgU0hPV0VSJywgJyNlODc5ZjknKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTdGFyZHVzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRDYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBkdXBsaWNhdGUgPSB0aGlzLmNhbGxvdXRzLmZpbmQoXG4gICAgICAoYykgPT4gYy50ZXh0ID09PSB0ZXh0ICYmIGMubGlmZSA8IDEuMiAmJiBoeXBvdChjLnggLSB4LCBjLnkgLSB5KSA8IDAuMTIsXG4gICAgKTtcbiAgICBpZiAoZHVwbGljYXRlKSByZXR1cm47XG4gICAgaWYgKHRoaXMuY2FsbG91dHMubGVuZ3RoID4gOCkgdGhpcy5jYWxsb3V0cy5zaGlmdCgpO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7IHgsIHksIHRleHQsIGNvbG9yLCBsaWZlOiAwLCBtYXhMaWZlOiAyLjAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFkZFB1bHNlUmluZyh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlUmluZ3MucHVzaCh7IHgsIHksIHJhZGl1czogMC4wMDgsIG1heFJhZGl1cywgY29sb3IsIGxpZmU6IDAsIG1heExpZmU6IDAuODUgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWaWN0b3J5KHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgdGhpcy5lbmRSZWFzb24gPSByZWFzb247XG4gICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuYmlvc3BoZXJlICogMTAgKyB0aGlzLmFpclF1YWxpdHkgKiAxMCk7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHRoaXMuYXVkaW8ucGxheUN5Y2xlQ29tcGxldGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZW5kUmVhc29uID0gcmVhc29uO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlHYW1lT3ZlcigpO1xuICB9XG5cbiAgZ2V0SGludFRleHQoKTogc3RyaW5nIHtcbiAgICBpZiAoIXRoaXMucGxhY2VkQW55Tm9kZSkge1xuICAgICAgcmV0dXJuICdEcmFnIGFueXdoZXJlIG9uIHRoZSBtYXAgdG8gcGxhY2UgJiBhaW0gYSBXaW5kIE5vZGUgXHUyMDE0IGd1aWRlIGdvbGRlbiBkdXN0IHRvIHRoZSBBbWF6b24gJiBXYXJtIEd5cmUuJztcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRvZ2dsZWRTYXRlbGxpdGUpIHtcbiAgICAgIHJldHVybiAnVGlwOiBUb2dnbGUgVGhlcm1hbCBWaWV3IFtUXSB0byBzcG90IHdhcm0gb2NlYW4gY3VycmVudHMgZm9yIElyb24gQWxnYWwgQmxvb21zICYgYWxiZWRvIGNvb2xpbmcuJztcbiAgICB9XG4gICAgaWYgKHRoaXMuY3ljbGUgPj0gMiAmJiB0aGlzLnZvbGNhbm9lcy5zb21lKCh2KSA9PiB2LnN0YXRlID09PSAnZXJ1cHRpbmcnKSkge1xuICAgICAgcmV0dXJuICdWb2xjYW5pYyBBc2ghIFN0ZWVyIGFzaCBvdXQgdG8gb3BlbiBzZWEgb3IgdGFwIHRoZSBhc2ggY2xvdWQgdG8gdHJpZ2dlciBJb24gRGlzcGVyc2FsLic7XG4gICAgfVxuICAgIGlmICghdGhpcy51cGdyYWRlZENpdHkgJiYgdGhpcy5jaXRpZXMuc29tZSgoYykgPT4gYy5wbTI1ID4gMzUpKSB7XG4gICAgICByZXR1cm4gJ0NpdHkgUE0yLjUgcmlzaW5nISBUYXAgYSBjaXR5IG1hcmtlciB0byB1cGdyYWRlIGl0cyBBaXItUXVhbGl0eSBGaWx0ZXIgb3IgZGVmbGVjdCBkdXN0IGF3YXkuJztcbiAgICB9XG4gICAgY29uc3QgY2ZnID0gQ1lDTEVTW01hdGgubWluKHRoaXMuY3ljbGUgLSAxLCBDWUNMRVMubGVuZ3RoIC0gMSldO1xuICAgIHJldHVybiBjZmcuc3VidGl0bGU7XG4gIH1cblxuICBnZXRIdWRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgY29uc3QgY2ZnID0gQ1lDTEVTW01hdGgubWluKHRoaXMuY3ljbGUgLSAxLCBDWUNMRVMubGVuZ3RoIC0gMSldO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBoaWdoU2NvcmU6IE1hdGgucm91bmQodGhpcy5oaWdoU2NvcmUpLFxuICAgICAgZXF1aWxpYnJpdW06IE1hdGgucm91bmQodGhpcy5lcXVpbGlicml1bSksXG4gICAgICBiaW9zcGhlcmU6IE1hdGgucm91bmQodGhpcy5iaW9zcGhlcmUpLFxuICAgICAgYWlyUXVhbGl0eTogTWF0aC5yb3VuZCh0aGlzLmFpclF1YWxpdHkpLFxuICAgICAgZW5lcmd5OiBNYXRoLmZsb29yKHRoaXMuZW5lcmd5KSxcbiAgICAgIG1heEVuZXJneTogdGhpcy5tYXhFbmVyZ3ksXG4gICAgICBjeWNsZTogdGhpcy5jeWNsZSxcbiAgICAgIG1heEN5Y2xlczogQ1lDTEVTLmxlbmd0aCxcbiAgICAgIGN5Y2xlVGl0bGU6IGNmZy50aXRsZSxcbiAgICAgIGN5Y2xlUHJvZ3Jlc3M6IGNsYW1wKHRoaXMuY3ljbGVUaW1lciAvIGNmZy5kdXJhdGlvbiwgMCwgMSksXG4gICAgICBub2RlQ291bnQ6IHRoaXMubm9kZXMubGVuZ3RoLFxuICAgICAgbWF4Tm9kZXM6IE1BWF9OT0RFUyxcbiAgICAgIHNhdGVsbGl0ZVZpZXc6IHRoaXMuc2F0ZWxsaXRlVmlldyxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIGhpbnRUZXh0OiB0aGlzLmdldEhpbnRUZXh0KCksXG4gICAgICBlbmRSZWFzb246IHRoaXMuZW5kUmVhc29uLFxuICAgICAgc3RhdHM6IHsgLi4udGhpcy5zdGF0cyB9LFxuICAgICAgc2VsZWN0ZWROb2RlSWQ6IHRoaXMuc2VsZWN0ZWROb2RlSWQsXG4gICAgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdikpO1xufVxuXG5mdW5jdGlvbiBoeXBvdChkeDogbnVtYmVyLCBkeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguc3FydChkeCAqIGR4ICsgZHkgKiBkeSk7XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF0bW9zcGhlcmljQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFBsYW5ldGFyeVJlbmRlcmVyLCB0eXBlIERyYWdQcmV2aWV3IH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBBZXJvc29sU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIEh1ZFNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2Flcm9zb2xfYXRsYXNfaGlnaF9zY29yZSc7XG5cbmNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuXG5jb25zdCBlbEVxVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1lcScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZWxFcUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZXEnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsQmlvVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1iaW8nKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsQmlvQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1iaW8nKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsQXFpVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hcWknKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsQXFpQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1hcWknKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsQ3ljbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWN5Y2xlJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5lcmd5JykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZWxOb2RlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbm9kZXMnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsVGhlcm1hbExlZ2VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVybWFsLWxlZ2VuZCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZWxUaXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG5jb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blRoZXJtYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRoZXJtYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5EZWxOb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZWwtbm9kZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBlbEVuZEV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWV5ZWJyb3cnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsRW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbEVuZFJlYXNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtcmVhc29uJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbFN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbFN0YXRCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZWxTdGF0QW1hem9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYW1hem9uJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBlbFN0YXRCbG9vbXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1ibG9vbXMnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGVsU3RhdENsb3VkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNsb3VkcycpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZWxTdGF0QXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYXNoJykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IGF1ZGlvID0gbmV3IEF0bW9zcGhlcmljQXVkaW8oKTtcbmNvbnN0IHNpbSA9IG5ldyBBZXJvc29sU2ltdWxhdGlvbihhdWRpbyk7XG5jb25zdCByZW5kZXJlciA9IG5ldyBQbGFuZXRhcnlSZW5kZXJlcihjYW52YXMpO1xuXG5sZXQgZHJhZ1ByZXZpZXc6IERyYWdQcmV2aWV3IHwgbnVsbCA9IG51bGw7XG5sZXQgZHJhZ05vZGVJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5sZXQgcG9pbnRlcldvcmxkID0geyB4OiAwLjUsIHk6IDAuNSB9O1xubGV0IGxhc3RTYXZlZEhpZ2ggPSAwO1xubGV0IGxhc3RTY3JlZW4gPSBzaW0uc2NyZWVuO1xuXG5mdW5jdGlvbiBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gIHJlbmRlcmVyLnJlc2l6ZSh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0KTtcbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG5oYW5kbGVSZXNpemUoKTtcblxuLy8gRW5zdXJlIGN1c3RvbSBPRkwgZm9udHMgYXJlIGxvYWRlZCBiZWZvcmUgZmlyc3QgY2FjaGVkIG1hcCB0ZXh0IGRyYXdcbmRvY3VtZW50LmZvbnRzPy5yZWFkeS50aGVuKCgpID0+IHtcbiAgaGFuZGxlUmVzaXplKCk7XG59KTtcblxuLy8gSHlkcmF0ZSBsaWZldGltZSBoaWdoIHNjb3JlIGZyb20gUGlsbG93Zm9ydCBwbGF0Zm9ybSBzdG9yYWdlXG5sb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCkudGhlbigoc2F2ZWQpID0+IHtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZCkgJiYgc2F2ZWQgPiAwKSB7XG4gICAgc2ltLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNpbS5oaWdoU2NvcmUsIHNhdmVkKTtcbiAgICBsYXN0U2F2ZWRIaWdoID0gc2ltLmhpZ2hTY29yZTtcbiAgICBlbFRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBCRVNUIFJFQ09SRDogJHtNYXRoLnJvdW5kKHNpbS5oaWdoU2NvcmUpfSBQVFNgO1xuICB9XG59KTtcblxuZnVuY3Rpb24gc3RhcnRSdW4oKTogdm9pZCB7XG4gIHZvaWQgYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICBzaW0uc3RhcnRHYW1lKCk7XG4gIHN5bmNIdWQoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xufVxuXG5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0UnVuKTtcbmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydFJ1bik7XG5cbmJ0blRoZXJtYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICBzaW0udG9nZ2xlU2F0ZWxsaXRlKCk7XG59KTtcblxuYnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIHZvaWQgYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICBzaW0udG9nZ2xlU3BlZWQoKTtcbn0pO1xuXG5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdm9pZCBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gIHNpbS50b2dnbGVQYXVzZSgpO1xufSk7XG5cbmJ0bkRlbE5vZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGlmIChzaW0uc2VsZWN0ZWROb2RlSWQgIT09IG51bGwpIHtcbiAgICBzaW0ucmVtb3ZlTm9kZShzaW0uc2VsZWN0ZWROb2RlSWQpO1xuICB9XG59KTtcblxuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdm9pZCBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbn0pO1xuXG4vLyBEaXJlY3QgcG9pbnRlciAvIHRvdWNoIGludGVyYWN0aW9uIG9uIHRoZSBwbGFuZXRhcnkgbWFwXG5mdW5jdGlvbiBnZXRQb2ludGVyUG9zKGV2OiBQb2ludGVyRXZlbnQpOiB7IHN4OiBudW1iZXI7IHN5OiBudW1iZXI7IHd4OiBudW1iZXI7IHd5OiBudW1iZXIgfSB7XG4gIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gIGNvbnN0IHN4ID0gZXYuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgY29uc3Qgc3kgPSBldi5jbGllbnRZIC0gcmVjdC50b3A7XG4gIGNvbnN0IHdvcmxkID0gcmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChzeCwgc3kpO1xuICByZXR1cm4geyBzeCwgc3ksIHd4OiB3b3JsZC54LCB3eTogd29ybGQueSB9O1xufVxuXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignY29udGV4dG1lbnUnLCAoZXYpID0+IHtcbiAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjb25zdCB7IHN4LCBzeSB9ID0gZ2V0UG9pbnRlclBvcyhldiBhcyB1bmtub3duIGFzIFBvaW50ZXJFdmVudCk7XG4gIGZvciAoY29uc3Qgbm9kZSBvZiBzaW0ubm9kZXMpIHtcbiAgICBjb25zdCBwb3MgPSByZW5kZXJlci53b3JsZFRvU2NyZWVuKG5vZGUueCwgbm9kZS55KTtcbiAgICBpZiAoTWF0aC5oeXBvdChzeCAtIHBvcy54LCBzeSAtIHBvcy55KSA8PSAyOCkge1xuICAgICAgc2ltLnJlbW92ZU5vZGUobm9kZS5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG59KTtcblxuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gIGlmIChldi5idXR0b24gPT09IDIpIHJldHVybjtcbiAgdm9pZCBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG5cbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZXYucG9pbnRlcklkKTtcblxuICBjb25zdCB7IHN4LCBzeSwgd3gsIHd5IH0gPSBnZXRQb2ludGVyUG9zKGV2KTtcbiAgcG9pbnRlcldvcmxkID0geyB4OiB3eCwgeTogd3kgfTtcblxuICAvLyAxLiBDaGVjayBpZiBncmFiYmluZyBhbiBleGlzdGluZyBXaW5kIE5vZGUncyBhaW0gaGFuZGxlIG9yIGNlbnRlclxuICBmb3IgKGNvbnN0IG5vZGUgb2Ygc2ltLm5vZGVzKSB7XG4gICAgY29uc3QgcG9zID0gcmVuZGVyZXIud29ybGRUb1NjcmVlbihub2RlLngsIG5vZGUueSk7XG4gICAgY29uc3QgaHggPSBwb3MueCArIE1hdGguY29zKG5vZGUuYW5nbGUpICogMzA7XG4gICAgY29uc3QgaHkgPSBwb3MueSArIE1hdGguc2luKG5vZGUuYW5nbGUpICogMzA7XG4gICAgaWYgKE1hdGguaHlwb3Qoc3ggLSBoeCwgc3kgLSBoeSkgPD0gMjApIHtcbiAgICAgIHNpbS5zZWxlY3RlZE5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgICBkcmFnTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgIGRyYWdQcmV2aWV3ID0geyBhY3RpdmU6IHRydWUsIG1vZGU6ICdyb3RhdGUnLCB4OiBub2RlLngsIHk6IG5vZGUueSwgYW5nbGU6IG5vZGUuYW5nbGUgfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKE1hdGguaHlwb3Qoc3ggLSBwb3MueCwgc3kgLSBwb3MueSkgPD0gMjIpIHtcbiAgICAgIHNpbS5zZWxlY3RlZE5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgICBkcmFnTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgIGRyYWdQcmV2aWV3ID0geyBhY3RpdmU6IHRydWUsIG1vZGU6ICdtb3ZlJywgeDogbm9kZS54LCB5OiBub2RlLnksIGFuZ2xlOiBub2RlLmFuZ2xlIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG5cbiAgLy8gMi4gQ2hlY2sgaWYgdGFwcGluZyBhbiBVcmJhbiBDZW50ZXIgdG8gdXBncmFkZS9zY3J1YiBpdHMgUE0yLjUgQWlyIEZpbHRlclxuICBmb3IgKGNvbnN0IGNpdHkgb2Ygc2ltLmNpdGllcykge1xuICAgIGlmIChjaXR5LmFjdGl2ZUZyb21DeWNsZSA+IHNpbS5jeWNsZSkgY29udGludWU7XG4gICAgY29uc3QgcG9zID0gcmVuZGVyZXIud29ybGRUb1NjcmVlbihjaXR5LngsIGNpdHkueSk7XG4gICAgaWYgKE1hdGguaHlwb3Qoc3ggLSBwb3MueCwgc3kgLSBwb3MueSkgPD0gMjYpIHtcbiAgICAgIHNpbS51cGdyYWRlT3JTY3J1YkNpdHkoY2l0eS5pZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gQ2hlY2sgaWYgdGFwcGluZyBWb2xjYW5pYyBBc2ggdG8gdHJpZ2dlciBJb24gRGlzcGVyc2FsXG4gIGlmIChzaW0udHJ5RGlzcGVyc2VBc2hBdCh3eCwgd3kpKSB7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gNC4gT3RoZXJ3aXNlIHN0YXJ0IHBsYWNpbmcgJiBhaW1pbmcgYSBuZXcgV2luZCBEZWZsZWN0b3IgTm9kZVxuICBzaW0uc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICBkcmFnTm9kZUlkID0gbnVsbDtcbiAgZHJhZ1ByZXZpZXcgPSB7XG4gICAgYWN0aXZlOiB0cnVlLFxuICAgIG1vZGU6ICdjcmVhdGUnLFxuICAgIHg6IHd4LFxuICAgIHk6IHd5LFxuICAgIGFuZ2xlOiBNYXRoLlBJICogMC45MixcbiAgfTtcbn0pO1xuXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgY29uc3QgeyBzeCwgc3ksIHd4LCB3eSB9ID0gZ2V0UG9pbnRlclBvcyhldik7XG4gIHBvaW50ZXJXb3JsZCA9IHsgeDogd3gsIHk6IHd5IH07XG4gIGlmICghZHJhZ1ByZXZpZXcgfHwgIWRyYWdQcmV2aWV3LmFjdGl2ZSkgcmV0dXJuO1xuXG4gIGlmIChkcmFnUHJldmlldy5tb2RlID09PSAnY3JlYXRlJykge1xuICAgIGNvbnN0IG9yaWdpbiA9IHJlbmRlcmVyLndvcmxkVG9TY3JlZW4oZHJhZ1ByZXZpZXcueCwgZHJhZ1ByZXZpZXcueSk7XG4gICAgY29uc3QgZHggPSBzeCAtIG9yaWdpbi54O1xuICAgIGNvbnN0IGR5ID0gc3kgLSBvcmlnaW4ueTtcbiAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gMTApIHtcbiAgICAgIGRyYWdQcmV2aWV3LmFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgIH1cbiAgfSBlbHNlIGlmIChkcmFnUHJldmlldy5tb2RlID09PSAncm90YXRlJyAmJiBkcmFnTm9kZUlkICE9PSBudWxsKSB7XG4gICAgY29uc3Qgbm9kZSA9IHNpbS5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBkcmFnTm9kZUlkKTtcbiAgICBpZiAobm9kZSkge1xuICAgICAgY29uc3Qgb3JpZ2luID0gcmVuZGVyZXIud29ybGRUb1NjcmVlbihub2RlLngsIG5vZGUueSk7XG4gICAgICBub2RlLmFuZ2xlID0gTWF0aC5hdGFuMihzeSAtIG9yaWdpbi55LCBzeCAtIG9yaWdpbi54KTtcbiAgICAgIGRyYWdQcmV2aWV3LmFuZ2xlID0gbm9kZS5hbmdsZTtcbiAgICB9XG4gIH0gZWxzZSBpZiAoZHJhZ1ByZXZpZXcubW9kZSA9PT0gJ21vdmUnICYmIGRyYWdOb2RlSWQgIT09IG51bGwpIHtcbiAgICBjb25zdCBub2RlID0gc2ltLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGRyYWdOb2RlSWQpO1xuICAgIGlmIChub2RlKSB7XG4gICAgICBub2RlLnggPSBNYXRoLm1heCgwLjA1LCBNYXRoLm1pbigwLjk1LCB3eCkpO1xuICAgICAgbm9kZS55ID0gTWF0aC5tYXgoMC4xMCwgTWF0aC5taW4oMC45MCwgd3kpKTtcbiAgICAgIGRyYWdQcmV2aWV3LnggPSBub2RlLng7XG4gICAgICBkcmFnUHJldmlldy55ID0gbm9kZS55O1xuICAgIH1cbiAgfVxufSk7XG5cbmZ1bmN0aW9uIGZpbmlzaERyYWcoKTogdm9pZCB7XG4gIGlmICghZHJhZ1ByZXZpZXcgfHwgIWRyYWdQcmV2aWV3LmFjdGl2ZSkgcmV0dXJuO1xuICBpZiAoZHJhZ1ByZXZpZXcubW9kZSA9PT0gJ2NyZWF0ZScpIHtcbiAgICBzaW0ucGxhY2VOb2RlKGRyYWdQcmV2aWV3LngsIGRyYWdQcmV2aWV3LnksIGRyYWdQcmV2aWV3LmFuZ2xlKTtcbiAgfVxuICBkcmFnUHJldmlldyA9IG51bGw7XG4gIGRyYWdOb2RlSWQgPSBudWxsO1xufVxuXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZmluaXNoRHJhZyk7XG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGZpbmlzaERyYWcpO1xuXG4vLyBLZXlib2FyZCBzaG9ydGN1dHNcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gIGlmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCBzaW0uc2NyZWVuID09PSAndmljdG9yeScgfHwgc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0UnVuKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChldi5rZXkgPT09ICcgJyAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0udG9nZ2xlUGF1c2UoKTtcbiAgICB9XG4gIH0gZWxzZSBpZiAoZXYua2V5ID09PSAndCcgfHwgZXYua2V5ID09PSAnVCcpIHtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSBzaW0udG9nZ2xlU2F0ZWxsaXRlKCk7XG4gIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnbScgfHwgZXYua2V5ID09PSAnTScpIHtcbiAgICB2b2lkIGF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRGVsZXRlJyB8fCBldi5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzaW0uc2VsZWN0ZWROb2RlSWQgIT09IG51bGwpIHtcbiAgICAgIHNpbS5yZW1vdmVOb2RlKHNpbS5zZWxlY3RlZE5vZGVJZCk7XG4gICAgfVxuICB9XG59KTtcblxuLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0IChvcHRpb25hbCBjdXJzb3IgJiBxdWljayBhY3Rpb25zKVxubGV0IHByZXZHYW1lcGFkQSA9IGZhbHNlO1xubGV0IHByZXZHYW1lcGFkWSA9IGZhbHNlO1xuZnVuY3Rpb24gcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgaWYgKCFwYWRzKSByZXR1cm47XG4gIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gIGlmICghcGFkKSByZXR1cm47XG4gIGNvbnN0IGF4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1swXSA6IDA7XG4gIGNvbnN0IGF5ID0gTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1sxXSA6IDA7XG4gIHBvaW50ZXJXb3JsZC54ID0gTWF0aC5tYXgoMC4wNSwgTWF0aC5taW4oMC45NSwgcG9pbnRlcldvcmxkLnggKyBheCAqIGR0ICogMC40NSkpO1xuICBwb2ludGVyV29ybGQueSA9IE1hdGgubWF4KDAuMTAsIE1hdGgubWluKDAuOTAsIHBvaW50ZXJXb3JsZC55ICsgYXkgKiBkdCAqIDAuNDUpKTtcblxuICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gIGNvbnN0IGJ0blkgPSBCb29sZWFuKHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcbiAgaWYgKGJ0bkEgJiYgIXByZXZHYW1lcGFkQSkge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHN0YXJ0UnVuKCk7XG4gICAgZWxzZSBzaW0ucGxhY2VOb2RlKHBvaW50ZXJXb3JsZC54LCBwb2ludGVyV29ybGQueSwgTWF0aC5QSSAqIDAuOSk7XG4gIH1cbiAgaWYgKGJ0blkgJiYgIXByZXZHYW1lcGFkWSAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBzaW0udG9nZ2xlU2F0ZWxsaXRlKCk7XG4gIH1cbiAgcHJldkdhbWVwYWRBID0gYnRuQTtcbiAgcHJldkdhbWVwYWRZID0gYnRuWTtcbn1cblxuZnVuY3Rpb24gc3luY0h1ZChzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICBodWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3ZpY3RvcnknICYmIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgIGVsRXFWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmVxdWlsaWJyaXVtfSVgO1xuICAgIGVsRXFCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLmVxdWlsaWJyaXVtfSVgO1xuICAgIGVsQmlvVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC5iaW9zcGhlcmV9JWA7XG4gICAgZWxCaW9CYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLmJpb3NwaGVyZX0lYDtcbiAgICBlbEJpb0Jhci5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzbmFwLmJpb3NwaGVyZSA8IDMwKTtcbiAgICBlbEFxaVZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWlyUXVhbGl0eX0lYDtcbiAgICBlbEFxaUJhci5zdHlsZS53aWR0aCA9IGAke3NuYXAuYWlyUXVhbGl0eX0lYDtcbiAgICBlbEFxaUJhci5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzbmFwLmFpclF1YWxpdHkgPCAzNSk7XG5cbiAgICBlbEN5Y2xlLnRleHRDb250ZW50ID0gYENZQ0xFICR7c25hcC5jeWNsZX0vJHtzbmFwLm1heEN5Y2xlc31gO1xuICAgIGVsRW5lcmd5LnRleHRDb250ZW50ID0gYFx1MjZBMSAke3NuYXAuZW5lcmd5fWA7XG4gICAgZWxTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9IFBUU2A7XG4gICAgZWxOb2Rlcy50ZXh0Q29udGVudCA9IGBOT0RFUyAke3NuYXAubm9kZUNvdW50fS8ke3NuYXAubWF4Tm9kZXN9YDtcbiAgICBlbEhpbnQudGV4dENvbnRlbnQgPSBzbmFwLmhpbnRUZXh0O1xuXG4gICAgYnRuVGhlcm1hbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNhdGVsbGl0ZVZpZXcpO1xuICAgIGVsVGhlcm1hbExlZ2VuZC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc25hcC5zYXRlbGxpdGVWaWV3KTtcbiAgICBidG5TcGVlZC50ZXh0Q29udGVudCA9IGAke3NuYXAuc3BlZWR9WGA7XG4gICAgYnRuUGF1c2UudGV4dENvbnRlbnQgPSBzbmFwLnBhdXNlZCA/ICdSRVNVTUUnIDogJ1BBVVNFJztcbiAgICBidG5EZWxOb2RlLmRpc2FibGVkID0gc25hcC5zZWxlY3RlZE5vZGVJZCA9PT0gbnVsbDtcbiAgICBidG5NdXRlLnRleHRDb250ZW50ID0gc25hcC5tdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8gT04nO1xuICB9XG5cbiAgaWYgKChzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSAmJiBsYXN0U2NyZWVuICE9PSBzbmFwLnNjcmVlbikge1xuICAgIGVsRW5kRXllYnJvdy50ZXh0Q29udGVudCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgPyAnUGxhbmV0YXJ5IEVxdWlsaWJyaXVtJyA6ICdBdG1vc3BoZXJpYyBBbGVydCc7XG4gICAgZWxFbmRUaXRsZS50ZXh0Q29udGVudCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgPyAnQVRMQVMgQ09NUExFVEUnIDogJ0VDT1NZU1RFTSBDT0xMQVBTRSc7XG4gICAgZWxFbmRSZWFzb24udGV4dENvbnRlbnQgPSBzbmFwLmVuZFJlYXNvbjtcbiAgICBlbFN0YXRTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcbiAgICBlbFN0YXRCZXN0LnRleHRDb250ZW50ID0gYCR7c25hcC5oaWdoU2NvcmV9YDtcbiAgICBlbFN0YXRBbWF6b24udGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0YXRzLmFtYXpvbkRlbGl2ZXJpZXN9YDtcbiAgICBlbFN0YXRCbG9vbXMudGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0YXRzLmFsZ2FsQmxvb21zfWA7XG4gICAgZWxTdGF0Q2xvdWRzLnRleHRDb250ZW50ID0gYCR7c25hcC5zdGF0cy5jbG91ZHNTZWVkZWR9YDtcbiAgICBlbFN0YXRBc2gudGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0YXRzLmFzaERpc3BlcnNlZH1gO1xuXG4gICAgaWYgKHNuYXAuaGlnaFNjb3JlID4gbGFzdFNhdmVkSGlnaCkge1xuICAgICAgbGFzdFNhdmVkSGlnaCA9IHNuYXAuaGlnaFNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIGxhc3RTYXZlZEhpZ2gpO1xuICAgIH1cbiAgfVxuICBsYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG59XG5cbi8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAmIHBmLXBsYXl0ZXN0XG5jb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBnZXQgc3RhdGUoKSB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRIdWRTbmFwc2hvdCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNuYXAuYmlvc3BoZXJlIC8gMzQpKSxcbiAgICAgIGVxdWlsaWJyaXVtOiBzbmFwLmVxdWlsaWJyaXVtLFxuICAgICAgYmlvc3BoZXJlOiBzbmFwLmJpb3NwaGVyZSxcbiAgICAgIGFpclF1YWxpdHk6IHNuYXAuYWlyUXVhbGl0eSxcbiAgICAgIGVuZXJneTogc25hcC5lbmVyZ3ksXG4gICAgICBjeWNsZTogc25hcC5jeWNsZSxcbiAgICAgIG5vZGVDb3VudDogc25hcC5ub2RlQ291bnQsXG4gICAgICBzYXRlbGxpdGVWaWV3OiBzbmFwLnNhdGVsbGl0ZVZpZXcsXG4gICAgICBwYXVzZWQ6IHNuYXAucGF1c2VkLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQocG9pbnRlcldvcmxkLnggKiAxMDAwKSAvIDEwMDAsIHk6IE1hdGgucm91bmQocG9pbnRlcldvcmxkLnkgKiAxMDAwKSAvIDEwMDAgfSxcbiAgICB9O1xuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgc2ltLnNpbVNlY29uZHMoc2Vjb25kcyk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSwgZHJhZ1ByZXZpZXcpO1xuICAgIHN5bmNIdWQoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuICB9LFxuICBwYXVzZSgpIHtcbiAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICBzeW5jSHVkKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICBzeW5jSHVkKHNpbS5nZXRIdWRTbmFwc2hvdCgpKTtcbiAgfSxcbiAgdG9nZ2xlU2F0ZWxsaXRlKCkge1xuICAgIHNpbS50b2dnbGVTYXRlbGxpdGUoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2ltLCBkcmFnUHJldmlldyk7XG4gICAgc3luY0h1ZChzaW0uZ2V0SHVkU25hcHNob3QoKSk7XG4gIH0sXG4gIHN0YXJ0R2FtZSgpIHtcbiAgICBzdGFydFJ1bigpO1xuICB9LFxufTtcbndpbmRvdy5nYW1lID0gZ2FtZUhhbmRsZTtcblxuLy8gTWFpbiA2MEh6IGFuaW1hdGlvbiBsb29wXG5sZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbmZ1bmN0aW9uIGxvb3Aobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRpbWUpIC8gMTAwMCwgMC4wNSk7XG4gIGxhc3RUaW1lID0gbm93O1xuXG4gIHBvbGxHYW1lcGFkKGR0KTtcbiAgc2ltLnN0ZXAoZHQpO1xuICByZW5kZXJlci5yZW5kZXIoc2ltLCBkcmFnUHJldmlldyk7XG4gIHN5bmNIdWQoc2ltLmdldEh1ZFNuYXBzaG90KCkpO1xuXG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cbnJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FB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QSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQzdCLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxLQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVUsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsTUFDN0IsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLEtBQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFLO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sVUFBVSxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUM3QixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsUUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsS0FBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixVQUFVLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQzdCLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVUsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDN0IsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxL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SUFDOUI7QUFBQSxJQUNBLFNBQVM7QUFDUCxVQUFJLFNBQVM7QUFDYixjQUFRLElBQUksZUFBZSxDQUFDO0FBQUEsSUFDOUI7QUFBQSxJQUNBLGtCQUFrQjtBQUNoQixVQUFJLGdCQUFnQjtBQUNwQixlQUFTLE9BQU8sS0FBSyxXQUFXO0FBQ2hDLGNBQVEsSUFBSSxlQUFlLENBQUM7QUFBQSxJQUM5QjtBQUFBLElBQ0EsWUFBWTtBQUNWLGVBQVM7QUFBQSxJQUNYO0FBQUEsRUFDRjtBQUNBLFNBQU8sT0FBTztBQUdkLE1BQUksV0FBVyxZQUFZLElBQUk7QUFDL0IsV0FBUyxLQUFLLEtBQW1CO0FBQy9CLFVBQU0sS0FBSyxLQUFLLEtBQUssTUFBTSxZQUFZLEtBQU0sSUFBSTtBQUNqRCxlQUFXO0FBRVgsZ0JBQVksRUFBRTtBQUNkLFFBQUksS0FBSyxFQUFFO0FBQ1gsYUFBUyxPQUFPLEtBQUssV0FBVztBQUNoQyxZQUFRLElBQUksZUFBZSxDQUFDO0FBRTVCLDBCQUFzQixJQUFJO0FBQUEsRUFDNUI7QUFDQSx3QkFBc0IsSUFBSTsiLAogICJuYW1lcyI6IFsiY2FudmFzIiwgInNpbSIsICJkcmFnUHJldmlldyIsICJhdWRpbyJdCn0K
