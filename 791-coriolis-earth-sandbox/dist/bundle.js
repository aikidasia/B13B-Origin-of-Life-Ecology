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
  var SandboxAudio = class {
    audio;
    initialized = false;
    bgmLoaded = false;
    windNodeStarted = false;
    // Procedural continuous sound graph nodes
    windFilter = null;
    windGain = null;
    rumbleOsc = null;
    rumbleGain = null;
    lastSliderTickMs = 0;
    lastWarningMs = 0;
    wasInExtreme = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.55,
        muteStorageKey: "coriolis-earth-muted"
      });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.ensureUnlocked();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded) {
        this.audio.playBgm("space", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return muted;
    }
    ensureUnlocked() {
      this.audio.unlock();
      if (!this.initialized) {
        this.initialized = true;
        void this.loadBgm();
      }
      if (!this.windNodeStarted && this.audio.context && this.audio.sfxGain) {
        this.setupProceduralWind(this.audio.context, this.audio.sfxGain);
      }
    }
    async loadBgm() {
      try {
        const res = await this.audio.load({
          space: "assets/audio/bgm_space.mp3"
        });
        if (res.loaded.includes("space")) {
          this.bgmLoaded = true;
          if (!this.audio.isMuted()) {
            this.audio.playBgm("space", { loop: true, volume: 0.36, fadeMs: 900 });
          }
        }
      } catch {
      }
    }
    setupProceduralWind(ctx, sfxGain) {
      try {
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          output[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.8));
        }
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 260;
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        noiseSource.connect(filter);
        filter.connect(gain);
        gain.connect(sfxGain);
        noiseSource.start();
        const rumble = ctx.createOscillator();
        rumble.type = "triangle";
        rumble.frequency.value = 46;
        const rumbleFilter = ctx.createBiquadFilter();
        rumbleFilter.type = "lowpass";
        rumbleFilter.frequency.value = 95;
        const rumbleGain = ctx.createGain();
        rumbleGain.gain.value = 0;
        rumble.connect(rumbleFilter);
        rumbleFilter.connect(rumbleGain);
        rumbleGain.connect(sfxGain);
        rumble.start();
        this.windFilter = filter;
        this.windGain = gain;
        this.rumbleOsc = rumble;
        this.rumbleGain = rumbleGain;
        this.windNodeStarted = true;
      } catch {
      }
    }
    /** Updates continuous wind whoosh and extreme-strip rumble to match live omega. */
    updateContinuous(omega, stripFactor, active) {
      const ctx = this.audio.context;
      if (!ctx || !this.windGain || !this.windFilter || !this.rumbleGain || !this.rumbleOsc) {
        return;
      }
      const now = ctx.currentTime;
      if (!active || this.audio.isMuted()) {
        this.windGain.gain.setTargetAtTime(0, now, 0.12);
        this.rumbleGain.gain.setTargetAtTime(0, now, 0.12);
        return;
      }
      const norm = Math.max(0, Math.min(1, (omega - 0.5) / 3.5));
      const targetWindGain = 0.015 + Math.pow(norm, 1.75) * 0.26;
      const targetWindFreq = 190 + norm * 720 + Math.sin(now * (2.2 + norm * 5)) * (35 + norm * 95);
      const targetQ = 1.2 + norm * 2.4;
      this.windGain.gain.setTargetAtTime(targetWindGain, now, 0.09);
      this.windFilter.frequency.setTargetAtTime(targetWindFreq, now, 0.09);
      this.windFilter.Q.setTargetAtTime(targetQ, now, 0.1);
      const targetRumbleGain = stripFactor > 0.15 ? (stripFactor - 0.15) * 0.24 : 0;
      this.rumbleGain.gain.setTargetAtTime(targetRumbleGain, now, 0.12);
      this.rumbleOsc.frequency.setTargetAtTime(42 + stripFactor * 16, now, 0.12);
      const inExtreme = omega >= 3.55;
      if (inExtreme && !this.wasInExtreme) {
        this.playExtremeWarning();
      }
      this.wasInExtreme = inExtreme;
    }
    playSliderTick(omega) {
      this.ensureUnlocked();
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const nowMs = performance.now();
      if (nowMs - this.lastSliderTickMs < 48) return;
      this.lastSliderTickMs = nowMs;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const pitch = 240 + (omega - 0.5) / 3.5 * 440;
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.12, now + 0.035);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.045);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    playPresetChime(omega) {
      this.ensureUnlocked();
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const baseFreq = omega <= 0.6 ? 220 : omega <= 1.1 ? 330 : omega <= 2.2 ? 440 : 587.33;
      [1, 1.5].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(baseFreq * mult, now + idx * 0.045);
        gain.gain.setValueAtTime(1e-3, now + idx * 0.045);
        gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + idx * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + idx * 0.045 + 0.22);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.24);
      });
    }
    playExtremeWarning() {
      const ctx = this.audio.context;
      const sfxGain = this.audio.sfxGain;
      if (!ctx || !sfxGain || this.audio.isMuted()) return;
      const nowMs = performance.now();
      if (nowMs - this.lastWarningMs < 2400) return;
      this.lastWarningMs = nowMs;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(740, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.12);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1400;
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/hud.ts
  var VIEW_LABELS = {
    cutaway: "Cutaway",
    globe: "Globe",
    interior: "Interior"
  };
  var SandboxHud = class {
    titleOverlay;
    hudLayer;
    regimePill;
    regimeTitle;
    regimeSub;
    valDay;
    subTemp;
    valSea;
    barSea;
    valWeight;
    subGravity;
    barWeight;
    valGeo;
    valWind;
    subAtmo;
    barWind;
    slider;
    sliderReadout;
    presetBtns;
    btnPause;
    btnView;
    btnMute;
    lastScreen = "";
    lastSliderSync = -1;
    constructor(callbacks) {
      this.titleOverlay = this.req("title-overlay");
      this.hudLayer = this.req("hud-layer");
      this.regimePill = this.req("regime-pill");
      this.regimeTitle = this.req("regime-title");
      this.regimeSub = this.req("regime-sub");
      this.valDay = this.req("val-day");
      this.subTemp = this.req("sub-temp");
      this.valSea = this.req("val-sea");
      this.barSea = this.req("bar-sea");
      this.valWeight = this.req("val-weight");
      this.subGravity = this.req("sub-gravity");
      this.barWeight = this.req("bar-weight");
      this.valGeo = this.req("val-geo");
      this.valWind = this.req("val-wind");
      this.subAtmo = this.req("sub-atmo");
      this.barWind = this.req("bar-wind");
      this.slider = this.req("omega-slider");
      this.sliderReadout = this.req("omega-readout");
      this.btnPause = this.req("btn-pause");
      this.btnView = this.req("btn-view");
      this.btnMute = this.req("btn-mute");
      const btnReset = this.req("btn-reset");
      const btnStart = this.req("btn-start");
      this.presetBtns = Array.from(
        document.querySelectorAll("[data-preset]")
      );
      btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onStart();
      });
      this.slider.addEventListener("input", () => {
        const val = parseFloat(this.slider.value);
        if (Number.isFinite(val)) {
          this.lastSliderSync = val;
          callbacks.onRotationInput(val);
        }
      });
      for (const btn of this.presetBtns) {
        btn.addEventListener("click", () => {
          const val = parseFloat(btn.dataset.preset || "1");
          if (Number.isFinite(val)) {
            callbacks.onPresetClick(val);
          }
        });
      }
      this.btnPause.addEventListener("click", () => callbacks.onTogglePause());
      btnReset.addEventListener("click", () => callbacks.onReset());
      this.btnView.addEventListener("click", () => callbacks.onCycleView());
      this.btnMute.addEventListener("click", () => callbacks.onToggleMute());
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required HUD element: #${id}`);
      return el;
    }
    sync(state, isMuted) {
      if (this.lastScreen !== state.screen) {
        this.lastScreen = state.screen;
        const onTitle = state.screen === "title";
        this.titleOverlay.classList.toggle("hidden", !onTitle);
        this.hudLayer.classList.toggle("hidden", onTitle);
      }
      const m = state.metrics;
      this.regimePill.dataset.severity = m.severity;
      this.regimeTitle.textContent = m.regimeLabel;
      this.regimeSub.textContent = m.regimeNote;
      this.valDay.textContent = `${m.dayLengthHours.toFixed(1)} h`;
      this.subTemp.textContent = `Thermal Swing \xB1${m.tempSwingC.toFixed(0)}\xB0C`;
      const rise = Math.round(m.equatorialSeaLevelRiseM);
      const sign = rise > 0 ? "+" : "";
      this.valSea.textContent = Math.abs(rise) >= 1e3 ? `${sign}${(rise / 1e3).toFixed(2)} km` : `${sign}${rise} m`;
      const seaPct = Math.max(4, Math.min(100, (rise + 30) / 530 * 100));
      this.barSea.style.width = `${seaPct.toFixed(1)}%`;
      this.valWeight.textContent = `${m.apparentWeightPct.toFixed(1)}%`;
      this.subGravity.textContent = `${m.effectiveGravityG.toFixed(3)} g`;
      const wPct = Math.max(8, Math.min(100, (m.apparentWeightPct - 93) / 8 * 100));
      this.barWeight.style.width = `${wPct.toFixed(1)}%`;
      this.valGeo.textContent = `${Math.round(m.geoAltitudeKm).toLocaleString("en-US")} km`;
      this.valWind.textContent = `${m.stormWindKmh} km/h`;
      this.subAtmo.textContent = m.polarAtmoPct < 88 ? `Polar Air ${m.polarAtmoPct}% (STRIP)` : `Coriolis ${m.coriolisIntensity.toFixed(2)}\xD7`;
      this.subAtmo.classList.toggle("alert-text", m.polarAtmoPct < 80);
      const windPct = Math.max(8, Math.min(100, m.stormWindKmh / 660 * 100));
      this.barWind.style.width = `${windPct.toFixed(1)}%`;
      this.barWind.classList.toggle("bar-danger", m.severity === "extreme");
      this.sliderReadout.textContent = `${m.omega.toFixed(2)}\xD7`;
      this.sliderReadout.dataset.severity = m.severity;
      if (Math.abs(this.lastSliderSync - state.targetOmega) > 5e-3) {
        this.lastSliderSync = state.targetOmega;
        this.slider.value = state.targetOmega.toFixed(2);
      }
      for (const btn of this.presetBtns) {
        const pv = parseFloat(btn.dataset.preset || "1");
        btn.classList.toggle("active", Math.abs(state.targetOmega - pv) < 0.08);
      }
      this.btnPause.textContent = state.paused ? "Play" : "Pause";
      this.btnPause.classList.toggle("btn-active", state.paused);
      this.btnView.textContent = VIEW_LABELS[state.viewMode];
      this.btnMute.textContent = isMuted ? "Muted" : "Sound";
      this.btnMute.classList.toggle("btn-active", isMuted);
    }
  };

  // src/physics.ts
  var MIN_OMEGA = 0.5;
  var MAX_OMEGA = 4;
  var DEFAULT_OMEGA = 1;
  var EARTH_RADIUS_KM = 6371;
  var GEO_ORBIT_RADIUS_1X_KM = 42164;
  var BASE_GRAVITY_MS2 = 9.814;
  var BASE_CENTRIFUGAL_1X_MS2 = 0.0339;
  var STANDARD_G = 9.80665;
  function clampOmega(value) {
    if (!Number.isFinite(value)) return DEFAULT_OMEGA;
    return Math.max(MIN_OMEGA, Math.min(MAX_OMEGA, value));
  }
  function computeGeophysics(rawOmega) {
    const omega = clampOmega(rawOmega);
    const dayLengthHours = 24 / omega;
    const equatorialSeaLevelRiseM = 100 * (omega * omega - 1) / 3;
    const visualBulgeFactor = Math.max(0, Math.min(1, (omega * omega - 0.25) / 15.75));
    const g1x = BASE_GRAVITY_MS2 - BASE_CENTRIFUGAL_1X_MS2;
    const gEff = BASE_GRAVITY_MS2 - omega * omega * BASE_CENTRIFUGAL_1X_MS2;
    const effectiveGravityG = gEff / STANDARD_G;
    const apparentWeightPct = gEff / g1x * 100;
    const geoRadiusKm = GEO_ORBIT_RADIUS_1X_KM * Math.pow(omega, -2 / 3);
    const geoAltitudeKm = Math.max(1200, geoRadiusKm - EARTH_RADIUS_KM);
    const coriolisIntensity = omega;
    const stormWindKmh = Math.round(95 + 85 * omega + 13 * omega * omega);
    const tempSwingC = Math.round(12 / Math.pow(omega, 2) * 10) / 10;
    const stripFactor = Math.max(0, Math.min(1, (omega - 2.5) / 1.5));
    const polarAtmoPct = Math.round(100 - stripFactor * stripFactor * 72);
    const shakeNorm = Math.max(0, (omega - 2.6) / 1.4);
    const shakeIntensity = shakeNorm * shakeNorm;
    let regimeLabel;
    let regimeNote;
    let severity;
    if (omega < 0.75) {
      regimeLabel = "48H SLOW-SPIN THERMAL SWING";
      regimeNote = "Extended daylight bakes continents while long nights freeze oceans; polar seas deepen.";
      severity = "slow";
    } else if (omega < 1.45) {
      regimeLabel = "1.0\xD7 EQUILIBRIUM EARTH";
      regimeNote = "24-hour cycle, stable temperate oceans, and balanced Coriolis storm tracks.";
      severity = "normal";
    } else if (omega < 2.85) {
      regimeLabel = "EQUATORIAL BELT-FLOOD & SUPER-STORMS";
      regimeNote = "Centrifugal bulge floods the equator (+100m+), lowers weight, and supercharges hurricanes.";
      severity = "elevated";
    } else {
      regimeLabel = "4.0\xD7 EXTREME ATMOSPHERIC STRIP";
      regimeNote = "Polar air thins as centrifugal force flings oceans and atmosphere outward in hyper-gales!";
      severity = "extreme";
    }
    return {
      omega,
      dayLengthHours,
      equatorialSeaLevelRiseM,
      visualBulgeFactor,
      effectiveGravityG,
      apparentWeightPct,
      geoAltitudeKm,
      stormWindKmh,
      coriolisIntensity,
      tempSwingC,
      polarAtmoPct,
      stripFactor,
      shakeIntensity,
      regimeLabel,
      regimeNote,
      severity
    };
  }
  function createInitialStorms() {
    return [
      { lat: 0.42, lon: 0.55, size: 1.05, phase: 0.2, minOmega: 0.5, hemisphere: 1 },
      { lat: -0.38, lon: 1.85, size: 0.95, phase: 1.7, minOmega: 0.5, hemisphere: -1 },
      { lat: 0.28, lon: 3.1, size: 1.15, phase: 2.9, minOmega: 0.85, hemisphere: 1 },
      { lat: -0.52, lon: 4.4, size: 0.9, phase: 0.8, minOmega: 1.15, hemisphere: -1 },
      { lat: 0.58, lon: 5.2, size: 0.88, phase: 4.1, minOmega: 1.55, hemisphere: 1 },
      { lat: -0.24, lon: 0.1, size: 1.2, phase: 3.4, minOmega: 1.8, hemisphere: -1 },
      { lat: 0.22, lon: 2.35, size: 1.25, phase: 5, minOmega: 2.4, hemisphere: 1 },
      { lat: -0.32, lon: 3.75, size: 1.18, phase: 1.1, minOmega: 2.9, hemisphere: -1 },
      { lat: 0.48, lon: 1.25, size: 1.1, phase: 2.2, minOmega: 3.3, hemisphere: 1 }
    ];
  }
  function createInitialEscapeParticles() {
    const list = [];
    for (let i = 0; i < 42; i++) {
      const polar = i % 3 === 0;
      const baseAngle = polar ? (i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2) + i * 0.37 % 0.7 - 0.35 : (i % 2 === 0 ? 0 : Math.PI) + i * 0.29 % 0.9 - 0.45;
      list.push({
        angle: baseAngle,
        dist: 1.02 + i * 0.13 % 0.55,
        speed: 0.22 + i * 0.07 % 0.32,
        size: 1.4 + i * 0.41 % 2.2,
        alpha: 0.35 + i * 0.19 % 0.5,
        polar
      });
    }
    return list;
  }
  function createInitialWindStreaks() {
    const streaks = [];
    for (let i = 0; i < 24; i++) {
      const band = (i / 24 * 2 - 1) * 0.85;
      streaks.push({
        lat: band,
        lon: i * 1.6180339 % (Math.PI * 2),
        length: 0.22 + i * 0.13 % 0.35,
        speed: 0.65 + i * 0.11 % 0.6,
        alpha: 0.25 + i * 0.17 % 0.45
      });
    }
    return streaks;
  }
  function createInitialSimState() {
    return {
      screen: "title",
      paused: false,
      viewMode: "cutaway",
      omega: DEFAULT_OMEGA,
      targetOmega: DEFAULT_OMEGA,
      spinAngle: 0.4,
      terminatorPhase: 0.75,
      mantlePhase: 0,
      elapsedTime: 0,
      metrics: computeGeophysics(DEFAULT_OMEGA),
      storms: createInitialStorms(),
      escapeParticles: createInitialEscapeParticles(),
      windStreaks: createInitialWindStreaks()
    };
  }
  function stepSimulation(state, dtSeconds) {
    const dt = Math.max(0, Math.min(0.1, dtSeconds));
    if (dt <= 0) return;
    const diff = state.targetOmega - state.omega;
    if (Math.abs(diff) > 5e-4) {
      const rate = Math.min(1, dt * 8.5);
      state.omega = clampOmega(state.omega + diff * rate);
    } else {
      state.omega = state.targetOmega;
    }
    state.metrics = computeGeophysics(state.omega);
    if (state.paused) return;
    state.elapsedTime += dt;
    const angularVel = 0.42 * state.omega;
    state.spinAngle = (state.spinAngle + angularVel * dt) % (Math.PI * 2);
    state.terminatorPhase = (state.terminatorPhase + angularVel * 0.65 * dt) % (Math.PI * 2);
    state.mantlePhase = (state.mantlePhase + dt * (0.28 + 0.12 * state.omega)) % (Math.PI * 2);
    const stormSpinRate = 1.6 * Math.pow(state.omega, 1.35);
    for (let i = 0; i < state.storms.length; i++) {
      const s = state.storms[i];
      s.phase = (s.phase + stormSpinRate * dt * s.hemisphere) % (Math.PI * 2);
      s.lon = (s.lon + dt * 0.08 * state.omega) % (Math.PI * 2);
    }
    const windVel = 0.35 * Math.pow(state.omega, 1.25);
    for (let i = 0; i < state.windStreaks.length; i++) {
      const w = state.windStreaks[i];
      w.lon = (w.lon + w.speed * windVel * dt) % (Math.PI * 2);
    }
    if (state.metrics.stripFactor > 0.01) {
      const boost = 0.4 + state.metrics.stripFactor * 1.4;
      for (let i = 0; i < state.escapeParticles.length; i++) {
        const p = state.escapeParticles[i];
        p.dist += p.speed * boost * dt;
        p.angle += (p.polar ? 0.12 : 0.45) * dt * (p.angle > 0 ? 1 : -1);
        if (p.dist > 1.72) {
          p.dist = 1.02 + i * 0.07 % 0.14;
        }
      }
    }
  }

  // src/renderer.ts
  var CONTINENTS = [
    // Americas-like cluster
    { lon: 0.6, lat: 0.48, rx: 0.34, ry: 0.24, rot: -0.25, color: "#39a86b" },
    { lon: 0.95, lat: -0.32, rx: 0.22, ry: 0.34, rot: 0.2, color: "#2e915b" },
    // Africa / Eurasia-like cluster
    { lon: 2.55, lat: 0.52, rx: 0.46, ry: 0.22, rot: 0.08, color: "#42b372" },
    { lon: 2.45, lat: -0.04, rx: 0.26, ry: 0.34, rot: -0.1, color: "#78a852" },
    // East Asia / Australia-like cluster
    { lon: 4.1, lat: 0.42, rx: 0.42, ry: 0.24, rot: -0.12, color: "#3ca367" },
    { lon: 4.65, lat: -0.46, rx: 0.24, ry: 0.16, rot: 0.15, color: "#c48f48" },
    // Polar ice / tundra
    { lon: 1.7, lat: 0.88, rx: 0.38, ry: 0.12, rot: 0, color: "#d8f1ff" },
    { lon: 4.9, lat: -0.88, rx: 0.42, ry: 0.13, rot: 0, color: "#d8f1ff" }
  ];
  var PlanetaryRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImage = null;
    bgLoaded = false;
    stars = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: i * 7919 % 1e3 / 1e3,
          y: i * 6271 % 1e3 / 1e3,
          r: 0.7 + i * 31 % 10 * 0.14,
          phase: i * 1.37 % (Math.PI * 2),
          speed: 0.8 + i * 19 % 10 * 0.18
        });
      }
      const img = new Image();
      img.onload = () => {
        this.bgImage = img;
        this.bgLoaded = true;
      };
      img.src = "assets/bg_space.png";
    }
    resize(width, height) {
      this.width = Math.max(320, Math.floor(width));
      this.height = Math.max(240, Math.floor(height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, state);
      const isPlaying = state.screen === "playing";
      const isCompact = this.width < 920 || this.height < 480;
      const rightReserve = isPlaying ? isCompact ? 196 : 254 : 0;
      const topReserve = isPlaying ? isCompact ? 46 : 62 : 24;
      const bottomReserve = isPlaying ? isCompact ? 76 : 98 : 24;
      const stageW = Math.max(200, this.width - rightReserve);
      const stageH = Math.max(180, this.height - topReserve - bottomReserve);
      let cx = stageW * 0.5;
      let cy = topReserve + stageH * 0.5;
      if (!isPlaying) {
        cx = this.width * 0.5;
        cy = this.height * 0.5;
      }
      if (state.metrics.shakeIntensity > 5e-3 && !state.paused) {
        const mag = state.metrics.shakeIntensity * 7.5;
        const t = state.elapsedTime * 48;
        cx += (Math.sin(t * 1.13) + Math.cos(t * 2.37) * 0.5) * mag;
        cy += (Math.cos(t * 1.47) + Math.sin(t * 2.89) * 0.5) * mag;
      }
      const minStageDim = Math.min(stageW, stageH);
      const baseR = Math.max(54, Math.min(168, minStageDim * 0.255));
      const bulge = state.metrics.visualBulgeFactor;
      const rx = baseR * (1 + 0.23 * bulge);
      const ry = baseR * (1 - 0.13 * bulge);
      const oceanRx = rx * (1.032 + 0.115 * bulge);
      const oceanRy = ry * (1.028 - 0.032 * bulge);
      const strip = state.metrics.stripFactor;
      const atmoRx = oceanRx * (1.16 + 0.14 * bulge + 0.1 * strip);
      const atmoRy = oceanRy * (1.16 - 0.12 * strip);
      const maxOrbitR = Math.min(stageW * 0.44, stageH * 0.44);
      const minOrbitR = Math.min(maxOrbitR - 14, Math.max(oceanRx + 12, baseR * 1.38));
      const altNorm = Math.max(0, Math.min(1, (state.metrics.geoAltitudeKm - 10300) / (60600 - 10300)));
      const orbitR = minOrbitR + altNorm * Math.max(12, maxOrbitR - minOrbitR);
      this.drawGeostationaryOrbitRing(ctx, cx, cy, orbitR, state);
      this.drawRotationAxis(ctx, cx, cy, ry, state);
      this.drawAtmosphereHalo(ctx, cx, cy, atmoRx, atmoRy, oceanRx, oceanRy, state);
      this.drawOceanEnvelope(ctx, cx, cy, oceanRx, oceanRy, rx, ry, state);
      if (state.viewMode === "cutaway") {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - 1, cy - oceanRy - 12, oceanRx + 24, (oceanRy + 12) * 2);
        ctx.clip();
        this.drawGlobeSurface(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - oceanRx - 24, cy - oceanRy - 12, oceanRx + 25, (oceanRy + 12) * 2);
        ctx.clip();
        this.drawCrossSection(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
        ctx.restore();
        ctx.save();
        const seamGrad = ctx.createLinearGradient(cx, cy - oceanRy, cx, cy + oceanRy);
        seamGrad.addColorStop(0, "rgba(120, 225, 255, 0.25)");
        seamGrad.addColorStop(0.5, "rgba(255, 240, 195, 0.9)");
        seamGrad.addColorStop(1, "rgba(120, 225, 255, 0.25)");
        ctx.strokeStyle = seamGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - oceanRy);
        ctx.lineTo(cx, cy + oceanRy);
        ctx.stroke();
        ctx.restore();
      } else if (state.viewMode === "globe") {
        this.drawGlobeSurface(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
      } else {
        this.drawCrossSection(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
      }
      if (strip > 0.25) {
        this.drawPolarStripWarning(ctx, cx, cy, atmoRy, strip, state.elapsedTime);
      }
      if (state.metrics.omega < 0.85 && isPlaying) {
        this.drawThermalSwingCallout(ctx, cx, cy, rx, ry, state);
      }
      if (isPlaying && state.viewMode !== "globe" && stageW >= 540 && stageH >= 310) {
        this.drawCrossSectionLabels(ctx, cx, cy, rx, ry, oceanRx, atmoRx, state);
      }
      this.drawGeostationarySatellite(ctx, cx, cy, orbitR, rx, state, isPlaying);
      if (state.metrics.shakeIntensity > 0.08) {
        this.drawGaleVignette(ctx, state.metrics.shakeIntensity, state.elapsedTime);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, state) {
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.45,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.75
      );
      bgGrad.addColorStop(0, "#0a162b");
      bgGrad.addColorStop(0.55, "#060c1b");
      bgGrad.addColorStop(1, "#03060f");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImage) {
        const img = this.bgImage;
        const imgRatio = img.width / img.height;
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
        ctx.globalAlpha = 0.68;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      }
      const t = state.elapsedTime;
      ctx.save();
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = `rgba(210, 236, 255, ${(0.25 + twinkle * 0.65).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawGeostationaryOrbitRing(ctx, cx, cy, orbitR, state) {
      ctx.save();
      ctx.strokeStyle = state.metrics.severity === "extreme" ? "rgba(255, 110, 128, 0.36)" : "rgba(56, 232, 255, 0.26)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        const x1 = cx + Math.cos(a) * (orbitR - 4);
        const y1 = cy + Math.sin(a) * (orbitR - 4);
        const x2 = cx + Math.cos(a) * (orbitR + 4);
        const y2 = cy + Math.sin(a) * (orbitR + 4);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRotationAxis(ctx, cx, cy, ry, state) {
      ctx.save();
      const poleExt = ry + 34;
      ctx.strokeStyle = "rgba(148, 210, 255, 0.35)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - poleExt);
      ctx.lineTo(cx, cy + poleExt);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(165, 224, 255, 0.78)";
      ctx.textAlign = "center";
      ctx.fillText("N", cx, cy - poleExt - 6);
      ctx.fillText("S", cx, cy + poleExt + 14);
      const spinColor = state.metrics.severity === "extreme" ? "#ff5470" : state.metrics.severity === "elevated" ? "#ffb84d" : "#38e8ff";
      ctx.strokeStyle = spinColor;
      ctx.lineWidth = 2;
      const arcY = cy - ry - 20;
      ctx.beginPath();
      ctx.ellipse(cx, arcY, 22, 6, 0, Math.PI * 0.15, Math.PI * 1.25);
      ctx.stroke();
      const ax = cx + 22 * Math.cos(Math.PI * 0.15);
      const ay = arcY + 6 * Math.sin(Math.PI * 0.15);
      ctx.fillStyle = spinColor;
      ctx.beginPath();
      ctx.moveTo(ax + 4, ay - 1);
      ctx.lineTo(ax - 5, ay - 5);
      ctx.lineTo(ax - 3, ay + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawAtmosphereHalo(ctx, cx, cy, atmoRx, atmoRy, oceanRx, oceanRy, state) {
      const strip = state.metrics.stripFactor;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, atmoRy / atmoRx);
      const grad = ctx.createRadialGradient(0, 0, oceanRx * 0.82, 0, 0, atmoRx);
      if (strip > 0.3) {
        grad.addColorStop(0, "rgba(60, 210, 255, 0.42)");
        grad.addColorStop(0.55, `rgba(110, 175, 255, ${(0.28 - strip * 0.1).toFixed(2)})`);
        grad.addColorStop(0.82, `rgba(255, 92, 122, ${(strip * 0.22).toFixed(2)})`);
        grad.addColorStop(1, "rgba(56, 232, 255, 0)");
      } else {
        grad.addColorStop(0, "rgba(56, 220, 255, 0.45)");
        grad.addColorStop(0.6, "rgba(56, 170, 255, 0.22)");
        grad.addColorStop(1, "rgba(56, 170, 255, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, atmoRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (strip > 0.05) {
        ctx.save();
        for (let i = 0; i < state.escapeParticles.length; i++) {
          const p = state.escapeParticles[i];
          const px = cx + Math.cos(p.angle) * oceanRx * p.dist;
          const py = cy + Math.sin(p.angle) * oceanRy * (p.polar ? p.dist * 0.96 : p.dist * 1.05);
          const fade = Math.max(0, 1 - (p.dist - 1.02) / 0.7);
          const alpha = p.alpha * fade * strip;
          if (alpha <= 0.02) continue;
          ctx.strokeStyle = p.polar ? `rgba(255, 108, 136, ${alpha.toFixed(2)})` : `rgba(120, 236, 255, ${alpha.toFixed(2)})`;
          ctx.lineWidth = p.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(px, py);
          const tailLen = 8 + strip * 16;
          ctx.lineTo(
            px - Math.cos(p.angle) * tailLen,
            py - Math.sin(p.angle) * tailLen
          );
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawOceanEnvelope(ctx, cx, cy, oceanRx, oceanRy, rx, ry, state) {
      const bulge = state.metrics.visualBulgeFactor;
      ctx.save();
      const grad = ctx.createLinearGradient(cx - oceanRx, cy, cx + oceanRx, cy);
      grad.addColorStop(0, "rgba(0, 168, 255, 0.78)");
      grad.addColorStop(0.5, "rgba(20, 128, 232, 0.72)");
      grad.addColorStop(1, "rgba(0, 212, 255, 0.85)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bulge > 0.25 ? "rgba(115, 244, 255, 0.9)" : "rgba(100, 210, 255, 0.55)";
      ctx.lineWidth = 1.5 + bulge * 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(8, 24, 52, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawCrossSection(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#3c495c";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#6c829e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      const mantleRx = rx * 0.92;
      const mantleRy = ry * 0.92;
      const mantleGrad = ctx.createRadialGradient(cx, cy, rx * 0.45, cx, cy, mantleRx);
      mantleGrad.addColorStop(0, "#ff6d1f");
      mantleGrad.addColorStop(0.55, "#c93418");
      mantleGrad.addColorStop(1, "#78191b");
      ctx.fillStyle = mantleGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, mantleRx, mantleRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = "rgba(255, 178, 86, 0.24)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = state.mantlePhase + i / 6 * Math.PI * 2;
        const rFactor = 0.72;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * rFactor, ry * rFactor, 0, a, a + 0.55);
        ctx.stroke();
      }
      ctx.restore();
      const outerRx = rx * 0.53;
      const outerRy = ry * 0.53;
      const outerGrad = ctx.createRadialGradient(cx, cy, rx * 0.16, cx, cy, outerRx);
      outerGrad.addColorStop(0, "#ffd452");
      outerGrad.addColorStop(0.65, "#ff9800");
      outerGrad.addColorStop(1, "#e8530c");
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, outerRx, outerRy, 0, 0, Math.PI * 2);
      ctx.fill();
      const innerRx = rx * 0.24;
      const innerRy = ry * 0.24;
      const pulse = 1 + 0.03 * Math.sin(state.elapsedTime * 2.5);
      const innerGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, innerRx * pulse);
      innerGrad.addColorStop(0, "#ffffff");
      innerGrad.addColorStop(0.45, "#fff5bd");
      innerGrad.addColorStop(1, "#ffcf48");
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, innerRx * pulse, innerRy * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 236, 190, 0.26)";
      ctx.lineWidth = 1;
      for (const frac of [0.24, 0.53, 0.92]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * frac, ry * frac, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawGlobeSurface(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state) {
      const bulge = state.metrics.visualBulgeFactor;
      const omega = state.metrics.omega;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
      ctx.clip();
      const seaGrad = ctx.createRadialGradient(
        cx - oceanRx * 0.22,
        cy - oceanRy * 0.22,
        oceanRx * 0.08,
        cx,
        cy,
        oceanRx * 1.08
      );
      seaGrad.addColorStop(0, "#1e88e5");
      seaGrad.addColorStop(0.55, "#0e4fa3");
      seaGrad.addColorStop(1, "#06204d");
      ctx.fillStyle = seaGrad;
      ctx.fillRect(cx - oceanRx - 2, cy - oceanRy - 2, oceanRx * 2 + 4, oceanRy * 2 + 4);
      ctx.strokeStyle = "rgba(130, 216, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - oceanRx, cy);
      ctx.lineTo(cx + oceanRx, cy);
      ctx.stroke();
      for (const latFrac of [-0.55, -0.28, 0.28, 0.55]) {
        ctx.beginPath();
        ctx.moveTo(cx - oceanRx, cy + oceanRy * latFrac);
        ctx.lineTo(cx + oceanRx, cy + oceanRy * latFrac);
        ctx.stroke();
      }
      for (let i = 0; i < CONTINENTS.length; i++) {
        const c = CONTINENTS[i];
        const lon = ((c.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
        if (Math.abs(relLon) > Math.PI * 0.56) continue;
        const cosLat = Math.cos(c.lat * 1.15);
        const px = cx + Math.sin(relLon) * cosLat * rx * 0.96;
        const py = cy - Math.sin(c.lat * 1.15) * ry * 0.96;
        const foreshorten = Math.max(0.16, Math.cos(relLon));
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, c.rx * rx * foreshorten, c.ry * ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (omega > 1.15) {
        const floodAlpha = Math.min(0.72, (omega - 1.15) / 1.4);
        const bandHalfH = oceanRy * (0.09 + 0.19 * Math.min(1, (omega - 1.15) / 2.2));
        const beltGrad = ctx.createLinearGradient(cx, cy - bandHalfH, cx, cy + bandHalfH);
        beltGrad.addColorStop(0, "rgba(0, 212, 255, 0)");
        beltGrad.addColorStop(0.28, `rgba(0, 206, 255, ${(floodAlpha * 0.82).toFixed(2)})`);
        beltGrad.addColorStop(0.5, `rgba(74, 242, 255, ${floodAlpha.toFixed(2)})`);
        beltGrad.addColorStop(0.72, `rgba(0, 206, 255, ${(floodAlpha * 0.82).toFixed(2)})`);
        beltGrad.addColorStop(1, "rgba(0, 212, 255, 0)");
        ctx.fillStyle = beltGrad;
        ctx.fillRect(cx - oceanRx, cy - bandHalfH, oceanRx * 2, bandHalfH * 2);
      }
      const windAlphaBase = Math.min(0.65, 0.12 + (omega - 0.5) * 0.16);
      ctx.strokeStyle = `rgba(210, 248, 255, ${windAlphaBase.toFixed(2)})`;
      ctx.lineWidth = 1.2 + bulge * 1.1;
      for (let i = 0; i < state.windStreaks.length; i++) {
        const w = state.windStreaks[i];
        const lon = ((w.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
        if (Math.abs(relLon) > Math.PI * 0.48) continue;
        const latY = cy - Math.sin(w.lat * 1.1) * oceanRy * 0.92;
        const cosLat = Math.cos(w.lat * 1.1);
        const xStart = cx + Math.sin(relLon) * cosLat * oceanRx * 0.94;
        const span = w.length * (0.65 + omega * 0.45) * oceanRx * 0.48 * Math.cos(relLon);
        const deflect = (w.lat >= 0 ? -1 : 1) * span * 0.18 * Math.min(2, omega * 0.55);
        ctx.beginPath();
        ctx.moveTo(xStart, latY);
        ctx.quadraticCurveTo(xStart + span * 0.5, latY + deflect * 0.5, xStart + span, latY + deflect);
        ctx.stroke();
      }
      for (let i = 0; i < state.storms.length; i++) {
        const s = state.storms[i];
        if (omega < s.minOmega) continue;
        const strength = Math.min(1, (omega - s.minOmega + 0.35) / 0.85);
        const lon = ((s.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
        if (Math.abs(relLon) > Math.PI * 0.5) continue;
        const cosLat = Math.cos(s.lat * 1.12);
        const sx = cx + Math.sin(relLon) * cosLat * oceanRx * 0.92;
        const sy = cy - Math.sin(s.lat * 1.12) * oceanRy * 0.92;
        const foreshorten = Math.max(0.32, Math.cos(relLon));
        const stormRadius = (9 + omega * 5.2) * s.size * (0.55 + strength * 0.45) * (oceanRx / 145);
        this.drawCoriolisSpiral(
          ctx,
          sx,
          sy,
          stormRadius,
          foreshorten,
          s.phase,
          s.hemisphere,
          omega,
          strength
        );
      }
      this.drawDayNightTerminator(ctx, cx, cy, oceanRx, oceanRy, state);
      const rimGrad = ctx.createRadialGradient(
        cx - oceanRx * 0.15,
        cy - oceanRy * 0.15,
        oceanRx * 0.72,
        cx,
        cy,
        oceanRx
      );
      rimGrad.addColorStop(0, "rgba(56, 232, 255, 0)");
      rimGrad.addColorStop(0.84, "rgba(56, 232, 255, 0.08)");
      rimGrad.addColorStop(1, "rgba(130, 240, 255, 0.48)");
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCoriolisSpiral(ctx, x, y, radius, foreshorten, phase, hemisphere, omega, strength) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(foreshorten, 1);
      const glow = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.15);
      const coreAlpha = Math.min(0.68, (0.28 + omega * 0.11) * strength);
      glow.addColorStop(0, `rgba(255, 255, 255, ${coreAlpha.toFixed(2)})`);
      glow.addColorStop(0.55, `rgba(170, 236, 255, ${(coreAlpha * 0.55).toFixed(2)})`);
      glow.addColorStop(1, "rgba(140, 220, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      const arms = 3;
      const turns = 1.15 + Math.min(1.1, omega * 0.28);
      ctx.strokeStyle = omega > 2.8 ? `rgba(255, 244, 248, ${(0.72 * strength).toFixed(2)})` : `rgba(235, 250, 255, ${(0.68 * strength).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.2, radius * 0.11);
      ctx.lineCap = "round";
      for (let a = 0; a < arms; a++) {
        const startAngle = phase + a / arms * Math.PI * 2;
        ctx.beginPath();
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const r = radius * (0.14 + t * 0.92);
          const theta = startAngle + hemisphere * t * Math.PI * turns;
          const px = Math.cos(theta) * r;
          const py = Math.sin(theta) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      if (omega >= 1.45) {
        ctx.fillStyle = "rgba(10, 32, 72, 0.72)";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.6, radius * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawDayNightTerminator(ctx, cx, cy, oceanRx, oceanRy, state) {
      const omega = state.metrics.omega;
      const sweep = Math.sin(state.terminatorPhase);
      const termX = cx + sweep * oceanRx * 0.72;
      const contrast = Math.max(0.16, Math.min(0.62, 0.56 - (omega - 0.5) * 0.11));
      ctx.save();
      const grad = ctx.createLinearGradient(termX - oceanRx * 0.25, cy, termX + oceanRx * 0.45, cy);
      if (omega < 0.85) {
        grad.addColorStop(0, "rgba(255, 168, 66, 0.24)");
        grad.addColorStop(0.45, "rgba(255, 120, 60, 0.05)");
        grad.addColorStop(0.62, `rgba(12, 26, 68, ${(contrast * 0.72).toFixed(2)})`);
        grad.addColorStop(1, `rgba(5, 14, 42, ${contrast.toFixed(2)})`);
      } else {
        grad.addColorStop(0, "rgba(255, 220, 160, 0.06)");
        grad.addColorStop(0.48, "rgba(6, 14, 34, 0)");
        grad.addColorStop(1, `rgba(4, 10, 28, ${contrast.toFixed(2)})`);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(cx - oceanRx - 2, cy - oceanRy - 2, oceanRx * 2 + 4, oceanRy * 2 + 4);
      ctx.restore();
    }
    drawPolarStripWarning(ctx, cx, cy, atmoRy, strip, elapsed) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 7.5);
      const alpha = Math.min(0.9, (strip - 0.25) * 1.1 * (0.55 + 0.45 * pulse));
      ctx.save();
      ctx.strokeStyle = `rgba(255, 68, 102, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy - atmoRy * 0.85, 30, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + atmoRy * 0.85, 30, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = `rgba(255, 118, 140, ${alpha.toFixed(2)})`;
      ctx.textAlign = "left";
      ctx.fillText("POLAR ATMO STRIP", cx + 30, cy - atmoRy - 18);
      ctx.restore();
    }
    drawThermalSwingCallout(ctx, cx, cy, rx, ry, state) {
      const swing = Math.round(state.metrics.tempSwingC);
      const tx = cx + rx * 0.62;
      const ty = cy + ry + 26;
      ctx.save();
      ctx.font = '700 11px "Space Mono", monospace';
      const text = `48H SWING  +${swing}\xB0C / -${swing}\xB0C`;
      const padX = 10;
      const w = ctx.measureText(text).width + padX * 2;
      const h = 22;
      ctx.fillStyle = "rgba(12, 22, 42, 0.86)";
      ctx.strokeStyle = "rgba(255, 184, 77, 0.72)";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, tx - w * 0.5, ty - h * 0.5, w, h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd07a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, tx, ty + 0.5);
      ctx.restore();
    }
    drawCrossSectionLabels(ctx, cx, cy, rx, ry, oceanRx, atmoRx, state) {
      const labelX = Math.max(18, cx - atmoRx - 98);
      if (cx - labelX < rx + 26) return;
      const items = [
        {
          label: "Atmosphere",
          tx: cx - atmoRx * 0.62,
          ty: cy - ry * 0.72,
          ly: cy - ry * 0.96,
          color: state.metrics.stripFactor > 0.35 ? "#ff7c94" : "#7ae8ff"
        },
        {
          label: state.metrics.omega >= 1.5 ? "Ocean Bulge" : "Ocean Layer",
          tx: cx - oceanRx * 0.9,
          ty: cy - ry * 0.38,
          ly: cy - ry * 0.62,
          color: "#38d8ff"
        },
        {
          label: "Crust",
          tx: cx - rx * 0.96,
          ty: cy - ry * 0.14,
          ly: cy - ry * 0.3,
          color: "#9db4cc"
        },
        {
          label: "Mantle",
          tx: cx - rx * 0.72,
          ty: cy + ry * 0.02,
          ly: cy + ry * 0.02,
          color: "#ff8a5b"
        },
        {
          label: "Outer Core",
          tx: cx - rx * 0.38,
          ty: cy + ry * 0.2,
          ly: cy + ry * 0.36,
          color: "#ffb84d"
        },
        {
          label: "Inner Core",
          tx: cx - rx * 0.12,
          ty: cy + ry * 0.08,
          ly: cy + ry * 0.7,
          color: "#fff2b0"
        }
      ];
      ctx.save();
      ctx.font = '600 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const textAnchorX = Math.max(88, labelX + 74);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        ctx.strokeStyle = "rgba(180, 224, 255, 0.38)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(textAnchorX + 6, it.ly);
        ctx.lineTo(it.tx - 10, it.ly);
        ctx.lineTo(it.tx, it.ty);
        ctx.stroke();
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.arc(it.tx, it.ty, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(4, 10, 24, 0.85)";
        ctx.fillText(it.label, textAnchorX + 1, it.ly + 1);
        ctx.fillStyle = it.color;
        ctx.fillText(it.label, textAnchorX, it.ly);
      }
      ctx.restore();
    }
    drawGeostationarySatellite(ctx, cx, cy, orbitR, rx, state, showLabel) {
      const satAngle = -0.45 + state.spinAngle;
      const sx = cx + Math.cos(satAngle) * orbitR;
      const sy = cy + Math.sin(satAngle) * orbitR;
      const ex = cx + Math.cos(satAngle) * rx;
      const ey = cy + Math.sin(satAngle) * rx * 0.88;
      ctx.save();
      const beamGrad = ctx.createLinearGradient(sx, sy, ex, ey);
      beamGrad.addColorStop(0, "rgba(56, 232, 255, 0.65)");
      beamGrad.addColorStop(1, "rgba(56, 232, 255, 0.04)");
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(satAngle + Math.PI / 2);
      ctx.fillStyle = "#1b6be6";
      ctx.strokeStyle = "#74e0ff";
      ctx.lineWidth = 1;
      ctx.fillRect(-20, -3.5, 13, 7);
      ctx.strokeRect(-20, -3.5, 13, 7);
      ctx.fillRect(7, -3.5, 13, 7);
      ctx.strokeRect(7, -3.5, 13, 7);
      ctx.fillStyle = "#e5f2ff";
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeStyle = "#38e8ff";
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 8, 4.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      const blink = 0.55 + 0.45 * Math.sin(state.elapsedTime * 6);
      ctx.fillStyle = `rgba(56, 232, 255, ${blink.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, -8, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (showLabel) {
        const altStr = `GEO ${Math.round(state.metrics.geoAltitudeKm).toLocaleString("en-US")} km`;
        ctx.font = '700 10px "Space Mono", monospace';
        const tw = ctx.measureText(altStr).width + 12;
        const th = 18;
        let bx = sx + Math.cos(satAngle) * 28;
        let by = sy + Math.sin(satAngle) * 22;
        bx = Math.max(tw * 0.5 + 10, Math.min(this.width - 210 - tw * 0.5, bx));
        by = Math.max(66, Math.min(this.height - 108, by));
        ctx.fillStyle = "rgba(7, 16, 34, 0.84)";
        ctx.strokeStyle = "rgba(56, 232, 255, 0.52)";
        ctx.lineWidth = 1;
        this.roundRect(ctx, bx - tw * 0.5, by - th * 0.5, tw, th, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#9ef4ff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(altStr, bx, by + 0.5);
      }
      ctx.restore();
    }
    drawGaleVignette(ctx, intensity, elapsed) {
      const pulse = 0.72 + 0.28 * Math.sin(elapsed * 9);
      const alpha = Math.min(0.42, intensity * 0.4 * pulse);
      ctx.save();
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        Math.min(this.width, this.height) * 0.34,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.68
      );
      grad.addColorStop(0, "rgba(255, 59, 92, 0)");
      grad.addColorStop(1, `rgba(255, 48, 86, ${alpha.toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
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
  var VIEW_CYCLE = ["cutaway", "globe", "interior"];
  var CoriolisEarthApp = class {
    state;
    renderer;
    hud;
    audio;
    rafId = 0;
    lastTimestamp = 0;
    dragActive = false;
    dragStartX = 0;
    dragStartOmega = DEFAULT_OMEGA;
    constructor() {
      const canvas = document.getElementById("sandbox-canvas");
      if (!canvas) {
        throw new Error("Missing #sandbox-canvas element");
      }
      this.state = createInitialSimState();
      this.renderer = new PlanetaryRenderer(canvas);
      this.audio = new SandboxAudio();
      this.hud = new SandboxHud({
        onStart: () => this.startSandbox(),
        onRotationInput: (omega) => {
          this.setRotation(omega);
          this.audio.playSliderTick(omega);
        },
        onPresetClick: (omega) => {
          this.setRotation(omega);
          this.audio.playPresetChime(omega);
        },
        onTogglePause: () => {
          this.audio.ensureUnlocked();
          this.state.paused = !this.state.paused;
          this.audio.playSliderTick(this.state.omega);
          this.syncAll();
        },
        onReset: () => {
          this.resetSandbox();
        },
        onCycleView: () => {
          this.audio.ensureUnlocked();
          const idx = VIEW_CYCLE.indexOf(this.state.viewMode);
          this.state.viewMode = VIEW_CYCLE[(idx + 1) % VIEW_CYCLE.length];
          this.audio.playSliderTick(this.state.omega);
          this.syncAll();
        },
        onToggleMute: () => {
          this.audio.toggleMute();
          this.syncAll();
        }
      });
      this.bindInputs(canvas);
      this.handleResize();
      window.addEventListener("resize", this.handleResize);
      this.registerGameHandle();
      this.syncAll();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.frame);
      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(() => {
          this.renderer.render(this.state);
        });
      }
    }
    bindInputs(canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        this.audio.ensureUnlocked();
        if (this.state.screen === "title") {
          this.startSandbox();
          return;
        }
        this.dragActive = true;
        this.dragStartX = e.clientX;
        this.dragStartOmega = this.state.targetOmega;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!this.dragActive || this.state.screen !== "playing") return;
        const dx = e.clientX - this.dragStartX;
        const next = clampOmega(this.dragStartOmega + dx * 8e-3);
        if (Math.abs(next - this.state.targetOmega) > 0.01) {
          this.state.targetOmega = next;
          this.audio.playSliderTick(next);
        }
      });
      const endDrag = () => {
        this.dragActive = false;
      };
      canvas.addEventListener("pointerup", endDrag);
      canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (this.state.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startSandbox();
          }
          return;
        }
        if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.setRotation(this.state.targetOmega + 0.1);
          this.audio.playSliderTick(this.state.targetOmega);
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.setRotation(this.state.targetOmega - 0.1);
          this.audio.playSliderTick(this.state.targetOmega);
        } else if (e.code === "Space") {
          const tag = document.activeElement?.tagName;
          if (tag !== "BUTTON" && tag !== "INPUT") {
            e.preventDefault();
            this.state.paused = !this.state.paused;
            this.syncAll();
          }
        } else if (e.code === "KeyR") {
          this.resetSandbox();
        } else if (e.code === "Digit1") {
          this.setRotation(0.5);
          this.audio.playPresetChime(0.5);
        } else if (e.code === "Digit2") {
          this.setRotation(1);
          this.audio.playPresetChime(1);
        } else if (e.code === "Digit3") {
          this.setRotation(2);
          this.audio.playPresetChime(2);
        } else if (e.code === "Digit4") {
          this.setRotation(4);
          this.audio.playPresetChime(4);
        }
      });
    }
    handleResize = () => {
      this.renderer.resize(window.innerWidth, window.innerHeight);
      this.renderer.render(this.state);
    };
    startSandbox() {
      this.audio.ensureUnlocked();
      if (this.state.screen !== "playing") {
        this.state.screen = "playing";
        this.audio.playPresetChime(this.state.omega);
        this.syncAll();
      }
    }
    setRotation(omega) {
      this.state.targetOmega = clampOmega(omega);
      this.syncAll();
    }
    resetSandbox() {
      this.audio.ensureUnlocked();
      this.state.targetOmega = DEFAULT_OMEGA;
      this.state.paused = false;
      this.state.viewMode = "cutaway";
      this.audio.playPresetChime(DEFAULT_OMEGA);
      this.syncAll();
    }
    frame = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1e3;
      this.lastTimestamp = timestamp;
      const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 1 / 60;
      stepSimulation(this.state, dt);
      this.audio.updateContinuous(
        this.state.omega,
        this.state.metrics.stripFactor,
        this.state.screen === "playing" && !this.state.paused
      );
      this.syncAll();
      this.renderer.render(this.state);
      this.rafId = requestAnimationFrame(this.frame);
    };
    syncAll() {
      this.hud.sync(this.state, this.audio.isMuted());
      if (window.game) {
        window.game.state.screen = this.state.screen;
        window.game.state.score = Math.round(this.state.metrics.stormWindKmh);
        window.game.state.omega = this.state.omega;
        window.game.state.targetOmega = this.state.targetOmega;
        window.game.state.paused = this.state.paused;
        window.game.state.viewMode = this.state.viewMode;
        window.game.state.metrics = this.state.metrics;
        window.game.state.player = {
          omega: this.state.omega,
          viewMode: this.state.viewMode,
          paused: this.state.paused
        };
      }
    }
    registerGameHandle() {
      const handle = {
        state: {
          screen: this.state.screen,
          score: Math.round(this.state.metrics.stormWindKmh),
          lives: 1,
          player: {
            omega: this.state.omega,
            viewMode: this.state.viewMode,
            paused: this.state.paused
          },
          omega: this.state.omega,
          targetOmega: this.state.targetOmega,
          paused: this.state.paused,
          viewMode: this.state.viewMode,
          metrics: this.state.metrics
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(Math.max(0, seconds) * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            stepSimulation(this.state, stepDt);
          }
          this.syncAll();
          this.renderer.render(this.state);
        },
        pause: () => {
          this.state.paused = true;
          this.syncAll();
        },
        resume: () => {
          this.state.paused = false;
          this.syncAll();
        },
        setRotation: (omega) => {
          this.setRotation(omega);
          this.state.omega = this.state.targetOmega;
          stepSimulation(this.state, 1 / 60);
          this.syncAll();
          this.renderer.render(this.state);
        },
        setViewMode: (mode) => {
          this.state.viewMode = mode;
          this.syncAll();
          this.renderer.render(this.state);
        },
        start: () => {
          this.startSandbox();
        },
        reset: () => {
          this.resetSandbox();
        }
      };
      window.game = handle;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.handleResize);
      this.audio.dispose();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new CoriolisEarthApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU2FuZGJveEF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGluaXRpYWxpemVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2luZE5vZGVTdGFydGVkID0gZmFsc2U7XG5cbiAgLy8gUHJvY2VkdXJhbCBjb250aW51b3VzIHNvdW5kIGdyYXBoIG5vZGVzXG4gIHByaXZhdGUgd2luZEZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbmRHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJ1bWJsZU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBydW1ibGVHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGFzdFNsaWRlclRpY2tNcyA9IDA7XG4gIHByaXZhdGUgbGFzdFdhcm5pbmdNcyA9IDA7XG4gIHByaXZhdGUgd2FzSW5FeHRyZW1lID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY29yaW9saXMtZWFydGgtbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5lbnN1cmVVbmxvY2tlZCgpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdzcGFjZScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGVuc3VyZVVubG9ja2VkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmluaXRpYWxpemVkKSB7XG4gICAgICB0aGlzLmluaXRpYWxpemVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgdGhpcy5sb2FkQmdtKCk7XG4gICAgfVxuICAgIGlmICghdGhpcy53aW5kTm9kZVN0YXJ0ZWQgJiYgdGhpcy5hdWRpby5jb250ZXh0ICYmIHRoaXMuYXVkaW8uc2Z4R2Fpbikge1xuICAgICAgdGhpcy5zZXR1cFByb2NlZHVyYWxXaW5kKHRoaXMuYXVkaW8uY29udGV4dCwgdGhpcy5hdWRpby5zZnhHYWluKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIHNwYWNlOiAnYXNzZXRzL2F1ZGlvL2JnbV9zcGFjZS5tcDMnLFxuICAgICAgfSk7XG4gICAgICBpZiAocmVzLmxvYWRlZC5pbmNsdWRlcygnc3BhY2UnKSkge1xuICAgICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICAgIGlmICghdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ3NwYWNlJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYnJvd3NlciBibG9ja3MgYXVkaW8gaW4gaGVhZGxlc3MgbW9kZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBQcm9jZWR1cmFsV2luZChjdHg6IEF1ZGlvQ29udGV4dCwgc2Z4R2FpbjogR2Fpbk5vZGUpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgLy8gQ3JlYXRlIDItc2Vjb25kIGxvb3BpbmcgcGluay1pc2ggbm9pc2UgYnVmZmVyIGZvciBnYWxlIHdpbmRcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBjdHguc2FtcGxlUmF0ZSAqIDI7XG4gICAgICBjb25zdCBub2lzZUJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3Qgb3V0cHV0ID0gbm9pc2VCdWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBsZXQgYjAgPSAwO1xuICAgICAgbGV0IGIxID0gMDtcbiAgICAgIGxldCBiMiA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBjb25zdCB3aGl0ZSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICAgICAgYjAgPSAwLjk5NyAqIGIwICsgd2hpdGUgKiAwLjAyOTtcbiAgICAgICAgYjEgPSAwLjk4NSAqIGIxICsgd2hpdGUgKiAwLjAzMjtcbiAgICAgICAgYjIgPSAwLjk1ICogYjIgKyB3aGl0ZSAqIDAuMDQ4O1xuICAgICAgICBvdXRwdXRbaV0gPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgKGIwICsgYjEgKyBiMiArIHdoaXRlICogMC4wOCkgKiAxLjgpKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgbm9pc2VTb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBub2lzZVNvdXJjZS5idWZmZXIgPSBub2lzZUJ1ZmZlcjtcbiAgICAgIG5vaXNlU291cmNlLmxvb3AgPSB0cnVlO1xuXG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMjYwO1xuICAgICAgZmlsdGVyLlEudmFsdWUgPSAxLjY7XG5cbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gMC4wO1xuXG4gICAgICBub2lzZVNvdXJjZS5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIG5vaXNlU291cmNlLnN0YXJ0KCk7XG5cbiAgICAgIC8vIExvdyBzdWItcnVtYmxlIGZvciBleHRyZW1lIDR4IGF0bW9zcGhlcmljIHN0cmlwXG4gICAgICBjb25zdCBydW1ibGUgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgcnVtYmxlLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgcnVtYmxlLmZyZXF1ZW5jeS52YWx1ZSA9IDQ2O1xuXG4gICAgICBjb25zdCBydW1ibGVGaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBydW1ibGVGaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIHJ1bWJsZUZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA5NTtcblxuICAgICAgY29uc3QgcnVtYmxlR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBydW1ibGVHYWluLmdhaW4udmFsdWUgPSAwLjA7XG5cbiAgICAgIHJ1bWJsZS5jb25uZWN0KHJ1bWJsZUZpbHRlcik7XG4gICAgICBydW1ibGVGaWx0ZXIuY29ubmVjdChydW1ibGVHYWluKTtcbiAgICAgIHJ1bWJsZUdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgIHJ1bWJsZS5zdGFydCgpO1xuXG4gICAgICB0aGlzLndpbmRGaWx0ZXIgPSBmaWx0ZXI7XG4gICAgICB0aGlzLndpbmRHYWluID0gZ2FpbjtcbiAgICAgIHRoaXMucnVtYmxlT3NjID0gcnVtYmxlO1xuICAgICAgdGhpcy5ydW1ibGVHYWluID0gcnVtYmxlR2FpbjtcbiAgICAgIHRoaXMud2luZE5vZGVTdGFydGVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBBdWRpb0NvbnRleHQgY2Fubm90IHN0YXJ0IHlldFxuICAgIH1cbiAgfVxuXG4gIC8qKiBVcGRhdGVzIGNvbnRpbnVvdXMgd2luZCB3aG9vc2ggYW5kIGV4dHJlbWUtc3RyaXAgcnVtYmxlIHRvIG1hdGNoIGxpdmUgb21lZ2EuICovXG4gIHB1YmxpYyB1cGRhdGVDb250aW51b3VzKG9tZWdhOiBudW1iZXIsIHN0cmlwRmFjdG9yOiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBpZiAoIWN0eCB8fCAhdGhpcy53aW5kR2FpbiB8fCAhdGhpcy53aW5kRmlsdGVyIHx8ICF0aGlzLnJ1bWJsZUdhaW4gfHwgIXRoaXMucnVtYmxlT3NjKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmICghYWN0aXZlIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgICB0aGlzLndpbmRHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4xMik7XG4gICAgICB0aGlzLnJ1bWJsZUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjEyKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBXaW5kIHZvbHVtZSAmIHBpdGNoIHJpc2Ugc21vb3RobHkgZnJvbSAwLjV4IHRvIDQuMHhcbiAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKG9tZWdhIC0gMC41KSAvIDMuNSkpO1xuICAgIGNvbnN0IHRhcmdldFdpbmRHYWluID0gMC4wMTUgKyBNYXRoLnBvdyhub3JtLCAxLjc1KSAqIDAuMjY7XG4gICAgY29uc3QgdGFyZ2V0V2luZEZyZXEgPSAxOTAgKyBub3JtICogNzIwICsgTWF0aC5zaW4obm93ICogKDIuMiArIG5vcm0gKiA1KSkgKiAoMzUgKyBub3JtICogOTUpO1xuICAgIGNvbnN0IHRhcmdldFEgPSAxLjIgKyBub3JtICogMi40O1xuXG4gICAgdGhpcy53aW5kR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRXaW5kR2Fpbiwgbm93LCAwLjA5KTtcbiAgICB0aGlzLndpbmRGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRXaW5kRnJlcSwgbm93LCAwLjA5KTtcbiAgICB0aGlzLndpbmRGaWx0ZXIuUS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0USwgbm93LCAwLjEpO1xuXG4gICAgLy8gRXh0cmVtZSA0eCBydW1ibGVcbiAgICBjb25zdCB0YXJnZXRSdW1ibGVHYWluID0gc3RyaXBGYWN0b3IgPiAwLjE1ID8gKHN0cmlwRmFjdG9yIC0gMC4xNSkgKiAwLjI0IDogMDtcbiAgICB0aGlzLnJ1bWJsZUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0UnVtYmxlR2Fpbiwgbm93LCAwLjEyKTtcbiAgICB0aGlzLnJ1bWJsZU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKDQyICsgc3RyaXBGYWN0b3IgKiAxNiwgbm93LCAwLjEyKTtcblxuICAgIC8vIFdhcm5pbmcgY2hpbWUgd2hlbiBlbnRlcmluZyBleHRyZW1lIHN0cmlwIHRocmVzaG9sZFxuICAgIGNvbnN0IGluRXh0cmVtZSA9IG9tZWdhID49IDMuNTU7XG4gICAgaWYgKGluRXh0cmVtZSAmJiAhdGhpcy53YXNJbkV4dHJlbWUpIHtcbiAgICAgIHRoaXMucGxheUV4dHJlbWVXYXJuaW5nKCk7XG4gICAgfVxuICAgIHRoaXMud2FzSW5FeHRyZW1lID0gaW5FeHRyZW1lO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZXJUaWNrKG9tZWdhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVuc3VyZVVubG9ja2VkKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4gfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0U2xpZGVyVGlja01zIDwgNDgpIHJldHVybjtcbiAgICB0aGlzLmxhc3RTbGlkZXJUaWNrTXMgPSBub3dNcztcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgY29uc3QgcGl0Y2ggPSAyNDAgKyAoKG9tZWdhIC0gMC41KSAvIDMuNSkgKiA0NDA7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShwaXRjaCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUocGl0Y2ggKiAxLjEyLCBub3cgKyAwLjAzNSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMDQ1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UHJlc2V0Q2hpbWUob21lZ2E6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZW5zdXJlVW5sb2NrZWQoKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4R2FpbiA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4R2FpbiB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gb21lZ2EgPD0gMC42ID8gMjIwIDogb21lZ2EgPD0gMS4xID8gMzMwIDogb21lZ2EgPD0gMi4yID8gNDQwIDogNTg3LjMzO1xuXG4gICAgWzEsIDEuNV0uZm9yRWFjaCgobXVsdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxICogbXVsdCwgbm93ICsgaWR4ICogMC4wNDUpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGlkeCAqIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExIC8gKGlkeCArIDEpLCBub3cgKyBpZHggKiAwLjA0NSArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgaWR4ICogMC4wNDUgKyAwLjIyKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaWR4ICogMC4wNDUpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgaWR4ICogMC4wNDUgKyAwLjI0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RXh0cmVtZVdhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeEdhaW4gPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeEdhaW4gfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0V2FybmluZ01zIDwgMjQwMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFdhcm5pbmdNcyA9IG5vd01zO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIFR3by1wdWxzZSBzY2ktZmkgYXRtb3NwaGVyaWMgc3RyaXAgYWxlcnQgY2hpbWVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjE2O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3NDAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQyMCwgdCArIDAuMTIpO1xuXG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxNDAwO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTIsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTQpO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNpbVN0YXRlLCBWaWV3TW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUm90YXRpb25JbnB1dDogKG9tZWdhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUHJlc2V0Q2xpY2s6IChvbWVnYTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZVBhdXNlOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvbkN5Y2xlVmlldzogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBWSUVXX0xBQkVMUzogUmVjb3JkPFZpZXdNb2RlLCBzdHJpbmc+ID0ge1xuICBjdXRhd2F5OiAnQ3V0YXdheScsXG4gIGdsb2JlOiAnR2xvYmUnLFxuICBpbnRlcmlvcjogJ0ludGVyaW9yJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTYW5kYm94SHVkIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWdpbWVQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWdpbWVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVnaW1lU3ViOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHZhbERheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3ViVGVtcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU2VhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJTZWE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFdlaWdodDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3ViR3Jhdml0eTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyV2VpZ2h0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxHZW86IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbFdpbmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1YkF0bW86IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhcldpbmQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByZXNldEJ0bnM6IEhUTUxCdXR0b25FbGVtZW50W107XG4gIHByaXZhdGUgYnRuUGF1c2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZpZXc6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbGFzdFNjcmVlbiA9ICcnO1xuICBwcml2YXRlIGxhc3RTbGlkZXJTeW5jID0gLTE7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucmVxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMucmVxKCdodWQtbGF5ZXInKTtcbiAgICB0aGlzLnJlZ2ltZVBpbGwgPSB0aGlzLnJlcSgncmVnaW1lLXBpbGwnKTtcbiAgICB0aGlzLnJlZ2ltZVRpdGxlID0gdGhpcy5yZXEoJ3JlZ2ltZS10aXRsZScpO1xuICAgIHRoaXMucmVnaW1lU3ViID0gdGhpcy5yZXEoJ3JlZ2ltZS1zdWInKTtcblxuICAgIHRoaXMudmFsRGF5ID0gdGhpcy5yZXEoJ3ZhbC1kYXknKTtcbiAgICB0aGlzLnN1YlRlbXAgPSB0aGlzLnJlcSgnc3ViLXRlbXAnKTtcbiAgICB0aGlzLnZhbFNlYSA9IHRoaXMucmVxKCd2YWwtc2VhJyk7XG4gICAgdGhpcy5iYXJTZWEgPSB0aGlzLnJlcSgnYmFyLXNlYScpO1xuICAgIHRoaXMudmFsV2VpZ2h0ID0gdGhpcy5yZXEoJ3ZhbC13ZWlnaHQnKTtcbiAgICB0aGlzLnN1YkdyYXZpdHkgPSB0aGlzLnJlcSgnc3ViLWdyYXZpdHknKTtcbiAgICB0aGlzLmJhcldlaWdodCA9IHRoaXMucmVxKCdiYXItd2VpZ2h0Jyk7XG4gICAgdGhpcy52YWxHZW8gPSB0aGlzLnJlcSgndmFsLWdlbycpO1xuICAgIHRoaXMudmFsV2luZCA9IHRoaXMucmVxKCd2YWwtd2luZCcpO1xuICAgIHRoaXMuc3ViQXRtbyA9IHRoaXMucmVxKCdzdWItYXRtbycpO1xuICAgIHRoaXMuYmFyV2luZCA9IHRoaXMucmVxKCdiYXItd2luZCcpO1xuXG4gICAgdGhpcy5zbGlkZXIgPSB0aGlzLnJlcSgnb21lZ2Etc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnNsaWRlclJlYWRvdXQgPSB0aGlzLnJlcSgnb21lZ2EtcmVhZG91dCcpO1xuICAgIHRoaXMuYnRuUGF1c2UgPSB0aGlzLnJlcSgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5WaWV3ID0gdGhpcy5yZXEoJ2J0bi12aWV3JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5NdXRlID0gdGhpcy5yZXEoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29uc3QgYnRuUmVzZXQgPSB0aGlzLnJlcSgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29uc3QgYnRuU3RhcnQgPSB0aGlzLnJlcSgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnByZXNldEJ0bnMgPSBBcnJheS5mcm9tKFxuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXByZXNldF0nKVxuICAgICk7XG5cbiAgICAvLyBCaW5kIFN0YXJ0IENUQSAoYWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGNhcmQgYnV0dG9uKVxuICAgIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUm90YXRpb24gc3BlZWQgc2xpZGVyXG4gICAgdGhpcy5zbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyLnZhbHVlKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodmFsKSkge1xuICAgICAgICB0aGlzLmxhc3RTbGlkZXJTeW5jID0gdmFsO1xuICAgICAgICBjYWxsYmFja3Mub25Sb3RhdGlvbklucHV0KHZhbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBRdWljayBwcmVzZXQgYnV0dG9ucyAoMC41eCwgMS4weCwgMi4weCwgNC4weClcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnByZXNldEJ0bnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdChidG4uZGF0YXNldC5wcmVzZXQgfHwgJzEnKTtcbiAgICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZSh2YWwpKSB7XG4gICAgICAgICAgY2FsbGJhY2tzLm9uUHJlc2V0Q2xpY2sodmFsKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vblRvZ2dsZVBhdXNlKCkpO1xuICAgIGJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uUmVzZXQoKSk7XG4gICAgdGhpcy5idG5WaWV3LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uQ3ljbGVWaWV3KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKSk7XG4gIH1cblxuICBwcml2YXRlIHJlcShpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBIVUQgZWxlbWVudDogIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHVibGljIHN5bmMoc3RhdGU6IFNpbVN0YXRlLCBpc011dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgLy8gVG9nZ2xlIFRpdGxlIHZzIFBsYXlpbmcgSFVEXG4gICAgaWYgKHRoaXMubGFzdFNjcmVlbiAhPT0gc3RhdGUuc2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG4gICAgICBjb25zdCBvblRpdGxlID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW9uVGl0bGUpO1xuICAgICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBtID0gc3RhdGUubWV0cmljcztcblxuICAgIC8vIFJlZ2ltZSBoZWFkZXIgcGlsbFxuICAgIHRoaXMucmVnaW1lUGlsbC5kYXRhc2V0LnNldmVyaXR5ID0gbS5zZXZlcml0eTtcbiAgICB0aGlzLnJlZ2ltZVRpdGxlLnRleHRDb250ZW50ID0gbS5yZWdpbWVMYWJlbDtcbiAgICB0aGlzLnJlZ2ltZVN1Yi50ZXh0Q29udGVudCA9IG0ucmVnaW1lTm90ZTtcblxuICAgIC8vIDEuIERheSBMZW5ndGggJiBEaXVybmFsIFRoZXJtYWwgU3dpbmdcbiAgICB0aGlzLnZhbERheS50ZXh0Q29udGVudCA9IGAke20uZGF5TGVuZ3RoSG91cnMudG9GaXhlZCgxKX0gaGA7XG4gICAgdGhpcy5zdWJUZW1wLnRleHRDb250ZW50ID0gYFRoZXJtYWwgU3dpbmcgXHUwMEIxJHttLnRlbXBTd2luZ0MudG9GaXhlZCgwKX1cdTAwQjBDYDtcblxuICAgIC8vIDIuIEVxdWF0b3JpYWwgU2VhLUxldmVsIFJpc2UgLyBCdWxnZVxuICAgIGNvbnN0IHJpc2UgPSBNYXRoLnJvdW5kKG0uZXF1YXRvcmlhbFNlYUxldmVsUmlzZU0pO1xuICAgIGNvbnN0IHNpZ24gPSByaXNlID4gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudmFsU2VhLnRleHRDb250ZW50ID1cbiAgICAgIE1hdGguYWJzKHJpc2UpID49IDEwMDBcbiAgICAgICAgPyBgJHtzaWdufSR7KHJpc2UgLyAxMDAwKS50b0ZpeGVkKDIpfSBrbWBcbiAgICAgICAgOiBgJHtzaWdufSR7cmlzZX0gbWA7XG4gICAgY29uc3Qgc2VhUGN0ID0gTWF0aC5tYXgoNCwgTWF0aC5taW4oMTAwLCAoKHJpc2UgKyAzMCkgLyA1MzApICogMTAwKSk7XG4gICAgdGhpcy5iYXJTZWEuc3R5bGUud2lkdGggPSBgJHtzZWFQY3QudG9GaXhlZCgxKX0lYDtcblxuICAgIC8vIDMuIEVmZmVjdGl2ZSBFcXVhdG9yaWFsIEdyYXZpdHkgLyBBcHBhcmVudCBXZWlnaHRcbiAgICB0aGlzLnZhbFdlaWdodC50ZXh0Q29udGVudCA9IGAke20uYXBwYXJlbnRXZWlnaHRQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLnN1YkdyYXZpdHkudGV4dENvbnRlbnQgPSBgJHttLmVmZmVjdGl2ZUdyYXZpdHlHLnRvRml4ZWQoMyl9IGdgO1xuICAgIC8vIFNjYWxlIGJhciBmcm9tIDkzJS4uMTAxJSBzbyB3ZWlnaHQgZHJvcCBpcyBjbGVhcmx5IHZpc2libGVcbiAgICBjb25zdCB3UGN0ID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTAwLCAoKG0uYXBwYXJlbnRXZWlnaHRQY3QgLSA5MykgLyA4KSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyV2VpZ2h0LnN0eWxlLndpZHRoID0gYCR7d1BjdC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgLy8gNC4gR2Vvc3RhdGlvbmFyeSBPcmJpdCBBbHRpdHVkZVxuICAgIHRoaXMudmFsR2VvLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChtLmdlb0FsdGl0dWRlS20pLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpfSBrbWA7XG5cbiAgICAvLyA1LiBDb3Jpb2xpcyBTdG9ybSBXaW5kIFNwZWVkICYgUG9sYXIgQXRtb3NwaGVyZSBSZXRlbnRpb25cbiAgICB0aGlzLnZhbFdpbmQudGV4dENvbnRlbnQgPSBgJHttLnN0b3JtV2luZEttaH0ga20vaGA7XG4gICAgdGhpcy5zdWJBdG1vLnRleHRDb250ZW50ID1cbiAgICAgIG0ucG9sYXJBdG1vUGN0IDwgODhcbiAgICAgICAgPyBgUG9sYXIgQWlyICR7bS5wb2xhckF0bW9QY3R9JSAoU1RSSVApYFxuICAgICAgICA6IGBDb3Jpb2xpcyAke20uY29yaW9saXNJbnRlbnNpdHkudG9GaXhlZCgyKX1cdTAwRDdgO1xuICAgIHRoaXMuc3ViQXRtby5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydC10ZXh0JywgbS5wb2xhckF0bW9QY3QgPCA4MCk7XG4gICAgY29uc3Qgd2luZFBjdCA9IE1hdGgubWF4KDgsIE1hdGgubWluKDEwMCwgKG0uc3Rvcm1XaW5kS21oIC8gNjYwKSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyV2luZC5zdHlsZS53aWR0aCA9IGAke3dpbmRQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmJhcldpbmQuY2xhc3NMaXN0LnRvZ2dsZSgnYmFyLWRhbmdlcicsIG0uc2V2ZXJpdHkgPT09ICdleHRyZW1lJyk7XG5cbiAgICAvLyBCb3R0b20gcm90YXRpb24gc2xpZGVyICYgcmVhZG91dFxuICAgIHRoaXMuc2xpZGVyUmVhZG91dC50ZXh0Q29udGVudCA9IGAke20ub21lZ2EudG9GaXhlZCgyKX1cdTAwRDdgO1xuICAgIHRoaXMuc2xpZGVyUmVhZG91dC5kYXRhc2V0LnNldmVyaXR5ID0gbS5zZXZlcml0eTtcblxuICAgIGlmIChNYXRoLmFicyh0aGlzLmxhc3RTbGlkZXJTeW5jIC0gc3RhdGUudGFyZ2V0T21lZ2EpID4gMC4wMDUpIHtcbiAgICAgIHRoaXMubGFzdFNsaWRlclN5bmMgPSBzdGF0ZS50YXJnZXRPbWVnYTtcbiAgICAgIHRoaXMuc2xpZGVyLnZhbHVlID0gc3RhdGUudGFyZ2V0T21lZ2EudG9GaXhlZCgyKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgY2xvc2VzdCBhY3RpdmUgcHJlc2V0IGJ1dHRvblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMucHJlc2V0QnRucykge1xuICAgICAgY29uc3QgcHYgPSBwYXJzZUZsb2F0KGJ0bi5kYXRhc2V0LnByZXNldCB8fCAnMScpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIE1hdGguYWJzKHN0YXRlLnRhcmdldE9tZWdhIC0gcHYpIDwgMC4wOCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aW9uIGJ1dHRvbnNcbiAgICB0aGlzLmJ0blBhdXNlLnRleHRDb250ZW50ID0gc3RhdGUucGF1c2VkID8gJ1BsYXknIDogJ1BhdXNlJztcbiAgICB0aGlzLmJ0blBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBzdGF0ZS5wYXVzZWQpO1xuICAgIHRoaXMuYnRuVmlldy50ZXh0Q29udGVudCA9IFZJRVdfTEFCRUxTW3N0YXRlLnZpZXdNb2RlXTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBpc011dGVkID8gJ011dGVkJyA6ICdTb3VuZCc7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hY3RpdmUnLCBpc011dGVkKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgRXNjYXBlUGFydGljbGUsXG4gIEdlb3BoeXNpY3NNZXRyaWNzLFxuICBSZWdpbWVTZXZlcml0eSxcbiAgU2ltU3RhdGUsXG4gIFN0b3JtQ2VsbCxcbiAgV2luZFN0cmVhayxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSU5fT01FR0EgPSAwLjU7XG5leHBvcnQgY29uc3QgTUFYX09NRUdBID0gNC4wO1xuZXhwb3J0IGNvbnN0IERFRkFVTFRfT01FR0EgPSAxLjA7XG5cbmNvbnN0IEVBUlRIX1JBRElVU19LTSA9IDYzNzE7XG5jb25zdCBHRU9fT1JCSVRfUkFESVVTXzFYX0tNID0gNDIxNjQ7IC8vIFJfZWFydGggKyAzNSw3OTMga21cbmNvbnN0IEJBU0VfR1JBVklUWV9NUzIgPSA5LjgxNDsgLy8gbm9uLXJvdGF0aW5nIGVxdWF0b3JpYWwgc3VyZmFjZSBncmF2aXR5XG5jb25zdCBCQVNFX0NFTlRSSUZVR0FMXzFYX01TMiA9IDAuMDMzOTsgLy8gb21lZ2FfMF4yICogUl9lcVxuY29uc3QgU1RBTkRBUkRfRyA9IDkuODA2NjU7XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFtcE9tZWdhKHZhbHVlOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZSh2YWx1ZSkpIHJldHVybiBERUZBVUxUX09NRUdBO1xuICByZXR1cm4gTWF0aC5tYXgoTUlOX09NRUdBLCBNYXRoLm1pbihNQVhfT01FR0EsIHZhbHVlKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlR2VvcGh5c2ljcyhyYXdPbWVnYTogbnVtYmVyKTogR2VvcGh5c2ljc01ldHJpY3Mge1xuICBjb25zdCBvbWVnYSA9IGNsYW1wT21lZ2EocmF3T21lZ2EpO1xuXG4gIC8vIERheSBsZW5ndGg6IDI0aCAvIG9tZWdhICg0OGggYXQgMC41eCwgMjRoIGF0IDF4LCAxMmggYXQgMngsIDZoIGF0IDR4KVxuICBjb25zdCBkYXlMZW5ndGhIb3VycyA9IDI0IC8gb21lZ2E7XG5cbiAgLy8gRXF1YXRvcmlhbCBzZWEtbGV2ZWwgcmVkaXN0cmlidXRpb24gcmVsYXRpdmUgdG8gMS4weCBiYXNlbGluZTpcbiAgLy8gU2NhbGVzIHdpdGggKG9tZWdhXjIgLSAxKTogLTI1bSBhdCAwLjV4LCAwbSBhdCAxeCwgKzEwMG0gYXQgMngsICs1MDBtIGF0IDR4LlxuICBjb25zdCBlcXVhdG9yaWFsU2VhTGV2ZWxSaXNlTSA9ICgxMDAgKiAob21lZ2EgKiBvbWVnYSAtIDEpKSAvIDM7XG5cbiAgLy8gVmlzdWFsIGVxdWF0b3JpYWwgYnVsZ2UgZmFjdG9yIChzbW9vdGhseSBleGFnZ2VyYXRlcyBvYmxhdGVuZXNzIGZvciBjbGFyaXR5KVxuICAvLyAwLjAgYXQgMC41eCwgfjAuMDYgYXQgMS4weCwgfjAuMzQgYXQgMi4weCwgMS4wIGF0IDQuMHhcbiAgY29uc3QgdmlzdWFsQnVsZ2VGYWN0b3IgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAob21lZ2EgKiBvbWVnYSAtIDAuMjUpIC8gMTUuNzUpKTtcblxuICAvLyBFZmZlY3RpdmUgZXF1YXRvcmlhbCBncmF2aXR5OiBnX2VmZiA9IGdfMCAtIG9tZWdhXjIgKiBhX2MxXG4gIGNvbnN0IGcxeCA9IEJBU0VfR1JBVklUWV9NUzIgLSBCQVNFX0NFTlRSSUZVR0FMXzFYX01TMjtcbiAgY29uc3QgZ0VmZiA9IEJBU0VfR1JBVklUWV9NUzIgLSBvbWVnYSAqIG9tZWdhICogQkFTRV9DRU5UUklGVUdBTF8xWF9NUzI7XG4gIGNvbnN0IGVmZmVjdGl2ZUdyYXZpdHlHID0gZ0VmZiAvIFNUQU5EQVJEX0c7XG4gIGNvbnN0IGFwcGFyZW50V2VpZ2h0UGN0ID0gKGdFZmYgLyBnMXgpICogMTAwO1xuXG4gIC8vIEdlb3N0YXRpb25hcnkgb3JiaXQgYWx0aXR1ZGUgdmlhIEtlcGxlcidzIDNyZCBMYXc6IFJfZ2VvID0gUl8xeCAqIG9tZWdhXigtMi8zKVxuICBjb25zdCBnZW9SYWRpdXNLbSA9IEdFT19PUkJJVF9SQURJVVNfMVhfS00gKiBNYXRoLnBvdyhvbWVnYSwgLTIgLyAzKTtcbiAgY29uc3QgZ2VvQWx0aXR1ZGVLbSA9IE1hdGgubWF4KDEyMDAsIGdlb1JhZGl1c0ttIC0gRUFSVEhfUkFESVVTX0tNKTtcblxuICAvLyBDb3Jpb2xpcyBpbnRlbnNpdHkgJiBodXJyaWNhbmUgcGVhayB3aW5kIHNwZWVkXG4gIGNvbnN0IGNvcmlvbGlzSW50ZW5zaXR5ID0gb21lZ2E7XG4gIC8vIDExNSBrbS9oIGF0IDAuNXgsIDE5NSBrbS9oIGF0IDEuMHgsIDM2MCBrbS9oIGF0IDIuMHgsIDY0MCBrbS9oIGF0IDQuMHhcbiAgY29uc3Qgc3Rvcm1XaW5kS21oID0gTWF0aC5yb3VuZCg5NSArIDg1ICogb21lZ2EgKyAxMyAqIG9tZWdhICogb21lZ2EpO1xuXG4gIC8vIERpdXJuYWwgdGVtcGVyYXR1cmUgc3dpbmcgKFx1MDBCMUMpOiBleHRyZW1lIGF0IDAuNXggKDQ4aCBkYXlzKSwgbWlsZCBhdCByYXBpZCBzcGluXG4gIC8vIFx1MDBCMTQ4XHUwMEIwQyBhdCAwLjV4LCBcdTAwQjExMlx1MDBCMEMgYXQgMS4weCwgXHUwMEIxNC41XHUwMEIwQyBhdCAyLjB4LCBcdTAwQjEyXHUwMEIwQyBhdCA0LjB4XG4gIGNvbnN0IHRlbXBTd2luZ0MgPSBNYXRoLnJvdW5kKCgxMiAvIE1hdGgucG93KG9tZWdhLCAyKSkgKiAxMCkgLyAxMDtcblxuICAvLyBBdG1vc3BoZXJpYyBzdHJpcHBpbmcgYXQgaGlnaCByb3RhdGlvbiAoPiAyLjV4KVxuICBjb25zdCBzdHJpcEZhY3RvciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChvbWVnYSAtIDIuNSkgLyAxLjUpKTtcbiAgY29uc3QgcG9sYXJBdG1vUGN0ID0gTWF0aC5yb3VuZCgxMDAgLSBzdHJpcEZhY3RvciAqIHN0cmlwRmFjdG9yICogNzIpO1xuXG4gIC8vIEdhbGUgc2NyZWVuIHNoYWtlIHJhbXBzIHNoYXJwbHkgYWJvdmUgMi44eFxuICBjb25zdCBzaGFrZU5vcm0gPSBNYXRoLm1heCgwLCAob21lZ2EgLSAyLjYpIC8gMS40KTtcbiAgY29uc3Qgc2hha2VJbnRlbnNpdHkgPSBzaGFrZU5vcm0gKiBzaGFrZU5vcm07XG5cbiAgLy8gUmVnaW1lIGNsYXNzaWZpY2F0aW9uXG4gIGxldCByZWdpbWVMYWJlbDogc3RyaW5nO1xuICBsZXQgcmVnaW1lTm90ZTogc3RyaW5nO1xuICBsZXQgc2V2ZXJpdHk6IFJlZ2ltZVNldmVyaXR5O1xuXG4gIGlmIChvbWVnYSA8IDAuNzUpIHtcbiAgICByZWdpbWVMYWJlbCA9ICc0OEggU0xPVy1TUElOIFRIRVJNQUwgU1dJTkcnO1xuICAgIHJlZ2ltZU5vdGUgPSAnRXh0ZW5kZWQgZGF5bGlnaHQgYmFrZXMgY29udGluZW50cyB3aGlsZSBsb25nIG5pZ2h0cyBmcmVlemUgb2NlYW5zOyBwb2xhciBzZWFzIGRlZXBlbi4nO1xuICAgIHNldmVyaXR5ID0gJ3Nsb3cnO1xuICB9IGVsc2UgaWYgKG9tZWdhIDwgMS40NSkge1xuICAgIHJlZ2ltZUxhYmVsID0gJzEuMFx1MDBENyBFUVVJTElCUklVTSBFQVJUSCc7XG4gICAgcmVnaW1lTm90ZSA9ICcyNC1ob3VyIGN5Y2xlLCBzdGFibGUgdGVtcGVyYXRlIG9jZWFucywgYW5kIGJhbGFuY2VkIENvcmlvbGlzIHN0b3JtIHRyYWNrcy4nO1xuICAgIHNldmVyaXR5ID0gJ25vcm1hbCc7XG4gIH0gZWxzZSBpZiAob21lZ2EgPCAyLjg1KSB7XG4gICAgcmVnaW1lTGFiZWwgPSAnRVFVQVRPUklBTCBCRUxULUZMT09EICYgU1VQRVItU1RPUk1TJztcbiAgICByZWdpbWVOb3RlID0gJ0NlbnRyaWZ1Z2FsIGJ1bGdlIGZsb29kcyB0aGUgZXF1YXRvciAoKzEwMG0rKSwgbG93ZXJzIHdlaWdodCwgYW5kIHN1cGVyY2hhcmdlcyBodXJyaWNhbmVzLic7XG4gICAgc2V2ZXJpdHkgPSAnZWxldmF0ZWQnO1xuICB9IGVsc2Uge1xuICAgIHJlZ2ltZUxhYmVsID0gJzQuMFx1MDBENyBFWFRSRU1FIEFUTU9TUEhFUklDIFNUUklQJztcbiAgICByZWdpbWVOb3RlID0gJ1BvbGFyIGFpciB0aGlucyBhcyBjZW50cmlmdWdhbCBmb3JjZSBmbGluZ3Mgb2NlYW5zIGFuZCBhdG1vc3BoZXJlIG91dHdhcmQgaW4gaHlwZXItZ2FsZXMhJztcbiAgICBzZXZlcml0eSA9ICdleHRyZW1lJztcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgb21lZ2EsXG4gICAgZGF5TGVuZ3RoSG91cnMsXG4gICAgZXF1YXRvcmlhbFNlYUxldmVsUmlzZU0sXG4gICAgdmlzdWFsQnVsZ2VGYWN0b3IsXG4gICAgZWZmZWN0aXZlR3Jhdml0eUcsXG4gICAgYXBwYXJlbnRXZWlnaHRQY3QsXG4gICAgZ2VvQWx0aXR1ZGVLbSxcbiAgICBzdG9ybVdpbmRLbWgsXG4gICAgY29yaW9saXNJbnRlbnNpdHksXG4gICAgdGVtcFN3aW5nQyxcbiAgICBwb2xhckF0bW9QY3QsXG4gICAgc3RyaXBGYWN0b3IsXG4gICAgc2hha2VJbnRlbnNpdHksXG4gICAgcmVnaW1lTGFiZWwsXG4gICAgcmVnaW1lTm90ZSxcbiAgICBzZXZlcml0eSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFN0b3JtcygpOiBTdG9ybUNlbGxbXSB7XG4gIHJldHVybiBbXG4gICAgeyBsYXQ6IDAuNDIsIGxvbjogMC41NSwgc2l6ZTogMS4wNSwgcGhhc2U6IDAuMiwgbWluT21lZ2E6IDAuNSwgaGVtaXNwaGVyZTogMSB9LFxuICAgIHsgbGF0OiAtMC4zOCwgbG9uOiAxLjg1LCBzaXplOiAwLjk1LCBwaGFzZTogMS43LCBtaW5PbWVnYTogMC41LCBoZW1pc3BoZXJlOiAtMSB9LFxuICAgIHsgbGF0OiAwLjI4LCBsb246IDMuMSwgc2l6ZTogMS4xNSwgcGhhc2U6IDIuOSwgbWluT21lZ2E6IDAuODUsIGhlbWlzcGhlcmU6IDEgfSxcbiAgICB7IGxhdDogLTAuNTIsIGxvbjogNC40LCBzaXplOiAwLjksIHBoYXNlOiAwLjgsIG1pbk9tZWdhOiAxLjE1LCBoZW1pc3BoZXJlOiAtMSB9LFxuICAgIHsgbGF0OiAwLjU4LCBsb246IDUuMiwgc2l6ZTogMC44OCwgcGhhc2U6IDQuMSwgbWluT21lZ2E6IDEuNTUsIGhlbWlzcGhlcmU6IDEgfSxcbiAgICB7IGxhdDogLTAuMjQsIGxvbjogMC4xLCBzaXplOiAxLjIsIHBoYXNlOiAzLjQsIG1pbk9tZWdhOiAxLjgsIGhlbWlzcGhlcmU6IC0xIH0sXG4gICAgeyBsYXQ6IDAuMjIsIGxvbjogMi4zNSwgc2l6ZTogMS4yNSwgcGhhc2U6IDUuMCwgbWluT21lZ2E6IDIuNCwgaGVtaXNwaGVyZTogMSB9LFxuICAgIHsgbGF0OiAtMC4zMiwgbG9uOiAzLjc1LCBzaXplOiAxLjE4LCBwaGFzZTogMS4xLCBtaW5PbWVnYTogMi45LCBoZW1pc3BoZXJlOiAtMSB9LFxuICAgIHsgbGF0OiAwLjQ4LCBsb246IDEuMjUsIHNpemU6IDEuMSwgcGhhc2U6IDIuMiwgbWluT21lZ2E6IDMuMywgaGVtaXNwaGVyZTogMSB9LFxuICBdO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsRXNjYXBlUGFydGljbGVzKCk6IEVzY2FwZVBhcnRpY2xlW10ge1xuICBjb25zdCBsaXN0OiBFc2NhcGVQYXJ0aWNsZVtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgIGNvbnN0IHBvbGFyID0gaSAlIDMgPT09IDA7XG4gICAgY29uc3QgYmFzZUFuZ2xlID0gcG9sYXJcbiAgICAgID8gKGkgJSAyID09PSAwID8gLU1hdGguUEkgLyAyIDogTWF0aC5QSSAvIDIpICsgKChpICogMC4zNykgJSAwLjcpIC0gMC4zNVxuICAgICAgOiAoaSAlIDIgPT09IDAgPyAwIDogTWF0aC5QSSkgKyAoKGkgKiAwLjI5KSAlIDAuOSkgLSAwLjQ1O1xuICAgIGxpc3QucHVzaCh7XG4gICAgICBhbmdsZTogYmFzZUFuZ2xlLFxuICAgICAgZGlzdDogMS4wMiArICgoaSAqIDAuMTMpICUgMC41NSksXG4gICAgICBzcGVlZDogMC4yMiArICgoaSAqIDAuMDcpICUgMC4zMiksXG4gICAgICBzaXplOiAxLjQgKyAoKGkgKiAwLjQxKSAlIDIuMiksXG4gICAgICBhbHBoYTogMC4zNSArICgoaSAqIDAuMTkpICUgMC41KSxcbiAgICAgIHBvbGFyLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiBsaXN0O1xufVxuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsV2luZFN0cmVha3MoKTogV2luZFN0cmVha1tdIHtcbiAgY29uc3Qgc3RyZWFrczogV2luZFN0cmVha1tdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgIGNvbnN0IGJhbmQgPSAoKGkgLyAyNCkgKiAyIC0gMSkgKiAwLjg1O1xuICAgIHN0cmVha3MucHVzaCh7XG4gICAgICBsYXQ6IGJhbmQsXG4gICAgICBsb246IChpICogMS42MTgwMzM5KSAlIChNYXRoLlBJICogMiksXG4gICAgICBsZW5ndGg6IDAuMjIgKyAoKGkgKiAwLjEzKSAlIDAuMzUpLFxuICAgICAgc3BlZWQ6IDAuNjUgKyAoKGkgKiAwLjExKSAlIDAuNiksXG4gICAgICBhbHBoYTogMC4yNSArICgoaSAqIDAuMTcpICUgMC40NSksXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHN0cmVha3M7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU2ltU3RhdGUoKTogU2ltU3RhdGUge1xuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIHZpZXdNb2RlOiAnY3V0YXdheScsXG4gICAgb21lZ2E6IERFRkFVTFRfT01FR0EsXG4gICAgdGFyZ2V0T21lZ2E6IERFRkFVTFRfT01FR0EsXG4gICAgc3BpbkFuZ2xlOiAwLjQsXG4gICAgdGVybWluYXRvclBoYXNlOiAwLjc1LFxuICAgIG1hbnRsZVBoYXNlOiAwLFxuICAgIGVsYXBzZWRUaW1lOiAwLFxuICAgIG1ldHJpY3M6IGNvbXB1dGVHZW9waHlzaWNzKERFRkFVTFRfT01FR0EpLFxuICAgIHN0b3JtczogY3JlYXRlSW5pdGlhbFN0b3JtcygpLFxuICAgIGVzY2FwZVBhcnRpY2xlczogY3JlYXRlSW5pdGlhbEVzY2FwZVBhcnRpY2xlcygpLFxuICAgIHdpbmRTdHJlYWtzOiBjcmVhdGVJbml0aWFsV2luZFN0cmVha3MoKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKHN0YXRlOiBTaW1TdGF0ZSwgZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigwLjEsIGR0U2Vjb25kcykpO1xuICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gIC8vIFNtb290aGx5IGludGVycG9sYXRlIG9tZWdhIHRvd2FyZCB0YXJnZXRPbWVnYSBldmVuIHdoZW4gcGF1c2VkIHNvIHNsaWRlciBmZWVscyBpbnN0YW50ICYgZmx1aWRcbiAgY29uc3QgZGlmZiA9IHN0YXRlLnRhcmdldE9tZWdhIC0gc3RhdGUub21lZ2E7XG4gIGlmIChNYXRoLmFicyhkaWZmKSA+IDAuMDAwNSkge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLCBkdCAqIDguNSk7XG4gICAgc3RhdGUub21lZ2EgPSBjbGFtcE9tZWdhKHN0YXRlLm9tZWdhICsgZGlmZiAqIHJhdGUpO1xuICB9IGVsc2Uge1xuICAgIHN0YXRlLm9tZWdhID0gc3RhdGUudGFyZ2V0T21lZ2E7XG4gIH1cblxuICBzdGF0ZS5tZXRyaWNzID0gY29tcHV0ZUdlb3BoeXNpY3Moc3RhdGUub21lZ2EpO1xuXG4gIGlmIChzdGF0ZS5wYXVzZWQpIHJldHVybjtcblxuICBzdGF0ZS5lbGFwc2VkVGltZSArPSBkdDtcblxuICAvLyBQbGFuZXQgcm90YXRpb24gc3BlZWQgKHZpc3VhbCByYWRpYW5zL3NlYzogfjAuNDIgcmFkL3MgYXQgMS4weClcbiAgY29uc3QgYW5ndWxhclZlbCA9IDAuNDIgKiBzdGF0ZS5vbWVnYTtcbiAgc3RhdGUuc3BpbkFuZ2xlID0gKHN0YXRlLnNwaW5BbmdsZSArIGFuZ3VsYXJWZWwgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gIC8vIERheS9uaWdodCB0ZXJtaW5hdG9yIHN3ZWVwIGFkdmFuY2VzIHdpdGggc3BpblxuICBzdGF0ZS50ZXJtaW5hdG9yUGhhc2UgPSAoc3RhdGUudGVybWluYXRvclBoYXNlICsgYW5ndWxhclZlbCAqIDAuNjUgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gIC8vIE1hbnRsZSBjb252ZWN0aW9uIHN1YnRsZSBjaHVyblxuICBzdGF0ZS5tYW50bGVQaGFzZSA9IChzdGF0ZS5tYW50bGVQaGFzZSArIGR0ICogKDAuMjggKyAwLjEyICogc3RhdGUub21lZ2EpKSAlIChNYXRoLlBJICogMik7XG5cbiAgLy8gU3BpbiBzdG9ybSBzcGlyYWxzIGZhc3RlciBhcyBDb3Jpb2xpcyBpbnRlbnNpdHkgaW5jcmVhc2VzXG4gIGNvbnN0IHN0b3JtU3BpblJhdGUgPSAxLjYgKiBNYXRoLnBvdyhzdGF0ZS5vbWVnYSwgMS4zNSk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc3RhdGUuc3Rvcm1zLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcyA9IHN0YXRlLnN0b3Jtc1tpXTtcbiAgICBzLnBoYXNlID0gKHMucGhhc2UgKyBzdG9ybVNwaW5SYXRlICogZHQgKiBzLmhlbWlzcGhlcmUpICUgKE1hdGguUEkgKiAyKTtcbiAgICAvLyBTbGlnaHQgem9uYWwgZHJpZnQgcmVsYXRpdmUgdG8gY3J1c3RcbiAgICBzLmxvbiA9IChzLmxvbiArIGR0ICogMC4wOCAqIHN0YXRlLm9tZWdhKSAlIChNYXRoLlBJICogMik7XG4gIH1cblxuICAvLyBVcGRhdGUgd2luZCBzdHJlYWtzXG4gIGNvbnN0IHdpbmRWZWwgPSAwLjM1ICogTWF0aC5wb3coc3RhdGUub21lZ2EsIDEuMjUpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLndpbmRTdHJlYWtzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgdyA9IHN0YXRlLndpbmRTdHJlYWtzW2ldO1xuICAgIHcubG9uID0gKHcubG9uICsgdy5zcGVlZCAqIHdpbmRWZWwgKiBkdCkgJSAoTWF0aC5QSSAqIDIpO1xuICB9XG5cbiAgLy8gVXBkYXRlIGF0bW9zcGhlcmljIGVzY2FwZSBwYXJ0aWNsZXMgd2hlbiBzdHJpcEZhY3RvciA+IDBcbiAgaWYgKHN0YXRlLm1ldHJpY3Muc3RyaXBGYWN0b3IgPiAwLjAxKSB7XG4gICAgY29uc3QgYm9vc3QgPSAwLjQgKyBzdGF0ZS5tZXRyaWNzLnN0cmlwRmFjdG9yICogMS40O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RhdGUuZXNjYXBlUGFydGljbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gc3RhdGUuZXNjYXBlUGFydGljbGVzW2ldO1xuICAgICAgcC5kaXN0ICs9IHAuc3BlZWQgKiBib29zdCAqIGR0O1xuICAgICAgcC5hbmdsZSArPSAocC5wb2xhciA/IDAuMTIgOiAwLjQ1KSAqIGR0ICogKHAuYW5nbGUgPiAwID8gMSA6IC0xKTtcbiAgICAgIGlmIChwLmRpc3QgPiAxLjcyKSB7XG4gICAgICAgIHAuZGlzdCA9IDEuMDIgKyAoKGkgKiAwLjA3KSAlIDAuMTQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2ltU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFN0YXJEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29udGluZW50QmxvYiB7XG4gIGxvbjogbnVtYmVyO1xuICBsYXQ6IG51bWJlcjtcbiAgcng6IG51bWJlcjtcbiAgcnk6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmNvbnN0IENPTlRJTkVOVFM6IENvbnRpbmVudEJsb2JbXSA9IFtcbiAgLy8gQW1lcmljYXMtbGlrZSBjbHVzdGVyXG4gIHsgbG9uOiAwLjYsIGxhdDogMC40OCwgcng6IDAuMzQsIHJ5OiAwLjI0LCByb3Q6IC0wLjI1LCBjb2xvcjogJyMzOWE4NmInIH0sXG4gIHsgbG9uOiAwLjk1LCBsYXQ6IC0wLjMyLCByeDogMC4yMiwgcnk6IDAuMzQsIHJvdDogMC4yLCBjb2xvcjogJyMyZTkxNWInIH0sXG4gIC8vIEFmcmljYSAvIEV1cmFzaWEtbGlrZSBjbHVzdGVyXG4gIHsgbG9uOiAyLjU1LCBsYXQ6IDAuNTIsIHJ4OiAwLjQ2LCByeTogMC4yMiwgcm90OiAwLjA4LCBjb2xvcjogJyM0MmIzNzInIH0sXG4gIHsgbG9uOiAyLjQ1LCBsYXQ6IC0wLjA0LCByeDogMC4yNiwgcnk6IDAuMzQsIHJvdDogLTAuMSwgY29sb3I6ICcjNzhhODUyJyB9LFxuICAvLyBFYXN0IEFzaWEgLyBBdXN0cmFsaWEtbGlrZSBjbHVzdGVyXG4gIHsgbG9uOiA0LjEsIGxhdDogMC40Miwgcng6IDAuNDIsIHJ5OiAwLjI0LCByb3Q6IC0wLjEyLCBjb2xvcjogJyMzY2EzNjcnIH0sXG4gIHsgbG9uOiA0LjY1LCBsYXQ6IC0wLjQ2LCByeDogMC4yNCwgcnk6IDAuMTYsIHJvdDogMC4xNSwgY29sb3I6ICcjYzQ4ZjQ4JyB9LFxuICAvLyBQb2xhciBpY2UgLyB0dW5kcmFcbiAgeyBsb246IDEuNywgbGF0OiAwLjg4LCByeDogMC4zOCwgcnk6IDAuMTIsIHJvdDogMCwgY29sb3I6ICcjZDhmMWZmJyB9LFxuICB7IGxvbjogNC45LCBsYXQ6IC0wLjg4LCByeDogMC40Miwgcnk6IDAuMTMsIHJvdDogMCwgY29sb3I6ICcjZDhmMWZmJyB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIFBsYW5ldGFyeVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFyczogU3RhckRvdFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgLy8gU2VlZCBjcmlzcCBmb3JlZ3JvdW5kIHR3aW5rbGluZyBzdGFyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogKChpICogNzkxOSkgJSAxMDAwKSAvIDEwMDAsXG4gICAgICAgIHk6ICgoaSAqIDYyNzEpICUgMTAwMCkgLyAxMDAwLFxuICAgICAgICByOiAwLjcgKyAoKGkgKiAzMSkgJSAxMCkgKiAwLjE0LFxuICAgICAgICBwaGFzZTogKGkgKiAxLjM3KSAlIChNYXRoLlBJICogMiksXG4gICAgICAgIHNwZWVkOiAwLjggKyAoKGkgKiAxOSkgJSAxMCkgKiAwLjE4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTG9hZCBnZW5lcmF0ZWQgZGVlcC1zcGFjZSBvYnNlcnZhdG9yeSBiYWNrZHJvcFxuICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnSW1hZ2UgPSBpbWc7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIGltZy5zcmMgPSAnYXNzZXRzL2JnX3NwYWNlLnBuZyc7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgTWF0aC5mbG9vcih3aWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMjQwLCBNYXRoLmZsb29yKGhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHN0YXRlKTtcblxuICAgIC8vIENvbXB1dGUgdW5vYnN0cnVjdGVkIHN0YWdlIHJlZ2lvbiAoYXZvaWRpbmcgdG9wIGJhciwgYm90dG9tIGRvY2ssIGFuZCByaWdodCB0ZWxlbWV0cnkgcmFpbClcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB0aGlzLndpZHRoIDwgOTIwIHx8IHRoaXMuaGVpZ2h0IDwgNDgwO1xuICAgIGNvbnN0IHJpZ2h0UmVzZXJ2ZSA9IGlzUGxheWluZyA/IChpc0NvbXBhY3QgPyAxOTYgOiAyNTQpIDogMDtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaXNQbGF5aW5nID8gKGlzQ29tcGFjdCA/IDQ2IDogNjIpIDogMjQ7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGlzUGxheWluZyA/IChpc0NvbXBhY3QgPyA3NiA6IDk4KSA6IDI0O1xuXG4gICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5tYXgoMjAwLCB0aGlzLndpZHRoIC0gcmlnaHRSZXNlcnZlKTtcbiAgICBjb25zdCBzdGFnZUggPSBNYXRoLm1heCgxODAsIHRoaXMuaGVpZ2h0IC0gdG9wUmVzZXJ2ZSAtIGJvdHRvbVJlc2VydmUpO1xuICAgIGxldCBjeCA9IHN0YWdlVyAqIDAuNTtcbiAgICBsZXQgY3kgPSB0b3BSZXNlcnZlICsgc3RhZ2VIICogMC41O1xuXG4gICAgLy8gU2xpZ2h0IGxlZnQgb2Zmc2V0IG9uIHRpdGxlIHNjcmVlbj8gTm8sIGRlYWQtY2VudGVyIG9uIHRpdGxlIHNjcmVlbiFcbiAgICBpZiAoIWlzUGxheWluZykge1xuICAgICAgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgICAgY3kgPSB0aGlzLmhlaWdodCAqIDAuNTtcbiAgICB9XG5cbiAgICAvLyA0LjB4IGhvd2xpbmcgZ2FsZS1mb3JjZSBzY3JlZW4gc2hha2UgKGFwcGxpZWQgdG8gc2NlbmUsIEhVRCBzdGF5cyBjcmlzcClcbiAgICBpZiAoc3RhdGUubWV0cmljcy5zaGFrZUludGVuc2l0eSA+IDAuMDA1ICYmICFzdGF0ZS5wYXVzZWQpIHtcbiAgICAgIGNvbnN0IG1hZyA9IHN0YXRlLm1ldHJpY3Muc2hha2VJbnRlbnNpdHkgKiA3LjU7XG4gICAgICBjb25zdCB0ID0gc3RhdGUuZWxhcHNlZFRpbWUgKiA0ODtcbiAgICAgIGN4ICs9IChNYXRoLnNpbih0ICogMS4xMykgKyBNYXRoLmNvcyh0ICogMi4zNykgKiAwLjUpICogbWFnO1xuICAgICAgY3kgKz0gKE1hdGguY29zKHQgKiAxLjQ3KSArIE1hdGguc2luKHQgKiAyLjg5KSAqIDAuNSkgKiBtYWc7XG4gICAgfVxuXG4gICAgLy8gQmFzZSBwbGFuZXQgcmFkaXVzIHNpemVkIGNvbWZvcnRhYmx5IHNvIGdlb3N0YXRpb25hcnkgb3JiaXQgZml0cyBjbGVhbmx5IGluc2lkZSBzdGFnZVxuICAgIGNvbnN0IG1pblN0YWdlRGltID0gTWF0aC5taW4oc3RhZ2VXLCBzdGFnZUgpO1xuICAgIGNvbnN0IGJhc2VSID0gTWF0aC5tYXgoNTQsIE1hdGgubWluKDE2OCwgbWluU3RhZ2VEaW0gKiAwLjI1NSkpO1xuXG4gICAgY29uc3QgYnVsZ2UgPSBzdGF0ZS5tZXRyaWNzLnZpc3VhbEJ1bGdlRmFjdG9yO1xuICAgIC8vIER5bmFtaWMgY2VudHJpZnVnYWwgb2JsYXRlbmVzczogZXF1YXRvciBleHBhbmRzLCBwb2xlcyBmbGF0dGVuXG4gICAgY29uc3QgcnggPSBiYXNlUiAqICgxICsgMC4yMyAqIGJ1bGdlKTtcbiAgICBjb25zdCByeSA9IGJhc2VSICogKDEgLSAwLjEzICogYnVsZ2UpO1xuXG4gICAgLy8gT2NlYW4gbGF5ZXI6IGJ1bGdlcyBzdHJvbmdseSBhdCBlcXVhdG9yIChiZWx0LWZsb29kKSwgcmVjZWRlcyBhdCBwb2xlc1xuICAgIGNvbnN0IG9jZWFuUnggPSByeCAqICgxLjAzMiArIDAuMTE1ICogYnVsZ2UpO1xuICAgIGNvbnN0IG9jZWFuUnkgPSByeSAqICgxLjAyOCAtIDAuMDMyICogYnVsZ2UpO1xuXG4gICAgLy8gQXRtb3NwaGVyZSBoYWxvOiBleHBhbmRzIGVxdWF0b3JpYWxseSwgdGhpbnMvc3RyaXBzIGF0IHBvbGVzIGF0IDMuMHgtNC4weFxuICAgIGNvbnN0IHN0cmlwID0gc3RhdGUubWV0cmljcy5zdHJpcEZhY3RvcjtcbiAgICBjb25zdCBhdG1vUnggPSBvY2VhblJ4ICogKDEuMTYgKyAwLjE0ICogYnVsZ2UgKyAwLjEgKiBzdHJpcCk7XG4gICAgY29uc3QgYXRtb1J5ID0gb2NlYW5SeSAqICgxLjE2IC0gMC4xMiAqIHN0cmlwKTtcblxuICAgIC8vIDIuIEdlb3N0YXRpb25hcnkgb3JiaXQgcmluZyAoYmVoaW5kIHBsYW5ldClcbiAgICAvLyBTaHJpbmtzIGRyYW1hdGljYWxseSBpbndhcmQgYXMgcm90YXRpb24gc3BlZWRzIHVwIChLZXBsZXIncyAzcmQgTGF3OiBSIH4gb21lZ2FeLTIvMylcbiAgICBjb25zdCBtYXhPcmJpdFIgPSBNYXRoLm1pbihzdGFnZVcgKiAwLjQ0LCBzdGFnZUggKiAwLjQ0KTtcbiAgICBjb25zdCBtaW5PcmJpdFIgPSBNYXRoLm1pbihtYXhPcmJpdFIgLSAxNCwgTWF0aC5tYXgob2NlYW5SeCArIDEyLCBiYXNlUiAqIDEuMzgpKTtcbiAgICAvLyBNYXAgZ2VvQWx0aXR1ZGVLbSAoMTAsMzYyIC4uIDYwLDU2NCBrbSkgaW50byBbbWluT3JiaXRSIC4uIG1heE9yYml0Ul1cbiAgICBjb25zdCBhbHROb3JtID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHN0YXRlLm1ldHJpY3MuZ2VvQWx0aXR1ZGVLbSAtIDEwMzAwKSAvICg2MDYwMCAtIDEwMzAwKSkpO1xuICAgIGNvbnN0IG9yYml0UiA9IG1pbk9yYml0UiArIGFsdE5vcm0gKiBNYXRoLm1heCgxMiwgbWF4T3JiaXRSIC0gbWluT3JiaXRSKTtcblxuICAgIHRoaXMuZHJhd0dlb3N0YXRpb25hcnlPcmJpdFJpbmcoY3R4LCBjeCwgY3ksIG9yYml0Uiwgc3RhdGUpO1xuXG4gICAgLy8gMy4gUG9sYXIgcm90YXRpb24gYXhpcyAmIHNwaW4gZGlyZWN0aW9uIGFycm93XG4gICAgdGhpcy5kcmF3Um90YXRpb25BeGlzKGN0eCwgY3gsIGN5LCByeSwgc3RhdGUpO1xuXG4gICAgLy8gNC4gT3V0ZXIgYXRtb3NwaGVyZSBoYWxvICYgNC4weCBhdG1vc3BoZXJpYyBzdHJpcCBlc2NhcGUgd2lzcHNcbiAgICB0aGlzLmRyYXdBdG1vc3BoZXJlSGFsbyhjdHgsIGN4LCBjeSwgYXRtb1J4LCBhdG1vUnksIG9jZWFuUngsIG9jZWFuUnksIHN0YXRlKTtcblxuICAgIC8vIDUuIEVxdWF0b3JpYWwgb2NlYW4gYnVsZ2Ugc2lsaG91ZXR0ZSAob3V0ZXIgd2F0ZXIgZW52ZWxvcGUpXG4gICAgdGhpcy5kcmF3T2NlYW5FbnZlbG9wZShjdHgsIGN4LCBjeSwgb2NlYW5SeCwgb2NlYW5SeSwgcngsIHJ5LCBzdGF0ZSk7XG5cbiAgICAvLyA2LiBNYWluIFBsYW5ldCBCb2R5IChDdXRhd2F5IC8gR2xvYmUgLyBJbnRlcmlvcilcbiAgICBpZiAoc3RhdGUudmlld01vZGUgPT09ICdjdXRhd2F5Jykge1xuICAgICAgLy8gUmlnaHQgaGFsZjogUm90YXRpbmcgZ2xvYmUgc3VyZmFjZSAob2NlYW5zLCBjb250aW5lbnRzLCBiZWx0LWZsb29kLCBzdG9ybXMsIHRlcm1pbmF0b3IpXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJlY3QoY3ggLSAxLCBjeSAtIG9jZWFuUnkgLSAxMiwgb2NlYW5SeCArIDI0LCAob2NlYW5SeSArIDEyKSAqIDIpO1xuICAgICAgY3R4LmNsaXAoKTtcbiAgICAgIHRoaXMuZHJhd0dsb2JlU3VyZmFjZShjdHgsIGN4LCBjeSwgcngsIHJ5LCBvY2VhblJ4LCBvY2VhblJ5LCBzdGF0ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBMZWZ0IGhhbGY6IENyaXNwIGxheWVyZWQgcGxhbmV0YXJ5IGNyb3NzLXNlY3Rpb25cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucmVjdChjeCAtIG9jZWFuUnggLSAyNCwgY3kgLSBvY2VhblJ5IC0gMTIsIG9jZWFuUnggKyAyNSwgKG9jZWFuUnkgKyAxMikgKiAyKTtcbiAgICAgIGN0eC5jbGlwKCk7XG4gICAgICB0aGlzLmRyYXdDcm9zc1NlY3Rpb24oY3R4LCBjeCwgY3ksIHJ4LCByeSwgb2NlYW5SeCwgb2NlYW5SeSwgc3RhdGUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gQ3Jpc3AgY3V0YXdheSBzZWFtIGhpZ2hsaWdodFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IHNlYW1HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGN4LCBjeSAtIG9jZWFuUnksIGN4LCBjeSArIG9jZWFuUnkpO1xuICAgICAgc2VhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDEyMCwgMjI1LCAyNTUsIDAuMjUpJyk7XG4gICAgICBzZWFtR3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgyNTUsIDI0MCwgMTk1LCAwLjkpJyk7XG4gICAgICBzZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTIwLCAyMjUsIDI1NSwgMC4yNSknKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNlYW1HcmFkO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSAtIG9jZWFuUnkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCwgY3kgKyBvY2VhblJ5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS52aWV3TW9kZSA9PT0gJ2dsb2JlJykge1xuICAgICAgdGhpcy5kcmF3R2xvYmVTdXJmYWNlKGN0eCwgY3gsIGN5LCByeCwgcnksIG9jZWFuUngsIG9jZWFuUnksIHN0YXRlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3Q3Jvc3NTZWN0aW9uKGN0eCwgY3gsIGN5LCByeCwgcnksIG9jZWFuUngsIG9jZWFuUnksIHN0YXRlKTtcbiAgICB9XG5cbiAgICAvLyA3LiBQb2xhciBhdG1vc3BoZXJpYyBzdHJpcCB3YXJuaW5nIGFyY3MgYXQgaGlnaCBvbWVnYSAoPiAyLjl4KVxuICAgIGlmIChzdHJpcCA+IDAuMjUpIHtcbiAgICAgIHRoaXMuZHJhd1BvbGFyU3RyaXBXYXJuaW5nKGN0eCwgY3gsIGN5LCBhdG1vUnksIHN0cmlwLCBzdGF0ZS5lbGFwc2VkVGltZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gMC41eCBTbG93LVNwaW4gRGl1cm5hbCBUaGVybWFsIFN3aW5nIGluZGljYXRvciBiYWRnZSBuZWFyIGxpbWJcbiAgICBpZiAoc3RhdGUubWV0cmljcy5vbWVnYSA8IDAuODUgJiYgaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmRyYXdUaGVybWFsU3dpbmdDYWxsb3V0KGN0eCwgY3gsIGN5LCByeCwgcnksIHN0YXRlKTtcbiAgICB9XG5cbiAgICAvLyA5LiBDcm9zcy1zZWN0aW9uIHZlY3RvciBsZWFkZXIgbGFiZWxzICh3aGVuIHBsYXlpbmcgJiB2aWV3cG9ydCBoYXMgcm9vbSlcbiAgICBpZiAoaXNQbGF5aW5nICYmIHN0YXRlLnZpZXdNb2RlICE9PSAnZ2xvYmUnICYmIHN0YWdlVyA+PSA1NDAgJiYgc3RhZ2VIID49IDMxMCkge1xuICAgICAgdGhpcy5kcmF3Q3Jvc3NTZWN0aW9uTGFiZWxzKGN0eCwgY3gsIGN5LCByeCwgcnksIG9jZWFuUngsIGF0bW9SeCwgc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIDEwLiBHZW9zdGF0aW9uYXJ5IFNhdGVsbGl0ZSAoaW4gZnJvbnQgb2Ygb3JiaXQgcmluZywgbG9ja2VkIHRvIGVxdWF0b3JpYWwgbG9uZ2l0dWRlKVxuICAgIHRoaXMuZHJhd0dlb3N0YXRpb25hcnlTYXRlbGxpdGUoY3R4LCBjeCwgY3ksIG9yYml0UiwgcngsIHN0YXRlLCBpc1BsYXlpbmcpO1xuXG4gICAgLy8gMTEuIEV4dHJlbWUgNC4weCBob3dsaW5nIGdhbGUgdmlnbmV0dGUgb3ZlcmxheVxuICAgIGlmIChzdGF0ZS5tZXRyaWNzLnNoYWtlSW50ZW5zaXR5ID4gMC4wOCkge1xuICAgICAgdGhpcy5kcmF3R2FsZVZpZ25ldHRlKGN0eCwgc3RhdGUubWV0cmljcy5zaGFrZUludGVuc2l0eSwgc3RhdGUuZWxhcHNlZFRpbWUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgLy8gQmFzZSBkZWVwIGNvc21pYyBuYXZ5IGZpbGxcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC40NSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC40OCxcbiAgICAgIDIwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43NVxuICAgICk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhMTYyYicpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNjBjMWInKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDMwNjBmJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gRHJhdyBnZW5lcmF0ZWQgc3BhY2UgYmFja2Ryb3Agd2l0aCBjb3ZlciBmaXRcbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYmdJbWFnZTtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gaW1nLndpZHRoIC8gaW1nLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHRoaXMud2lkdGggLyB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3VyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZHJhd0ggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRyYXdIID0gdGhpcy53aWR0aCAvIGltZ1JhdGlvO1xuICAgICAgICBkeSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gdGhpcy5oZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgICAgZHggPSAodGhpcy53aWR0aCAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjY4O1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHNjaWVudGlmaWMgZ3JpZCB0aWNrcyBhcm91bmQgb3V0ZXIgZWRnZXMgKyB0d2lua2xpbmcgc3RhcnNcbiAgICBjb25zdCB0ID0gc3RhdGUuZWxhcHNlZFRpbWU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RhcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnN0YXJzW2ldO1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNDUgKyAwLjU1ICogTWF0aC5zaW4odCAqIHMuc3BlZWQgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTAsIDIzNiwgMjU1LCAkeygwLjI1ICsgdHdpbmtsZSAqIDAuNjUpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCAqIHRoaXMud2lkdGgsIHMueSAqIHRoaXMuaGVpZ2h0LCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHZW9zdGF0aW9uYXJ5T3JiaXRSaW5nKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBvcmJpdFI6IG51bWJlcixcbiAgICBzdGF0ZTogU2ltU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgc3RhdGUubWV0cmljcy5zZXZlcml0eSA9PT0gJ2V4dHJlbWUnXG4gICAgICAgID8gJ3JnYmEoMjU1LCAxMTAsIDEyOCwgMC4zNiknXG4gICAgICAgIDogJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjI2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG9yYml0UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBpbm5lciByZWZlcmVuY2UgdGlja3NcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMTIpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCB4MSA9IGN4ICsgTWF0aC5jb3MoYSkgKiAob3JiaXRSIC0gNCk7XG4gICAgICBjb25zdCB5MSA9IGN5ICsgTWF0aC5zaW4oYSkgKiAob3JiaXRSIC0gNCk7XG4gICAgICBjb25zdCB4MiA9IGN4ICsgTWF0aC5jb3MoYSkgKiAob3JiaXRSICsgNCk7XG4gICAgICBjb25zdCB5MiA9IGN5ICsgTWF0aC5zaW4oYSkgKiAob3JiaXRSICsgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSb3RhdGlvbkF4aXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcG9sZUV4dCA9IHJ5ICsgMzQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAyMTAsIDI1NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSAtIHBvbGVFeHQpO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgcG9sZUV4dCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBOb3J0aCAvIFNvdXRoIHBvbGUgbGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2NSwgMjI0LCAyNTUsIDAuNzgpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdOJywgY3gsIGN5IC0gcG9sZUV4dCAtIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnUycsIGN4LCBjeSArIHBvbGVFeHQgKyAxNCk7XG5cbiAgICAvLyBBbmltYXRlZCBzcGluIGFyYyBhcm91bmQgTm9ydGggYXhpc1xuICAgIGNvbnN0IHNwaW5Db2xvciA9XG4gICAgICBzdGF0ZS5tZXRyaWNzLnNldmVyaXR5ID09PSAnZXh0cmVtZSdcbiAgICAgICAgPyAnI2ZmNTQ3MCdcbiAgICAgICAgOiBzdGF0ZS5tZXRyaWNzLnNldmVyaXR5ID09PSAnZWxldmF0ZWQnXG4gICAgICAgICAgPyAnI2ZmYjg0ZCdcbiAgICAgICAgICA6ICcjMzhlOGZmJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzcGluQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY29uc3QgYXJjWSA9IGN5IC0gcnkgLSAyMDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGFyY1ksIDIyLCA2LCAwLCBNYXRoLlBJICogMC4xNSwgTWF0aC5QSSAqIDEuMjUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFycm93aGVhZCBvbiByaWdodCBzaWRlIG9mIHNwaW4gYXJjXG4gICAgY29uc3QgYXggPSBjeCArIDIyICogTWF0aC5jb3MoTWF0aC5QSSAqIDAuMTUpO1xuICAgIGNvbnN0IGF5ID0gYXJjWSArIDYgKiBNYXRoLnNpbihNYXRoLlBJICogMC4xNSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNwaW5Db2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhheCArIDQsIGF5IC0gMSk7XG4gICAgY3R4LmxpbmVUbyhheCAtIDUsIGF5IC0gNSk7XG4gICAgY3R4LmxpbmVUbyhheCAtIDMsIGF5ICsgNCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0F0bW9zcGhlcmVIYWxvKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBhdG1vUng6IG51bWJlcixcbiAgICBhdG1vUnk6IG51bWJlcixcbiAgICBvY2VhblJ4OiBudW1iZXIsXG4gICAgb2NlYW5SeTogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdHJpcCA9IHN0YXRlLm1ldHJpY3Muc3RyaXBGYWN0b3I7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFRyYW5zZm9ybSBpbnRvIGVsbGlwdGljYWwgc3BhY2UgdG8gZHJhdyBzbW9vdGggcmFkaWFsIGdsb3dcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnNjYWxlKDEsIGF0bW9SeSAvIGF0bW9SeCk7XG5cbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIG9jZWFuUnggKiAwLjgyLCAwLCAwLCBhdG1vUngpO1xuICAgIGlmIChzdHJpcCA+IDAuMykge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNjAsIDIxMCwgMjU1LCAwLjQyKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoMTEwLCAxNzUsIDI1NSwgJHsoMC4yOCAtIHN0cmlwICogMC4xKS50b0ZpeGVkKDIpfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuODIsIGByZ2JhKDI1NSwgOTIsIDEyMiwgJHsoc3RyaXAgKiAwLjIyKS50b0ZpeGVkKDIpfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAyMzIsIDI1NSwgMCknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDIyMCwgMjU1LCAwLjQ1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSg1NiwgMTcwLCAyNTUsIDAuMjIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTcwLCAyNTUsIDApJyk7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgYXRtb1J4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gSWYgcG9sYXIgYXRtb3NwaGVyZSBpcyB0aGlubmluZyAoc3RyaXAgPiAwLjEpLCBjYXJ2ZSBzdWJ0bGUgZGFyayBub3RjaGVzIGF0IHBvbGVzIGFuZCBzdHJlYW0gcGFydGljbGVzIG91dHdhcmRcbiAgICBpZiAoc3RyaXAgPiAwLjA1KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS5lc2NhcGVQYXJ0aWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcCA9IHN0YXRlLmVzY2FwZVBhcnRpY2xlc1tpXTtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKHAuYW5nbGUpICogb2NlYW5SeCAqIHAuZGlzdDtcbiAgICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKHAuYW5nbGUpICogb2NlYW5SeSAqIChwLnBvbGFyID8gcC5kaXN0ICogMC45NiA6IHAuZGlzdCAqIDEuMDUpO1xuICAgICAgICBjb25zdCBmYWRlID0gTWF0aC5tYXgoMCwgMSAtIChwLmRpc3QgLSAxLjAyKSAvIDAuNyk7XG4gICAgICAgIGNvbnN0IGFscGhhID0gcC5hbHBoYSAqIGZhZGUgKiBzdHJpcDtcbiAgICAgICAgaWYgKGFscGhhIDw9IDAuMDIpIGNvbnRpbnVlO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAucG9sYXJcbiAgICAgICAgICA/IGByZ2JhKDI1NSwgMTA4LCAxMzYsICR7YWxwaGEudG9GaXhlZCgyKX0pYFxuICAgICAgICAgIDogYHJnYmEoMTIwLCAyMzYsIDI1NSwgJHthbHBoYS50b0ZpeGVkKDIpfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gcC5zaXplICogMC43O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgY29uc3QgdGFpbExlbiA9IDggKyBzdHJpcCAqIDE2O1xuICAgICAgICBjdHgubGluZVRvKFxuICAgICAgICAgIHB4IC0gTWF0aC5jb3MocC5hbmdsZSkgKiB0YWlsTGVuLFxuICAgICAgICAgIHB5IC0gTWF0aC5zaW4ocC5hbmdsZSkgKiB0YWlsTGVuXG4gICAgICAgICk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T2NlYW5FbnZlbG9wZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgb2NlYW5SeDogbnVtYmVyLFxuICAgIG9jZWFuUnk6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ1bGdlID0gc3RhdGUubWV0cmljcy52aXN1YWxCdWxnZUZhY3RvcjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIE91dGVyIHRyYW5zbHVjZW50IG9jZWFuIHNoZWxsIHZpc2libHkgYnVsZ2luZyBhdCBlcXVhdG9yXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCAtIG9jZWFuUngsIGN5LCBjeCArIG9jZWFuUngsIGN5KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgwLCAxNjgsIDI1NSwgMC43OCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDIwLCAxMjgsIDIzMiwgMC43MiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAyMTIsIDI1NSwgMC44NSknKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIG9jZWFuUngsIG9jZWFuUnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUmltIHNoaW1tZXIgYWxvbmcgdGhlIGVxdWF0b3JpYWwgb2NlYW4gYnVsZ2VcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgYnVsZ2UgPiAwLjI1ID8gJ3JnYmEoMTE1LCAyNDQsIDI1NSwgMC45KScgOiAncmdiYSgxMDAsIDIxMCwgMjU1LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNSArIGJ1bGdlICogMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCBvY2VhblJ4LCBvY2VhblJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHNvbGlkIGNydXN0IHNoYWRvdyBpbnNpZGUgb2NlYW4gZW52ZWxvcGVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg4LCAyNCwgNTIsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCByeCwgcnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nyb3NzU2VjdGlvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcng6IG51bWJlcixcbiAgICByeTogbnVtYmVyLFxuICAgIG9jZWFuUng6IG51bWJlcixcbiAgICBvY2VhblJ5OiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBDbGlwIHRvIG91dGVyIG9jZWFuIGVudmVsb3BlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgb2NlYW5SeCwgb2NlYW5SeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyAxLiBDcnVzdCBsYXllciAodGhpbiBkYXJrIHNsYXRlLWJhc2FsdCBzaGVsbClcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzYzQ5NWMnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIHJ4LCByeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcnVzdCByaW0gaGlnaGxpZ2h0XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YzgyOWUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMi4gTWFudGxlIGxheWVyIChyaWNoIGNyaW1zb24tdG8tbWFnbWEgZ3JhZGllbnQpXG4gICAgY29uc3QgbWFudGxlUnggPSByeCAqIDAuOTI7XG4gICAgY29uc3QgbWFudGxlUnkgPSByeSAqIDAuOTI7XG4gICAgY29uc3QgbWFudGxlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJ4ICogMC40NSwgY3gsIGN5LCBtYW50bGVSeCk7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZjZkMWYnKTtcbiAgICBtYW50bGVHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnI2M5MzQxOCcpO1xuICAgIG1hbnRsZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjNzgxOTFiJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG1hbnRsZUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgbWFudGxlUngsIG1hbnRsZVJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEFuaW1hdGVkIG1hbnRsZSBjb252ZWN0aW9uIGFyY3NcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTc4LCA4NiwgMC4yNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gc3RhdGUubWFudGxlUGhhc2UgKyAoaSAvIDYpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByRmFjdG9yID0gMC43MjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcnggKiByRmFjdG9yLCByeSAqIHJGYWN0b3IsIDAsIGEsIGEgKyAwLjU1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIE91dGVyIENvcmUgKG1vbHRlbiBsdW1pbm91cyBhbWJlci1vcmFuZ2UpXG4gICAgY29uc3Qgb3V0ZXJSeCA9IHJ4ICogMC41MztcbiAgICBjb25zdCBvdXRlclJ5ID0gcnkgKiAwLjUzO1xuICAgIGNvbnN0IG91dGVyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHJ4ICogMC4xNiwgY3gsIGN5LCBvdXRlclJ4KTtcbiAgICBvdXRlckdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZkNDUyJyk7XG4gICAgb3V0ZXJHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCAnI2ZmOTgwMCcpO1xuICAgIG91dGVyR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlODUzMGMnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gb3V0ZXJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIG91dGVyUngsIG91dGVyUnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gNC4gSW5uZXIgQ29yZSAoaW5jYW5kZXNjZW50IHdoaXRlLWdvbGQgc3BoZXJlKVxuICAgIGNvbnN0IGlubmVyUnggPSByeCAqIDAuMjQ7XG4gICAgY29uc3QgaW5uZXJSeSA9IHJ5ICogMC4yNDtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjAzICogTWF0aC5zaW4oc3RhdGUuZWxhcHNlZFRpbWUgKiAyLjUpO1xuICAgIGNvbnN0IGlubmVyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDIsIGN4LCBjeSwgaW5uZXJSeCAqIHB1bHNlKTtcbiAgICBpbm5lckdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZmZmJyk7XG4gICAgaW5uZXJHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAnI2ZmZjViZCcpO1xuICAgIGlubmVyR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNmZmNmNDgnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaW5uZXJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIGlubmVyUnggKiBwdWxzZSwgaW5uZXJSeSAqIHB1bHNlLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSBjcmlzcCBib3VuZGFyeSByaW5ncyBiZXR3ZWVuIGdlb2xvZ2ljYWwgc3RyYXRhXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMzYsIDE5MCwgMC4yNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4yNCwgMC41MywgMC45Ml0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgcnggKiBmcmFjLCByeSAqIGZyYWMsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2xvYmVTdXJmYWNlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHJ5OiBudW1iZXIsXG4gICAgb2NlYW5SeDogbnVtYmVyLFxuICAgIG9jZWFuUnk6IG51bWJlcixcbiAgICBzdGF0ZTogU2ltU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnVsZ2UgPSBzdGF0ZS5tZXRyaWNzLnZpc3VhbEJ1bGdlRmFjdG9yO1xuICAgIGNvbnN0IG9tZWdhID0gc3RhdGUubWV0cmljcy5vbWVnYTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gQ2xpcCB0byBvdXRlciBvY2VhbiBzdXJmYWNlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBjeSwgb2NlYW5SeCwgb2NlYW5SeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyAxLiBEZWVwIG9jZWFuIHNwaGVyZSBzaGFkaW5nXG4gICAgY29uc3Qgc2VhR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGN4IC0gb2NlYW5SeCAqIDAuMjIsXG4gICAgICBjeSAtIG9jZWFuUnkgKiAwLjIyLFxuICAgICAgb2NlYW5SeCAqIDAuMDgsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgb2NlYW5SeCAqIDEuMDhcbiAgICApO1xuICAgIHNlYUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMWU4OGU1Jyk7XG4gICAgc2VhR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwZTRmYTMnKTtcbiAgICBzZWFHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA2MjA0ZCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzZWFHcmFkO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIG9jZWFuUnggLSAyLCBjeSAtIG9jZWFuUnkgLSAyLCBvY2VhblJ4ICogMiArIDQsIG9jZWFuUnkgKiAyICsgNCk7XG5cbiAgICAvLyBTdWJ0bGUgbGF0aXR1ZGUvbG9uZ2l0dWRlIGdyYXRpY3VsZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMjE2LCAyNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAvLyBFcXVhdG9yIGxpbmUgKGJyaWdodGVyKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gb2NlYW5SeCwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBvY2VhblJ4LCBjeSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIFRyb3BpY3MgJiBwb2xhciBjaXJjbGVzXG4gICAgZm9yIChjb25zdCBsYXRGcmFjIG9mIFstMC41NSwgLTAuMjgsIDAuMjgsIDAuNTVdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gb2NlYW5SeCwgY3kgKyBvY2VhblJ5ICogbGF0RnJhYyk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgb2NlYW5SeCwgY3kgKyBvY2VhblJ5ICogbGF0RnJhYyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUm90YXRpbmcgY29udGluZW50cyAob3J0aG9ncmFwaGljIHByb2plY3Rpb24pXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDT05USU5FTlRTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjID0gQ09OVElORU5UU1tpXTtcbiAgICAgIGNvbnN0IGxvbiA9ICgoYy5sb24gKyBzdGF0ZS5zcGluQW5nbGUpICUgKE1hdGguUEkgKiAyKSArIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCByZWxMb24gPSBsb24gPiBNYXRoLlBJID8gbG9uIC0gTWF0aC5QSSAqIDIgOiBsb247XG4gICAgICAvLyBPbmx5IGRyYXcgZnJvbnQgaGVtaXNwaGVyZSAoLVBJLzIgLi4gK1BJLzIpXG4gICAgICBpZiAoTWF0aC5hYnMocmVsTG9uKSA+IE1hdGguUEkgKiAwLjU2KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY29zTGF0ID0gTWF0aC5jb3MoYy5sYXQgKiAxLjE1KTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLnNpbihyZWxMb24pICogY29zTGF0ICogcnggKiAwLjk2O1xuICAgICAgY29uc3QgcHkgPSBjeSAtIE1hdGguc2luKGMubGF0ICogMS4xNSkgKiByeSAqIDAuOTY7XG4gICAgICBjb25zdCBmb3Jlc2hvcnRlbiA9IE1hdGgubWF4KDAuMTYsIE1hdGguY29zKHJlbExvbikpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShweCwgcHkpO1xuICAgICAgY3R4LnJvdGF0ZShjLnJvdCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYy5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIGMucnggKiByeCAqIGZvcmVzaG9ydGVuLCBjLnJ5ICogcnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDMuIEVxdWF0b3JpYWwgQmVsdC1GbG9vZCBiYW5kIChzd2VsbHMgZHJhbWF0aWNhbGx5IGF0ID49IDEuNHgpXG4gICAgaWYgKG9tZWdhID4gMS4xNSkge1xuICAgICAgY29uc3QgZmxvb2RBbHBoYSA9IE1hdGgubWluKDAuNzIsIChvbWVnYSAtIDEuMTUpIC8gMS40KTtcbiAgICAgIGNvbnN0IGJhbmRIYWxmSCA9IG9jZWFuUnkgKiAoMC4wOSArIDAuMTkgKiBNYXRoLm1pbigxLCAob21lZ2EgLSAxLjE1KSAvIDIuMikpO1xuICAgICAgY29uc3QgYmVsdEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3gsIGN5IC0gYmFuZEhhbGZILCBjeCwgY3kgKyBiYW5kSGFsZkgpO1xuICAgICAgYmVsdEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsIDIxMiwgMjU1LCAwKScpO1xuICAgICAgYmVsdEdyYWQuYWRkQ29sb3JTdG9wKDAuMjgsIGByZ2JhKDAsIDIwNiwgMjU1LCAkeyhmbG9vZEFscGhhICogMC44MikudG9GaXhlZCgyKX0pYCk7XG4gICAgICBiZWx0R3JhZC5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSg3NCwgMjQyLCAyNTUsICR7Zmxvb2RBbHBoYS50b0ZpeGVkKDIpfSlgKTtcbiAgICAgIGJlbHRHcmFkLmFkZENvbG9yU3RvcCgwLjcyLCBgcmdiYSgwLCAyMDYsIDI1NSwgJHsoZmxvb2RBbHBoYSAqIDAuODIpLnRvRml4ZWQoMil9KWApO1xuICAgICAgYmVsdEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDIxMiwgMjU1LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJlbHRHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gb2NlYW5SeCwgY3kgLSBiYW5kSGFsZkgsIG9jZWFuUnggKiAyLCBiYW5kSGFsZkggKiAyKTtcbiAgICB9XG5cbiAgICAvLyA0LiBIaWdoLXNwZWVkIENvcmlvbGlzIHdpbmQgc3RyZWFrc1xuICAgIGNvbnN0IHdpbmRBbHBoYUJhc2UgPSBNYXRoLm1pbigwLjY1LCAwLjEyICsgKG9tZWdhIC0gMC41KSAqIDAuMTYpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIxMCwgMjQ4LCAyNTUsICR7d2luZEFscGhhQmFzZS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjIgKyBidWxnZSAqIDEuMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLndpbmRTdHJlYWtzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB3ID0gc3RhdGUud2luZFN0cmVha3NbaV07XG4gICAgICBjb25zdCBsb24gPSAoKHcubG9uICsgc3RhdGUuc3BpbkFuZ2xlKSAlIChNYXRoLlBJICogMikgKyBNYXRoLlBJICogMikgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgcmVsTG9uID0gbG9uID4gTWF0aC5QSSA/IGxvbiAtIE1hdGguUEkgKiAyIDogbG9uO1xuICAgICAgaWYgKE1hdGguYWJzKHJlbExvbikgPiBNYXRoLlBJICogMC40OCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGxhdFkgPSBjeSAtIE1hdGguc2luKHcubGF0ICogMS4xKSAqIG9jZWFuUnkgKiAwLjkyO1xuICAgICAgY29uc3QgY29zTGF0ID0gTWF0aC5jb3Mody5sYXQgKiAxLjEpO1xuICAgICAgY29uc3QgeFN0YXJ0ID0gY3ggKyBNYXRoLnNpbihyZWxMb24pICogY29zTGF0ICogb2NlYW5SeCAqIDAuOTQ7XG4gICAgICBjb25zdCBzcGFuID0gdy5sZW5ndGggKiAoMC42NSArIG9tZWdhICogMC40NSkgKiBvY2VhblJ4ICogMC40OCAqIE1hdGguY29zKHJlbExvbik7XG4gICAgICBjb25zdCBkZWZsZWN0ID0gKHcubGF0ID49IDAgPyAtMSA6IDEpICogc3BhbiAqIDAuMTggKiBNYXRoLm1pbigyLCBvbWVnYSAqIDAuNTUpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHhTdGFydCwgbGF0WSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4U3RhcnQgKyBzcGFuICogMC41LCBsYXRZICsgZGVmbGVjdCAqIDAuNSwgeFN0YXJ0ICsgc3BhbiwgbGF0WSArIGRlZmxlY3QpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIDUuIFN3aXJsaW5nIENvcmlvbGlzIFN0b3JtIFNwaXJhbHMgKENDVyBpbiBOb3J0aCwgQ1cgaW4gU291dGgpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS5zdG9ybXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSBzdGF0ZS5zdG9ybXNbaV07XG4gICAgICBpZiAob21lZ2EgPCBzLm1pbk9tZWdhKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc3RyZW5ndGggPSBNYXRoLm1pbigxLCAob21lZ2EgLSBzLm1pbk9tZWdhICsgMC4zNSkgLyAwLjg1KTtcbiAgICAgIGNvbnN0IGxvbiA9ICgocy5sb24gKyBzdGF0ZS5zcGluQW5nbGUpICUgKE1hdGguUEkgKiAyKSArIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCByZWxMb24gPSBsb24gPiBNYXRoLlBJID8gbG9uIC0gTWF0aC5QSSAqIDIgOiBsb247XG4gICAgICBpZiAoTWF0aC5hYnMocmVsTG9uKSA+IE1hdGguUEkgKiAwLjUpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb3NMYXQgPSBNYXRoLmNvcyhzLmxhdCAqIDEuMTIpO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguc2luKHJlbExvbikgKiBjb3NMYXQgKiBvY2VhblJ4ICogMC45MjtcbiAgICAgIGNvbnN0IHN5ID0gY3kgLSBNYXRoLnNpbihzLmxhdCAqIDEuMTIpICogb2NlYW5SeSAqIDAuOTI7XG4gICAgICBjb25zdCBmb3Jlc2hvcnRlbiA9IE1hdGgubWF4KDAuMzIsIE1hdGguY29zKHJlbExvbikpO1xuICAgICAgY29uc3Qgc3Rvcm1SYWRpdXMgPSAoOSArIG9tZWdhICogNS4yKSAqIHMuc2l6ZSAqICgwLjU1ICsgc3RyZW5ndGggKiAwLjQ1KSAqIChvY2VhblJ4IC8gMTQ1KTtcblxuICAgICAgdGhpcy5kcmF3Q29yaW9saXNTcGlyYWwoXG4gICAgICAgIGN0eCxcbiAgICAgICAgc3gsXG4gICAgICAgIHN5LFxuICAgICAgICBzdG9ybVJhZGl1cyxcbiAgICAgICAgZm9yZXNob3J0ZW4sXG4gICAgICAgIHMucGhhc2UsXG4gICAgICAgIHMuaGVtaXNwaGVyZSxcbiAgICAgICAgb21lZ2EsXG4gICAgICAgIHN0cmVuZ3RoXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDYuIERheSAvIE5pZ2h0IFRlcm1pbmF0b3IgU3dlZXAgJiBUaGVybWFsIFRpbnRcbiAgICB0aGlzLmRyYXdEYXlOaWdodFRlcm1pbmF0b3IoY3R4LCBjeCwgY3ksIG9jZWFuUngsIG9jZWFuUnksIHN0YXRlKTtcblxuICAgIC8vIDcuIENyaXNwIGlubmVyIGF0bW9zcGhlcmUgcmltIGxpZ2h0XG4gICAgY29uc3QgcmltR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIGN4IC0gb2NlYW5SeCAqIDAuMTUsXG4gICAgICBjeSAtIG9jZWFuUnkgKiAwLjE1LFxuICAgICAgb2NlYW5SeCAqIDAuNzIsXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgb2NlYW5SeFxuICAgICk7XG4gICAgcmltR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDIzMiwgMjU1LCAwKScpO1xuICAgIHJpbUdyYWQuYWRkQ29sb3JTdG9wKDAuODQsICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4wOCknKTtcbiAgICByaW1HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMzAsIDI0MCwgMjU1LCAwLjQ4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByaW1HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIG9jZWFuUngsIG9jZWFuUnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvcmlvbGlzU3BpcmFsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgZm9yZXNob3J0ZW46IG51bWJlcixcbiAgICBwaGFzZTogbnVtYmVyLFxuICAgIGhlbWlzcGhlcmU6IDEgfCAtMSxcbiAgICBvbWVnYTogbnVtYmVyLFxuICAgIHN0cmVuZ3RoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgIGN0eC5zY2FsZShmb3Jlc2hvcnRlbiwgMSk7XG5cbiAgICAvLyBTb2Z0IGdsb3dpbmcgY3ljbG9uZSBjbG91ZCBjb3JlXG4gICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCByYWRpdXMgKiAwLjEsIDAsIDAsIHJhZGl1cyAqIDEuMTUpO1xuICAgIGNvbnN0IGNvcmVBbHBoYSA9IE1hdGgubWluKDAuNjgsICgwLjI4ICsgb21lZ2EgKiAwLjExKSAqIHN0cmVuZ3RoKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDI1NSwgMjU1LCAke2NvcmVBbHBoYS50b0ZpeGVkKDIpfSlgKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLjU1LCBgcmdiYSgxNzAsIDIzNiwgMjU1LCAkeyhjb3JlQWxwaGEgKiAwLjU1KS50b0ZpeGVkKDIpfSlgKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNDAsIDIyMCwgMjU1LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHJhZGl1cyAqIDEuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gMyBsb2dhcml0aG1pYyBzcGlyYWwgYXJtcyAobW9yZSB0aWdodGx5IHdvdW5kIGF0IGhpZ2hlciBvbWVnYSlcbiAgICBjb25zdCBhcm1zID0gMztcbiAgICBjb25zdCB0dXJucyA9IDEuMTUgKyBNYXRoLm1pbigxLjEsIG9tZWdhICogMC4yOCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIG9tZWdhID4gMi44XG4gICAgICAgID8gYHJnYmEoMjU1LCAyNDQsIDI0OCwgJHsoMC43MiAqIHN0cmVuZ3RoKS50b0ZpeGVkKDIpfSlgXG4gICAgICAgIDogYHJnYmEoMjM1LCAyNTAsIDI1NSwgJHsoMC42OCAqIHN0cmVuZ3RoKS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgxLjIsIHJhZGl1cyAqIDAuMTEpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcblxuICAgIGZvciAobGV0IGEgPSAwOyBhIDwgYXJtczsgYSsrKSB7XG4gICAgICBjb25zdCBzdGFydEFuZ2xlID0gcGhhc2UgKyAoYSAvIGFybXMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBzdGVwcyA9IDE0O1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gc3RlcHM7IHMrKykge1xuICAgICAgICBjb25zdCB0ID0gcyAvIHN0ZXBzO1xuICAgICAgICBjb25zdCByID0gcmFkaXVzICogKDAuMTQgKyB0ICogMC45Mik7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gc3RhcnRBbmdsZSArIGhlbWlzcGhlcmUgKiB0ICogTWF0aC5QSSAqIHR1cm5zO1xuICAgICAgICBjb25zdCBweCA9IE1hdGguY29zKHRoZXRhKSAqIHI7XG4gICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4odGhldGEpICogcjtcbiAgICAgICAgaWYgKHMgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gVGlnaHQgc3Rvcm0gZXllIGF0ID49IDEuNXhcbiAgICBpZiAob21lZ2EgPj0gMS40NSkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAzMiwgNzIsIDAuNzIpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgTWF0aC5tYXgoMS42LCByYWRpdXMgKiAwLjE0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGF5TmlnaHRUZXJtaW5hdG9yKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBvY2VhblJ4OiBudW1iZXIsXG4gICAgb2NlYW5SeTogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBvbWVnYSA9IHN0YXRlLm1ldHJpY3Mub21lZ2E7XG4gICAgLy8gVGVybWluYXRvciB4LW9mZnNldCBzd2VlcHMgc2ludXNvaWRhbGx5IGFjcm9zcyB0aGUgZ2xvYmVcbiAgICBjb25zdCBzd2VlcCA9IE1hdGguc2luKHN0YXRlLnRlcm1pbmF0b3JQaGFzZSk7XG4gICAgY29uc3QgdGVybVggPSBjeCArIHN3ZWVwICogb2NlYW5SeCAqIDAuNzI7XG5cbiAgICAvLyBOaWdodCBkYXJrbmVzcyBpcyBkZWVwZXN0ICYgc2hhcnBlc3QgYXQgMC41eCAobG9uZyA0OGggZnJlZXppbmcgbmlnaHRzKSwgc29mdGVyL2JsdXJyZWQgYXQgNC4weFxuICAgIGNvbnN0IGNvbnRyYXN0ID0gTWF0aC5tYXgoMC4xNiwgTWF0aC5taW4oMC42MiwgMC41NiAtIChvbWVnYSAtIDAuNSkgKiAwLjExKSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodGVybVggLSBvY2VhblJ4ICogMC4yNSwgY3ksIHRlcm1YICsgb2NlYW5SeCAqIDAuNDUsIGN5KTtcbiAgICBpZiAob21lZ2EgPCAwLjg1KSB7XG4gICAgICAvLyBTbG93LXNwaW4gdGhlcm1hbCBjb250cmFzdDogd2FybSBhbWJlciBzdW4tYmFrZWQgc2lkZSB2cyBpY3kgZGVlcC1pbmRpZ28gbmlnaHQgc2lkZVxuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAxNjgsIDY2LCAwLjI0KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMjU1LCAxMjAsIDYwLCAwLjA1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42MiwgYHJnYmEoMTIsIDI2LCA2OCwgJHsoY29udHJhc3QgKiAwLjcyKS50b0ZpeGVkKDIpfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDUsIDE0LCA0MiwgJHtjb250cmFzdC50b0ZpeGVkKDIpfSlgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjAsIDE2MCwgMC4wNiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNDgsICdyZ2JhKDYsIDE0LCAzNCwgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDQsIDEwLCAyOCwgJHtjb250cmFzdC50b0ZpeGVkKDIpfSlgKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gb2NlYW5SeCAtIDIsIGN5IC0gb2NlYW5SeSAtIDIsIG9jZWFuUnggKiAyICsgNCwgb2NlYW5SeSAqIDIgKyA0KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG9sYXJTdHJpcFdhcm5pbmcoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGF0bW9SeTogbnVtYmVyLFxuICAgIHN0cmlwOiBudW1iZXIsXG4gICAgZWxhcHNlZDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4oZWxhcHNlZCAqIDcuNSk7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigwLjksIChzdHJpcCAtIDAuMjUpICogMS4xICogKDAuNTUgKyAwLjQ1ICogcHVsc2UpKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgNjgsIDEwMiwgJHthbHBoYS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG5cbiAgICAvLyBOb3J0aCAmIFNvdXRoIHBvbGFyIHRoaW5uaW5nIGFsZXJ0IGFyY3NcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3kgLSBhdG1vUnkgKiAwLjg1LCAzMCwgTWF0aC5QSSAqIDEuMTUsIE1hdGguUEkgKiAxLjg1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3kgKyBhdG1vUnkgKiAwLjg1LCAzMCwgTWF0aC5QSSAqIDAuMTUsIE1hdGguUEkgKiAwLjg1KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDExOCwgMTQwLCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ1BPTEFSIEFUTU8gU1RSSVAnLCBjeCArIDMwLCBjeSAtIGF0bW9SeSAtIDE4KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGhlcm1hbFN3aW5nQ2FsbG91dChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcng6IG51bWJlcixcbiAgICByeTogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzd2luZyA9IE1hdGgucm91bmQoc3RhdGUubWV0cmljcy50ZW1wU3dpbmdDKTtcbiAgICBjb25zdCB0eCA9IGN4ICsgcnggKiAwLjYyO1xuICAgIGNvbnN0IHR5ID0gY3kgKyByeSArIDI2O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjb25zdCB0ZXh0ID0gYDQ4SCBTV0lORyAgKyR7c3dpbmd9XHUwMEIwQyAvIC0ke3N3aW5nfVx1MDBCMENgO1xuICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgcGFkWCAqIDI7XG4gICAgY29uc3QgaCA9IDIyO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyLCAyMiwgNDIsIDAuODYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdHggLSB3ICogMC41LCB0eSAtIGggKiAwLjUsIHcsIGgsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkMDdhJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCB0eCwgdHkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDcm9zc1NlY3Rpb25MYWJlbHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJ4OiBudW1iZXIsXG4gICAgcnk6IG51bWJlcixcbiAgICBvY2VhblJ4OiBudW1iZXIsXG4gICAgYXRtb1J4OiBudW1iZXIsXG4gICAgc3RhdGU6IFNpbVN0YXRlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsWCA9IE1hdGgubWF4KDE4LCBjeCAtIGF0bW9SeCAtIDk4KTtcbiAgICBpZiAoY3ggLSBsYWJlbFggPCByeCArIDI2KSByZXR1cm47XG5cbiAgICBjb25zdCBpdGVtczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyB0eDogbnVtYmVyOyB0eTogbnVtYmVyOyBseTogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgICAge1xuICAgICAgICBsYWJlbDogJ0F0bW9zcGhlcmUnLFxuICAgICAgICB0eDogY3ggLSBhdG1vUnggKiAwLjYyLFxuICAgICAgICB0eTogY3kgLSByeSAqIDAuNzIsXG4gICAgICAgIGx5OiBjeSAtIHJ5ICogMC45NixcbiAgICAgICAgY29sb3I6IHN0YXRlLm1ldHJpY3Muc3RyaXBGYWN0b3IgPiAwLjM1ID8gJyNmZjdjOTQnIDogJyM3YWU4ZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IHN0YXRlLm1ldHJpY3Mub21lZ2EgPj0gMS41ID8gJ09jZWFuIEJ1bGdlJyA6ICdPY2VhbiBMYXllcicsXG4gICAgICAgIHR4OiBjeCAtIG9jZWFuUnggKiAwLjksXG4gICAgICAgIHR5OiBjeSAtIHJ5ICogMC4zOCxcbiAgICAgICAgbHk6IGN5IC0gcnkgKiAwLjYyLFxuICAgICAgICBjb2xvcjogJyMzOGQ4ZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdDcnVzdCcsXG4gICAgICAgIHR4OiBjeCAtIHJ4ICogMC45NixcbiAgICAgICAgdHk6IGN5IC0gcnkgKiAwLjE0LFxuICAgICAgICBseTogY3kgLSByeSAqIDAuMyxcbiAgICAgICAgY29sb3I6ICcjOWRiNGNjJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnTWFudGxlJyxcbiAgICAgICAgdHg6IGN4IC0gcnggKiAwLjcyLFxuICAgICAgICB0eTogY3kgKyByeSAqIDAuMDIsXG4gICAgICAgIGx5OiBjeSArIHJ5ICogMC4wMixcbiAgICAgICAgY29sb3I6ICcjZmY4YTViJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnT3V0ZXIgQ29yZScsXG4gICAgICAgIHR4OiBjeCAtIHJ4ICogMC4zOCxcbiAgICAgICAgdHk6IGN5ICsgcnkgKiAwLjIsXG4gICAgICAgIGx5OiBjeSArIHJ5ICogMC4zNixcbiAgICAgICAgY29sb3I6ICcjZmZiODRkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnSW5uZXIgQ29yZScsXG4gICAgICAgIHR4OiBjeCAtIHJ4ICogMC4xMixcbiAgICAgICAgdHk6IGN5ICsgcnkgKiAwLjA4LFxuICAgICAgICBseTogY3kgKyByeSAqIDAuNyxcbiAgICAgICAgY29sb3I6ICcjZmZmMmIwJyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgY29uc3QgdGV4dEFuY2hvclggPSBNYXRoLm1heCg4OCwgbGFiZWxYICsgNzQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBpdGVtcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgaXQgPSBpdGVtc1tpXTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4MCwgMjI0LCAyNTUsIDAuMzgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0ZXh0QW5jaG9yWCArIDYsIGl0Lmx5KTtcbiAgICAgIGN0eC5saW5lVG8oaXQudHggLSAxMCwgaXQubHkpO1xuICAgICAgY3R4LmxpbmVUbyhpdC50eCwgaXQudHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBBbmNob3IgZG90IG9uIHN0cmF0dW1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpdC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaXQudHgsIGl0LnR5LCAyLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIExhYmVsIHRleHQgd2l0aCBkYXJrIHJlYWRhYmlsaXR5IHNoYWRvd1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDEwLCAyNCwgMC44NSknO1xuICAgICAgY3R4LmZpbGxUZXh0KGl0LmxhYmVsLCB0ZXh0QW5jaG9yWCArIDEsIGl0Lmx5ICsgMSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXQuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQoaXQubGFiZWwsIHRleHRBbmNob3JYLCBpdC5seSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHZW9zdGF0aW9uYXJ5U2F0ZWxsaXRlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBvcmJpdFI6IG51bWJlcixcbiAgICByeDogbnVtYmVyLFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBzaG93TGFiZWw6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgLy8gR2Vvc3RhdGlvbmFyeSBzYXRlbGxpdGUgb3JiaXRzIGF0IHRoZSBleGFjdCBzYW1lIGFuZ3VsYXIgdmVsb2NpdHkgYXMgRWFydGghXG4gICAgY29uc3Qgc2F0QW5nbGUgPSAtMC40NSArIHN0YXRlLnNwaW5BbmdsZTtcbiAgICBjb25zdCBzeCA9IGN4ICsgTWF0aC5jb3Moc2F0QW5nbGUpICogb3JiaXRSO1xuICAgIGNvbnN0IHN5ID0gY3kgKyBNYXRoLnNpbihzYXRBbmdsZSkgKiBvcmJpdFI7XG5cbiAgICAvLyBTdWItc2F0ZWxsaXRlIHBvaW50IG9uIEVhcnRoJ3Mgc3VyZmFjZVxuICAgIGNvbnN0IGV4ID0gY3ggKyBNYXRoLmNvcyhzYXRBbmdsZSkgKiByeDtcbiAgICBjb25zdCBleSA9IGN5ICsgTWF0aC5zaW4oc2F0QW5nbGUpICogcnggKiAwLjg4O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBHbG93aW5nIHRlbGVtZXRyeSBsb2NrIGJlYW0gdG8gRWFydGhcbiAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzeCwgc3ksIGV4LCBleSk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC42NSknKTtcbiAgICBiZWFtR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjA0KScpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJlYW1HcmFkO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgY3R4LmxpbmVUbyhleCwgZXkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gRHJhdyBjcmlzcCB2ZWN0b3Igc2F0ZWxsaXRlIG9yaWVudGVkIHJhZGlhbGx5IHRvd2FyZCBFYXJ0aFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgIGN0eC5yb3RhdGUoc2F0QW5nbGUgKyBNYXRoLlBJIC8gMik7XG5cbiAgICAvLyBTb2xhciBwYW5lbHMgKGxlZnQgJiByaWdodCBibHVlIHdpbmdzKVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiNmJlNic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3NGUwZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5maWxsUmVjdCgtMjAsIC0zLjUsIDEzLCA3KTtcbiAgICBjdHguc3Ryb2tlUmVjdCgtMjAsIC0zLjUsIDEzLCA3KTtcbiAgICBjdHguZmlsbFJlY3QoNywgLTMuNSwgMTMsIDcpO1xuICAgIGN0eC5zdHJva2VSZWN0KDcsIC0zLjUsIDEzLCA3KTtcblxuICAgIC8vIFNhdGVsbGl0ZSBidXNcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlNWYyZmYnO1xuICAgIGN0eC5maWxsUmVjdCgtNSwgLTUsIDEwLCAxMCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGU4ZmYnO1xuICAgIGN0eC5zdHJva2VSZWN0KC01LCAtNSwgMTAsIDEwKTtcblxuICAgIC8vIERpc2ggZmFjaW5nIEVhcnRoICgrWSBpbiByb3RhdGVkIGZyYW1lIGlzIGRvd253YXJkIHRvd2FyZCBjZW50ZXIpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmQxNjYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgOCwgNC41LCBNYXRoLlBJICogMS4xNSwgTWF0aC5QSSAqIDEuODUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEJsaW5raW5nIHRlbGVtZXRyeSBiZWFjb25cbiAgICBjb25zdCBibGluayA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4oc3RhdGUuZWxhcHNlZFRpbWUgKiA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTYsIDIzMiwgMjU1LCAke2JsaW5rLnRvRml4ZWQoMil9KWA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgLTgsIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIElubGluZSBhbHRpdHVkZSBwaWxsIGJhZGdlIGJlc2lkZSBzYXRlbGxpdGVcbiAgICBpZiAoc2hvd0xhYmVsKSB7XG4gICAgICBjb25zdCBhbHRTdHIgPSBgR0VPICR7TWF0aC5yb3VuZChzdGF0ZS5tZXRyaWNzLmdlb0FsdGl0dWRlS20pLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpfSBrbWA7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGFsdFN0cikud2lkdGggKyAxMjtcbiAgICAgIGNvbnN0IHRoID0gMTg7XG4gICAgICAvLyBQbGFjZSBiYWRnZSBzbGlnaHRseSBvdXR3YXJkIHNvIGl0IG5ldmVyIGNvdmVycyBFYXJ0aFxuICAgICAgbGV0IGJ4ID0gc3ggKyBNYXRoLmNvcyhzYXRBbmdsZSkgKiAyODtcbiAgICAgIGxldCBieSA9IHN5ICsgTWF0aC5zaW4oc2F0QW5nbGUpICogMjI7XG4gICAgICAvLyBLZWVwIGluc2lkZSB2aWV3cG9ydCBib3VuZHNcbiAgICAgIGJ4ID0gTWF0aC5tYXgodHcgKiAwLjUgKyAxMCwgTWF0aC5taW4odGhpcy53aWR0aCAtIDIxMCAtIHR3ICogMC41LCBieCkpO1xuICAgICAgYnkgPSBNYXRoLm1heCg2NiwgTWF0aC5taW4odGhpcy5oZWlnaHQgLSAxMDgsIGJ5KSk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxNiwgMzQsIDAuODQpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC41MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4IC0gdHcgKiAwLjUsIGJ5IC0gdGggKiAwLjUsIHR3LCB0aCwgNSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5ZWY0ZmYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGFsdFN0ciwgYngsIGJ5ICsgMC41KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2FsZVZpZ25ldHRlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGludGVuc2l0eTogbnVtYmVyLFxuICAgIGVsYXBzZWQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4oZWxhcHNlZCAqIDkpO1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC40MiwgaW50ZW5zaXR5ICogMC40ICogcHVsc2UpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgIE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuMzQsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjY4XG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDU5LCA5MiwgMCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyNTUsIDQ4LCA4NiwgJHthbHBoYS50b0ZpeGVkKDIpfSlgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2FuZGJveEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTYW5kYm94SHVkIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHtcbiAgY2xhbXBPbWVnYSxcbiAgY3JlYXRlSW5pdGlhbFNpbVN0YXRlLFxuICBERUZBVUxUX09NRUdBLFxuICBzdGVwU2ltdWxhdGlvbixcbn0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IFBsYW5ldGFyeVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIFNpbVN0YXRlLCBWaWV3TW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBWSUVXX0NZQ0xFOiBWaWV3TW9kZVtdID0gWydjdXRhd2F5JywgJ2dsb2JlJywgJ2ludGVyaW9yJ107XG5cbmNsYXNzIENvcmlvbGlzRWFydGhBcHAge1xuICBwcml2YXRlIHN0YXRlOiBTaW1TdGF0ZTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogUGxhbmV0YXJ5UmVuZGVyZXI7XG4gIHByaXZhdGUgaHVkOiBTYW5kYm94SHVkO1xuICBwcml2YXRlIGF1ZGlvOiBTYW5kYm94QXVkaW87XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lc3RhbXAgPSAwO1xuICBwcml2YXRlIGRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRPbWVnYSA9IERFRkFVTFRfT01FR0E7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NhbmRib3gtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGlmICghY2FudmFzKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3NhbmRib3gtY2FudmFzIGVsZW1lbnQnKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRlID0gY3JlYXRlSW5pdGlhbFNpbVN0YXRlKCk7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBQbGFuZXRhcnlSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgU2FuZGJveEF1ZGlvKCk7XG4gICAgdGhpcy5odWQgPSBuZXcgU2FuZGJveEh1ZCh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0U2FuZGJveCgpLFxuICAgICAgb25Sb3RhdGlvbklucHV0OiAob21lZ2EpID0+IHtcbiAgICAgICAgdGhpcy5zZXRSb3RhdGlvbihvbWVnYSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2sob21lZ2EpO1xuICAgICAgfSxcbiAgICAgIG9uUHJlc2V0Q2xpY2s6IChvbWVnYSkgPT4ge1xuICAgICAgICB0aGlzLnNldFJvdGF0aW9uKG9tZWdhKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UHJlc2V0Q2hpbWUob21lZ2EpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5lbnN1cmVVbmxvY2tlZCgpO1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9ICF0aGlzLnN0YXRlLnBhdXNlZDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayh0aGlzLnN0YXRlLm9tZWdhKTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9LFxuICAgICAgb25SZXNldDogKCkgPT4ge1xuICAgICAgICB0aGlzLnJlc2V0U2FuZGJveCgpO1xuICAgICAgfSxcbiAgICAgIG9uQ3ljbGVWaWV3OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8uZW5zdXJlVW5sb2NrZWQoKTtcbiAgICAgICAgY29uc3QgaWR4ID0gVklFV19DWUNMRS5pbmRleE9mKHRoaXMuc3RhdGUudmlld01vZGUpO1xuICAgICAgICB0aGlzLnN0YXRlLnZpZXdNb2RlID0gVklFV19DWUNMRVsoaWR4ICsgMSkgJSBWSUVXX0NZQ0xFLmxlbmd0aF07XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2sodGhpcy5zdGF0ZS5vbWVnYSk7XG4gICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kSW5wdXRzKGNhbnZhcyk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuXG4gICAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzXG4gICAgdGhpcy5yZWdpc3RlckdhbWVIYW5kbGUoKTtcblxuICAgIC8vIFN5bmMgaW5pdGlhbCBVSSBhbmQga2ljayBvZmYgNjBmcHMgYW5pbWF0aW9uIGxvb3BcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMuZnJhbWUpO1xuXG4gICAgLy8gRW5zdXJlIGN1c3RvbSBmb250cyBzZXR0bGUgY2xlYW5seSBvbiBjYW52YXMgdGV4dCBvbmNlIHJlYWR5XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICB2b2lkIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cyhjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KTogdm9pZCB7XG4gICAgLy8gQWxsb3cgaG9yaXpvbnRhbCBkcmFnIGRpcmVjdGx5IG9uIHRoZSBjYW52YXMgdG8gZGlhbCBFYXJ0aCdzIHNwaW4gc21vb3RobHlcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5lbnN1cmVVbmxvY2tlZCgpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTYW5kYm94KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdTdGFydE9tZWdhID0gdGhpcy5zdGF0ZS50YXJnZXRPbWVnYTtcbiAgICAgIGNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdBY3RpdmUgfHwgdGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBuZXh0ID0gY2xhbXBPbWVnYSh0aGlzLmRyYWdTdGFydE9tZWdhICsgZHggKiAwLjAwOCk7XG4gICAgICBpZiAoTWF0aC5hYnMobmV4dCAtIHRoaXMuc3RhdGUudGFyZ2V0T21lZ2EpID4gMC4wMSkge1xuICAgICAgICB0aGlzLnN0YXRlLnRhcmdldE9tZWdhID0gbmV4dDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayhuZXh0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB9O1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGV4cGVyaW1lbnRhdGlvblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0U2FuZGJveCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRSb3RhdGlvbih0aGlzLnN0YXRlLnRhcmdldE9tZWdhICsgMC4xKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljayh0aGlzLnN0YXRlLnRhcmdldE9tZWdhKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2V0Um90YXRpb24odGhpcy5zdGF0ZS50YXJnZXRPbWVnYSAtIDAuMSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNsaWRlclRpY2sodGhpcy5zdGF0ZS50YXJnZXRPbWVnYSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAvLyBEb24ndCBoaWphY2sgU3BhY2UgaWYgc2xpZGVyIG9yIGJ1dHRvbiBoYXMgZm9jdXNcbiAgICAgICAgY29uc3QgdGFnID0gKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8udGFnTmFtZTtcbiAgICAgICAgaWYgKHRhZyAhPT0gJ0JVVFRPTicgJiYgdGFnICE9PSAnSU5QVVQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gIXRoaXMuc3RhdGUucGF1c2VkO1xuICAgICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgIHRoaXMucmVzZXRTYW5kYm94KCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MScpIHtcbiAgICAgICAgdGhpcy5zZXRSb3RhdGlvbigwLjUpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQcmVzZXRDaGltZSgwLjUpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDInKSB7XG4gICAgICAgIHRoaXMuc2V0Um90YXRpb24oMS4wKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UHJlc2V0Q2hpbWUoMS4wKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQzJykge1xuICAgICAgICB0aGlzLnNldFJvdGF0aW9uKDIuMCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVByZXNldENoaW1lKDIuMCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0NCcpIHtcbiAgICAgICAgdGhpcy5zZXRSb3RhdGlvbig0LjApO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQcmVzZXRDaGltZSg0LjApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gIH07XG5cbiAgcHVibGljIHN0YXJ0U2FuZGJveCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmVuc3VyZVVubG9ja2VkKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UHJlc2V0Q2hpbWUodGhpcy5zdGF0ZS5vbWVnYSk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Um90YXRpb24ob21lZ2E6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudGFyZ2V0T21lZ2EgPSBjbGFtcE9tZWdhKG9tZWdhKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFNhbmRib3goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5lbnN1cmVVbmxvY2tlZCgpO1xuICAgIHRoaXMuc3RhdGUudGFyZ2V0T21lZ2EgPSBERUZBVUxUX09NRUdBO1xuICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS52aWV3TW9kZSA9ICdjdXRhd2F5JztcbiAgICB0aGlzLmF1ZGlvLnBsYXlQcmVzZXRDaGltZShERUZBVUxUX09NRUdBKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgZnJhbWUgPSAodGltZXN0YW1wOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCByYXdEdCA9ICh0aW1lc3RhbXAgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0aW1lc3RhbXA7XG4gICAgY29uc3QgZHQgPSBOdW1iZXIuaXNGaW5pdGUocmF3RHQpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMC4wNSwgcmF3RHQpKSA6IDEgLyA2MDtcblxuICAgIHN0ZXBTaW11bGF0aW9uKHRoaXMuc3RhdGUsIGR0KTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZUNvbnRpbnVvdXMoXG4gICAgICB0aGlzLnN0YXRlLm9tZWdhLFxuICAgICAgdGhpcy5zdGF0ZS5tZXRyaWNzLnN0cmlwRmFjdG9yLFxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zdGF0ZS5wYXVzZWRcbiAgICApO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc3RhdGUpO1xuXG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmZyYW1lKTtcbiAgfTtcblxuICBwcml2YXRlIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5odWQuc3luYyh0aGlzLnN0YXRlLCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnN0YXRlLnNjcmVlbjtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLm1ldHJpY3Muc3Rvcm1XaW5kS21oKTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLm9tZWdhID0gdGhpcy5zdGF0ZS5vbWVnYTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRhcmdldE9tZWdhID0gdGhpcy5zdGF0ZS50YXJnZXRPbWVnYTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBhdXNlZCA9IHRoaXMuc3RhdGUucGF1c2VkO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUudmlld01vZGUgPSB0aGlzLnN0YXRlLnZpZXdNb2RlO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUubWV0cmljcyA9IHRoaXMuc3RhdGUubWV0cmljcztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgICAgb21lZ2E6IHRoaXMuc3RhdGUub21lZ2EsXG4gICAgICAgIHZpZXdNb2RlOiB0aGlzLnN0YXRlLnZpZXdNb2RlLFxuICAgICAgICBwYXVzZWQ6IHRoaXMuc3RhdGUucGF1c2VkLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnN0YXRlLm1ldHJpY3Muc3Rvcm1XaW5kS21oKSxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIG9tZWdhOiB0aGlzLnN0YXRlLm9tZWdhLFxuICAgICAgICAgIHZpZXdNb2RlOiB0aGlzLnN0YXRlLnZpZXdNb2RlLFxuICAgICAgICAgIHBhdXNlZDogdGhpcy5zdGF0ZS5wYXVzZWQsXG4gICAgICAgIH0sXG4gICAgICAgIG9tZWdhOiB0aGlzLnN0YXRlLm9tZWdhLFxuICAgICAgICB0YXJnZXRPbWVnYTogdGhpcy5zdGF0ZS50YXJnZXRPbWVnYSxcbiAgICAgICAgcGF1c2VkOiB0aGlzLnN0YXRlLnBhdXNlZCxcbiAgICAgICAgdmlld01vZGU6IHRoaXMuc3RhdGUudmlld01vZGUsXG4gICAgICAgIG1ldHJpY3M6IHRoaXMuc3RhdGUubWV0cmljcyxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIHNlY29uZHMpICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzdGVwU2ltdWxhdGlvbih0aGlzLnN0YXRlLCBzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIH0sXG4gICAgICBzZXRSb3RhdGlvbjogKG9tZWdhOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zZXRSb3RhdGlvbihvbWVnYSk7XG4gICAgICAgIC8vIFNuYXAgaW1tZWRpYXRlbHkgd2hlbiBkcml2ZW4gcHJvZ3JhbW1hdGljYWxseSB2aWEgZGVidWcgaGFuZGxlXG4gICAgICAgIHRoaXMuc3RhdGUub21lZ2EgPSB0aGlzLnN0YXRlLnRhcmdldE9tZWdhO1xuICAgICAgICBzdGVwU2ltdWxhdGlvbih0aGlzLnN0YXRlLCAxIC8gNjApO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gICAgICB9LFxuICAgICAgc2V0Vmlld01vZGU6IChtb2RlOiBWaWV3TW9kZSkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnZpZXdNb2RlID0gbW9kZTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc3RhdGUpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRTYW5kYm94KCk7XG4gICAgICB9LFxuICAgICAgcmVzZXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5yZXNldFNhbmRib3goKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBDb3Jpb2xpc0VhcnRoQXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQSxjQUFjO0FBQUEsSUFDZCxZQUFZO0FBQUEsSUFDWixrQkFBa0I7QUFBQTtBQUFBLElBR2xCLGFBQXNDO0FBQUEsSUFDdEMsV0FBNEI7QUFBQSxJQUM1QixZQUFtQztBQUFBLElBQ25DLGFBQThCO0FBQUEsSUFFOUIsbUJBQW1CO0FBQUEsSUFDbkIsZ0JBQWdCO0FBQUEsSUFDaEIsZUFBZTtBQUFBLElBRXZCLGNBQWM7QUFDWixXQUFLLFFBQVEsWUFBWTtBQUFBLFFBQ3ZCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssTUFBTSxRQUFRO0FBQUEsSUFDNUI7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssZUFBZTtBQUNwQixZQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsVUFBSSxDQUFDLFNBQVMsS0FBSyxXQUFXO0FBQzVCLGFBQUssTUFBTSxRQUFRLFNBQVMsRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFVBQUksQ0FBQyxLQUFLLGFBQWE7QUFDckIsYUFBSyxjQUFjO0FBQ25CLGFBQUssS0FBSyxRQUFRO0FBQUEsTUFDcEI7QUFDQSxVQUFJLENBQUMsS0FBSyxtQkFBbUIsS0FBSyxNQUFNLFdBQVcsS0FBSyxNQUFNLFNBQVM7QUFDckUsYUFBSyxvQkFBb0IsS0FBSyxNQUFNLFNBQVMsS0FBSyxNQUFNLE9BQU87QUFBQSxNQUNqRTtBQUFBLElBQ0Y7QUFBQSxJQUVBLE1BQWMsVUFBeUI7QUFDckMsVUFBSTtBQUNGLGNBQU0sTUFBTSxNQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsVUFDaEMsT0FBTztBQUFBLFFBQ1QsQ0FBQztBQUNELFlBQUksSUFBSSxPQUFPLFNBQVMsT0FBTyxHQUFHO0FBQ2hDLGVBQUssWUFBWTtBQUNqQixjQUFJLENBQUMsS0FBSyxNQUFNLFFBQVEsR0FBRztBQUN6QixpQkFBSyxNQUFNLFFBQVEsU0FBUyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxVQUN2RTtBQUFBLFFBQ0Y7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQW9CLEtBQW1CLFNBQXlCO0FBQ3RFLFVBQUk7QUFFRixjQUFNLGFBQWEsSUFBSSxhQUFhO0FBQ3BDLGNBQU0sY0FBYyxJQUFJLGFBQWEsR0FBRyxZQUFZLElBQUksVUFBVTtBQUNsRSxjQUFNLFNBQVMsWUFBWSxlQUFlLENBQUM7QUFDM0MsWUFBSSxLQUFLO0FBQ1QsWUFBSSxLQUFLO0FBQ1QsWUFBSSxLQUFLO0FBQ1QsaUJBQVMsSUFBSSxHQUFHLElBQUksWUFBWSxLQUFLO0FBQ25DLGdCQUFNLFFBQVEsS0FBSyxPQUFPLElBQUksSUFBSTtBQUNsQyxlQUFLLFFBQVEsS0FBSyxRQUFRO0FBQzFCLGVBQUssUUFBUSxLQUFLLFFBQVE7QUFDMUIsZUFBSyxPQUFPLEtBQUssUUFBUTtBQUN6QixpQkFBTyxDQUFDLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLEtBQUssUUFBUSxRQUFRLEdBQUcsQ0FBQztBQUFBLFFBQzNFO0FBRUEsY0FBTSxjQUFjLElBQUksbUJBQW1CO0FBQzNDLG9CQUFZLFNBQVM7QUFDckIsb0JBQVksT0FBTztBQUVuQixjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZUFBTyxPQUFPO0FBQ2QsZUFBTyxVQUFVLFFBQVE7QUFDekIsZUFBTyxFQUFFLFFBQVE7QUFFakIsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixhQUFLLEtBQUssUUFBUTtBQUVsQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsb0JBQVksTUFBTTtBQUdsQixjQUFNLFNBQVMsSUFBSSxpQkFBaUI7QUFDcEMsZUFBTyxPQUFPO0FBQ2QsZUFBTyxVQUFVLFFBQVE7QUFFekIsY0FBTSxlQUFlLElBQUksbUJBQW1CO0FBQzVDLHFCQUFhLE9BQU87QUFDcEIscUJBQWEsVUFBVSxRQUFRO0FBRS9CLGNBQU0sYUFBYSxJQUFJLFdBQVc7QUFDbEMsbUJBQVcsS0FBSyxRQUFRO0FBRXhCLGVBQU8sUUFBUSxZQUFZO0FBQzNCLHFCQUFhLFFBQVEsVUFBVTtBQUMvQixtQkFBVyxRQUFRLE9BQU87QUFDMUIsZUFBTyxNQUFNO0FBRWIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssV0FBVztBQUNoQixhQUFLLFlBQVk7QUFDakIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdPLGlCQUFpQixPQUFlLGFBQXFCLFFBQXVCO0FBQ2pGLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsVUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLFlBQVksQ0FBQyxLQUFLLGNBQWMsQ0FBQyxLQUFLLGNBQWMsQ0FBQyxLQUFLLFdBQVc7QUFDckY7QUFBQSxNQUNGO0FBRUEsWUFBTSxNQUFNLElBQUk7QUFDaEIsVUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLFFBQVEsR0FBRztBQUNuQyxhQUFLLFNBQVMsS0FBSyxnQkFBZ0IsR0FBRyxLQUFLLElBQUk7QUFDL0MsYUFBSyxXQUFXLEtBQUssZ0JBQWdCLEdBQUcsS0FBSyxJQUFJO0FBQ2pEO0FBQUEsTUFDRjtBQUdBLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ3pELFlBQU0saUJBQWlCLFFBQVEsS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQ3RELFlBQU0saUJBQWlCLE1BQU0sT0FBTyxNQUFNLEtBQUssSUFBSSxPQUFPLE1BQU0sT0FBTyxFQUFFLEtBQUssS0FBSyxPQUFPO0FBQzFGLFlBQU0sVUFBVSxNQUFNLE9BQU87QUFFN0IsV0FBSyxTQUFTLEtBQUssZ0JBQWdCLGdCQUFnQixLQUFLLElBQUk7QUFDNUQsV0FBSyxXQUFXLFVBQVUsZ0JBQWdCLGdCQUFnQixLQUFLLElBQUk7QUFDbkUsV0FBSyxXQUFXLEVBQUUsZ0JBQWdCLFNBQVMsS0FBSyxHQUFHO0FBR25ELFlBQU0sbUJBQW1CLGNBQWMsUUFBUSxjQUFjLFFBQVEsT0FBTztBQUM1RSxXQUFLLFdBQVcsS0FBSyxnQkFBZ0Isa0JBQWtCLEtBQUssSUFBSTtBQUNoRSxXQUFLLFVBQVUsVUFBVSxnQkFBZ0IsS0FBSyxjQUFjLElBQUksS0FBSyxJQUFJO0FBR3pFLFlBQU0sWUFBWSxTQUFTO0FBQzNCLFVBQUksYUFBYSxDQUFDLEtBQUssY0FBYztBQUNuQyxhQUFLLG1CQUFtQjtBQUFBLE1BQzFCO0FBQ0EsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVPLGVBQWUsT0FBcUI7QUFDekMsV0FBSyxlQUFlO0FBQ3BCLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxVQUFVLEtBQUssTUFBTTtBQUMzQixVQUFJLENBQUMsT0FBTyxDQUFDLFdBQVcsS0FBSyxNQUFNLFFBQVEsRUFBRztBQUU5QyxZQUFNLFFBQVEsWUFBWSxJQUFJO0FBQzlCLFVBQUksUUFBUSxLQUFLLG1CQUFtQixHQUFJO0FBQ3hDLFdBQUssbUJBQW1CO0FBRXhCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBRTVCLFlBQU0sUUFBUSxPQUFRLFFBQVEsT0FBTyxNQUFPO0FBQzVDLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLE9BQU8sR0FBRztBQUN2QyxVQUFJLFVBQVUsNkJBQTZCLFFBQVEsTUFBTSxNQUFNLEtBQUs7QUFFcEUsV0FBSyxLQUFLLGVBQWUsTUFBTSxHQUFHO0FBQ2xDLFdBQUssS0FBSyw2QkFBNkIsTUFBUSxNQUFNLEtBQUs7QUFFMUQsVUFBSSxRQUFRLElBQUk7QUFDaEIsV0FBSyxRQUFRLE9BQU87QUFDcEIsVUFBSSxNQUFNLEdBQUc7QUFDYixVQUFJLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDckI7QUFBQSxJQUVPLGdCQUFnQixPQUFxQjtBQUMxQyxXQUFLLGVBQWU7QUFDcEIsWUFBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixZQUFNLFVBQVUsS0FBSyxNQUFNO0FBQzNCLFVBQUksQ0FBQyxPQUFPLENBQUMsV0FBVyxLQUFLLE1BQU0sUUFBUSxFQUFHO0FBRTlDLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sV0FBVyxTQUFTLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTTtBQUVoRixPQUFDLEdBQUcsR0FBRyxFQUFFLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDOUIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPLFFBQVEsSUFBSSxhQUFhO0FBQ3BDLFlBQUksVUFBVSxlQUFlLFdBQVcsTUFBTSxNQUFNLE1BQU0sS0FBSztBQUUvRCxhQUFLLEtBQUssZUFBZSxNQUFPLE1BQU0sTUFBTSxLQUFLO0FBQ2pELGFBQUssS0FBSyx3QkFBd0IsUUFBUSxNQUFNLElBQUksTUFBTSxNQUFNLFFBQVEsS0FBSztBQUM3RSxhQUFLLEtBQUssNkJBQTZCLE1BQVEsTUFBTSxNQUFNLFFBQVEsSUFBSTtBQUV2RSxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsT0FBTztBQUNwQixZQUFJLE1BQU0sTUFBTSxNQUFNLEtBQUs7QUFDM0IsWUFBSSxLQUFLLE1BQU0sTUFBTSxRQUFRLElBQUk7QUFBQSxNQUNuQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8scUJBQTJCO0FBQ2hDLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxVQUFVLEtBQUssTUFBTTtBQUMzQixVQUFJLENBQUMsT0FBTyxDQUFDLFdBQVcsS0FBSyxNQUFNLFFBQVEsRUFBRztBQUU5QyxZQUFNLFFBQVEsWUFBWSxJQUFJO0FBQzlCLFVBQUksUUFBUSxLQUFLLGdCQUFnQixLQUFNO0FBQ3ZDLFdBQUssZ0JBQWdCO0FBRXJCLFlBQU0sTUFBTSxJQUFJO0FBRWhCLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sSUFBSSxNQUFNLElBQUk7QUFDcEIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsS0FBSyxDQUFDO0FBQ25DLFlBQUksVUFBVSw2QkFBNkIsS0FBSyxJQUFJLElBQUk7QUFFeEQsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGVBQU8sT0FBTztBQUNkLGVBQU8sVUFBVSxRQUFRO0FBRXpCLGFBQUssS0FBSyxlQUFlLE1BQU8sQ0FBQztBQUNqQyxhQUFLLEtBQUssd0JBQXdCLE1BQU0sSUFBSSxLQUFLO0FBQ2pELGFBQUssS0FBSyw2QkFBNkIsTUFBTyxJQUFJLElBQUk7QUFFdEQsWUFBSSxRQUFRLE1BQU07QUFDbEIsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsWUFBSSxNQUFNLENBQUM7QUFDWCxZQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjs7O0FDcFBBLE1BQU0sY0FBd0M7QUFBQSxJQUM1QyxTQUFTO0FBQUEsSUFDVCxPQUFPO0FBQUEsSUFDUCxVQUFVO0FBQUEsRUFDWjtBQUVPLE1BQU0sYUFBTixNQUFpQjtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLGFBQWE7QUFBQSxJQUNiLGlCQUFpQjtBQUFBLElBRXpCLFlBQVksV0FBeUI7QUFDbkMsV0FBSyxlQUFlLEtBQUssSUFBSSxlQUFlO0FBQzVDLFdBQUssV0FBVyxLQUFLLElBQUksV0FBVztBQUNwQyxXQUFLLGFBQWEsS0FBSyxJQUFJLGFBQWE7QUFDeEMsV0FBSyxjQUFjLEtBQUssSUFBSSxjQUFjO0FBQzFDLFdBQUssWUFBWSxLQUFLLElBQUksWUFBWTtBQUV0QyxXQUFLLFNBQVMsS0FBSyxJQUFJLFNBQVM7QUFDaEMsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBQ2xDLFdBQUssU0FBUyxLQUFLLElBQUksU0FBUztBQUNoQyxXQUFLLFNBQVMsS0FBSyxJQUFJLFNBQVM7QUFDaEMsV0FBSyxZQUFZLEtBQUssSUFBSSxZQUFZO0FBQ3RDLFdBQUssYUFBYSxLQUFLLElBQUksYUFBYTtBQUN4QyxXQUFLLFlBQVksS0FBSyxJQUFJLFlBQVk7QUFDdEMsV0FBSyxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2hDLFdBQUssVUFBVSxLQUFLLElBQUksVUFBVTtBQUNsQyxXQUFLLFVBQVUsS0FBSyxJQUFJLFVBQVU7QUFDbEMsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBRWxDLFdBQUssU0FBUyxLQUFLLElBQUksY0FBYztBQUNyQyxXQUFLLGdCQUFnQixLQUFLLElBQUksZUFBZTtBQUM3QyxXQUFLLFdBQVcsS0FBSyxJQUFJLFdBQVc7QUFDcEMsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVO0FBQ2xDLFdBQUssVUFBVSxLQUFLLElBQUksVUFBVTtBQUNsQyxZQUFNLFdBQVcsS0FBSyxJQUFJLFdBQVc7QUFDckMsWUFBTSxXQUFXLEtBQUssSUFBSSxXQUFXO0FBRXJDLFdBQUssYUFBYSxNQUFNO0FBQUEsUUFDdEIsU0FBUyxpQkFBb0MsZUFBZTtBQUFBLE1BQzlEO0FBR0EsZUFBUyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDeEMsVUFBRSxnQkFBZ0I7QUFDbEIsa0JBQVUsUUFBUTtBQUFBLE1BQ3BCLENBQUM7QUFHRCxXQUFLLE9BQU8saUJBQWlCLFNBQVMsTUFBTTtBQUMxQyxjQUFNLE1BQU0sV0FBVyxLQUFLLE9BQU8sS0FBSztBQUN4QyxZQUFJLE9BQU8sU0FBUyxHQUFHLEdBQUc7QUFDeEIsZUFBSyxpQkFBaUI7QUFDdEIsb0JBQVUsZ0JBQWdCLEdBQUc7QUFBQSxRQUMvQjtBQUFBLE1BQ0YsQ0FBQztBQUdELGlCQUFXLE9BQU8sS0FBSyxZQUFZO0FBQ2pDLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxnQkFBTSxNQUFNLFdBQVcsSUFBSSxRQUFRLFVBQVUsR0FBRztBQUNoRCxjQUFJLE9BQU8sU0FBUyxHQUFHLEdBQUc7QUFDeEIsc0JBQVUsY0FBYyxHQUFHO0FBQUEsVUFDN0I7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sVUFBVSxjQUFjLENBQUM7QUFDdkUsZUFBUyxpQkFBaUIsU0FBUyxNQUFNLFVBQVUsUUFBUSxDQUFDO0FBQzVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNLFVBQVUsWUFBWSxDQUFDO0FBQ3BFLFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNLFVBQVUsYUFBYSxDQUFDO0FBQUEsSUFDdkU7QUFBQSxJQUVRLElBQUksSUFBeUI7QUFDbkMsWUFBTSxLQUFLLFNBQVMsZUFBZSxFQUFFO0FBQ3JDLFVBQUksQ0FBQyxHQUFJLE9BQU0sSUFBSSxNQUFNLGtDQUFrQyxFQUFFLEVBQUU7QUFDL0QsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLEtBQUssT0FBaUIsU0FBd0I7QUFFbkQsVUFBSSxLQUFLLGVBQWUsTUFBTSxRQUFRO0FBQ3BDLGFBQUssYUFBYSxNQUFNO0FBQ3hCLGNBQU0sVUFBVSxNQUFNLFdBQVc7QUFDakMsYUFBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsT0FBTztBQUNyRCxhQUFLLFNBQVMsVUFBVSxPQUFPLFVBQVUsT0FBTztBQUFBLE1BQ2xEO0FBRUEsWUFBTSxJQUFJLE1BQU07QUFHaEIsV0FBSyxXQUFXLFFBQVEsV0FBVyxFQUFFO0FBQ3JDLFdBQUssWUFBWSxjQUFjLEVBQUU7QUFDakMsV0FBSyxVQUFVLGNBQWMsRUFBRTtBQUcvQixXQUFLLE9BQU8sY0FBYyxHQUFHLEVBQUUsZUFBZSxRQUFRLENBQUMsQ0FBQztBQUN4RCxXQUFLLFFBQVEsY0FBYyxxQkFBa0IsRUFBRSxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBR3BFLFlBQU0sT0FBTyxLQUFLLE1BQU0sRUFBRSx1QkFBdUI7QUFDakQsWUFBTSxPQUFPLE9BQU8sSUFBSSxNQUFNO0FBQzlCLFdBQUssT0FBTyxjQUNWLEtBQUssSUFBSSxJQUFJLEtBQUssTUFDZCxHQUFHLElBQUksSUFBSSxPQUFPLEtBQU0sUUFBUSxDQUFDLENBQUMsUUFDbEMsR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUNwQixZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU8sT0FBTyxNQUFNLE1BQU8sR0FBRyxDQUFDO0FBQ25FLFdBQUssT0FBTyxNQUFNLFFBQVEsR0FBRyxPQUFPLFFBQVEsQ0FBQyxDQUFDO0FBRzlDLFdBQUssVUFBVSxjQUFjLEdBQUcsRUFBRSxrQkFBa0IsUUFBUSxDQUFDLENBQUM7QUFDOUQsV0FBSyxXQUFXLGNBQWMsR0FBRyxFQUFFLGtCQUFrQixRQUFRLENBQUMsQ0FBQztBQUUvRCxZQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU8sRUFBRSxvQkFBb0IsTUFBTSxJQUFLLEdBQUcsQ0FBQztBQUM5RSxXQUFLLFVBQVUsTUFBTSxRQUFRLEdBQUcsS0FBSyxRQUFRLENBQUMsQ0FBQztBQUcvQyxXQUFLLE9BQU8sY0FBYyxHQUFHLEtBQUssTUFBTSxFQUFFLGFBQWEsRUFBRSxlQUFlLE9BQU8sQ0FBQztBQUdoRixXQUFLLFFBQVEsY0FBYyxHQUFHLEVBQUUsWUFBWTtBQUM1QyxXQUFLLFFBQVEsY0FDWCxFQUFFLGVBQWUsS0FDYixhQUFhLEVBQUUsWUFBWSxjQUMzQixZQUFZLEVBQUUsa0JBQWtCLFFBQVEsQ0FBQyxDQUFDO0FBQ2hELFdBQUssUUFBUSxVQUFVLE9BQU8sY0FBYyxFQUFFLGVBQWUsRUFBRTtBQUMvRCxZQUFNLFVBQVUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQU0sRUFBRSxlQUFlLE1BQU8sR0FBRyxDQUFDO0FBQ3ZFLFdBQUssUUFBUSxNQUFNLFFBQVEsR0FBRyxRQUFRLFFBQVEsQ0FBQyxDQUFDO0FBQ2hELFdBQUssUUFBUSxVQUFVLE9BQU8sY0FBYyxFQUFFLGFBQWEsU0FBUztBQUdwRSxXQUFLLGNBQWMsY0FBYyxHQUFHLEVBQUUsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN0RCxXQUFLLGNBQWMsUUFBUSxXQUFXLEVBQUU7QUFFeEMsVUFBSSxLQUFLLElBQUksS0FBSyxpQkFBaUIsTUFBTSxXQUFXLElBQUksTUFBTztBQUM3RCxhQUFLLGlCQUFpQixNQUFNO0FBQzVCLGFBQUssT0FBTyxRQUFRLE1BQU0sWUFBWSxRQUFRLENBQUM7QUFBQSxNQUNqRDtBQUdBLGlCQUFXLE9BQU8sS0FBSyxZQUFZO0FBQ2pDLGNBQU0sS0FBSyxXQUFXLElBQUksUUFBUSxVQUFVLEdBQUc7QUFDL0MsWUFBSSxVQUFVLE9BQU8sVUFBVSxLQUFLLElBQUksTUFBTSxjQUFjLEVBQUUsSUFBSSxJQUFJO0FBQUEsTUFDeEU7QUFHQSxXQUFLLFNBQVMsY0FBYyxNQUFNLFNBQVMsU0FBUztBQUNwRCxXQUFLLFNBQVMsVUFBVSxPQUFPLGNBQWMsTUFBTSxNQUFNO0FBQ3pELFdBQUssUUFBUSxjQUFjLFlBQVksTUFBTSxRQUFRO0FBQ3JELFdBQUssUUFBUSxjQUFjLFVBQVUsVUFBVTtBQUMvQyxXQUFLLFFBQVEsVUFBVSxPQUFPLGNBQWMsT0FBTztBQUFBLElBQ3JEO0FBQUEsRUFDRjs7O0FDbkxPLE1BQU0sWUFBWTtBQUNsQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxnQkFBZ0I7QUFFN0IsTUFBTSxrQkFBa0I7QUFDeEIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxtQkFBbUI7QUFDekIsTUFBTSwwQkFBMEI7QUFDaEMsTUFBTSxhQUFhO0FBRVosV0FBUyxXQUFXLE9BQXVCO0FBQ2hELFFBQUksQ0FBQyxPQUFPLFNBQVMsS0FBSyxFQUFHLFFBQU87QUFDcEMsV0FBTyxLQUFLLElBQUksV0FBVyxLQUFLLElBQUksV0FBVyxLQUFLLENBQUM7QUFBQSxFQUN2RDtBQUVPLFdBQVMsa0JBQWtCLFVBQXFDO0FBQ3JFLFVBQU0sUUFBUSxXQUFXLFFBQVE7QUFHakMsVUFBTSxpQkFBaUIsS0FBSztBQUk1QixVQUFNLDBCQUEyQixPQUFPLFFBQVEsUUFBUSxLQUFNO0FBSTlELFVBQU0sb0JBQW9CLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLFFBQVEsUUFBUSxRQUFRLEtBQUssQ0FBQztBQUdqRixVQUFNLE1BQU0sbUJBQW1CO0FBQy9CLFVBQU0sT0FBTyxtQkFBbUIsUUFBUSxRQUFRO0FBQ2hELFVBQU0sb0JBQW9CLE9BQU87QUFDakMsVUFBTSxvQkFBcUIsT0FBTyxNQUFPO0FBR3pDLFVBQU0sY0FBYyx5QkFBeUIsS0FBSyxJQUFJLE9BQU8sS0FBSyxDQUFDO0FBQ25FLFVBQU0sZ0JBQWdCLEtBQUssSUFBSSxNQUFNLGNBQWMsZUFBZTtBQUdsRSxVQUFNLG9CQUFvQjtBQUUxQixVQUFNLGVBQWUsS0FBSyxNQUFNLEtBQUssS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLO0FBSXBFLFVBQU0sYUFBYSxLQUFLLE1BQU8sS0FBSyxLQUFLLElBQUksT0FBTyxDQUFDLElBQUssRUFBRSxJQUFJO0FBR2hFLFVBQU0sY0FBYyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ2hFLFVBQU0sZUFBZSxLQUFLLE1BQU0sTUFBTSxjQUFjLGNBQWMsRUFBRTtBQUdwRSxVQUFNLFlBQVksS0FBSyxJQUFJLElBQUksUUFBUSxPQUFPLEdBQUc7QUFDakQsVUFBTSxpQkFBaUIsWUFBWTtBQUduQyxRQUFJO0FBQ0osUUFBSTtBQUNKLFFBQUk7QUFFSixRQUFJLFFBQVEsTUFBTTtBQUNoQixvQkFBYztBQUNkLG1CQUFhO0FBQ2IsaUJBQVc7QUFBQSxJQUNiLFdBQVcsUUFBUSxNQUFNO0FBQ3ZCLG9CQUFjO0FBQ2QsbUJBQWE7QUFDYixpQkFBVztBQUFBLElBQ2IsV0FBVyxRQUFRLE1BQU07QUFDdkIsb0JBQWM7QUFDZCxtQkFBYTtBQUNiLGlCQUFXO0FBQUEsSUFDYixPQUFPO0FBQ0wsb0JBQWM7QUFDZCxtQkFBYTtBQUNiLGlCQUFXO0FBQUEsSUFDYjtBQUVBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLHNCQUFtQztBQUMxQyxXQUFPO0FBQUEsTUFDTCxFQUFFLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sS0FBSyxVQUFVLEtBQUssWUFBWSxFQUFFO0FBQUEsTUFDN0UsRUFBRSxLQUFLLE9BQU8sS0FBSyxNQUFNLE1BQU0sTUFBTSxPQUFPLEtBQUssVUFBVSxLQUFLLFlBQVksR0FBRztBQUFBLE1BQy9FLEVBQUUsS0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLE1BQU0sT0FBTyxLQUFLLFVBQVUsTUFBTSxZQUFZLEVBQUU7QUFBQSxNQUM3RSxFQUFFLEtBQUssT0FBTyxLQUFLLEtBQUssTUFBTSxLQUFLLE9BQU8sS0FBSyxVQUFVLE1BQU0sWUFBWSxHQUFHO0FBQUEsTUFDOUUsRUFBRSxLQUFLLE1BQU0sS0FBSyxLQUFLLE1BQU0sTUFBTSxPQUFPLEtBQUssVUFBVSxNQUFNLFlBQVksRUFBRTtBQUFBLE1BQzdFLEVBQUUsS0FBSyxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssT0FBTyxLQUFLLFVBQVUsS0FBSyxZQUFZLEdBQUc7QUFBQSxNQUM3RSxFQUFFLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBSyxVQUFVLEtBQUssWUFBWSxFQUFFO0FBQUEsTUFDN0UsRUFBRSxLQUFLLE9BQU8sS0FBSyxNQUFNLE1BQU0sTUFBTSxPQUFPLEtBQUssVUFBVSxLQUFLLFlBQVksR0FBRztBQUFBLE1BQy9FLEVBQUUsS0FBSyxNQUFNLEtBQUssTUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLFVBQVUsS0FBSyxZQUFZLEVBQUU7QUFBQSxJQUM5RTtBQUFBLEVBQ0Y7QUFFQSxXQUFTLCtCQUFpRDtBQUN4RCxVQUFNLE9BQXlCLENBQUM7QUFDaEMsYUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsWUFBTSxRQUFRLElBQUksTUFBTTtBQUN4QixZQUFNLFlBQVksU0FDYixJQUFJLE1BQU0sSUFBSSxDQUFDLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFPLElBQUksT0FBUSxNQUFPLFFBQ2pFLElBQUksTUFBTSxJQUFJLElBQUksS0FBSyxNQUFRLElBQUksT0FBUSxNQUFPO0FBQ3ZELFdBQUssS0FBSztBQUFBLFFBQ1IsT0FBTztBQUFBLFFBQ1AsTUFBTSxPQUFTLElBQUksT0FBUTtBQUFBLFFBQzNCLE9BQU8sT0FBUyxJQUFJLE9BQVE7QUFBQSxRQUM1QixNQUFNLE1BQVEsSUFBSSxPQUFRO0FBQUEsUUFDMUIsT0FBTyxPQUFTLElBQUksT0FBUTtBQUFBLFFBQzVCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRUEsV0FBUywyQkFBeUM7QUFDaEQsVUFBTSxVQUF3QixDQUFDO0FBQy9CLGFBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLFlBQU0sUUFBUyxJQUFJLEtBQU0sSUFBSSxLQUFLO0FBQ2xDLGNBQVEsS0FBSztBQUFBLFFBQ1gsS0FBSztBQUFBLFFBQ0wsS0FBTSxJQUFJLGFBQWMsS0FBSyxLQUFLO0FBQUEsUUFDbEMsUUFBUSxPQUFTLElBQUksT0FBUTtBQUFBLFFBQzdCLE9BQU8sT0FBUyxJQUFJLE9BQVE7QUFBQSxRQUM1QixPQUFPLE9BQVMsSUFBSSxPQUFRO0FBQUEsTUFDOUIsQ0FBQztBQUFBLElBQ0g7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsd0JBQWtDO0FBQ2hELFdBQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFNBQVMsa0JBQWtCLGFBQWE7QUFBQSxNQUN4QyxRQUFRLG9CQUFvQjtBQUFBLE1BQzVCLGlCQUFpQiw2QkFBNkI7QUFBQSxNQUM5QyxhQUFhLHlCQUF5QjtBQUFBLElBQ3hDO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFBZSxPQUFpQixXQUF5QjtBQUN2RSxVQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssU0FBUyxDQUFDO0FBQy9DLFFBQUksTUFBTSxFQUFHO0FBR2IsVUFBTSxPQUFPLE1BQU0sY0FBYyxNQUFNO0FBQ3ZDLFFBQUksS0FBSyxJQUFJLElBQUksSUFBSSxNQUFRO0FBQzNCLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFDakMsWUFBTSxRQUFRLFdBQVcsTUFBTSxRQUFRLE9BQU8sSUFBSTtBQUFBLElBQ3BELE9BQU87QUFDTCxZQUFNLFFBQVEsTUFBTTtBQUFBLElBQ3RCO0FBRUEsVUFBTSxVQUFVLGtCQUFrQixNQUFNLEtBQUs7QUFFN0MsUUFBSSxNQUFNLE9BQVE7QUFFbEIsVUFBTSxlQUFlO0FBR3JCLFVBQU0sYUFBYSxPQUFPLE1BQU07QUFDaEMsVUFBTSxhQUFhLE1BQU0sWUFBWSxhQUFhLE9BQU8sS0FBSyxLQUFLO0FBR25FLFVBQU0sbUJBQW1CLE1BQU0sa0JBQWtCLGFBQWEsT0FBTyxPQUFPLEtBQUssS0FBSztBQUd0RixVQUFNLGVBQWUsTUFBTSxjQUFjLE1BQU0sT0FBTyxPQUFPLE1BQU0sV0FBVyxLQUFLLEtBQUs7QUFHeEYsVUFBTSxnQkFBZ0IsTUFBTSxLQUFLLElBQUksTUFBTSxPQUFPLElBQUk7QUFDdEQsYUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE9BQU8sUUFBUSxLQUFLO0FBQzVDLFlBQU0sSUFBSSxNQUFNLE9BQU8sQ0FBQztBQUN4QixRQUFFLFNBQVMsRUFBRSxRQUFRLGdCQUFnQixLQUFLLEVBQUUsZUFBZSxLQUFLLEtBQUs7QUFFckUsUUFBRSxPQUFPLEVBQUUsTUFBTSxLQUFLLE9BQU8sTUFBTSxVQUFVLEtBQUssS0FBSztBQUFBLElBQ3pEO0FBR0EsVUFBTSxVQUFVLE9BQU8sS0FBSyxJQUFJLE1BQU0sT0FBTyxJQUFJO0FBQ2pELGFBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxZQUFZLFFBQVEsS0FBSztBQUNqRCxZQUFNLElBQUksTUFBTSxZQUFZLENBQUM7QUFDN0IsUUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLFFBQVEsVUFBVSxPQUFPLEtBQUssS0FBSztBQUFBLElBQ3hEO0FBR0EsUUFBSSxNQUFNLFFBQVEsY0FBYyxNQUFNO0FBQ3BDLFlBQU0sUUFBUSxNQUFNLE1BQU0sUUFBUSxjQUFjO0FBQ2hELGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxnQkFBZ0IsUUFBUSxLQUFLO0FBQ3JELGNBQU0sSUFBSSxNQUFNLGdCQUFnQixDQUFDO0FBQ2pDLFVBQUUsUUFBUSxFQUFFLFFBQVEsUUFBUTtBQUM1QixVQUFFLFVBQVUsRUFBRSxRQUFRLE9BQU8sUUFBUSxNQUFNLEVBQUUsUUFBUSxJQUFJLElBQUk7QUFDN0QsWUFBSSxFQUFFLE9BQU8sTUFBTTtBQUNqQixZQUFFLE9BQU8sT0FBUyxJQUFJLE9BQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDcE5BLE1BQU0sYUFBOEI7QUFBQTtBQUFBLElBRWxDLEVBQUUsS0FBSyxLQUFLLEtBQUssTUFBTSxJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssT0FBTyxPQUFPLFVBQVU7QUFBQSxJQUN4RSxFQUFFLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLEtBQUssT0FBTyxVQUFVO0FBQUE7QUFBQSxJQUV4RSxFQUFFLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLE1BQU0sT0FBTyxVQUFVO0FBQUEsSUFDeEUsRUFBRSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxNQUFNLE9BQU8sVUFBVTtBQUFBO0FBQUEsSUFFekUsRUFBRSxLQUFLLEtBQUssS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxPQUFPLE9BQU8sVUFBVTtBQUFBLElBQ3hFLEVBQUUsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssTUFBTSxPQUFPLFVBQVU7QUFBQTtBQUFBLElBRXpFLEVBQUUsS0FBSyxLQUFLLEtBQUssTUFBTSxJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssR0FBRyxPQUFPLFVBQVU7QUFBQSxJQUNwRSxFQUFFLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLEdBQUcsT0FBTyxVQUFVO0FBQUEsRUFDdkU7QUFFTyxNQUFNLG9CQUFOLE1BQXdCO0FBQUEsSUFDckI7QUFBQSxJQUNBO0FBQUEsSUFDQSxRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxNQUFNO0FBQUEsSUFDTixVQUFtQztBQUFBLElBQ25DLFdBQVc7QUFBQSxJQUNYLFFBQW1CLENBQUM7QUFBQSxJQUU1QixZQUFZLFFBQTJCO0FBQ3JDLFdBQUssU0FBUztBQUNkLFlBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsS0FBSztBQUNSLGNBQU0sSUFBSSxNQUFNLHdDQUF3QztBQUFBLE1BQzFEO0FBQ0EsV0FBSyxNQUFNO0FBR1gsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkLEdBQUssSUFBSSxPQUFRLE1BQVE7QUFBQSxVQUN6QixHQUFLLElBQUksT0FBUSxNQUFRO0FBQUEsVUFDekIsR0FBRyxNQUFRLElBQUksS0FBTSxLQUFNO0FBQUEsVUFDM0IsT0FBUSxJQUFJLFFBQVMsS0FBSyxLQUFLO0FBQUEsVUFDL0IsT0FBTyxNQUFRLElBQUksS0FBTSxLQUFNO0FBQUEsUUFDakMsQ0FBQztBQUFBLE1BQ0g7QUFHQSxZQUFNLE1BQU0sSUFBSSxNQUFNO0FBQ3RCLFVBQUksU0FBUyxNQUFNO0FBQ2pCLGFBQUssVUFBVTtBQUNmLGFBQUssV0FBVztBQUFBLE1BQ2xCO0FBQ0EsVUFBSSxNQUFNO0FBQUEsSUFDWjtBQUFBLElBRU8sT0FBTyxPQUFlLFFBQXNCO0FBQ2pELFdBQUssUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSyxDQUFDO0FBQzVDLFdBQUssU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sTUFBTSxDQUFDO0FBQzlDLFdBQUssTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ25ELFdBQUssT0FBTyxRQUFRLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ3BELFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ3RELFdBQUssT0FBTyxNQUFNLFFBQVEsR0FBRyxLQUFLLEtBQUs7QUFDdkMsV0FBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLEtBQUssTUFBTTtBQUFBLElBQzNDO0FBQUEsSUFFTyxPQUFPLE9BQXVCO0FBQ25DLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSztBQUNULFVBQUksTUFBTSxLQUFLLEtBQUssS0FBSyxHQUFHO0FBRzVCLFdBQUssYUFBYSxLQUFLLEtBQUs7QUFHNUIsWUFBTSxZQUFZLE1BQU0sV0FBVztBQUNuQyxZQUFNLFlBQVksS0FBSyxRQUFRLE9BQU8sS0FBSyxTQUFTO0FBQ3BELFlBQU0sZUFBZSxZQUFhLFlBQVksTUFBTSxNQUFPO0FBQzNELFlBQU0sYUFBYSxZQUFhLFlBQVksS0FBSyxLQUFNO0FBQ3ZELFlBQU0sZ0JBQWdCLFlBQWEsWUFBWSxLQUFLLEtBQU07QUFFMUQsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxZQUFZO0FBQ3RELFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsYUFBYSxhQUFhO0FBQ3JFLFVBQUksS0FBSyxTQUFTO0FBQ2xCLFVBQUksS0FBSyxhQUFhLFNBQVM7QUFHL0IsVUFBSSxDQUFDLFdBQVc7QUFDZCxhQUFLLEtBQUssUUFBUTtBQUNsQixhQUFLLEtBQUssU0FBUztBQUFBLE1BQ3JCO0FBR0EsVUFBSSxNQUFNLFFBQVEsaUJBQWlCLFFBQVMsQ0FBQyxNQUFNLFFBQVE7QUFDekQsY0FBTSxNQUFNLE1BQU0sUUFBUSxpQkFBaUI7QUFDM0MsY0FBTSxJQUFJLE1BQU0sY0FBYztBQUM5QixlQUFPLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksT0FBTztBQUN4RCxlQUFPLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksT0FBTztBQUFBLE1BQzFEO0FBR0EsWUFBTSxjQUFjLEtBQUssSUFBSSxRQUFRLE1BQU07QUFDM0MsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLGNBQWMsS0FBSyxDQUFDO0FBRTdELFlBQU0sUUFBUSxNQUFNLFFBQVE7QUFFNUIsWUFBTSxLQUFLLFNBQVMsSUFBSSxPQUFPO0FBQy9CLFlBQU0sS0FBSyxTQUFTLElBQUksT0FBTztBQUcvQixZQUFNLFVBQVUsTUFBTSxRQUFRLFFBQVE7QUFDdEMsWUFBTSxVQUFVLE1BQU0sUUFBUSxRQUFRO0FBR3RDLFlBQU0sUUFBUSxNQUFNLFFBQVE7QUFDNUIsWUFBTSxTQUFTLFdBQVcsT0FBTyxPQUFPLFFBQVEsTUFBTTtBQUN0RCxZQUFNLFNBQVMsV0FBVyxPQUFPLE9BQU87QUFJeEMsWUFBTSxZQUFZLEtBQUssSUFBSSxTQUFTLE1BQU0sU0FBUyxJQUFJO0FBQ3ZELFlBQU0sWUFBWSxLQUFLLElBQUksWUFBWSxJQUFJLEtBQUssSUFBSSxVQUFVLElBQUksUUFBUSxJQUFJLENBQUM7QUFFL0UsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLE1BQU0sUUFBUSxnQkFBZ0IsVUFBVSxRQUFRLE1BQU0sQ0FBQztBQUNoRyxZQUFNLFNBQVMsWUFBWSxVQUFVLEtBQUssSUFBSSxJQUFJLFlBQVksU0FBUztBQUV2RSxXQUFLLDJCQUEyQixLQUFLLElBQUksSUFBSSxRQUFRLEtBQUs7QUFHMUQsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLO0FBRzVDLFdBQUssbUJBQW1CLEtBQUssSUFBSSxJQUFJLFFBQVEsUUFBUSxTQUFTLFNBQVMsS0FBSztBQUc1RSxXQUFLLGtCQUFrQixLQUFLLElBQUksSUFBSSxTQUFTLFNBQVMsSUFBSSxJQUFJLEtBQUs7QUFHbkUsVUFBSSxNQUFNLGFBQWEsV0FBVztBQUVoQyxZQUFJLEtBQUs7QUFDVCxZQUFJLFVBQVU7QUFDZCxZQUFJLEtBQUssS0FBSyxHQUFHLEtBQUssVUFBVSxJQUFJLFVBQVUsS0FBSyxVQUFVLE1BQU0sQ0FBQztBQUNwRSxZQUFJLEtBQUs7QUFDVCxhQUFLLGlCQUFpQixLQUFLLElBQUksSUFBSSxJQUFJLElBQUksU0FBUyxTQUFTLEtBQUs7QUFDbEUsWUFBSSxRQUFRO0FBR1osWUFBSSxLQUFLO0FBQ1QsWUFBSSxVQUFVO0FBQ2QsWUFBSSxLQUFLLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJLFVBQVUsS0FBSyxVQUFVLE1BQU0sQ0FBQztBQUMvRSxZQUFJLEtBQUs7QUFDVCxhQUFLLGlCQUFpQixLQUFLLElBQUksSUFBSSxJQUFJLElBQUksU0FBUyxTQUFTLEtBQUs7QUFDbEUsWUFBSSxRQUFRO0FBR1osWUFBSSxLQUFLO0FBQ1QsY0FBTSxXQUFXLElBQUkscUJBQXFCLElBQUksS0FBSyxTQUFTLElBQUksS0FBSyxPQUFPO0FBQzVFLGlCQUFTLGFBQWEsR0FBRywyQkFBMkI7QUFDcEQsaUJBQVMsYUFBYSxLQUFLLDBCQUEwQjtBQUNyRCxpQkFBUyxhQUFhLEdBQUcsMkJBQTJCO0FBQ3BELFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksS0FBSyxPQUFPO0FBQzNCLFlBQUksT0FBTyxJQUFJLEtBQUssT0FBTztBQUMzQixZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFBQSxNQUNkLFdBQVcsTUFBTSxhQUFhLFNBQVM7QUFDckMsYUFBSyxpQkFBaUIsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLFNBQVMsU0FBUyxLQUFLO0FBQUEsTUFDcEUsT0FBTztBQUNMLGFBQUssaUJBQWlCLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxTQUFTLFNBQVMsS0FBSztBQUFBLE1BQ3BFO0FBR0EsVUFBSSxRQUFRLE1BQU07QUFDaEIsYUFBSyxzQkFBc0IsS0FBSyxJQUFJLElBQUksUUFBUSxPQUFPLE1BQU0sV0FBVztBQUFBLE1BQzFFO0FBR0EsVUFBSSxNQUFNLFFBQVEsUUFBUSxRQUFRLFdBQVc7QUFDM0MsYUFBSyx3QkFBd0IsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLEtBQUs7QUFBQSxNQUN6RDtBQUdBLFVBQUksYUFBYSxNQUFNLGFBQWEsV0FBVyxVQUFVLE9BQU8sVUFBVSxLQUFLO0FBQzdFLGFBQUssdUJBQXVCLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxTQUFTLFFBQVEsS0FBSztBQUFBLE1BQ3pFO0FBR0EsV0FBSywyQkFBMkIsS0FBSyxJQUFJLElBQUksUUFBUSxJQUFJLE9BQU8sU0FBUztBQUd6RSxVQUFJLE1BQU0sUUFBUSxpQkFBaUIsTUFBTTtBQUN2QyxhQUFLLGlCQUFpQixLQUFLLE1BQU0sUUFBUSxnQkFBZ0IsTUFBTSxXQUFXO0FBQUEsTUFDNUU7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxhQUFhLEtBQStCLE9BQXVCO0FBRXpFLFlBQU0sU0FBUyxJQUFJO0FBQUEsUUFDakIsS0FBSyxRQUFRO0FBQUEsUUFDYixLQUFLLFNBQVM7QUFBQSxRQUNkO0FBQUEsUUFDQSxLQUFLLFFBQVE7QUFBQSxRQUNiLEtBQUssU0FBUztBQUFBLFFBQ2QsS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLE1BQU0sSUFBSTtBQUFBLE1BQ3RDO0FBQ0EsYUFBTyxhQUFhLEdBQUcsU0FBUztBQUNoQyxhQUFPLGFBQWEsTUFBTSxTQUFTO0FBQ25DLGFBQU8sYUFBYSxHQUFHLFNBQVM7QUFDaEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsS0FBSyxPQUFPLEtBQUssTUFBTTtBQUcxQyxVQUFJLEtBQUssWUFBWSxLQUFLLFNBQVM7QUFDakMsY0FBTSxNQUFNLEtBQUs7QUFDakIsY0FBTSxXQUFXLElBQUksUUFBUSxJQUFJO0FBQ2pDLGNBQU0sWUFBWSxLQUFLLFFBQVEsS0FBSztBQUNwQyxZQUFJLFFBQVEsS0FBSztBQUNqQixZQUFJLFFBQVEsS0FBSztBQUNqQixZQUFJLEtBQUs7QUFDVCxZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVksVUFBVTtBQUN4QixrQkFBUSxLQUFLLFFBQVE7QUFDckIsZ0JBQU0sS0FBSyxTQUFTLFNBQVM7QUFBQSxRQUMvQixPQUFPO0FBQ0wsa0JBQVEsS0FBSyxTQUFTO0FBQ3RCLGdCQUFNLEtBQUssUUFBUSxTQUFTO0FBQUEsUUFDOUI7QUFDQSxZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxVQUFVLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSztBQUN2QyxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsWUFBTSxJQUFJLE1BQU07QUFDaEIsVUFBSSxLQUFLO0FBQ1QsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLO0FBQzFDLGNBQU0sSUFBSSxLQUFLLE1BQU0sQ0FBQztBQUN0QixjQUFNLFVBQVUsT0FBTyxPQUFPLEtBQUssSUFBSSxJQUFJLEVBQUUsUUFBUSxFQUFFLEtBQUs7QUFDNUQsWUFBSSxZQUFZLHdCQUF3QixPQUFPLFVBQVUsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN6RSxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksRUFBRSxJQUFJLEtBQUssT0FBTyxFQUFFLElBQUksS0FBSyxRQUFRLEVBQUUsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2hFLFlBQUksS0FBSztBQUFBLE1BQ1g7QUFDQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSwyQkFDTixLQUNBLElBQ0EsSUFDQSxRQUNBLE9BQ007QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQ0YsTUFBTSxRQUFRLGFBQWEsWUFDdkIsOEJBQ0E7QUFDTixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksSUFBSSxRQUFRLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdEMsVUFBSSxPQUFPO0FBR1gsVUFBSSxZQUFZLENBQUMsQ0FBQztBQUNsQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sSUFBSyxJQUFJLEtBQU0sS0FBSyxLQUFLO0FBQy9CLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDLEtBQUssU0FBUztBQUN4QyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQyxLQUFLLFNBQVM7QUFDeEMsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLENBQUMsS0FBSyxTQUFTO0FBQ3hDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDLEtBQUssU0FBUztBQUN4QyxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxFQUFFO0FBQ2pCLFlBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGlCQUNOLEtBQ0EsSUFDQSxJQUNBLElBQ0EsT0FDTTtBQUNOLFVBQUksS0FBSztBQUNULFlBQU0sVUFBVSxLQUFLO0FBQ3JCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksS0FBSyxPQUFPO0FBQzNCLFVBQUksT0FBTyxJQUFJLEtBQUssT0FBTztBQUMzQixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVksQ0FBQyxDQUFDO0FBR2xCLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUN0QyxVQUFJLFNBQVMsS0FBSyxJQUFJLEtBQUssVUFBVSxFQUFFO0FBR3ZDLFlBQU0sWUFDSixNQUFNLFFBQVEsYUFBYSxZQUN2QixZQUNBLE1BQU0sUUFBUSxhQUFhLGFBQ3pCLFlBQ0E7QUFDUixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sT0FBTyxLQUFLLEtBQUs7QUFDdkIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLElBQUksTUFBTSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUM5RCxVQUFJLE9BQU87QUFHWCxZQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSTtBQUM1QyxZQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSTtBQUM3QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLENBQUM7QUFDekIsVUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLENBQUM7QUFDekIsVUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLENBQUM7QUFDekIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxLQUFLO0FBQ1QsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsbUJBQ04sS0FDQSxJQUNBLElBQ0EsUUFDQSxRQUNBLFNBQ0EsU0FDQSxPQUNNO0FBQ04sWUFBTSxRQUFRLE1BQU0sUUFBUTtBQUU1QixVQUFJLEtBQUs7QUFFVCxVQUFJLFVBQVUsSUFBSSxFQUFFO0FBQ3BCLFVBQUksTUFBTSxHQUFHLFNBQVMsTUFBTTtBQUU1QixZQUFNLE9BQU8sSUFBSSxxQkFBcUIsR0FBRyxHQUFHLFVBQVUsTUFBTSxHQUFHLEdBQUcsTUFBTTtBQUN4RSxVQUFJLFFBQVEsS0FBSztBQUNmLGFBQUssYUFBYSxHQUFHLDBCQUEwQjtBQUMvQyxhQUFLLGFBQWEsTUFBTSx3QkFBd0IsT0FBTyxRQUFRLEtBQUssUUFBUSxDQUFDLENBQUMsR0FBRztBQUNqRixhQUFLLGFBQWEsTUFBTSx1QkFBdUIsUUFBUSxNQUFNLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDMUUsYUFBSyxhQUFhLEdBQUcsdUJBQXVCO0FBQUEsTUFDOUMsT0FBTztBQUNMLGFBQUssYUFBYSxHQUFHLDBCQUEwQjtBQUMvQyxhQUFLLGFBQWEsS0FBSywwQkFBMEI7QUFDakQsYUFBSyxhQUFhLEdBQUcsdUJBQXVCO0FBQUEsTUFDOUM7QUFFQSxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLEdBQUcsR0FBRyxRQUFRLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDcEMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxRQUFRO0FBR1osVUFBSSxRQUFRLE1BQU07QUFDaEIsWUFBSSxLQUFLO0FBQ1QsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxnQkFBZ0IsUUFBUSxLQUFLO0FBQ3JELGdCQUFNLElBQUksTUFBTSxnQkFBZ0IsQ0FBQztBQUNqQyxnQkFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJLFVBQVUsRUFBRTtBQUNoRCxnQkFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJLFdBQVcsRUFBRSxRQUFRLEVBQUUsT0FBTyxPQUFPLEVBQUUsT0FBTztBQUNsRixnQkFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssRUFBRSxPQUFPLFFBQVEsR0FBRztBQUNsRCxnQkFBTSxRQUFRLEVBQUUsUUFBUSxPQUFPO0FBQy9CLGNBQUksU0FBUyxLQUFNO0FBRW5CLGNBQUksY0FBYyxFQUFFLFFBQ2hCLHVCQUF1QixNQUFNLFFBQVEsQ0FBQyxDQUFDLE1BQ3ZDLHVCQUF1QixNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQzNDLGNBQUksWUFBWSxFQUFFLE9BQU87QUFDekIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLElBQUksRUFBRTtBQUNqQixnQkFBTSxVQUFVLElBQUksUUFBUTtBQUM1QixjQUFJO0FBQUEsWUFDRixLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSTtBQUFBLFlBQ3pCLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQUEsVUFDM0I7QUFDQSxjQUFJLE9BQU87QUFBQSxRQUNiO0FBQ0EsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUNOLEtBQ0EsSUFDQSxJQUNBLFNBQ0EsU0FDQSxJQUNBLElBQ0EsT0FDTTtBQUNOLFlBQU0sUUFBUSxNQUFNLFFBQVE7QUFDNUIsVUFBSSxLQUFLO0FBRVQsWUFBTSxPQUFPLElBQUkscUJBQXFCLEtBQUssU0FBUyxJQUFJLEtBQUssU0FBUyxFQUFFO0FBQ3hFLFdBQUssYUFBYSxHQUFHLHlCQUF5QjtBQUM5QyxXQUFLLGFBQWEsS0FBSywwQkFBMEI7QUFDakQsV0FBSyxhQUFhLEdBQUcseUJBQXlCO0FBRTlDLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLFNBQVMsU0FBUyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkQsVUFBSSxLQUFLO0FBR1QsVUFBSSxjQUNGLFFBQVEsT0FBTyw2QkFBNkI7QUFDOUMsVUFBSSxZQUFZLE1BQU0sUUFBUTtBQUM5QixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLFNBQVMsU0FBUyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkQsVUFBSSxPQUFPO0FBR1gsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsaUJBQ04sS0FDQSxJQUNBLElBQ0EsSUFDQSxJQUNBLFNBQ0EsU0FDQSxPQUNNO0FBQ04sVUFBSSxLQUFLO0FBR1QsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLElBQUksSUFBSSxTQUFTLFNBQVMsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZELFVBQUksS0FBSztBQUdULFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsVUFBSSxLQUFLO0FBR1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsVUFBSSxPQUFPO0FBR1gsWUFBTSxXQUFXLEtBQUs7QUFDdEIsWUFBTSxXQUFXLEtBQUs7QUFDdEIsWUFBTSxhQUFhLElBQUkscUJBQXFCLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLFFBQVE7QUFDL0UsaUJBQVcsYUFBYSxHQUFHLFNBQVM7QUFDcEMsaUJBQVcsYUFBYSxNQUFNLFNBQVM7QUFDdkMsaUJBQVcsYUFBYSxHQUFHLFNBQVM7QUFDcEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksUUFBUSxJQUFJLElBQUksVUFBVSxVQUFVLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6RCxVQUFJLEtBQUs7QUFHVCxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sSUFBSSxNQUFNLGNBQWUsSUFBSSxJQUFLLEtBQUssS0FBSztBQUNsRCxjQUFNLFVBQVU7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxRQUFRLElBQUksSUFBSSxLQUFLLFNBQVMsS0FBSyxTQUFTLEdBQUcsR0FBRyxJQUFJLElBQUk7QUFDOUQsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUNBLFVBQUksUUFBUTtBQUdaLFlBQU0sVUFBVSxLQUFLO0FBQ3JCLFlBQU0sVUFBVSxLQUFLO0FBQ3JCLFlBQU0sWUFBWSxJQUFJLHFCQUFxQixJQUFJLElBQUksS0FBSyxNQUFNLElBQUksSUFBSSxPQUFPO0FBQzdFLGdCQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLGdCQUFVLGFBQWEsTUFBTSxTQUFTO0FBQ3RDLGdCQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLFNBQVMsU0FBUyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkQsVUFBSSxLQUFLO0FBR1QsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxRQUFRLElBQUksT0FBTyxLQUFLLElBQUksTUFBTSxjQUFjLEdBQUc7QUFDekQsWUFBTSxZQUFZLElBQUkscUJBQXFCLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxVQUFVLEtBQUs7QUFDN0UsZ0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsZ0JBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsZ0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksUUFBUSxJQUFJLElBQUksVUFBVSxPQUFPLFVBQVUsT0FBTyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkUsVUFBSSxLQUFLO0FBR1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixpQkFBVyxRQUFRLENBQUMsTUFBTSxNQUFNLElBQUksR0FBRztBQUNyQyxZQUFJLFVBQVU7QUFDZCxZQUFJLFFBQVEsSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNELFlBQUksT0FBTztBQUFBLE1BQ2I7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxpQkFDTixLQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsU0FDQSxTQUNBLE9BQ007QUFDTixZQUFNLFFBQVEsTUFBTSxRQUFRO0FBQzVCLFlBQU0sUUFBUSxNQUFNLFFBQVE7QUFFNUIsVUFBSSxLQUFLO0FBRVQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLElBQUksSUFBSSxTQUFTLFNBQVMsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZELFVBQUksS0FBSztBQUdULFlBQU0sVUFBVSxJQUFJO0FBQUEsUUFDbEIsS0FBSyxVQUFVO0FBQUEsUUFDZixLQUFLLFVBQVU7QUFBQSxRQUNmLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVTtBQUFBLE1BQ1o7QUFDQSxjQUFRLGFBQWEsR0FBRyxTQUFTO0FBQ2pDLGNBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsY0FBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEtBQUssVUFBVSxHQUFHLEtBQUssVUFBVSxHQUFHLFVBQVUsSUFBSSxHQUFHLFVBQVUsSUFBSSxDQUFDO0FBR2pGLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFFaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssU0FBUyxFQUFFO0FBQzNCLFVBQUksT0FBTyxLQUFLLFNBQVMsRUFBRTtBQUMzQixVQUFJLE9BQU87QUFFWCxpQkFBVyxXQUFXLENBQUMsT0FBTyxPQUFPLE1BQU0sSUFBSSxHQUFHO0FBQ2hELFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxLQUFLLFNBQVMsS0FBSyxVQUFVLE9BQU87QUFDL0MsWUFBSSxPQUFPLEtBQUssU0FBUyxLQUFLLFVBQVUsT0FBTztBQUMvQyxZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxXQUFXLFFBQVEsS0FBSztBQUMxQyxjQUFNLElBQUksV0FBVyxDQUFDO0FBQ3RCLGNBQU0sUUFBUSxFQUFFLE1BQU0sTUFBTSxjQUFjLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSztBQUNuRixjQUFNLFNBQVMsTUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUVuRCxZQUFJLEtBQUssSUFBSSxNQUFNLElBQUksS0FBSyxLQUFLLEtBQU07QUFFdkMsY0FBTSxTQUFTLEtBQUssSUFBSSxFQUFFLE1BQU0sSUFBSTtBQUNwQyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLFNBQVMsS0FBSztBQUNqRCxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksRUFBRSxNQUFNLElBQUksSUFBSSxLQUFLO0FBQzlDLGNBQU0sY0FBYyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTSxDQUFDO0FBRW5ELFlBQUksS0FBSztBQUNULFlBQUksVUFBVSxJQUFJLEVBQUU7QUFDcEIsWUFBSSxPQUFPLEVBQUUsR0FBRztBQUNoQixZQUFJLFlBQVksRUFBRTtBQUNsQixZQUFJLFVBQVU7QUFDZCxZQUFJLFFBQVEsR0FBRyxHQUFHLEVBQUUsS0FBSyxLQUFLLGFBQWEsRUFBRSxLQUFLLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZFLFlBQUksS0FBSztBQUNULFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxVQUFJLFFBQVEsTUFBTTtBQUNoQixjQUFNLGFBQWEsS0FBSyxJQUFJLE9BQU8sUUFBUSxRQUFRLEdBQUc7QUFDdEQsY0FBTSxZQUFZLFdBQVcsT0FBTyxPQUFPLEtBQUssSUFBSSxJQUFJLFFBQVEsUUFBUSxHQUFHO0FBQzNFLGNBQU0sV0FBVyxJQUFJLHFCQUFxQixJQUFJLEtBQUssV0FBVyxJQUFJLEtBQUssU0FBUztBQUNoRixpQkFBUyxhQUFhLEdBQUcsc0JBQXNCO0FBQy9DLGlCQUFTLGFBQWEsTUFBTSxzQkFBc0IsYUFBYSxNQUFNLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDbEYsaUJBQVMsYUFBYSxLQUFLLHNCQUFzQixXQUFXLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDekUsaUJBQVMsYUFBYSxNQUFNLHNCQUFzQixhQUFhLE1BQU0sUUFBUSxDQUFDLENBQUMsR0FBRztBQUNsRixpQkFBUyxhQUFhLEdBQUcsc0JBQXNCO0FBQy9DLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsS0FBSyxTQUFTLEtBQUssV0FBVyxVQUFVLEdBQUcsWUFBWSxDQUFDO0FBQUEsTUFDdkU7QUFHQSxZQUFNLGdCQUFnQixLQUFLLElBQUksTUFBTSxRQUFRLFFBQVEsT0FBTyxJQUFJO0FBQ2hFLFVBQUksY0FBYyx1QkFBdUIsY0FBYyxRQUFRLENBQUMsQ0FBQztBQUNqRSxVQUFJLFlBQVksTUFBTSxRQUFRO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxZQUFZLFFBQVEsS0FBSztBQUNqRCxjQUFNLElBQUksTUFBTSxZQUFZLENBQUM7QUFDN0IsY0FBTSxRQUFRLEVBQUUsTUFBTSxNQUFNLGNBQWMsS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLO0FBQ25GLGNBQU0sU0FBUyxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ25ELFlBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxLQUFLLEtBQUssS0FBTTtBQUV2QyxjQUFNLE9BQU8sS0FBSyxLQUFLLElBQUksRUFBRSxNQUFNLEdBQUcsSUFBSSxVQUFVO0FBQ3BELGNBQU0sU0FBUyxLQUFLLElBQUksRUFBRSxNQUFNLEdBQUc7QUFDbkMsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxTQUFTLFVBQVU7QUFDMUQsY0FBTSxPQUFPLEVBQUUsVUFBVSxPQUFPLFFBQVEsUUFBUSxVQUFVLE9BQU8sS0FBSyxJQUFJLE1BQU07QUFDaEYsY0FBTSxXQUFXLEVBQUUsT0FBTyxJQUFJLEtBQUssS0FBSyxPQUFPLE9BQU8sS0FBSyxJQUFJLEdBQUcsUUFBUSxJQUFJO0FBRTlFLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxRQUFRLElBQUk7QUFDdkIsWUFBSSxpQkFBaUIsU0FBUyxPQUFPLEtBQUssT0FBTyxVQUFVLEtBQUssU0FBUyxNQUFNLE9BQU8sT0FBTztBQUM3RixZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE9BQU8sUUFBUSxLQUFLO0FBQzVDLGNBQU0sSUFBSSxNQUFNLE9BQU8sQ0FBQztBQUN4QixZQUFJLFFBQVEsRUFBRSxTQUFVO0FBRXhCLGNBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxRQUFRLEVBQUUsV0FBVyxRQUFRLElBQUk7QUFDL0QsY0FBTSxRQUFRLEVBQUUsTUFBTSxNQUFNLGNBQWMsS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLE1BQU0sS0FBSyxLQUFLO0FBQ25GLGNBQU0sU0FBUyxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ25ELFlBQUksS0FBSyxJQUFJLE1BQU0sSUFBSSxLQUFLLEtBQUssSUFBSztBQUV0QyxjQUFNLFNBQVMsS0FBSyxJQUFJLEVBQUUsTUFBTSxJQUFJO0FBQ3BDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUksU0FBUyxVQUFVO0FBQ3RELGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxFQUFFLE1BQU0sSUFBSSxJQUFJLFVBQVU7QUFDbkQsY0FBTSxjQUFjLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLENBQUM7QUFDbkQsY0FBTSxlQUFlLElBQUksUUFBUSxPQUFPLEVBQUUsUUFBUSxPQUFPLFdBQVcsU0FBUyxVQUFVO0FBRXZGLGFBQUs7QUFBQSxVQUNIO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsRUFBRTtBQUFBLFVBQ0YsRUFBRTtBQUFBLFVBQ0Y7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLHVCQUF1QixLQUFLLElBQUksSUFBSSxTQUFTLFNBQVMsS0FBSztBQUdoRSxZQUFNLFVBQVUsSUFBSTtBQUFBLFFBQ2xCLEtBQUssVUFBVTtBQUFBLFFBQ2YsS0FBSyxVQUFVO0FBQUEsUUFDZixVQUFVO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUNBLGNBQVEsYUFBYSxHQUFHLHVCQUF1QjtBQUMvQyxjQUFRLGFBQWEsTUFBTSwwQkFBMEI7QUFDckQsY0FBUSxhQUFhLEdBQUcsMkJBQTJCO0FBQ25ELFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsSUFBSSxJQUFJLFNBQVMsU0FBUyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkQsVUFBSSxLQUFLO0FBRVQsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsbUJBQ04sS0FDQSxHQUNBLEdBQ0EsUUFDQSxhQUNBLE9BQ0EsWUFDQSxPQUNBLFVBQ007QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ2xCLFVBQUksTUFBTSxhQUFhLENBQUM7QUFHeEIsWUFBTSxPQUFPLElBQUkscUJBQXFCLEdBQUcsR0FBRyxTQUFTLEtBQUssR0FBRyxHQUFHLFNBQVMsSUFBSTtBQUM3RSxZQUFNLFlBQVksS0FBSyxJQUFJLE9BQU8sT0FBTyxRQUFRLFFBQVEsUUFBUTtBQUNqRSxXQUFLLGFBQWEsR0FBRyx1QkFBdUIsVUFBVSxRQUFRLENBQUMsQ0FBQyxHQUFHO0FBQ25FLFdBQUssYUFBYSxNQUFNLHdCQUF3QixZQUFZLE1BQU0sUUFBUSxDQUFDLENBQUMsR0FBRztBQUMvRSxXQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxHQUFHLEdBQUcsU0FBUyxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDM0MsVUFBSSxLQUFLO0FBR1QsWUFBTSxPQUFPO0FBQ2IsWUFBTSxRQUFRLE9BQU8sS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQy9DLFVBQUksY0FDRixRQUFRLE1BQ0osd0JBQXdCLE9BQU8sVUFBVSxRQUFRLENBQUMsQ0FBQyxNQUNuRCx3QkFBd0IsT0FBTyxVQUFVLFFBQVEsQ0FBQyxDQUFDO0FBQ3pELFVBQUksWUFBWSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDM0MsVUFBSSxVQUFVO0FBRWQsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsY0FBTSxhQUFhLFFBQVMsSUFBSSxPQUFRLEtBQUssS0FBSztBQUNsRCxZQUFJLFVBQVU7QUFDZCxjQUFNLFFBQVE7QUFDZCxpQkFBUyxJQUFJLEdBQUcsS0FBSyxPQUFPLEtBQUs7QUFDL0IsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZ0JBQU0sSUFBSSxVQUFVLE9BQU8sSUFBSTtBQUMvQixnQkFBTSxRQUFRLGFBQWEsYUFBYSxJQUFJLEtBQUssS0FBSztBQUN0RCxnQkFBTSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDN0IsZ0JBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQzdCLGNBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxjQUN6QixLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsUUFDeEI7QUFDQSxZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsVUFBSSxTQUFTLE1BQU07QUFDakIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxJQUFJLEtBQUssU0FBUyxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMxRCxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsdUJBQ04sS0FDQSxJQUNBLElBQ0EsU0FDQSxTQUNBLE9BQ007QUFDTixZQUFNLFFBQVEsTUFBTSxRQUFRO0FBRTVCLFlBQU0sUUFBUSxLQUFLLElBQUksTUFBTSxlQUFlO0FBQzVDLFlBQU0sUUFBUSxLQUFLLFFBQVEsVUFBVTtBQUdyQyxZQUFNLFdBQVcsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sUUFBUSxRQUFRLE9BQU8sSUFBSSxDQUFDO0FBRTNFLFVBQUksS0FBSztBQUNULFlBQU0sT0FBTyxJQUFJLHFCQUFxQixRQUFRLFVBQVUsTUFBTSxJQUFJLFFBQVEsVUFBVSxNQUFNLEVBQUU7QUFDNUYsVUFBSSxRQUFRLE1BQU07QUFFaEIsYUFBSyxhQUFhLEdBQUcsMEJBQTBCO0FBQy9DLGFBQUssYUFBYSxNQUFNLDBCQUEwQjtBQUNsRCxhQUFLLGFBQWEsTUFBTSxxQkFBcUIsV0FBVyxNQUFNLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDM0UsYUFBSyxhQUFhLEdBQUcsbUJBQW1CLFNBQVMsUUFBUSxDQUFDLENBQUMsR0FBRztBQUFBLE1BQ2hFLE9BQU87QUFDTCxhQUFLLGFBQWEsR0FBRywyQkFBMkI7QUFDaEQsYUFBSyxhQUFhLE1BQU0sb0JBQW9CO0FBQzVDLGFBQUssYUFBYSxHQUFHLG1CQUFtQixTQUFTLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFBQSxNQUNoRTtBQUNBLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsS0FBSyxVQUFVLEdBQUcsS0FBSyxVQUFVLEdBQUcsVUFBVSxJQUFJLEdBQUcsVUFBVSxJQUFJLENBQUM7QUFDakYsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsc0JBQ04sS0FDQSxJQUNBLElBQ0EsUUFDQSxPQUNBLFNBQ007QUFDTixZQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUc7QUFDaEQsWUFBTSxRQUFRLEtBQUssSUFBSSxNQUFNLFFBQVEsUUFBUSxPQUFPLE9BQU8sT0FBTyxNQUFNO0FBQ3hFLFVBQUksS0FBSztBQUNULFVBQUksY0FBYyxzQkFBc0IsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN4RCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFHdEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLElBQUksS0FBSyxTQUFTLE1BQU0sSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUNsRSxVQUFJLE9BQU87QUFFWCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxLQUFLLFNBQVMsTUFBTSxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ2xFLFVBQUksT0FBTztBQUVYLFVBQUksWUFBWSxDQUFDLENBQUM7QUFDbEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZLHVCQUF1QixNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQ3ZELFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsb0JBQW9CLEtBQUssSUFBSSxLQUFLLFNBQVMsRUFBRTtBQUMxRCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSx3QkFDTixLQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsT0FDTTtBQUNOLFlBQU0sUUFBUSxLQUFLLE1BQU0sTUFBTSxRQUFRLFVBQVU7QUFDakQsWUFBTSxLQUFLLEtBQUssS0FBSztBQUNyQixZQUFNLEtBQUssS0FBSyxLQUFLO0FBRXJCLFVBQUksS0FBSztBQUNULFVBQUksT0FBTztBQUNYLFlBQU0sT0FBTyxlQUFlLEtBQUssWUFBUyxLQUFLO0FBQy9DLFlBQU0sT0FBTztBQUNiLFlBQU0sSUFBSSxJQUFJLFlBQVksSUFBSSxFQUFFLFFBQVEsT0FBTztBQUMvQyxZQUFNLElBQUk7QUFFVixVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixXQUFLLFVBQVUsS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsQ0FBQztBQUN2RCxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsTUFBTSxJQUFJLEtBQUssR0FBRztBQUMvQixVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSx1QkFDTixLQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsU0FDQSxRQUNBLE9BQ007QUFDTixZQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksS0FBSyxTQUFTLEVBQUU7QUFDNUMsVUFBSSxLQUFLLFNBQVMsS0FBSyxHQUFJO0FBRTNCLFlBQU0sUUFBcUY7QUFBQSxRQUN6RjtBQUFBLFVBQ0UsT0FBTztBQUFBLFVBQ1AsSUFBSSxLQUFLLFNBQVM7QUFBQSxVQUNsQixJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLE9BQU8sTUFBTSxRQUFRLGNBQWMsT0FBTyxZQUFZO0FBQUEsUUFDeEQ7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPLE1BQU0sUUFBUSxTQUFTLE1BQU0sZ0JBQWdCO0FBQUEsVUFDcEQsSUFBSSxLQUFLLFVBQVU7QUFBQSxVQUNuQixJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLE9BQU87QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFVBQ0UsT0FBTztBQUFBLFVBQ1AsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDZCxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsT0FBTztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDZCxPQUFPO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxVQUNFLE9BQU87QUFBQSxVQUNQLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDZCxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLE9BQU87QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFVBQ0UsT0FBTztBQUFBLFVBQ1AsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNkLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDZCxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2QsT0FBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUVuQixZQUFNLGNBQWMsS0FBSyxJQUFJLElBQUksU0FBUyxFQUFFO0FBRTVDLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxRQUFRLEtBQUs7QUFDckMsY0FBTSxLQUFLLE1BQU0sQ0FBQztBQUNsQixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxjQUFjLEdBQUcsR0FBRyxFQUFFO0FBQ2pDLFlBQUksT0FBTyxHQUFHLEtBQUssSUFBSSxHQUFHLEVBQUU7QUFDNUIsWUFBSSxPQUFPLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFDdkIsWUFBSSxPQUFPO0FBR1gsWUFBSSxZQUFZLEdBQUc7QUFDbkIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3pDLFlBQUksS0FBSztBQUdULFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsR0FBRyxPQUFPLGNBQWMsR0FBRyxHQUFHLEtBQUssQ0FBQztBQUNqRCxZQUFJLFlBQVksR0FBRztBQUNuQixZQUFJLFNBQVMsR0FBRyxPQUFPLGFBQWEsR0FBRyxFQUFFO0FBQUEsTUFDM0M7QUFDQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSwyQkFDTixLQUNBLElBQ0EsSUFDQSxRQUNBLElBQ0EsT0FDQSxXQUNNO0FBRU4sWUFBTSxXQUFXLFFBQVEsTUFBTTtBQUMvQixZQUFNLEtBQUssS0FBSyxLQUFLLElBQUksUUFBUSxJQUFJO0FBQ3JDLFlBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxRQUFRLElBQUk7QUFHckMsWUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUNyQyxZQUFNLEtBQUssS0FBSyxLQUFLLElBQUksUUFBUSxJQUFJLEtBQUs7QUFFMUMsVUFBSSxLQUFLO0FBRVQsWUFBTSxXQUFXLElBQUkscUJBQXFCLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDeEQsZUFBUyxhQUFhLEdBQUcsMEJBQTBCO0FBQ25ELGVBQVMsYUFBYSxHQUFHLDBCQUEwQjtBQUNuRCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsVUFBSSxPQUFPLElBQUksRUFBRTtBQUNqQixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVksQ0FBQyxDQUFDO0FBR2xCLFVBQUksS0FBSztBQUNULFVBQUksVUFBVSxJQUFJLEVBQUU7QUFDcEIsVUFBSSxPQUFPLFdBQVcsS0FBSyxLQUFLLENBQUM7QUFHakMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEtBQUssTUFBTSxJQUFJLENBQUM7QUFDN0IsVUFBSSxXQUFXLEtBQUssTUFBTSxJQUFJLENBQUM7QUFDL0IsVUFBSSxTQUFTLEdBQUcsTUFBTSxJQUFJLENBQUM7QUFDM0IsVUFBSSxXQUFXLEdBQUcsTUFBTSxJQUFJLENBQUM7QUFHN0IsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQzNCLFVBQUksY0FBYztBQUNsQixVQUFJLFdBQVcsSUFBSSxJQUFJLElBQUksRUFBRTtBQUc3QixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUNqRCxVQUFJLE9BQU87QUFHWCxZQUFNLFFBQVEsT0FBTyxPQUFPLEtBQUssSUFBSSxNQUFNLGNBQWMsQ0FBQztBQUMxRCxVQUFJLFlBQVksc0JBQXNCLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFDdEQsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLEdBQUcsSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbEMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxRQUFRO0FBR1osVUFBSSxXQUFXO0FBQ2IsY0FBTSxTQUFTLE9BQU8sS0FBSyxNQUFNLE1BQU0sUUFBUSxhQUFhLEVBQUUsZUFBZSxPQUFPLENBQUM7QUFDckYsWUFBSSxPQUFPO0FBQ1gsY0FBTSxLQUFLLElBQUksWUFBWSxNQUFNLEVBQUUsUUFBUTtBQUMzQyxjQUFNLEtBQUs7QUFFWCxZQUFJLEtBQUssS0FBSyxLQUFLLElBQUksUUFBUSxJQUFJO0FBQ25DLFlBQUksS0FBSyxLQUFLLEtBQUssSUFBSSxRQUFRLElBQUk7QUFFbkMsYUFBSyxLQUFLLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxNQUFNLEtBQUssS0FBSyxFQUFFLENBQUM7QUFDdEUsYUFBSyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxTQUFTLEtBQUssRUFBRSxDQUFDO0FBRWpELFlBQUksWUFBWTtBQUNoQixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLGFBQUssVUFBVSxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUksSUFBSSxDQUFDO0FBQzNELFlBQUksS0FBSztBQUNULFlBQUksT0FBTztBQUVYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxlQUFlO0FBQ25CLFlBQUksU0FBUyxRQUFRLElBQUksS0FBSyxHQUFHO0FBQUEsTUFDbkM7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxpQkFDTixLQUNBLFdBQ0EsU0FDTTtBQUNOLFlBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLFVBQVUsQ0FBQztBQUNoRCxZQUFNLFFBQVEsS0FBSyxJQUFJLE1BQU0sWUFBWSxNQUFNLEtBQUs7QUFDcEQsVUFBSSxLQUFLO0FBQ1QsWUFBTSxPQUFPLElBQUk7QUFBQSxRQUNmLEtBQUssUUFBUTtBQUFBLFFBQ2IsS0FBSyxTQUFTO0FBQUEsUUFDZCxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssTUFBTSxJQUFJO0FBQUEsUUFDcEMsS0FBSyxRQUFRO0FBQUEsUUFDYixLQUFLLFNBQVM7QUFBQSxRQUNkLEtBQUssSUFBSSxLQUFLLE9BQU8sS0FBSyxNQUFNLElBQUk7QUFBQSxNQUN0QztBQUNBLFdBQUssYUFBYSxHQUFHLHNCQUFzQjtBQUMzQyxXQUFLLGFBQWEsR0FBRyxxQkFBcUIsTUFBTSxRQUFRLENBQUMsQ0FBQyxHQUFHO0FBQzdELFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEtBQUssT0FBTyxLQUFLLE1BQU07QUFDMUMsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsVUFDTixLQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDTTtBQUNOLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLEdBQUcsQ0FBQztBQUNuQixVQUFJLE9BQU8sSUFBSSxJQUFJLEdBQUcsQ0FBQztBQUN2QixVQUFJLGlCQUFpQixJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQzNDLFVBQUksT0FBTyxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDM0IsVUFBSSxpQkFBaUIsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLElBQUksR0FBRyxJQUFJLENBQUM7QUFDbkQsVUFBSSxPQUFPLElBQUksR0FBRyxJQUFJLENBQUM7QUFDdkIsVUFBSSxpQkFBaUIsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLElBQUksQ0FBQztBQUMzQyxVQUFJLE9BQU8sR0FBRyxJQUFJLENBQUM7QUFDbkIsVUFBSSxpQkFBaUIsR0FBRyxHQUFHLElBQUksR0FBRyxDQUFDO0FBQ25DLFVBQUksVUFBVTtBQUFBLElBQ2hCO0FBQUEsRUFDRjs7O0FDcGtDQSxNQUFNLGFBQXlCLENBQUMsV0FBVyxTQUFTLFVBQVU7QUFFOUQsTUFBTSxtQkFBTixNQUF1QjtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFFBQVE7QUFBQSxJQUNSLGdCQUFnQjtBQUFBLElBQ2hCLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLGlCQUFpQjtBQUFBLElBRXpCLGNBQWM7QUFDWixZQUFNLFNBQVMsU0FBUyxlQUFlLGdCQUFnQjtBQUN2RCxVQUFJLENBQUMsUUFBUTtBQUNYLGNBQU0sSUFBSSxNQUFNLGlDQUFpQztBQUFBLE1BQ25EO0FBRUEsV0FBSyxRQUFRLHNCQUFzQjtBQUNuQyxXQUFLLFdBQVcsSUFBSSxrQkFBa0IsTUFBTTtBQUM1QyxXQUFLLFFBQVEsSUFBSSxhQUFhO0FBQzlCLFdBQUssTUFBTSxJQUFJLFdBQVc7QUFBQSxRQUN4QixTQUFTLE1BQU0sS0FBSyxhQUFhO0FBQUEsUUFDakMsaUJBQWlCLENBQUMsVUFBVTtBQUMxQixlQUFLLFlBQVksS0FBSztBQUN0QixlQUFLLE1BQU0sZUFBZSxLQUFLO0FBQUEsUUFDakM7QUFBQSxRQUNBLGVBQWUsQ0FBQyxVQUFVO0FBQ3hCLGVBQUssWUFBWSxLQUFLO0FBQ3RCLGVBQUssTUFBTSxnQkFBZ0IsS0FBSztBQUFBLFFBQ2xDO0FBQUEsUUFDQSxlQUFlLE1BQU07QUFDbkIsZUFBSyxNQUFNLGVBQWU7QUFDMUIsZUFBSyxNQUFNLFNBQVMsQ0FBQyxLQUFLLE1BQU07QUFDaEMsZUFBSyxNQUFNLGVBQWUsS0FBSyxNQUFNLEtBQUs7QUFDMUMsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUFBLFFBQ0EsU0FBUyxNQUFNO0FBQ2IsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxRQUNBLGFBQWEsTUFBTTtBQUNqQixlQUFLLE1BQU0sZUFBZTtBQUMxQixnQkFBTSxNQUFNLFdBQVcsUUFBUSxLQUFLLE1BQU0sUUFBUTtBQUNsRCxlQUFLLE1BQU0sV0FBVyxZQUFZLE1BQU0sS0FBSyxXQUFXLE1BQU07QUFDOUQsZUFBSyxNQUFNLGVBQWUsS0FBSyxNQUFNLEtBQUs7QUFDMUMsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUFBLFFBQ0EsY0FBYyxNQUFNO0FBQ2xCLGVBQUssTUFBTSxXQUFXO0FBQ3RCLGVBQUssUUFBUTtBQUFBLFFBQ2Y7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFdBQVcsTUFBTTtBQUN0QixXQUFLLGFBQWE7QUFDbEIsYUFBTyxpQkFBaUIsVUFBVSxLQUFLLFlBQVk7QUFHbkQsV0FBSyxtQkFBbUI7QUFHeEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxnQkFBZ0IsWUFBWSxJQUFJO0FBQ3JDLFdBQUssUUFBUSxzQkFBc0IsS0FBSyxLQUFLO0FBRzdDLFVBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGFBQUssU0FBUyxNQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ25DLGVBQUssU0FBUyxPQUFPLEtBQUssS0FBSztBQUFBLFFBQ2pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsV0FBVyxRQUFpQztBQUVsRCxhQUFPLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUM1QyxhQUFLLE1BQU0sZUFBZTtBQUMxQixZQUFJLEtBQUssTUFBTSxXQUFXLFNBQVM7QUFDakMsZUFBSyxhQUFhO0FBQ2xCO0FBQUEsUUFDRjtBQUNBLGFBQUssYUFBYTtBQUNsQixhQUFLLGFBQWEsRUFBRTtBQUNwQixhQUFLLGlCQUFpQixLQUFLLE1BQU07QUFDakMsZUFBTyxrQkFBa0IsRUFBRSxTQUFTO0FBQUEsTUFDdEMsQ0FBQztBQUVELGFBQU8saUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQzVDLFlBQUksQ0FBQyxLQUFLLGNBQWMsS0FBSyxNQUFNLFdBQVcsVUFBVztBQUN6RCxjQUFNLEtBQUssRUFBRSxVQUFVLEtBQUs7QUFDNUIsY0FBTSxPQUFPLFdBQVcsS0FBSyxpQkFBaUIsS0FBSyxJQUFLO0FBQ3hELFlBQUksS0FBSyxJQUFJLE9BQU8sS0FBSyxNQUFNLFdBQVcsSUFBSSxNQUFNO0FBQ2xELGVBQUssTUFBTSxjQUFjO0FBQ3pCLGVBQUssTUFBTSxlQUFlLElBQUk7QUFBQSxRQUNoQztBQUFBLE1BQ0YsQ0FBQztBQUVELFlBQU0sVUFBVSxNQUFNO0FBQ3BCLGFBQUssYUFBYTtBQUFBLE1BQ3BCO0FBQ0EsYUFBTyxpQkFBaUIsYUFBYSxPQUFPO0FBQzVDLGFBQU8saUJBQWlCLGlCQUFpQixPQUFPO0FBR2hELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFlBQUksS0FBSyxNQUFNLFdBQVcsU0FBUztBQUNqQyxjQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQzVDLGNBQUUsZUFBZTtBQUNqQixpQkFBSyxhQUFhO0FBQUEsVUFDcEI7QUFDQTtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEVBQUUsU0FBUyxnQkFBZ0IsRUFBRSxTQUFTLFFBQVE7QUFDaEQsWUFBRSxlQUFlO0FBQ2pCLGVBQUssWUFBWSxLQUFLLE1BQU0sY0FBYyxHQUFHO0FBQzdDLGVBQUssTUFBTSxlQUFlLEtBQUssTUFBTSxXQUFXO0FBQUEsUUFDbEQsV0FBVyxFQUFFLFNBQVMsZUFBZSxFQUFFLFNBQVMsUUFBUTtBQUN0RCxZQUFFLGVBQWU7QUFDakIsZUFBSyxZQUFZLEtBQUssTUFBTSxjQUFjLEdBQUc7QUFDN0MsZUFBSyxNQUFNLGVBQWUsS0FBSyxNQUFNLFdBQVc7QUFBQSxRQUNsRCxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBRTdCLGdCQUFNLE1BQU8sU0FBUyxlQUFzQztBQUM1RCxjQUFJLFFBQVEsWUFBWSxRQUFRLFNBQVM7QUFDdkMsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLE1BQU0sU0FBUyxDQUFDLEtBQUssTUFBTTtBQUNoQyxpQkFBSyxRQUFRO0FBQUEsVUFDZjtBQUFBLFFBQ0YsV0FBVyxFQUFFLFNBQVMsUUFBUTtBQUM1QixlQUFLLGFBQWE7QUFBQSxRQUNwQixXQUFXLEVBQUUsU0FBUyxVQUFVO0FBQzlCLGVBQUssWUFBWSxHQUFHO0FBQ3BCLGVBQUssTUFBTSxnQkFBZ0IsR0FBRztBQUFBLFFBQ2hDLFdBQVcsRUFBRSxTQUFTLFVBQVU7QUFDOUIsZUFBSyxZQUFZLENBQUc7QUFDcEIsZUFBSyxNQUFNLGdCQUFnQixDQUFHO0FBQUEsUUFDaEMsV0FBVyxFQUFFLFNBQVMsVUFBVTtBQUM5QixlQUFLLFlBQVksQ0FBRztBQUNwQixlQUFLLE1BQU0sZ0JBQWdCLENBQUc7QUFBQSxRQUNoQyxXQUFXLEVBQUUsU0FBUyxVQUFVO0FBQzlCLGVBQUssWUFBWSxDQUFHO0FBQ3BCLGVBQUssTUFBTSxnQkFBZ0IsQ0FBRztBQUFBLFFBQ2hDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxNQUFZO0FBQ2pDLFdBQUssU0FBUyxPQUFPLE9BQU8sWUFBWSxPQUFPLFdBQVc7QUFDMUQsV0FBSyxTQUFTLE9BQU8sS0FBSyxLQUFLO0FBQUEsSUFDakM7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFVBQUksS0FBSyxNQUFNLFdBQVcsV0FBVztBQUNuQyxhQUFLLE1BQU0sU0FBUztBQUNwQixhQUFLLE1BQU0sZ0JBQWdCLEtBQUssTUFBTSxLQUFLO0FBQzNDLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxZQUFZLE9BQXFCO0FBQ3RDLFdBQUssTUFBTSxjQUFjLFdBQVcsS0FBSztBQUN6QyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixXQUFLLE1BQU0sZUFBZTtBQUMxQixXQUFLLE1BQU0sY0FBYztBQUN6QixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLE1BQU0sV0FBVztBQUN0QixXQUFLLE1BQU0sZ0JBQWdCLGFBQWE7QUFDeEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRVEsUUFBUSxDQUFDLGNBQTRCO0FBQzNDLFlBQU0sU0FBUyxZQUFZLEtBQUssaUJBQWlCO0FBQ2pELFdBQUssZ0JBQWdCO0FBQ3JCLFlBQU0sS0FBSyxPQUFPLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxNQUFNLEtBQUssQ0FBQyxJQUFJLElBQUk7QUFFN0UscUJBQWUsS0FBSyxPQUFPLEVBQUU7QUFDN0IsV0FBSyxNQUFNO0FBQUEsUUFDVCxLQUFLLE1BQU07QUFBQSxRQUNYLEtBQUssTUFBTSxRQUFRO0FBQUEsUUFDbkIsS0FBSyxNQUFNLFdBQVcsYUFBYSxDQUFDLEtBQUssTUFBTTtBQUFBLE1BQ2pEO0FBQ0EsV0FBSyxRQUFRO0FBQ2IsV0FBSyxTQUFTLE9BQU8sS0FBSyxLQUFLO0FBRS9CLFdBQUssUUFBUSxzQkFBc0IsS0FBSyxLQUFLO0FBQUEsSUFDL0M7QUFBQSxJQUVRLFVBQWdCO0FBQ3RCLFdBQUssSUFBSSxLQUFLLEtBQUssT0FBTyxLQUFLLE1BQU0sUUFBUSxDQUFDO0FBQzlDLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLE1BQU0sU0FBUyxLQUFLLE1BQU07QUFDdEMsZUFBTyxLQUFLLE1BQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxNQUFNLFFBQVEsWUFBWTtBQUNwRSxlQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUNyQyxlQUFPLEtBQUssTUFBTSxjQUFjLEtBQUssTUFBTTtBQUMzQyxlQUFPLEtBQUssTUFBTSxTQUFTLEtBQUssTUFBTTtBQUN0QyxlQUFPLEtBQUssTUFBTSxXQUFXLEtBQUssTUFBTTtBQUN4QyxlQUFPLEtBQUssTUFBTSxVQUFVLEtBQUssTUFBTTtBQUN2QyxlQUFPLEtBQUssTUFBTSxTQUFTO0FBQUEsVUFDekIsT0FBTyxLQUFLLE1BQU07QUFBQSxVQUNsQixVQUFVLEtBQUssTUFBTTtBQUFBLFVBQ3JCLFFBQVEsS0FBSyxNQUFNO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sU0FBcUI7QUFBQSxRQUN6QixPQUFPO0FBQUEsVUFDTCxRQUFRLEtBQUssTUFBTTtBQUFBLFVBQ25CLE9BQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxRQUFRLFlBQVk7QUFBQSxVQUNqRCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixPQUFPLEtBQUssTUFBTTtBQUFBLFlBQ2xCLFVBQVUsS0FBSyxNQUFNO0FBQUEsWUFDckIsUUFBUSxLQUFLLE1BQU07QUFBQSxVQUNyQjtBQUFBLFVBQ0EsT0FBTyxLQUFLLE1BQU07QUFBQSxVQUNsQixhQUFhLEtBQUssTUFBTTtBQUFBLFVBQ3hCLFFBQVEsS0FBSyxNQUFNO0FBQUEsVUFDbkIsVUFBVSxLQUFLLE1BQU07QUFBQSxVQUNyQixTQUFTLEtBQUssTUFBTTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLEVBQUUsQ0FBQztBQUMvRCxnQkFBTSxTQUFTLFVBQVU7QUFDekIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLDJCQUFlLEtBQUssT0FBTyxNQUFNO0FBQUEsVUFDbkM7QUFDQSxlQUFLLFFBQVE7QUFDYixlQUFLLFNBQVMsT0FBTyxLQUFLLEtBQUs7QUFBQSxRQUNqQztBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxNQUFNLFNBQVM7QUFDcEIsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxNQUFNLFNBQVM7QUFDcEIsZUFBSyxRQUFRO0FBQUEsUUFDZjtBQUFBLFFBQ0EsYUFBYSxDQUFDLFVBQWtCO0FBQzlCLGVBQUssWUFBWSxLQUFLO0FBRXRCLGVBQUssTUFBTSxRQUFRLEtBQUssTUFBTTtBQUM5Qix5QkFBZSxLQUFLLE9BQU8sSUFBSSxFQUFFO0FBQ2pDLGVBQUssUUFBUTtBQUNiLGVBQUssU0FBUyxPQUFPLEtBQUssS0FBSztBQUFBLFFBQ2pDO0FBQUEsUUFDQSxhQUFhLENBQUMsU0FBbUI7QUFDL0IsZUFBSyxNQUFNLFdBQVc7QUFDdEIsZUFBSyxRQUFRO0FBQ2IsZUFBSyxTQUFTLE9BQU8sS0FBSyxLQUFLO0FBQUEsUUFDakM7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsUUFDQSxPQUFPLE1BQU07QUFDWCxlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLE9BQU87QUFBQSxJQUNoQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsMkJBQXFCLEtBQUssS0FBSztBQUMvQixhQUFPLG9CQUFvQixVQUFVLEtBQUssWUFBWTtBQUN0RCxXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjtBQUVBLFNBQU8saUJBQWlCLG9CQUFvQixNQUFNO0FBQ2hELFFBQUksaUJBQWlCO0FBQUEsRUFDdkIsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
