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
  var AuroraAudio = class {
    manager;
    initialized = false;
    loaded = false;
    // Continuous reactive synth nodes (attached to manager.context -> manager.sfxGain)
    windNoiseGain = null;
    windFilter = null;
    droneOsc = null;
    droneGain = null;
    harmonicOsc = null;
    harmonicGain = null;
    lastChimeTime = 0;
    lastDeflectTime = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.65,
        muteStorageKey: "aurora_shield_muted",
        defaultSfxMinGapMs: 45
      });
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (!next && this.initialized) {
        this.ensureBgmPlaying();
      }
      return next;
    }
    unlockAndStart() {
      this.manager.unlock();
      if (!this.initialized) {
        this.initialized = true;
        this.setupReactiveSynths();
        void this.loadBgm();
      } else {
        this.ensureBgmPlaying();
      }
    }
    async loadBgm() {
      try {
        const result = await this.manager.load({
          bgm: "assets/audio/aurora_bgm.mp3"
        });
        if (result.loaded.includes("bgm")) {
          this.loaded = true;
          this.ensureBgmPlaying();
        }
      } catch {
      }
    }
    ensureBgmPlaying() {
      if (this.loaded && !this.manager.isMuted()) {
        this.manager.playBgm("bgm", { loop: true, volume: 0.45, fadeMs: 1200 });
      }
    }
    setupReactiveSynths() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain) return;
      try {
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.015) * 0.6;
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuffer;
        noiseSrc.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 220;
        filter.Q.value = 1.6;
        const windGain = ctx.createGain();
        windGain.gain.value = 0;
        noiseSrc.connect(filter);
        filter.connect(windGain);
        windGain.connect(sfxGain);
        noiseSrc.start();
        this.windFilter = filter;
        this.windNoiseGain = windGain;
        const drone = ctx.createOscillator();
        drone.type = "sine";
        drone.frequency.value = 110;
        const droneGain = ctx.createGain();
        droneGain.gain.value = 0;
        drone.connect(droneGain);
        droneGain.connect(sfxGain);
        drone.start();
        this.droneOsc = drone;
        this.droneGain = droneGain;
        const harmonic = ctx.createOscillator();
        harmonic.type = "triangle";
        harmonic.frequency.value = 330;
        const harmonicGain = ctx.createGain();
        harmonicGain.gain.value = 0;
        harmonic.connect(harmonicGain);
        harmonicGain.connect(sfxGain);
        harmonic.start();
        this.harmonicOsc = harmonic;
        this.harmonicGain = harmonicGain;
      } catch {
      }
    }
    updateContinuous(active, stormStrength, dipoleTilt, resonanceQuality, species) {
      const ctx = this.manager.context;
      if (!ctx || !this.windNoiseGain || !this.windFilter || !this.droneOsc || !this.droneGain || !this.harmonicOsc || !this.harmonicGain) {
        return;
      }
      const now = ctx.currentTime;
      const normStorm = Math.max(0, Math.min(1, stormStrength / 100));
      if (!active || this.manager.isMuted()) {
        this.windNoiseGain.gain.setTargetAtTime(0, now, 0.15);
        this.droneGain.gain.setTargetAtTime(0, now, 0.15);
        this.harmonicGain.gain.setTargetAtTime(0, now, 0.15);
        return;
      }
      this.windFilter.frequency.setTargetAtTime(160 + normStorm * 620, now, 0.12);
      this.windNoiseGain.gain.setTargetAtTime(0.025 + normStorm * 0.09, now, 0.12);
      const baseFreq = species === "O_HIGH" ? 146.83 : species === "O_MID" ? 130.81 : 164.81;
      const tiltFactor = 1 + dipoleTilt / 45 * 0.12;
      this.droneOsc.frequency.setTargetAtTime(baseFreq * tiltFactor, now, 0.08);
      this.droneGain.gain.setTargetAtTime(0.025 + resonanceQuality * 0.045, now, 0.1);
      this.harmonicOsc.frequency.setTargetAtTime(baseFreq * 2.996 * tiltFactor, now, 0.08);
      this.harmonicGain.gain.setTargetAtTime(Math.max(0, resonanceQuality - 0.35) * 0.055, now, 0.12);
    }
    playSpeciesSelect(species) {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = species === "O_HIGH" ? [587.33, 880] : species === "O_MID" ? [523.25, 783.99] : [659.25, 987.77];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(1e-4, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.055 + 0.018);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * 0.055 + 0.38);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.4);
      });
    }
    playAuroraChime(species) {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastChimeTime < 0.35) return;
      this.lastChimeTime = now;
      const scale = species === "O_HIGH" ? [587.33, 739.99, 880, 1174.66] : species === "O_MID" ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 783.99, 987.77, 1318.51];
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.55);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.65);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.68);
    }
    playSubstormAlert() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(660, t + 0.12);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.15);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.16);
      }
    }
    playDensityShift() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.5);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.55);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.58);
    }
    playEchoPulse(success) {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = success === false ? "sawtooth" : "sine";
      const startFreq = success === true ? 740 : success === false ? 190 : 480;
      const endFreq = success === true ? 1108.73 : success === false ? 110 : 320;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.28);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(success === false ? 0.12 : 0.1, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.34);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    }
    playShieldBreach() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastDeflectTime < 0.22) return;
      this.lastDeflectTime = now;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.2);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.22);
    }
    playShiftComplete() {
      const ctx = this.manager.context;
      const sfxGain = this.manager.sfxGain;
      if (!ctx || !sfxGain || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.11, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.95);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 1);
      });
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/types.ts
  var GAS_SPECIES = {
    O_HIGH: {
      id: "O_HIGH",
      shortLabel: "O* HIGH",
      name: "Excited Oxygen (High)",
      altitudeLabel: "> 200 km",
      wavelengthNm: "630.0 nm",
      primaryColor: "#ff3b6b",
      secondaryColor: "#ff7b54",
      glowColor: "rgba(255, 59, 107, 0.55)",
      rgb: [255, 59, 107],
      rgb2: [255, 118, 92],
      shellRadiusScale: 1.44,
      keyHint: "1"
    },
    O_MID: {
      id: "O_MID",
      shortLabel: "O MID",
      name: "Oxygen (Mid)",
      altitudeLabel: "100\u2013200 km",
      wavelengthNm: "557.7 nm",
      primaryColor: "#18f2a2",
      secondaryColor: "#2be4ff",
      glowColor: "rgba(24, 242, 162, 0.55)",
      rgb: [24, 242, 162],
      rgb2: [43, 228, 255],
      shellRadiusScale: 1.28,
      keyHint: "2"
    },
    N2_LOW: {
      id: "N2_LOW",
      shortLabel: "N\u2082 LOW",
      name: "Nitrogen (Low)",
      altitudeLabel: "< 100 km",
      wavelengthNm: "427.8 nm",
      primaryColor: "#c04dff",
      secondaryColor: "#5c7cff",
      glowColor: "rgba(192, 77, 255, 0.55)",
      rgb: [192, 77, 255],
      rgb2: [92, 124, 255],
      shellRadiusScale: 1.14,
      keyHint: "3"
    }
  };
  var GAS_SPECIES_ORDER = ["O_HIGH", "O_MID", "N2_LOW"];
  var SHIFTS = [
    {
      index: 1,
      title: "SHIFT 01 \xB7 QUIET POLAR NIGHT",
      subtitle: "Align dipole tilt & match Oxygen (100\u2013200 km) emerald glow",
      goalHarmony: 100,
      baseStormTarget: 42,
      solarPressure: 36,
      allowedEvents: ["density_shift"],
      eventInterval: 13,
      initialSpecies: "O_MID",
      initialTiltTarget: 8
    },
    {
      index: 2,
      title: "SHIFT 02 \xB7 ATMOSPHERIC DENSITY WAVE",
      subtitle: "Upper-air resistance warps curtains \u2014 shift gas bands to match",
      goalHarmony: 140,
      baseStormTarget: 56,
      solarPressure: 52,
      allowedEvents: ["density_shift", "substorm"],
      eventInterval: 10.5,
      initialSpecies: "O_HIGH",
      initialTiltTarget: -14
    },
    {
      index: 3,
      title: "SHIFT 03 \xB7 GEOMAGNETIC SUBSTORM",
      subtitle: "Track dancing polar auroral spikes with rapid dipole tilt",
      goalHarmony: 175,
      baseStormTarget: 68,
      solarPressure: 66,
      allowedEvents: ["substorm", "density_shift"],
      eventInterval: 8.5,
      initialSpecies: "N2_LOW",
      initialTiltTarget: 18
    },
    {
      index: 4,
      title: "SHIFT 04 \xB7 RESONANCE ECHOES",
      subtitle: "Counter-tune delayed field-line energy bounces before impact",
      goalHarmony: 210,
      baseStormTarget: 76,
      solarPressure: 75,
      allowedEvents: ["resonance_echo", "substorm", "density_shift"],
      eventInterval: 7.5,
      initialSpecies: "O_MID",
      initialTiltTarget: -22
    },
    {
      index: 5,
      title: "SHIFT 05 \xB7 CARRINGTON SUPERSTORM",
      subtitle: "Deflect extreme solar plasma & weave a multi-band polar symphony",
      goalHarmony: 260,
      baseStormTarget: 86,
      solarPressure: 88,
      allowedEvents: ["substorm", "density_shift", "resonance_echo"],
      eventInterval: 6.2,
      initialSpecies: "O_HIGH",
      initialTiltTarget: 24
    }
  ];

  // src/renderer.ts
  var AuroraRenderer = class {
    canvas;
    ctx;
    scopeCanvas = null;
    scopeCtx = null;
    stars = [];
    metrics = {
      width: 1280,
      height: 720,
      earthX: 780,
      earthY: 320,
      earthR: 82,
      scale: 600
    };
    constructor(canvas, scopeCanvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      if (scopeCanvas) {
        this.scopeCanvas = scopeCanvas;
        this.scopeCtx = scopeCanvas.getContext("2d");
      }
      this.initStars();
      this.resize();
    }
    initStars() {
      this.stars = [];
      for (let i = 0; i < 150; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.5 + Math.random() * 1.4,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.8 + Math.random() * 2.2,
          alpha: 0.25 + Math.random() * 0.65
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(320, window.innerWidth);
      const height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isCompact = height < 520 || width < 680;
      const topPad = isCompact ? 56 : 74;
      const bottomPad = isCompact ? 116 : 138;
      const usableH = Math.max(180, height - topPad - bottomPad);
      const centerY = topPad + usableH * 0.52;
      const scale = Math.min(width * 0.52, usableH * 0.94);
      const earthX = width * (width < 640 ? 0.58 : 0.61);
      const earthR = Math.max(38, Math.min(92, scale * 0.165));
      this.metrics = {
        width,
        height,
        earthX,
        earthY: centerY,
        earthR,
        scale
      };
      if (this.scopeCanvas && this.scopeCtx) {
        const rect = this.scopeCanvas.getBoundingClientRect();
        const sw = Math.max(120, Math.round(rect.width || 180));
        const sh = Math.max(44, Math.round(rect.height || 58));
        this.scopeCanvas.width = Math.round(sw * dpr);
        this.scopeCanvas.height = Math.round(sh * dpr);
        this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    /** Maps normalized simulation coords (-1..+1) to screen pixels */
    worldToScreen(wx, wy) {
      const { earthX, earthY, scale } = this.metrics;
      return {
        x: earthX + (wx - 0.22) * scale,
        y: earthY + wy * scale
      };
    }
    render(state) {
      const ctx = this.ctx;
      const { width, height } = this.metrics;
      ctx.save();
      this.drawBackdrop(ctx, width, height, state);
      this.drawSkyAuroraCurtain(ctx, width, height, state);
      this.drawSolarCorona(ctx, width, height, state);
      this.drawMagnetosphere(ctx, state);
      this.drawDensityShiftWaves(ctx, state);
      this.drawSolarParticles(ctx, state);
      this.drawPolarAuroras(ctx, state);
      this.drawEarthAndShells(ctx, state);
      this.drawSatellites(ctx, state);
      this.drawResonanceEchoes(ctx, state);
      this.drawTiltDial(ctx, state);
      this.drawCallouts(ctx, state);
      ctx.restore();
      this.renderOscilloscope(state);
    }
    drawBackdrop(ctx, w, h, state) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#040712");
      bg.addColorStop(0.45, "#070f21");
      bg.addColorStop(1, "#091529");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.strokeStyle = "rgba(43, 228, 255, 0.045)";
      ctx.lineWidth = 1;
      const gridStep = 64;
      for (let x = 0; x < w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const { earthX, earthY, earthR } = this.metrics;
      ctx.strokeStyle = "rgba(43, 228, 255, 0.06)";
      ctx.setLineDash([4, 8]);
      for (const mult of [2.1, 3.2, 4.4]) {
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR * mult, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      for (const st of this.stars) {
        const tw = 0.55 + 0.45 * Math.sin(state.time * st.twinkleSpeed + st.twinklePhase);
        ctx.fillStyle = `rgba(215, 236, 255, ${(st.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawSkyAuroraCurtain(ctx, w, h, state) {
      const spec = GAS_SPECIES[state.species];
      const [r1, g1, b1] = spec.rgb;
      const [r2, g2, b2] = spec.rgb2;
      const intensity = 0.22 + state.resonanceQuality * 0.55 + state.auroraSurge * 0.35;
      const warp = state.densityShift.active ? state.densityShift.warpIntensity : 0;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ribbonCount = 3;
      for (let layer = 0; layer < ribbonCount; layer++) {
        const baseY = h * (0.17 + layer * 0.065);
        const curtainH = h * (0.24 + state.resonanceQuality * 0.11);
        const segments = 52;
        ctx.beginPath();
        for (let i = 0; i < segments; i++) {
          const t0 = i / segments;
          const t1 = (i + 1) / segments;
          const x0 = w * (0.02 + t0 * 0.96);
          const x1 = w * (0.02 + t1 * 0.96);
          const wave0 = Math.sin(t0 * 5.4 + state.time * (0.72 + layer * 0.22) + state.dipoleTilt * 0.035 + layer * 1.1) * (26 + warp * 28) + Math.cos(t0 * 11.2 - state.time * 1.1 + layer) * (9 + warp * 15);
          const wave1 = Math.sin(t1 * 5.4 + state.time * (0.72 + layer * 0.22) + state.dipoleTilt * 0.035 + layer * 1.1) * (26 + warp * 28) + Math.cos(t1 * 11.2 - state.time * 1.1 + layer) * (9 + warp * 15);
          const edgeFade = Math.pow(Math.sin(t0 * Math.PI), 0.75);
          const shimmer = 0.62 + 0.38 * Math.sin(t0 * 22 + state.time * 2.6 + layer * 1.7);
          const alpha = edgeFade * shimmer * intensity * (layer === 0 ? 0.42 : layer === 1 ? 0.28 : 0.2);
          const y0 = baseY + wave0;
          const y1 = baseY + wave1;
          if (i === 0) ctx.moveTo(x0, y0 + curtainH * 0.12);
          else ctx.lineTo(x1, y1 + curtainH * 0.12);
          const grad = ctx.createLinearGradient(x0, y0 - curtainH * 0.85, x0, y0 + curtainH * 0.18);
          grad.addColorStop(0, `rgba(${r2}, ${g2}, ${b2}, 0)`);
          grad.addColorStop(0.45, `rgba(${r1}, ${g1}, ${b1}, ${(alpha * 0.82).toFixed(3)})`);
          grad.addColorStop(0.86, `rgba(${r2}, ${g2}, ${b2}, ${(alpha * 1.25).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r1}, ${g1}, ${b1}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x0, y0 + curtainH * 0.16);
          ctx.lineTo(x1, y1 + curtainH * 0.16);
          ctx.lineTo(x1, y1 - curtainH * 0.86);
          ctx.lineTo(x0, y0 - curtainH * 0.86);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawSolarCorona(ctx, _w, h, state) {
      const stormNorm = state.stormStrength / 100;
      const sunX = -80;
      const sunY = this.metrics.earthY;
      const radius = 210 + stormNorm * 140;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const grad = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, radius);
      grad.addColorStop(0, `rgba(255, 224, 130, ${(0.42 + stormNorm * 0.35).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(255, 136, 48, ${(0.24 + stormNorm * 0.28).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(255, 62, 92, ${(0.08 + stormNorm * 0.14).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 50, 80, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, radius + 40, h);
      ctx.restore();
    }
    drawMagnetosphere(ctx, state) {
      const { earthX, earthY, earthR, scale } = this.metrics;
      const stormNorm = state.stormStrength / 100;
      const tiltRad = state.dipoleTilt * Math.PI / 180;
      const bowR = (0.46 - stormNorm * 0.13) * scale;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const shieldRed = state.shieldFlash;
      const bowColor = shieldRed > 0.15 ? `rgba(255, ${Math.round(110 - shieldRed * 50)}, 115, ${(0.5 + shieldRed * 0.4).toFixed(3)})` : `rgba(43, 228, 255, ${(0.35 + state.resonanceQuality * 0.38).toFixed(3)})`;
      ctx.strokeStyle = bowColor;
      ctx.lineWidth = 2.6 + shieldRed * 2;
      ctx.beginPath();
      for (let i = -24; i <= 24; i++) {
        const t = i / 24;
        const angle = Math.PI + t * 1.25;
        const flare = 1 + t * t * 0.75;
        const px = earthX + Math.cos(angle) * bowR * (0.95 - t * t * 0.18);
        const py = earthY + Math.sin(angle) * bowR * flare;
        if (i === -24) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = shieldRed > 0.15 ? `rgba(255, 72, 102, ${(0.22 + shieldRed * 0.25).toFixed(3)})` : "rgba(43, 228, 255, 0.16)";
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.translate(earthX, earthY);
      ctx.rotate(tiltRad);
      const shells = [2.05, 2.75, 3.55, 4.35];
      const dayCompress = 0.88 - stormNorm * 0.24;
      const nightStretch = 1.22 + stormNorm * 0.36;
      for (let sIdx = 0; sIdx < shells.length; sIdx++) {
        const L = earthR * shells[sIdx];
        const alpha = 0.34 - sIdx * 0.055 + state.resonanceQuality * 0.18;
        for (const side of [-1, 1]) {
          const stretch = side === -1 ? dayCompress : nightStretch;
          ctx.strokeStyle = sIdx === 1 ? `rgba(74, 245, 255, ${alpha.toFixed(3)})` : `rgba(34, 198, 232, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = sIdx === 0 ? 1.8 : 1.25;
          ctx.beginPath();
          const steps = 40;
          for (let k = 0; k <= steps; k++) {
            const lat = -Math.PI * 0.44 + k / steps * Math.PI * 0.88;
            const r = L * Math.cos(lat) * Math.cos(lat);
            const x = side * Math.cos(lat) * r * stretch;
            const y = Math.sin(lat) * r;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.strokeStyle = "rgba(130, 250, 255, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 6]);
      for (const pole of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, pole * earthR * 1.05);
        ctx.quadraticCurveTo(
          -earthR * 1.1,
          pole * earthR * 2.2,
          -earthR * 2.6,
          pole * earthR * 2.9
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pole * earthR * 1.05);
        ctx.quadraticCurveTo(
          earthR * 1.6,
          pole * earthR * 2.1,
          earthR * 4.4,
          pole * earthR * 1.4
        );
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawDensityShiftWaves(ctx, state) {
      if (!state.densityShift.active || state.densityShift.warpIntensity <= 0.02) return;
      const { earthX, earthY, earthR } = this.metrics;
      const spec = GAS_SPECIES[state.densityShift.targetSpecies];
      const [r, g, b] = spec.rgb;
      const intensity = state.densityShift.warpIntensity;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let ring = 0; ring < 3; ring++) {
        const baseR = earthR * (1.28 + ring * 0.28);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.28 * intensity).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const a = i / 64 * Math.PI * 2;
          const ripple = Math.sin(a * 6 + state.densityShift.wavePhase + ring * 1.4) * (7 + intensity * 6);
          const px = earthX + Math.cos(a) * (baseR + ripple);
          const py = earthY + Math.sin(a) * (baseR + ripple);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSolarParticles(ctx, state) {
      const spec = GAS_SPECIES[state.species];
      const [ar, ag, ab] = spec.rgb;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of state.particles) {
        const pos = this.worldToScreen(p.x, p.y);
        const fade = Math.min(1, p.life * 4) * Math.max(0, 1 - p.life / p.maxLife);
        if (p.state === "funneled") {
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${(0.85 * fade).toFixed(3)})`;
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, p.size * 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (p.state === "breach") {
          ctx.strokeStyle = `rgba(255, 64, 96, ${(0.9 * fade).toFixed(3)})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(pos.x - p.vx * 18, pos.y - p.vy * 18);
          ctx.stroke();
        } else {
          const alpha = (p.state === "deflected" ? 0.62 : 0.8) * fade;
          ctx.strokeStyle = `hsla(${p.hue.toFixed(0)}, 98%, 62%, ${alpha.toFixed(3)})`;
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(pos.x - p.vx * 22, pos.y - p.vy * 22);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawPolarAuroras(ctx, state) {
      const { earthX, earthY, earthR } = this.metrics;
      const tiltRad = state.dipoleTilt * Math.PI / 180;
      const spec = GAS_SPECIES[state.species];
      const [r1, g1, b1] = spec.rgb;
      const [r2, g2, b2] = spec.rgb2;
      const power = 0.35 + state.resonanceQuality * 0.75 + state.auroraSurge * 0.45;
      const warp = state.densityShift.active ? state.densityShift.warpIntensity : 0;
      ctx.save();
      ctx.translate(earthX, earthY);
      ctx.rotate(tiltRad);
      ctx.globalCompositeOperation = "lighter";
      for (const pole of [-1, 1]) {
        const shellR = earthR * spec.shellRadiusScale;
        const rayCount = 24;
        for (let i = 0; i < rayCount; i++) {
          const u = i / (rayCount - 1) - 0.5;
          const baseAngle = pole * (Math.PI / 2) + u * 1.05;
          const sway = Math.sin(state.time * 2.4 + i * 0.55 + pole) * (0.04 + warp * 0.09);
          const angle = baseAngle + sway;
          const rayLen = earthR * (0.32 + power * 0.42) * (0.7 + 0.3 * Math.sin(state.time * 3.1 + i * 0.9));
          const x0 = Math.cos(angle) * (shellR * 0.86);
          const y0 = Math.sin(angle) * (shellR * 0.86);
          const x1 = Math.cos(angle) * (shellR * 0.86 + rayLen);
          const y1 = Math.sin(angle) * (shellR * 0.86 + rayLen);
          const edgeFade = 1 - Math.abs(u * 2);
          const grad = ctx.createLinearGradient(x0, y0, x1, y1);
          grad.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, ${(0.72 * edgeFade * power).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(${r2}, ${g2}, ${b2}, ${(0.42 * edgeFade * power).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r2}, ${g2}, ${b2}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4.2 + power * 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawEarthAndShells(ctx, state) {
      const { earthX, earthY, earthR } = this.metrics;
      const tiltRad = state.dipoleTilt * Math.PI / 180;
      ctx.save();
      for (const id of GAS_SPECIES_ORDER) {
        const sp = GAS_SPECIES[id];
        const isSelected = state.species === id;
        const isTarget = state.targetSpecies === id && state.screen === "playing";
        const r = earthR * sp.shellRadiusScale;
        ctx.beginPath();
        ctx.arc(earthX, earthY, r, 0, Math.PI * 2);
        if (isSelected) {
          ctx.strokeStyle = sp.primaryColor;
          ctx.lineWidth = 2.6;
          ctx.shadowColor = sp.primaryColor;
          ctx.shadowBlur = 12;
        } else if (isTarget) {
          ctx.strokeStyle = sp.glowColor;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 6]);
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = "rgba(180, 210, 255, 0.13)";
          ctx.lineWidth = 1;
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      }
      ctx.restore();
      ctx.save();
      const globeGrad = ctx.createRadialGradient(
        earthX - earthR * 0.45,
        earthY - earthR * 0.1,
        earthR * 0.1,
        earthX,
        earthY,
        earthR
      );
      globeGrad.addColorStop(0, "#1e5b88");
      globeGrad.addColorStop(0.45, "#0d2647");
      globeGrad.addColorStop(0.85, "#061124");
      globeGrad.addColorStop(1, "#040a18");
      ctx.fillStyle = globeGrad;
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(earthX, earthY);
      ctx.rotate(tiltRad);
      ctx.strokeStyle = "rgba(92, 200, 255, 0.16)";
      ctx.lineWidth = 1;
      for (const lat of [-0.55, 0, 0.55]) {
        ctx.beginPath();
        ctx.moveTo(-earthR, lat * earthR);
        ctx.lineTo(earthR, lat * earthR);
        ctx.stroke();
      }
      for (const lon of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.abs(lon) * earthR + 10, earthR, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(43, 228, 255, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, -earthR * 0.96);
      ctx.lineTo(0, earthR * 0.96);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255, 220, 140, 0.55)";
      const lights = [
        [0.32, -0.45],
        [0.44, -0.32],
        [0.25, -0.58],
        [0.48, 0.12],
        [0.38, 0.36],
        [0.28, 0.52]
      ];
      for (const [lx, ly] of lights) {
        ctx.beginPath();
        ctx.arc(lx * earthR, ly * earthR, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const rimGrad = ctx.createLinearGradient(
        earthX - earthR,
        earthY,
        earthX + earthR,
        earthY
      );
      rimGrad.addColorStop(0, "rgba(110, 232, 255, 0.85)");
      rimGrad.addColorStop(0.35, "rgba(43, 185, 255, 0.35)");
      rimGrad.addColorStop(1, "rgba(35, 90, 175, 0.2)");
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(earthX, earthY);
      ctx.rotate(tiltRad);
      ctx.font = 'bold 11px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#7bf5ff";
      ctx.fillText("N", 0, -earthR * 0.78);
      ctx.fillStyle = "rgba(123, 245, 255, 0.65)";
      ctx.fillText("S", 0, earthR * 0.78);
      ctx.restore();
      ctx.restore();
    }
    drawSatellites(ctx, state) {
      const { earthX, earthY, earthR } = this.metrics;
      ctx.save();
      for (const sat of state.satellites) {
        const r = earthR * sat.radius;
        const sx = earthX + Math.cos(sat.angle) * r;
        const sy = earthY + Math.sin(sat.angle) * r;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sat.angle + Math.PI / 2);
        ctx.fillStyle = sat.damaged > 0.1 ? "#ff5470" : "#4de0ff";
        ctx.fillRect(-7, -1.5, 4.5, 3);
        ctx.fillRect(2.5, -1.5, 4.5, 3);
        ctx.fillStyle = sat.damaged > 0.1 ? "#ffd0d8" : "#e6f7ff";
        ctx.fillRect(-2, -2, 4, 4);
        if (sat.damaged > 0.1) {
          ctx.strokeStyle = `rgba(255, 84, 112, ${sat.damaged.toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 8 + (1 - sat.damaged) * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    drawResonanceEchoes(ctx, state) {
      if (state.echoes.length === 0) return;
      const { earthX, earthY, earthR } = this.metrics;
      const tiltRad = state.dipoleTilt * Math.PI / 180;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const echo of state.echoes) {
        const t = Math.min(1, echo.progress);
        const dist = earthR * (3.8 * (1 - t) + 1.25 * t);
        const angle = tiltRad + (echo.pole === 1 ? -Math.PI * 0.5 : Math.PI * 0.5) - (1 - t) * 0.7;
        const ex = earthX + Math.cos(angle) * dist;
        const ey = earthY + Math.sin(angle) * dist;
        const color = echo.resolved ? echo.success ? "#18f2a2" : "#ff5470" : "#2be4ff";
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, ey, 11 + (1 - t) * 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (!echo.resolved) {
          ctx.font = 'bold 11px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = "#d7f9ff";
          const sign = echo.targetTilt >= 0 ? "+" : "";
          ctx.fillText(`ECHO ${sign}${echo.targetTilt}\xB0`, ex, ey - 18);
        }
      }
      ctx.restore();
    }
    drawTiltDial(ctx, state) {
      if (state.screen !== "playing") return;
      const { earthX, earthY, earthR } = this.metrics;
      const dialR = earthR * 1.92;
      const activeTargetTilt = state.substorm.active ? state.substorm.currentTilt : state.targetTilt;
      const playerAngle = -Math.PI / 2 + state.dipoleTilt * Math.PI / 180;
      const targetAngle = -Math.PI / 2 + activeTargetTilt * Math.PI / 180;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 215, 255, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(earthX, earthY, dialR, -Math.PI / 2 - Math.PI / 4, -Math.PI / 2 + Math.PI / 4);
      ctx.stroke();
      const tx = earthX + Math.cos(targetAngle) * dialR;
      const ty = earthY + Math.sin(targetAngle) * dialR;
      const isSubstorm = state.substorm.active;
      const targetColor = isSubstorm ? "#ffbe3d" : "#18f2a2";
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(targetAngle + Math.PI / 2);
      ctx.fillStyle = targetColor;
      ctx.shadowColor = targetColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-6, -2);
      ctx.lineTo(6, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (isSubstorm) {
        ctx.strokeStyle = "#ffbe3d";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(
          tx,
          ty,
          13,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * state.substorm.stabilizedProgress
        );
        ctx.stroke();
      }
      const px = earthX + Math.cos(playerAngle) * dialR;
      const py = earthY + Math.sin(playerAngle) * dialR;
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#2be4ff";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCallouts(ctx, state) {
      if (state.callouts.length === 0) return;
      ctx.save();
      ctx.font = 'bold 13px "ChakraPetch", sans-serif';
      ctx.textAlign = "center";
      for (const c of state.callouts) {
        const pos = this.worldToScreen(c.x, c.y);
        const alpha = Math.min(1, c.age * 5) * Math.max(0, 1 - c.age / c.maxAge);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(4, 9, 22, 0.72)";
        const w = ctx.measureText(c.text).width + 18;
        ctx.fillRect(pos.x - w / 2, pos.y - 12, w, 22);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, pos.x, pos.y + 3);
      }
      ctx.restore();
    }
    renderOscilloscope(state) {
      const ctx = this.scopeCtx;
      const canvas = this.scopeCanvas;
      if (!ctx || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(4, 10, 24, 0.85)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(43, 228, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      const target = state.waveHistoryTarget;
      const player = state.waveHistoryPlayer;
      if (target.length < 2) return;
      ctx.save();
      ctx.strokeStyle = state.substorm.active ? "rgba(255, 190, 61, 0.75)" : "rgba(180, 230, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < target.length; i++) {
        const x = i / (target.length - 1) * w;
        const y = h / 2 - target[i] * (h * 0.4);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const spec = GAS_SPECIES[state.species];
      ctx.strokeStyle = spec.primaryColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = spec.primaryColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i < player.length; i++) {
        const x = i / (player.length - 1) * w;
        const y = h / 2 - player[i] * (h * 0.4);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/simulation.ts
  var WAVE_SAMPLES = 72;
  var MAX_PARTICLES = 210;
  var AuroraSimulation = class {
    state;
    callbacks;
    nextEchoId = 1;
    nextCalloutId = 1;
    waveSampleAccum = 0;
    spawnAccum = 0;
    chimeCooldown = 0;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.state = this.createInitialState("title", "mission", 0);
    }
    createInitialState(screen, mode, bestScore) {
      const shift = SHIFTS[0];
      return {
        screen,
        mode,
        paused: false,
        time: 0,
        stormStrength: 45,
        dipoleTilt: 6,
        species: "O_MID",
        targetTilt: shift.initialTiltTarget,
        targetStrength: shift.baseStormTarget,
        targetSpecies: shift.initialSpecies,
        shieldIntegrity: 100,
        harmony: 0,
        harmonyGoal: shift.goalHarmony,
        score: 0,
        bestScore,
        resonanceQuality: 0.72,
        streak: 0,
        shiftIndex: 1,
        shiftBannerTimer: 0,
        shiftBannerText: shift.title,
        substorm: {
          active: false,
          timer: 0,
          duration: 7,
          baseTilt: 0,
          amplitude: 22,
          frequency: 1.35,
          phase: 0,
          currentTilt: 0,
          stabilizedProgress: 0
        },
        densityShift: {
          active: false,
          timer: 0,
          duration: 9,
          warpIntensity: 0,
          targetSpecies: "O_MID",
          wavePhase: 0
        },
        echoes: [],
        nextEventTimer: 6.5,
        shieldFlash: 0,
        auroraSurge: 0,
        deflectedCount: 0,
        auroraElectrons: 0,
        satellites: [
          { angle: 0.4, radius: 1.56, speed: 0.34, damaged: 0 },
          { angle: 2.5, radius: 1.72, speed: -0.26, damaged: 0 },
          { angle: 4.3, radius: 1.62, speed: 0.29, damaged: 0 }
        ],
        particles: [],
        callouts: [],
        waveHistoryTarget: Array.from(
          { length: WAVE_SAMPLES },
          (_, i) => Math.sin(i / WAVE_SAMPLES * Math.PI * 5) * 0.58
        ),
        waveHistoryPlayer: Array.from(
          { length: WAVE_SAMPLES },
          (_, i) => Math.sin(i / WAVE_SAMPLES * Math.PI * 5 + 0.1) * 0.56
        )
      };
    }
    getCurrentShift() {
      const idx = Math.max(0, Math.min(SHIFTS.length - 1, this.state.shiftIndex - 1));
      return SHIFTS[idx];
    }
    start(mode = "mission") {
      const best = this.state.bestScore;
      this.state = this.createInitialState("playing", mode, best);
      const shift = SHIFTS[0];
      this.state.shiftBannerText = mode === "sandbox" ? "SANDBOX \xB7 FREE POLAR TUNING" : shift.title;
      this.state.shiftBannerTimer = 2.8;
      for (let i = 0; i < 65; i++) {
        this.spawnParticle(true);
      }
    }
    setMode(mode) {
      this.state.mode = mode;
      if (mode === "sandbox") {
        this.state.shieldIntegrity = 100;
        this.state.shiftBannerText = "SANDBOX \xB7 FREE POLAR TUNING";
        this.state.shiftBannerTimer = 2.4;
      } else {
        const shift = this.getCurrentShift();
        this.state.shiftBannerText = shift.title;
        this.state.shiftBannerTimer = 2.4;
      }
    }
    setStormStrength(val) {
      this.state.stormStrength = Math.max(0, Math.min(100, val));
    }
    setDipoleTilt(deg) {
      this.state.dipoleTilt = Math.max(-45, Math.min(45, deg));
    }
    setSpecies(species) {
      this.state.species = species;
    }
    setBestScore(best) {
      if (best > this.state.bestScore) {
        this.state.bestScore = best;
      }
    }
    addCallout(text, color, x = 0.25, y = -0.25) {
      this.state.callouts.push({
        id: this.nextCalloutId++,
        text,
        color,
        x,
        y,
        age: 0,
        maxAge: 1.7
      });
      if (this.state.callouts.length > 8) {
        this.state.callouts.shift();
      }
    }
    triggerEvent(kind) {
      const s = this.state;
      if (kind === "substorm") {
        const baseTilt = (Math.random() * 2 - 1) * 18;
        s.substorm = {
          active: true,
          timer: 0,
          duration: 7.5,
          baseTilt,
          amplitude: 16 + s.shiftIndex * 2.5,
          frequency: 1.15 + s.shiftIndex * 0.14,
          phase: Math.random() * Math.PI * 2,
          currentTilt: baseTilt,
          stabilizedProgress: 0
        };
        this.addCallout("SUBSTORM SPIKE \xB7 TRACK TILT!", "#ffbe3d", 0.26, -0.34);
        this.callbacks.onSubstormStart?.();
      } else if (kind === "density_shift") {
        const otherSpecies = GAS_SPECIES_ORDER.filter((id) => id !== s.targetSpecies);
        const nextSpecies = otherSpecies[Math.floor(Math.random() * otherSpecies.length)];
        s.targetSpecies = nextSpecies;
        s.densityShift = {
          active: true,
          timer: 0,
          duration: 9.5,
          warpIntensity: 0.9,
          targetSpecies: nextSpecies,
          wavePhase: 0
        };
        const spec = GAS_SPECIES[nextSpecies];
        this.addCallout(`DENSITY SHIFT \xB7 MATCH ${spec.shortLabel}`, spec.primaryColor, 0.22, -0.28);
        this.callbacks.onDensityShiftStart?.();
      } else if (kind === "resonance_echo") {
        const counterTilt = Math.max(
          -38,
          Math.min(38, Math.round((Math.random() * 2 - 1) * 32))
        );
        const counterStrength = Math.max(
          25,
          Math.min(92, Math.round(35 + Math.random() * 52))
        );
        s.echoes.push({
          id: this.nextEchoId++,
          progress: 0,
          duration: 4.8,
          targetTilt: counterTilt,
          targetStrength: counterStrength,
          resolved: false,
          success: false,
          pole: Math.random() < 0.5 ? 1 : -1
        });
        this.addCallout(
          `RESONANCE ECHO \xB7 TILT ${counterTilt > 0 ? "+" : ""}${counterTilt}\xB0`,
          "#2be4ff",
          0.18,
          0.3
        );
        this.callbacks.onEchoSpawn?.();
      }
    }
    step(rawDt) {
      const dt = Math.min(0.05, Math.max(0, rawDt));
      if (dt <= 0) return;
      const s = this.state;
      if (s.paused) return;
      s.time += dt;
      s.shieldFlash = Math.max(0, s.shieldFlash - dt * 2.2);
      s.auroraSurge = Math.max(0, s.auroraSurge - dt * 1.4);
      if (s.shiftBannerTimer > 0) {
        s.shiftBannerTimer = Math.max(0, s.shiftBannerTimer - dt);
      }
      if (this.chimeCooldown > 0) {
        this.chimeCooldown = Math.max(0, this.chimeCooldown - dt);
      }
      for (const sat of s.satellites) {
        sat.angle += sat.speed * dt;
        sat.damaged = Math.max(0, sat.damaged - dt * 1.8);
      }
      for (let i = s.callouts.length - 1; i >= 0; i--) {
        const c = s.callouts[i];
        c.age += dt;
        c.y -= dt * 0.045;
        if (c.age >= c.maxAge) {
          s.callouts.splice(i, 1);
        }
      }
      if (s.screen !== "playing") {
        s.dipoleTilt = Math.sin(s.time * 0.45) * 14;
        s.stormStrength = 48 + Math.sin(s.time * 0.32) * 16;
        s.resonanceQuality = 0.85;
        this.updateParticles(dt, true);
        this.updateOscilloscopeHistory(dt);
        return;
      }
      const shift = this.getCurrentShift();
      this.updateEvents(dt, shift);
      const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
      const tiltError = Math.abs(s.dipoleTilt - activeTargetTilt);
      const tiltScore = Math.max(0, 1 - tiltError / 28);
      const strengthError = Math.abs(s.stormStrength - s.targetStrength);
      const strengthScore = Math.max(0, 1 - strengthError / 36);
      const speciesMatch = s.species === s.targetSpecies ? 1 : 0.18;
      const instantResonance = (tiltScore * 0.44 + strengthScore * 0.28 + speciesMatch * 0.28) * (s.species === s.targetSpecies ? 1 : 0.72);
      s.resonanceQuality += (instantResonance - s.resonanceQuality) * Math.min(1, dt * 6);
      if (s.substorm.active) {
        if (tiltError < 11) {
          s.substorm.stabilizedProgress = Math.min(1, s.substorm.stabilizedProgress + dt * 0.34);
          if (s.substorm.stabilizedProgress >= 1) {
            s.substorm.active = false;
            s.auroraSurge = 1;
            s.harmony = Math.min(s.harmonyGoal, s.harmony + 18);
            s.score += Math.round(220 * (1 + s.streak * 0.15));
            s.streak += 1;
            this.addCallout("SUBSTORM STABILIZED +220", "#18f2a2", 0.28, -0.32);
            this.callbacks.onAuroraChime?.(s.species);
          }
        } else {
          s.substorm.stabilizedProgress = Math.max(0, s.substorm.stabilizedProgress - dt * 0.08);
        }
      }
      if (s.resonanceQuality > 0.56) {
        const rate = (s.resonanceQuality - 0.45) * (s.species === s.targetSpecies ? 16.5 : 6);
        s.harmony += rate * dt;
        s.score += rate * 12 * dt;
        if (s.score > s.bestScore) {
          s.bestScore = Math.floor(s.score);
        }
        if (s.resonanceQuality > 0.8 && this.chimeCooldown <= 0) {
          this.callbacks.onAuroraChime?.(s.species);
          this.chimeCooldown = 1.9;
        }
      }
      if (s.mode === "mission") {
        const pressureLoad = shift.solarPressure / 100;
        const underShielded = Math.max(0, 0.52 - tiltScore) * (8.5 + pressureLoad * 9.5);
        const stormOverload = s.stormStrength > s.targetStrength + 24 ? (s.stormStrength - s.targetStrength - 24) * 0.14 : 0;
        const substormDrain = s.substorm.active && tiltError > 15 ? 4.8 : 0;
        const totalDrain = (underShielded + stormOverload + substormDrain) * dt;
        if (totalDrain > 0.01) {
          s.shieldIntegrity = Math.max(0, s.shieldIntegrity - totalDrain);
          if (totalDrain > 0.12) {
            s.shieldFlash = Math.min(1, s.shieldFlash + 0.35);
            this.callbacks.onShieldBreach?.();
          }
        } else if (s.resonanceQuality > 0.72) {
          s.shieldIntegrity = Math.min(100, s.shieldIntegrity + 2.8 * dt);
        }
        if (s.harmony >= s.harmonyGoal) {
          this.advanceShift();
        } else if (s.shieldIntegrity <= 0) {
          s.shieldIntegrity = 0;
          s.screen = "gameover";
          this.callbacks.onGameOver?.();
        }
      } else {
        s.shieldIntegrity = 100;
        if (s.harmony >= s.harmonyGoal) {
          s.harmony = 0;
          s.auroraSurge = 0.85;
        }
      }
      this.updateParticles(dt, false);
      this.updateOscilloscopeHistory(dt);
    }
    updateEvents(dt, shift) {
      const s = this.state;
      if (!s.substorm.active && s.mode === "mission") {
        s.targetTilt = shift.initialTiltTarget + Math.sin(s.time * 0.22) * (8 + s.shiftIndex * 2.5);
        s.targetStrength = Math.max(
          20,
          Math.min(92, shift.baseStormTarget + Math.cos(s.time * 0.18) * 10)
        );
      }
      if (s.substorm.active) {
        s.substorm.timer += dt;
        s.substorm.currentTilt = Math.max(
          -42,
          Math.min(
            42,
            s.substorm.baseTilt + Math.sin(s.substorm.timer * s.substorm.frequency + s.substorm.phase) * s.substorm.amplitude
          )
        );
        if (s.substorm.timer >= s.substorm.duration) {
          s.substorm.active = false;
          if (s.mode === "mission") {
            s.shieldIntegrity = Math.max(0, s.shieldIntegrity - 8);
            s.shieldFlash = 0.85;
            s.streak = 0;
            this.addCallout("SUBSTORM SURGE -8% SHIELD", "#ff5470", 0.25, -0.24);
            this.callbacks.onShieldBreach?.();
          }
        }
      }
      if (s.densityShift.active) {
        s.densityShift.timer += dt;
        s.densityShift.wavePhase += dt * 3.1;
        const tNorm = s.densityShift.timer / s.densityShift.duration;
        s.densityShift.warpIntensity = Math.sin(Math.min(1, tNorm) * Math.PI);
        if (s.densityShift.timer >= s.densityShift.duration) {
          s.densityShift.active = false;
          s.densityShift.warpIntensity = 0;
        }
      }
      for (let i = s.echoes.length - 1; i >= 0; i--) {
        const echo = s.echoes[i];
        echo.progress += dt / echo.duration;
        if (echo.progress >= 1 && !echo.resolved) {
          echo.resolved = true;
          const tiltDiff = Math.abs(s.dipoleTilt - echo.targetTilt);
          const strDiff = Math.abs(s.stormStrength - echo.targetStrength);
          if (tiltDiff <= 14 && strDiff <= 22) {
            echo.success = true;
            s.auroraSurge = 1;
            s.harmony = Math.min(s.harmonyGoal, s.harmony + 22);
            s.score += Math.round(260 * (1 + s.streak * 0.15));
            s.streak += 1;
            this.addCallout("ECHO COUNTER-TUNED +260", "#2be4ff", 0.2, 0.22);
            this.callbacks.onEchoResolve?.(true);
          } else {
            echo.success = false;
            if (s.mode === "mission") {
              s.shieldIntegrity = Math.max(0, s.shieldIntegrity - 10);
              s.shieldFlash = 0.9;
              s.streak = 0;
              this.addCallout("ECHO REBOUND -10% SHIELD", "#ff5470", 0.2, 0.22);
            }
            this.callbacks.onEchoResolve?.(false);
          }
        }
        if (echo.progress >= 1.25) {
          s.echoes.splice(i, 1);
        }
      }
      if (s.mode === "mission") {
        s.nextEventTimer -= dt;
        if (s.nextEventTimer <= 0) {
          const pool = shift.allowedEvents;
          const chosen = pool[Math.floor(Math.random() * pool.length)];
          if (chosen === "substorm" && s.substorm.active) {
            this.triggerEvent("density_shift");
          } else {
            this.triggerEvent(chosen);
          }
          s.nextEventTimer = shift.eventInterval * (0.85 + Math.random() * 0.35);
        }
      }
    }
    advanceShift() {
      const s = this.state;
      s.auroraSurge = 1;
      s.score += 500 * s.shiftIndex;
      if (s.score > s.bestScore) {
        s.bestScore = Math.floor(s.score);
      }
      if (s.shiftIndex >= SHIFTS.length) {
        s.screen = "victory";
        this.callbacks.onVictory?.();
        return;
      }
      s.shiftIndex += 1;
      const next = this.getCurrentShift();
      s.harmony = 0;
      s.harmonyGoal = next.goalHarmony;
      s.shieldIntegrity = Math.min(100, s.shieldIntegrity + 22);
      s.targetSpecies = next.initialSpecies;
      s.targetTilt = next.initialTiltTarget;
      s.targetStrength = next.baseStormTarget;
      s.substorm.active = false;
      s.echoes = [];
      s.nextEventTimer = 5;
      s.shiftBannerText = next.title;
      s.shiftBannerTimer = 3.2;
      this.addCallout(`SHIFT ${s.shiftIndex} ENGAGED!`, "#18f2a2", 0.15, -0.35);
      this.callbacks.onShiftComplete?.(s.shiftIndex);
    }
    spawnParticle(prefill = false) {
      const s = this.state;
      if (s.particles.length >= MAX_PARTICLES) return;
      const stormNorm = s.stormStrength / 100;
      const speed = 0.42 + stormNorm * 0.65 + Math.random() * 0.22;
      const p = {
        x: prefill ? -1.15 + Math.random() * 1.4 : -1.18 - Math.random() * 0.1,
        y: (Math.random() * 2 - 1) * 0.56,
        vx: speed,
        vy: (Math.random() * 2 - 1) * 0.04,
        size: 1.5 + Math.random() * 2.2 + stormNorm * 1.1,
        energy: 0.45 + stormNorm * 0.55,
        state: "incoming",
        funnelPole: Math.random() < 0.5 ? 1 : -1,
        funnelT: 0,
        life: 0,
        maxLife: 3.4 + Math.random() * 1.5,
        hue: 22 + Math.random() * 26 - stormNorm * 12
        // gold -> amber -> crimson
      };
      s.particles.push(p);
    }
    updateParticles(dt, demoMode) {
      const s = this.state;
      const stormNorm = s.stormStrength / 100;
      const spawnRate = 28 + stormNorm * 68;
      this.spawnAccum += spawnRate * dt;
      while (this.spawnAccum >= 1) {
        this.spawnAccum -= 1;
        this.spawnParticle(false);
      }
      const earthX = 0.22;
      const earthY = 0;
      const bowRadius = 0.46 - stormNorm * 0.13;
      const tiltRad = s.dipoleTilt * Math.PI / 180;
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life += dt;
        if (p.state === "incoming") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const dx = p.x - earthX;
          const dy = p.y - earthY;
          const dist = Math.hypot(dx, dy);
          const poleX = Math.sin(tiltRad);
          const poleY = -Math.cos(tiltRad);
          const alignmentWithPole = Math.abs((dx * poleX + dy * poleY) / (dist || 1));
          if (dist < bowRadius && dx < 0.08) {
            const funnelChance = 0.24 + s.resonanceQuality * 0.22;
            const breachChance = demoMode ? 0 : Math.max(0, 0.34 - s.resonanceQuality * 0.36) * (0.4 + stormNorm * 0.6);
            const roll = Math.random();
            if (roll < funnelChance || alignmentWithPole > 0.72) {
              p.state = "funneled";
              p.funnelPole = dy < 0 ? 1 : -1;
              p.funnelT = 0;
              s.auroraElectrons += 1;
            } else if (roll < funnelChance + breachChance) {
              p.state = "breach";
              p.vx *= 0.85;
              p.vy = -dy * 1.1;
            } else {
              p.state = "deflected";
              const pushDir = dy >= 0 ? 1 : -1;
              p.vy = pushDir * (0.34 + Math.random() * 0.32) + Math.sin(tiltRad) * 0.18;
              p.vx = p.vx * 0.72 + 0.12;
              s.deflectedCount += 1;
            }
          }
        } else if (p.state === "deflected") {
          const dx = p.x - earthX;
          const dy = p.y - earthY;
          const dist = Math.hypot(dx, dy);
          if (dist < bowRadius * 1.12) {
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            p.vx += nx * 0.9 * dt;
            p.vy += ny * 1.2 * dt;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else if (p.state === "funneled") {
          p.funnelT += dt * 1.35;
          const t = Math.min(1, p.funnelT);
          const poleSign = p.funnelPole;
          const targetAngle = tiltRad + (poleSign === 1 ? -Math.PI / 2 : Math.PI / 2);
          const startR = bowRadius * 0.92;
          const endR = 0.15;
          const r = startR * (1 - t) + endR * t;
          const spiralAngle = targetAngle + (1 - t) * (poleSign === 1 ? -0.75 : 0.75);
          p.x = earthX + Math.cos(spiralAngle) * r;
          p.y = earthY + Math.sin(spiralAngle) * r;
          if (t >= 1) {
            p.life = p.maxLife;
          }
        } else if (p.state === "breach") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const dist = Math.hypot(p.x - earthX, p.y - earthY);
          if (dist < 0.16) {
            p.life = p.maxLife;
            if (s.satellites.length > 0) {
              s.satellites[Math.floor(Math.random() * s.satellites.length)].damaged = 1;
            }
          }
        }
        if (p.life >= p.maxLife || p.x > 1.35 || Math.abs(p.y) > 0.95) {
          s.particles.splice(i, 1);
        }
      }
    }
    updateOscilloscopeHistory(dt) {
      const s = this.state;
      this.waveSampleAccum += dt;
      if (this.waveSampleAccum < 0.035) return;
      this.waveSampleAccum = 0;
      const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
      const tFreq = 3.2 + s.targetStrength / 100 * 3.5;
      const pFreq = 3.2 + s.stormStrength / 100 * 3.5;
      const targetSample = Math.sin(s.time * tFreq + activeTargetTilt * Math.PI / 90) * (0.35 + s.targetStrength / 100 * 0.55);
      const playerSample = Math.sin(s.time * pFreq + s.dipoleTilt * Math.PI / 90) * (0.35 + s.stormStrength / 100 * 0.55);
      s.waveHistoryTarget.push(targetSample);
      s.waveHistoryPlayer.push(playerSample);
      if (s.waveHistoryTarget.length > WAVE_SAMPLES) s.waveHistoryTarget.shift();
      if (s.waveHistoryPlayer.length > WAVE_SAMPLES) s.waveHistoryPlayer.shift();
    }
  };

  // src/ui.ts
  var AuroraUI = class {
    actions;
    // Overlays
    titleOverlay;
    endOverlay;
    endTitle;
    endSubtitle;
    endStats;
    hudRoot;
    // Top HUD readouts
    shiftBadge;
    objectiveText;
    shieldFill;
    shieldValue;
    harmonyFill;
    harmonyValue;
    scoreValue;
    modeBtn;
    muteBtn;
    // Shift banner & active event pill
    shiftBanner;
    eventPill;
    // Bottom instrument controls
    stormSlider;
    stormReadout;
    stormTargetTick;
    tiltSlider;
    tiltReadout;
    tiltTargetTick;
    resonanceReadout;
    speciesButtons = /* @__PURE__ */ new Map();
    sandboxRow;
    constructor(actions) {
      this.actions = actions;
      this.titleOverlay = this.mustGet("title-overlay");
      this.endOverlay = this.mustGet("end-overlay");
      this.endTitle = this.mustGet("end-title");
      this.endSubtitle = this.mustGet("end-subtitle");
      this.endStats = this.mustGet("end-stats");
      this.hudRoot = this.mustGet("hud-root");
      this.shiftBadge = this.mustGet("hud-shift-badge");
      this.objectiveText = this.mustGet("hud-objective");
      this.shieldFill = this.mustGet("shield-fill");
      this.shieldValue = this.mustGet("shield-value");
      this.harmonyFill = this.mustGet("harmony-fill");
      this.harmonyValue = this.mustGet("harmony-value");
      this.scoreValue = this.mustGet("score-value");
      this.modeBtn = this.mustGet("btn-mode");
      this.muteBtn = this.mustGet("btn-mute");
      this.shiftBanner = this.mustGet("shift-banner");
      this.eventPill = this.mustGet("event-pill");
      this.stormSlider = this.mustGet("slider-storm");
      this.stormReadout = this.mustGet("readout-storm");
      this.stormTargetTick = this.mustGet("tick-storm-target");
      this.tiltSlider = this.mustGet("slider-tilt");
      this.tiltReadout = this.mustGet("readout-tilt");
      this.tiltTargetTick = this.mustGet("tick-tilt-target");
      this.resonanceReadout = this.mustGet("readout-resonance");
      this.sandboxRow = this.mustGet("sandbox-events");
      for (const id of GAS_SPECIES_ORDER) {
        const btn = this.mustGet(`btn-species-${id}`);
        this.speciesButtons.set(id, btn);
        btn.addEventListener("click", () => {
          this.actions.onSpeciesSelect(id);
        });
      }
      this.bindEvents();
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    bindEvents() {
      this.mustGet("btn-start-mission").addEventListener("click", () => {
        this.actions.onStart("mission");
      });
      this.mustGet("btn-start-sandbox").addEventListener("click", () => {
        this.actions.onStart("sandbox");
      });
      this.mustGet("btn-restart").addEventListener("click", () => {
        this.actions.onRestart();
      });
      this.mustGet("btn-end-sandbox").addEventListener("click", () => {
        this.actions.onStart("sandbox");
      });
      this.mustGet("btn-hud-restart").addEventListener("click", () => {
        this.actions.onRestart();
      });
      this.modeBtn.addEventListener("click", () => {
        this.actions.onToggleMode();
      });
      this.muteBtn.addEventListener("click", () => {
        this.actions.onToggleMute();
      });
      this.stormSlider.addEventListener("input", () => {
        this.actions.onStormChange(Number(this.stormSlider.value));
      });
      this.tiltSlider.addEventListener("input", () => {
        this.actions.onTiltChange(Number(this.tiltSlider.value));
      });
      this.mustGet("btn-trig-substorm").addEventListener("click", () => {
        this.actions.onTriggerSandboxEvent("substorm");
      });
      this.mustGet("btn-trig-density").addEventListener("click", () => {
        this.actions.onTriggerSandboxEvent("density_shift");
      });
      this.mustGet("btn-trig-echo").addEventListener("click", () => {
        this.actions.onTriggerSandboxEvent("resonance_echo");
      });
      const hintEl = document.getElementById("title-control-hint");
      if (hintEl && window.matchMedia?.("(pointer: coarse)").matches) {
        hintEl.textContent = "Drag Earth to tilt dipole \xB7 Slide storm flux \xB7 Tap gas bands";
      }
    }
    setMutedVisual(muted) {
      this.muteBtn.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
      this.muteBtn.classList.toggle("is-muted", muted);
    }
    sync(state) {
      const isTitle = state.screen === "title";
      const isPlaying = state.screen === "playing";
      const isEnd = state.screen === "gameover" || state.screen === "victory";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudRoot.classList.toggle("hidden", !isPlaying);
      this.endOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        if (state.screen === "victory") {
          this.endTitle.textContent = "POLAR SYMPHONY COMPLETE";
          this.endSubtitle.textContent = "Earth\u2019s magnetosphere held firm through the Carrington-class superstorm.";
        } else {
          this.endTitle.textContent = "MAGNETOPAUSE BREACHED";
          this.endSubtitle.textContent = "Solar-wind plasma overwhelmed Earth\u2019s shield. Re-calibrate dipole alignment.";
        }
        this.endStats.innerHTML = `
        <div class="stat-box"><span>SCORE</span><strong>${Math.floor(state.score)}</strong></div>
        <div class="stat-box"><span>BEST</span><strong>${Math.floor(state.bestScore)}</strong></div>
        <div class="stat-box"><span>SHIFT</span><strong>${state.shiftIndex} / ${SHIFTS.length}</strong></div>
        <div class="stat-box"><span>DEFLECTED</span><strong>${state.deflectedCount}</strong></div>
      `;
        return;
      }
      if (!isPlaying) return;
      const shift = SHIFTS[Math.max(0, Math.min(SHIFTS.length - 1, state.shiftIndex - 1))];
      this.shiftBadge.textContent = state.mode === "sandbox" ? "SANDBOX" : `SHIFT ${state.shiftIndex}/${SHIFTS.length}`;
      const targetSpec = GAS_SPECIES[state.targetSpecies];
      const activeTargetTilt = Math.round(
        state.substorm.active ? state.substorm.currentTilt : state.targetTilt
      );
      const tiltSign = activeTargetTilt >= 0 ? "+" : "";
      this.objectiveText.textContent = state.mode === "sandbox" ? `Free Tune \xB7 Active: ${GAS_SPECIES[state.species].name} (${GAS_SPECIES[state.species].altitudeLabel})` : `Match ${targetSpec.shortLabel} (${targetSpec.altitudeLabel}) \xB7 Target Tilt ${tiltSign}${activeTargetTilt}\xB0`;
      const shieldPct = Math.round(state.shieldIntegrity);
      this.shieldFill.style.width = `${shieldPct}%`;
      this.shieldFill.classList.toggle("is-low", shieldPct < 35);
      this.shieldValue.textContent = `${shieldPct}%`;
      const harmonyPct = Math.min(100, Math.round(state.harmony / state.harmonyGoal * 100));
      this.harmonyFill.style.width = `${harmonyPct}%`;
      this.harmonyValue.textContent = `${harmonyPct}%`;
      this.scoreValue.textContent = `${Math.floor(state.score)}`;
      this.modeBtn.textContent = state.mode === "sandbox" ? "MISSION" : "SANDBOX";
      this.sandboxRow.classList.toggle("hidden", state.mode !== "sandbox");
      if (state.shiftBannerTimer > 0) {
        this.shiftBanner.textContent = state.shiftBannerText || shift.title;
        this.shiftBanner.classList.remove("hidden");
      } else {
        this.shiftBanner.classList.add("hidden");
      }
      const activeEcho = state.echoes.find((e) => !e.resolved);
      if (state.substorm.active) {
        this.eventPill.textContent = `\u26A1 SUBSTORM SPIKE \xB7 TRACK ${tiltSign}${activeTargetTilt}\xB0`;
        this.eventPill.className = "event-pill is-substorm";
      } else if (activeEcho) {
        const esign = activeEcho.targetTilt >= 0 ? "+" : "";
        this.eventPill.textContent = `\u25CE RESONANCE ECHO \xB7 COUNTER-TUNE ${esign}${activeEcho.targetTilt}\xB0 / ${activeEcho.targetStrength}%`;
        this.eventPill.className = "event-pill is-echo";
      } else if (state.densityShift.active) {
        this.eventPill.textContent = `\u3030 DENSITY SHIFT \xB7 SWITCH TO ${targetSpec.shortLabel}`;
        this.eventPill.className = "event-pill is-density";
      } else {
        this.eventPill.className = "event-pill hidden";
      }
      if (document.activeElement !== this.stormSlider) {
        this.stormSlider.value = String(Math.round(state.stormStrength));
      }
      this.stormReadout.textContent = `${Math.round(state.stormStrength)}%`;
      this.stormTargetTick.style.left = `${Math.max(0, Math.min(100, state.targetStrength))}%`;
      this.stormTargetTick.classList.toggle("hidden", state.mode === "sandbox");
      if (document.activeElement !== this.tiltSlider) {
        this.tiltSlider.value = String(Math.round(state.dipoleTilt));
      }
      const pTilt = Math.round(state.dipoleTilt);
      this.tiltReadout.textContent = `${pTilt > 0 ? "+" : ""}${pTilt}\xB0`;
      const targetTiltPct = (activeTargetTilt + 45) / 90 * 100;
      this.tiltTargetTick.style.left = `${Math.max(0, Math.min(100, targetTiltPct))}%`;
      this.tiltTargetTick.classList.toggle("hidden", state.mode === "sandbox");
      const resPct = Math.round(state.resonanceQuality * 100);
      this.resonanceReadout.textContent = `RESONANCE ${resPct}%`;
      this.resonanceReadout.classList.toggle("is-locked", resPct >= 75);
      for (const id of GAS_SPECIES_ORDER) {
        const btn = this.speciesButtons.get(id);
        if (!btn) continue;
        btn.classList.toggle("is-active", state.species === id);
        btn.classList.toggle(
          "is-target",
          state.mode === "mission" && state.targetSpecies === id
        );
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "aurora_shield_save_v1";
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const canvas = document.getElementById("game-canvas");
    const scopeCanvas = document.getElementById("scope-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas");
    }
    const audio = new AuroraAudio();
    const sim = new AuroraSimulation({
      onAuroraChime: (species) => audio.playAuroraChime(species),
      onSubstormStart: () => audio.playSubstormAlert(),
      onDensityShiftStart: () => audio.playDensityShift(),
      onEchoSpawn: () => audio.playEchoPulse(),
      onEchoResolve: (success) => audio.playEchoPulse(success),
      onShieldBreach: () => {
        audio.playShieldBreach();
        navigator.vibrate?.(16);
      },
      onShiftComplete: () => {
        audio.playShiftComplete();
        persistBest();
      },
      onGameOver: () => {
        audio.playShieldBreach();
        persistBest();
      },
      onVictory: () => {
        audio.playShiftComplete();
        persistBest();
      }
    });
    const renderer = new AuroraRenderer(canvas, scopeCanvas);
    const persistBest = () => {
      void saveState(SAVE_KEY, { bestScore: Math.floor(sim.state.bestScore) });
    };
    void loadState(SAVE_KEY, { bestScore: 0 }).then((saved) => {
      if (saved && typeof saved.bestScore === "number") {
        sim.setBestScore(saved.bestScore);
      }
    });
    const ui = new AuroraUI({
      onStart: (mode) => {
        audio.unlockAndStart();
        sim.start(mode);
        ui.setMutedVisual(audio.isMuted());
        ui.sync(sim.state);
      },
      onRestart: () => {
        audio.unlockAndStart();
        sim.start(sim.state.mode);
        ui.sync(sim.state);
      },
      onToggleMode: () => {
        audio.unlockAndStart();
        sim.setMode(sim.state.mode === "mission" ? "sandbox" : "mission");
        ui.sync(sim.state);
      },
      onToggleMute: () => {
        audio.unlockAndStart();
        const muted = audio.toggleMute();
        ui.setMutedVisual(muted);
      },
      onStormChange: (val) => {
        audio.unlockAndStart();
        sim.setStormStrength(val);
      },
      onTiltChange: (deg) => {
        audio.unlockAndStart();
        sim.setDipoleTilt(deg);
      },
      onSpeciesSelect: (species) => {
        audio.unlockAndStart();
        sim.setSpecies(species);
        audio.playSpeciesSelect(species);
        ui.sync(sim.state);
      },
      onTriggerSandboxEvent: (kind) => {
        audio.unlockAndStart();
        sim.triggerEvent(kind);
      }
    });
    ui.setMutedVisual(audio.isMuted());
    let isDraggingDipole = false;
    const updateTiltFromPointer = (clientX, clientY) => {
      const { earthX, earthY } = renderer.metrics;
      const dx = clientX - earthX;
      const dy = clientY - earthY;
      let angleDeg = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (angleDeg > 90) angleDeg = 180 - angleDeg;
      else if (angleDeg < -90) angleDeg = -180 - angleDeg;
      sim.setDipoleTilt(Math.max(-45, Math.min(45, angleDeg)));
    };
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStart();
      if (sim.state.screen !== "playing") return;
      isDraggingDipole = true;
      canvas.setPointerCapture(e.pointerId);
      updateTiltFromPointer(e.clientX, e.clientY);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!isDraggingDipole || sim.state.screen !== "playing") return;
      updateTiltFromPointer(e.clientX, e.clientY);
    });
    const endDrag = (e) => {
      if (!isDraggingDipole) return;
      isDraggingDipole = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (sim.state.screen !== "playing") return;
        e.preventDefault();
        audio.unlockAndStart();
        const delta = e.deltaY > 0 ? -3.5 : 3.5;
        sim.setStormStrength(sim.state.stormStrength + delta);
      },
      { passive: false }
    );
    const keysHeld = /* @__PURE__ */ new Set();
    window.addEventListener("keydown", (e) => {
      if (e.code === "ArrowUp" || e.code === "ArrowDown" || e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "Space") {
        if (sim.state.screen === "playing") {
          e.preventDefault();
        }
      }
      keysHeld.add(e.code);
      if (sim.state.screen === "title" && (e.code === "Enter" || e.code === "Space")) {
        audio.unlockAndStart();
        sim.start("mission");
        ui.sync(sim.state);
        return;
      }
      if (sim.state.screen !== "playing") return;
      if (e.code === "Digit1") {
        audio.unlockAndStart();
        sim.setSpecies("O_HIGH");
        audio.playSpeciesSelect("O_HIGH");
      } else if (e.code === "Digit2") {
        audio.unlockAndStart();
        sim.setSpecies("O_MID");
        audio.playSpeciesSelect("O_MID");
      } else if (e.code === "Digit3") {
        audio.unlockAndStart();
        sim.setSpecies("N2_LOW");
        audio.playSpeciesSelect("N2_LOW");
      } else if (e.code === "KeyM") {
        audio.unlockAndStart();
        ui.setMutedVisual(audio.toggleMute());
      }
    });
    window.addEventListener("keyup", (e) => {
      keysHeld.delete(e.code);
    });
    const onResize = () => {
      renderer.resize();
    };
    window.addEventListener("resize", onResize);
    let lastGamepadBtnMask = 0;
    const pollInputs = (dt) => {
      if (sim.state.screen !== "playing") return;
      const tiltSpeed = 52;
      const stormSpeed = 56;
      if (keysHeld.has("ArrowLeft") || keysHeld.has("KeyA")) {
        sim.setDipoleTilt(sim.state.dipoleTilt - tiltSpeed * dt);
      }
      if (keysHeld.has("ArrowRight") || keysHeld.has("KeyD")) {
        sim.setDipoleTilt(sim.state.dipoleTilt + tiltSpeed * dt);
      }
      if (keysHeld.has("ArrowUp") || keysHeld.has("KeyW")) {
        sim.setStormStrength(sim.state.stormStrength + stormSpeed * dt);
      }
      if (keysHeld.has("ArrowDown") || keysHeld.has("KeyS")) {
        sim.setStormStrength(sim.state.stormStrength - stormSpeed * dt);
      }
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const lx = Math.abs(pad.axes[0] || 0) > 0.15 ? pad.axes[0] : 0;
        const ly = Math.abs(pad.axes[1] || 0) > 0.15 ? pad.axes[1] : 0;
        if (lx !== 0) sim.setDipoleTilt(sim.state.dipoleTilt + lx * tiltSpeed * dt);
        if (ly !== 0) sim.setStormStrength(sim.state.stormStrength - ly * stormSpeed * dt);
        const b0 = pad.buttons[0]?.pressed ? 1 : 0;
        const b1 = pad.buttons[1]?.pressed ? 2 : 0;
        const b2 = pad.buttons[2]?.pressed ? 4 : 0;
        const mask = b0 | b1 | b2;
        if (mask & 1 && !(lastGamepadBtnMask & 1)) {
          sim.setSpecies("O_MID");
          audio.playSpeciesSelect("O_MID");
        } else if (mask & 2 && !(lastGamepadBtnMask & 2)) {
          sim.setSpecies("O_HIGH");
          audio.playSpeciesSelect("O_HIGH");
        } else if (mask & 4 && !(lastGamepadBtnMask & 4)) {
          sim.setSpecies("N2_LOW");
          audio.playSpeciesSelect("N2_LOW");
        }
        lastGamepadBtnMask = mask;
      }
    };
    const syncHandleState = () => {
      const s = sim.state;
      const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
      if (!window.game) return;
      window.game.state = {
        screen: s.screen,
        mode: s.mode,
        score: Math.floor(s.score),
        lives: Math.ceil(s.shieldIntegrity / 25),
        shieldIntegrity: Math.round(s.shieldIntegrity),
        harmony: Math.round(s.harmony),
        shiftIndex: s.shiftIndex,
        resonanceQuality: Number(s.resonanceQuality.toFixed(3)),
        player: {
          stormStrength: Math.round(s.stormStrength),
          dipoleTilt: Math.round(s.dipoleTilt),
          species: s.species
        },
        targets: {
          stormStrength: Math.round(s.targetStrength),
          dipoleTilt: Math.round(activeTargetTilt),
          species: s.targetSpecies
        }
      };
    };
    window.game = {
      state: {
        screen: "title",
        mode: "mission",
        score: 0,
        lives: 4,
        shieldIntegrity: 100,
        harmony: 0,
        shiftIndex: 1,
        resonanceQuality: 0.72,
        player: { stormStrength: 45, dipoleTilt: 6, species: "O_MID" },
        targets: { stormStrength: 42, dipoleTilt: 8, species: "O_MID" }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(sim.state);
        ui.sync(sim.state);
        syncHandleState();
      },
      pause() {
        sim.state.paused = true;
      },
      resume() {
        sim.state.paused = false;
      },
      start(mode = "mission") {
        sim.start(mode);
        renderer.render(sim.state);
        ui.sync(sim.state);
        syncHandleState();
      },
      restart() {
        sim.start(sim.state.mode);
        renderer.render(sim.state);
        ui.sync(sim.state);
        syncHandleState();
      },
      setControls(params) {
        if (typeof params.stormStrength === "number") sim.setStormStrength(params.stormStrength);
        if (typeof params.dipoleTilt === "number") sim.setDipoleTilt(params.dipoleTilt);
        if (params.species) sim.setSpecies(params.species);
        ui.sync(sim.state);
        syncHandleState();
      },
      triggerEvent(kind) {
        sim.triggerEvent(kind);
        ui.sync(sim.state);
        syncHandleState();
      }
    };
    sim.step(0.016);
    for (let i = 0; i < 45; i++) {
      sim.step(0.032);
    }
    ui.sync(sim.state);
    syncHandleState();
    let lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      pollInputs(dt);
      sim.step(dt);
      renderer.render(sim.state);
      ui.sync(sim.state);
      syncHandleState();
      audio.updateContinuous(
        sim.state.screen === "playing" && !sim.state.paused,
        sim.state.stormStrength,
        sim.state.dipoleTilt,
        sim.state.resonanceQuality,
        sim.state.species
      );
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBHYXNTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEF1cm9yYUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgaW5pdGlhbGl6ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcblxuICAvLyBDb250aW51b3VzIHJlYWN0aXZlIHN5bnRoIG5vZGVzIChhdHRhY2hlZCB0byBtYW5hZ2VyLmNvbnRleHQgLT4gbWFuYWdlci5zZnhHYWluKVxuICBwcml2YXRlIHdpbmROb2lzZUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2luZEZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyb25lT3NjOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyb25lR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoYXJtb25pY09zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoYXJtb25pY0dhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBsYXN0Q2hpbWVUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0RGVmbGVjdFRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC40MixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYXVyb3JhX3NoaWVsZF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgdGhpcy5pbml0aWFsaXplZCkge1xuICAgICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuaW5pdGlhbGl6ZWQpIHtcbiAgICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zZXR1cFJlYWN0aXZlU3ludGhzKCk7XG4gICAgICB2b2lkIHRoaXMubG9hZEJnbSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuc3VyZUJnbVBsYXlpbmcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2F1cm9yYV9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgaWYgKHJlc3VsdC5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpKSB7XG4gICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IHRvIHByb2NlZHVyYWwgc3ludGhzIGlmIGF1ZGlvIGRlY29kZSBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQmdtUGxheWluZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40NSwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBSZWFjdGl2ZVN5bnRocygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcblxuICAgIHRyeSB7XG4gICAgICAvLyAxLiBTb2xhciB3aW5kIGZpbHRlcmVkIHBpbmstaXNoIG5vaXNlIGh1bVxuICAgICAgY29uc3QgYnVmZmVyU2l6ZSA9IGN0eC5zYW1wbGVSYXRlICogMjtcbiAgICAgIGNvbnN0IG5vaXNlQnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgICBjb25zdCBkYXRhID0gbm9pc2VCdWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBsZXQgYjAgPSAwO1xuICAgICAgbGV0IGIxID0gMDtcbiAgICAgIGxldCBiMiA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBjb25zdCB3aGl0ZSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICAgICAgYjAgPSAwLjk5NyAqIGIwICsgd2hpdGUgKiAwLjAyOTtcbiAgICAgICAgYjEgPSAwLjk4NSAqIGIxICsgd2hpdGUgKiAwLjAzMjtcbiAgICAgICAgYjIgPSAwLjk1ICogYjIgKyB3aGl0ZSAqIDAuMDQ4O1xuICAgICAgICBkYXRhW2ldID0gKGIwICsgYjEgKyBiMiArIHdoaXRlICogMC4wMTUpICogMC42O1xuICAgICAgfVxuXG4gICAgICBjb25zdCBub2lzZVNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlU3JjLmJ1ZmZlciA9IG5vaXNlQnVmZmVyO1xuICAgICAgbm9pc2VTcmMubG9vcCA9IHRydWU7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAyMjA7XG4gICAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNjtcblxuICAgICAgY29uc3Qgd2luZEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgd2luZEdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcblxuICAgICAgbm9pc2VTcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3Qod2luZEdhaW4pO1xuICAgICAgd2luZEdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG5vaXNlU3JjLnN0YXJ0KCk7XG5cbiAgICAgIHRoaXMud2luZEZpbHRlciA9IGZpbHRlcjtcbiAgICAgIHRoaXMud2luZE5vaXNlR2FpbiA9IHdpbmRHYWluO1xuXG4gICAgICAvLyAyLiBEaXBvbGUgbWFnbmV0aWMgcmVzb25hbmNlIGh1bVxuICAgICAgY29uc3QgZHJvbmUgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgZHJvbmUudHlwZSA9ICdzaW5lJztcbiAgICAgIGRyb25lLmZyZXF1ZW5jeS52YWx1ZSA9IDExMDtcbiAgICAgIGNvbnN0IGRyb25lR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBkcm9uZUdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcbiAgICAgIGRyb25lLmNvbm5lY3QoZHJvbmVHYWluKTtcbiAgICAgIGRyb25lR2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgZHJvbmUuc3RhcnQoKTtcblxuICAgICAgdGhpcy5kcm9uZU9zYyA9IGRyb25lO1xuICAgICAgdGhpcy5kcm9uZUdhaW4gPSBkcm9uZUdhaW47XG5cbiAgICAgIC8vIDMuIEF1cm9yYSBoYXJtb25pYyBzaGltbWVyIG92ZXJ0b25lXG4gICAgICBjb25zdCBoYXJtb25pYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBoYXJtb25pYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGhhcm1vbmljLmZyZXF1ZW5jeS52YWx1ZSA9IDMzMDtcbiAgICAgIGNvbnN0IGhhcm1vbmljR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBoYXJtb25pY0dhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcbiAgICAgIGhhcm1vbmljLmNvbm5lY3QoaGFybW9uaWNHYWluKTtcbiAgICAgIGhhcm1vbmljR2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgaGFybW9uaWMuc3RhcnQoKTtcblxuICAgICAgdGhpcy5oYXJtb25pY09zYyA9IGhhcm1vbmljO1xuICAgICAgdGhpcy5oYXJtb25pY0dhaW4gPSBoYXJtb25pY0dhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgQXVkaW9Db250ZXh0IGlzIHJlc3RyaWN0ZWRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ29udGludW91cyhcbiAgICBhY3RpdmU6IGJvb2xlYW4sXG4gICAgc3Rvcm1TdHJlbmd0aDogbnVtYmVyLFxuICAgIGRpcG9sZVRpbHQ6IG51bWJlcixcbiAgICByZXNvbmFuY2VRdWFsaXR5OiBudW1iZXIsXG4gICAgc3BlY2llczogR2FzU3BlY2llc0lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8ICF0aGlzLndpbmROb2lzZUdhaW4gfHwgIXRoaXMud2luZEZpbHRlciB8fCAhdGhpcy5kcm9uZU9zYyB8fCAhdGhpcy5kcm9uZUdhaW4gfHwgIXRoaXMuaGFybW9uaWNPc2MgfHwgIXRoaXMuaGFybW9uaWNHYWluKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vcm1TdG9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHN0b3JtU3RyZW5ndGggLyAxMDApKTtcblxuICAgIGlmICghYWN0aXZlIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMud2luZE5vaXNlR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMTUpO1xuICAgICAgdGhpcy5kcm9uZUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjE1KTtcbiAgICAgIHRoaXMuaGFybW9uaWNHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4xNSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU29sYXIgd2luZCBodW0gc2NhbGVzIHdpdGggc3Rvcm0gc3RyZW5ndGhcbiAgICB0aGlzLndpbmRGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSgxNjAgKyBub3JtU3Rvcm0gKiA2MjAsIG5vdywgMC4xMik7XG4gICAgdGhpcy53aW5kTm9pc2VHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDI1ICsgbm9ybVN0b3JtICogMC4wOSwgbm93LCAwLjEyKTtcblxuICAgIC8vIERpcG9sZSByZXNvbmFuY2UgcGl0Y2ggYmVuZHMgc3VidGx5IHdpdGggdGlsdFxuICAgIGNvbnN0IGJhc2VGcmVxID0gc3BlY2llcyA9PT0gJ09fSElHSCcgPyAxNDYuODMgOiBzcGVjaWVzID09PSAnT19NSUQnID8gMTMwLjgxIDogMTY0LjgxOyAvLyBEMyAvIEMzIC8gRTNcbiAgICBjb25zdCB0aWx0RmFjdG9yID0gMSArIChkaXBvbGVUaWx0IC8gNDUpICogMC4xMjtcbiAgICB0aGlzLmRyb25lT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUZyZXEgKiB0aWx0RmFjdG9yLCBub3csIDAuMDgpO1xuICAgIHRoaXMuZHJvbmVHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMDI1ICsgcmVzb25hbmNlUXVhbGl0eSAqIDAuMDQ1LCBub3csIDAuMSk7XG5cbiAgICAvLyBDcnlzdGFsbGluZSBmaWZ0aCBvdmVydG9uZSBibG9vbXMgd2hlbiB3ZWxsLXR1bmVkXG4gICAgdGhpcy5oYXJtb25pY09zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGJhc2VGcmVxICogMi45OTYgKiB0aWx0RmFjdG9yLCBub3csIDAuMDgpO1xuICAgIHRoaXMuaGFybW9uaWNHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKE1hdGgubWF4KDAsIHJlc29uYW5jZVF1YWxpdHkgLSAwLjM1KSAqIDAuMDU1LCBub3csIDAuMTIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGVjaWVzU2VsZWN0KHNwZWNpZXM6IEdhc1NwZWNpZXNJZCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZnJlcXMgPVxuICAgICAgc3BlY2llcyA9PT0gJ09fSElHSCdcbiAgICAgICAgPyBbNTg3LjMzLCA4ODAuMF0gLy8gRDUgLT4gQTVcbiAgICAgICAgOiBzcGVjaWVzID09PSAnT19NSUQnXG4gICAgICAgICAgPyBbNTIzLjI1LCA3ODMuOTldIC8vIEM1IC0+IEc1XG4gICAgICAgICAgOiBbNjU5LjI1LCA5ODcuNzddOyAvLyBFNSAtPiBCNVxuXG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93ICsgaWR4ICogMC4wNTUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaWR4ICogMC4wNTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgaWR4ICogMC4wNTUgKyAwLjAxOCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGlkeCAqIDAuMDU1ICsgMC4zOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjA1NSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjA1NSArIDAuNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUF1cm9yYUNoaW1lKHNwZWNpZXM6IEdhc1NwZWNpZXNJZCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdENoaW1lVGltZSA8IDAuMzUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RDaGltZVRpbWUgPSBub3c7XG5cbiAgICBjb25zdCBzY2FsZSA9XG4gICAgICBzcGVjaWVzID09PSAnT19ISUdIJ1xuICAgICAgICA/IFs1ODcuMzMsIDczOS45OSwgODgwLCAxMTc0LjY2XVxuICAgICAgICA6IHNwZWNpZXMgPT09ICdPX01JRCdcbiAgICAgICAgICA/IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdXG4gICAgICAgICAgOiBbNjU5LjI1LCA3ODMuOTksIDk4Ny43NywgMTMxOC41MV07XG4gICAgY29uc3QgZnJlcSA9IHNjYWxlW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHNjYWxlLmxlbmd0aCldO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAxLjAxNSwgbm93ICsgMC41NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDgsIG5vdyArIDAuMDMpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC42NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC42OCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN1YnN0b3JtQWxlcnQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnhHYWluIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjE2O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg0NDAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY2MCwgdCArIDAuMTIpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjEyLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjE1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTYpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGVuc2l0eVNoaWZ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTIwLCBub3cgKyAwLjI1KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzQwLCBub3cgKyAwLjUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgMC4wOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjU1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC41OCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVjaG9QdWxzZShzdWNjZXNzPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHN1Y2Nlc3MgPT09IGZhbHNlID8gJ3Nhd3Rvb3RoJyA6ICdzaW5lJztcbiAgICBjb25zdCBzdGFydEZyZXEgPSBzdWNjZXNzID09PSB0cnVlID8gNzQwIDogc3VjY2VzcyA9PT0gZmFsc2UgPyAxOTAgOiA0ODA7XG4gICAgY29uc3QgZW5kRnJlcSA9IHN1Y2Nlc3MgPT09IHRydWUgPyAxMTA4LjczIDogc3VjY2VzcyA9PT0gZmFsc2UgPyAxMTAgOiAzMjA7XG5cbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHN0YXJ0RnJlcSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZW5kRnJlcSwgbm93ICsgMC4yOCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHN1Y2Nlc3MgPT09IGZhbHNlID8gMC4xMiA6IDAuMSwgbm93ICsgMC4wMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjM0KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjM2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZWxkQnJlYWNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdERlZmxlY3RUaW1lIDwgMC4yMikgcmV0dXJuO1xuICAgIHRoaXMubGFzdERlZmxlY3RUaW1lID0gbm93O1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDYyLCBub3cgKyAwLjE4KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4yKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBzZnhHYWluID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4gfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZiwgaSkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA3NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIHQgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIDAuOTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMS4wKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBHYXNTcGVjaWVzSWQgPSAnT19ISUdIJyB8ICdPX01JRCcgfCAnTjJfTE9XJztcblxuZXhwb3J0IGludGVyZmFjZSBHYXNTcGVjaWVzU3BlYyB7XG4gIGlkOiBHYXNTcGVjaWVzSWQ7XG4gIHNob3J0TGFiZWw6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBhbHRpdHVkZUxhYmVsOiBzdHJpbmc7XG4gIHdhdmVsZW5ndGhObTogc3RyaW5nO1xuICBwcmltYXJ5Q29sb3I6IHN0cmluZztcbiAgc2Vjb25kYXJ5Q29sb3I6IHN0cmluZztcbiAgZ2xvd0NvbG9yOiBzdHJpbmc7XG4gIHJnYjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdO1xuICByZ2IyOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl07XG4gIHNoZWxsUmFkaXVzU2NhbGU6IG51bWJlcjsgLy8gcmVsYXRpdmUgdG8gRWFydGggcmFkaXVzXG4gIGtleUhpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IEdBU19TUEVDSUVTOiBSZWNvcmQ8R2FzU3BlY2llc0lkLCBHYXNTcGVjaWVzU3BlYz4gPSB7XG4gIE9fSElHSDoge1xuICAgIGlkOiAnT19ISUdIJyxcbiAgICBzaG9ydExhYmVsOiAnTyogSElHSCcsXG4gICAgbmFtZTogJ0V4Y2l0ZWQgT3h5Z2VuIChIaWdoKScsXG4gICAgYWx0aXR1ZGVMYWJlbDogJz4gMjAwIGttJyxcbiAgICB3YXZlbGVuZ3RoTm06ICc2MzAuMCBubScsXG4gICAgcHJpbWFyeUNvbG9yOiAnI2ZmM2I2YicsXG4gICAgc2Vjb25kYXJ5Q29sb3I6ICcjZmY3YjU0JyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI1NSwgNTksIDEwNywgMC41NSknLFxuICAgIHJnYjogWzI1NSwgNTksIDEwN10sXG4gICAgcmdiMjogWzI1NSwgMTE4LCA5Ml0sXG4gICAgc2hlbGxSYWRpdXNTY2FsZTogMS40NCxcbiAgICBrZXlIaW50OiAnMScsXG4gIH0sXG4gIE9fTUlEOiB7XG4gICAgaWQ6ICdPX01JRCcsXG4gICAgc2hvcnRMYWJlbDogJ08gTUlEJyxcbiAgICBuYW1lOiAnT3h5Z2VuIChNaWQpJyxcbiAgICBhbHRpdHVkZUxhYmVsOiAnMTAwXHUyMDEzMjAwIGttJyxcbiAgICB3YXZlbGVuZ3RoTm06ICc1NTcuNyBubScsXG4gICAgcHJpbWFyeUNvbG9yOiAnIzE4ZjJhMicsXG4gICAgc2Vjb25kYXJ5Q29sb3I6ICcjMmJlNGZmJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI0LCAyNDIsIDE2MiwgMC41NSknLFxuICAgIHJnYjogWzI0LCAyNDIsIDE2Ml0sXG4gICAgcmdiMjogWzQzLCAyMjgsIDI1NV0sXG4gICAgc2hlbGxSYWRpdXNTY2FsZTogMS4yOCxcbiAgICBrZXlIaW50OiAnMicsXG4gIH0sXG4gIE4yX0xPVzoge1xuICAgIGlkOiAnTjJfTE9XJyxcbiAgICBzaG9ydExhYmVsOiAnTlx1MjA4MiBMT1cnLFxuICAgIG5hbWU6ICdOaXRyb2dlbiAoTG93KScsXG4gICAgYWx0aXR1ZGVMYWJlbDogJzwgMTAwIGttJyxcbiAgICB3YXZlbGVuZ3RoTm06ICc0MjcuOCBubScsXG4gICAgcHJpbWFyeUNvbG9yOiAnI2MwNGRmZicsXG4gICAgc2Vjb25kYXJ5Q29sb3I6ICcjNWM3Y2ZmJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDE5MiwgNzcsIDI1NSwgMC41NSknLFxuICAgIHJnYjogWzE5MiwgNzcsIDI1NV0sXG4gICAgcmdiMjogWzkyLCAxMjQsIDI1NV0sXG4gICAgc2hlbGxSYWRpdXNTY2FsZTogMS4xNCxcbiAgICBrZXlIaW50OiAnMycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0FTX1NQRUNJRVNfT1JERVI6IEdhc1NwZWNpZXNJZFtdID0gWydPX0hJR0gnLCAnT19NSUQnLCAnTjJfTE9XJ107XG5cbmV4cG9ydCB0eXBlIEdhbWVTY3JlZW4gPSAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyB8ICd2aWN0b3J5JztcbmV4cG9ydCB0eXBlIEdhbWVNb2RlID0gJ21pc3Npb24nIHwgJ3NhbmRib3gnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNoaWZ0Q29uZmlnIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgZ29hbEhhcm1vbnk6IG51bWJlcjtcbiAgYmFzZVN0b3JtVGFyZ2V0OiBudW1iZXI7IC8vIDAuLjEwMFxuICBzb2xhclByZXNzdXJlOiBudW1iZXI7IC8vIGluY29taW5nIGV4dGVybmFsIHN0b3JtIGludGVuc2l0eVxuICBhbGxvd2VkRXZlbnRzOiBBcnJheTwnc3Vic3Rvcm0nIHwgJ2RlbnNpdHlfc2hpZnQnIHwgJ3Jlc29uYW5jZV9lY2hvJz47XG4gIGV2ZW50SW50ZXJ2YWw6IG51bWJlcjsgLy8gc2Vjb25kc1xuICBpbml0aWFsU3BlY2llczogR2FzU3BlY2llc0lkO1xuICBpbml0aWFsVGlsdFRhcmdldDogbnVtYmVyOyAvLyBkZWdyZWVzIC00NS4uNDVcbn1cblxuZXhwb3J0IGNvbnN0IFNISUZUUzogU2hpZnRDb25maWdbXSA9IFtcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnU0hJRlQgMDEgXHUwMEI3IFFVSUVUIFBPTEFSIE5JR0hUJyxcbiAgICBzdWJ0aXRsZTogJ0FsaWduIGRpcG9sZSB0aWx0ICYgbWF0Y2ggT3h5Z2VuICgxMDBcdTIwMTMyMDAga20pIGVtZXJhbGQgZ2xvdycsXG4gICAgZ29hbEhhcm1vbnk6IDEwMCxcbiAgICBiYXNlU3Rvcm1UYXJnZXQ6IDQyLFxuICAgIHNvbGFyUHJlc3N1cmU6IDM2LFxuICAgIGFsbG93ZWRFdmVudHM6IFsnZGVuc2l0eV9zaGlmdCddLFxuICAgIGV2ZW50SW50ZXJ2YWw6IDEzLFxuICAgIGluaXRpYWxTcGVjaWVzOiAnT19NSUQnLFxuICAgIGluaXRpYWxUaWx0VGFyZ2V0OiA4LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdTSElGVCAwMiBcdTAwQjcgQVRNT1NQSEVSSUMgREVOU0lUWSBXQVZFJyxcbiAgICBzdWJ0aXRsZTogJ1VwcGVyLWFpciByZXNpc3RhbmNlIHdhcnBzIGN1cnRhaW5zIFx1MjAxNCBzaGlmdCBnYXMgYmFuZHMgdG8gbWF0Y2gnLFxuICAgIGdvYWxIYXJtb255OiAxNDAsXG4gICAgYmFzZVN0b3JtVGFyZ2V0OiA1NixcbiAgICBzb2xhclByZXNzdXJlOiA1MixcbiAgICBhbGxvd2VkRXZlbnRzOiBbJ2RlbnNpdHlfc2hpZnQnLCAnc3Vic3Rvcm0nXSxcbiAgICBldmVudEludGVydmFsOiAxMC41LFxuICAgIGluaXRpYWxTcGVjaWVzOiAnT19ISUdIJyxcbiAgICBpbml0aWFsVGlsdFRhcmdldDogLTE0LFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDMsXG4gICAgdGl0bGU6ICdTSElGVCAwMyBcdTAwQjcgR0VPTUFHTkVUSUMgU1VCU1RPUk0nLFxuICAgIHN1YnRpdGxlOiAnVHJhY2sgZGFuY2luZyBwb2xhciBhdXJvcmFsIHNwaWtlcyB3aXRoIHJhcGlkIGRpcG9sZSB0aWx0JyxcbiAgICBnb2FsSGFybW9ueTogMTc1LFxuICAgIGJhc2VTdG9ybVRhcmdldDogNjgsXG4gICAgc29sYXJQcmVzc3VyZTogNjYsXG4gICAgYWxsb3dlZEV2ZW50czogWydzdWJzdG9ybScsICdkZW5zaXR5X3NoaWZ0J10sXG4gICAgZXZlbnRJbnRlcnZhbDogOC41LFxuICAgIGluaXRpYWxTcGVjaWVzOiAnTjJfTE9XJyxcbiAgICBpbml0aWFsVGlsdFRhcmdldDogMTgsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNCxcbiAgICB0aXRsZTogJ1NISUZUIDA0IFx1MDBCNyBSRVNPTkFOQ0UgRUNIT0VTJyxcbiAgICBzdWJ0aXRsZTogJ0NvdW50ZXItdHVuZSBkZWxheWVkIGZpZWxkLWxpbmUgZW5lcmd5IGJvdW5jZXMgYmVmb3JlIGltcGFjdCcsXG4gICAgZ29hbEhhcm1vbnk6IDIxMCxcbiAgICBiYXNlU3Rvcm1UYXJnZXQ6IDc2LFxuICAgIHNvbGFyUHJlc3N1cmU6IDc1LFxuICAgIGFsbG93ZWRFdmVudHM6IFsncmVzb25hbmNlX2VjaG8nLCAnc3Vic3Rvcm0nLCAnZGVuc2l0eV9zaGlmdCddLFxuICAgIGV2ZW50SW50ZXJ2YWw6IDcuNSxcbiAgICBpbml0aWFsU3BlY2llczogJ09fTUlEJyxcbiAgICBpbml0aWFsVGlsdFRhcmdldDogLTIyLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDUsXG4gICAgdGl0bGU6ICdTSElGVCAwNSBcdTAwQjcgQ0FSUklOR1RPTiBTVVBFUlNUT1JNJyxcbiAgICBzdWJ0aXRsZTogJ0RlZmxlY3QgZXh0cmVtZSBzb2xhciBwbGFzbWEgJiB3ZWF2ZSBhIG11bHRpLWJhbmQgcG9sYXIgc3ltcGhvbnknLFxuICAgIGdvYWxIYXJtb255OiAyNjAsXG4gICAgYmFzZVN0b3JtVGFyZ2V0OiA4NixcbiAgICBzb2xhclByZXNzdXJlOiA4OCxcbiAgICBhbGxvd2VkRXZlbnRzOiBbJ3N1YnN0b3JtJywgJ2RlbnNpdHlfc2hpZnQnLCAncmVzb25hbmNlX2VjaG8nXSxcbiAgICBldmVudEludGVydmFsOiA2LjIsXG4gICAgaW5pdGlhbFNwZWNpZXM6ICdPX0hJR0gnLFxuICAgIGluaXRpYWxUaWx0VGFyZ2V0OiAyNCxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU29sYXJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjsgLy8gbm9ybWFsaXplZCB3b3JsZCBjb29yZHM6IC0xLjIgKGxlZnQpIHRvICsxLjIgKHJpZ2h0KVxuICB5OiBudW1iZXI7IC8vIC0wLjcgdG8gKzAuN1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGVuZXJneTogbnVtYmVyOyAvLyAwLi4xXG4gIHN0YXRlOiAnaW5jb21pbmcnIHwgJ2RlZmxlY3RlZCcgfCAnZnVubmVsZWQnIHwgJ2JyZWFjaCc7XG4gIGZ1bm5lbFBvbGU6IDEgfCAtMTsgLy8gbm9ydGggb3Igc291dGhcbiAgZnVubmVsVDogbnVtYmVyOyAvLyAwLi4xIGFsb25nIHBvbGFyIGN1c3BcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGh1ZTogbnVtYmVyOyAvLyAyMC4uNTAgYW1iZXIvZ29sZCBvciBjcmltc29uXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVzb25hbmNlRWNobyB7XG4gIGlkOiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7IC8vIDAgLT4gMSBhbG9uZyBmaWVsZCBsaW5lc1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICB0YXJnZXRUaWx0OiBudW1iZXI7IC8vIGNvdW50ZXItdHVuZSB0YXJnZXQgdGlsdCBkZWdcbiAgdGFyZ2V0U3RyZW5ndGg6IG51bWJlcjsgLy8gY291bnRlci10dW5lIHRhcmdldCBzdHJlbmd0aCAwLi4xMDBcbiAgcmVzb2x2ZWQ6IGJvb2xlYW47XG4gIHN1Y2Nlc3M6IGJvb2xlYW47XG4gIHBvbGU6IDEgfCAtMTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdWJzdG9ybVNwaWtlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICB0aW1lcjogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBiYXNlVGlsdDogbnVtYmVyO1xuICBhbXBsaXR1ZGU6IG51bWJlcjtcbiAgZnJlcXVlbmN5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGN1cnJlbnRUaWx0OiBudW1iZXI7XG4gIHN0YWJpbGl6ZWRQcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGVuc2l0eVNoaWZ0V2F2ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgdGltZXI6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgd2FycEludGVuc2l0eTogbnVtYmVyOyAvLyAwLi4xXG4gIHRhcmdldFNwZWNpZXM6IEdhc1NwZWNpZXNJZDtcbiAgd2F2ZVBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgaWQ6IG51bWJlcjtcbiAgdGV4dDogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICB4OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgd29ybGQgY29vcmRzXG4gIHk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbXVsYXRpb25TdGF0ZSB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgbW9kZTogR2FtZU1vZGU7XG4gIHBhdXNlZDogYm9vbGVhbjtcbiAgdGltZTogbnVtYmVyO1xuXG4gIC8vIFBsYXllciBjb250cm9sc1xuICBzdG9ybVN0cmVuZ3RoOiBudW1iZXI7IC8vIDAuLjEwMFxuICBkaXBvbGVUaWx0OiBudW1iZXI7IC8vIC00NS4uKzQ1IGRlZ3JlZXNcbiAgc3BlY2llczogR2FzU3BlY2llc0lkO1xuXG4gIC8vIER5bmFtaWMgdGFyZ2V0c1xuICB0YXJnZXRUaWx0OiBudW1iZXI7IC8vIC00NS4uKzQ1IGRlZ3JlZXNcbiAgdGFyZ2V0U3RyZW5ndGg6IG51bWJlcjsgLy8gMC4uMTAwXG4gIHRhcmdldFNwZWNpZXM6IEdhc1NwZWNpZXNJZDtcblxuICAvLyBNZXRyaWNzXG4gIHNoaWVsZEludGVncml0eTogbnVtYmVyOyAvLyAwLi4xMDBcbiAgaGFybW9ueTogbnVtYmVyOyAvLyAwLi5nb2FsSGFybW9ueSBmb3IgY3VycmVudCBzaGlmdFxuICBoYXJtb255R29hbDogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgcmVzb25hbmNlUXVhbGl0eTogbnVtYmVyOyAvLyAwLi4xIGluc3RhbnQgYWxpZ25tZW50IHF1YWxpdHlcbiAgc3RyZWFrOiBudW1iZXI7XG4gIHNoaWZ0SW5kZXg6IG51bWJlcjsgLy8gMS4uNVxuICBzaGlmdEJhbm5lclRpbWVyOiBudW1iZXI7XG4gIHNoaWZ0QmFubmVyVGV4dDogc3RyaW5nO1xuXG4gIC8vIEV2ZW50c1xuICBzdWJzdG9ybTogU3Vic3Rvcm1TcGlrZTtcbiAgZGVuc2l0eVNoaWZ0OiBEZW5zaXR5U2hpZnRXYXZlO1xuICBlY2hvZXM6IFJlc29uYW5jZUVjaG9bXTtcbiAgbmV4dEV2ZW50VGltZXI6IG51bWJlcjtcblxuICAvLyBWaXN1YWwgZmVlZGJhY2tcbiAgc2hpZWxkRmxhc2g6IG51bWJlcjsgLy8gMC4uMSByZWQvYW1iZXIgaW1wYWN0IGZsYXNoXG4gIGF1cm9yYVN1cmdlOiBudW1iZXI7IC8vIDAuLjEgaGFybW9ueSBidXJzdCBmbGFzaFxuICBkZWZsZWN0ZWRDb3VudDogbnVtYmVyO1xuICBhdXJvcmFFbGVjdHJvbnM6IG51bWJlcjtcbiAgc2F0ZWxsaXRlczogQXJyYXk8eyBhbmdsZTogbnVtYmVyOyByYWRpdXM6IG51bWJlcjsgc3BlZWQ6IG51bWJlcjsgZGFtYWdlZDogbnVtYmVyIH0+O1xuICBwYXJ0aWNsZXM6IFNvbGFyUGFydGljbGVbXTtcbiAgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdO1xuXG4gIC8vIE9zY2lsbG9zY29wZSB3YXZlZm9ybSBoaXN0b3J5ICgwLi4xKVxuICB3YXZlSGlzdG9yeVRhcmdldDogbnVtYmVyW107XG4gIHdhdmVIaXN0b3J5UGxheWVyOiBudW1iZXJbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46IEdhbWVTY3JlZW47XG4gICAgbW9kZTogR2FtZU1vZGU7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIHNoaWVsZEludGVncml0eTogbnVtYmVyO1xuICAgIGhhcm1vbnk6IG51bWJlcjtcbiAgICBzaGlmdEluZGV4OiBudW1iZXI7XG4gICAgcmVzb25hbmNlUXVhbGl0eTogbnVtYmVyO1xuICAgIHBsYXllcjoge1xuICAgICAgc3Rvcm1TdHJlbmd0aDogbnVtYmVyO1xuICAgICAgZGlwb2xlVGlsdDogbnVtYmVyO1xuICAgICAgc3BlY2llczogR2FzU3BlY2llc0lkO1xuICAgIH07XG4gICAgdGFyZ2V0czoge1xuICAgICAgc3Rvcm1TdHJlbmd0aDogbnVtYmVyO1xuICAgICAgZGlwb2xlVGlsdDogbnVtYmVyO1xuICAgICAgc3BlY2llczogR2FzU3BlY2llc0lkO1xuICAgIH07XG4gIH07XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnQobW9kZT86IEdhbWVNb2RlKTogdm9pZDtcbiAgcmVzdGFydCgpOiB2b2lkO1xuICBzZXRDb250cm9scyhwYXJhbXM6IHsgc3Rvcm1TdHJlbmd0aD86IG51bWJlcjsgZGlwb2xlVGlsdD86IG51bWJlcjsgc3BlY2llcz86IEdhc1NwZWNpZXNJZCB9KTogdm9pZDtcbiAgdHJpZ2dlckV2ZW50KGtpbmQ6ICdzdWJzdG9ybScgfCAnZGVuc2l0eV9zaGlmdCcgfCAncmVzb25hbmNlX2VjaG8nKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdBU19TUEVDSUVTLCBHQVNfU1BFQ0lFU19PUkRFUiwgdHlwZSBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICB0d2lua2xlUGhhc2U6IG51bWJlcjtcbiAgdHdpbmtsZVNwZWVkOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmlld3BvcnRNZXRyaWNzIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGVhcnRoWDogbnVtYmVyO1xuICBlYXJ0aFk6IG51bWJlcjtcbiAgZWFydGhSOiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBBdXJvcmFSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzY29wZUNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY29wZUN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuICBwdWJsaWMgbWV0cmljczogVmlld3BvcnRNZXRyaWNzID0ge1xuICAgIHdpZHRoOiAxMjgwLFxuICAgIGhlaWdodDogNzIwLFxuICAgIGVhcnRoWDogNzgwLFxuICAgIGVhcnRoWTogMzIwLFxuICAgIGVhcnRoUjogODIsXG4gICAgc2NhbGU6IDYwMCxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBzY29wZUNhbnZhcz86IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgaWYgKHNjb3BlQ2FudmFzKSB7XG4gICAgICB0aGlzLnNjb3BlQ2FudmFzID0gc2NvcGVDYW52YXM7XG4gICAgICB0aGlzLnNjb3BlQ3R4ID0gc2NvcGVDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmluaXRTdGFycygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRTdGFycygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMC41ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgdHdpbmtsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHR3aW5rbGVTcGVlZDogMC44ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC42NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3Qgd2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICBjb25zdCBoZWlnaHQgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQod2lkdGggKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaGVpZ2h0ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3dpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHtoZWlnaHR9cHhgO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICAvLyBSZXNlcnZlIGJvdHRvbSBjb25zb2xlIGhlaWdodCBhbmQgdG9wIEhVRCBoZWlnaHQgc28gRWFydGggc2l0cyBjb21mb3J0YWJseSBjZW50ZXJlZC1yaWdodFxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IGhlaWdodCA8IDUyMCB8fCB3aWR0aCA8IDY4MDtcbiAgICBjb25zdCB0b3BQYWQgPSBpc0NvbXBhY3QgPyA1NiA6IDc0O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzQ29tcGFjdCA/IDExNiA6IDEzODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BQYWQgKyB1c2FibGVIICogMC41MjtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKHdpZHRoICogMC41MiwgdXNhYmxlSCAqIDAuOTQpO1xuICAgIGNvbnN0IGVhcnRoWCA9IHdpZHRoICogKHdpZHRoIDwgNjQwID8gMC41OCA6IDAuNjEpO1xuICAgIGNvbnN0IGVhcnRoUiA9IE1hdGgubWF4KDM4LCBNYXRoLm1pbig5Miwgc2NhbGUgKiAwLjE2NSkpO1xuXG4gICAgdGhpcy5tZXRyaWNzID0ge1xuICAgICAgd2lkdGgsXG4gICAgICBoZWlnaHQsXG4gICAgICBlYXJ0aFgsXG4gICAgICBlYXJ0aFk6IGNlbnRlclksXG4gICAgICBlYXJ0aFIsXG4gICAgICBzY2FsZSxcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuc2NvcGVDYW52YXMgJiYgdGhpcy5zY29wZUN0eCkge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuc2NvcGVDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBzdyA9IE1hdGgubWF4KDEyMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IDE4MCkpO1xuICAgICAgY29uc3Qgc2ggPSBNYXRoLm1heCg0NCwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCA1OCkpO1xuICAgICAgdGhpcy5zY29wZUNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQoc3cgKiBkcHIpO1xuICAgICAgdGhpcy5zY29wZUNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHNoICogZHByKTtcbiAgICAgIHRoaXMuc2NvcGVDdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICB9XG4gIH1cblxuICAvKiogTWFwcyBub3JtYWxpemVkIHNpbXVsYXRpb24gY29vcmRzICgtMS4uKzEpIHRvIHNjcmVlbiBwaXhlbHMgKi9cbiAgcHVibGljIHdvcmxkVG9TY3JlZW4od3g6IG51bWJlciwgd3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSwgc2NhbGUgfSA9IHRoaXMubWV0cmljcztcbiAgICAvLyBJbiBzaW11bGF0aW9uLCBFYXJ0aCBpcyBhdCAoMC4yMiwgMC4wKVxuICAgIHJldHVybiB7XG4gICAgICB4OiBlYXJ0aFggKyAod3ggLSAwLjIyKSAqIHNjYWxlLFxuICAgICAgeTogZWFydGhZICsgd3kgKiBzY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLm1ldHJpY3M7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMuZHJhd0JhY2tkcm9wKGN0eCwgd2lkdGgsIGhlaWdodCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd1NreUF1cm9yYUN1cnRhaW4oY3R4LCB3aWR0aCwgaGVpZ2h0LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3U29sYXJDb3JvbmEoY3R4LCB3aWR0aCwgaGVpZ2h0LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3TWFnbmV0b3NwaGVyZShjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdEZW5zaXR5U2hpZnRXYXZlcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdTb2xhclBhcnRpY2xlcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdQb2xhckF1cm9yYXMoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3RWFydGhBbmRTaGVsbHMoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3U2F0ZWxsaXRlcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdSZXNvbmFuY2VFY2hvZXMoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3VGlsdERpYWwoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3Q2FsbG91dHMoY3R4LCBzdGF0ZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIHRoaXMucmVuZGVyT3NjaWxsb3Njb3BlKHN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZVxuICApOiB2b2lkIHtcbiAgICAvLyBEZWVwIG1pZG5pZ2h0LWluZGlnbyAvIG9ic2lkaWFuIHNwYWNlIGdyYWRpZW50XG4gICAgY29uc3QgYmcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgdywgaCk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMDQwNzEyJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAuNDUsICcjMDcwZjIxJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMDkxNTI5Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBvc2NpbGxvc2NvcGUgcG9sYXIgdmVjdG9yIGdyaWRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQzLCAyMjgsIDI1NSwgMC4wNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBncmlkU3RlcCA9IDY0O1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSBncmlkU3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29uY2VudHJpYyByYW5nZSByaW5ncyBhcm91bmQgRWFydGhcbiAgICBjb25zdCB7IGVhcnRoWCwgZWFydGhZLCBlYXJ0aFIgfSA9IHRoaXMubWV0cmljcztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0MywgMjI4LCAyNTUsIDAuMDYpJztcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDhdKTtcbiAgICBmb3IgKGNvbnN0IG11bHQgb2YgWzIuMSwgMy4yLCA0LjRdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVhcnRoWCwgZWFydGhZLCBlYXJ0aFIgKiBtdWx0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFR3aW5rbGluZyBzdGFyZmllbGRcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3ID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogc3QudHdpbmtsZVNwZWVkICsgc3QudHdpbmtsZVBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTUsIDIzNiwgMjU1LCAkeyhzdC5hbHBoYSAqIHR3KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdC54ICogdywgc3QueSAqIGgsIHN0LnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2t5QXVyb3JhQ3VydGFpbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW11bGF0aW9uU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgLy8gU3dlZXBpbmcgbHVtaW5vdXMgcG9sYXItbmlnaHQgYXVyb3JhIHJpYmJvbiBpbiB0aGUgdXBwZXIgc2t5IGJhY2tkcm9wXG4gICAgY29uc3Qgc3BlYyA9IEdBU19TUEVDSUVTW3N0YXRlLnNwZWNpZXNdO1xuICAgIGNvbnN0IFtyMSwgZzEsIGIxXSA9IHNwZWMucmdiO1xuICAgIGNvbnN0IFtyMiwgZzIsIGIyXSA9IHNwZWMucmdiMjtcbiAgICBjb25zdCBpbnRlbnNpdHkgPVxuICAgICAgMC4yMiArIHN0YXRlLnJlc29uYW5jZVF1YWxpdHkgKiAwLjU1ICsgc3RhdGUuYXVyb3JhU3VyZ2UgKiAwLjM1O1xuICAgIGNvbnN0IHdhcnAgPSBzdGF0ZS5kZW5zaXR5U2hpZnQuYWN0aXZlID8gc3RhdGUuZGVuc2l0eVNoaWZ0LndhcnBJbnRlbnNpdHkgOiAwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuXG4gICAgY29uc3QgcmliYm9uQ291bnQgPSAzO1xuICAgIGZvciAobGV0IGxheWVyID0gMDsgbGF5ZXIgPCByaWJib25Db3VudDsgbGF5ZXIrKykge1xuICAgICAgY29uc3QgYmFzZVkgPSBoICogKDAuMTcgKyBsYXllciAqIDAuMDY1KTtcbiAgICAgIGNvbnN0IGN1cnRhaW5IID0gaCAqICgwLjI0ICsgc3RhdGUucmVzb25hbmNlUXVhbGl0eSAqIDAuMTEpO1xuICAgICAgY29uc3Qgc2VnbWVudHMgPSA1MjtcblxuICAgICAgLy8gRHJhdyBsdW1pbm91cyBnbG93aW5nIGxvd2VyLWVkZ2UgcmliYm9uIHN0cm9rZSArIHZlcnRpY2FsIHNoaW1tZXJpbmcgY3VydGFpbiByYXlzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdDAgPSBpIC8gc2VnbWVudHM7XG4gICAgICAgIGNvbnN0IHQxID0gKGkgKyAxKSAvIHNlZ21lbnRzO1xuICAgICAgICBjb25zdCB4MCA9IHcgKiAoMC4wMiArIHQwICogMC45Nik7XG4gICAgICAgIGNvbnN0IHgxID0gdyAqICgwLjAyICsgdDEgKiAwLjk2KTtcblxuICAgICAgICBjb25zdCB3YXZlMCA9XG4gICAgICAgICAgTWF0aC5zaW4odDAgKiA1LjQgKyBzdGF0ZS50aW1lICogKDAuNzIgKyBsYXllciAqIDAuMjIpICsgc3RhdGUuZGlwb2xlVGlsdCAqIDAuMDM1ICsgbGF5ZXIgKiAxLjEpICpcbiAgICAgICAgICAgICgyNiArIHdhcnAgKiAyOCkgK1xuICAgICAgICAgIE1hdGguY29zKHQwICogMTEuMiAtIHN0YXRlLnRpbWUgKiAxLjEgKyBsYXllcikgKiAoOSArIHdhcnAgKiAxNSk7XG4gICAgICAgIGNvbnN0IHdhdmUxID1cbiAgICAgICAgICBNYXRoLnNpbih0MSAqIDUuNCArIHN0YXRlLnRpbWUgKiAoMC43MiArIGxheWVyICogMC4yMikgKyBzdGF0ZS5kaXBvbGVUaWx0ICogMC4wMzUgKyBsYXllciAqIDEuMSkgKlxuICAgICAgICAgICAgKDI2ICsgd2FycCAqIDI4KSArXG4gICAgICAgICAgTWF0aC5jb3ModDEgKiAxMS4yIC0gc3RhdGUudGltZSAqIDEuMSArIGxheWVyKSAqICg5ICsgd2FycCAqIDE1KTtcblxuICAgICAgICBjb25zdCBlZGdlRmFkZSA9IE1hdGgucG93KE1hdGguc2luKHQwICogTWF0aC5QSSksIDAuNzUpO1xuICAgICAgICBjb25zdCBzaGltbWVyID0gMC42MiArIDAuMzggKiBNYXRoLnNpbih0MCAqIDIyICsgc3RhdGUudGltZSAqIDIuNiArIGxheWVyICogMS43KTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBlZGdlRmFkZSAqIHNoaW1tZXIgKiBpbnRlbnNpdHkgKiAobGF5ZXIgPT09IDAgPyAwLjQyIDogbGF5ZXIgPT09IDEgPyAwLjI4IDogMC4yKTtcblxuICAgICAgICBjb25zdCB5MCA9IGJhc2VZICsgd2F2ZTA7XG4gICAgICAgIGNvbnN0IHkxID0gYmFzZVkgKyB3YXZlMTtcblxuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4MCwgeTAgKyBjdXJ0YWluSCAqIDAuMTIpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeDEsIHkxICsgY3VydGFpbkggKiAwLjEyKTtcblxuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHgwLCB5MCAtIGN1cnRhaW5IICogMC44NSwgeDAsIHkwICsgY3VydGFpbkggKiAwLjE4KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtyMn0sICR7ZzJ9LCAke2IyfSwgMClgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoJHtyMX0sICR7ZzF9LCAke2IxfSwgJHsoYWxwaGEgKiAwLjgyKS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NiwgYHJnYmEoJHtyMn0sICR7ZzJ9LCAke2IyfSwgJHsoYWxwaGEgKiAxLjI1KS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoJHtyMX0sICR7ZzF9LCAke2IxfSwgMClgKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHgwLCB5MCArIGN1cnRhaW5IICogMC4xNik7XG4gICAgICAgIGN0eC5saW5lVG8oeDEsIHkxICsgY3VydGFpbkggKiAwLjE2KTtcbiAgICAgICAgY3R4LmxpbmVUbyh4MSwgeTEgLSBjdXJ0YWluSCAqIDAuODYpO1xuICAgICAgICBjdHgubGluZVRvKHgwLCB5MCAtIGN1cnRhaW5IICogMC44Nik7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U29sYXJDb3JvbmEoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgX3c6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdG9ybU5vcm0gPSBzdGF0ZS5zdG9ybVN0cmVuZ3RoIC8gMTAwO1xuICAgIGNvbnN0IHN1blggPSAtODA7XG4gICAgY29uc3Qgc3VuWSA9IHRoaXMubWV0cmljcy5lYXJ0aFk7XG4gICAgY29uc3QgcmFkaXVzID0gMjEwICsgc3Rvcm1Ob3JtICogMTQwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ2xpZ2h0ZXInO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3VuWCwgc3VuWSwgMzAsIHN1blgsIHN1blksIHJhZGl1cyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjQsIDEzMCwgJHsoMC40MiArIHN0b3JtTm9ybSAqIDAuMzUpLnRvRml4ZWQoMyl9KWApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsIGByZ2JhKDI1NSwgMTM2LCA0OCwgJHsoMC4yNCArIHN0b3JtTm9ybSAqIDAuMjgpLnRvRml4ZWQoMyl9KWApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNywgYHJnYmEoMjU1LCA2MiwgOTIsICR7KDAuMDggKyBzdG9ybU5vcm0gKiAwLjE0KS50b0ZpeGVkKDMpfSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDUwLCA4MCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgcmFkaXVzICsgNDAsIGgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNYWduZXRvc3BoZXJlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSwgZWFydGhSLCBzY2FsZSB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IHN0b3JtTm9ybSA9IHN0YXRlLnN0b3JtU3RyZW5ndGggLyAxMDA7XG4gICAgY29uc3QgdGlsdFJhZCA9IChzdGF0ZS5kaXBvbGVUaWx0ICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgYm93UiA9ICgwLjQ2IC0gc3Rvcm1Ob3JtICogMC4xMykgKiBzY2FsZTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIC8vIDEuIEJvdyBzaG9jayAvIE1hZ25ldG9wYXVzZSBwYXJhYm9saWMgc2hpZWxkIGN1cnZlIG9uIHN1bndhcmQgc2lkZVxuICAgIGNvbnN0IHNoaWVsZFJlZCA9IHN0YXRlLnNoaWVsZEZsYXNoO1xuICAgIGNvbnN0IGJvd0NvbG9yID1cbiAgICAgIHNoaWVsZFJlZCA+IDAuMTVcbiAgICAgICAgPyBgcmdiYSgyNTUsICR7TWF0aC5yb3VuZCgxMTAgLSBzaGllbGRSZWQgKiA1MCl9LCAxMTUsICR7KDAuNSArIHNoaWVsZFJlZCAqIDAuNCkudG9GaXhlZCgzKX0pYFxuICAgICAgICA6IGByZ2JhKDQzLCAyMjgsIDI1NSwgJHsoMC4zNSArIHN0YXRlLnJlc29uYW5jZVF1YWxpdHkgKiAwLjM4KS50b0ZpeGVkKDMpfSlgO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm93Q29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNiArIHNoaWVsZFJlZCAqIDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAtMjQ7IGkgPD0gMjQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyAyNDsgLy8gLTEuLjFcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5QSSArIHQgKiAxLjI1O1xuICAgICAgLy8gUGFyYWJvbGljIGZsYXJlIGludG8gdGhlIG1hZ25ldG90YWlsIG9uIHRoZSByaWdodFxuICAgICAgY29uc3QgZmxhcmUgPSAxICsgdCAqIHQgKiAwLjc1O1xuICAgICAgY29uc3QgcHggPSBlYXJ0aFggKyBNYXRoLmNvcyhhbmdsZSkgKiBib3dSICogKDAuOTUgLSB0ICogdCAqIDAuMTgpO1xuICAgICAgY29uc3QgcHkgPSBlYXJ0aFkgKyBNYXRoLnNpbihhbmdsZSkgKiBib3dSICogZmxhcmU7XG4gICAgICBpZiAoaSA9PT0gLTI0KSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU29mdCBvdXRlciBnbG93IG9mIGJvdyBzaG9ja1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBzaGllbGRSZWQgPiAwLjE1XG4gICAgICAgID8gYHJnYmEoMjU1LCA3MiwgMTAyLCAkeygwLjIyICsgc2hpZWxkUmVkICogMC4yNSkudG9GaXhlZCgzKX0pYFxuICAgICAgICA6ICdyZ2JhKDQzLCAyMjgsIDI1NSwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAyLiBEaXBvbGUgZmllbGQgbGluZXM6IHIgPSBMICogY29zXjIobGFtYmRhKSwgY29tcHJlc3NlZCBvbiBzdW53YXJkIHNpZGUsIHN0cmV0Y2hlZCBvbiBuaWdodCBzaWRlXG4gICAgY3R4LnRyYW5zbGF0ZShlYXJ0aFgsIGVhcnRoWSk7XG4gICAgY3R4LnJvdGF0ZSh0aWx0UmFkKTtcblxuICAgIGNvbnN0IHNoZWxscyA9IFsyLjA1LCAyLjc1LCAzLjU1LCA0LjM1XTtcbiAgICBjb25zdCBkYXlDb21wcmVzcyA9IDAuODggLSBzdG9ybU5vcm0gKiAwLjI0O1xuICAgIGNvbnN0IG5pZ2h0U3RyZXRjaCA9IDEuMjIgKyBzdG9ybU5vcm0gKiAwLjM2O1xuXG4gICAgZm9yIChsZXQgc0lkeCA9IDA7IHNJZHggPCBzaGVsbHMubGVuZ3RoOyBzSWR4KyspIHtcbiAgICAgIGNvbnN0IEwgPSBlYXJ0aFIgKiBzaGVsbHNbc0lkeF07XG4gICAgICBjb25zdCBhbHBoYSA9ICgwLjM0IC0gc0lkeCAqIDAuMDU1KSArIHN0YXRlLnJlc29uYW5jZVF1YWxpdHkgKiAwLjE4O1xuXG4gICAgICAvLyBMZWZ0IChzdW53YXJkKSBhbmQgUmlnaHQgKG5pZ2h0c2lkZSkgbG9iZXNcbiAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbLTEsIDFdKSB7XG4gICAgICAgIGNvbnN0IHN0cmV0Y2ggPSBzaWRlID09PSAtMSA/IGRheUNvbXByZXNzIDogbmlnaHRTdHJldGNoO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICAgIHNJZHggPT09IDFcbiAgICAgICAgICAgID8gYHJnYmEoNzQsIDI0NSwgMjU1LCAke2FscGhhLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgICAgIDogYHJnYmEoMzQsIDE5OCwgMjMyLCAkeyhhbHBoYSAqIDAuODUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBzSWR4ID09PSAwID8gMS44IDogMS4yNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjb25zdCBzdGVwcyA9IDQwO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8PSBzdGVwczsgaysrKSB7XG4gICAgICAgICAgY29uc3QgbGF0ID0gLU1hdGguUEkgKiAwLjQ0ICsgKGsgLyBzdGVwcykgKiBNYXRoLlBJICogMC44ODtcbiAgICAgICAgICBjb25zdCByID0gTCAqIE1hdGguY29zKGxhdCkgKiBNYXRoLmNvcyhsYXQpO1xuICAgICAgICAgIGNvbnN0IHggPSBzaWRlICogTWF0aC5jb3MobGF0KSAqIHIgKiBzdHJldGNoO1xuICAgICAgICAgIGNvbnN0IHkgPSBNYXRoLnNpbihsYXQpICogcjtcbiAgICAgICAgICBpZiAoayA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFBvbGFyIGN1c3AgZnVubmVsIGxpbmVzIChvcGVuIGZpZWxkIGxpbmVzIGd1aWRpbmcgZWxlY3Ryb25zIGludG8gcG9sZXMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAyNTAsIDI1NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA2XSk7XG4gICAgZm9yIChjb25zdCBwb2xlIG9mIFstMSwgMV0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgcG9sZSAqIGVhcnRoUiAqIDEuMDUpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICAgIC1lYXJ0aFIgKiAxLjEsXG4gICAgICAgIHBvbGUgKiBlYXJ0aFIgKiAyLjIsXG4gICAgICAgIC1lYXJ0aFIgKiAyLjYsXG4gICAgICAgIHBvbGUgKiBlYXJ0aFIgKiAyLjlcbiAgICAgICk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgcG9sZSAqIGVhcnRoUiAqIDEuMDUpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICAgIGVhcnRoUiAqIDEuNixcbiAgICAgICAgcG9sZSAqIGVhcnRoUiAqIDIuMSxcbiAgICAgICAgZWFydGhSICogNC40LFxuICAgICAgICBwb2xlICogZWFydGhSICogMS40XG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlbnNpdHlTaGlmdFdhdmVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgaWYgKCFzdGF0ZS5kZW5zaXR5U2hpZnQuYWN0aXZlIHx8IHN0YXRlLmRlbnNpdHlTaGlmdC53YXJwSW50ZW5zaXR5IDw9IDAuMDIpIHJldHVybjtcblxuICAgIGNvbnN0IHsgZWFydGhYLCBlYXJ0aFksIGVhcnRoUiB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IHNwZWMgPSBHQVNfU1BFQ0lFU1tzdGF0ZS5kZW5zaXR5U2hpZnQudGFyZ2V0U3BlY2llc107XG4gICAgY29uc3QgW3IsIGcsIGJdID0gc3BlYy5yZ2I7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gc3RhdGUuZGVuc2l0eVNoaWZ0LndhcnBJbnRlbnNpdHk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgZm9yIChsZXQgcmluZyA9IDA7IHJpbmcgPCAzOyByaW5nKyspIHtcbiAgICAgIGNvbnN0IGJhc2VSID0gZWFydGhSICogKDEuMjggKyByaW5nICogMC4yOCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke3J9LCAke2d9LCAke2J9LCAkeygwLjI4ICogaW50ZW5zaXR5KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDY0OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gNjQpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHJpcHBsZSA9XG4gICAgICAgICAgTWF0aC5zaW4oYSAqIDYgKyBzdGF0ZS5kZW5zaXR5U2hpZnQud2F2ZVBoYXNlICsgcmluZyAqIDEuNCkgKlxuICAgICAgICAgICg3ICsgaW50ZW5zaXR5ICogNik7XG4gICAgICAgIGNvbnN0IHB4ID0gZWFydGhYICsgTWF0aC5jb3MoYSkgKiAoYmFzZVIgKyByaXBwbGUpO1xuICAgICAgICBjb25zdCBweSA9IGVhcnRoWSArIE1hdGguc2luKGEpICogKGJhc2VSICsgcmlwcGxlKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTb2xhclBhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHNwZWMgPSBHQVNfU1BFQ0lFU1tzdGF0ZS5zcGVjaWVzXTtcbiAgICBjb25zdCBbYXIsIGFnLCBhYl0gPSBzcGVjLnJnYjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGZvciAoY29uc3QgcCBvZiBzdGF0ZS5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihwLngsIHAueSk7XG4gICAgICBjb25zdCBmYWRlID0gTWF0aC5taW4oMSwgcC5saWZlICogNCkgKiBNYXRoLm1heCgwLCAxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcblxuICAgICAgaWYgKHAuc3RhdGUgPT09ICdmdW5uZWxlZCcpIHtcbiAgICAgICAgLy8gRWxlY3Ryb25zIHNwaXJhbGluZyBkb3duIHBvbGFyIGN1c3BzIGdsb3cgaW4gdGhlIGFjdGl2ZSBhdXJvcmEgc3BlY2llcyBjb2xvciFcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHthcn0sICR7YWd9LCAke2FifSwgJHsoMC44NSAqIGZhZGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI1NSwgMjU1LCAkeygwLjkgKiBmYWRlKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgcC5zaXplICogMS4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2UgaWYgKHAuc3RhdGUgPT09ICdicmVhY2gnKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgNjQsIDk2LCAkeygwLjkgKiBmYWRlKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocG9zLngsIHBvcy55KTtcbiAgICAgICAgY3R4LmxpbmVUbyhwb3MueCAtIHAudnggKiAxOCwgcG9zLnkgLSBwLnZ5ICogMTgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBJbmNvbWluZyAmIGRlZmxlY3RlZCBnb2xkZW4vYW1iZXIvY3JpbXNvbiBzb2xhciBwbGFzbWEgc3RyZWFrc1xuICAgICAgICBjb25zdCBhbHBoYSA9IChwLnN0YXRlID09PSAnZGVmbGVjdGVkJyA/IDAuNjIgOiAwLjgpICogZmFkZTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYGhzbGEoJHtwLmh1ZS50b0ZpeGVkKDApfSwgOTglLCA2MiUsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHAuc2l6ZSAqIDAuODU7XG4gICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHBvcy54LCBwb3MueSk7XG4gICAgICAgIGN0eC5saW5lVG8ocG9zLnggLSBwLnZ4ICogMjIsIHBvcy55IC0gcC52eSAqIDIyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb2xhckF1cm9yYXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IGVhcnRoWCwgZWFydGhZLCBlYXJ0aFIgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCB0aWx0UmFkID0gKHN0YXRlLmRpcG9sZVRpbHQgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBzcGVjID0gR0FTX1NQRUNJRVNbc3RhdGUuc3BlY2llc107XG4gICAgY29uc3QgW3IxLCBnMSwgYjFdID0gc3BlYy5yZ2I7XG4gICAgY29uc3QgW3IyLCBnMiwgYjJdID0gc3BlYy5yZ2IyO1xuICAgIGNvbnN0IHBvd2VyID0gMC4zNSArIHN0YXRlLnJlc29uYW5jZVF1YWxpdHkgKiAwLjc1ICsgc3RhdGUuYXVyb3JhU3VyZ2UgKiAwLjQ1O1xuICAgIGNvbnN0IHdhcnAgPSBzdGF0ZS5kZW5zaXR5U2hpZnQuYWN0aXZlID8gc3RhdGUuZGVuc2l0eVNoaWZ0LndhcnBJbnRlbnNpdHkgOiAwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGVhcnRoWCwgZWFydGhZKTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG5cbiAgICAvLyBOb3J0aCAoLTEpIGFuZCBTb3V0aCAoKzEpIG1hZ25ldGljIHBvbGUgYXVyb3JhIGNyb3ducy9jdXJ0YWluc1xuICAgIGZvciAoY29uc3QgcG9sZSBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBzaGVsbFIgPSBlYXJ0aFIgKiBzcGVjLnNoZWxsUmFkaXVzU2NhbGU7XG4gICAgICBjb25zdCByYXlDb3VudCA9IDI0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYXlDb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBpIC8gKHJheUNvdW50IC0gMSkgLSAwLjU7IC8vIC0wLjUuLjAuNVxuICAgICAgICBjb25zdCBiYXNlQW5nbGUgPSBwb2xlICogKE1hdGguUEkgLyAyKSArIHUgKiAxLjA1O1xuICAgICAgICBjb25zdCBzd2F5ID1cbiAgICAgICAgICBNYXRoLnNpbihzdGF0ZS50aW1lICogMi40ICsgaSAqIDAuNTUgKyBwb2xlKSAqICgwLjA0ICsgd2FycCAqIDAuMDkpO1xuICAgICAgICBjb25zdCBhbmdsZSA9IGJhc2VBbmdsZSArIHN3YXk7XG5cbiAgICAgICAgY29uc3QgcmF5TGVuID1cbiAgICAgICAgICBlYXJ0aFIgKlxuICAgICAgICAgICgwLjMyICsgcG93ZXIgKiAwLjQyKSAqXG4gICAgICAgICAgKDAuNyArIDAuMyAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiAzLjEgKyBpICogMC45KSk7XG4gICAgICAgIGNvbnN0IHgwID0gTWF0aC5jb3MoYW5nbGUpICogKHNoZWxsUiAqIDAuODYpO1xuICAgICAgICBjb25zdCB5MCA9IE1hdGguc2luKGFuZ2xlKSAqIChzaGVsbFIgKiAwLjg2KTtcbiAgICAgICAgY29uc3QgeDEgPSBNYXRoLmNvcyhhbmdsZSkgKiAoc2hlbGxSICogMC44NiArIHJheUxlbik7XG4gICAgICAgIGNvbnN0IHkxID0gTWF0aC5zaW4oYW5nbGUpICogKHNoZWxsUiAqIDAuODYgKyByYXlMZW4pO1xuXG4gICAgICAgIGNvbnN0IGVkZ2VGYWRlID0gMSAtIE1hdGguYWJzKHUgKiAyKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh4MCwgeTAsIHgxLCB5MSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKCR7cjF9LCAke2cxfSwgJHtiMX0sICR7KDAuNzIgKiBlZGdlRmFkZSAqIHBvd2VyKS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoJHtyMn0sICR7ZzJ9LCAke2IyfSwgJHsoMC40MiAqIGVkZ2VGYWRlICogcG93ZXIpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgke3IyfSwgJHtnMn0sICR7YjJ9LCAwKWApO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0LjIgKyBwb3dlciAqIDIuNjtcbiAgICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgICAgY3R4LmxpbmVUbyh4MSwgeTEpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VhcnRoQW5kU2hlbGxzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSwgZWFydGhSIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgdGlsdFJhZCA9IChzdGF0ZS5kaXBvbGVUaWx0ICogTWF0aC5QSSkgLyAxODA7XG5cbiAgICAvLyAxLiBBdG1vc3BoZXJpYyBhbHRpdHVkZSBzaGVsbHMgKE4yIExvdywgTyBNaWQsIE8qIEhpZ2gpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEdBU19TUEVDSUVTX09SREVSKSB7XG4gICAgICBjb25zdCBzcCA9IEdBU19TUEVDSUVTW2lkXTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGF0ZS5zcGVjaWVzID09PSBpZDtcbiAgICAgIGNvbnN0IGlzVGFyZ2V0ID0gc3RhdGUudGFyZ2V0U3BlY2llcyA9PT0gaWQgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCByID0gZWFydGhSICogc3Auc2hlbGxSYWRpdXNTY2FsZTtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhlYXJ0aFgsIGVhcnRoWSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3AucHJpbWFyeUNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBzcC5wcmltYXJ5Q29sb3I7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICB9IGVsc2UgaWYgKGlzVGFyZ2V0KSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNwLmdsb3dDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4MCwgMjEwLCAyNTUsIDAuMTMpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBFYXJ0aCBjb3JlIGdsb2JlIChzdW5saXQgY3Jlc2NlbnQgb24gbGVmdCwgcG9sYXItbmlnaHQgb2JzaWRpYW4gb24gcmlnaHQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBnbG9iZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBlYXJ0aFggLSBlYXJ0aFIgKiAwLjQ1LFxuICAgICAgZWFydGhZIC0gZWFydGhSICogMC4xLFxuICAgICAgZWFydGhSICogMC4xLFxuICAgICAgZWFydGhYLFxuICAgICAgZWFydGhZLFxuICAgICAgZWFydGhSXG4gICAgKTtcbiAgICBnbG9iZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMWU1Yjg4Jyk7XG4gICAgZ2xvYmVHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnIzBkMjY0NycpO1xuICAgIGdsb2JlR3JhZC5hZGRDb2xvclN0b3AoMC44NSwgJyMwNjExMjQnKTtcbiAgICBnbG9iZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwYTE4Jyk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvYmVHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGVhcnRoWCwgZWFydGhZLCBlYXJ0aFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ2xpcCB0byBFYXJ0aCBkaXNrIGZvciBzdWJ0bGUgdmVjdG9yIGxhdGl0dWRlL2xvbmdpdHVkZSBsaW5lcyAmIHBvbGFyIG5pZ2h0IGxpZ2h0c1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZWFydGhYLCBlYXJ0aFksIGVhcnRoUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjdHgudHJhbnNsYXRlKGVhcnRoWCwgZWFydGhZKTtcbiAgICBjdHgucm90YXRlKHRpbHRSYWQpO1xuXG4gICAgLy8gTGF0aXR1ZGUgLyBsb25naXR1ZGUgdmVjdG9yIGFyY3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5MiwgMjAwLCAyNTUsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGNvbnN0IGxhdCBvZiBbLTAuNTUsIDAsIDAuNTVdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1lYXJ0aFIsIGxhdCAqIGVhcnRoUik7XG4gICAgICBjdHgubGluZVRvKGVhcnRoUiwgbGF0ICogZWFydGhSKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBsb24gb2YgWy0wLjQ1LCAwLCAwLjQ1XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgTWF0aC5hYnMobG9uKSAqIGVhcnRoUiArIDEwLCBlYXJ0aFIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBEaXBvbGUgbWFnbmV0aWMgYXhpcyBiYXIgaW5zaWRlIEVhcnRoXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDMsIDIyOCwgMjU1LCAwLjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIC1lYXJ0aFIgKiAwLjk2KTtcbiAgICBjdHgubGluZVRvKDAsIGVhcnRoUiAqIDAuOTYpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gU3VidGxlIHBvbGFyIG9ic2VydmF0b3J5IGxpZ2h0cyBvbiBuaWdodCBzaWRlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjIwLCAxNDAsIDAuNTUpJztcbiAgICBjb25zdCBsaWdodHMgPSBbXG4gICAgICBbMC4zMiwgLTAuNDVdLFxuICAgICAgWzAuNDQsIC0wLjMyXSxcbiAgICAgIFswLjI1LCAtMC41OF0sXG4gICAgICBbMC40OCwgMC4xMl0sXG4gICAgICBbMC4zOCwgMC4zNl0sXG4gICAgICBbMC4yOCwgMC41Ml0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtseCwgbHldIG9mIGxpZ2h0cykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhseCAqIGVhcnRoUiwgbHkgKiBlYXJ0aFIsIDEuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3Vud2FyZCBhdG1vc3BoZXJlIHJpbSBnbG93XG4gICAgY29uc3QgcmltR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChcbiAgICAgIGVhcnRoWCAtIGVhcnRoUixcbiAgICAgIGVhcnRoWSxcbiAgICAgIGVhcnRoWCArIGVhcnRoUixcbiAgICAgIGVhcnRoWVxuICAgICk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTEwLCAyMzIsIDI1NSwgMC44NSknKTtcbiAgICByaW1HcmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSg0MywgMTg1LCAyNTUsIDAuMzUpJyk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMzUsIDkwLCAxNzUsIDAuMiknKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSByaW1HcmFkO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZWFydGhYLCBlYXJ0aFksIGVhcnRoUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE4gLyBTIG1hZ25ldGljIHBvbGUgaW5kaWNhdG9yc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShlYXJ0aFgsIGVhcnRoWSk7XG4gICAgY3R4LnJvdGF0ZSh0aWx0UmFkKTtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdiZjVmZic7XG4gICAgY3R4LmZpbGxUZXh0KCdOJywgMCwgLWVhcnRoUiAqIDAuNzgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMjMsIDI0NSwgMjU1LCAwLjY1KSc7XG4gICAgY3R4LmZpbGxUZXh0KCdTJywgMCwgZWFydGhSICogMC43OCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTYXRlbGxpdGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSwgZWFydGhSIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHNhdCBvZiBzdGF0ZS5zYXRlbGxpdGVzKSB7XG4gICAgICBjb25zdCByID0gZWFydGhSICogc2F0LnJhZGl1cztcbiAgICAgIGNvbnN0IHN4ID0gZWFydGhYICsgTWF0aC5jb3Moc2F0LmFuZ2xlKSAqIHI7XG4gICAgICBjb25zdCBzeSA9IGVhcnRoWSArIE1hdGguc2luKHNhdC5hbmdsZSkgKiByO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgICAgY3R4LnJvdGF0ZShzYXQuYW5nbGUgKyBNYXRoLlBJIC8gMik7XG5cbiAgICAgIC8vIFNvbGFyIHBhbmVsc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNhdC5kYW1hZ2VkID4gMC4xID8gJyNmZjU0NzAnIDogJyM0ZGUwZmYnO1xuICAgICAgY3R4LmZpbGxSZWN0KC03LCAtMS41LCA0LjUsIDMpO1xuICAgICAgY3R4LmZpbGxSZWN0KDIuNSwgLTEuNSwgNC41LCAzKTtcbiAgICAgIC8vIENvcmUgY2hhc3Npc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNhdC5kYW1hZ2VkID4gMC4xID8gJyNmZmQwZDgnIDogJyNlNmY3ZmYnO1xuICAgICAgY3R4LmZpbGxSZWN0KC0yLCAtMiwgNCwgNCk7XG5cbiAgICAgIGlmIChzYXQuZGFtYWdlZCA+IDAuMSkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDg0LCAxMTIsICR7c2F0LmRhbWFnZWQudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIDggKyAoMSAtIHNhdC5kYW1hZ2VkKSAqIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Jlc29uYW5jZUVjaG9lcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGlmIChzdGF0ZS5lY2hvZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCB7IGVhcnRoWCwgZWFydGhZLCBlYXJ0aFIgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCB0aWx0UmFkID0gKHN0YXRlLmRpcG9sZVRpbHQgKiBNYXRoLlBJKSAvIDE4MDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGZvciAoY29uc3QgZWNobyBvZiBzdGF0ZS5lY2hvZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBlY2hvLnByb2dyZXNzKTtcbiAgICAgIC8vIEJvdW5jZSB0cmF2ZWxzIGlud2FyZCBmcm9tIG91dGVyIGRpcG9sZSBzaGVsbCB0b3dhcmQgRWFydGgncyBwb2xhciBjdXNwXG4gICAgICBjb25zdCBkaXN0ID0gZWFydGhSICogKDMuOCAqICgxIC0gdCkgKyAxLjI1ICogdCk7XG4gICAgICBjb25zdCBhbmdsZSA9XG4gICAgICAgIHRpbHRSYWQgKyAoZWNoby5wb2xlID09PSAxID8gLU1hdGguUEkgKiAwLjUgOiBNYXRoLlBJICogMC41KSAtICgxIC0gdCkgKiAwLjc7XG4gICAgICBjb25zdCBleCA9IGVhcnRoWCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICBjb25zdCBleSA9IGVhcnRoWSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3Q7XG5cbiAgICAgIGNvbnN0IGNvbG9yID0gZWNoby5yZXNvbHZlZFxuICAgICAgICA/IGVjaG8uc3VjY2Vzc1xuICAgICAgICAgID8gJyMxOGYyYTInXG4gICAgICAgICAgOiAnI2ZmNTQ3MCdcbiAgICAgICAgOiAnIzJiZTRmZic7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZXgsIGV5LCAxMSArICgxIC0gdCkgKiAxNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGV4LCBleSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBpZiAoIWVjaG8ucmVzb2x2ZWQpIHtcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDdmOWZmJztcbiAgICAgICAgY29uc3Qgc2lnbiA9IGVjaG8udGFyZ2V0VGlsdCA+PSAwID8gJysnIDogJyc7XG4gICAgICAgIGN0eC5maWxsVGV4dChgRUNITyAke3NpZ259JHtlY2hvLnRhcmdldFRpbHR9XHUwMEIwYCwgZXgsIGV5IC0gMTgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaWx0RGlhbChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSwgZWFydGhSIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgZGlhbFIgPSBlYXJ0aFIgKiAxLjkyO1xuICAgIGNvbnN0IGFjdGl2ZVRhcmdldFRpbHQgPSBzdGF0ZS5zdWJzdG9ybS5hY3RpdmVcbiAgICAgID8gc3RhdGUuc3Vic3Rvcm0uY3VycmVudFRpbHRcbiAgICAgIDogc3RhdGUudGFyZ2V0VGlsdDtcblxuICAgIGNvbnN0IHBsYXllckFuZ2xlID0gLU1hdGguUEkgLyAyICsgKHN0YXRlLmRpcG9sZVRpbHQgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCB0YXJnZXRBbmdsZSA9IC1NYXRoLlBJIC8gMiArIChhY3RpdmVUYXJnZXRUaWx0ICogTWF0aC5QSSkgLyAxODA7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU3VidGxlIGFyYyBmcm9tIC00NVx1MDBCMCB0byArNDVcdTAwQjAgYWJvdmUgTm9ydGggcG9sZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMjE1LCAyNTUsIDAuMjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhlYXJ0aFgsIGVhcnRoWSwgZGlhbFIsIC1NYXRoLlBJIC8gMiAtIE1hdGguUEkgLyA0LCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJIC8gNCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVGFyZ2V0IHRpbHQgbWFya2VyIChhbWJlciBwdWxzaW5nIGNoZXZyb24gZHVyaW5nIHN1YnN0b3JtLCBlbWVyYWxkL2N5YW4gbm9ybWFsbHkpXG4gICAgY29uc3QgdHggPSBlYXJ0aFggKyBNYXRoLmNvcyh0YXJnZXRBbmdsZSkgKiBkaWFsUjtcbiAgICBjb25zdCB0eSA9IGVhcnRoWSArIE1hdGguc2luKHRhcmdldEFuZ2xlKSAqIGRpYWxSO1xuICAgIGNvbnN0IGlzU3Vic3Rvcm0gPSBzdGF0ZS5zdWJzdG9ybS5hY3RpdmU7XG4gICAgY29uc3QgdGFyZ2V0Q29sb3IgPSBpc1N1YnN0b3JtID8gJyNmZmJlM2QnIDogJyMxOGYyYTInO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHR4LCB0eSk7XG4gICAgY3R4LnJvdGF0ZSh0YXJnZXRBbmdsZSArIE1hdGguUEkgLyAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdGFyZ2V0Q29sb3I7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gdGFyZ2V0Q29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAtMTApO1xuICAgIGN0eC5saW5lVG8oLTYsIC0yKTtcbiAgICBjdHgubGluZVRvKDYsIC0yKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3Vic3Rvcm0gc3RhYmlsaXphdGlvbiBhcmMgYXJvdW5kIHRhcmdldCBtYXJrZXJcbiAgICBpZiAoaXNTdWJzdG9ybSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmJlM2QnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoXG4gICAgICAgIHR4LFxuICAgICAgICB0eSxcbiAgICAgICAgMTMsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBzdGF0ZS5zdWJzdG9ybS5zdGFiaWxpemVkUHJvZ3Jlc3NcbiAgICAgICk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUGxheWVyIGN1cnJlbnQgZGlwb2xlIHBvaW50ZXIgZG90XG4gICAgY29uc3QgcHggPSBlYXJ0aFggKyBNYXRoLmNvcyhwbGF5ZXJBbmdsZSkgKiBkaWFsUjtcbiAgICBjb25zdCBweSA9IGVhcnRoWSArIE1hdGguc2luKHBsYXllckFuZ2xlKSAqIGRpYWxSO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyMyYmU0ZmYnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhweCwgcHksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FsbG91dHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuY2FsbG91dHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTNweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IGMgb2Ygc3RhdGUuY2FsbG91dHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihjLngsIGMueSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGMuYWdlICogNSkgKiBNYXRoLm1heCgwLCAxIC0gYy5hZ2UgLyBjLm1heEFnZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0LCA5LCAyMiwgMC43MiknO1xuICAgICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dChjLnRleHQpLndpZHRoICsgMTg7XG4gICAgICBjdHguZmlsbFJlY3QocG9zLnggLSB3IC8gMiwgcG9zLnkgLSAxMiwgdywgMjIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQoYy50ZXh0LCBwb3MueCwgcG9zLnkgKyAzKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3NjaWxsb3Njb3BlKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnNjb3BlQ3R4O1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuc2NvcGVDYW52YXM7XG4gICAgaWYgKCFjdHggfHwgIWNhbnZhcykgcmV0dXJuO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IGNhbnZhcy53aWR0aCAvIGRwcjtcbiAgICBjb25zdCBoID0gY2FudmFzLmhlaWdodCAvIGRwcjtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEYXJrIENSVCBiYWNraW5nICsgY2VudGVyIGhhaXJsaW5lXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDEwLCAyNCwgMC44NSknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQzLCAyMjgsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGggLyAyKTtcbiAgICBjdHgubGluZVRvKHcsIGggLyAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSBzdGF0ZS53YXZlSGlzdG9yeVRhcmdldDtcbiAgICBjb25zdCBwbGF5ZXIgPSBzdGF0ZS53YXZlSGlzdG9yeVBsYXllcjtcbiAgICBpZiAodGFyZ2V0Lmxlbmd0aCA8IDIpIHJldHVybjtcblxuICAgIC8vIFRhcmdldCB3YXZlIChkYXNoZWQgc29mdCB3aGl0ZS9hbWJlcilcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLnN1YnN0b3JtLmFjdGl2ZVxuICAgICAgPyAncmdiYSgyNTUsIDE5MCwgNjEsIDAuNzUpJ1xuICAgICAgOiAncmdiYSgxODAsIDIzMCwgMjU1LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0YXJnZXQubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSAoaSAvICh0YXJnZXQubGVuZ3RoIC0gMSkpICogdztcbiAgICAgIGNvbnN0IHkgPSBoIC8gMiAtIHRhcmdldFtpXSAqIChoICogMC40KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFBsYXllciB3YXZlIChnbG93aW5nIGFjdGl2ZSBnYXMgc3BlY2llcyBjb2xvcilcbiAgICBjb25zdCBzcGVjID0gR0FTX1NQRUNJRVNbc3RhdGUuc3BlY2llc107XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3BlYy5wcmltYXJ5Q29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBzcGVjLnByaW1hcnlDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGxheWVyLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKGkgLyAocGxheWVyLmxlbmd0aCAtIDEpKSAqIHc7XG4gICAgICBjb25zdCB5ID0gaCAvIDIgLSBwbGF5ZXJbaV0gKiAoaCAqIDAuNCk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBHQVNfU1BFQ0lFUyxcbiAgR0FTX1NQRUNJRVNfT1JERVIsXG4gIFNISUZUUyxcbiAgdHlwZSBHYW1lTW9kZSxcbiAgdHlwZSBHYXNTcGVjaWVzSWQsXG4gIHR5cGUgU2hpZnRDb25maWcsXG4gIHR5cGUgU2ltdWxhdGlvblN0YXRlLFxuICB0eXBlIFNvbGFyUGFydGljbGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbXVsYXRpb25DYWxsYmFja3Mge1xuICBvbkF1cm9yYUNoaW1lPzogKHNwZWNpZXM6IEdhc1NwZWNpZXNJZCkgPT4gdm9pZDtcbiAgb25TdWJzdG9ybVN0YXJ0PzogKCkgPT4gdm9pZDtcbiAgb25EZW5zaXR5U2hpZnRTdGFydD86ICgpID0+IHZvaWQ7XG4gIG9uRWNob1NwYXduPzogKCkgPT4gdm9pZDtcbiAgb25FY2hvUmVzb2x2ZT86IChzdWNjZXNzOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblNoaWVsZEJyZWFjaD86ICgpID0+IHZvaWQ7XG4gIG9uU2hpZnRDb21wbGV0ZT86IChuZXh0U2hpZnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25HYW1lT3Zlcj86ICgpID0+IHZvaWQ7XG4gIG9uVmljdG9yeT86ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFdBVkVfU0FNUExFUyA9IDcyO1xuY29uc3QgTUFYX1BBUlRJQ0xFUyA9IDIxMDtcblxuZXhwb3J0IGNsYXNzIEF1cm9yYVNpbXVsYXRpb24ge1xuICBwdWJsaWMgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbXVsYXRpb25DYWxsYmFja3M7XG4gIHByaXZhdGUgbmV4dEVjaG9JZCA9IDE7XG4gIHByaXZhdGUgbmV4dENhbGxvdXRJZCA9IDE7XG4gIHByaXZhdGUgd2F2ZVNhbXBsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBzcGF3bkFjY3VtID0gMDtcbiAgcHJpdmF0ZSBjaGltZUNvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbXVsYXRpb25DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgndGl0bGUnLCAnbWlzc2lvbicsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU3RhdGUoXG4gICAgc2NyZWVuOiBTaW11bGF0aW9uU3RhdGVbJ3NjcmVlbiddLFxuICAgIG1vZGU6IEdhbWVNb2RlLFxuICAgIGJlc3RTY29yZTogbnVtYmVyXG4gICk6IFNpbXVsYXRpb25TdGF0ZSB7XG4gICAgY29uc3Qgc2hpZnQgPSBTSElGVFNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIG1vZGUsXG4gICAgICBwYXVzZWQ6IGZhbHNlLFxuICAgICAgdGltZTogMCxcblxuICAgICAgc3Rvcm1TdHJlbmd0aDogNDUsXG4gICAgICBkaXBvbGVUaWx0OiA2LFxuICAgICAgc3BlY2llczogJ09fTUlEJyxcblxuICAgICAgdGFyZ2V0VGlsdDogc2hpZnQuaW5pdGlhbFRpbHRUYXJnZXQsXG4gICAgICB0YXJnZXRTdHJlbmd0aDogc2hpZnQuYmFzZVN0b3JtVGFyZ2V0LFxuICAgICAgdGFyZ2V0U3BlY2llczogc2hpZnQuaW5pdGlhbFNwZWNpZXMsXG5cbiAgICAgIHNoaWVsZEludGVncml0eTogMTAwLFxuICAgICAgaGFybW9ueTogMCxcbiAgICAgIGhhcm1vbnlHb2FsOiBzaGlmdC5nb2FsSGFybW9ueSxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgYmVzdFNjb3JlLFxuICAgICAgcmVzb25hbmNlUXVhbGl0eTogMC43MixcbiAgICAgIHN0cmVhazogMCxcbiAgICAgIHNoaWZ0SW5kZXg6IDEsXG4gICAgICBzaGlmdEJhbm5lclRpbWVyOiAwLFxuICAgICAgc2hpZnRCYW5uZXJUZXh0OiBzaGlmdC50aXRsZSxcblxuICAgICAgc3Vic3Rvcm06IHtcbiAgICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgICAgdGltZXI6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA3LFxuICAgICAgICBiYXNlVGlsdDogMCxcbiAgICAgICAgYW1wbGl0dWRlOiAyMixcbiAgICAgICAgZnJlcXVlbmN5OiAxLjM1LFxuICAgICAgICBwaGFzZTogMCxcbiAgICAgICAgY3VycmVudFRpbHQ6IDAsXG4gICAgICAgIHN0YWJpbGl6ZWRQcm9ncmVzczogMCxcbiAgICAgIH0sXG4gICAgICBkZW5zaXR5U2hpZnQ6IHtcbiAgICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgICAgdGltZXI6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA5LFxuICAgICAgICB3YXJwSW50ZW5zaXR5OiAwLFxuICAgICAgICB0YXJnZXRTcGVjaWVzOiAnT19NSUQnLFxuICAgICAgICB3YXZlUGhhc2U6IDAsXG4gICAgICB9LFxuICAgICAgZWNob2VzOiBbXSxcbiAgICAgIG5leHRFdmVudFRpbWVyOiA2LjUsXG5cbiAgICAgIHNoaWVsZEZsYXNoOiAwLFxuICAgICAgYXVyb3JhU3VyZ2U6IDAsXG4gICAgICBkZWZsZWN0ZWRDb3VudDogMCxcbiAgICAgIGF1cm9yYUVsZWN0cm9uczogMCxcbiAgICAgIHNhdGVsbGl0ZXM6IFtcbiAgICAgICAgeyBhbmdsZTogMC40LCByYWRpdXM6IDEuNTYsIHNwZWVkOiAwLjM0LCBkYW1hZ2VkOiAwIH0sXG4gICAgICAgIHsgYW5nbGU6IDIuNSwgcmFkaXVzOiAxLjcyLCBzcGVlZDogLTAuMjYsIGRhbWFnZWQ6IDAgfSxcbiAgICAgICAgeyBhbmdsZTogNC4zLCByYWRpdXM6IDEuNjIsIHNwZWVkOiAwLjI5LCBkYW1hZ2VkOiAwIH0sXG4gICAgICBdLFxuICAgICAgcGFydGljbGVzOiBbXSxcbiAgICAgIGNhbGxvdXRzOiBbXSxcblxuICAgICAgd2F2ZUhpc3RvcnlUYXJnZXQ6IEFycmF5LmZyb20oeyBsZW5ndGg6IFdBVkVfU0FNUExFUyB9LCAoXywgaSkgPT5cbiAgICAgICAgTWF0aC5zaW4oKGkgLyBXQVZFX1NBTVBMRVMpICogTWF0aC5QSSAqIDUpICogMC41OFxuICAgICAgKSxcbiAgICAgIHdhdmVIaXN0b3J5UGxheWVyOiBBcnJheS5mcm9tKHsgbGVuZ3RoOiBXQVZFX1NBTVBMRVMgfSwgKF8sIGkpID0+XG4gICAgICAgIE1hdGguc2luKChpIC8gV0FWRV9TQU1QTEVTKSAqIE1hdGguUEkgKiA1ICsgMC4xKSAqIDAuNTZcbiAgICAgICksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U2hpZnQoKTogU2hpZnRDb25maWcge1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNISUZUUy5sZW5ndGggLSAxLCB0aGlzLnN0YXRlLnNoaWZ0SW5kZXggLSAxKSk7XG4gICAgcmV0dXJuIFNISUZUU1tpZHhdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0KG1vZGU6IEdhbWVNb2RlID0gJ21pc3Npb24nKTogdm9pZCB7XG4gICAgY29uc3QgYmVzdCA9IHRoaXMuc3RhdGUuYmVzdFNjb3JlO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgncGxheWluZycsIG1vZGUsIGJlc3QpO1xuICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTWzBdO1xuICAgIHRoaXMuc3RhdGUuc2hpZnRCYW5uZXJUZXh0ID1cbiAgICAgIG1vZGUgPT09ICdzYW5kYm94JyA/ICdTQU5EQk9YIFx1MDBCNyBGUkVFIFBPTEFSIFRVTklORycgOiBzaGlmdC50aXRsZTtcbiAgICB0aGlzLnN0YXRlLnNoaWZ0QmFubmVyVGltZXIgPSAyLjg7XG4gICAgLy8gU2VlZCBpbml0aWFsIHNvbGFyIHdpbmQgc3RyZWFtIHNvIGNhbnZhcyBpcyBpbW1lZGlhdGVseSBhbGl2ZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5tb2RlID0gbW9kZTtcbiAgICBpZiAobW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICB0aGlzLnN0YXRlLnNoaWVsZEludGVncml0eSA9IDEwMDtcbiAgICAgIHRoaXMuc3RhdGUuc2hpZnRCYW5uZXJUZXh0ID0gJ1NBTkRCT1ggXHUwMEI3IEZSRUUgUE9MQVIgVFVOSU5HJztcbiAgICAgIHRoaXMuc3RhdGUuc2hpZnRCYW5uZXJUaW1lciA9IDIuNDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2hpZnQgPSB0aGlzLmdldEN1cnJlbnRTaGlmdCgpO1xuICAgICAgdGhpcy5zdGF0ZS5zaGlmdEJhbm5lclRleHQgPSBzaGlmdC50aXRsZTtcbiAgICAgIHRoaXMuc3RhdGUuc2hpZnRCYW5uZXJUaW1lciA9IDIuNDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U3Rvcm1TdHJlbmd0aCh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc3Rvcm1TdHJlbmd0aCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdmFsKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0RGlwb2xlVGlsdChkZWc6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuZGlwb2xlVGlsdCA9IE1hdGgubWF4KC00NSwgTWF0aC5taW4oNDUsIGRlZykpO1xuICB9XG5cbiAgcHVibGljIHNldFNwZWNpZXMoc3BlY2llczogR2FzU3BlY2llc0lkKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zcGVjaWVzID0gc3BlY2llcztcbiAgfVxuXG4gIHB1YmxpYyBzZXRCZXN0U2NvcmUoYmVzdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGJlc3QgPiB0aGlzLnN0YXRlLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5zdGF0ZS5iZXN0U2NvcmUgPSBiZXN0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhZGRDYWxsb3V0KHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZywgeCA9IDAuMjUsIHkgPSAtMC4yNSk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuY2FsbG91dHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0Q2FsbG91dElkKyssXG4gICAgICB0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIGFnZTogMCxcbiAgICAgIG1heEFnZTogMS43LFxuICAgIH0pO1xuICAgIGlmICh0aGlzLnN0YXRlLmNhbGxvdXRzLmxlbmd0aCA+IDgpIHtcbiAgICAgIHRoaXMuc3RhdGUuY2FsbG91dHMuc2hpZnQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckV2ZW50KGtpbmQ6ICdzdWJzdG9ybScgfCAnZGVuc2l0eV9zaGlmdCcgfCAncmVzb25hbmNlX2VjaG8nKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKGtpbmQgPT09ICdzdWJzdG9ybScpIHtcbiAgICAgIGNvbnN0IGJhc2VUaWx0ID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAxODtcbiAgICAgIHMuc3Vic3Rvcm0gPSB7XG4gICAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgICAgdGltZXI6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA3LjUsXG4gICAgICAgIGJhc2VUaWx0LFxuICAgICAgICBhbXBsaXR1ZGU6IDE2ICsgcy5zaGlmdEluZGV4ICogMi41LFxuICAgICAgICBmcmVxdWVuY3k6IDEuMTUgKyBzLnNoaWZ0SW5kZXggKiAwLjE0LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBjdXJyZW50VGlsdDogYmFzZVRpbHQsXG4gICAgICAgIHN0YWJpbGl6ZWRQcm9ncmVzczogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmFkZENhbGxvdXQoJ1NVQlNUT1JNIFNQSUtFIFx1MDBCNyBUUkFDSyBUSUxUIScsICcjZmZiZTNkJywgMC4yNiwgLTAuMzQpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdWJzdG9ybVN0YXJ0Py4oKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdkZW5zaXR5X3NoaWZ0Jykge1xuICAgICAgY29uc3Qgb3RoZXJTcGVjaWVzID0gR0FTX1NQRUNJRVNfT1JERVIuZmlsdGVyKChpZCkgPT4gaWQgIT09IHMudGFyZ2V0U3BlY2llcyk7XG4gICAgICBjb25zdCBuZXh0U3BlY2llcyA9IG90aGVyU3BlY2llc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBvdGhlclNwZWNpZXMubGVuZ3RoKV07XG4gICAgICBzLnRhcmdldFNwZWNpZXMgPSBuZXh0U3BlY2llcztcbiAgICAgIHMuZGVuc2l0eVNoaWZ0ID0ge1xuICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgIHRpbWVyOiAwLFxuICAgICAgICBkdXJhdGlvbjogOS41LFxuICAgICAgICB3YXJwSW50ZW5zaXR5OiAwLjksXG4gICAgICAgIHRhcmdldFNwZWNpZXM6IG5leHRTcGVjaWVzLFxuICAgICAgICB3YXZlUGhhc2U6IDAsXG4gICAgICB9O1xuICAgICAgY29uc3Qgc3BlYyA9IEdBU19TUEVDSUVTW25leHRTcGVjaWVzXTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChgREVOU0lUWSBTSElGVCBcdTAwQjcgTUFUQ0ggJHtzcGVjLnNob3J0TGFiZWx9YCwgc3BlYy5wcmltYXJ5Q29sb3IsIDAuMjIsIC0wLjI4KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGVuc2l0eVNoaWZ0U3RhcnQ/LigpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3Jlc29uYW5jZV9lY2hvJykge1xuICAgICAgY29uc3QgY291bnRlclRpbHQgPSBNYXRoLm1heChcbiAgICAgICAgLTM4LFxuICAgICAgICBNYXRoLm1pbigzOCwgTWF0aC5yb3VuZCgoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIDMyKSlcbiAgICAgICk7XG4gICAgICBjb25zdCBjb3VudGVyU3RyZW5ndGggPSBNYXRoLm1heChcbiAgICAgICAgMjUsXG4gICAgICAgIE1hdGgubWluKDkyLCBNYXRoLnJvdW5kKDM1ICsgTWF0aC5yYW5kb20oKSAqIDUyKSlcbiAgICAgICk7XG4gICAgICBzLmVjaG9lcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dEVjaG9JZCsrLFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgZHVyYXRpb246IDQuOCxcbiAgICAgICAgdGFyZ2V0VGlsdDogY291bnRlclRpbHQsXG4gICAgICAgIHRhcmdldFN0cmVuZ3RoOiBjb3VudGVyU3RyZW5ndGgsXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgICAgc3VjY2VzczogZmFsc2UsXG4gICAgICAgIHBvbGU6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTEsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYWRkQ2FsbG91dChcbiAgICAgICAgYFJFU09OQU5DRSBFQ0hPIFx1MDBCNyBUSUxUICR7Y291bnRlclRpbHQgPiAwID8gJysnIDogJyd9JHtjb3VudGVyVGlsdH1cdTAwQjBgLFxuICAgICAgICAnIzJiZTRmZicsXG4gICAgICAgIDAuMTgsXG4gICAgICAgIDAuM1xuICAgICAgKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRWNob1NwYXduPy4oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCByYXdEdCkpO1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBpZiAocy5wYXVzZWQpIHJldHVybjtcblxuICAgIHMudGltZSArPSBkdDtcbiAgICBzLnNoaWVsZEZsYXNoID0gTWF0aC5tYXgoMCwgcy5zaGllbGRGbGFzaCAtIGR0ICogMi4yKTtcbiAgICBzLmF1cm9yYVN1cmdlID0gTWF0aC5tYXgoMCwgcy5hdXJvcmFTdXJnZSAtIGR0ICogMS40KTtcbiAgICBpZiAocy5zaGlmdEJhbm5lclRpbWVyID4gMCkge1xuICAgICAgcy5zaGlmdEJhbm5lclRpbWVyID0gTWF0aC5tYXgoMCwgcy5zaGlmdEJhbm5lclRpbWVyIC0gZHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5jaGltZUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5jaGltZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5jaGltZUNvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzYXRlbGxpdGVzXG4gICAgZm9yIChjb25zdCBzYXQgb2Ygcy5zYXRlbGxpdGVzKSB7XG4gICAgICBzYXQuYW5nbGUgKz0gc2F0LnNwZWVkICogZHQ7XG4gICAgICBzYXQuZGFtYWdlZCA9IE1hdGgubWF4KDAsIHNhdC5kYW1hZ2VkIC0gZHQgKiAxLjgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSBzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGR0O1xuICAgICAgYy55IC09IGR0ICogMC4wNDU7XG4gICAgICBpZiAoYy5hZ2UgPj0gYy5tYXhBZ2UpIHtcbiAgICAgICAgcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGl0bGUgc2NyZWVuIHJ1bnMgYSBzZXJlbmUgbGl2ZSBiYWNrZ3JvdW5kIGFuaW1hdGlvblxuICAgIGlmIChzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzLmRpcG9sZVRpbHQgPSBNYXRoLnNpbihzLnRpbWUgKiAwLjQ1KSAqIDE0O1xuICAgICAgcy5zdG9ybVN0cmVuZ3RoID0gNDggKyBNYXRoLnNpbihzLnRpbWUgKiAwLjMyKSAqIDE2O1xuICAgICAgcy5yZXNvbmFuY2VRdWFsaXR5ID0gMC44NTtcbiAgICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0LCB0cnVlKTtcbiAgICAgIHRoaXMudXBkYXRlT3NjaWxsb3Njb3BlSGlzdG9yeShkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2hpZnQgPSB0aGlzLmdldEN1cnJlbnRTaGlmdCgpO1xuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBzcGFjZS13ZWF0aGVyIGV2ZW50c1xuICAgIHRoaXMudXBkYXRlRXZlbnRzKGR0LCBzaGlmdCk7XG5cbiAgICAvLyBDb21wdXRlIGFsaWdubWVudCAmIHJlc29uYW5jZSBxdWFsaXR5XG4gICAgY29uc3QgYWN0aXZlVGFyZ2V0VGlsdCA9IHMuc3Vic3Rvcm0uYWN0aXZlID8gcy5zdWJzdG9ybS5jdXJyZW50VGlsdCA6IHMudGFyZ2V0VGlsdDtcbiAgICBjb25zdCB0aWx0RXJyb3IgPSBNYXRoLmFicyhzLmRpcG9sZVRpbHQgLSBhY3RpdmVUYXJnZXRUaWx0KTtcbiAgICBjb25zdCB0aWx0U2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gdGlsdEVycm9yIC8gMjgpO1xuXG4gICAgY29uc3Qgc3RyZW5ndGhFcnJvciA9IE1hdGguYWJzKHMuc3Rvcm1TdHJlbmd0aCAtIHMudGFyZ2V0U3RyZW5ndGgpO1xuICAgIGNvbnN0IHN0cmVuZ3RoU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gc3RyZW5ndGhFcnJvciAvIDM2KTtcblxuICAgIGNvbnN0IHNwZWNpZXNNYXRjaCA9IHMuc3BlY2llcyA9PT0gcy50YXJnZXRTcGVjaWVzID8gMSA6IDAuMTg7XG5cbiAgICAvLyBDb21iaW5lZCBpbnN0YW50IHJlc29uYW5jZSBxdWFsaXR5ICgwLi4xKVxuICAgIGNvbnN0IGluc3RhbnRSZXNvbmFuY2UgPVxuICAgICAgKHRpbHRTY29yZSAqIDAuNDQgKyBzdHJlbmd0aFNjb3JlICogMC4yOCArIHNwZWNpZXNNYXRjaCAqIDAuMjgpICpcbiAgICAgIChzLnNwZWNpZXMgPT09IHMudGFyZ2V0U3BlY2llcyA/IDEgOiAwLjcyKTtcbiAgICBzLnJlc29uYW5jZVF1YWxpdHkgKz0gKGluc3RhbnRSZXNvbmFuY2UgLSBzLnJlc29uYW5jZVF1YWxpdHkpICogTWF0aC5taW4oMSwgZHQgKiA2KTtcblxuICAgIC8vIFN1YnN0b3JtIHRyYWNraW5nIGNoZWNrXG4gICAgaWYgKHMuc3Vic3Rvcm0uYWN0aXZlKSB7XG4gICAgICBpZiAodGlsdEVycm9yIDwgMTEpIHtcbiAgICAgICAgcy5zdWJzdG9ybS5zdGFiaWxpemVkUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBzLnN1YnN0b3JtLnN0YWJpbGl6ZWRQcm9ncmVzcyArIGR0ICogMC4zNCk7XG4gICAgICAgIGlmIChzLnN1YnN0b3JtLnN0YWJpbGl6ZWRQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgcy5zdWJzdG9ybS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBzLmF1cm9yYVN1cmdlID0gMTtcbiAgICAgICAgICBzLmhhcm1vbnkgPSBNYXRoLm1pbihzLmhhcm1vbnlHb2FsLCBzLmhhcm1vbnkgKyAxOCk7XG4gICAgICAgICAgcy5zY29yZSArPSBNYXRoLnJvdW5kKDIyMCAqICgxICsgcy5zdHJlYWsgKiAwLjE1KSk7XG4gICAgICAgICAgcy5zdHJlYWsgKz0gMTtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQoJ1NVQlNUT1JNIFNUQUJJTElaRUQgKzIyMCcsICcjMThmMmEyJywgMC4yOCwgLTAuMzIpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVyb3JhQ2hpbWU/LihzLnNwZWNpZXMpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLnN1YnN0b3JtLnN0YWJpbGl6ZWRQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHMuc3Vic3Rvcm0uc3RhYmlsaXplZFByb2dyZXNzIC0gZHQgKiAwLjA4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJtb255ICYgU2NvcmUgYWNjdW11bGF0aW9uXG4gICAgaWYgKHMucmVzb25hbmNlUXVhbGl0eSA+IDAuNTYpIHtcbiAgICAgIGNvbnN0IHJhdGUgPSAocy5yZXNvbmFuY2VRdWFsaXR5IC0gMC40NSkgKiAocy5zcGVjaWVzID09PSBzLnRhcmdldFNwZWNpZXMgPyAxNi41IDogNi4wKTtcbiAgICAgIHMuaGFybW9ueSArPSByYXRlICogZHQ7XG4gICAgICBzLnNjb3JlICs9IHJhdGUgKiAxMiAqIGR0O1xuICAgICAgaWYgKHMuc2NvcmUgPiBzLmJlc3RTY29yZSkge1xuICAgICAgICBzLmJlc3RTY29yZSA9IE1hdGguZmxvb3Iocy5zY29yZSk7XG4gICAgICB9XG4gICAgICBpZiAocy5yZXNvbmFuY2VRdWFsaXR5ID4gMC44ICYmIHRoaXMuY2hpbWVDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVyb3JhQ2hpbWU/LihzLnNwZWNpZXMpO1xuICAgICAgICB0aGlzLmNoaW1lQ29vbGRvd24gPSAxLjk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIGludGVncml0eSBkeW5hbWljcyAob25seSBpbiBtaXNzaW9uIG1vZGUpXG4gICAgaWYgKHMubW9kZSA9PT0gJ21pc3Npb24nKSB7XG4gICAgICBjb25zdCBwcmVzc3VyZUxvYWQgPSBzaGlmdC5zb2xhclByZXNzdXJlIC8gMTAwO1xuICAgICAgY29uc3QgdW5kZXJTaGllbGRlZCA9IE1hdGgubWF4KDAsIDAuNTIgLSB0aWx0U2NvcmUpICogKDguNSArIHByZXNzdXJlTG9hZCAqIDkuNSk7XG4gICAgICBjb25zdCBzdG9ybU92ZXJsb2FkID1cbiAgICAgICAgcy5zdG9ybVN0cmVuZ3RoID4gcy50YXJnZXRTdHJlbmd0aCArIDI0ID8gKHMuc3Rvcm1TdHJlbmd0aCAtIHMudGFyZ2V0U3RyZW5ndGggLSAyNCkgKiAwLjE0IDogMDtcbiAgICAgIGNvbnN0IHN1YnN0b3JtRHJhaW4gPSBzLnN1YnN0b3JtLmFjdGl2ZSAmJiB0aWx0RXJyb3IgPiAxNSA/IDQuOCA6IDA7XG4gICAgICBjb25zdCB0b3RhbERyYWluID0gKHVuZGVyU2hpZWxkZWQgKyBzdG9ybU92ZXJsb2FkICsgc3Vic3Rvcm1EcmFpbikgKiBkdDtcblxuICAgICAgaWYgKHRvdGFsRHJhaW4gPiAwLjAxKSB7XG4gICAgICAgIHMuc2hpZWxkSW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgcy5zaGllbGRJbnRlZ3JpdHkgLSB0b3RhbERyYWluKTtcbiAgICAgICAgaWYgKHRvdGFsRHJhaW4gPiAwLjEyKSB7XG4gICAgICAgICAgcy5zaGllbGRGbGFzaCA9IE1hdGgubWluKDEsIHMuc2hpZWxkRmxhc2ggKyAwLjM1KTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNoaWVsZEJyZWFjaD8uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocy5yZXNvbmFuY2VRdWFsaXR5ID4gMC43Mikge1xuICAgICAgICAvLyBHZW50bGUgc2hpZWxkIHJlZ2VuZXJhdGlvbiB3aGVuIGluIGhhcm1vbnlcbiAgICAgICAgcy5zaGllbGRJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHMuc2hpZWxkSW50ZWdyaXR5ICsgMi44ICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBzaGlmdCBjb21wbGV0aW9uXG4gICAgICBpZiAocy5oYXJtb255ID49IHMuaGFybW9ueUdvYWwpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlU2hpZnQoKTtcbiAgICAgIH0gZWxzZSBpZiAocy5zaGllbGRJbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgICBzLnNoaWVsZEludGVncml0eSA9IDA7XG4gICAgICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25HYW1lT3Zlcj8uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNhbmRib3ggbW9kZTogaGFybW9ueSBjeWNsZXMgcGVhY2VmdWxseSBhbmQgc2hpZWxkIHN0YXlzIGZ1bGxcbiAgICAgIHMuc2hpZWxkSW50ZWdyaXR5ID0gMTAwO1xuICAgICAgaWYgKHMuaGFybW9ueSA+PSBzLmhhcm1vbnlHb2FsKSB7XG4gICAgICAgIHMuaGFybW9ueSA9IDA7XG4gICAgICAgIHMuYXVyb3JhU3VyZ2UgPSAwLjg1O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0LCBmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVPc2NpbGxvc2NvcGVIaXN0b3J5KGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRXZlbnRzKGR0OiBudW1iZXIsIHNoaWZ0OiBTaGlmdENvbmZpZyk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuXG4gICAgLy8gR2VudGxlIGRyaWZ0IG9mIGJhc2UgdGFyZ2V0IHRpbHQgJiBzdHJlbmd0aCBiZXR3ZWVuIGV2ZW50c1xuICAgIGlmICghcy5zdWJzdG9ybS5hY3RpdmUgJiYgcy5tb2RlID09PSAnbWlzc2lvbicpIHtcbiAgICAgIHMudGFyZ2V0VGlsdCA9XG4gICAgICAgIHNoaWZ0LmluaXRpYWxUaWx0VGFyZ2V0ICsgTWF0aC5zaW4ocy50aW1lICogMC4yMikgKiAoOCArIHMuc2hpZnRJbmRleCAqIDIuNSk7XG4gICAgICBzLnRhcmdldFN0cmVuZ3RoID0gTWF0aC5tYXgoXG4gICAgICAgIDIwLFxuICAgICAgICBNYXRoLm1pbig5Miwgc2hpZnQuYmFzZVN0b3JtVGFyZ2V0ICsgTWF0aC5jb3Mocy50aW1lICogMC4xOCkgKiAxMClcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHN1YnN0b3JtIHVwZGF0ZVxuICAgIGlmIChzLnN1YnN0b3JtLmFjdGl2ZSkge1xuICAgICAgcy5zdWJzdG9ybS50aW1lciArPSBkdDtcbiAgICAgIHMuc3Vic3Rvcm0uY3VycmVudFRpbHQgPSBNYXRoLm1heChcbiAgICAgICAgLTQyLFxuICAgICAgICBNYXRoLm1pbihcbiAgICAgICAgICA0MixcbiAgICAgICAgICBzLnN1YnN0b3JtLmJhc2VUaWx0ICtcbiAgICAgICAgICAgIE1hdGguc2luKHMuc3Vic3Rvcm0udGltZXIgKiBzLnN1YnN0b3JtLmZyZXF1ZW5jeSArIHMuc3Vic3Rvcm0ucGhhc2UpICpcbiAgICAgICAgICAgICAgcy5zdWJzdG9ybS5hbXBsaXR1ZGVcbiAgICAgICAgKVxuICAgICAgKTtcbiAgICAgIGlmIChzLnN1YnN0b3JtLnRpbWVyID49IHMuc3Vic3Rvcm0uZHVyYXRpb24pIHtcbiAgICAgICAgcy5zdWJzdG9ybS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgaWYgKHMubW9kZSA9PT0gJ21pc3Npb24nKSB7XG4gICAgICAgICAgcy5zaGllbGRJbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCBzLnNoaWVsZEludGVncml0eSAtIDgpO1xuICAgICAgICAgIHMuc2hpZWxkRmxhc2ggPSAwLjg1O1xuICAgICAgICAgIHMuc3RyZWFrID0gMDtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQoJ1NVQlNUT1JNIFNVUkdFIC04JSBTSElFTEQnLCAnI2ZmNTQ3MCcsIDAuMjUsIC0wLjI0KTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNoaWVsZEJyZWFjaD8uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgZGVuc2l0eSBzaGlmdCB1cGRhdGVcbiAgICBpZiAocy5kZW5zaXR5U2hpZnQuYWN0aXZlKSB7XG4gICAgICBzLmRlbnNpdHlTaGlmdC50aW1lciArPSBkdDtcbiAgICAgIHMuZGVuc2l0eVNoaWZ0LndhdmVQaGFzZSArPSBkdCAqIDMuMTtcbiAgICAgIGNvbnN0IHROb3JtID0gcy5kZW5zaXR5U2hpZnQudGltZXIgLyBzLmRlbnNpdHlTaGlmdC5kdXJhdGlvbjtcbiAgICAgIHMuZGVuc2l0eVNoaWZ0LndhcnBJbnRlbnNpdHkgPSBNYXRoLnNpbihNYXRoLm1pbigxLCB0Tm9ybSkgKiBNYXRoLlBJKTtcbiAgICAgIGlmIChzLmRlbnNpdHlTaGlmdC50aW1lciA+PSBzLmRlbnNpdHlTaGlmdC5kdXJhdGlvbikge1xuICAgICAgICBzLmRlbnNpdHlTaGlmdC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgcy5kZW5zaXR5U2hpZnQud2FycEludGVuc2l0eSA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHJlc29uYW5jZSBlY2hvZXMgdXBkYXRlXG4gICAgZm9yIChsZXQgaSA9IHMuZWNob2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBlY2hvID0gcy5lY2hvZXNbaV07XG4gICAgICBlY2hvLnByb2dyZXNzICs9IGR0IC8gZWNoby5kdXJhdGlvbjtcblxuICAgICAgaWYgKGVjaG8ucHJvZ3Jlc3MgPj0gMSAmJiAhZWNoby5yZXNvbHZlZCkge1xuICAgICAgICBlY2hvLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgdGlsdERpZmYgPSBNYXRoLmFicyhzLmRpcG9sZVRpbHQgLSBlY2hvLnRhcmdldFRpbHQpO1xuICAgICAgICBjb25zdCBzdHJEaWZmID0gTWF0aC5hYnMocy5zdG9ybVN0cmVuZ3RoIC0gZWNoby50YXJnZXRTdHJlbmd0aCk7XG4gICAgICAgIGlmICh0aWx0RGlmZiA8PSAxNCAmJiBzdHJEaWZmIDw9IDIyKSB7XG4gICAgICAgICAgZWNoby5zdWNjZXNzID0gdHJ1ZTtcbiAgICAgICAgICBzLmF1cm9yYVN1cmdlID0gMTtcbiAgICAgICAgICBzLmhhcm1vbnkgPSBNYXRoLm1pbihzLmhhcm1vbnlHb2FsLCBzLmhhcm1vbnkgKyAyMik7XG4gICAgICAgICAgcy5zY29yZSArPSBNYXRoLnJvdW5kKDI2MCAqICgxICsgcy5zdHJlYWsgKiAwLjE1KSk7XG4gICAgICAgICAgcy5zdHJlYWsgKz0gMTtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQoJ0VDSE8gQ09VTlRFUi1UVU5FRCArMjYwJywgJyMyYmU0ZmYnLCAwLjIsIDAuMjIpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRWNob1Jlc29sdmU/Lih0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBlY2hvLnN1Y2Nlc3MgPSBmYWxzZTtcbiAgICAgICAgICBpZiAocy5tb2RlID09PSAnbWlzc2lvbicpIHtcbiAgICAgICAgICAgIHMuc2hpZWxkSW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgcy5zaGllbGRJbnRlZ3JpdHkgLSAxMCk7XG4gICAgICAgICAgICBzLnNoaWVsZEZsYXNoID0gMC45O1xuICAgICAgICAgICAgcy5zdHJlYWsgPSAwO1xuICAgICAgICAgICAgdGhpcy5hZGRDYWxsb3V0KCdFQ0hPIFJFQk9VTkQgLTEwJSBTSElFTEQnLCAnI2ZmNTQ3MCcsIDAuMiwgMC4yMik7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRWNob1Jlc29sdmU/LihmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGVjaG8ucHJvZ3Jlc3MgPj0gMS4yNSkge1xuICAgICAgICBzLmVjaG9lcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2NoZWR1bGUgbmV4dCBzcGFjZS13ZWF0aGVyIGV2ZW50IGluIG1pc3Npb24gbW9kZVxuICAgIGlmIChzLm1vZGUgPT09ICdtaXNzaW9uJykge1xuICAgICAgcy5uZXh0RXZlbnRUaW1lciAtPSBkdDtcbiAgICAgIGlmIChzLm5leHRFdmVudFRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3QgcG9vbCA9IHNoaWZ0LmFsbG93ZWRFdmVudHM7XG4gICAgICAgIGNvbnN0IGNob3NlbiA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgICAgICAgLy8gQXZvaWQgb3ZlcmxhcHBpbmcgdHdvIHN1YnN0b3Jtc1xuICAgICAgICBpZiAoY2hvc2VuID09PSAnc3Vic3Rvcm0nICYmIHMuc3Vic3Rvcm0uYWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRXZlbnQoJ2RlbnNpdHlfc2hpZnQnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJFdmVudChjaG9zZW4pO1xuICAgICAgICB9XG4gICAgICAgIHMubmV4dEV2ZW50VGltZXIgPSBzaGlmdC5ldmVudEludGVydmFsICogKDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2hpZnQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgcy5hdXJvcmFTdXJnZSA9IDE7XG4gICAgcy5zY29yZSArPSA1MDAgKiBzLnNoaWZ0SW5kZXg7XG4gICAgaWYgKHMuc2NvcmUgPiBzLmJlc3RTY29yZSkge1xuICAgICAgcy5iZXN0U2NvcmUgPSBNYXRoLmZsb29yKHMuc2NvcmUpO1xuICAgIH1cblxuICAgIGlmIChzLnNoaWZ0SW5kZXggPj0gU0hJRlRTLmxlbmd0aCkge1xuICAgICAgcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblZpY3Rvcnk/LigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHMuc2hpZnRJbmRleCArPSAxO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmdldEN1cnJlbnRTaGlmdCgpO1xuICAgIHMuaGFybW9ueSA9IDA7XG4gICAgcy5oYXJtb255R29hbCA9IG5leHQuZ29hbEhhcm1vbnk7XG4gICAgcy5zaGllbGRJbnRlZ3JpdHkgPSBNYXRoLm1pbigxMDAsIHMuc2hpZWxkSW50ZWdyaXR5ICsgMjIpO1xuICAgIHMudGFyZ2V0U3BlY2llcyA9IG5leHQuaW5pdGlhbFNwZWNpZXM7XG4gICAgcy50YXJnZXRUaWx0ID0gbmV4dC5pbml0aWFsVGlsdFRhcmdldDtcbiAgICBzLnRhcmdldFN0cmVuZ3RoID0gbmV4dC5iYXNlU3Rvcm1UYXJnZXQ7XG4gICAgcy5zdWJzdG9ybS5hY3RpdmUgPSBmYWxzZTtcbiAgICBzLmVjaG9lcyA9IFtdO1xuICAgIHMubmV4dEV2ZW50VGltZXIgPSA1LjA7XG4gICAgcy5zaGlmdEJhbm5lclRleHQgPSBuZXh0LnRpdGxlO1xuICAgIHMuc2hpZnRCYW5uZXJUaW1lciA9IDMuMjtcblxuICAgIHRoaXMuYWRkQ2FsbG91dChgU0hJRlQgJHtzLnNoaWZ0SW5kZXh9IEVOR0FHRUQhYCwgJyMxOGYyYTInLCAwLjE1LCAtMC4zNSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TaGlmdENvbXBsZXRlPy4ocy5zaGlmdEluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXJ0aWNsZShwcmVmaWxsID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBpZiAocy5wYXJ0aWNsZXMubGVuZ3RoID49IE1BWF9QQVJUSUNMRVMpIHJldHVybjtcblxuICAgIGNvbnN0IHN0b3JtTm9ybSA9IHMuc3Rvcm1TdHJlbmd0aCAvIDEwMDtcbiAgICBjb25zdCBzcGVlZCA9IDAuNDIgKyBzdG9ybU5vcm0gKiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjI7XG4gICAgY29uc3QgcDogU29sYXJQYXJ0aWNsZSA9IHtcbiAgICAgIHg6IHByZWZpbGwgPyAtMS4xNSArIE1hdGgucmFuZG9tKCkgKiAxLjQgOiAtMS4xOCAtIE1hdGgucmFuZG9tKCkgKiAwLjEsXG4gICAgICB5OiAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIDAuNTYsXG4gICAgICB2eDogc3BlZWQsXG4gICAgICB2eTogKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAwLjA0LFxuICAgICAgc2l6ZTogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuMiArIHN0b3JtTm9ybSAqIDEuMSxcbiAgICAgIGVuZXJneTogMC40NSArIHN0b3JtTm9ybSAqIDAuNTUsXG4gICAgICBzdGF0ZTogJ2luY29taW5nJyxcbiAgICAgIGZ1bm5lbFBvbGU6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTEsXG4gICAgICBmdW5uZWxUOiAwLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDMuNCArIE1hdGgucmFuZG9tKCkgKiAxLjUsXG4gICAgICBodWU6IDIyICsgTWF0aC5yYW5kb20oKSAqIDI2IC0gc3Rvcm1Ob3JtICogMTIsIC8vIGdvbGQgLT4gYW1iZXIgLT4gY3JpbXNvblxuICAgIH07XG4gICAgcy5wYXJ0aWNsZXMucHVzaChwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIsIGRlbW9Nb2RlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3Qgc3Rvcm1Ob3JtID0gcy5zdG9ybVN0cmVuZ3RoIC8gMTAwO1xuICAgIGNvbnN0IHNwYXduUmF0ZSA9IDI4ICsgc3Rvcm1Ob3JtICogNjg7XG4gICAgdGhpcy5zcGF3bkFjY3VtICs9IHNwYXduUmF0ZSAqIGR0O1xuICAgIHdoaWxlICh0aGlzLnNwYXduQWNjdW0gPj0gMSkge1xuICAgICAgdGhpcy5zcGF3bkFjY3VtIC09IDE7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEVhcnRoIGNlbnRlciBpbiBub3JtYWxpemVkIHdvcmxkIGNvb3JkaW5hdGVzXG4gICAgY29uc3QgZWFydGhYID0gMC4yMjtcbiAgICBjb25zdCBlYXJ0aFkgPSAwLjA7XG4gICAgLy8gTWFnbmV0b3BhdXNlIHN0YW5kb2ZmIGRpc3RhbmNlIGNvbXByZXNzZXMgaW53YXJkIHdpdGggaGlnaGVyIHN0b3JtIHN0cmVuZ3RoXG4gICAgY29uc3QgYm93UmFkaXVzID0gMC40NiAtIHN0b3JtTm9ybSAqIDAuMTM7XG4gICAgY29uc3QgdGlsdFJhZCA9IChzLmRpcG9sZVRpbHQgKiBNYXRoLlBJKSAvIDE4MDtcblxuICAgIGZvciAobGV0IGkgPSBzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuXG4gICAgICBpZiAocC5zdGF0ZSA9PT0gJ2luY29taW5nJykge1xuICAgICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGR0O1xuXG4gICAgICAgIC8vIENoZWNrIGludGVyYWN0aW9uIHdpdGggYm93IHNob2NrIC8gbWFnbmV0b3BhdXNlIHBhcmFib2xhIGFyb3VuZCBFYXJ0aFxuICAgICAgICBjb25zdCBkeCA9IHAueCAtIGVhcnRoWDtcbiAgICAgICAgY29uc3QgZHkgPSBwLnkgLSBlYXJ0aFk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgICAgLy8gUG9sYXIgY3VzcCBhbmdsZSByZWxhdGl2ZSB0byB0aWx0ZWQgZGlwb2xlXG4gICAgICAgIGNvbnN0IHBvbGVYID0gTWF0aC5zaW4odGlsdFJhZCk7XG4gICAgICAgIGNvbnN0IHBvbGVZID0gLU1hdGguY29zKHRpbHRSYWQpO1xuICAgICAgICBjb25zdCBhbGlnbm1lbnRXaXRoUG9sZSA9IE1hdGguYWJzKChkeCAqIHBvbGVYICsgZHkgKiBwb2xlWSkgLyAoZGlzdCB8fCAxKSk7XG5cbiAgICAgICAgaWYgKGRpc3QgPCBib3dSYWRpdXMgJiYgZHggPCAwLjA4KSB7XG4gICAgICAgICAgLy8gRGVjaWRlIHdoZXRoZXIgcGFydGljbGUgZnVubmVscyBpbnRvIHBvbGFyIGN1c3AsIGRlZmxlY3RzIGFyb3VuZCBib3cgc2hvY2ssIG9yIGJyZWFjaGVzXG4gICAgICAgICAgY29uc3QgZnVubmVsQ2hhbmNlID0gMC4yNCArIHMucmVzb25hbmNlUXVhbGl0eSAqIDAuMjI7XG4gICAgICAgICAgY29uc3QgYnJlYWNoQ2hhbmNlID0gZGVtb01vZGVcbiAgICAgICAgICAgID8gMFxuICAgICAgICAgICAgOiBNYXRoLm1heCgwLCAwLjM0IC0gcy5yZXNvbmFuY2VRdWFsaXR5ICogMC4zNikgKiAoMC40ICsgc3Rvcm1Ob3JtICogMC42KTtcblxuICAgICAgICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgICAgIGlmIChyb2xsIDwgZnVubmVsQ2hhbmNlIHx8IGFsaWdubWVudFdpdGhQb2xlID4gMC43Mikge1xuICAgICAgICAgICAgcC5zdGF0ZSA9ICdmdW5uZWxlZCc7XG4gICAgICAgICAgICBwLmZ1bm5lbFBvbGUgPSBkeSA8IDAgPyAxIDogLTE7XG4gICAgICAgICAgICBwLmZ1bm5lbFQgPSAwO1xuICAgICAgICAgICAgcy5hdXJvcmFFbGVjdHJvbnMgKz0gMTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHJvbGwgPCBmdW5uZWxDaGFuY2UgKyBicmVhY2hDaGFuY2UpIHtcbiAgICAgICAgICAgIHAuc3RhdGUgPSAnYnJlYWNoJztcbiAgICAgICAgICAgIHAudnggKj0gMC44NTtcbiAgICAgICAgICAgIHAudnkgPSAtZHkgKiAxLjE7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHAuc3RhdGUgPSAnZGVmbGVjdGVkJztcbiAgICAgICAgICAgIGNvbnN0IHB1c2hEaXIgPSBkeSA+PSAwID8gMSA6IC0xO1xuICAgICAgICAgICAgcC52eSA9IHB1c2hEaXIgKiAoMC4zNCArIE1hdGgucmFuZG9tKCkgKiAwLjMyKSArIE1hdGguc2luKHRpbHRSYWQpICogMC4xODtcbiAgICAgICAgICAgIHAudnggPSBwLnZ4ICogMC43MiArIDAuMTI7XG4gICAgICAgICAgICBzLmRlZmxlY3RlZENvdW50ICs9IDE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHAuc3RhdGUgPT09ICdkZWZsZWN0ZWQnKSB7XG4gICAgICAgIC8vIEN1cnZlIHNtb290aGx5IGFyb3VuZCBtYWduZXRvcGF1c2UgZmxhbmtzXG4gICAgICAgIGNvbnN0IGR4ID0gcC54IC0gZWFydGhYO1xuICAgICAgICBjb25zdCBkeSA9IHAueSAtIGVhcnRoWTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCBib3dSYWRpdXMgKiAxLjEyKSB7XG4gICAgICAgICAgY29uc3QgbnggPSBkeCAvIChkaXN0IHx8IDEpO1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyAoZGlzdCB8fCAxKTtcbiAgICAgICAgICBwLnZ4ICs9IG54ICogMC45ICogZHQ7XG4gICAgICAgICAgcC52eSArPSBueSAqIDEuMiAqIGR0O1xuICAgICAgICB9XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICB9IGVsc2UgaWYgKHAuc3RhdGUgPT09ICdmdW5uZWxlZCcpIHtcbiAgICAgICAgLy8gU3BpcmFsIGRvd24gcG9sYXIgY3VzcCBmaWVsZCBsaW5lIHRvd2FyZCBOb3J0aCBvciBTb3V0aCBtYWduZXRpYyBwb2xlXG4gICAgICAgIHAuZnVubmVsVCArPSBkdCAqIDEuMzU7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBwLmZ1bm5lbFQpO1xuICAgICAgICBjb25zdCBwb2xlU2lnbiA9IHAuZnVubmVsUG9sZTsgLy8gKzEgbm9ydGggKHVwLy15KSwgLTEgc291dGggKGRvd24vK3kpXG4gICAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gdGlsdFJhZCArIChwb2xlU2lnbiA9PT0gMSA/IC1NYXRoLlBJIC8gMiA6IE1hdGguUEkgLyAyKTtcbiAgICAgICAgY29uc3Qgc3RhcnRSID0gYm93UmFkaXVzICogMC45MjtcbiAgICAgICAgY29uc3QgZW5kUiA9IDAuMTU7XG4gICAgICAgIGNvbnN0IHIgPSBzdGFydFIgKiAoMSAtIHQpICsgZW5kUiAqIHQ7XG4gICAgICAgIGNvbnN0IHNwaXJhbEFuZ2xlID0gdGFyZ2V0QW5nbGUgKyAoMSAtIHQpICogKHBvbGVTaWduID09PSAxID8gLTAuNzUgOiAwLjc1KTtcbiAgICAgICAgcC54ID0gZWFydGhYICsgTWF0aC5jb3Moc3BpcmFsQW5nbGUpICogcjtcbiAgICAgICAgcC55ID0gZWFydGhZICsgTWF0aC5zaW4oc3BpcmFsQW5nbGUpICogcjtcbiAgICAgICAgaWYgKHQgPj0gMSkge1xuICAgICAgICAgIHAubGlmZSA9IHAubWF4TGlmZTsgLy8gYWJzb3JiZWQgaW50byBhdXJvcmEhXG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAocC5zdGF0ZSA9PT0gJ2JyZWFjaCcpIHtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocC54IC0gZWFydGhYLCBwLnkgLSBlYXJ0aFkpO1xuICAgICAgICBpZiAoZGlzdCA8IDAuMTYpIHtcbiAgICAgICAgICBwLmxpZmUgPSBwLm1heExpZmU7XG4gICAgICAgICAgLy8gRmxhc2ggbmVhcmVzdCBzYXRlbGxpdGVcbiAgICAgICAgICBpZiAocy5zYXRlbGxpdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICAgIHMuc2F0ZWxsaXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBzLnNhdGVsbGl0ZXMubGVuZ3RoKV0uZGFtYWdlZCA9IDE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlIHx8IHAueCA+IDEuMzUgfHwgTWF0aC5hYnMocC55KSA+IDAuOTUpIHtcbiAgICAgICAgcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3NjaWxsb3Njb3BlSGlzdG9yeShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgdGhpcy53YXZlU2FtcGxlQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMud2F2ZVNhbXBsZUFjY3VtIDwgMC4wMzUpIHJldHVybjtcbiAgICB0aGlzLndhdmVTYW1wbGVBY2N1bSA9IDA7XG5cbiAgICBjb25zdCBhY3RpdmVUYXJnZXRUaWx0ID0gcy5zdWJzdG9ybS5hY3RpdmUgPyBzLnN1YnN0b3JtLmN1cnJlbnRUaWx0IDogcy50YXJnZXRUaWx0O1xuICAgIGNvbnN0IHRGcmVxID0gMy4yICsgKHMudGFyZ2V0U3RyZW5ndGggLyAxMDApICogMy41O1xuICAgIGNvbnN0IHBGcmVxID0gMy4yICsgKHMuc3Rvcm1TdHJlbmd0aCAvIDEwMCkgKiAzLjU7XG5cbiAgICBjb25zdCB0YXJnZXRTYW1wbGUgPVxuICAgICAgTWF0aC5zaW4ocy50aW1lICogdEZyZXEgKyAoYWN0aXZlVGFyZ2V0VGlsdCAqIE1hdGguUEkpIC8gOTApICpcbiAgICAgICgwLjM1ICsgKHMudGFyZ2V0U3RyZW5ndGggLyAxMDApICogMC41NSk7XG4gICAgY29uc3QgcGxheWVyU2FtcGxlID1cbiAgICAgIE1hdGguc2luKHMudGltZSAqIHBGcmVxICsgKHMuZGlwb2xlVGlsdCAqIE1hdGguUEkpIC8gOTApICpcbiAgICAgICgwLjM1ICsgKHMuc3Rvcm1TdHJlbmd0aCAvIDEwMCkgKiAwLjU1KTtcblxuICAgIHMud2F2ZUhpc3RvcnlUYXJnZXQucHVzaCh0YXJnZXRTYW1wbGUpO1xuICAgIHMud2F2ZUhpc3RvcnlQbGF5ZXIucHVzaChwbGF5ZXJTYW1wbGUpO1xuICAgIGlmIChzLndhdmVIaXN0b3J5VGFyZ2V0Lmxlbmd0aCA+IFdBVkVfU0FNUExFUykgcy53YXZlSGlzdG9yeVRhcmdldC5zaGlmdCgpO1xuICAgIGlmIChzLndhdmVIaXN0b3J5UGxheWVyLmxlbmd0aCA+IFdBVkVfU0FNUExFUykgcy53YXZlSGlzdG9yeVBsYXllci5zaGlmdCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgR0FTX1NQRUNJRVMsXG4gIEdBU19TUEVDSUVTX09SREVSLFxuICBTSElGVFMsXG4gIHR5cGUgR2FtZU1vZGUsXG4gIHR5cGUgR2FzU3BlY2llc0lkLFxuICB0eXBlIFNpbXVsYXRpb25TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydDogKG1vZGU6IEdhbWVNb2RlKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTW9kZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblN0b3JtQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVGlsdENoYW5nZTogKGRlZzogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNwZWNpZXNTZWxlY3Q6IChzcGVjaWVzOiBHYXNTcGVjaWVzSWQpID0+IHZvaWQ7XG4gIG9uVHJpZ2dlclNhbmRib3hFdmVudDogKGtpbmQ6ICdzdWJzdG9ybScgfCAnZGVuc2l0eV9zaGlmdCcgfCAncmVzb25hbmNlX2VjaG8nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQXVyb3JhVUkge1xuICBwcml2YXRlIGFjdGlvbnM6IFVJQWN0aW9ucztcblxuICAvLyBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTdGF0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gVG9wIEhVRCByZWFkb3V0c1xuICBwcml2YXRlIHNoaWZ0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWVsZEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoaWVsZFZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoYXJtb255RmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGFybW9ueVZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29yZVZhbHVlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBTaGlmdCBiYW5uZXIgJiBhY3RpdmUgZXZlbnQgcGlsbFxuICBwcml2YXRlIHNoaWZ0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBldmVudFBpbGw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEJvdHRvbSBpbnN0cnVtZW50IGNvbnRyb2xzXG4gIHByaXZhdGUgc3Rvcm1TbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc3Rvcm1SZWFkb3V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdG9ybVRhcmdldFRpY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbHRTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlsdFJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbHRUYXJnZXRUaWNrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNvbmFuY2VSZWFkb3V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjaWVzQnV0dG9uczogTWFwPEdhc1NwZWNpZXNJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHNhbmRib3hSb3c6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IFVJQWN0aW9ucykge1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEdldCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuZW5kT3ZlcmxheSA9IHRoaXMubXVzdEdldCgnZW5kLW92ZXJsYXknKTtcbiAgICB0aGlzLmVuZFRpdGxlID0gdGhpcy5tdXN0R2V0KCdlbmQtdGl0bGUnKTtcbiAgICB0aGlzLmVuZFN1YnRpdGxlID0gdGhpcy5tdXN0R2V0KCdlbmQtc3VidGl0bGUnKTtcbiAgICB0aGlzLmVuZFN0YXRzID0gdGhpcy5tdXN0R2V0KCdlbmQtc3RhdHMnKTtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLm11c3RHZXQoJ2h1ZC1yb290Jyk7XG5cbiAgICB0aGlzLnNoaWZ0QmFkZ2UgPSB0aGlzLm11c3RHZXQoJ2h1ZC1zaGlmdC1iYWRnZScpO1xuICAgIHRoaXMub2JqZWN0aXZlVGV4dCA9IHRoaXMubXVzdEdldCgnaHVkLW9iamVjdGl2ZScpO1xuICAgIHRoaXMuc2hpZWxkRmlsbCA9IHRoaXMubXVzdEdldCgnc2hpZWxkLWZpbGwnKTtcbiAgICB0aGlzLnNoaWVsZFZhbHVlID0gdGhpcy5tdXN0R2V0KCdzaGllbGQtdmFsdWUnKTtcbiAgICB0aGlzLmhhcm1vbnlGaWxsID0gdGhpcy5tdXN0R2V0KCdoYXJtb255LWZpbGwnKTtcbiAgICB0aGlzLmhhcm1vbnlWYWx1ZSA9IHRoaXMubXVzdEdldCgnaGFybW9ueS12YWx1ZScpO1xuICAgIHRoaXMuc2NvcmVWYWx1ZSA9IHRoaXMubXVzdEdldCgnc2NvcmUtdmFsdWUnKTtcbiAgICB0aGlzLm1vZGVCdG4gPSB0aGlzLm11c3RHZXQoJ2J0bi1tb2RlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zaGlmdEJhbm5lciA9IHRoaXMubXVzdEdldCgnc2hpZnQtYmFubmVyJyk7XG4gICAgdGhpcy5ldmVudFBpbGwgPSB0aGlzLm11c3RHZXQoJ2V2ZW50LXBpbGwnKTtcblxuICAgIHRoaXMuc3Rvcm1TbGlkZXIgPSB0aGlzLm11c3RHZXQoJ3NsaWRlci1zdG9ybScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5zdG9ybVJlYWRvdXQgPSB0aGlzLm11c3RHZXQoJ3JlYWRvdXQtc3Rvcm0nKTtcbiAgICB0aGlzLnN0b3JtVGFyZ2V0VGljayA9IHRoaXMubXVzdEdldCgndGljay1zdG9ybS10YXJnZXQnKTtcbiAgICB0aGlzLnRpbHRTbGlkZXIgPSB0aGlzLm11c3RHZXQoJ3NsaWRlci10aWx0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnRpbHRSZWFkb3V0ID0gdGhpcy5tdXN0R2V0KCdyZWFkb3V0LXRpbHQnKTtcbiAgICB0aGlzLnRpbHRUYXJnZXRUaWNrID0gdGhpcy5tdXN0R2V0KCd0aWNrLXRpbHQtdGFyZ2V0Jyk7XG4gICAgdGhpcy5yZXNvbmFuY2VSZWFkb3V0ID0gdGhpcy5tdXN0R2V0KCdyZWFkb3V0LXJlc29uYW5jZScpO1xuICAgIHRoaXMuc2FuZGJveFJvdyA9IHRoaXMubXVzdEdldCgnc2FuZGJveC1ldmVudHMnKTtcblxuICAgIGZvciAoY29uc3QgaWQgb2YgR0FTX1NQRUNJRVNfT1JERVIpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMubXVzdEdldChgYnRuLXNwZWNpZXMtJHtpZH1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICAgIHRoaXMuc3BlY2llc0J1dHRvbnMuc2V0KGlkLCBidG4pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TcGVjaWVzU2VsZWN0KGlkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIFVJIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMubXVzdEdldCgnYnRuLXN0YXJ0LW1pc3Npb24nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0KCdtaXNzaW9uJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQtc2FuZGJveCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnQoJ3NhbmRib3gnKTtcbiAgICB9KTtcbiAgICB0aGlzLm11c3RHZXQoJ2J0bi1yZXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25SZXN0YXJ0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4tZW5kLXNhbmRib3gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0KCdzYW5kYm94Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4taHVkLXJlc3RhcnQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblRvZ2dsZU1vZGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0b3JtU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3Rvcm1DaGFuZ2UoTnVtYmVyKHRoaXMuc3Rvcm1TbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpbHRTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25UaWx0Q2hhbmdlKE51bWJlcih0aGlzLnRpbHRTbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXVzdEdldCgnYnRuLXRyaWctc3Vic3Rvcm0nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblRyaWdnZXJTYW5kYm94RXZlbnQoJ3N1YnN0b3JtJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4tdHJpZy1kZW5zaXR5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25UcmlnZ2VyU2FuZGJveEV2ZW50KCdkZW5zaXR5X3NoaWZ0Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0R2V0KCdidG4tdHJpZy1lY2hvJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25UcmlnZ2VyU2FuZGJveEV2ZW50KCdyZXNvbmFuY2VfZWNobycpO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIGNvbnRyb2wgaGludHMgZm9yIGNvYXJzZSBwb2ludGVyICh0b3VjaCkgZGV2aWNlc1xuICAgIGNvbnN0IGhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKTtcbiAgICBpZiAoaGludEVsICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgaGludEVsLnRleHRDb250ZW50ID0gJ0RyYWcgRWFydGggdG8gdGlsdCBkaXBvbGUgXHUwMEI3IFNsaWRlIHN0b3JtIGZsdXggXHUwMEI3IFRhcCBnYXMgYmFuZHMnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTic7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW11dGVkJywgbXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoc3RhdGU6IFNpbXVsYXRpb25TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNFbmQgPSBzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgc3RhdGUuc2NyZWVuID09PSAndmljdG9yeSc7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNFbmQpO1xuXG4gICAgaWYgKGlzRW5kKSB7XG4gICAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdQT0xBUiBTWU1QSE9OWSBDT01QTEVURSc7XG4gICAgICAgIHRoaXMuZW5kU3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdFYXJ0aFx1MjAxOXMgbWFnbmV0b3NwaGVyZSBoZWxkIGZpcm0gdGhyb3VnaCB0aGUgQ2FycmluZ3Rvbi1jbGFzcyBzdXBlcnN0b3JtLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ01BR05FVE9QQVVTRSBCUkVBQ0hFRCc7XG4gICAgICAgIHRoaXMuZW5kU3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdTb2xhci13aW5kIHBsYXNtYSBvdmVyd2hlbG1lZCBFYXJ0aFx1MjAxOXMgc2hpZWxkLiBSZS1jYWxpYnJhdGUgZGlwb2xlIGFsaWdubWVudC4nO1xuICAgICAgfVxuICAgICAgdGhpcy5lbmRTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPlNDT1JFPC9zcGFuPjxzdHJvbmc+JHtNYXRoLmZsb29yKHN0YXRlLnNjb3JlKX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4+QkVTVDwvc3Bhbj48c3Ryb25nPiR7TWF0aC5mbG9vcihzdGF0ZS5iZXN0U2NvcmUpfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48c3Bhbj5TSElGVDwvc3Bhbj48c3Ryb25nPiR7c3RhdGUuc2hpZnRJbmRleH0gLyAke1NISUZUUy5sZW5ndGh9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPkRFRkxFQ1RFRDwvc3Bhbj48c3Ryb25nPiR7c3RhdGUuZGVmbGVjdGVkQ291bnR9PC9zdHJvbmc+PC9kaXY+XG4gICAgICBgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgY29uc3Qgc2hpZnQgPSBTSElGVFNbTWF0aC5tYXgoMCwgTWF0aC5taW4oU0hJRlRTLmxlbmd0aCAtIDEsIHN0YXRlLnNoaWZ0SW5kZXggLSAxKSldO1xuICAgIHRoaXMuc2hpZnRCYWRnZS50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0ZS5tb2RlID09PSAnc2FuZGJveCcgPyAnU0FOREJPWCcgOiBgU0hJRlQgJHtzdGF0ZS5zaGlmdEluZGV4fS8ke1NISUZUUy5sZW5ndGh9YDtcblxuICAgIGNvbnN0IHRhcmdldFNwZWMgPSBHQVNfU1BFQ0lFU1tzdGF0ZS50YXJnZXRTcGVjaWVzXTtcbiAgICBjb25zdCBhY3RpdmVUYXJnZXRUaWx0ID0gTWF0aC5yb3VuZChcbiAgICAgIHN0YXRlLnN1YnN0b3JtLmFjdGl2ZSA/IHN0YXRlLnN1YnN0b3JtLmN1cnJlbnRUaWx0IDogc3RhdGUudGFyZ2V0VGlsdFxuICAgICk7XG4gICAgY29uc3QgdGlsdFNpZ24gPSBhY3RpdmVUYXJnZXRUaWx0ID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLm9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdGUubW9kZSA9PT0gJ3NhbmRib3gnXG4gICAgICAgID8gYEZyZWUgVHVuZSBcdTAwQjcgQWN0aXZlOiAke0dBU19TUEVDSUVTW3N0YXRlLnNwZWNpZXNdLm5hbWV9ICgke0dBU19TUEVDSUVTW3N0YXRlLnNwZWNpZXNdLmFsdGl0dWRlTGFiZWx9KWBcbiAgICAgICAgOiBgTWF0Y2ggJHt0YXJnZXRTcGVjLnNob3J0TGFiZWx9ICgke3RhcmdldFNwZWMuYWx0aXR1ZGVMYWJlbH0pIFx1MDBCNyBUYXJnZXQgVGlsdCAke3RpbHRTaWdufSR7YWN0aXZlVGFyZ2V0VGlsdH1cdTAwQjBgO1xuXG4gICAgY29uc3Qgc2hpZWxkUGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5zaGllbGRJbnRlZ3JpdHkpO1xuICAgIHRoaXMuc2hpZWxkRmlsbC5zdHlsZS53aWR0aCA9IGAke3NoaWVsZFBjdH0lYDtcbiAgICB0aGlzLnNoaWVsZEZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbG93Jywgc2hpZWxkUGN0IDwgMzUpO1xuICAgIHRoaXMuc2hpZWxkVmFsdWUudGV4dENvbnRlbnQgPSBgJHtzaGllbGRQY3R9JWA7XG5cbiAgICBjb25zdCBoYXJtb255UGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzdGF0ZS5oYXJtb255IC8gc3RhdGUuaGFybW9ueUdvYWwpICogMTAwKSk7XG4gICAgdGhpcy5oYXJtb255RmlsbC5zdHlsZS53aWR0aCA9IGAke2hhcm1vbnlQY3R9JWA7XG4gICAgdGhpcy5oYXJtb255VmFsdWUudGV4dENvbnRlbnQgPSBgJHtoYXJtb255UGN0fSVgO1xuXG4gICAgdGhpcy5zY29yZVZhbHVlLnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzdGF0ZS5zY29yZSl9YDtcbiAgICB0aGlzLm1vZGVCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS5tb2RlID09PSAnc2FuZGJveCcgPyAnTUlTU0lPTicgOiAnU0FOREJPWCc7XG4gICAgdGhpcy5zYW5kYm94Um93LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLm1vZGUgIT09ICdzYW5kYm94Jyk7XG5cbiAgICAvLyBTaGlmdCBiYW5uZXJcbiAgICBpZiAoc3RhdGUuc2hpZnRCYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hpZnRCYW5uZXIudGV4dENvbnRlbnQgPSBzdGF0ZS5zaGlmdEJhbm5lclRleHQgfHwgc2hpZnQudGl0bGU7XG4gICAgICB0aGlzLnNoaWZ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNoaWZ0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBzcGFjZS13ZWF0aGVyIGFsZXJ0IHBpbGxcbiAgICBjb25zdCBhY3RpdmVFY2hvID0gc3RhdGUuZWNob2VzLmZpbmQoKGUpID0+ICFlLnJlc29sdmVkKTtcbiAgICBpZiAoc3RhdGUuc3Vic3Rvcm0uYWN0aXZlKSB7XG4gICAgICB0aGlzLmV2ZW50UGlsbC50ZXh0Q29udGVudCA9IGBcdTI2QTEgU1VCU1RPUk0gU1BJS0UgXHUwMEI3IFRSQUNLICR7dGlsdFNpZ259JHthY3RpdmVUYXJnZXRUaWx0fVx1MDBCMGA7XG4gICAgICB0aGlzLmV2ZW50UGlsbC5jbGFzc05hbWUgPSAnZXZlbnQtcGlsbCBpcy1zdWJzdG9ybSc7XG4gICAgfSBlbHNlIGlmIChhY3RpdmVFY2hvKSB7XG4gICAgICBjb25zdCBlc2lnbiA9IGFjdGl2ZUVjaG8udGFyZ2V0VGlsdCA+PSAwID8gJysnIDogJyc7XG4gICAgICB0aGlzLmV2ZW50UGlsbC50ZXh0Q29udGVudCA9IGBcdTI1Q0UgUkVTT05BTkNFIEVDSE8gXHUwMEI3IENPVU5URVItVFVORSAke2VzaWdufSR7YWN0aXZlRWNoby50YXJnZXRUaWx0fVx1MDBCMCAvICR7YWN0aXZlRWNoby50YXJnZXRTdHJlbmd0aH0lYDtcbiAgICAgIHRoaXMuZXZlbnRQaWxsLmNsYXNzTmFtZSA9ICdldmVudC1waWxsIGlzLWVjaG8nO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuZGVuc2l0eVNoaWZ0LmFjdGl2ZSkge1xuICAgICAgdGhpcy5ldmVudFBpbGwudGV4dENvbnRlbnQgPSBgXHUzMDMwIERFTlNJVFkgU0hJRlQgXHUwMEI3IFNXSVRDSCBUTyAke3RhcmdldFNwZWMuc2hvcnRMYWJlbH1gO1xuICAgICAgdGhpcy5ldmVudFBpbGwuY2xhc3NOYW1lID0gJ2V2ZW50LXBpbGwgaXMtZGVuc2l0eSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXZlbnRQaWxsLmNsYXNzTmFtZSA9ICdldmVudC1waWxsIGhpZGRlbic7XG4gICAgfVxuXG4gICAgLy8gU2xpZGVycyAmIHRhcmdldCB0aWNrc1xuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnN0b3JtU2xpZGVyKSB7XG4gICAgICB0aGlzLnN0b3JtU2xpZGVyLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuc3Rvcm1TdHJlbmd0aCkpO1xuICAgIH1cbiAgICB0aGlzLnN0b3JtUmVhZG91dC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUuc3Rvcm1TdHJlbmd0aCl9JWA7XG4gICAgdGhpcy5zdG9ybVRhcmdldFRpY2suc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdGUudGFyZ2V0U3RyZW5ndGgpKX0lYDtcbiAgICB0aGlzLnN0b3JtVGFyZ2V0VGljay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5tb2RlID09PSAnc2FuZGJveCcpO1xuXG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMudGlsdFNsaWRlcikge1xuICAgICAgdGhpcy50aWx0U2xpZGVyLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoc3RhdGUuZGlwb2xlVGlsdCkpO1xuICAgIH1cbiAgICBjb25zdCBwVGlsdCA9IE1hdGgucm91bmQoc3RhdGUuZGlwb2xlVGlsdCk7XG4gICAgdGhpcy50aWx0UmVhZG91dC50ZXh0Q29udGVudCA9IGAke3BUaWx0ID4gMCA/ICcrJyA6ICcnfSR7cFRpbHR9XHUwMEIwYDtcbiAgICBjb25zdCB0YXJnZXRUaWx0UGN0ID0gKChhY3RpdmVUYXJnZXRUaWx0ICsgNDUpIC8gOTApICogMTAwO1xuICAgIHRoaXMudGlsdFRhcmdldFRpY2suc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGFyZ2V0VGlsdFBjdCkpfSVgO1xuICAgIHRoaXMudGlsdFRhcmdldFRpY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUubW9kZSA9PT0gJ3NhbmRib3gnKTtcblxuICAgIC8vIFJlc29uYW5jZSBxdWFsaXR5IHJlYWRvdXRcbiAgICBjb25zdCByZXNQY3QgPSBNYXRoLnJvdW5kKHN0YXRlLnJlc29uYW5jZVF1YWxpdHkgKiAxMDApO1xuICAgIHRoaXMucmVzb25hbmNlUmVhZG91dC50ZXh0Q29udGVudCA9IGBSRVNPTkFOQ0UgJHtyZXNQY3R9JWA7XG4gICAgdGhpcy5yZXNvbmFuY2VSZWFkb3V0LmNsYXNzTGlzdC50b2dnbGUoJ2lzLWxvY2tlZCcsIHJlc1BjdCA+PSA3NSk7XG5cbiAgICAvLyBTcGVjaWVzIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEdBU19TUEVDSUVTX09SREVSKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLnNwZWNpZXNCdXR0b25zLmdldChpZCk7XG4gICAgICBpZiAoIWJ0bikgY29udGludWU7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtYWN0aXZlJywgc3RhdGUuc3BlY2llcyA9PT0gaWQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAgICdpcy10YXJnZXQnLFxuICAgICAgICBzdGF0ZS5tb2RlID09PSAnbWlzc2lvbicgJiYgc3RhdGUudGFyZ2V0U3BlY2llcyA9PT0gaWRcbiAgICAgICk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEF1cm9yYUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBBdXJvcmFSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgQXVyb3JhU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVNb2RlLCBHYXNTcGVjaWVzSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEF1cm9yYVVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2F1cm9yYV9zaGllbGRfc2F2ZV92MSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IGlzIGNyaXNwXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgaWYgZm9udCBsb2FkaW5nIGNoZWNrIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHNjb3BlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3BlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2dhbWUtY2FudmFzJyk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdXJvcmFBdWRpbygpO1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBBdXJvcmFTaW11bGF0aW9uKHtcbiAgICBvbkF1cm9yYUNoaW1lOiAoc3BlY2llcykgPT4gYXVkaW8ucGxheUF1cm9yYUNoaW1lKHNwZWNpZXMpLFxuICAgIG9uU3Vic3Rvcm1TdGFydDogKCkgPT4gYXVkaW8ucGxheVN1YnN0b3JtQWxlcnQoKSxcbiAgICBvbkRlbnNpdHlTaGlmdFN0YXJ0OiAoKSA9PiBhdWRpby5wbGF5RGVuc2l0eVNoaWZ0KCksXG4gICAgb25FY2hvU3Bhd246ICgpID0+IGF1ZGlvLnBsYXlFY2hvUHVsc2UoKSxcbiAgICBvbkVjaG9SZXNvbHZlOiAoc3VjY2VzcykgPT4gYXVkaW8ucGxheUVjaG9QdWxzZShzdWNjZXNzKSxcbiAgICBvblNoaWVsZEJyZWFjaDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNoaWVsZEJyZWFjaCgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNik7XG4gICAgfSxcbiAgICBvblNoaWZ0Q29tcGxldGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTaGlmdENvbXBsZXRlKCk7XG4gICAgICBwZXJzaXN0QmVzdCgpO1xuICAgIH0sXG4gICAgb25HYW1lT3ZlcjogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNoaWVsZEJyZWFjaCgpO1xuICAgICAgcGVyc2lzdEJlc3QoKTtcbiAgICB9LFxuICAgIG9uVmljdG9yeTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVNoaWZ0Q29tcGxldGUoKTtcbiAgICAgIHBlcnNpc3RCZXN0KCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgQXVyb3JhUmVuZGVyZXIoY2FudmFzLCBzY29wZUNhbnZhcyk7XG5cbiAgY29uc3QgcGVyc2lzdEJlc3QgPSAoKTogdm9pZCA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHsgYmVzdFNjb3JlOiBNYXRoLmZsb29yKHNpbS5zdGF0ZS5iZXN0U2NvcmUpIH0pO1xuICB9O1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgYmVzdCBzY29yZVxuICB2b2lkIGxvYWRTdGF0ZTx7IGJlc3RTY29yZTogbnVtYmVyIH0+KFNBVkVfS0VZLCB7IGJlc3RTY29yZTogMCB9KS50aGVuKChzYXZlZCkgPT4ge1xuICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgc2ltLnNldEJlc3RTY29yZShzYXZlZC5iZXN0U2NvcmUpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgdWkgPSBuZXcgQXVyb3JhVUkoe1xuICAgIG9uU3RhcnQ6IChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS5zdGFydChtb2RlKTtcbiAgICAgIHVpLnNldE11dGVkVmlzdWFsKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgICB1aS5zeW5jKHNpbS5zdGF0ZSk7XG4gICAgfSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBzaW0uc3RhcnQoc2ltLnN0YXRlLm1vZGUpO1xuICAgICAgdWkuc3luYyhzaW0uc3RhdGUpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNb2RlOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgc2ltLnNldE1vZGUoc2ltLnN0YXRlLm1vZGUgPT09ICdtaXNzaW9uJyA/ICdzYW5kYm94JyA6ICdtaXNzaW9uJyk7XG4gICAgICB1aS5zeW5jKHNpbS5zdGF0ZSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVpLnNldE11dGVkVmlzdWFsKG11dGVkKTtcbiAgICB9LFxuICAgIG9uU3Rvcm1DaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS5zZXRTdG9ybVN0cmVuZ3RoKHZhbCk7XG4gICAgfSxcbiAgICBvblRpbHRDaGFuZ2U6IChkZWc6IG51bWJlcikgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS5zZXREaXBvbGVUaWx0KGRlZyk7XG4gICAgfSxcbiAgICBvblNwZWNpZXNTZWxlY3Q6IChzcGVjaWVzOiBHYXNTcGVjaWVzSWQpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBzaW0uc2V0U3BlY2llcyhzcGVjaWVzKTtcbiAgICAgIGF1ZGlvLnBsYXlTcGVjaWVzU2VsZWN0KHNwZWNpZXMpO1xuICAgICAgdWkuc3luYyhzaW0uc3RhdGUpO1xuICAgIH0sXG4gICAgb25UcmlnZ2VyU2FuZGJveEV2ZW50OiAoa2luZCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS50cmlnZ2VyRXZlbnQoa2luZCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZWRWaXN1YWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICAvLyBEaXJlY3QgY2FudmFzIHBvaW50ZXIgZHJhZyB0byB0aWx0IEVhcnRoJ3MgbWFnbmV0b3NwaGVyZSBkaXBvbGVcbiAgbGV0IGlzRHJhZ2dpbmdEaXBvbGUgPSBmYWxzZTtcbiAgY29uc3QgdXBkYXRlVGlsdEZyb21Qb2ludGVyID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoWSB9ID0gcmVuZGVyZXIubWV0cmljcztcbiAgICBjb25zdCBkeCA9IGNsaWVudFggLSBlYXJ0aFg7XG4gICAgY29uc3QgZHkgPSBjbGllbnRZIC0gZWFydGhZO1xuICAgIC8vIEFuZ2xlIHJlbGF0aXZlIHRvIG5vcnRoIHBvbGUgKHN0cmFpZ2h0IHVwIGlzIDAgZGVnKVxuICAgIGxldCBhbmdsZURlZyA9IChNYXRoLmF0YW4yKGR4LCAtZHkpICogMTgwKSAvIE1hdGguUEk7XG4gICAgLy8gSWYgZHJhZ2dpbmcgbmVhciBib3R0b20gaGVtaXNwaGVyZSwgbWlycm9yIHNtb290aGx5IHNvIGRyYWdnaW5nIGVpdGhlciBwb2xlIHdvcmtzIGludHVpdGl2ZWx5XG4gICAgaWYgKGFuZ2xlRGVnID4gOTApIGFuZ2xlRGVnID0gMTgwIC0gYW5nbGVEZWc7XG4gICAgZWxzZSBpZiAoYW5nbGVEZWcgPCAtOTApIGFuZ2xlRGVnID0gLTE4MCAtIGFuZ2xlRGVnO1xuICAgIHNpbS5zZXREaXBvbGVUaWx0KE1hdGgubWF4KC00NSwgTWF0aC5taW4oNDUsIGFuZ2xlRGVnKSkpO1xuICB9O1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBpZiAoc2ltLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaXNEcmFnZ2luZ0RpcG9sZSA9IHRydWU7XG4gICAgY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICB1cGRhdGVUaWx0RnJvbVBvaW50ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICB9KTtcblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgIGlmICghaXNEcmFnZ2luZ0RpcG9sZSB8fCBzaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB1cGRhdGVUaWx0RnJvbVBvaW50ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICB9KTtcblxuICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghaXNEcmFnZ2luZ0RpcG9sZSkgcmV0dXJuO1xuICAgIGlzRHJhZ2dpbmdEaXBvbGUgPSBmYWxzZTtcbiAgICB0cnkge1xuICAgICAgY2FudmFzLnJlbGVhc2VQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgcG9pbnRlciBjYXB0dXJlIGFscmVhZHkgcmVsZWFzZWRcbiAgICB9XG4gIH07XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAvLyBTY3JvbGwgd2hlZWwgYWRqdXN0cyBTb2xhci1XaW5kIFN0b3JtIFN0cmVuZ3RoXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd3aGVlbCcsXG4gICAgKGUpID0+IHtcbiAgICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBkZWx0YSA9IGUuZGVsdGFZID4gMCA/IC0zLjUgOiAzLjU7XG4gICAgICBzaW0uc2V0U3Rvcm1TdHJlbmd0aChzaW0uc3RhdGUuc3Rvcm1TdHJlbmd0aCArIGRlbHRhKTtcbiAgICB9LFxuICAgIHsgcGFzc2l2ZTogZmFsc2UgfVxuICApO1xuXG4gIC8vIEtleWJvYXJkIGNvbnRyb2xzIChXQVNEIC8gQXJyb3cga2V5cyBmb3IgdGlsdCAmIHN0b3JtLCAxLzIvMyBmb3IgZ2FzIHNwZWNpZXMsIFNwYWNlL0VudGVyIHRvIHN0YXJ0KVxuICBjb25zdCBrZXlzSGVsZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBrZXlzSGVsZC5hZGQoZS5jb2RlKTtcblxuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS5zdGFydCgnbWlzc2lvbicpO1xuICAgICAgdWkuc3luYyhzaW0uc3RhdGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChlLmNvZGUgPT09ICdEaWdpdDEnKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgc2ltLnNldFNwZWNpZXMoJ09fSElHSCcpO1xuICAgICAgYXVkaW8ucGxheVNwZWNpZXNTZWxlY3QoJ09fSElHSCcpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQyJykge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHNpbS5zZXRTcGVjaWVzKCdPX01JRCcpO1xuICAgICAgYXVkaW8ucGxheVNwZWNpZXNTZWxlY3QoJ09fTUlEJyk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDMnKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgc2ltLnNldFNwZWNpZXMoJ04yX0xPVycpO1xuICAgICAgYXVkaW8ucGxheVNwZWNpZXNTZWxlY3QoJ04yX0xPVycpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB1aS5zZXRNdXRlZFZpc3VhbChhdWRpby50b2dnbGVNdXRlKCkpO1xuICAgIH1cbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICBrZXlzSGVsZC5kZWxldGUoZS5jb2RlKTtcbiAgfSk7XG5cbiAgLy8gUmVzaXplIGhhbmRsaW5nXG4gIGNvbnN0IG9uUmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIHJlbmRlcmVyLnJlc2l6ZSgpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgb25SZXNpemUpO1xuXG4gIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZyBoZWxwZXJcbiAgbGV0IGxhc3RHYW1lcGFkQnRuTWFzayA9IDA7XG4gIGNvbnN0IHBvbGxJbnB1dHMgPSAoZHQ6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHRpbHRTcGVlZCA9IDUyOyAvLyBkZWcvc2VjXG4gICAgY29uc3Qgc3Rvcm1TcGVlZCA9IDU2OyAvLyAlL3NlY1xuICAgIGlmIChrZXlzSGVsZC5oYXMoJ0Fycm93TGVmdCcpIHx8IGtleXNIZWxkLmhhcygnS2V5QScpKSB7XG4gICAgICBzaW0uc2V0RGlwb2xlVGlsdChzaW0uc3RhdGUuZGlwb2xlVGlsdCAtIHRpbHRTcGVlZCAqIGR0KTtcbiAgICB9XG4gICAgaWYgKGtleXNIZWxkLmhhcygnQXJyb3dSaWdodCcpIHx8IGtleXNIZWxkLmhhcygnS2V5RCcpKSB7XG4gICAgICBzaW0uc2V0RGlwb2xlVGlsdChzaW0uc3RhdGUuZGlwb2xlVGlsdCArIHRpbHRTcGVlZCAqIGR0KTtcbiAgICB9XG4gICAgaWYgKGtleXNIZWxkLmhhcygnQXJyb3dVcCcpIHx8IGtleXNIZWxkLmhhcygnS2V5VycpKSB7XG4gICAgICBzaW0uc2V0U3Rvcm1TdHJlbmd0aChzaW0uc3RhdGUuc3Rvcm1TdHJlbmd0aCArIHN0b3JtU3BlZWQgKiBkdCk7XG4gICAgfVxuICAgIGlmIChrZXlzSGVsZC5oYXMoJ0Fycm93RG93bicpIHx8IGtleXNIZWxkLmhhcygnS2V5UycpKSB7XG4gICAgICBzaW0uc2V0U3Rvcm1TdHJlbmd0aChzaW0uc3RhdGUuc3Rvcm1TdHJlbmd0aCAtIHN0b3JtU3BlZWQgKiBkdCk7XG4gICAgfVxuXG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGx4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiAwLjE1ID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgICAgY29uc3QgbHkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSB8fCAwKSA+IDAuMTUgPyBwYWQuYXhlc1sxXSA6IDA7XG4gICAgICBpZiAobHggIT09IDApIHNpbS5zZXREaXBvbGVUaWx0KHNpbS5zdGF0ZS5kaXBvbGVUaWx0ICsgbHggKiB0aWx0U3BlZWQgKiBkdCk7XG4gICAgICBpZiAobHkgIT09IDApIHNpbS5zZXRTdG9ybVN0cmVuZ3RoKHNpbS5zdGF0ZS5zdG9ybVN0cmVuZ3RoIC0gbHkgKiBzdG9ybVNwZWVkICogZHQpO1xuXG4gICAgICBjb25zdCBiMCA9IHBhZC5idXR0b25zWzBdPy5wcmVzc2VkID8gMSA6IDA7XG4gICAgICBjb25zdCBiMSA9IHBhZC5idXR0b25zWzFdPy5wcmVzc2VkID8gMiA6IDA7XG4gICAgICBjb25zdCBiMiA9IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkID8gNCA6IDA7XG4gICAgICBjb25zdCBtYXNrID0gYjAgfCBiMSB8IGIyO1xuICAgICAgaWYgKChtYXNrICYgMSkgJiYgIShsYXN0R2FtZXBhZEJ0bk1hc2sgJiAxKSkge1xuICAgICAgICBzaW0uc2V0U3BlY2llcygnT19NSUQnKTtcbiAgICAgICAgYXVkaW8ucGxheVNwZWNpZXNTZWxlY3QoJ09fTUlEJyk7XG4gICAgICB9IGVsc2UgaWYgKChtYXNrICYgMikgJiYgIShsYXN0R2FtZXBhZEJ0bk1hc2sgJiAyKSkge1xuICAgICAgICBzaW0uc2V0U3BlY2llcygnT19ISUdIJyk7XG4gICAgICAgIGF1ZGlvLnBsYXlTcGVjaWVzU2VsZWN0KCdPX0hJR0gnKTtcbiAgICAgIH0gZWxzZSBpZiAoKG1hc2sgJiA0KSAmJiAhKGxhc3RHYW1lcGFkQnRuTWFzayAmIDQpKSB7XG4gICAgICAgIHNpbS5zZXRTcGVjaWVzKCdOMl9MT1cnKTtcbiAgICAgICAgYXVkaW8ucGxheVNwZWNpZXNTZWxlY3QoJ04yX0xPVycpO1xuICAgICAgfVxuICAgICAgbGFzdEdhbWVwYWRCdG5NYXNrID0gbWFzaztcbiAgICB9XG4gIH07XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBkZWJ1Zy9zdGF0ZSBoYW5kbGVcbiAgY29uc3Qgc3luY0hhbmRsZVN0YXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHMgPSBzaW0uc3RhdGU7XG4gICAgY29uc3QgYWN0aXZlVGFyZ2V0VGlsdCA9IHMuc3Vic3Rvcm0uYWN0aXZlID8gcy5zdWJzdG9ybS5jdXJyZW50VGlsdCA6IHMudGFyZ2V0VGlsdDtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgbW9kZTogcy5tb2RlLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3Iocy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5jZWlsKHMuc2hpZWxkSW50ZWdyaXR5IC8gMjUpLFxuICAgICAgc2hpZWxkSW50ZWdyaXR5OiBNYXRoLnJvdW5kKHMuc2hpZWxkSW50ZWdyaXR5KSxcbiAgICAgIGhhcm1vbnk6IE1hdGgucm91bmQocy5oYXJtb255KSxcbiAgICAgIHNoaWZ0SW5kZXg6IHMuc2hpZnRJbmRleCxcbiAgICAgIHJlc29uYW5jZVF1YWxpdHk6IE51bWJlcihzLnJlc29uYW5jZVF1YWxpdHkudG9GaXhlZCgzKSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc3Rvcm1TdHJlbmd0aDogTWF0aC5yb3VuZChzLnN0b3JtU3RyZW5ndGgpLFxuICAgICAgICBkaXBvbGVUaWx0OiBNYXRoLnJvdW5kKHMuZGlwb2xlVGlsdCksXG4gICAgICAgIHNwZWNpZXM6IHMuc3BlY2llcyxcbiAgICAgIH0sXG4gICAgICB0YXJnZXRzOiB7XG4gICAgICAgIHN0b3JtU3RyZW5ndGg6IE1hdGgucm91bmQocy50YXJnZXRTdHJlbmd0aCksXG4gICAgICAgIGRpcG9sZVRpbHQ6IE1hdGgucm91bmQoYWN0aXZlVGFyZ2V0VGlsdCksXG4gICAgICAgIHNwZWNpZXM6IHMudGFyZ2V0U3BlY2llcyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgbW9kZTogJ21pc3Npb24nLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogNCxcbiAgICAgIHNoaWVsZEludGVncml0eTogMTAwLFxuICAgICAgaGFybW9ueTogMCxcbiAgICAgIHNoaWZ0SW5kZXg6IDEsXG4gICAgICByZXNvbmFuY2VRdWFsaXR5OiAwLjcyLFxuICAgICAgcGxheWVyOiB7IHN0b3JtU3RyZW5ndGg6IDQ1LCBkaXBvbGVUaWx0OiA2LCBzcGVjaWVzOiAnT19NSUQnIH0sXG4gICAgICB0YXJnZXRzOiB7IHN0b3JtU3RyZW5ndGg6IDQyLCBkaXBvbGVUaWx0OiA4LCBzcGVjaWVzOiAnT19NSUQnIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltLnN0YXRlKTtcbiAgICAgIHVpLnN5bmMoc2ltLnN0YXRlKTtcbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0uc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0KG1vZGU6IEdhbWVNb2RlID0gJ21pc3Npb24nKSB7XG4gICAgICBzaW0uc3RhcnQobW9kZSk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltLnN0YXRlKTtcbiAgICAgIHVpLnN5bmMoc2ltLnN0YXRlKTtcbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5zdGFydChzaW0uc3RhdGUubW9kZSk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltLnN0YXRlKTtcbiAgICAgIHVpLnN5bmMoc2ltLnN0YXRlKTtcbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2V0Q29udHJvbHMocGFyYW1zKSB7XG4gICAgICBpZiAodHlwZW9mIHBhcmFtcy5zdG9ybVN0cmVuZ3RoID09PSAnbnVtYmVyJykgc2ltLnNldFN0b3JtU3RyZW5ndGgocGFyYW1zLnN0b3JtU3RyZW5ndGgpO1xuICAgICAgaWYgKHR5cGVvZiBwYXJhbXMuZGlwb2xlVGlsdCA9PT0gJ251bWJlcicpIHNpbS5zZXREaXBvbGVUaWx0KHBhcmFtcy5kaXBvbGVUaWx0KTtcbiAgICAgIGlmIChwYXJhbXMuc3BlY2llcykgc2ltLnNldFNwZWNpZXMocGFyYW1zLnNwZWNpZXMpO1xuICAgICAgdWkuc3luYyhzaW0uc3RhdGUpO1xuICAgICAgc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRXZlbnQoa2luZCkge1xuICAgICAgc2ltLnRyaWdnZXJFdmVudChraW5kKTtcbiAgICAgIHVpLnN5bmMoc2ltLnN0YXRlKTtcbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gU2VlZCBpbml0aWFsIHRpdGxlLXNjcmVlbiBzb2xhciB3aW5kIHBhcnRpY2xlc1xuICBzaW0uc3RlcCgwLjAxNik7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNDU7IGkrKykge1xuICAgIHNpbS5zdGVwKDAuMDMyKTtcbiAgfVxuICB1aS5zeW5jKHNpbS5zdGF0ZSk7XG4gIHN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gIC8vIE1haW4gNjBmcHMgbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgZnJhbWUgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG5cbiAgICBwb2xsSW5wdXRzKGR0KTtcbiAgICBzaW0uc3RlcChkdCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbS5zdGF0ZSk7XG4gICAgdWkuc3luYyhzaW0uc3RhdGUpO1xuICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gICAgYXVkaW8udXBkYXRlQ29udGludW91cyhcbiAgICAgIHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc2ltLnN0YXRlLnBhdXNlZCxcbiAgICAgIHNpbS5zdGF0ZS5zdG9ybVN0cmVuZ3RoLFxuICAgICAgc2ltLnN0YXRlLmRpcG9sZVRpbHQsXG4gICAgICBzaW0uc3RhdGUucmVzb25hbmNlUXVhbGl0eSxcbiAgICAgIHNpbS5zdGF0ZS5zcGVjaWVzXG4gICAgKTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFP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
