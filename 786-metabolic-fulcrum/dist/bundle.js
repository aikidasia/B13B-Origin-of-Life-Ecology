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
    mgr;
    loaded = false;
    bgmStarted = false;
    lastSirenTime = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "metabolic_fulcrum_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_metabolic.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        surge: "assets/audio/sfx_surge.wav",
        siren: "assets/audio/sfx_siren.wav",
        dayComplete: "assets/audio/sfx_day_complete.wav",
        upgrade: "assets/audio/sfx_upgrade.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        void this.init().then(() => {
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        });
      }
    }
    playTick() {
      this.mgr.playSfx("tick", { volume: 0.42, jitter: 0.06, minGapMs: 55 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.04, minGapMs: 60 });
    }
    playSurge() {
      this.mgr.playSfx("surge", { volume: 0.68, minGapMs: 300 });
    }
    playSiren(nowMs) {
      if (nowMs - this.lastSirenTime < 1350) return;
      this.lastSirenTime = nowMs;
      this.mgr.playSfx("siren", { volume: 0.48, minGapMs: 900 });
    }
    playDayComplete() {
      this.mgr.playSfx("dayComplete", { volume: 0.72, minGapMs: 400 });
    }
    playUpgrade() {
      this.mgr.playSfx("upgrade", { volume: 0.72, minGapMs: 200 });
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data.ts
  var CHANNEL_ORDER = ["basal", "movement", "stress", "repair"];
  var CHANNELS = {
    basal: {
      id: "basal",
      name: "Basal Metabolism",
      shortName: "Basal",
      color: "#00E5FF",
      glow: "rgba(0, 229, 255, 0.45)",
      minSafe: 1020,
      maxSafe: 1550,
      description: "Core organ function (brain, heart, liver). Keep above 1,020 kcal."
    },
    movement: {
      id: "movement",
      name: "Movement",
      shortName: "Move",
      color: "#FFB300",
      glow: "rgba(255, 179, 0, 0.45)",
      minSafe: 280,
      maxSafe: 900,
      description: "Activity & exercise. Redirects Stress Inflammation into Repair."
    },
    stress: {
      id: "stress",
      name: "Stress Inflammation",
      shortName: "Stress",
      color: "#FF4D6D",
      glow: "rgba(255, 77, 109, 0.5)",
      minSafe: 0,
      maxSafe: 380,
      description: "Cortisol & chronic inflammation drain. Keep low to protect health."
    },
    repair: {
      id: "repair",
      name: "Cellular Repair",
      shortName: "Repair",
      color: "#00E676",
      glow: "rgba(0, 230, 118, 0.45)",
      minSafe: 320,
      maxSafe: 850,
      description: "Muscle, heart & cellular longevity. Amplified by regular Movement."
    }
  };
  var SURGE_EVENTS = [
    {
      id: "cortisol_spike",
      title: "Cortisol Spike",
      subtitle: "Deadline stress floods Inflammation \u2014 boost Movement or trim Stress!",
      duration: 8.5,
      stressPush: 34,
      movementPush: -8,
      basalDemandDelta: 0,
      repairMult: 0.85,
      intakeDelta: 0,
      accentColor: "#FF4D6D",
      isPositive: false
    },
    {
      id: "desk_marathon",
      title: "Desk Marathon",
      subtitle: "Long sitting drains Movement & feeds chronic Inflammation.",
      duration: 9,
      stressPush: 26,
      movementPush: -28,
      basalDemandDelta: 0,
      repairMult: 0.9,
      intakeDelta: 0,
      accentColor: "#FF7043",
      isPositive: false
    },
    {
      id: "sleepless_night",
      title: "Sleepless Night",
      subtitle: "Fatigue raises Basal demand & Stress \u2014 protect Cellular Repair!",
      duration: 8.5,
      stressPush: 24,
      movementPush: -10,
      basalDemandDelta: 90,
      repairMult: 0.78,
      intakeDelta: 0,
      accentColor: "#FF5252",
      isPositive: false
    },
    {
      id: "sprint_session",
      title: "Sprint Session",
      subtitle: "Vigorous burst boosts Movement & siphons Stress into Repair!",
      duration: 7.5,
      stressPush: -26,
      movementPush: 32,
      basalDemandDelta: 0,
      repairMult: 1.25,
      intakeDelta: 0,
      accentColor: "#FFB300",
      isPositive: true
    },
    {
      id: "deep_recovery",
      title: "Deep Recovery Wave",
      subtitle: "Parasympathetic calm amplifies Cellular Repair efficiency +35%!",
      duration: 7.5,
      stressPush: -22,
      movementPush: 0,
      basalDemandDelta: -30,
      repairMult: 1.35,
      intakeDelta: 0,
      accentColor: "#00E676",
      isPositive: true
    },
    {
      id: "heavy_feast",
      title: "Calorie Surplus Feast",
      subtitle: "Rich meal adds +320 kcal intake \u2014 tune Nutrition to steady Weight!",
      duration: 8,
      stressPush: 10,
      movementPush: -6,
      basalDemandDelta: 0,
      repairMult: 1,
      intakeDelta: 320,
      accentColor: "#FFA726",
      isPositive: false
    }
  ];
  var UPGRADES = [
    {
      id: "mitochondria",
      name: "Mitochondrial Density",
      tagline: "+15% Repair longevity gain & lower Basal floor.",
      baseCost: 30,
      costStep: 25,
      maxLevel: 5,
      color: "#00E676"
    },
    {
      id: "cortisolBuffer",
      name: "Cortisol Buffer",
      tagline: "-18% Stress Inflammation surge penalty.",
      baseCost: 35,
      costStep: 25,
      maxLevel: 5,
      color: "#00E5FF"
    },
    {
      id: "activeRecovery",
      name: "Active Recovery",
      tagline: "+22% Stress-to-Repair siphon when boosting Movement.",
      baseCost: 35,
      costStep: 30,
      maxLevel: 5,
      color: "#FFB300"
    }
  ];
  var EDUCATIONAL_FACTS = [
    "Hunter-gatherers walk miles daily yet burn nearly the same ~2,400 kcal/day as sedentary office workers.",
    "Under the Constrained Energy Model, exercise reallocates your fixed budget away from chronic inflammation.",
    "Nutrition intake versus daily burn drives body weight, while movement and repair transform long-term health.",
    "High chronic cortisol wastes precious metabolic energy on inflammation instead of heart and muscle maintenance.",
    "Regular aerobic movement signals the body to invest energy in cellular repair rather than stress overreaction.",
    "You cannot easily out-run a large calorie surplus, but you can exercise your way out of chronic inflammation."
  ];

  // src/renderer.ts
  var InfographicRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    particles = [];
    hitboxes = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      for (const ch of CHANNEL_ORDER) {
        for (let i = 0; i < 14; i++) {
          this.particles.push({
            channel: ch,
            t: Math.random(),
            speed: 0.22 + Math.random() * 0.22,
            size: 2.4 + Math.random() * 2.2
          });
        }
      }
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          channel: "repair",
          t: Math.random(),
          speed: 0.35 + Math.random() * 0.18,
          size: 3,
          siphon: true
        });
      }
    }
    resize(cssWidth, cssHeight) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, cssWidth);
      this.height = Math.max(240, cssHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    hitTestNode(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      for (const hb of this.hitboxes) {
        const dx = x - hb.x;
        const dy = y - hb.y;
        if (dx * dx + dy * dy <= hb.r * hb.r) {
          return hb.id;
        }
      }
      return null;
    }
    render(state, dt) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx, state);
      const isNarrow = this.width < 760;
      const isShortLandscape = !isNarrow && this.height < 460;
      const dockWidth = isNarrow ? 0 : isShortLandscape ? Math.min(312, this.width * 0.38) : Math.min(350, this.width * 0.31);
      const stageLeft = 16;
      const stageRight = this.width - dockWidth - 16;
      const stageTop = isShortLandscape ? 48 : isNarrow ? 64 : 74;
      const stageBottom = isNarrow ? this.height * 0.56 : this.height - (isShortLandscape ? 14 : 20);
      const stageW = Math.max(240, stageRight - stageLeft);
      const stageH = Math.max(180, stageBottom - stageTop);
      const cx = stageLeft + stageW * 0.5;
      const cy = stageTop + stageH * (isShortLandscape ? 0.44 : 0.43);
      const minDim = Math.min(stageW, stageH);
      const ringRadius = Math.max(42, Math.min(118, minDim * (isShortLandscape ? 0.22 : 0.24)));
      const ringThickness = Math.max(13, ringRadius * 0.25);
      const spreadX = Math.min(stageW * 0.36, ringRadius * 2.35);
      const spreadY = Math.min(stageH * (isShortLandscape ? 0.29 : 0.32), ringRadius * 1.38);
      const nodePos = {
        basal: { x: cx - spreadX, y: cy - spreadY * 0.72 },
        movement: { x: cx + spreadX, y: cy - spreadY * 0.72 },
        stress: { x: cx - spreadX, y: cy + spreadY * 0.52 },
        repair: { x: cx + spreadX, y: cy + spreadY * 0.52 }
      };
      this.drawConduitsAndParticles(ctx, state, cx, cy, ringRadius, nodePos, dt);
      this.drawRingChart(ctx, state, cx, cy, ringRadius, ringThickness);
      this.drawChannelNodes(ctx, state, nodePos, Math.max(22, Math.min(40, ringRadius * 0.36)));
      const fulcrumY = Math.min(
        stageBottom - (isShortLandscape ? 18 : 26),
        cy + ringRadius + Math.max(38, stageH * 0.16)
      );
      const beamHalfW = Math.min(stageW * 0.32, ringRadius * 1.9);
      this.drawBalanceFulcrum(ctx, state, cx, fulcrumY, beamHalfW);
      if (state.warningIntensity > 0.02) {
        this.drawWarningSiren(ctx, state);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, state) {
      const bg = ctx.createRadialGradient(
        this.width * 0.36,
        this.height * 0.42,
        40,
        this.width * 0.4,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85
      );
      bg.addColorStop(0, "#132238");
      bg.addColorStop(0.55, "#0B1526");
      bg.addColorStop(1, "#060C18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);
      const grid = 44;
      ctx.strokeStyle = "rgba(100, 180, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.width % grid * 0.5; x < this.width; x += grid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = this.height % grid * 0.5; y < this.height; y += grid) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      const isNarrow = this.width < 760;
      const dockWidth = isNarrow ? 0 : Math.min(350, this.width * 0.31);
      const cx = (this.width - dockWidth) * 0.5;
      const cy = (isNarrow ? this.height * 0.56 : this.height) * 0.45;
      ctx.strokeStyle = state.warningActive ? "rgba(255, 77, 109, 0.08)" : "rgba(0, 229, 255, 0.055)";
      for (let r = 130; r <= 310; r += 60) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    drawConduitsAndParticles(ctx, state, cx, cy, ringR, nodePos, dt) {
      for (const id of CHANNEL_ORDER) {
        const meta = CHANNELS[id];
        const pos = nodePos[id];
        const share = state.channels[id] / state.budgetCap;
        const angle = Math.atan2(pos.y - cy, pos.x - cx);
        const sx = cx + Math.cos(angle) * (ringR + 6);
        const sy = cy + Math.sin(angle) * (ringR + 6);
        const midX = (sx + pos.x) * 0.5;
        const midY = sy;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(midX, midY, pos.x, pos.y);
        ctx.strokeStyle = "rgba(180, 220, 255, 0.09)";
        ctx.lineWidth = 6 + share * 12;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.strokeStyle = meta.color;
        ctx.globalAlpha = 0.25 + share * 0.55;
        ctx.lineWidth = 2 + share * 6;
        ctx.stroke();
        ctx.restore();
      }
      const siphonStrength = Math.max(0, Math.min(1, (state.channels.movement - 320) / 380));
      if (siphonStrength > 0.05) {
        const pStress = nodePos.stress;
        const pRepair = nodePos.repair;
        const ctrlX = cx;
        const ctrlY = Math.max(pStress.y, pRepair.y) + 28;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pStress.x, pStress.y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, pRepair.x, pRepair.y);
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -this.time * 36;
        ctx.strokeStyle = `rgba(0, 230, 118, ${0.18 + siphonStrength * 0.42})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.particles) {
        if (p.siphon) {
          if (siphonStrength <= 0.05) continue;
          p.t = (p.t + dt * p.speed * (0.6 + siphonStrength * 1.1)) % 1;
          const p0 = nodePos.stress;
          const p2 = nodePos.repair;
          const p1 = { x: cx, y: Math.max(p0.y, p2.y) + 28 };
          const inv2 = 1 - p.t;
          const px2 = inv2 * inv2 * p0.x + 2 * inv2 * p.t * p1.x + p.t * p.t * p2.x;
          const py2 = inv2 * inv2 * p0.y + 2 * inv2 * p.t * p1.y + p.t * p.t * p2.y;
          ctx.save();
          ctx.fillStyle = p.t < 0.45 ? "#FFB300" : "#00E676";
          ctx.shadowColor = "#00E676";
          ctx.shadowBlur = 10;
          ctx.globalAlpha = siphonStrength * 0.9;
          ctx.beginPath();
          ctx.arc(px2, py2, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }
        const share = state.channels[p.channel] / state.budgetCap;
        p.t = (p.t + dt * p.speed * (0.45 + share * 2.4)) % 1;
        const pos = nodePos[p.channel];
        const angle = Math.atan2(pos.y - cy, pos.x - cx);
        const sx = cx + Math.cos(angle) * (ringR + 6);
        const sy = cy + Math.sin(angle) * (ringR + 6);
        const mx = (sx + pos.x) * 0.5;
        const my = sy;
        const inv = 1 - p.t;
        const px = inv * inv * sx + 2 * inv * p.t * mx + p.t * p.t * pos.x;
        const py = inv * inv * sy + 2 * inv * p.t * my + p.t * p.t * pos.y;
        const meta = CHANNELS[p.channel];
        ctx.save();
        ctx.fillStyle = meta.color;
        ctx.shadowColor = meta.color;
        ctx.shadowBlur = 9;
        ctx.globalAlpha = 0.4 + share * 0.6;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (0.75 + share * 0.8), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawRingChart(ctx, state, cx, cy, r, thickness) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + thickness * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(7, 15, 29, 0.86)";
      ctx.fill();
      ctx.strokeStyle = "rgba(130, 195, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = thickness;
      ctx.stroke();
      const total = Math.max(1, state.budgetCap);
      let startAngle = -Math.PI * 0.5;
      const gap = 0.035;
      for (const id of CHANNEL_ORDER) {
        const val = state.channels[id];
        const frac = val / total;
        const sweep = Math.max(0.02, frac * Math.PI * 2 - gap);
        const endAngle = startAngle + sweep;
        const meta = CHANNELS[id];
        const isSelected = state.selectedChannel === id && state.screen === "playing";
        const isDanger = id === "stress" && val > 420 || id === "basal" && val < 980 || id === "repair" && val < 240;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r + (isSelected ? 3 : 0), startAngle, endAngle);
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = isSelected ? thickness + 4 : thickness;
        ctx.lineCap = "butt";
        ctx.shadowColor = meta.color;
        ctx.shadowBlur = isDanger ? 18 + Math.sin(this.time * 10) * 8 : isSelected ? 18 : 10;
        ctx.stroke();
        ctx.restore();
        startAngle = endAngle + gap;
      }
      const dayProg = Math.max(0, Math.min(1, state.dayTime / state.dayDuration));
      ctx.beginPath();
      ctx.arc(cx, cy, r + thickness * 0.65, -Math.PI * 0.5, -Math.PI * 0.5 + dayProg * Math.PI * 2);
      ctx.strokeStyle = "#00E5FF";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const titleSize = Math.max(18, Math.round(r * 0.34));
      const subSize = Math.max(10, Math.round(r * 0.14));
      ctx.fillStyle = "#F0F7FF";
      ctx.font = `700 ${titleSize}px "ChakraPetch", sans-serif`;
      ctx.fillText(`${Math.round(state.totalBurn)}`, cx, cy - subSize * 0.65);
      ctx.fillStyle = "#8FB3D9";
      ctx.font = `700 ${subSize}px "ChakraPetch", sans-serif`;
      ctx.fillText("KCAL / DAY CAP", cx, cy + subSize * 0.95);
      ctx.fillStyle = state.warningActive ? "#FF6B81" : "#00E676";
      ctx.font = `700 ${Math.max(10, subSize - 1)}px "ChakraPetch", sans-serif`;
      ctx.fillText(state.profileLabel.toUpperCase(), cx, cy + subSize * 2.25);
      ctx.restore();
    }
    drawChannelNodes(ctx, state, nodePos, nodeR) {
      this.hitboxes = [];
      for (const id of CHANNEL_ORDER) {
        const meta = CHANNELS[id];
        const pos = nodePos[id];
        const val = Math.round(state.channels[id]);
        const pct = Math.round(val / state.budgetCap * 100);
        const isSelected = state.selectedChannel === id && state.screen === "playing";
        const isWarn = id === "stress" && val > 420 || id === "basal" && val < 980 || id === "repair" && val < 240;
        this.hitboxes.push({ id, x: pos.x, y: pos.y, r: nodeR + 10 });
        ctx.save();
        if (isWarn || isSelected) {
          const pulse = 1 + Math.sin(this.time * (isWarn ? 9 : 4)) * 0.08;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, (nodeR + 7) * pulse, 0, Math.PI * 2);
          ctx.strokeStyle = isWarn ? "#FF4D6D" : meta.color;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.65;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2);
        ctx.fillStyle = "#0D1C32";
        ctx.fill();
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = isSelected ? 3.5 : 2.5;
        ctx.shadowColor = meta.color;
        ctx.shadowBlur = isSelected ? 16 : 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${Math.max(12, Math.round(nodeR * 0.44))}px "ChakraPetch", sans-serif`;
        ctx.fillText(`${val}`, pos.x, pos.y - 4);
        ctx.fillStyle = meta.color;
        ctx.font = `700 ${Math.max(10, Math.round(nodeR * 0.3))}px "ChakraPetch", sans-serif`;
        ctx.fillText(`${pct}%`, pos.x, pos.y + nodeR * 0.38);
        const labelY = id === "basal" || id === "movement" ? pos.y - nodeR - 14 : pos.y + nodeR + 15;
        ctx.fillStyle = "rgba(8, 17, 32, 0.85)";
        const labelText = meta.shortName.toUpperCase();
        ctx.font = `700 12px "ChakraPetch", sans-serif`;
        const tw = ctx.measureText(labelText).width + 14;
        ctx.beginPath();
        ctx.roundRect(pos.x - tw * 0.5, labelY - 9, tw, 18, 6);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#E6F1FF";
        ctx.fillText(labelText, pos.x, labelY + 0.5);
        ctx.restore();
      }
    }
    drawBalanceFulcrum(ctx, state, cx, baseY, halfW) {
      const angleRad = state.fulcrumAngle * 0.24;
      const pivotY = baseY - 18;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 195, 255, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - halfW * 0.72, baseY + 6);
      ctx.lineTo(cx + halfW * 0.72, baseY + 6);
      ctx.stroke();
      const fulcrumColor = state.warningActive ? "#FF4D6D" : state.fulcrumAngle >= -0.1 ? "#00E676" : "#FFB300";
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(cx - 16, baseY + 6);
      ctx.lineTo(cx + 16, baseY + 6);
      ctx.closePath();
      ctx.fillStyle = "#0F223B";
      ctx.fill();
      ctx.strokeStyle = fulcrumColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = fulcrumColor;
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      const lx = cx - Math.cos(angleRad) * halfW;
      const ly = pivotY - Math.sin(angleRad) * halfW;
      const rx = cx + Math.cos(angleRad) * halfW;
      const ry = pivotY + Math.sin(angleRad) * halfW;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.strokeStyle = "#CBE4FF";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, pivotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = fulcrumColor;
      ctx.fill();
      this.drawScalePan(ctx, lx, ly, "#FF4D6D", "STRESS LOAD");
      this.drawScalePan(ctx, rx, ry, "#00E676", "REPAIR VITALITY");
      ctx.restore();
    }
    drawScalePan(ctx, x, y, color, label) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 10);
      ctx.quadraticCurveTo(x, y + 16, x + 18, y + 10);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '700 10px "ChakraPetch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(label, x, y + 18);
      ctx.restore();
    }
    drawWarningSiren(ctx, state) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 7.5);
      const alpha = state.warningIntensity * (0.14 + pulse * 0.22);
      ctx.save();
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        Math.min(this.width, this.height) * 0.28,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, "rgba(255, 60, 80, 0)");
      grad.addColorStop(0.75, `rgba(255, 82, 82, ${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(255, 45, 75, ${alpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = `rgba(255, 110, 64, ${state.warningIntensity * (0.35 + pulse * 0.55)})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
      ctx.restore();
    }
  };

  // src/sim.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  var MetabolicSim = class {
    state;
    cb;
    eventIndex = 0;
    constructor(cb = {}) {
      this.cb = cb;
      this.state = this.createInitialState(0, 1);
    }
    createInitialState(highScore, bestDay) {
      return {
        screen: "title",
        paused: false,
        day: 1,
        dayTime: 0,
        dayDuration: 30,
        score: 0,
        highScore,
        bestDay,
        insight: 20,
        budgetCap: 2400,
        totalBurn: 2400,
        channels: {
          basal: 1220,
          movement: 340,
          stress: 440,
          repair: 400
        },
        nutritionIntake: 2420,
        weight: 70,
        health: 76,
        lives: 3,
        fulcrumTarget: 0,
        fulcrumAngle: 0,
        fulcrumVelocity: 0,
        warningActive: false,
        warningReason: "",
        warningIntensity: 0,
        activeEvent: null,
        nextEventIn: 5.5,
        upgrades: {
          mitochondria: 0,
          cortisolBuffer: 0,
          activeRecovery: 0
        },
        selectedChannel: "movement",
        profileLabel: "Office Worker",
        lastReport: null,
        gameOverReason: "",
        dayHealthSum: 0,
        dayStressSum: 0,
        daySamples: 0
      };
    }
    setRecords(highScore, bestDay) {
      this.state.highScore = Math.max(this.state.highScore, highScore);
      this.state.bestDay = Math.max(this.state.bestDay, bestDay);
    }
    startNewGame() {
      const { highScore, bestDay } = this.state;
      this.state = this.createInitialState(highScore, bestDay);
      this.state.screen = "playing";
      this.state.channels = {
        basal: 1250,
        movement: 300,
        stress: 400,
        repair: 450
      };
      this.recomputeDerived();
    }
    getBasalFloor() {
      return Math.max(880, 1020 - this.state.upgrades.mitochondria * 28);
    }
    getUpgradeCost(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return 999;
      return def.baseCost + this.state.upgrades[id] * def.costStep;
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      const lvl = this.state.upgrades[id];
      if (lvl >= def.maxLevel) return false;
      const cost = this.getUpgradeCost(id);
      if (this.state.insight < cost) return false;
      this.state.insight -= cost;
      this.state.upgrades[id] = lvl + 1;
      this.recomputeDerived();
      return true;
    }
    nextDay() {
      if (this.state.screen !== "summary") return;
      this.state.day += 1;
      this.state.bestDay = Math.max(this.state.bestDay, this.state.day);
      this.state.dayTime = 0;
      this.state.dayHealthSum = 0;
      this.state.dayStressSum = 0;
      this.state.daySamples = 0;
      this.state.activeEvent = null;
      this.state.nextEventIn = Math.max(3.5, 5.5 - this.state.day * 0.25);
      this.state.lastReport = null;
      this.state.screen = "playing";
      this.recomputeDerived();
    }
    endDayNow() {
      if (this.state.screen !== "playing") return;
      this.completeDay();
    }
    setNutrition(kcal) {
      this.state.nutritionIntake = Math.round(clamp(kcal, 1800, 3e3) / 10) * 10;
    }
    adjustNutrition(delta) {
      this.setNutrition(this.state.nutritionIntake + delta);
    }
    adjustChannel(id, delta) {
      this.setChannel(id, this.state.channels[id] + delta);
    }
    /**
     * Constrained Energy Model allocator:
     * Total across all 4 channels stays pinned to `budgetCap` (2400 kcal).
     * Raising Movement preferentially siphons energy out of Stress Inflammation
     * (demonstrating the Constrained Energy Model) and boosts Repair!
     */
    setChannel(id, rawTarget) {
      const cap = this.state.budgetCap;
      const ch = this.state.channels;
      const mins = {
        basal: 700,
        movement: 80,
        stress: 60,
        repair: 120
      };
      const maxs = {
        basal: 1650,
        movement: 1050,
        stress: 950,
        repair: 950
      };
      const target = clamp(rawTarget, mins[id], maxs[id]);
      const oldVal = ch[id];
      const delta = target - oldVal;
      if (Math.abs(delta) < 0.5) return;
      ch[id] = target;
      if (id === "movement" && delta > 0) {
        const siphonEfficiency = 0.72 + this.state.upgrades.activeRecovery * 0.06;
        const desiredStressPull = delta * siphonEfficiency;
        const availableStress = Math.max(0, ch.stress - mins.stress);
        const pulledFromStress = Math.min(desiredStressPull, availableStress);
        ch.stress -= pulledFromStress;
        const bonusRedirect = Math.min(
          Math.max(0, ch.stress - mins.stress),
          delta * (0.14 + this.state.upgrades.activeRecovery * 0.05)
        );
        ch.stress -= bonusRedirect;
        ch.repair = Math.min(maxs.repair, ch.repair + bonusRedirect);
        this.rebalanceToCap(id, mins, maxs);
      } else if (id === "stress" && delta < 0) {
        const freed = -delta;
        ch.repair = Math.min(maxs.repair, ch.repair + freed * 0.65);
        ch.movement = Math.min(maxs.movement, ch.movement + freed * 0.35);
        this.rebalanceToCap(id, mins, maxs);
      } else {
        this.rebalanceToCap(id, mins, maxs);
      }
      this.recomputeDerived();
    }
    rebalanceToCap(locked, mins, maxs) {
      const ch = this.state.channels;
      const cap = this.state.budgetCap;
      for (let pass = 0; pass < 3; pass++) {
        const sum2 = ch.basal + ch.movement + ch.stress + ch.repair;
        let diff = cap - sum2;
        if (Math.abs(diff) < 0.1) break;
        const others = CHANNEL_ORDER.filter((k) => k !== locked);
        const weights = others.map((k) => {
          if (diff > 0) return Math.max(0, maxs[k] - ch[k]);
          return Math.max(0, ch[k] - mins[k]);
        });
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        if (totalWeight <= 1e-3) break;
        for (let i = 0; i < others.length; i++) {
          const k = others[i];
          const share = weights[i] / totalWeight * diff;
          ch[k] = clamp(ch[k] + share, mins[k], maxs[k]);
        }
      }
      const sum = ch.basal + ch.movement + ch.stress + ch.repair;
      if (Math.abs(cap - sum) > 0.01) {
        ch.basal = clamp(ch.basal + (cap - sum), mins.basal, maxs.basal);
      }
    }
    spawnSurgeEvent() {
      const tpl = SURGE_EVENTS[this.eventIndex % SURGE_EVENTS.length];
      this.eventIndex += 1;
      const dayScale = 1 + (this.state.day - 1) * 0.1;
      const bufferMult = Math.max(0.25, 1 - this.state.upgrades.cortisolBuffer * 0.18);
      const ev = {
        ...tpl,
        remaining: tpl.duration,
        stressPush: tpl.stressPush > 0 ? tpl.stressPush * dayScale * bufferMult : tpl.stressPush
      };
      this.state.activeEvent = ev;
      this.cb.onSurge?.(ev);
    }
    completeDay() {
      const s = this.state;
      const samples = Math.max(1, s.daySamples);
      const avgHealth = s.dayHealthSum / samples;
      const avgStress = s.dayStressSum / samples;
      const healthBonus = Math.round(avgHealth * 0.45);
      const stressBonus = Math.max(0, Math.round((380 - avgStress) * 0.08));
      const weightPenalty = Math.abs(s.weight - 70) > 6 ? -8 : 8;
      const insightEarned = Math.max(18, healthBonus + stressBonus + weightPenalty);
      s.insight += insightEarned;
      s.score += Math.round(avgHealth * 10 + stressBonus * 6 + s.day * 50);
      s.highScore = Math.max(s.highScore, s.score);
      s.bestDay = Math.max(s.bestDay, s.day);
      const report = {
        day: s.day,
        insightEarned,
        avgHealth: Math.round(avgHealth),
        avgStress: Math.round(avgStress),
        weightEnd: Math.round(s.weight * 10) / 10,
        totalBurn: Math.round(s.totalBurn),
        profileLabel: s.profileLabel,
        fact: EDUCATIONAL_FACTS[(s.day - 1) % EDUCATIONAL_FACTS.length]
      };
      s.lastReport = report;
      s.activeEvent = null;
      s.warningActive = false;
      s.warningIntensity = 0;
      s.screen = "summary";
      this.cb.onDayComplete?.(report);
    }
    recomputeDerived() {
      const s = this.state;
      const ch = s.channels;
      const activityNudge = clamp((ch.movement - 360) * 0.11, -45, 75);
      s.totalBurn = Math.round(s.budgetCap + activityNudge);
      if (ch.movement >= 560 && ch.stress <= 260) {
        s.profileLabel = "Hunter-Gatherer";
      } else if (ch.movement >= 400 && ch.stress <= 360) {
        s.profileLabel = "Active Planner";
      } else if (ch.stress >= 430) {
        s.profileLabel = "Overstressed Desk";
      } else {
        s.profileLabel = "Office Worker";
      }
      const basalFloor = this.getBasalFloor() + (s.activeEvent?.basalDemandDelta ?? 0);
      let warnReason = "";
      if (ch.stress > 430) {
        warnReason = "HIGH STRESS INFLAMMATION";
      } else if (ch.basal < basalFloor - 40) {
        warnReason = "BASAL METABOLISM STARVED";
      } else if (ch.repair < 240) {
        warnReason = "CELLULAR REPAIR DEFICIT";
      } else if (s.health < 30) {
        warnReason = "CRITICAL LONGEVITY DROP";
      } else if (s.weight < 56 || s.weight > 86) {
        warnReason = s.weight > 86 ? "CALORIE SURPLUS WEIGHT GAIN" : "CALORIE DEFICIT WEIGHT LOSS";
      }
      s.warningActive = warnReason.length > 0 && s.screen === "playing";
      s.warningReason = warnReason;
      const stressLoad = clamp((ch.stress - 220) / 360, 0, 1.2);
      const basalStarve = ch.basal < basalFloor ? clamp((basalFloor - ch.basal) / 220, 0, 1) : 0;
      const repairDeficit = ch.repair < 300 ? clamp((300 - ch.repair) / 180, 0, 0.9) : 0;
      const leftLoad = stressLoad + basalStarve + repairDeficit;
      const movementVitality = clamp((ch.movement - 180) / 480, 0, 0.85);
      const repairVitality = clamp((ch.repair - 260) / 420, 0, 0.85);
      const rightLoad = (movementVitality + repairVitality) * 0.72;
      s.fulcrumTarget = clamp(rightLoad - leftLoad, -1, 1);
      if (s.health <= 0) s.lives = 0;
      else if (s.health < 34) s.lives = 1;
      else if (s.health < 67) s.lives = 2;
      else s.lives = 3;
    }
    step(dt) {
      const s = this.state;
      const clampedDt = clamp(dt, 0, 0.1);
      if (s.screen === "title") {
        const t = performance.now() * 1e-3;
        s.fulcrumTarget = Math.sin(t * 0.9) * 0.18;
        this.stepFulcrum(clampedDt);
        return;
      }
      if (s.screen !== "playing" || s.paused) {
        this.stepFulcrum(clampedDt);
        return;
      }
      s.dayTime += clampedDt;
      if (s.activeEvent) {
        s.activeEvent.remaining -= clampedDt;
        const ev = s.activeEvent;
        if (Math.abs(ev.stressPush) > 0.1) {
          this.applyEventShift("stress", ev.stressPush * clampedDt);
        }
        if (Math.abs(ev.movementPush) > 0.1) {
          this.applyEventShift("movement", ev.movementPush * clampedDt);
        }
        if (ev.remaining <= 0) {
          s.activeEvent = null;
          s.nextEventIn = Math.max(4.5, 8 - s.day * 0.35);
        }
      } else {
        s.nextEventIn -= clampedDt;
        if (s.nextEventIn <= 0 && s.dayTime < s.dayDuration - 5) {
          this.spawnSurgeEvent();
        }
      }
      if (s.channels.movement < 340) {
        const sedentaryStress = (340 - s.channels.movement) * 0.028 * clampedDt;
        this.applyEventShift("stress", sedentaryStress);
      }
      this.recomputeDerived();
      this.stepFulcrum(clampedDt);
      const effectiveIntake = s.nutritionIntake + (s.activeEvent?.intakeDelta ?? 0);
      const kcalBalance = effectiveIntake - s.totalBurn;
      s.weight = clamp(s.weight + kcalBalance / 1500 * clampedDt, 46, 98);
      const ch = s.channels;
      const basalFloor = this.getBasalFloor() + (s.activeEvent?.basalDemandDelta ?? 0);
      const mitoMult = 1 + s.upgrades.mitochondria * 0.15;
      const eventRepairMult = s.activeEvent?.repairMult ?? 1;
      const movementSynergy = clamp(0.65 + ch.movement / 600 * 0.65, 0.65, 1.45);
      const repairGain = Math.max(0, (ch.repair - 270) / 140) * movementSynergy * mitoMult * eventRepairMult * 2.2;
      let healthDelta = repairGain;
      if (ch.stress > 340) {
        healthDelta -= (ch.stress - 340) / 90 * 3.1;
      }
      if (ch.basal < basalFloor) {
        healthDelta -= (basalFloor - ch.basal) / 80 * 3.6;
      }
      if (ch.repair < 260) {
        healthDelta -= (260 - ch.repair) / 70 * 2.6;
      }
      const weightDev = Math.abs(s.weight - 70);
      if (weightDev > 10) {
        healthDelta -= (weightDev - 10) * 0.28;
      }
      s.health = clamp(s.health + healthDelta * clampedDt, 0, 100);
      if (s.health >= 45 && !s.warningActive) {
        s.score += Math.round((s.health * 0.18 + ch.movement / 200) * clampedDt * 10);
        s.highScore = Math.max(s.highScore, s.score);
      }
      const targetWarn = s.warningActive ? 1 : 0;
      s.warningIntensity += (targetWarn - s.warningIntensity) * Math.min(1, clampedDt * 6);
      s.dayHealthSum += s.health;
      s.dayStressSum += ch.stress;
      s.daySamples += 1;
      if (s.health <= 0.1) {
        s.health = 0;
        s.lives = 0;
        s.screen = "gameover";
        s.warningActive = false;
        s.gameOverReason = ch.stress > 420 ? "Chronic Stress Inflammation overwhelmed cellular repair." : ch.basal < basalFloor ? "Basal Metabolism fell too low to sustain organ function." : "Cellular Longevity collapsed under metabolic imbalance.";
        this.cb.onGameOver?.(s.gameOverReason);
        return;
      }
      if (s.weight <= 48 || s.weight >= 96) {
        s.lives = 0;
        s.screen = "gameover";
        s.warningActive = false;
        s.gameOverReason = s.weight >= 96 ? "Sustained Nutrition surplus drove severe metabolic overload." : "Sustained Nutrition deficit caused severe energy depletion.";
        this.cb.onGameOver?.(s.gameOverReason);
        return;
      }
      if (s.dayTime >= s.dayDuration) {
        this.completeDay();
      }
    }
    applyEventShift(id, delta) {
      const ch = this.state.channels;
      const mins = {
        basal: 700,
        movement: 80,
        stress: 60,
        repair: 120
      };
      const maxs = {
        basal: 1650,
        movement: 1050,
        stress: 950,
        repair: 950
      };
      ch[id] = clamp(ch[id] + delta, mins[id], maxs[id]);
      this.rebalanceToCap(id, mins, maxs);
    }
    stepFulcrum(dt) {
      const s = this.state;
      const stiffness = 18;
      const damping = 5.5;
      const acc = (s.fulcrumTarget - s.fulcrumAngle) * stiffness - s.fulcrumVelocity * damping;
      s.fulcrumVelocity += acc * dt;
      s.fulcrumAngle = clamp(s.fulcrumAngle + s.fulcrumVelocity * dt, -1.15, 1.15);
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestDay: 1
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvas = document.getElementById("game-canvas");
    const renderer = new InfographicRenderer(canvas);
    const audio = new GameAudio();
    const hudLayer = document.getElementById("hud-layer");
    const overlayTitle = document.getElementById("overlay-title");
    const overlaySummary = document.getElementById("overlay-summary");
    const overlayGameover = document.getElementById("overlay-gameover");
    const hudDay = document.getElementById("hud-day");
    const hudTimer = document.getElementById("hud-timer");
    const hudHealth = document.getElementById("hud-health");
    const hudHealthBar = document.getElementById("hud-health-bar");
    const hudWeight = document.getElementById("hud-weight");
    const hudScore = document.getElementById("hud-score");
    const hudInsight = document.getElementById("hud-insight");
    const bannerWarning = document.getElementById("banner-warning");
    const bannerWarningTitle = document.getElementById("banner-warning-title");
    const bannerWarningSub = document.getElementById("banner-warning-sub");
    const bannerEvent = document.getElementById("banner-event");
    const bannerEventTitle = document.getElementById("banner-event-title");
    const bannerEventSub = document.getElementById("banner-event-sub");
    const dockCap = document.getElementById("dock-cap");
    const channelControlsRoot = document.getElementById("channel-controls");
    const sliderNutrition = document.getElementById("slider-nutrition");
    const valNutrition = document.getElementById("val-nutrition");
    const btnNutMinus = document.getElementById("btn-nut-minus");
    const btnNutPlus = document.getElementById("btn-nut-plus");
    const btnStart = document.getElementById("btn-start");
    const btnNextDay = document.getElementById("btn-next-day");
    const btnRestart = document.getElementById("btn-restart");
    const btnPause = document.getElementById("btn-pause");
    const btnMute = document.getElementById("btn-mute");
    const btnEndDay = document.getElementById("btn-end-day");
    const titleControlsHint = document.getElementById("title-controls-hint");
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      titleControlsHint.textContent = "Drag sliders or tap the 4 glowing nodes to rebalance energy";
    }
    const channelRowEls = {};
    const sim = new MetabolicSim({
      onSurge: () => {
        audio.playSurge();
      },
      onDayComplete: () => {
        audio.playDayComplete();
        void persistRecords();
        renderSummaryModal();
        syncScreenVisibility();
      },
      onGameOver: () => {
        audio.playSiren(performance.now());
        void persistRecords();
        renderGameOverModal();
        syncScreenVisibility();
      }
    });
    const saved = await loadState("metabolic_records", DEFAULT_RECORDS);
    sim.setRecords(
      Number.isFinite(saved.highScore) ? saved.highScore : 0,
      Number.isFinite(saved.bestDay) ? saved.bestDay : 1
    );
    async function persistRecords() {
      await saveState("metabolic_records", {
        highScore: sim.state.highScore,
        bestDay: sim.state.bestDay
      });
    }
    registerAutoSave(
      () => ({
        metabolic_records: {
          highScore: sim.state.highScore,
          bestDay: sim.state.bestDay
        }
      }),
      { intervalMs: 15e3 }
    );
    for (const id of CHANNEL_ORDER) {
      const meta = CHANNELS[id];
      const row = document.createElement("div");
      row.className = "channel-row";
      row.dataset.channel = id;
      const top = document.createElement("div");
      top.className = "channel-top";
      const nameSpan = document.createElement("span");
      nameSpan.className = "channel-name";
      nameSpan.innerHTML = `<span class="dot" style="background:${meta.color}"></span>${meta.name}`;
      const valSpan = document.createElement("span");
      valSpan.className = "channel-val";
      valSpan.style.color = meta.color;
      valSpan.textContent = `${Math.round(sim.state.channels[id])} kcal`;
      top.append(nameSpan, valSpan);
      const ctrls = document.createElement("div");
      ctrls.className = "slider-controls";
      const minusBtn = document.createElement("button");
      minusBtn.className = "step-btn";
      minusBtn.textContent = "\u2212";
      minusBtn.setAttribute("aria-label", `Decrease ${meta.name}`);
      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = id === "basal" ? "700" : id === "movement" ? "80" : id === "stress" ? "60" : "120";
      slider.max = id === "basal" ? "1650" : id === "movement" ? "1050" : "950";
      slider.step = "10";
      slider.value = String(Math.round(sim.state.channels[id]));
      slider.style.accentColor = meta.color;
      const plusBtn = document.createElement("button");
      plusBtn.className = "step-btn";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Increase ${meta.name}`);
      slider.addEventListener("input", () => {
        audio.unlockAndStartBgm();
        sim.state.selectedChannel = id;
        sim.setChannel(id, Number(slider.value));
        audio.playTick();
        syncHud();
      });
      minusBtn.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        sim.state.selectedChannel = id;
        sim.adjustChannel(id, -40);
        audio.playTick();
        syncHud();
      });
      plusBtn.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        sim.state.selectedChannel = id;
        sim.adjustChannel(id, 40);
        audio.playTick();
        syncHud();
      });
      row.addEventListener("pointerdown", () => {
        sim.state.selectedChannel = id;
      });
      ctrls.append(minusBtn, slider, plusBtn);
      row.append(top, ctrls);
      channelControlsRoot.append(row);
      channelRowEls[id] = { row, slider, valEl: valSpan };
    }
    sliderNutrition.addEventListener("input", () => {
      audio.unlockAndStartBgm();
      sim.setNutrition(Number(sliderNutrition.value));
      audio.playTick();
      syncHud();
    });
    btnNutMinus.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      sim.adjustNutrition(-50);
      audio.playTick();
      syncHud();
    });
    btnNutPlus.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      sim.adjustNutrition(50);
      audio.playTick();
      syncHud();
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (sim.state.screen !== "playing") return;
      audio.unlockAndStartBgm();
      const hit = renderer.hitTestNode(e.clientX, e.clientY);
      if (hit) {
        sim.state.selectedChannel = hit;
        const delta = hit === "stress" ? -50 : 50;
        sim.adjustChannel(hit, delta);
        audio.playClick();
        syncHud();
      }
    });
    function startGame() {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.startNewGame();
      syncScreenVisibility();
      syncHud();
    }
    btnStart.addEventListener("click", startGame);
    btnRestart.addEventListener("click", startGame);
    btnNextDay.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.nextDay();
      syncScreenVisibility();
      syncHud();
    });
    btnEndDay.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.endDayNow();
    });
    btnPause.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      sim.state.paused = !sim.state.paused;
      btnPause.textContent = sim.state.paused ? "Resume" : "Pause";
    });
    btnMute.addEventListener("click", () => {
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        const muted = audio.toggleMute();
        btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
        return;
      }
      if (sim.state.screen === "title" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        startGame();
        return;
      }
      if (sim.state.screen === "summary" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        sim.nextDay();
        audio.playClick();
        syncScreenVisibility();
        syncHud();
        return;
      }
      if (sim.state.screen === "gameover" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        startGame();
        return;
      }
      if (sim.state.screen !== "playing") return;
      if (e.key === "1") sim.state.selectedChannel = "basal";
      else if (e.key === "2") sim.state.selectedChannel = "movement";
      else if (e.key === "3") sim.state.selectedChannel = "stress";
      else if (e.key === "4") sim.state.selectedChannel = "repair";
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        sim.adjustChannel(sim.state.selectedChannel, 35);
        audio.playTick();
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        sim.adjustChannel(sim.state.selectedChannel, -35);
        audio.playTick();
      } else if (e.key === "e" || e.key === "E") {
        sim.adjustNutrition(40);
        audio.playTick();
      } else if (e.key === "q" || e.key === "Q") {
        sim.adjustNutrition(-40);
        audio.playTick();
      } else if (e.key === " ") {
        e.preventDefault();
        sim.state.paused = !sim.state.paused;
        btnPause.textContent = sim.state.paused ? "Resume" : "Pause";
      }
      syncHud();
    });
    let lastGamepadPoll = 0;
    function pollGamepad(nowMs) {
      if (nowMs - lastGamepadPoll < 120) return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      if (pad.buttons[0]?.pressed) {
        lastGamepadPoll = nowMs;
        if (sim.state.screen === "title" || sim.state.screen === "gameover") {
          startGame();
          return;
        }
        if (sim.state.screen === "summary") {
          sim.nextDay();
          syncScreenVisibility();
          syncHud();
          return;
        }
      }
      if (sim.state.screen !== "playing") return;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      if (Math.abs(axY) > 0.55) {
        lastGamepadPoll = nowMs;
        const idx = CHANNEL_ORDER.indexOf(sim.state.selectedChannel);
        const nextIdx = (idx + (axY > 0 ? 1 : -1) + CHANNEL_ORDER.length) % CHANNEL_ORDER.length;
        sim.state.selectedChannel = CHANNEL_ORDER[nextIdx];
        syncHud();
      } else if (Math.abs(axX) > 0.45) {
        lastGamepadPoll = nowMs;
        sim.adjustChannel(sim.state.selectedChannel, axX > 0 ? 35 : -35);
        audio.playTick();
        syncHud();
      }
    }
    function renderSummaryModal() {
      const r = sim.state.lastReport;
      if (!r) return;
      document.getElementById("sum-kicker").textContent = `Day ${r.day} Complete \xB7 ${r.profileLabel}`;
      document.getElementById("sum-health").textContent = `${r.avgHealth}%`;
      document.getElementById("sum-burn").textContent = `${r.totalBurn} kcal`;
      document.getElementById("sum-weight").textContent = `${r.weightEnd.toFixed(1)} kg`;
      document.getElementById("sum-insight").textContent = `+${r.insightEarned}`;
      document.getElementById("sum-fact").textContent = r.fact;
      document.getElementById("sum-wallet").textContent = `Insight: ${sim.state.insight}`;
      const grid = document.getElementById("upgrade-grid");
      grid.innerHTML = "";
      for (const u of UPGRADES) {
        const lvl = sim.state.upgrades[u.id];
        const cost = sim.getUpgradeCost(u.id);
        const isMax = lvl >= u.maxLevel;
        const canBuy = !isMax && sim.state.insight >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-name" style="color:${u.color}">${u.name} <span style="color:#8fb3d9">Lv.${lvl}/${u.maxLevel}</span></div>
          <div class="upgrade-desc">${u.tagline}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = "upgrade-btn";
        btn.disabled = !canBuy;
        btn.textContent = isMax ? "MAXED" : `Upgrade \xB7 ${cost} Insight`;
        btn.addEventListener("click", () => {
          if (sim.buyUpgrade(u.id)) {
            audio.playUpgrade();
            renderSummaryModal();
            syncHud();
          }
        });
        card.append(btn);
        grid.append(card);
      }
    }
    function renderGameOverModal() {
      document.getElementById("go-reason").textContent = sim.state.gameOverReason;
      document.getElementById("go-days").textContent = String(sim.state.day);
      document.getElementById("go-score").textContent = String(sim.state.score);
      document.getElementById("go-best").textContent = String(sim.state.highScore);
    }
    function syncScreenVisibility() {
      const sc = sim.state.screen;
      overlayTitle.classList.toggle("hidden", sc !== "title");
      overlaySummary.classList.toggle("hidden", sc !== "summary");
      overlayGameover.classList.toggle("hidden", sc !== "gameover");
      hudLayer.classList.toggle("hidden", sc === "title");
    }
    function syncHud() {
      const s = sim.state;
      hudDay.textContent = String(s.day);
      hudTimer.textContent = `${Math.max(0, Math.ceil(s.dayDuration - s.dayTime))}s`;
      const hp = Math.round(s.health);
      hudHealth.textContent = `${hp}%`;
      hudHealth.style.color = hp < 35 ? "#ff4d6d" : hp < 60 ? "#ffb300" : "#00e676";
      hudHealthBar.style.width = `${hp}%`;
      hudHealthBar.style.backgroundColor = hp < 35 ? "#ff4d6d" : hp < 60 ? "#ffb300" : "#00e676";
      hudWeight.textContent = `${s.weight.toFixed(1)} kg`;
      hudWeight.style.color = Math.abs(s.weight - 70) > 8 ? "#ffb300" : "#edf5ff";
      hudScore.textContent = String(s.score);
      hudInsight.textContent = String(s.insight);
      dockCap.textContent = `${Math.round(s.totalBurn).toLocaleString()} kcal Burn`;
      const basalFloor = sim.getBasalFloor();
      for (const id of CHANNEL_ORDER) {
        const ui = channelRowEls[id];
        const val = Math.round(s.channels[id]);
        ui.valEl.textContent = `${val} kcal`;
        if (document.activeElement !== ui.slider) {
          ui.slider.value = String(val);
        }
        ui.row.classList.toggle("selected", s.selectedChannel === id);
        const isDanger = id === "stress" && val > 420 || id === "basal" && val < basalFloor - 40 || id === "repair" && val < 240;
        ui.row.classList.toggle("danger", isDanger);
      }
      const effIntake = s.nutritionIntake + (s.activeEvent?.intakeDelta ?? 0);
      valNutrition.textContent = `${Math.round(effIntake).toLocaleString()} kcal`;
      if (document.activeElement !== sliderNutrition) {
        sliderNutrition.value = String(Math.round(s.nutritionIntake));
      }
      if (s.warningActive) {
        bannerWarning.classList.add("visible");
        bannerWarningTitle.textContent = `\u26A0 WARNING: ${s.warningReason}`;
        bannerWarningSub.textContent = s.channels.stress > 420 ? "Increase Movement or reduce Stress Inflammation to restore balance!" : "Reallocate daily energy budget immediately!";
      } else {
        bannerWarning.classList.remove("visible");
      }
      if (s.activeEvent && s.screen === "playing") {
        bannerEvent.classList.add("visible");
        bannerEvent.style.borderColor = s.activeEvent.accentColor;
        bannerEventTitle.style.color = s.activeEvent.accentColor;
        bannerEventTitle.textContent = `\u26A1 ${s.activeEvent.title.toUpperCase()} \xB7 ${Math.ceil(
          s.activeEvent.remaining
        )}s`;
        bannerEventSub.textContent = s.activeEvent.subtitle;
      } else {
        bannerEvent.classList.remove("visible");
      }
      updateGameHandleState();
    }
    function handleResize() {
      renderer.resize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    const handle = {
      state: {
        screen: sim.state.screen,
        score: sim.state.score,
        lives: sim.state.lives,
        day: sim.state.day,
        health: sim.state.health,
        weight: sim.state.weight,
        warningActive: sim.state.warningActive,
        player: {
          x: 0,
          y: 0,
          channels: { ...sim.state.channels },
          nutritionIntake: sim.state.nutritionIntake
        }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(sim.state, 0.016);
        syncScreenVisibility();
        syncHud();
      },
      pause() {
        sim.state.paused = true;
        btnPause.textContent = "Resume";
      },
      resume() {
        sim.state.paused = false;
        btnPause.textContent = "Pause";
      },
      startGame,
      adjustChannel(id, delta) {
        sim.adjustChannel(id, delta);
        syncHud();
      },
      setChannel(id, value) {
        sim.setChannel(id, value);
        syncHud();
      },
      setNutrition(kcal) {
        sim.setNutrition(kcal);
        syncHud();
      },
      buyUpgrade(id) {
        const ok = sim.buyUpgrade(id);
        if (ok) renderSummaryModal();
        syncHud();
        return ok;
      },
      nextDay() {
        sim.nextDay();
        syncScreenVisibility();
        syncHud();
      }
    };
    function updateGameHandleState() {
      const s = sim.state;
      handle.state.screen = s.screen;
      handle.state.score = s.score;
      handle.state.lives = s.lives;
      handle.state.day = s.day;
      handle.state.health = Math.round(s.health);
      handle.state.weight = Math.round(s.weight * 10) / 10;
      handle.state.warningActive = s.warningActive;
      handle.state.player = {
        x: Math.round(s.fulcrumAngle * 100),
        y: Math.round(s.health),
        channels: { ...s.channels },
        nutritionIntake: s.nutritionIntake
      };
    }
    window.game = handle;
    let lastTs = performance.now();
    let hudAccum = 0;
    function frame(now) {
      const dt = Math.min(0.1, Math.max(1e-3, (now - lastTs) / 1e3));
      lastTs = now;
      pollGamepad(now);
      sim.step(dt);
      renderer.render(sim.state, dt);
      if (sim.state.warningActive && !sim.state.paused) {
        audio.playSiren(now);
      }
      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        syncHud();
      }
      requestAnimationFrame(frame);
    }
    syncScreenVisibility();
    syncHud();
    requestAnimationFrame(frame);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3NpbS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNpcmVuVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ21ldGFib2xpY19mdWxjcnVtX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbWV0YWJvbGljLm1wMycsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIHN1cmdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdXJnZS53YXYnLFxuICAgICAgc2lyZW46ICdhc3NldHMvYXVkaW8vc2Z4X3NpcmVuLndhdicsXG4gICAgICBkYXlDb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfZGF5X2NvbXBsZXRlLndhdicsXG4gICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgdGhpcy5pbml0KCkudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC40Miwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNTUgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogNjAgfSk7XG4gIH1cblxuICBwbGF5U3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3VyZ2UnLCB7IHZvbHVtZTogMC42OCwgbWluR2FwTXM6IDMwMCB9KTtcbiAgfVxuXG4gIHBsYXlTaXJlbihub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0U2lyZW5UaW1lIDwgMTM1MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNpcmVuVGltZSA9IG5vd01zO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NpcmVuJywgeyB2b2x1bWU6IDAuNDgsIG1pbkdhcE1zOiA5MDAgfSk7XG4gIH1cblxuICBwbGF5RGF5Q29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZGF5Q29tcGxldGUnLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDQwMCB9KTtcbiAgfVxuXG4gIHBsYXlVcGdyYWRlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VwZ3JhZGUnLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2hhbm5lbElkLCBDaGFubmVsTWV0YSwgU3VyZ2VFdmVudCwgVXBncmFkZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0hBTk5FTF9PUkRFUjogQ2hhbm5lbElkW10gPSBbJ2Jhc2FsJywgJ21vdmVtZW50JywgJ3N0cmVzcycsICdyZXBhaXInXTtcblxuZXhwb3J0IGNvbnN0IENIQU5ORUxTOiBSZWNvcmQ8Q2hhbm5lbElkLCBDaGFubmVsTWV0YT4gPSB7XG4gIGJhc2FsOiB7XG4gICAgaWQ6ICdiYXNhbCcsXG4gICAgbmFtZTogJ0Jhc2FsIE1ldGFib2xpc20nLFxuICAgIHNob3J0TmFtZTogJ0Jhc2FsJyxcbiAgICBjb2xvcjogJyMwMEU1RkYnLFxuICAgIGdsb3c6ICdyZ2JhKDAsIDIyOSwgMjU1LCAwLjQ1KScsXG4gICAgbWluU2FmZTogMTAyMCxcbiAgICBtYXhTYWZlOiAxNTUwLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29yZSBvcmdhbiBmdW5jdGlvbiAoYnJhaW4sIGhlYXJ0LCBsaXZlcikuIEtlZXAgYWJvdmUgMSwwMjAga2NhbC4nLFxuICB9LFxuICBtb3ZlbWVudDoge1xuICAgIGlkOiAnbW92ZW1lbnQnLFxuICAgIG5hbWU6ICdNb3ZlbWVudCcsXG4gICAgc2hvcnROYW1lOiAnTW92ZScsXG4gICAgY29sb3I6ICcjRkZCMzAwJyxcbiAgICBnbG93OiAncmdiYSgyNTUsIDE3OSwgMCwgMC40NSknLFxuICAgIG1pblNhZmU6IDI4MCxcbiAgICBtYXhTYWZlOiA5MDAsXG4gICAgZGVzY3JpcHRpb246ICdBY3Rpdml0eSAmIGV4ZXJjaXNlLiBSZWRpcmVjdHMgU3RyZXNzIEluZmxhbW1hdGlvbiBpbnRvIFJlcGFpci4nLFxuICB9LFxuICBzdHJlc3M6IHtcbiAgICBpZDogJ3N0cmVzcycsXG4gICAgbmFtZTogJ1N0cmVzcyBJbmZsYW1tYXRpb24nLFxuICAgIHNob3J0TmFtZTogJ1N0cmVzcycsXG4gICAgY29sb3I6ICcjRkY0RDZEJyxcbiAgICBnbG93OiAncmdiYSgyNTUsIDc3LCAxMDksIDAuNSknLFxuICAgIG1pblNhZmU6IDAsXG4gICAgbWF4U2FmZTogMzgwLFxuICAgIGRlc2NyaXB0aW9uOiAnQ29ydGlzb2wgJiBjaHJvbmljIGluZmxhbW1hdGlvbiBkcmFpbi4gS2VlcCBsb3cgdG8gcHJvdGVjdCBoZWFsdGguJyxcbiAgfSxcbiAgcmVwYWlyOiB7XG4gICAgaWQ6ICdyZXBhaXInLFxuICAgIG5hbWU6ICdDZWxsdWxhciBSZXBhaXInLFxuICAgIHNob3J0TmFtZTogJ1JlcGFpcicsXG4gICAgY29sb3I6ICcjMDBFNjc2JyxcbiAgICBnbG93OiAncmdiYSgwLCAyMzAsIDExOCwgMC40NSknLFxuICAgIG1pblNhZmU6IDMyMCxcbiAgICBtYXhTYWZlOiA4NTAsXG4gICAgZGVzY3JpcHRpb246ICdNdXNjbGUsIGhlYXJ0ICYgY2VsbHVsYXIgbG9uZ2V2aXR5LiBBbXBsaWZpZWQgYnkgcmVndWxhciBNb3ZlbWVudC4nLFxuICB9LFxufTtcblxuZXhwb3J0IHR5cGUgU3VyZ2VUZW1wbGF0ZSA9IE9taXQ8U3VyZ2VFdmVudCwgJ3JlbWFpbmluZyc+O1xuXG5leHBvcnQgY29uc3QgU1VSR0VfRVZFTlRTOiBTdXJnZVRlbXBsYXRlW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvcnRpc29sX3NwaWtlJyxcbiAgICB0aXRsZTogJ0NvcnRpc29sIFNwaWtlJyxcbiAgICBzdWJ0aXRsZTogJ0RlYWRsaW5lIHN0cmVzcyBmbG9vZHMgSW5mbGFtbWF0aW9uIFx1MjAxNCBib29zdCBNb3ZlbWVudCBvciB0cmltIFN0cmVzcyEnLFxuICAgIGR1cmF0aW9uOiA4LjUsXG4gICAgc3RyZXNzUHVzaDogMzQsXG4gICAgbW92ZW1lbnRQdXNoOiAtOCxcbiAgICBiYXNhbERlbWFuZERlbHRhOiAwLFxuICAgIHJlcGFpck11bHQ6IDAuODUsXG4gICAgaW50YWtlRGVsdGE6IDAsXG4gICAgYWNjZW50Q29sb3I6ICcjRkY0RDZEJyxcbiAgICBpc1Bvc2l0aXZlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVza19tYXJhdGhvbicsXG4gICAgdGl0bGU6ICdEZXNrIE1hcmF0aG9uJyxcbiAgICBzdWJ0aXRsZTogJ0xvbmcgc2l0dGluZyBkcmFpbnMgTW92ZW1lbnQgJiBmZWVkcyBjaHJvbmljIEluZmxhbW1hdGlvbi4nLFxuICAgIGR1cmF0aW9uOiA5LjAsXG4gICAgc3RyZXNzUHVzaDogMjYsXG4gICAgbW92ZW1lbnRQdXNoOiAtMjgsXG4gICAgYmFzYWxEZW1hbmREZWx0YTogMCxcbiAgICByZXBhaXJNdWx0OiAwLjksXG4gICAgaW50YWtlRGVsdGE6IDAsXG4gICAgYWNjZW50Q29sb3I6ICcjRkY3MDQzJyxcbiAgICBpc1Bvc2l0aXZlOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2xlZXBsZXNzX25pZ2h0JyxcbiAgICB0aXRsZTogJ1NsZWVwbGVzcyBOaWdodCcsXG4gICAgc3VidGl0bGU6ICdGYXRpZ3VlIHJhaXNlcyBCYXNhbCBkZW1hbmQgJiBTdHJlc3MgXHUyMDE0IHByb3RlY3QgQ2VsbHVsYXIgUmVwYWlyIScsXG4gICAgZHVyYXRpb246IDguNSxcbiAgICBzdHJlc3NQdXNoOiAyNCxcbiAgICBtb3ZlbWVudFB1c2g6IC0xMCxcbiAgICBiYXNhbERlbWFuZERlbHRhOiA5MCxcbiAgICByZXBhaXJNdWx0OiAwLjc4LFxuICAgIGludGFrZURlbHRhOiAwLFxuICAgIGFjY2VudENvbG9yOiAnI0ZGNTI1MicsXG4gICAgaXNQb3NpdGl2ZTogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwcmludF9zZXNzaW9uJyxcbiAgICB0aXRsZTogJ1NwcmludCBTZXNzaW9uJyxcbiAgICBzdWJ0aXRsZTogJ1ZpZ29yb3VzIGJ1cnN0IGJvb3N0cyBNb3ZlbWVudCAmIHNpcGhvbnMgU3RyZXNzIGludG8gUmVwYWlyIScsXG4gICAgZHVyYXRpb246IDcuNSxcbiAgICBzdHJlc3NQdXNoOiAtMjYsXG4gICAgbW92ZW1lbnRQdXNoOiAzMixcbiAgICBiYXNhbERlbWFuZERlbHRhOiAwLFxuICAgIHJlcGFpck11bHQ6IDEuMjUsXG4gICAgaW50YWtlRGVsdGE6IDAsXG4gICAgYWNjZW50Q29sb3I6ICcjRkZCMzAwJyxcbiAgICBpc1Bvc2l0aXZlOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWVwX3JlY292ZXJ5JyxcbiAgICB0aXRsZTogJ0RlZXAgUmVjb3ZlcnkgV2F2ZScsXG4gICAgc3VidGl0bGU6ICdQYXJhc3ltcGF0aGV0aWMgY2FsbSBhbXBsaWZpZXMgQ2VsbHVsYXIgUmVwYWlyIGVmZmljaWVuY3kgKzM1JSEnLFxuICAgIGR1cmF0aW9uOiA3LjUsXG4gICAgc3RyZXNzUHVzaDogLTIyLFxuICAgIG1vdmVtZW50UHVzaDogMCxcbiAgICBiYXNhbERlbWFuZERlbHRhOiAtMzAsXG4gICAgcmVwYWlyTXVsdDogMS4zNSxcbiAgICBpbnRha2VEZWx0YTogMCxcbiAgICBhY2NlbnRDb2xvcjogJyMwMEU2NzYnLFxuICAgIGlzUG9zaXRpdmU6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hlYXZ5X2ZlYXN0JyxcbiAgICB0aXRsZTogJ0NhbG9yaWUgU3VycGx1cyBGZWFzdCcsXG4gICAgc3VidGl0bGU6ICdSaWNoIG1lYWwgYWRkcyArMzIwIGtjYWwgaW50YWtlIFx1MjAxNCB0dW5lIE51dHJpdGlvbiB0byBzdGVhZHkgV2VpZ2h0IScsXG4gICAgZHVyYXRpb246IDguMCxcbiAgICBzdHJlc3NQdXNoOiAxMCxcbiAgICBtb3ZlbWVudFB1c2g6IC02LFxuICAgIGJhc2FsRGVtYW5kRGVsdGE6IDAsXG4gICAgcmVwYWlyTXVsdDogMS4wLFxuICAgIGludGFrZURlbHRhOiAzMjAsXG4gICAgYWNjZW50Q29sb3I6ICcjRkZBNzI2JyxcbiAgICBpc1Bvc2l0aXZlOiBmYWxzZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdtaXRvY2hvbmRyaWEnLFxuICAgIG5hbWU6ICdNaXRvY2hvbmRyaWFsIERlbnNpdHknLFxuICAgIHRhZ2xpbmU6ICcrMTUlIFJlcGFpciBsb25nZXZpdHkgZ2FpbiAmIGxvd2VyIEJhc2FsIGZsb29yLicsXG4gICAgYmFzZUNvc3Q6IDMwLFxuICAgIGNvc3RTdGVwOiAyNSxcbiAgICBtYXhMZXZlbDogNSxcbiAgICBjb2xvcjogJyMwMEU2NzYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3J0aXNvbEJ1ZmZlcicsXG4gICAgbmFtZTogJ0NvcnRpc29sIEJ1ZmZlcicsXG4gICAgdGFnbGluZTogJy0xOCUgU3RyZXNzIEluZmxhbW1hdGlvbiBzdXJnZSBwZW5hbHR5LicsXG4gICAgYmFzZUNvc3Q6IDM1LFxuICAgIGNvc3RTdGVwOiAyNSxcbiAgICBtYXhMZXZlbDogNSxcbiAgICBjb2xvcjogJyMwMEU1RkYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhY3RpdmVSZWNvdmVyeScsXG4gICAgbmFtZTogJ0FjdGl2ZSBSZWNvdmVyeScsXG4gICAgdGFnbGluZTogJysyMiUgU3RyZXNzLXRvLVJlcGFpciBzaXBob24gd2hlbiBib29zdGluZyBNb3ZlbWVudC4nLFxuICAgIGJhc2VDb3N0OiAzNSxcbiAgICBjb3N0U3RlcDogMzAsXG4gICAgbWF4TGV2ZWw6IDUsXG4gICAgY29sb3I6ICcjRkZCMzAwJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFRFVDQVRJT05BTF9GQUNUUzogc3RyaW5nW10gPSBbXG4gICdIdW50ZXItZ2F0aGVyZXJzIHdhbGsgbWlsZXMgZGFpbHkgeWV0IGJ1cm4gbmVhcmx5IHRoZSBzYW1lIH4yLDQwMCBrY2FsL2RheSBhcyBzZWRlbnRhcnkgb2ZmaWNlIHdvcmtlcnMuJyxcbiAgJ1VuZGVyIHRoZSBDb25zdHJhaW5lZCBFbmVyZ3kgTW9kZWwsIGV4ZXJjaXNlIHJlYWxsb2NhdGVzIHlvdXIgZml4ZWQgYnVkZ2V0IGF3YXkgZnJvbSBjaHJvbmljIGluZmxhbW1hdGlvbi4nLFxuICAnTnV0cml0aW9uIGludGFrZSB2ZXJzdXMgZGFpbHkgYnVybiBkcml2ZXMgYm9keSB3ZWlnaHQsIHdoaWxlIG1vdmVtZW50IGFuZCByZXBhaXIgdHJhbnNmb3JtIGxvbmctdGVybSBoZWFsdGguJyxcbiAgJ0hpZ2ggY2hyb25pYyBjb3J0aXNvbCB3YXN0ZXMgcHJlY2lvdXMgbWV0YWJvbGljIGVuZXJneSBvbiBpbmZsYW1tYXRpb24gaW5zdGVhZCBvZiBoZWFydCBhbmQgbXVzY2xlIG1haW50ZW5hbmNlLicsXG4gICdSZWd1bGFyIGFlcm9iaWMgbW92ZW1lbnQgc2lnbmFscyB0aGUgYm9keSB0byBpbnZlc3QgZW5lcmd5IGluIGNlbGx1bGFyIHJlcGFpciByYXRoZXIgdGhhbiBzdHJlc3Mgb3ZlcnJlYWN0aW9uLicsXG4gICdZb3UgY2Fubm90IGVhc2lseSBvdXQtcnVuIGEgbGFyZ2UgY2Fsb3JpZSBzdXJwbHVzLCBidXQgeW91IGNhbiBleGVyY2lzZSB5b3VyIHdheSBvdXQgb2YgY2hyb25pYyBpbmZsYW1tYXRpb24uJyxcbl07XG4iLCAiaW1wb3J0IHsgQ0hBTk5FTF9PUkRFUiwgQ0hBTk5FTFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsSWQsIFNpbVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBGbG93UGFydGljbGUge1xuICBjaGFubmVsOiBDaGFubmVsSWQ7XG4gIHQ6IG51bWJlcjsgLy8gMC4uMSBhbG9uZyBjb25kdWl0XG4gIHNwZWVkOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgc2lwaG9uPzogYm9vbGVhbjsgLy8gYW1iZXIgLT4gZW1lcmFsZCByZWRpcmVjdGVkIHN0cmVzcyBlbmVyZ3khXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTm9kZUhpdGJveCB7XG4gIGlkOiBDaGFubmVsSWQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBJbmZvZ3JhcGhpY1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb3dQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgaGl0Ym94ZXM6IE5vZGVIaXRib3hbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICAvLyBTZWVkIGFuaW1hdGVkIG1ldGFib2xpYyBmbG93IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgY2ggb2YgQ0hBTk5FTF9PUkRFUikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIGNoYW5uZWw6IGNoLFxuICAgICAgICAgIHQ6IE1hdGgucmFuZG9tKCksXG4gICAgICAgICAgc3BlZWQ6IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC4yMixcbiAgICAgICAgICBzaXplOiAyLjQgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gU2lwaG9uIHBhcnRpY2xlcyBzaG93aW5nIE1vdmVtZW50IHJlZGlyZWN0aW5nIFN0cmVzcyAtPiBSZXBhaXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBjaGFubmVsOiAncmVwYWlyJyxcbiAgICAgICAgdDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgICAgc2l6ZTogMy4wLFxuICAgICAgICBzaXBob246IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKGNzc1dpZHRoOiBudW1iZXIsIGNzc0hlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCBjc3NXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIGNzc0hlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0Tm9kZShjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IENoYW5uZWxJZCB8IG51bGwge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGZvciAoY29uc3QgaGIgb2YgdGhpcy5oaXRib3hlcykge1xuICAgICAgY29uc3QgZHggPSB4IC0gaGIueDtcbiAgICAgIGNvbnN0IGR5ID0geSAtIGhiLnk7XG4gICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gaGIuciAqIGhiLnIpIHtcbiAgICAgICAgcmV0dXJuIGhiLmlkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IFNpbVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHN0YXRlKTtcblxuICAgIC8vIENvbXB1dGUgbGF5b3V0IHN0YWdlIChsZWF2ZSByaWdodCBzaWRlIGNsZWFyIGZvciBjb250cm9sIGRvY2sgb24gd2lkZSB2aWV3cG9ydHMpXG4gICAgY29uc3QgaXNOYXJyb3cgPSB0aGlzLndpZHRoIDwgNzYwO1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSAhaXNOYXJyb3cgJiYgdGhpcy5oZWlnaHQgPCA0NjA7XG4gICAgY29uc3QgZG9ja1dpZHRoID0gaXNOYXJyb3dcbiAgICAgID8gMFxuICAgICAgOiBpc1Nob3J0TGFuZHNjYXBlXG4gICAgICA/IE1hdGgubWluKDMxMiwgdGhpcy53aWR0aCAqIDAuMzgpXG4gICAgICA6IE1hdGgubWluKDM1MCwgdGhpcy53aWR0aCAqIDAuMzEpO1xuICAgIGNvbnN0IHN0YWdlTGVmdCA9IDE2O1xuICAgIGNvbnN0IHN0YWdlUmlnaHQgPSB0aGlzLndpZHRoIC0gZG9ja1dpZHRoIC0gMTY7XG4gICAgY29uc3Qgc3RhZ2VUb3AgPSBpc1Nob3J0TGFuZHNjYXBlID8gNDggOiBpc05hcnJvdyA/IDY0IDogNzQ7XG4gICAgY29uc3Qgc3RhZ2VCb3R0b20gPSBpc05hcnJvdyA/IHRoaXMuaGVpZ2h0ICogMC41NiA6IHRoaXMuaGVpZ2h0IC0gKGlzU2hvcnRMYW5kc2NhcGUgPyAxNCA6IDIwKTtcblxuICAgIGNvbnN0IHN0YWdlVyA9IE1hdGgubWF4KDI0MCwgc3RhZ2VSaWdodCAtIHN0YWdlTGVmdCk7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTgwLCBzdGFnZUJvdHRvbSAtIHN0YWdlVG9wKTtcbiAgICBjb25zdCBjeCA9IHN0YWdlTGVmdCArIHN0YWdlVyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHN0YWdlVG9wICsgc3RhZ2VIICogKGlzU2hvcnRMYW5kc2NhcGUgPyAwLjQ0IDogMC40Myk7XG5cbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbihzdGFnZVcsIHN0YWdlSCk7XG4gICAgY29uc3QgcmluZ1JhZGl1cyA9IE1hdGgubWF4KDQyLCBNYXRoLm1pbigxMTgsIG1pbkRpbSAqIChpc1Nob3J0TGFuZHNjYXBlID8gMC4yMiA6IDAuMjQpKSk7XG4gICAgY29uc3QgcmluZ1RoaWNrbmVzcyA9IE1hdGgubWF4KDEzLCByaW5nUmFkaXVzICogMC4yNSk7XG5cbiAgICAvLyA0IG5vZGUgcG9zaXRpb25zIGFycmFuZ2VkIGFyb3VuZCB0aGUgcmluZyBjaGFydFxuICAgIGNvbnN0IHNwcmVhZFggPSBNYXRoLm1pbihzdGFnZVcgKiAwLjM2LCByaW5nUmFkaXVzICogMi4zNSk7XG4gICAgY29uc3Qgc3ByZWFkWSA9IE1hdGgubWluKHN0YWdlSCAqIChpc1Nob3J0TGFuZHNjYXBlID8gMC4yOSA6IDAuMzIpLCByaW5nUmFkaXVzICogMS4zOCk7XG5cbiAgICBjb25zdCBub2RlUG9zOiBSZWNvcmQ8Q2hhbm5lbElkLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0ge1xuICAgICAgYmFzYWw6IHsgeDogY3ggLSBzcHJlYWRYLCB5OiBjeSAtIHNwcmVhZFkgKiAwLjcyIH0sXG4gICAgICBtb3ZlbWVudDogeyB4OiBjeCArIHNwcmVhZFgsIHk6IGN5IC0gc3ByZWFkWSAqIDAuNzIgfSxcbiAgICAgIHN0cmVzczogeyB4OiBjeCAtIHNwcmVhZFgsIHk6IGN5ICsgc3ByZWFkWSAqIDAuNTIgfSxcbiAgICAgIHJlcGFpcjogeyB4OiBjeCArIHNwcmVhZFgsIHk6IGN5ICsgc3ByZWFkWSAqIDAuNTIgfSxcbiAgICB9O1xuXG4gICAgLy8gRHJhdyBhbmltYXRlZCBtZXRhYm9saWMgY29uZHVpdHMgJiBmbG93aW5nIGVuZXJneSBwYXJ0aWNsZXNcbiAgICB0aGlzLmRyYXdDb25kdWl0c0FuZFBhcnRpY2xlcyhjdHgsIHN0YXRlLCBjeCwgY3ksIHJpbmdSYWRpdXMsIG5vZGVQb3MsIGR0KTtcblxuICAgIC8vIERyYXcgY2VudHJhbCB2aWJyYW50IHJpbmcgY2hhcnRcbiAgICB0aGlzLmRyYXdSaW5nQ2hhcnQoY3R4LCBzdGF0ZSwgY3gsIGN5LCByaW5nUmFkaXVzLCByaW5nVGhpY2tuZXNzKTtcblxuICAgIC8vIERyYXcgNCBpbnRlcmFjdGl2ZSBjaGFubmVsIG5vZGVzXG4gICAgdGhpcy5kcmF3Q2hhbm5lbE5vZGVzKGN0eCwgc3RhdGUsIG5vZGVQb3MsIE1hdGgubWF4KDIyLCBNYXRoLm1pbig0MCwgcmluZ1JhZGl1cyAqIDAuMzYpKSk7XG5cbiAgICAvLyBEcmF3IEJhbGFuY2UgU2NhbGUgRnVsY3J1bSB1bmRlcm5lYXRoIHRoZSByaW5nIGNoYXJ0XG4gICAgY29uc3QgZnVsY3J1bVkgPSBNYXRoLm1pbihcbiAgICAgIHN0YWdlQm90dG9tIC0gKGlzU2hvcnRMYW5kc2NhcGUgPyAxOCA6IDI2KSxcbiAgICAgIGN5ICsgcmluZ1JhZGl1cyArIE1hdGgubWF4KDM4LCBzdGFnZUggKiAwLjE2KVxuICAgICk7XG4gICAgY29uc3QgYmVhbUhhbGZXID0gTWF0aC5taW4oc3RhZ2VXICogMC4zMiwgcmluZ1JhZGl1cyAqIDEuOSk7XG4gICAgdGhpcy5kcmF3QmFsYW5jZUZ1bGNydW0oY3R4LCBzdGF0ZSwgY3gsIGZ1bGNydW1ZLCBiZWFtSGFsZlcpO1xuXG4gICAgLy8gRHJhdyBXYXJuaW5nIFNpcmVuIGdsb3dpbmcgcmVkL2FtYmVyIGFsYXJtIG92ZXJsYXkgd2hlbiB1bmJhbGFuY2VkXG4gICAgaWYgKHN0YXRlLndhcm5pbmdJbnRlbnNpdHkgPiAwLjAyKSB7XG4gICAgICB0aGlzLmRyYXdXYXJuaW5nU2lyZW4oY3R4LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogU2ltU3RhdGUpOiB2b2lkIHtcbiAgICAvLyBEZWVwIHNjaWVudGlmaWMgc2xhdGUtbmF2eSByYWRpYWwgZ3JhZGllbnRcbiAgICBjb25zdCBiZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjM2LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQyLFxuICAgICAgNDAsXG4gICAgICB0aGlzLndpZHRoICogMC40LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMCwgJyMxMzIyMzgnKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMC41NSwgJyMwQjE1MjYnKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMSwgJyMwNjBDMTgnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIENyaXNwIHN1YnRsZSBpbmZvZ3JhcGhpYyBjb29yZGluYXRlIGdyaWRcbiAgICBjb25zdCBncmlkID0gNDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAwLCAxODAsIDI1NSwgMC4wNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9ICh0aGlzLndpZHRoICUgZ3JpZCkgKiAwLjU7IHggPCB0aGlzLndpZHRoOyB4ICs9IGdyaWQpIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9ICh0aGlzLmhlaWdodCAlIGdyaWQpICogMC41OyB5IDwgdGhpcy5oZWlnaHQ7IHkgKz0gZ3JpZCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBjb25jZW50cmljIHJhZGFyIHJpbmdzIGJlaGluZCBjZW50ZXJwaWVjZVxuICAgIGNvbnN0IGlzTmFycm93ID0gdGhpcy53aWR0aCA8IDc2MDtcbiAgICBjb25zdCBkb2NrV2lkdGggPSBpc05hcnJvdyA/IDAgOiBNYXRoLm1pbigzNTAsIHRoaXMud2lkdGggKiAwLjMxKTtcbiAgICBjb25zdCBjeCA9ICh0aGlzLndpZHRoIC0gZG9ja1dpZHRoKSAqIDAuNTtcbiAgICBjb25zdCBjeSA9IChpc05hcnJvdyA/IHRoaXMuaGVpZ2h0ICogMC41NiA6IHRoaXMuaGVpZ2h0KSAqIDAuNDU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIHN0YXRlLndhcm5pbmdBY3RpdmVcbiAgICAgICAgPyAncmdiYSgyNTUsIDc3LCAxMDksIDAuMDgpJ1xuICAgICAgICA6ICdyZ2JhKDAsIDIyOSwgMjU1LCAwLjA1NSknO1xuICAgIGZvciAobGV0IHIgPSAxMzA7IHIgPD0gMzEwOyByICs9IDYwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbmR1aXRzQW5kUGFydGljbGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmluZ1I6IG51bWJlcixcbiAgICBub2RlUG9zOiBSZWNvcmQ8Q2hhbm5lbElkLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+LFxuICAgIGR0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gMS4gRHJhdyB0aGUgNCBjdXJ2ZWQgZ2xhc3MgY29uZHVpdHMgZnJvbSBjZW50cmFsIHJpbmcgdG8gZWFjaCBub2RlXG4gICAgZm9yIChjb25zdCBpZCBvZiBDSEFOTkVMX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gQ0hBTk5FTFNbaWRdO1xuICAgICAgY29uc3QgcG9zID0gbm9kZVBvc1tpZF07XG4gICAgICBjb25zdCBzaGFyZSA9IHN0YXRlLmNoYW5uZWxzW2lkXSAvIHN0YXRlLmJ1ZGdldENhcDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihwb3MueSAtIGN5LCBwb3MueCAtIGN4KTtcbiAgICAgIGNvbnN0IHN4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiAocmluZ1IgKyA2KTtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiAocmluZ1IgKyA2KTtcbiAgICAgIGNvbnN0IG1pZFggPSAoc3ggKyBwb3MueCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gc3k7XG5cbiAgICAgIC8vIE91dGVyIGNvbmR1aXQgdHViZVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKG1pZFgsIG1pZFksIHBvcy54LCBwb3MueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODAsIDIyMCwgMjU1LCAwLjA5KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNiArIHNoYXJlICogMTI7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGx1bWlub3VzIGNoYW5uZWxcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG1ldGEuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjI1ICsgc2hhcmUgKiAwLjU1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIgKyBzaGFyZSAqIDY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIElmIE1vdmVtZW50IGlzIGFjdGl2ZWx5IHN1cHByZXNzaW5nIFN0cmVzcyAoPj0gMzYwIGtjYWwpLCBkcmF3IHRoZSBnbG93aW5nIFN0cmVzcyAtPiBSZXBhaXIgcmVkaXJlY3QgYXJjIVxuICAgIGNvbnN0IHNpcGhvblN0cmVuZ3RoID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHN0YXRlLmNoYW5uZWxzLm1vdmVtZW50IC0gMzIwKSAvIDM4MCkpO1xuICAgIGlmIChzaXBob25TdHJlbmd0aCA+IDAuMDUpIHtcbiAgICAgIGNvbnN0IHBTdHJlc3MgPSBub2RlUG9zLnN0cmVzcztcbiAgICAgIGNvbnN0IHBSZXBhaXIgPSBub2RlUG9zLnJlcGFpcjtcbiAgICAgIGNvbnN0IGN0cmxYID0gY3g7XG4gICAgICBjb25zdCBjdHJsWSA9IE1hdGgubWF4KHBTdHJlc3MueSwgcFJlcGFpci55KSArIDI4O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocFN0cmVzcy54LCBwU3RyZXNzLnkpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3RybFgsIGN0cmxZLCBwUmVwYWlyLngsIHBSZXBhaXIueSk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDhdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLnRpbWUgKiAzNjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDAsIDIzMCwgMTE4LCAkezAuMTggKyBzaXBob25TdHJlbmd0aCAqIDAuNDJ9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBVcGRhdGUgJiBkcmF3IGFuaW1hdGVkIGVuZXJneSBwYXJ0aWNsZXMgYWxvbmcgY29uZHVpdHNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmIChwLnNpcGhvbikge1xuICAgICAgICBpZiAoc2lwaG9uU3RyZW5ndGggPD0gMC4wNSkgY29udGludWU7XG4gICAgICAgIHAudCA9IChwLnQgKyBkdCAqIHAuc3BlZWQgKiAoMC42ICsgc2lwaG9uU3RyZW5ndGggKiAxLjEpKSAlIDE7XG4gICAgICAgIGNvbnN0IHAwID0gbm9kZVBvcy5zdHJlc3M7XG4gICAgICAgIGNvbnN0IHAyID0gbm9kZVBvcy5yZXBhaXI7XG4gICAgICAgIGNvbnN0IHAxID0geyB4OiBjeCwgeTogTWF0aC5tYXgocDAueSwgcDIueSkgKyAyOCB9O1xuICAgICAgICBjb25zdCBpbnYgPSAxIC0gcC50O1xuICAgICAgICBjb25zdCBweCA9IGludiAqIGludiAqIHAwLnggKyAyICogaW52ICogcC50ICogcDEueCArIHAudCAqIHAudCAqIHAyLng7XG4gICAgICAgIGNvbnN0IHB5ID0gaW52ICogaW52ICogcDAueSArIDIgKiBpbnYgKiBwLnQgKiBwMS55ICsgcC50ICogcC50ICogcDIueTtcblxuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gcC50IDwgMC40NSA/ICcjRkZCMzAwJyA6ICcjMDBFNjc2JztcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMwMEU2NzYnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzaXBob25TdHJlbmd0aCAqIDAuOTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzaGFyZSA9IHN0YXRlLmNoYW5uZWxzW3AuY2hhbm5lbF0gLyBzdGF0ZS5idWRnZXRDYXA7XG4gICAgICBwLnQgPSAocC50ICsgZHQgKiBwLnNwZWVkICogKDAuNDUgKyBzaGFyZSAqIDIuNCkpICUgMTtcblxuICAgICAgY29uc3QgcG9zID0gbm9kZVBvc1twLmNoYW5uZWxdO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHBvcy55IC0gY3ksIHBvcy54IC0gY3gpO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIChyaW5nUiArIDYpO1xuICAgICAgY29uc3Qgc3kgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIChyaW5nUiArIDYpO1xuICAgICAgY29uc3QgbXggPSAoc3ggKyBwb3MueCkgKiAwLjU7XG4gICAgICBjb25zdCBteSA9IHN5O1xuXG4gICAgICBjb25zdCBpbnYgPSAxIC0gcC50O1xuICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiBzeCArIDIgKiBpbnYgKiBwLnQgKiBteCArIHAudCAqIHAudCAqIHBvcy54O1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBzeSArIDIgKiBpbnYgKiBwLnQgKiBteSArIHAudCAqIHAudCAqIHBvcy55O1xuXG4gICAgICBjb25zdCBtZXRhID0gQ0hBTk5FTFNbcC5jaGFubmVsXTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gbWV0YS5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IG1ldGEuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQgKyBzaGFyZSAqIDAuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUgKiAoMC43NSArIHNoYXJlICogMC44KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmluZ0NoYXJ0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIFNvZnQgZGFyayBiYWNraW5nIGRpc2NcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciArIHRoaWNrbmVzcyAqIDAuNjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTUsIDI5LCAwLjg2KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDE5NSwgMjU1LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciB0cmFjayByaW5nXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4wNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSB0aGlja25lc3M7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gNCB2aWJyYW50IHNlZ21lbnRzXG4gICAgY29uc3QgdG90YWwgPSBNYXRoLm1heCgxLCBzdGF0ZS5idWRnZXRDYXApO1xuICAgIGxldCBzdGFydEFuZ2xlID0gLU1hdGguUEkgKiAwLjU7XG4gICAgY29uc3QgZ2FwID0gMC4wMzU7XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIENIQU5ORUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IHZhbCA9IHN0YXRlLmNoYW5uZWxzW2lkXTtcbiAgICAgIGNvbnN0IGZyYWMgPSB2YWwgLyB0b3RhbDtcbiAgICAgIGNvbnN0IHN3ZWVwID0gTWF0aC5tYXgoMC4wMiwgZnJhYyAqIE1hdGguUEkgKiAyIC0gZ2FwKTtcbiAgICAgIGNvbnN0IGVuZEFuZ2xlID0gc3RhcnRBbmdsZSArIHN3ZWVwO1xuICAgICAgY29uc3QgbWV0YSA9IENIQU5ORUxTW2lkXTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkQ2hhbm5lbCA9PT0gaWQgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBpc0RhbmdlciA9XG4gICAgICAgIChpZCA9PT0gJ3N0cmVzcycgJiYgdmFsID4gNDIwKSB8fFxuICAgICAgICAoaWQgPT09ICdiYXNhbCcgJiYgdmFsIDwgOTgwKSB8fFxuICAgICAgICAoaWQgPT09ICdyZXBhaXInICYmIHZhbCA8IDI0MCk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciArIChpc1NlbGVjdGVkID8gMyA6IDApLCBzdGFydEFuZ2xlLCBlbmRBbmdsZSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtZXRhLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWQgPyB0aGlja25lc3MgKyA0IDogdGhpY2tuZXNzO1xuICAgICAgY3R4LmxpbmVDYXAgPSAnYnV0dCc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBtZXRhLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBpc0RhbmdlclxuICAgICAgICA/IDE4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMTApICogOFxuICAgICAgICA6IGlzU2VsZWN0ZWRcbiAgICAgICAgPyAxOFxuICAgICAgICA6IDEwO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgc3RhcnRBbmdsZSA9IGVuZEFuZ2xlICsgZ2FwO1xuICAgIH1cblxuICAgIC8vIE91dGVyIHRoaW4gZGF5LXByb2dyZXNzIGFyY1xuICAgIGNvbnN0IGRheVByb2cgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzdGF0ZS5kYXlUaW1lIC8gc3RhdGUuZGF5RHVyYXRpb24pKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKyB0aGlja25lc3MgKiAwLjY1LCAtTWF0aC5QSSAqIDAuNSwgLU1hdGguUEkgKiAwLjUgKyBkYXlQcm9nICogTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDBFNUZGJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgdGVsZW1ldHJ5IHJlYWRvdXRcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgY29uc3QgdGl0bGVTaXplID0gTWF0aC5tYXgoMTgsIE1hdGgucm91bmQociAqIDAuMzQpKTtcbiAgICBjb25zdCBzdWJTaXplID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQociAqIDAuMTQpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0YwRjdGRic7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7dGl0bGVTaXplfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxUZXh0KGAke01hdGgucm91bmQoc3RhdGUudG90YWxCdXJuKX1gLCBjeCwgY3kgLSBzdWJTaXplICogMC42NSk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM4RkIzRDknO1xuICAgIGN0eC5mb250ID0gYDcwMCAke3N1YlNpemV9cHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFRleHQoJ0tDQUwgLyBEQVkgQ0FQJywgY3gsIGN5ICsgc3ViU2l6ZSAqIDAuOTUpO1xuXG4gICAgLy8gUHJvZmlsZSBiYWRnZSBpbnNpZGUgcmluZyBib3R0b21cbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUud2FybmluZ0FjdGl2ZSA/ICcjRkY2QjgxJyA6ICcjMDBFNjc2JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxMCwgc3ViU2l6ZSAtIDEpfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxUZXh0KHN0YXRlLnByb2ZpbGVMYWJlbC50b1VwcGVyQ2FzZSgpLCBjeCwgY3kgKyBzdWJTaXplICogMi4yNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hhbm5lbE5vZGVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXRlOiBTaW1TdGF0ZSxcbiAgICBub2RlUG9zOiBSZWNvcmQ8Q2hhbm5lbElkLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+LFxuICAgIG5vZGVSOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5oaXRib3hlcyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBDSEFOTkVMX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gQ0hBTk5FTFNbaWRdO1xuICAgICAgY29uc3QgcG9zID0gbm9kZVBvc1tpZF07XG4gICAgICBjb25zdCB2YWwgPSBNYXRoLnJvdW5kKHN0YXRlLmNoYW5uZWxzW2lkXSk7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKCh2YWwgLyBzdGF0ZS5idWRnZXRDYXApICogMTAwKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGF0ZS5zZWxlY3RlZENoYW5uZWwgPT09IGlkICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgICAgY29uc3QgaXNXYXJuID1cbiAgICAgICAgKGlkID09PSAnc3RyZXNzJyAmJiB2YWwgPiA0MjApIHx8XG4gICAgICAgIChpZCA9PT0gJ2Jhc2FsJyAmJiB2YWwgPCA5ODApIHx8XG4gICAgICAgIChpZCA9PT0gJ3JlcGFpcicgJiYgdmFsIDwgMjQwKTtcblxuICAgICAgdGhpcy5oaXRib3hlcy5wdXNoKHsgaWQsIHg6IHBvcy54LCB5OiBwb3MueSwgcjogbm9kZVIgKyAxMCB9KTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIFB1bHNpbmcgaGFsbyBpZiBkYW5nZXIgb3Igc2VsZWN0ZWRcbiAgICAgIGlmIChpc1dhcm4gfHwgaXNTZWxlY3RlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAoaXNXYXJuID8gOSA6IDQpKSAqIDAuMDg7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIChub2RlUiArIDcpICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNXYXJuID8gJyNGRjRENkQnIDogbWV0YS5jb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjU7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgIH1cblxuICAgICAgLy8gTm9kZSBwbGF0ZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIG5vZGVSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwRDFDMzInO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG1ldGEuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDMuNSA6IDIuNTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IG1ldGEuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IGlzU2VsZWN0ZWQgPyAxNiA6IDg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAgIC8vIFZhbHVlICYgcGVyY2VudGFnZVxuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEyLCBNYXRoLnJvdW5kKG5vZGVSICogMC40NCkpfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dmFsfWAsIHBvcy54LCBwb3MueSAtIDQpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gbWV0YS5jb2xvcjtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKG5vZGVSICogMC4zKSl9cHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dChgJHtwY3R9JWAsIHBvcy54LCBwb3MueSArIG5vZGVSICogMC4zOCk7XG5cbiAgICAgIC8vIE5vZGUgbGFiZWwgcGlsbCBiZWxvdy9hYm92ZVxuICAgICAgY29uc3QgbGFiZWxZID0gaWQgPT09ICdiYXNhbCcgfHwgaWQgPT09ICdtb3ZlbWVudCcgPyBwb3MueSAtIG5vZGVSIC0gMTQgOiBwb3MueSArIG5vZGVSICsgMTU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMTcsIDMyLCAwLjg1KSc7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSBtZXRhLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwIDEycHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsVGV4dCkud2lkdGggKyAxNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QocG9zLnggLSB0dyAqIDAuNSwgbGFiZWxZIC0gOSwgdHcsIDE4LCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsMjU1LDI1NSwwLjEyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRTZGMUZGJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIHBvcy54LCBsYWJlbFkgKyAwLjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWxhbmNlRnVsY3J1bShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdGF0ZTogU2ltU3RhdGUsXG4gICAgY3g6IG51bWJlcixcbiAgICBiYXNlWTogbnVtYmVyLFxuICAgIGhhbGZXOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGVSYWQgPSBzdGF0ZS5mdWxjcnVtQW5nbGUgKiAwLjI0OyAvLyBzbW9vdGggdmlzdWFsIHRpbHQgKC0xNGRlZy4uKzE0ZGVnKVxuICAgIGNvbnN0IHBpdm90WSA9IGJhc2VZIC0gMTg7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gQmFzZSBwZWRlc3RhbCBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAxOTUsIDI1NSwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gaGFsZlcgKiAwLjcyLCBiYXNlWSArIDYpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBoYWxmVyAqIDAuNzIsIGJhc2VZICsgNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gR2xvd2luZyB0cmlhbmd1bGFyIGZ1bGNydW1cbiAgICBjb25zdCBmdWxjcnVtQ29sb3IgPSBzdGF0ZS53YXJuaW5nQWN0aXZlXG4gICAgICA/ICcjRkY0RDZEJ1xuICAgICAgOiBzdGF0ZS5mdWxjcnVtQW5nbGUgPj0gLTAuMVxuICAgICAgPyAnIzAwRTY3NidcbiAgICAgIDogJyNGRkIzMDAnO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIHBpdm90WSk7XG4gICAgY3R4LmxpbmVUbyhjeCAtIDE2LCBiYXNlWSArIDYpO1xuICAgIGN0eC5saW5lVG8oY3ggKyAxNiwgYmFzZVkgKyA2KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMEYyMjNCJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGZ1bGNydW1Db2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGZ1bGNydW1Db2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBUaWx0aW5nIGJhbGFuY2UgYmVhbVxuICAgIGNvbnN0IGx4ID0gY3ggLSBNYXRoLmNvcyhhbmdsZVJhZCkgKiBoYWxmVztcbiAgICBjb25zdCBseSA9IHBpdm90WSAtIE1hdGguc2luKGFuZ2xlUmFkKSAqIGhhbGZXO1xuICAgIGNvbnN0IHJ4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZVJhZCkgKiBoYWxmVztcbiAgICBjb25zdCByeSA9IHBpdm90WSArIE1hdGguc2luKGFuZ2xlUmFkKSAqIGhhbGZXO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obHgsIGx5KTtcbiAgICBjdHgubGluZVRvKHJ4LCByeSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNDQkU0RkYnO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQaXZvdCBodWIgZG90XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHBpdm90WSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmdWxjcnVtQ29sb3I7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExlZnQgcGFuOiBTdHJlc3MgJiBTdGFydmF0aW9uIExvYWRcbiAgICB0aGlzLmRyYXdTY2FsZVBhbihjdHgsIGx4LCBseSwgJyNGRjRENkQnLCAnU1RSRVNTIExPQUQnKTtcbiAgICAvLyBSaWdodCBwYW46IE1vdmVtZW50ICYgUmVwYWlyIFZpdGFsaXR5XG4gICAgdGhpcy5kcmF3U2NhbGVQYW4oY3R4LCByeCwgcnksICcjMDBFNjc2JywgJ1JFUEFJUiBWSVRBTElUWScpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjYWxlUGFuKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsYWJlbDogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gU21hbGwgZ2xvd2luZyB0cmF5IHVuZGVyIGJlYW0gZW5kXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCAtIDE4LCB5ICsgMTApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyAxNiwgeCArIDE4LCB5ICsgMTApO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIHgsIHkgKyAxOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhcm5pbmdTaXJlbihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFNpbVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA3LjUpO1xuICAgIGNvbnN0IGFscGhhID0gc3RhdGUud2FybmluZ0ludGVuc2l0eSAqICgwLjE0ICsgcHVsc2UgKiAwLjIyKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gRnVsbC1zY3JlZW4gZ2xvd2luZyByZWQvYW1iZXIgZWRnZSB2aWduZXR0ZVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjI4LFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MlxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCA2MCwgODAsIDApJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43NSwgYHJnYmEoMjU1LCA4MiwgODIsICR7YWxwaGEgKiAwLjU1fSlgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyNTUsIDQ1LCA3NSwgJHthbHBoYX0pYCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFB1bHNpbmcgY29ybmVyIGFsYXJtIGZyYW1lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAxMTAsIDY0LCAke3N0YXRlLndhcm5pbmdJbnRlbnNpdHkgKiAoMC4zNSArIHB1bHNlICogMC41NSl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LnN0cm9rZVJlY3QoNCwgNCwgdGhpcy53aWR0aCAtIDgsIHRoaXMuaGVpZ2h0IC0gOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENIQU5ORUxfT1JERVIsIEVEVUNBVElPTkFMX0ZBQ1RTLCBTVVJHRV9FVkVOVFMsIFVQR1JBREVTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbElkLCBEYXlSZXBvcnQsIFNpbVN0YXRlLCBTdXJnZUV2ZW50LCBVcGdyYWRlSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvblN1cmdlPzogKGV2OiBTdXJnZUV2ZW50KSA9PiB2b2lkO1xuICBvbkRheUNvbXBsZXRlPzogKHJlcG9ydDogRGF5UmVwb3J0KSA9PiB2b2lkO1xuICBvbkdhbWVPdmVyPzogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2OiBudW1iZXIsIGxvOiBudW1iZXIsIGhpOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobG8sIE1hdGgubWluKGhpLCB2KSk7XG59XG5cbmV4cG9ydCBjbGFzcyBNZXRhYm9saWNTaW0ge1xuICBwdWJsaWMgc3RhdGU6IFNpbVN0YXRlO1xuICBwcml2YXRlIGNiOiBTaW1DYWxsYmFja3M7XG4gIHByaXZhdGUgZXZlbnRJbmRleCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2I6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYiA9IGNiO1xuICAgIHRoaXMuc3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxTdGF0ZSgwLCAxKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGVJbml0aWFsU3RhdGUoaGlnaFNjb3JlOiBudW1iZXIsIGJlc3REYXk6IG51bWJlcik6IFNpbVN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgcGF1c2VkOiBmYWxzZSxcbiAgICAgIGRheTogMSxcbiAgICAgIGRheVRpbWU6IDAsXG4gICAgICBkYXlEdXJhdGlvbjogMzAsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGhpZ2hTY29yZSxcbiAgICAgIGJlc3REYXksXG4gICAgICBpbnNpZ2h0OiAyMCxcblxuICAgICAgYnVkZ2V0Q2FwOiAyNDAwLFxuICAgICAgdG90YWxCdXJuOiAyNDAwLFxuICAgICAgY2hhbm5lbHM6IHtcbiAgICAgICAgYmFzYWw6IDEyMjAsXG4gICAgICAgIG1vdmVtZW50OiAzNDAsXG4gICAgICAgIHN0cmVzczogNDQwLFxuICAgICAgICByZXBhaXI6IDQwMCxcbiAgICAgIH0sXG5cbiAgICAgIG51dHJpdGlvbkludGFrZTogMjQyMCxcbiAgICAgIHdlaWdodDogNzAuMCxcbiAgICAgIGhlYWx0aDogNzYsXG4gICAgICBsaXZlczogMyxcblxuICAgICAgZnVsY3J1bVRhcmdldDogMCxcbiAgICAgIGZ1bGNydW1BbmdsZTogMCxcbiAgICAgIGZ1bGNydW1WZWxvY2l0eTogMCxcblxuICAgICAgd2FybmluZ0FjdGl2ZTogZmFsc2UsXG4gICAgICB3YXJuaW5nUmVhc29uOiAnJyxcbiAgICAgIHdhcm5pbmdJbnRlbnNpdHk6IDAsXG5cbiAgICAgIGFjdGl2ZUV2ZW50OiBudWxsLFxuICAgICAgbmV4dEV2ZW50SW46IDUuNSxcblxuICAgICAgdXBncmFkZXM6IHtcbiAgICAgICAgbWl0b2Nob25kcmlhOiAwLFxuICAgICAgICBjb3J0aXNvbEJ1ZmZlcjogMCxcbiAgICAgICAgYWN0aXZlUmVjb3Zlcnk6IDAsXG4gICAgICB9LFxuXG4gICAgICBzZWxlY3RlZENoYW5uZWw6ICdtb3ZlbWVudCcsXG4gICAgICBwcm9maWxlTGFiZWw6ICdPZmZpY2UgV29ya2VyJyxcblxuICAgICAgbGFzdFJlcG9ydDogbnVsbCxcbiAgICAgIGdhbWVPdmVyUmVhc29uOiAnJyxcblxuICAgICAgZGF5SGVhbHRoU3VtOiAwLFxuICAgICAgZGF5U3RyZXNzU3VtOiAwLFxuICAgICAgZGF5U2FtcGxlczogMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFJlY29yZHMoaGlnaFNjb3JlOiBudW1iZXIsIGJlc3REYXk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5oaWdoU2NvcmUsIGhpZ2hTY29yZSk7XG4gICAgdGhpcy5zdGF0ZS5iZXN0RGF5ID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iZXN0RGF5LCBiZXN0RGF5KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgeyBoaWdoU2NvcmUsIGJlc3REYXkgfSA9IHRoaXMuc3RhdGU7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGhpZ2hTY29yZSwgYmVzdERheSk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgLy8gU3RhcnQgRGF5IDEgaW4gYW4gXCJPZmZpY2UgV29ya2VyXCIgYmFzZWxpbmUgKGVsZXZhdGVkIHN0cmVzcywgbG93IG1vdmVtZW50KVxuICAgIC8vIHNvIGJvb3N0aW5nIE1vdmVtZW50IGltbWVkaWF0ZWx5IHNob3dzIFN0cmVzcyBzaXBob25pbmcgaW50byBSZXBhaXIsIGFuZCB0aGUgZmlyc3QgU3VyZ2UgdHJpZ2dlcnMgdGhlIFdhcm5pbmcgU2lyZW4hXG4gICAgdGhpcy5zdGF0ZS5jaGFubmVscyA9IHtcbiAgICAgIGJhc2FsOiAxMjUwLFxuICAgICAgbW92ZW1lbnQ6IDMwMCxcbiAgICAgIHN0cmVzczogNDAwLFxuICAgICAgcmVwYWlyOiA0NTAsXG4gICAgfTtcbiAgICB0aGlzLnJlY29tcHV0ZURlcml2ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRCYXNhbEZsb29yKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDg4MCwgMTAyMCAtIHRoaXMuc3RhdGUudXBncmFkZXMubWl0b2Nob25kcmlhICogMjgpO1xuICB9XG5cbiAgcHVibGljIGdldFVwZ3JhZGVDb3N0KGlkOiBVcGdyYWRlSWQpOiBudW1iZXIge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIDk5OTtcbiAgICByZXR1cm4gZGVmLmJhc2VDb3N0ICsgdGhpcy5zdGF0ZS51cGdyYWRlc1tpZF0gKiBkZWYuY29zdFN0ZXA7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbHZsID0gdGhpcy5zdGF0ZS51cGdyYWRlc1tpZF07XG4gICAgaWYgKGx2bCA+PSBkZWYubWF4TGV2ZWwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRVcGdyYWRlQ29zdChpZCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuaW5zaWdodCA8IGNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc3RhdGUuaW5zaWdodCAtPSBjb3N0O1xuICAgIHRoaXMuc3RhdGUudXBncmFkZXNbaWRdID0gbHZsICsgMTtcbiAgICB0aGlzLnJlY29tcHV0ZURlcml2ZWQoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0RGF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3N1bW1hcnknKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5kYXkgKz0gMTtcbiAgICB0aGlzLnN0YXRlLmJlc3REYXkgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmJlc3REYXksIHRoaXMuc3RhdGUuZGF5KTtcbiAgICB0aGlzLnN0YXRlLmRheVRpbWUgPSAwO1xuICAgIHRoaXMuc3RhdGUuZGF5SGVhbHRoU3VtID0gMDtcbiAgICB0aGlzLnN0YXRlLmRheVN0cmVzc1N1bSA9IDA7XG4gICAgdGhpcy5zdGF0ZS5kYXlTYW1wbGVzID0gMDtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLm5leHRFdmVudEluID0gTWF0aC5tYXgoMy41LCA1LjUgLSB0aGlzLnN0YXRlLmRheSAqIDAuMjUpO1xuICAgIHRoaXMuc3RhdGUubGFzdFJlcG9ydCA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5yZWNvbXB1dGVEZXJpdmVkKCk7XG4gIH1cblxuICBwdWJsaWMgZW5kRGF5Tm93KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5jb21wbGV0ZURheSgpO1xuICB9XG5cbiAgcHVibGljIHNldE51dHJpdGlvbihrY2FsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLm51dHJpdGlvbkludGFrZSA9IE1hdGgucm91bmQoY2xhbXAoa2NhbCwgMTgwMCwgMzAwMCkgLyAxMCkgKiAxMDtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3ROdXRyaXRpb24oZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2V0TnV0cml0aW9uKHRoaXMuc3RhdGUubnV0cml0aW9uSW50YWtlICsgZGVsdGEpO1xuICB9XG5cbiAgcHVibGljIGFkanVzdENoYW5uZWwoaWQ6IENoYW5uZWxJZCwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2V0Q2hhbm5lbChpZCwgdGhpcy5zdGF0ZS5jaGFubmVsc1tpZF0gKyBkZWx0YSk7XG4gIH1cblxuICAvKipcbiAgICogQ29uc3RyYWluZWQgRW5lcmd5IE1vZGVsIGFsbG9jYXRvcjpcbiAgICogVG90YWwgYWNyb3NzIGFsbCA0IGNoYW5uZWxzIHN0YXlzIHBpbm5lZCB0byBgYnVkZ2V0Q2FwYCAoMjQwMCBrY2FsKS5cbiAgICogUmFpc2luZyBNb3ZlbWVudCBwcmVmZXJlbnRpYWxseSBzaXBob25zIGVuZXJneSBvdXQgb2YgU3RyZXNzIEluZmxhbW1hdGlvblxuICAgKiAoZGVtb25zdHJhdGluZyB0aGUgQ29uc3RyYWluZWQgRW5lcmd5IE1vZGVsKSBhbmQgYm9vc3RzIFJlcGFpciFcbiAgICovXG4gIHB1YmxpYyBzZXRDaGFubmVsKGlkOiBDaGFubmVsSWQsIHJhd1RhcmdldDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FwID0gdGhpcy5zdGF0ZS5idWRnZXRDYXA7XG4gICAgY29uc3QgY2ggPSB0aGlzLnN0YXRlLmNoYW5uZWxzO1xuICAgIGNvbnN0IG1pbnM6IFJlY29yZDxDaGFubmVsSWQsIG51bWJlcj4gPSB7XG4gICAgICBiYXNhbDogNzAwLFxuICAgICAgbW92ZW1lbnQ6IDgwLFxuICAgICAgc3RyZXNzOiA2MCxcbiAgICAgIHJlcGFpcjogMTIwLFxuICAgIH07XG4gICAgY29uc3QgbWF4czogUmVjb3JkPENoYW5uZWxJZCwgbnVtYmVyPiA9IHtcbiAgICAgIGJhc2FsOiAxNjUwLFxuICAgICAgbW92ZW1lbnQ6IDEwNTAsXG4gICAgICBzdHJlc3M6IDk1MCxcbiAgICAgIHJlcGFpcjogOTUwLFxuICAgIH07XG5cbiAgICBjb25zdCB0YXJnZXQgPSBjbGFtcChyYXdUYXJnZXQsIG1pbnNbaWRdLCBtYXhzW2lkXSk7XG4gICAgY29uc3Qgb2xkVmFsID0gY2hbaWRdO1xuICAgIGNvbnN0IGRlbHRhID0gdGFyZ2V0IC0gb2xkVmFsO1xuICAgIGlmIChNYXRoLmFicyhkZWx0YSkgPCAwLjUpIHJldHVybjtcblxuICAgIGNoW2lkXSA9IHRhcmdldDtcblxuICAgIGlmIChpZCA9PT0gJ21vdmVtZW50JyAmJiBkZWx0YSA+IDApIHtcbiAgICAgIC8vIENvbnN0cmFpbmVkIEVuZXJneSBQYXJhZG94OiBpbmNyZWFzaW5nIE1vdmVtZW50IGFjdGl2ZWx5IHB1bGxzIGZyb20gU3RyZXNzIEluZmxhbW1hdGlvbiBmaXJzdCFcbiAgICAgIGNvbnN0IHNpcGhvbkVmZmljaWVuY3kgPSAwLjcyICsgdGhpcy5zdGF0ZS51cGdyYWRlcy5hY3RpdmVSZWNvdmVyeSAqIDAuMDY7XG4gICAgICBjb25zdCBkZXNpcmVkU3RyZXNzUHVsbCA9IGRlbHRhICogc2lwaG9uRWZmaWNpZW5jeTtcbiAgICAgIGNvbnN0IGF2YWlsYWJsZVN0cmVzcyA9IE1hdGgubWF4KDAsIGNoLnN0cmVzcyAtIG1pbnMuc3RyZXNzKTtcbiAgICAgIGNvbnN0IHB1bGxlZEZyb21TdHJlc3MgPSBNYXRoLm1pbihkZXNpcmVkU3RyZXNzUHVsbCwgYXZhaWxhYmxlU3RyZXNzKTtcbiAgICAgIGNoLnN0cmVzcyAtPSBwdWxsZWRGcm9tU3RyZXNzO1xuXG4gICAgICAvLyBBY3RpdmUgUmVjb3ZlcnkgYm9udXM6IGlmIFN0cmVzcyBoYWQgZXh0cmEgaW5mbGFtbWF0aW9uLCByZWRpcmVjdCBhIGJpdCBtb3JlIGZyb20gU3RyZXNzIGludG8gUmVwYWlyIVxuICAgICAgY29uc3QgYm9udXNSZWRpcmVjdCA9IE1hdGgubWluKFxuICAgICAgICBNYXRoLm1heCgwLCBjaC5zdHJlc3MgLSBtaW5zLnN0cmVzcyksXG4gICAgICAgIGRlbHRhICogKDAuMTQgKyB0aGlzLnN0YXRlLnVwZ3JhZGVzLmFjdGl2ZVJlY292ZXJ5ICogMC4wNSlcbiAgICAgICk7XG4gICAgICBjaC5zdHJlc3MgLT0gYm9udXNSZWRpcmVjdDtcbiAgICAgIGNoLnJlcGFpciA9IE1hdGgubWluKG1heHMucmVwYWlyLCBjaC5yZXBhaXIgKyBib251c1JlZGlyZWN0KTtcblxuICAgICAgLy8gUmViYWxhbmNlIGFueSByZW1haW5pbmcgZGlmZmVyZW5jZSBmcm9tIEJhc2FsICYgUmVwYWlyIHByb3BvcnRpb25hbGx5XG4gICAgICB0aGlzLnJlYmFsYW5jZVRvQ2FwKGlkLCBtaW5zLCBtYXhzKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnc3RyZXNzJyAmJiBkZWx0YSA8IDApIHtcbiAgICAgIC8vIFRyaW1taW5nIHN0cmVzcyBkaXJlY3RseSBmZWVkcyBSZXBhaXIgJiBNb3ZlbWVudFxuICAgICAgY29uc3QgZnJlZWQgPSAtZGVsdGE7XG4gICAgICBjaC5yZXBhaXIgPSBNYXRoLm1pbihtYXhzLnJlcGFpciwgY2gucmVwYWlyICsgZnJlZWQgKiAwLjY1KTtcbiAgICAgIGNoLm1vdmVtZW50ID0gTWF0aC5taW4obWF4cy5tb3ZlbWVudCwgY2gubW92ZW1lbnQgKyBmcmVlZCAqIDAuMzUpO1xuICAgICAgdGhpcy5yZWJhbGFuY2VUb0NhcChpZCwgbWlucywgbWF4cyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmViYWxhbmNlVG9DYXAoaWQsIG1pbnMsIG1heHMpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJhbGFuY2VUb0NhcChcbiAgICBsb2NrZWQ6IENoYW5uZWxJZCxcbiAgICBtaW5zOiBSZWNvcmQ8Q2hhbm5lbElkLCBudW1iZXI+LFxuICAgIG1heHM6IFJlY29yZDxDaGFubmVsSWQsIG51bWJlcj5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSB0aGlzLnN0YXRlLmNoYW5uZWxzO1xuICAgIGNvbnN0IGNhcCA9IHRoaXMuc3RhdGUuYnVkZ2V0Q2FwO1xuXG4gICAgZm9yIChsZXQgcGFzcyA9IDA7IHBhc3MgPCAzOyBwYXNzKyspIHtcbiAgICAgIGNvbnN0IHN1bSA9IGNoLmJhc2FsICsgY2gubW92ZW1lbnQgKyBjaC5zdHJlc3MgKyBjaC5yZXBhaXI7XG4gICAgICBsZXQgZGlmZiA9IGNhcCAtIHN1bTtcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA8IDAuMSkgYnJlYWs7XG5cbiAgICAgIGNvbnN0IG90aGVycyA9IENIQU5ORUxfT1JERVIuZmlsdGVyKChrKSA9PiBrICE9PSBsb2NrZWQpO1xuICAgICAgY29uc3Qgd2VpZ2h0cyA9IG90aGVycy5tYXAoKGspID0+IHtcbiAgICAgICAgaWYgKGRpZmYgPiAwKSByZXR1cm4gTWF0aC5tYXgoMCwgbWF4c1trXSAtIGNoW2tdKTtcbiAgICAgICAgcmV0dXJuIE1hdGgubWF4KDAsIGNoW2tdIC0gbWluc1trXSk7XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHRvdGFsV2VpZ2h0ID0gd2VpZ2h0cy5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICAgIGlmICh0b3RhbFdlaWdodCA8PSAwLjAwMSkgYnJlYWs7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3RoZXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGsgPSBvdGhlcnNbaV07XG4gICAgICAgIGNvbnN0IHNoYXJlID0gKHdlaWdodHNbaV0gLyB0b3RhbFdlaWdodCkgKiBkaWZmO1xuICAgICAgICBjaFtrXSA9IGNsYW1wKGNoW2tdICsgc2hhcmUsIG1pbnNba10sIG1heHNba10pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZpbmFsIGV4YWN0IGludGVnZXIgc25hcCBvbiBiYXNhbCBpZiB0aW55IGZsb2F0IGRyaWZ0XG4gICAgY29uc3Qgc3VtID0gY2guYmFzYWwgKyBjaC5tb3ZlbWVudCArIGNoLnN0cmVzcyArIGNoLnJlcGFpcjtcbiAgICBpZiAoTWF0aC5hYnMoY2FwIC0gc3VtKSA+IDAuMDEpIHtcbiAgICAgIGNoLmJhc2FsID0gY2xhbXAoY2guYmFzYWwgKyAoY2FwIC0gc3VtKSwgbWlucy5iYXNhbCwgbWF4cy5iYXNhbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN1cmdlRXZlbnQoKTogdm9pZCB7XG4gICAgY29uc3QgdHBsID0gU1VSR0VfRVZFTlRTW3RoaXMuZXZlbnRJbmRleCAlIFNVUkdFX0VWRU5UUy5sZW5ndGhdO1xuICAgIHRoaXMuZXZlbnRJbmRleCArPSAxO1xuICAgIC8vIFNsaWdodCBkYXkgc2NhbGluZyBmb3IgbmVnYXRpdmUgc3RyZXNzIHN1cmdlc1xuICAgIGNvbnN0IGRheVNjYWxlID0gMSArICh0aGlzLnN0YXRlLmRheSAtIDEpICogMC4xO1xuICAgIGNvbnN0IGJ1ZmZlck11bHQgPSBNYXRoLm1heCgwLjI1LCAxIC0gdGhpcy5zdGF0ZS51cGdyYWRlcy5jb3J0aXNvbEJ1ZmZlciAqIDAuMTgpO1xuXG4gICAgY29uc3QgZXY6IFN1cmdlRXZlbnQgPSB7XG4gICAgICAuLi50cGwsXG4gICAgICByZW1haW5pbmc6IHRwbC5kdXJhdGlvbixcbiAgICAgIHN0cmVzc1B1c2g6XG4gICAgICAgIHRwbC5zdHJlc3NQdXNoID4gMFxuICAgICAgICAgID8gdHBsLnN0cmVzc1B1c2ggKiBkYXlTY2FsZSAqIGJ1ZmZlck11bHRcbiAgICAgICAgICA6IHRwbC5zdHJlc3NQdXNoLFxuICAgIH07XG5cbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUV2ZW50ID0gZXY7XG4gICAgdGhpcy5jYi5vblN1cmdlPy4oZXYpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZURheSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBzYW1wbGVzID0gTWF0aC5tYXgoMSwgcy5kYXlTYW1wbGVzKTtcbiAgICBjb25zdCBhdmdIZWFsdGggPSBzLmRheUhlYWx0aFN1bSAvIHNhbXBsZXM7XG4gICAgY29uc3QgYXZnU3RyZXNzID0gcy5kYXlTdHJlc3NTdW0gLyBzYW1wbGVzO1xuXG4gICAgY29uc3QgaGVhbHRoQm9udXMgPSBNYXRoLnJvdW5kKGF2Z0hlYWx0aCAqIDAuNDUpO1xuICAgIGNvbnN0IHN0cmVzc0JvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoMzgwIC0gYXZnU3RyZXNzKSAqIDAuMDgpKTtcbiAgICBjb25zdCB3ZWlnaHRQZW5hbHR5ID0gTWF0aC5hYnMocy53ZWlnaHQgLSA3MCkgPiA2ID8gLTggOiA4O1xuICAgIGNvbnN0IGluc2lnaHRFYXJuZWQgPSBNYXRoLm1heCgxOCwgaGVhbHRoQm9udXMgKyBzdHJlc3NCb251cyArIHdlaWdodFBlbmFsdHkpO1xuXG4gICAgcy5pbnNpZ2h0ICs9IGluc2lnaHRFYXJuZWQ7XG4gICAgcy5zY29yZSArPSBNYXRoLnJvdW5kKGF2Z0hlYWx0aCAqIDEwICsgc3RyZXNzQm9udXMgKiA2ICsgcy5kYXkgKiA1MCk7XG4gICAgcy5oaWdoU2NvcmUgPSBNYXRoLm1heChzLmhpZ2hTY29yZSwgcy5zY29yZSk7XG4gICAgcy5iZXN0RGF5ID0gTWF0aC5tYXgocy5iZXN0RGF5LCBzLmRheSk7XG5cbiAgICBjb25zdCByZXBvcnQ6IERheVJlcG9ydCA9IHtcbiAgICAgIGRheTogcy5kYXksXG4gICAgICBpbnNpZ2h0RWFybmVkLFxuICAgICAgYXZnSGVhbHRoOiBNYXRoLnJvdW5kKGF2Z0hlYWx0aCksXG4gICAgICBhdmdTdHJlc3M6IE1hdGgucm91bmQoYXZnU3RyZXNzKSxcbiAgICAgIHdlaWdodEVuZDogTWF0aC5yb3VuZChzLndlaWdodCAqIDEwKSAvIDEwLFxuICAgICAgdG90YWxCdXJuOiBNYXRoLnJvdW5kKHMudG90YWxCdXJuKSxcbiAgICAgIHByb2ZpbGVMYWJlbDogcy5wcm9maWxlTGFiZWwsXG4gICAgICBmYWN0OiBFRFVDQVRJT05BTF9GQUNUU1socy5kYXkgLSAxKSAlIEVEVUNBVElPTkFMX0ZBQ1RTLmxlbmd0aF0sXG4gICAgfTtcblxuICAgIHMubGFzdFJlcG9ydCA9IHJlcG9ydDtcbiAgICBzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICBzLndhcm5pbmdBY3RpdmUgPSBmYWxzZTtcbiAgICBzLndhcm5pbmdJbnRlbnNpdHkgPSAwO1xuICAgIHMuc2NyZWVuID0gJ3N1bW1hcnknO1xuICAgIHRoaXMuY2Iub25EYXlDb21wbGV0ZT8uKHJlcG9ydCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZURlcml2ZWQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgY2ggPSBzLmNoYW5uZWxzO1xuXG4gICAgLy8gQ29uc3RyYWluZWQgRW5lcmd5IE1vZGVsOiBldmVuIGRvdWJsaW5nIE1vdmVtZW50IG9ubHkgbnVkZ2VzIFRvdGFsIERhaWx5IEJ1cm4gc2xpZ2h0bHkgKH4yMzYwLi4yNDc1IGtjYWwpXG4gICAgY29uc3QgYWN0aXZpdHlOdWRnZSA9IGNsYW1wKChjaC5tb3ZlbWVudCAtIDM2MCkgKiAwLjExLCAtNDUsIDc1KTtcbiAgICBzLnRvdGFsQnVybiA9IE1hdGgucm91bmQocy5idWRnZXRDYXAgKyBhY3Rpdml0eU51ZGdlKTtcblxuICAgIC8vIEVkdWNhdGlvbmFsIGxpZmVzdHlsZSBwcm9maWxlXG4gICAgaWYgKGNoLm1vdmVtZW50ID49IDU2MCAmJiBjaC5zdHJlc3MgPD0gMjYwKSB7XG4gICAgICBzLnByb2ZpbGVMYWJlbCA9ICdIdW50ZXItR2F0aGVyZXInO1xuICAgIH0gZWxzZSBpZiAoY2gubW92ZW1lbnQgPj0gNDAwICYmIGNoLnN0cmVzcyA8PSAzNjApIHtcbiAgICAgIHMucHJvZmlsZUxhYmVsID0gJ0FjdGl2ZSBQbGFubmVyJztcbiAgICB9IGVsc2UgaWYgKGNoLnN0cmVzcyA+PSA0MzApIHtcbiAgICAgIHMucHJvZmlsZUxhYmVsID0gJ092ZXJzdHJlc3NlZCBEZXNrJztcbiAgICB9IGVsc2Uge1xuICAgICAgcy5wcm9maWxlTGFiZWwgPSAnT2ZmaWNlIFdvcmtlcic7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgd2FybmluZyB0aHJlc2hvbGRzXG4gICAgY29uc3QgYmFzYWxGbG9vciA9IHRoaXMuZ2V0QmFzYWxGbG9vcigpICsgKHMuYWN0aXZlRXZlbnQ/LmJhc2FsRGVtYW5kRGVsdGEgPz8gMCk7XG4gICAgbGV0IHdhcm5SZWFzb24gPSAnJztcbiAgICBpZiAoY2guc3RyZXNzID4gNDMwKSB7XG4gICAgICB3YXJuUmVhc29uID0gJ0hJR0ggU1RSRVNTIElORkxBTU1BVElPTic7XG4gICAgfSBlbHNlIGlmIChjaC5iYXNhbCA8IGJhc2FsRmxvb3IgLSA0MCkge1xuICAgICAgd2FyblJlYXNvbiA9ICdCQVNBTCBNRVRBQk9MSVNNIFNUQVJWRUQnO1xuICAgIH0gZWxzZSBpZiAoY2gucmVwYWlyIDwgMjQwKSB7XG4gICAgICB3YXJuUmVhc29uID0gJ0NFTExVTEFSIFJFUEFJUiBERUZJQ0lUJztcbiAgICB9IGVsc2UgaWYgKHMuaGVhbHRoIDwgMzApIHtcbiAgICAgIHdhcm5SZWFzb24gPSAnQ1JJVElDQUwgTE9OR0VWSVRZIERST1AnO1xuICAgIH0gZWxzZSBpZiAocy53ZWlnaHQgPCA1NiB8fCBzLndlaWdodCA+IDg2KSB7XG4gICAgICB3YXJuUmVhc29uID0gcy53ZWlnaHQgPiA4NiA/ICdDQUxPUklFIFNVUlBMVVMgV0VJR0hUIEdBSU4nIDogJ0NBTE9SSUUgREVGSUNJVCBXRUlHSFQgTE9TUyc7XG4gICAgfVxuXG4gICAgcy53YXJuaW5nQWN0aXZlID0gd2FyblJlYXNvbi5sZW5ndGggPiAwICYmIHMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgcy53YXJuaW5nUmVhc29uID0gd2FyblJlYXNvbjtcblxuICAgIC8vIEZ1bGNydW0gYmFsYW5jZSB0YXJnZXQgKC0xID0gaGVhdnkgc3RyZXNzL3N0YXJ2YXRpb24gbGVmdCwgKzEgPSBoZWFsdGh5IHZpdGFsaXR5IHJpZ2h0KVxuICAgIGNvbnN0IHN0cmVzc0xvYWQgPSBjbGFtcCgoY2guc3RyZXNzIC0gMjIwKSAvIDM2MCwgMCwgMS4yKTtcbiAgICBjb25zdCBiYXNhbFN0YXJ2ZSA9IGNoLmJhc2FsIDwgYmFzYWxGbG9vciA/IGNsYW1wKChiYXNhbEZsb29yIC0gY2guYmFzYWwpIC8gMjIwLCAwLCAxKSA6IDA7XG4gICAgY29uc3QgcmVwYWlyRGVmaWNpdCA9IGNoLnJlcGFpciA8IDMwMCA/IGNsYW1wKCgzMDAgLSBjaC5yZXBhaXIpIC8gMTgwLCAwLCAwLjkpIDogMDtcbiAgICBjb25zdCBsZWZ0TG9hZCA9IHN0cmVzc0xvYWQgKyBiYXNhbFN0YXJ2ZSArIHJlcGFpckRlZmljaXQ7XG5cbiAgICBjb25zdCBtb3ZlbWVudFZpdGFsaXR5ID0gY2xhbXAoKGNoLm1vdmVtZW50IC0gMTgwKSAvIDQ4MCwgMCwgMC44NSk7XG4gICAgY29uc3QgcmVwYWlyVml0YWxpdHkgPSBjbGFtcCgoY2gucmVwYWlyIC0gMjYwKSAvIDQyMCwgMCwgMC44NSk7XG4gICAgY29uc3QgcmlnaHRMb2FkID0gKG1vdmVtZW50Vml0YWxpdHkgKyByZXBhaXJWaXRhbGl0eSkgKiAwLjcyO1xuXG4gICAgcy5mdWxjcnVtVGFyZ2V0ID0gY2xhbXAocmlnaHRMb2FkIC0gbGVmdExvYWQsIC0xLCAxKTtcblxuICAgIC8vIExpdmVzIG1pcnJvciAoMS4uMykgZm9yIHN0YW5kYXJkIEhVRC9wbGF5dGVzdCBjb21wYXRpYmlsaXR5XG4gICAgaWYgKHMuaGVhbHRoIDw9IDApIHMubGl2ZXMgPSAwO1xuICAgIGVsc2UgaWYgKHMuaGVhbHRoIDwgMzQpIHMubGl2ZXMgPSAxO1xuICAgIGVsc2UgaWYgKHMuaGVhbHRoIDwgNjcpIHMubGl2ZXMgPSAyO1xuICAgIGVsc2Ugcy5saXZlcyA9IDM7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gY2xhbXAoZHQsIDAsIDAuMSk7XG5cbiAgICAvLyBBbmltYXRlIGZ1bGNydW0gc3ByaW5nIGV2ZW4gb24gdGl0bGUgc2NyZWVuIChnZW50bGUgaWRsZSBtb3Rpb24pXG4gICAgaWYgKHMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCB0ID0gcGVyZm9ybWFuY2Uubm93KCkgKiAwLjAwMTtcbiAgICAgIHMuZnVsY3J1bVRhcmdldCA9IE1hdGguc2luKHQgKiAwLjkpICogMC4xODtcbiAgICAgIHRoaXMuc3RlcEZ1bGNydW0oY2xhbXBlZER0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwRnVsY3J1bShjbGFtcGVkRHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHMuZGF5VGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBSYW5kb20gTWV0YWJvbGljIFN1cmdlIEV2ZW50IHRpbWVyXG4gICAgaWYgKHMuYWN0aXZlRXZlbnQpIHtcbiAgICAgIHMuYWN0aXZlRXZlbnQucmVtYWluaW5nIC09IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGV2ID0gcy5hY3RpdmVFdmVudDtcblxuICAgICAgLy8gQXBwbHkgY29udGludW91cyBldmVudCBwcmVzc3VyZSB0byBjaGFubmVscyB3aGlsZSBtYWludGFpbmluZyBjb25zdHJhaW5lZCBjYXBcbiAgICAgIGlmIChNYXRoLmFicyhldi5zdHJlc3NQdXNoKSA+IDAuMSkge1xuICAgICAgICB0aGlzLmFwcGx5RXZlbnRTaGlmdCgnc3RyZXNzJywgZXYuc3RyZXNzUHVzaCAqIGNsYW1wZWREdCk7XG4gICAgICB9XG4gICAgICBpZiAoTWF0aC5hYnMoZXYubW92ZW1lbnRQdXNoKSA+IDAuMSkge1xuICAgICAgICB0aGlzLmFwcGx5RXZlbnRTaGlmdCgnbW92ZW1lbnQnLCBldi5tb3ZlbWVudFB1c2ggKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXYucmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgICAgIHMubmV4dEV2ZW50SW4gPSBNYXRoLm1heCg0LjUsIDguMCAtIHMuZGF5ICogMC4zNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHMubmV4dEV2ZW50SW4gLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMubmV4dEV2ZW50SW4gPD0gMCAmJiBzLmRheVRpbWUgPCBzLmRheUR1cmF0aW9uIC0gNSkge1xuICAgICAgICB0aGlzLnNwYXduU3VyZ2VFdmVudCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBiYXNlbGluZSBzZWRlbnRhcnkgZHJpZnQgKGxpZmUgbmF0dXJhbGx5IG51ZGdlcyBzdHJlc3MgdXAgc2xpZ2h0bHkgaWYgbW92ZW1lbnQgaXMgbG93KVxuICAgIGlmIChzLmNoYW5uZWxzLm1vdmVtZW50IDwgMzQwKSB7XG4gICAgICBjb25zdCBzZWRlbnRhcnlTdHJlc3MgPSAoMzQwIC0gcy5jaGFubmVscy5tb3ZlbWVudCkgKiAwLjAyOCAqIGNsYW1wZWREdDtcbiAgICAgIHRoaXMuYXBwbHlFdmVudFNoaWZ0KCdzdHJlc3MnLCBzZWRlbnRhcnlTdHJlc3MpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlRGVyaXZlZCgpO1xuICAgIHRoaXMuc3RlcEZ1bGNydW0oY2xhbXBlZER0KTtcblxuICAgIC8vIE51dHJpdGlvbiBkcml2ZXMgV2VpZ2h0IChJbnRha2UgLSBDb25zdHJhaW5lZCBCdXJuKVxuICAgIGNvbnN0IGVmZmVjdGl2ZUludGFrZSA9IHMubnV0cml0aW9uSW50YWtlICsgKHMuYWN0aXZlRXZlbnQ/LmludGFrZURlbHRhID8/IDApO1xuICAgIGNvbnN0IGtjYWxCYWxhbmNlID0gZWZmZWN0aXZlSW50YWtlIC0gcy50b3RhbEJ1cm47XG4gICAgcy53ZWlnaHQgPSBjbGFtcChzLndlaWdodCArIChrY2FsQmFsYW5jZSAvIDE1MDApICogY2xhbXBlZER0LCA0NiwgOTgpO1xuXG4gICAgLy8gRXhlcmNpc2UgKyBSZXBhaXIgKyBMb3cgU3RyZXNzIGRyaXZlIEhlYWx0aCAmIExvbmdldml0eVxuICAgIGNvbnN0IGNoID0gcy5jaGFubmVscztcbiAgICBjb25zdCBiYXNhbEZsb29yID0gdGhpcy5nZXRCYXNhbEZsb29yKCkgKyAocy5hY3RpdmVFdmVudD8uYmFzYWxEZW1hbmREZWx0YSA/PyAwKTtcbiAgICBjb25zdCBtaXRvTXVsdCA9IDEgKyBzLnVwZ3JhZGVzLm1pdG9jaG9uZHJpYSAqIDAuMTU7XG4gICAgY29uc3QgZXZlbnRSZXBhaXJNdWx0ID0gcy5hY3RpdmVFdmVudD8ucmVwYWlyTXVsdCA/PyAxLjA7XG5cbiAgICAvLyBNb3ZlbWVudCBhbXBsaWZpZXMgUmVwYWlyIGVmZmVjdGl2ZW5lc3MgKENvbnN0cmFpbmVkIEVuZXJneSBzeW5lcmd5KVxuICAgIGNvbnN0IG1vdmVtZW50U3luZXJneSA9IGNsYW1wKDAuNjUgKyAoY2gubW92ZW1lbnQgLyA2MDApICogMC42NSwgMC42NSwgMS40NSk7XG4gICAgY29uc3QgcmVwYWlyR2FpbiA9XG4gICAgICBNYXRoLm1heCgwLCAoY2gucmVwYWlyIC0gMjcwKSAvIDE0MCkgKiBtb3ZlbWVudFN5bmVyZ3kgKiBtaXRvTXVsdCAqIGV2ZW50UmVwYWlyTXVsdCAqIDIuMjtcblxuICAgIGxldCBoZWFsdGhEZWx0YSA9IHJlcGFpckdhaW47XG5cbiAgICAvLyBTdHJlc3MgSW5mbGFtbWF0aW9uIGRyYWluXG4gICAgaWYgKGNoLnN0cmVzcyA+IDM0MCkge1xuICAgICAgaGVhbHRoRGVsdGEgLT0gKChjaC5zdHJlc3MgLSAzNDApIC8gOTApICogMy4xO1xuICAgIH1cbiAgICAvLyBCYXNhbCBzdGFydmF0aW9uIGRyYWluXG4gICAgaWYgKGNoLmJhc2FsIDwgYmFzYWxGbG9vcikge1xuICAgICAgaGVhbHRoRGVsdGEgLT0gKChiYXNhbEZsb29yIC0gY2guYmFzYWwpIC8gODApICogMy42O1xuICAgIH1cbiAgICAvLyBSZXBhaXIgc3RhcnZhdGlvbiBkcmFpblxuICAgIGlmIChjaC5yZXBhaXIgPCAyNjApIHtcbiAgICAgIGhlYWx0aERlbHRhIC09ICgoMjYwIC0gY2gucmVwYWlyKSAvIDcwKSAqIDIuNjtcbiAgICB9XG4gICAgLy8gRXh0cmVtZSB3ZWlnaHQgZHJpZnQgcGVuYWx0eVxuICAgIGNvbnN0IHdlaWdodERldiA9IE1hdGguYWJzKHMud2VpZ2h0IC0gNzApO1xuICAgIGlmICh3ZWlnaHREZXYgPiAxMCkge1xuICAgICAgaGVhbHRoRGVsdGEgLT0gKHdlaWdodERldiAtIDEwKSAqIDAuMjg7XG4gICAgfVxuXG4gICAgcy5oZWFsdGggPSBjbGFtcChzLmhlYWx0aCArIGhlYWx0aERlbHRhICogY2xhbXBlZER0LCAwLCAxMDApO1xuXG4gICAgLy8gU2NvcmUgdGlja3MgdXAgc3RlYWRpbHkgd2hlbiBoZWFsdGh5XG4gICAgaWYgKHMuaGVhbHRoID49IDQ1ICYmICFzLndhcm5pbmdBY3RpdmUpIHtcbiAgICAgIHMuc2NvcmUgKz0gTWF0aC5yb3VuZCgocy5oZWFsdGggKiAwLjE4ICsgKGNoLm1vdmVtZW50IC8gMjAwKSkgKiBjbGFtcGVkRHQgKiAxMCk7XG4gICAgICBzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHMuaGlnaFNjb3JlLCBzLnNjb3JlKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggd2FybmluZyBzaXJlbiBwdWxzZSBpbnRlbnNpdHlcbiAgICBjb25zdCB0YXJnZXRXYXJuID0gcy53YXJuaW5nQWN0aXZlID8gMSA6IDA7XG4gICAgcy53YXJuaW5nSW50ZW5zaXR5ICs9ICh0YXJnZXRXYXJuIC0gcy53YXJuaW5nSW50ZW5zaXR5KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDYpO1xuXG4gICAgLy8gVHJhY2sgZGF5IGF2ZXJhZ2VzXG4gICAgcy5kYXlIZWFsdGhTdW0gKz0gcy5oZWFsdGg7XG4gICAgcy5kYXlTdHJlc3NTdW0gKz0gY2guc3RyZXNzO1xuICAgIHMuZGF5U2FtcGxlcyArPSAxO1xuXG4gICAgLy8gQ2hlY2sgbG9zcyBjb25kaXRpb25cbiAgICBpZiAocy5oZWFsdGggPD0gMC4xKSB7XG4gICAgICBzLmhlYWx0aCA9IDA7XG4gICAgICBzLmxpdmVzID0gMDtcbiAgICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHMud2FybmluZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgcy5nYW1lT3ZlclJlYXNvbiA9XG4gICAgICAgIGNoLnN0cmVzcyA+IDQyMFxuICAgICAgICAgID8gJ0Nocm9uaWMgU3RyZXNzIEluZmxhbW1hdGlvbiBvdmVyd2hlbG1lZCBjZWxsdWxhciByZXBhaXIuJ1xuICAgICAgICAgIDogY2guYmFzYWwgPCBiYXNhbEZsb29yXG4gICAgICAgICAgPyAnQmFzYWwgTWV0YWJvbGlzbSBmZWxsIHRvbyBsb3cgdG8gc3VzdGFpbiBvcmdhbiBmdW5jdGlvbi4nXG4gICAgICAgICAgOiAnQ2VsbHVsYXIgTG9uZ2V2aXR5IGNvbGxhcHNlZCB1bmRlciBtZXRhYm9saWMgaW1iYWxhbmNlLic7XG4gICAgICB0aGlzLmNiLm9uR2FtZU92ZXI/LihzLmdhbWVPdmVyUmVhc29uKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocy53ZWlnaHQgPD0gNDggfHwgcy53ZWlnaHQgPj0gOTYpIHtcbiAgICAgIHMubGl2ZXMgPSAwO1xuICAgICAgcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgcy53YXJuaW5nQWN0aXZlID0gZmFsc2U7XG4gICAgICBzLmdhbWVPdmVyUmVhc29uID1cbiAgICAgICAgcy53ZWlnaHQgPj0gOTZcbiAgICAgICAgICA/ICdTdXN0YWluZWQgTnV0cml0aW9uIHN1cnBsdXMgZHJvdmUgc2V2ZXJlIG1ldGFib2xpYyBvdmVybG9hZC4nXG4gICAgICAgICAgOiAnU3VzdGFpbmVkIE51dHJpdGlvbiBkZWZpY2l0IGNhdXNlZCBzZXZlcmUgZW5lcmd5IGRlcGxldGlvbi4nO1xuICAgICAgdGhpcy5jYi5vbkdhbWVPdmVyPy4ocy5nYW1lT3ZlclJlYXNvbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZGF5IGNvbXBsZXRpb25cbiAgICBpZiAocy5kYXlUaW1lID49IHMuZGF5RHVyYXRpb24pIHtcbiAgICAgIHRoaXMuY29tcGxldGVEYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RXZlbnRTaGlmdChpZDogQ2hhbm5lbElkLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSB0aGlzLnN0YXRlLmNoYW5uZWxzO1xuICAgIGNvbnN0IG1pbnM6IFJlY29yZDxDaGFubmVsSWQsIG51bWJlcj4gPSB7XG4gICAgICBiYXNhbDogNzAwLFxuICAgICAgbW92ZW1lbnQ6IDgwLFxuICAgICAgc3RyZXNzOiA2MCxcbiAgICAgIHJlcGFpcjogMTIwLFxuICAgIH07XG4gICAgY29uc3QgbWF4czogUmVjb3JkPENoYW5uZWxJZCwgbnVtYmVyPiA9IHtcbiAgICAgIGJhc2FsOiAxNjUwLFxuICAgICAgbW92ZW1lbnQ6IDEwNTAsXG4gICAgICBzdHJlc3M6IDk1MCxcbiAgICAgIHJlcGFpcjogOTUwLFxuICAgIH07XG4gICAgY2hbaWRdID0gY2xhbXAoY2hbaWRdICsgZGVsdGEsIG1pbnNbaWRdLCBtYXhzW2lkXSk7XG4gICAgdGhpcy5yZWJhbGFuY2VUb0NhcChpZCwgbWlucywgbWF4cyk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBGdWxjcnVtKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBzdGlmZm5lc3MgPSAxODtcbiAgICBjb25zdCBkYW1waW5nID0gNS41O1xuICAgIGNvbnN0IGFjYyA9IChzLmZ1bGNydW1UYXJnZXQgLSBzLmZ1bGNydW1BbmdsZSkgKiBzdGlmZm5lc3MgLSBzLmZ1bGNydW1WZWxvY2l0eSAqIGRhbXBpbmc7XG4gICAgcy5mdWxjcnVtVmVsb2NpdHkgKz0gYWNjICogZHQ7XG4gICAgcy5mdWxjcnVtQW5nbGUgPSBjbGFtcChzLmZ1bGNydW1BbmdsZSArIHMuZnVsY3J1bVZlbG9jaXR5ICogZHQsIC0xLjE1LCAxLjE1KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENIQU5ORUxfT1JERVIsIENIQU5ORUxTLCBVUEdSQURFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBJbmZvZ3JhcGhpY1JlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBNZXRhYm9saWNTaW0gfSBmcm9tICcuL3NpbSc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxJZCwgR2FtZUhhbmRsZSwgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZHMge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdERheTogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0RGF5OiAxLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgb2ZmbGluZSBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IEluZm9ncmFwaGljUmVuZGVyZXIoY2FudmFzKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgY29uc3QgaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICBjb25zdCBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgY29uc3Qgb3ZlcmxheVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1zdW1tYXJ5JykhO1xuICBjb25zdCBvdmVybGF5R2FtZW92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1nYW1lb3ZlcicpITtcblxuICBjb25zdCBodWREYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRheScpITtcbiAgY29uc3QgaHVkVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJykhO1xuICBjb25zdCBodWRIZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlYWx0aCcpITtcbiAgY29uc3QgaHVkSGVhbHRoQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oZWFsdGgtYmFyJykhO1xuICBjb25zdCBodWRXZWlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdlaWdodCcpITtcbiAgY29uc3QgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBjb25zdCBodWRJbnNpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnNpZ2h0JykhO1xuXG4gIGNvbnN0IGJhbm5lcldhcm5pbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLXdhcm5pbmcnKSE7XG4gIGNvbnN0IGJhbm5lcldhcm5pbmdUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItd2FybmluZy10aXRsZScpITtcbiAgY29uc3QgYmFubmVyV2FybmluZ1N1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItd2FybmluZy1zdWInKSE7XG4gIGNvbnN0IGJhbm5lckV2ZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci1ldmVudCcpITtcbiAgY29uc3QgYmFubmVyRXZlbnRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItZXZlbnQtdGl0bGUnKSE7XG4gIGNvbnN0IGJhbm5lckV2ZW50U3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci1ldmVudC1zdWInKSE7XG5cbiAgY29uc3QgZG9ja0NhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWNhcCcpITtcbiAgY29uc3QgY2hhbm5lbENvbnRyb2xzUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFubmVsLWNvbnRyb2xzJykhO1xuICBjb25zdCBzbGlkZXJOdXRyaXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLW51dHJpdGlvbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvbnN0IHZhbE51dHJpdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbnV0cml0aW9uJykhO1xuICBjb25zdCBidG5OdXRNaW51cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbnV0LW1pbnVzJykhO1xuICBjb25zdCBidG5OdXRQbHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udXQtcGx1cycpITtcblxuICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gIGNvbnN0IGJ0bk5leHREYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtZGF5JykhO1xuICBjb25zdCBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhO1xuICBjb25zdCBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSE7XG4gIGNvbnN0IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIGNvbnN0IGJ0bkVuZERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLWRheScpITtcblxuICBjb25zdCB0aXRsZUNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1oaW50JykhO1xuICBpZiAod2luZG93Lm1hdGNoTWVkaWEgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgIHRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgc2xpZGVycyBvciB0YXAgdGhlIDQgZ2xvd2luZyBub2RlcyB0byByZWJhbGFuY2UgZW5lcmd5JztcbiAgfVxuXG4gIC8vIEJ1aWxkIGNoYW5uZWwgc2xpZGVyIHJvd3Mgb25jZVxuICBjb25zdCBjaGFubmVsUm93RWxzOiBSZWNvcmQ8XG4gICAgQ2hhbm5lbElkLFxuICAgIHsgcm93OiBIVE1MRGl2RWxlbWVudDsgc2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50OyB2YWxFbDogSFRNTFNwYW5FbGVtZW50IH1cbiAgPiA9IHt9IGFzIFJlY29yZDxDaGFubmVsSWQsIHsgcm93OiBIVE1MRGl2RWxlbWVudDsgc2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50OyB2YWxFbDogSFRNTFNwYW5FbGVtZW50IH0+O1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBNZXRhYm9saWNTaW0oe1xuICAgIG9uU3VyZ2U6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTdXJnZSgpO1xuICAgIH0sXG4gICAgb25EYXlDb21wbGV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheURheUNvbXBsZXRlKCk7XG4gICAgICB2b2lkIHBlcnNpc3RSZWNvcmRzKCk7XG4gICAgICByZW5kZXJTdW1tYXJ5TW9kYWwoKTtcbiAgICAgIHN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gICAgfSxcbiAgICBvbkdhbWVPdmVyOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5U2lyZW4ocGVyZm9ybWFuY2Uubm93KCkpO1xuICAgICAgdm9pZCBwZXJzaXN0UmVjb3JkcygpO1xuICAgICAgcmVuZGVyR2FtZU92ZXJNb2RhbCgpO1xuICAgICAgc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgICB9LFxuICB9KTtcblxuICAvLyBMb2FkIHBlcnNpc3RlZCBoaWdoIHNjb3JlXG4gIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUmVjb3Jkcz4oJ21ldGFib2xpY19yZWNvcmRzJywgREVGQVVMVF9SRUNPUkRTKTtcbiAgc2ltLnNldFJlY29yZHMoXG4gICAgTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwLFxuICAgIE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0RGF5KSA/IHNhdmVkLmJlc3REYXkgOiAxXG4gICk7XG5cbiAgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFJlY29yZHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKCdtZXRhYm9saWNfcmVjb3JkcycsIHtcbiAgICAgIGhpZ2hTY29yZTogc2ltLnN0YXRlLmhpZ2hTY29yZSxcbiAgICAgIGJlc3REYXk6IHNpbS5zdGF0ZS5iZXN0RGF5LFxuICAgIH0pO1xuICB9XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgbWV0YWJvbGljX3JlY29yZHM6IHtcbiAgICAgICAgaGlnaFNjb3JlOiBzaW0uc3RhdGUuaGlnaFNjb3JlLFxuICAgICAgICBiZXN0RGF5OiBzaW0uc3RhdGUuYmVzdERheSxcbiAgICAgIH0sXG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxNTAwMCB9XG4gICk7XG5cbiAgZm9yIChjb25zdCBpZCBvZiBDSEFOTkVMX09SREVSKSB7XG4gICAgY29uc3QgbWV0YSA9IENIQU5ORUxTW2lkXTtcbiAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICByb3cuY2xhc3NOYW1lID0gJ2NoYW5uZWwtcm93JztcbiAgICByb3cuZGF0YXNldC5jaGFubmVsID0gaWQ7XG5cbiAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0b3AuY2xhc3NOYW1lID0gJ2NoYW5uZWwtdG9wJztcblxuICAgIGNvbnN0IG5hbWVTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIG5hbWVTcGFuLmNsYXNzTmFtZSA9ICdjaGFubmVsLW5hbWUnO1xuICAgIG5hbWVTcGFuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke21ldGEuY29sb3J9XCI+PC9zcGFuPiR7bWV0YS5uYW1lfWA7XG5cbiAgICBjb25zdCB2YWxTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHZhbFNwYW4uY2xhc3NOYW1lID0gJ2NoYW5uZWwtdmFsJztcbiAgICB2YWxTcGFuLnN0eWxlLmNvbG9yID0gbWV0YS5jb2xvcjtcbiAgICB2YWxTcGFuLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzaW0uc3RhdGUuY2hhbm5lbHNbaWRdKX0ga2NhbGA7XG5cbiAgICB0b3AuYXBwZW5kKG5hbWVTcGFuLCB2YWxTcGFuKTtcblxuICAgIGNvbnN0IGN0cmxzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgY3RybHMuY2xhc3NOYW1lID0gJ3NsaWRlci1jb250cm9scyc7XG5cbiAgICBjb25zdCBtaW51c0J0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIG1pbnVzQnRuLmNsYXNzTmFtZSA9ICdzdGVwLWJ0bic7XG4gICAgbWludXNCdG4udGV4dENvbnRlbnQgPSAnXHUyMjEyJztcbiAgICBtaW51c0J0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgRGVjcmVhc2UgJHttZXRhLm5hbWV9YCk7XG5cbiAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbnB1dCcpO1xuICAgIHNsaWRlci50eXBlID0gJ3JhbmdlJztcbiAgICBzbGlkZXIubWluID0gaWQgPT09ICdiYXNhbCcgPyAnNzAwJyA6IGlkID09PSAnbW92ZW1lbnQnID8gJzgwJyA6IGlkID09PSAnc3RyZXNzJyA/ICc2MCcgOiAnMTIwJztcbiAgICBzbGlkZXIubWF4ID0gaWQgPT09ICdiYXNhbCcgPyAnMTY1MCcgOiBpZCA9PT0gJ21vdmVtZW50JyA/ICcxMDUwJyA6ICc5NTAnO1xuICAgIHNsaWRlci5zdGVwID0gJzEwJztcbiAgICBzbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzaW0uc3RhdGUuY2hhbm5lbHNbaWRdKSk7XG4gICAgc2xpZGVyLnN0eWxlLmFjY2VudENvbG9yID0gbWV0YS5jb2xvcjtcblxuICAgIGNvbnN0IHBsdXNCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBwbHVzQnRuLmNsYXNzTmFtZSA9ICdzdGVwLWJ0bic7XG4gICAgcGx1c0J0bi50ZXh0Q29udGVudCA9ICcrJztcbiAgICBwbHVzQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGBJbmNyZWFzZSAke21ldGEubmFtZX1gKTtcblxuICAgIHNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc3RhdGUuc2VsZWN0ZWRDaGFubmVsID0gaWQ7XG4gICAgICBzaW0uc2V0Q2hhbm5lbChpZCwgTnVtYmVyKHNsaWRlci52YWx1ZSkpO1xuICAgICAgYXVkaW8ucGxheVRpY2soKTtcbiAgICAgIHN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIG1pbnVzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwgPSBpZDtcbiAgICAgIHNpbS5hZGp1c3RDaGFubmVsKGlkLCAtNDApO1xuICAgICAgYXVkaW8ucGxheVRpY2soKTtcbiAgICAgIHN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHBsdXNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0YXRlLnNlbGVjdGVkQ2hhbm5lbCA9IGlkO1xuICAgICAgc2ltLmFkanVzdENoYW5uZWwoaWQsIDQwKTtcbiAgICAgIGF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgICBzeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICByb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzaW0uc3RhdGUuc2VsZWN0ZWRDaGFubmVsID0gaWQ7XG4gICAgfSk7XG5cbiAgICBjdHJscy5hcHBlbmQobWludXNCdG4sIHNsaWRlciwgcGx1c0J0bik7XG4gICAgcm93LmFwcGVuZCh0b3AsIGN0cmxzKTtcbiAgICBjaGFubmVsQ29udHJvbHNSb290LmFwcGVuZChyb3cpO1xuXG4gICAgY2hhbm5lbFJvd0Vsc1tpZF0gPSB7IHJvdywgc2xpZGVyLCB2YWxFbDogdmFsU3BhbiB9O1xuICB9XG5cbiAgLy8gTnV0cml0aW9uIGNvbnRyb2xzXG4gIHNsaWRlck51dHJpdGlvbi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNpbS5zZXROdXRyaXRpb24oTnVtYmVyKHNsaWRlck51dHJpdGlvbi52YWx1ZSkpO1xuICAgIGF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgc3luY0h1ZCgpO1xuICB9KTtcblxuICBidG5OdXRNaW51cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNpbS5hZGp1c3ROdXRyaXRpb24oLTUwKTtcbiAgICBhdWRpby5wbGF5VGljaygpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgYnRuTnV0UGx1cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNpbS5hZGp1c3ROdXRyaXRpb24oNTApO1xuICAgIGF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgc3luY0h1ZCgpO1xuICB9KTtcblxuICAvLyBDYW52YXMgbm9kZSBjbGljayBpbnRlcmFjdGlvblxuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGhpdCA9IHJlbmRlcmVyLmhpdFRlc3ROb2RlKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICBpZiAoaGl0KSB7XG4gICAgICBzaW0uc3RhdGUuc2VsZWN0ZWRDaGFubmVsID0gaGl0O1xuICAgICAgLy8gQ2xpY2tpbmcgU3RyZXNzIHRyaW1zIGl0OyBjbGlja2luZyBCYXNhbC9Nb3ZlbWVudC9SZXBhaXIgYm9vc3RzIGl0IVxuICAgICAgY29uc3QgZGVsdGEgPSBoaXQgPT09ICdzdHJlc3MnID8gLTUwIDogNTA7XG4gICAgICBzaW0uYWRqdXN0Q2hhbm5lbChoaXQsIGRlbHRhKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgZnVuY3Rpb24gc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIHN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gICAgc3luY0h1ZCgpO1xuICB9XG5cbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEdhbWUpO1xuICBidG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRHYW1lKTtcblxuICBidG5OZXh0RGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgc2ltLm5leHREYXkoKTtcbiAgICBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICAgIHN5bmNIdWQoKTtcbiAgfSk7XG5cbiAgYnRuRW5kRGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgc2ltLmVuZERheU5vdygpO1xuICB9KTtcblxuICBidG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHNpbS5zdGF0ZS5wYXVzZWQgPSAhc2ltLnN0YXRlLnBhdXNlZDtcbiAgICBidG5QYXVzZS50ZXh0Q29udGVudCA9IHNpbS5zdGF0ZS5wYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG4gIH0pO1xuXG4gIGJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBidG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAnc3VtbWFyeScgJiYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0ubmV4dERheSgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUua2V5ID09PSAnMScpIHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwgPSAnYmFzYWwnO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwgPSAnbW92ZW1lbnQnO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwgPSAnc3RyZXNzJztcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJzQnKSBzaW0uc3RhdGUuc2VsZWN0ZWRDaGFubmVsID0gJ3JlcGFpcic7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgIHNpbS5hZGp1c3RDaGFubmVsKHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwsIDM1KTtcbiAgICAgIGF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICBzaW0uYWRqdXN0Q2hhbm5lbChzaW0uc3RhdGUuc2VsZWN0ZWRDaGFubmVsLCAtMzUpO1xuICAgICAgYXVkaW8ucGxheVRpY2soKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZScgfHwgZS5rZXkgPT09ICdFJykge1xuICAgICAgc2ltLmFkanVzdE51dHJpdGlvbig0MCk7XG4gICAgICBhdWRpby5wbGF5VGljaygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdxJyB8fCBlLmtleSA9PT0gJ1EnKSB7XG4gICAgICBzaW0uYWRqdXN0TnV0cml0aW9uKC00MCk7XG4gICAgICBhdWRpby5wbGF5VGljaygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2ltLnN0YXRlLnBhdXNlZCA9ICFzaW0uc3RhdGUucGF1c2VkO1xuICAgICAgYnRuUGF1c2UudGV4dENvbnRlbnQgPSBzaW0uc3RhdGUucGF1c2VkID8gJ1Jlc3VtZScgOiAnUGF1c2UnO1xuICAgIH1cbiAgICBzeW5jSHVkKCk7XG4gIH0pO1xuXG4gIC8vIEhhcmR3YXJlIEdhbWVwYWQgcG9sbGluZ1xuICBsZXQgbGFzdEdhbWVwYWRQb2xsID0gMDtcbiAgZnVuY3Rpb24gcG9sbEdhbWVwYWQobm93TXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChub3dNcyAtIGxhc3RHYW1lcGFkUG9sbCA8IDEyMCkgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgJiYgcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICBsYXN0R2FtZXBhZFBvbGwgPSBub3dNcztcbiAgICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnIHx8IHNpbS5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChzaW0uc3RhdGUuc2NyZWVuID09PSAnc3VtbWFyeScpIHtcbiAgICAgICAgc2ltLm5leHREYXkoKTtcbiAgICAgICAgc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgICAgICAgc3luY0h1ZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgY29uc3QgYXhZID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICBpZiAoTWF0aC5hYnMoYXhZKSA+IDAuNTUpIHtcbiAgICAgIGxhc3RHYW1lcGFkUG9sbCA9IG5vd01zO1xuICAgICAgY29uc3QgaWR4ID0gQ0hBTk5FTF9PUkRFUi5pbmRleE9mKHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwpO1xuICAgICAgY29uc3QgbmV4dElkeCA9IChpZHggKyAoYXhZID4gMCA/IDEgOiAtMSkgKyBDSEFOTkVMX09SREVSLmxlbmd0aCkgJSBDSEFOTkVMX09SREVSLmxlbmd0aDtcbiAgICAgIHNpbS5zdGF0ZS5zZWxlY3RlZENoYW5uZWwgPSBDSEFOTkVMX09SREVSW25leHRJZHhdO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH0gZWxzZSBpZiAoTWF0aC5hYnMoYXhYKSA+IDAuNDUpIHtcbiAgICAgIGxhc3RHYW1lcGFkUG9sbCA9IG5vd01zO1xuICAgICAgc2ltLmFkanVzdENoYW5uZWwoc2ltLnN0YXRlLnNlbGVjdGVkQ2hhbm5lbCwgYXhYID4gMCA/IDM1IDogLTM1KTtcbiAgICAgIGF1ZGlvLnBsYXlUaWNrKCk7XG4gICAgICBzeW5jSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gcmVuZGVyU3VtbWFyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBzaW0uc3RhdGUubGFzdFJlcG9ydDtcbiAgICBpZiAoIXIpIHJldHVybjtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWtpY2tlcicpIS50ZXh0Q29udGVudCA9IGBEYXkgJHtyLmRheX0gQ29tcGxldGUgXHUwMEI3ICR7ci5wcm9maWxlTGFiZWx9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWhlYWx0aCcpIS50ZXh0Q29udGVudCA9IGAke3IuYXZnSGVhbHRofSVgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYnVybicpIS50ZXh0Q29udGVudCA9IGAke3IudG90YWxCdXJufSBrY2FsYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXdlaWdodCcpIS50ZXh0Q29udGVudCA9IGAke3Iud2VpZ2h0RW5kLnRvRml4ZWQoMSl9IGtnYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWluc2lnaHQnKSEudGV4dENvbnRlbnQgPSBgKyR7ci5pbnNpZ2h0RWFybmVkfWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1mYWN0JykhLnRleHRDb250ZW50ID0gci5mYWN0O1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0td2FsbGV0JykhLnRleHRDb250ZW50ID0gYEluc2lnaHQ6ICR7c2ltLnN0YXRlLmluc2lnaHR9YDtcblxuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICAgIGdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHUgb2YgVVBHUkFERVMpIHtcbiAgICAgIGNvbnN0IGx2bCA9IHNpbS5zdGF0ZS51cGdyYWRlc1t1LmlkXTtcbiAgICAgIGNvbnN0IGNvc3QgPSBzaW0uZ2V0VXBncmFkZUNvc3QodS5pZCk7XG4gICAgICBjb25zdCBpc01heCA9IGx2bCA+PSB1Lm1heExldmVsO1xuICAgICAgY29uc3QgY2FuQnV5ID0gIWlzTWF4ICYmIHNpbS5zdGF0ZS5pbnNpZ2h0ID49IGNvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtY2FyZCc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1uYW1lXCIgc3R5bGU9XCJjb2xvcjoke3UuY29sb3J9XCI+JHt1Lm5hbWV9IDxzcGFuIHN0eWxlPVwiY29sb3I6IzhmYjNkOVwiPkx2LiR7bHZsfS8ke3UubWF4TGV2ZWx9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke3UudGFnbGluZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndXBncmFkZS1idG4nO1xuICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkJ1eTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGlzTWF4ID8gJ01BWEVEJyA6IGBVcGdyYWRlIFx1MDBCNyAke2Nvc3R9IEluc2lnaHRgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoc2ltLmJ1eVVwZ3JhZGUodS5pZCkpIHtcbiAgICAgICAgICBhdWRpby5wbGF5VXBncmFkZSgpO1xuICAgICAgICAgIHJlbmRlclN1bW1hcnlNb2RhbCgpO1xuICAgICAgICAgIHN5bmNIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNhcmQuYXBwZW5kKGJ0bik7XG4gICAgICBncmlkLmFwcGVuZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiByZW5kZXJHYW1lT3Zlck1vZGFsKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1yZWFzb24nKSEudGV4dENvbnRlbnQgPSBzaW0uc3RhdGUuZ2FtZU92ZXJSZWFzb247XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWRheXMnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcoc2ltLnN0YXRlLmRheSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHNpbS5zdGF0ZS5zY29yZSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcoc2ltLnN0YXRlLmhpZ2hTY29yZSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IHNpbS5zdGF0ZS5zY3JlZW47XG4gICAgb3ZlcmxheVRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjICE9PSAndGl0bGUnKTtcbiAgICBvdmVybGF5U3VtbWFyeS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzYyAhPT0gJ3N1bW1hcnknKTtcbiAgICBvdmVybGF5R2FtZW92ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2MgIT09ICdnYW1lb3ZlcicpO1xuICAgIGh1ZExheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjID09PSAndGl0bGUnKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHNpbS5zdGF0ZTtcbiAgICBodWREYXkudGV4dENvbnRlbnQgPSBTdHJpbmcocy5kYXkpO1xuICAgIGh1ZFRpbWVyLnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5jZWlsKHMuZGF5RHVyYXRpb24gLSBzLmRheVRpbWUpKX1zYDtcblxuICAgIGNvbnN0IGhwID0gTWF0aC5yb3VuZChzLmhlYWx0aCk7XG4gICAgaHVkSGVhbHRoLnRleHRDb250ZW50ID0gYCR7aHB9JWA7XG4gICAgaHVkSGVhbHRoLnN0eWxlLmNvbG9yID0gaHAgPCAzNSA/ICcjZmY0ZDZkJyA6IGhwIDwgNjAgPyAnI2ZmYjMwMCcgOiAnIzAwZTY3Nic7XG4gICAgaHVkSGVhbHRoQmFyLnN0eWxlLndpZHRoID0gYCR7aHB9JWA7XG4gICAgaHVkSGVhbHRoQmFyLnN0eWxlLmJhY2tncm91bmRDb2xvciA9IGhwIDwgMzUgPyAnI2ZmNGQ2ZCcgOiBocCA8IDYwID8gJyNmZmIzMDAnIDogJyMwMGU2NzYnO1xuXG4gICAgaHVkV2VpZ2h0LnRleHRDb250ZW50ID0gYCR7cy53ZWlnaHQudG9GaXhlZCgxKX0ga2dgO1xuICAgIGh1ZFdlaWdodC5zdHlsZS5jb2xvciA9IE1hdGguYWJzKHMud2VpZ2h0IC0gNzApID4gOCA/ICcjZmZiMzAwJyA6ICcjZWRmNWZmJztcblxuICAgIGh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHMuc2NvcmUpO1xuICAgIGh1ZEluc2lnaHQudGV4dENvbnRlbnQgPSBTdHJpbmcocy5pbnNpZ2h0KTtcbiAgICBkb2NrQ2FwLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzLnRvdGFsQnVybikudG9Mb2NhbGVTdHJpbmcoKX0ga2NhbCBCdXJuYDtcblxuICAgIC8vIFN5bmMgc2xpZGVycyAmIGNoYW5uZWwgaGlnaGxpZ2h0c1xuICAgIGNvbnN0IGJhc2FsRmxvb3IgPSBzaW0uZ2V0QmFzYWxGbG9vcigpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgQ0hBTk5FTF9PUkRFUikge1xuICAgICAgY29uc3QgdWkgPSBjaGFubmVsUm93RWxzW2lkXTtcbiAgICAgIGNvbnN0IHZhbCA9IE1hdGgucm91bmQocy5jaGFubmVsc1tpZF0pO1xuICAgICAgdWkudmFsRWwudGV4dENvbnRlbnQgPSBgJHt2YWx9IGtjYWxgO1xuICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHVpLnNsaWRlcikge1xuICAgICAgICB1aS5zbGlkZXIudmFsdWUgPSBTdHJpbmcodmFsKTtcbiAgICAgIH1cbiAgICAgIHVpLnJvdy5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHMuc2VsZWN0ZWRDaGFubmVsID09PSBpZCk7XG4gICAgICBjb25zdCBpc0RhbmdlciA9XG4gICAgICAgIChpZCA9PT0gJ3N0cmVzcycgJiYgdmFsID4gNDIwKSB8fFxuICAgICAgICAoaWQgPT09ICdiYXNhbCcgJiYgdmFsIDwgYmFzYWxGbG9vciAtIDQwKSB8fFxuICAgICAgICAoaWQgPT09ICdyZXBhaXInICYmIHZhbCA8IDI0MCk7XG4gICAgICB1aS5yb3cuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgaXNEYW5nZXIpO1xuICAgIH1cblxuICAgIGNvbnN0IGVmZkludGFrZSA9IHMubnV0cml0aW9uSW50YWtlICsgKHMuYWN0aXZlRXZlbnQ/LmludGFrZURlbHRhID8/IDApO1xuICAgIHZhbE51dHJpdGlvbi50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoZWZmSW50YWtlKS50b0xvY2FsZVN0cmluZygpfSBrY2FsYDtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gc2xpZGVyTnV0cml0aW9uKSB7XG4gICAgICBzbGlkZXJOdXRyaXRpb24udmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzLm51dHJpdGlvbkludGFrZSkpO1xuICAgIH1cblxuICAgIC8vIFdhcm5pbmcgU2lyZW4gYmFubmVyXG4gICAgaWYgKHMud2FybmluZ0FjdGl2ZSkge1xuICAgICAgYmFubmVyV2FybmluZy5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICBiYW5uZXJXYXJuaW5nVGl0bGUudGV4dENvbnRlbnQgPSBgXHUyNkEwIFdBUk5JTkc6ICR7cy53YXJuaW5nUmVhc29ufWA7XG4gICAgICBiYW5uZXJXYXJuaW5nU3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgcy5jaGFubmVscy5zdHJlc3MgPiA0MjBcbiAgICAgICAgICA/ICdJbmNyZWFzZSBNb3ZlbWVudCBvciByZWR1Y2UgU3RyZXNzIEluZmxhbW1hdGlvbiB0byByZXN0b3JlIGJhbGFuY2UhJ1xuICAgICAgICAgIDogJ1JlYWxsb2NhdGUgZGFpbHkgZW5lcmd5IGJ1ZGdldCBpbW1lZGlhdGVseSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICBiYW5uZXJXYXJuaW5nLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgU3VyZ2UgRXZlbnQgYmFubmVyXG4gICAgaWYgKHMuYWN0aXZlRXZlbnQgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgYmFubmVyRXZlbnQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgYmFubmVyRXZlbnQuc3R5bGUuYm9yZGVyQ29sb3IgPSBzLmFjdGl2ZUV2ZW50LmFjY2VudENvbG9yO1xuICAgICAgYmFubmVyRXZlbnRUaXRsZS5zdHlsZS5jb2xvciA9IHMuYWN0aXZlRXZlbnQuYWNjZW50Q29sb3I7XG4gICAgICBiYW5uZXJFdmVudFRpdGxlLnRleHRDb250ZW50ID0gYFx1MjZBMSAke3MuYWN0aXZlRXZlbnQudGl0bGUudG9VcHBlckNhc2UoKX0gXHUwMEI3ICR7TWF0aC5jZWlsKFxuICAgICAgICBzLmFjdGl2ZUV2ZW50LnJlbWFpbmluZ1xuICAgICAgKX1zYDtcbiAgICAgIGJhbm5lckV2ZW50U3ViLnRleHRDb250ZW50ID0gcy5hY3RpdmVFdmVudC5zdWJ0aXRsZTtcbiAgICB9IGVsc2Uge1xuICAgICAgYmFubmVyRXZlbnQuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgd2luZG93LmdhbWUuc3RhdGUgbWlycm9yXG4gICAgdXBkYXRlR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBoYW5kbGluZ1xuICBmdW5jdGlvbiBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgcmVuZGVyZXIucmVzaXplKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICB9XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICBoYW5kbGVSZXNpemUoKTtcblxuICAvLyBUeXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgcGxheXRlc3RpbmdcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46IHNpbS5zdGF0ZS5zY3JlZW4sXG4gICAgICBzY29yZTogc2ltLnN0YXRlLnNjb3JlLFxuICAgICAgbGl2ZXM6IHNpbS5zdGF0ZS5saXZlcyxcbiAgICAgIGRheTogc2ltLnN0YXRlLmRheSxcbiAgICAgIGhlYWx0aDogc2ltLnN0YXRlLmhlYWx0aCxcbiAgICAgIHdlaWdodDogc2ltLnN0YXRlLndlaWdodCxcbiAgICAgIHdhcm5pbmdBY3RpdmU6IHNpbS5zdGF0ZS53YXJuaW5nQWN0aXZlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGNoYW5uZWxzOiB7IC4uLnNpbS5zdGF0ZS5jaGFubmVscyB9LFxuICAgICAgICBudXRyaXRpb25JbnRha2U6IHNpbS5zdGF0ZS5udXRyaXRpb25JbnRha2UsXG4gICAgICB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltLnN0YXRlLCAwLjAxNik7XG4gICAgICBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBzaW0uc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIGJ0blBhdXNlLnRleHRDb250ZW50ID0gJ1Jlc3VtZSc7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBzaW0uc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICBidG5QYXVzZS50ZXh0Q29udGVudCA9ICdQYXVzZSc7XG4gICAgfSxcbiAgICBzdGFydEdhbWUsXG4gICAgYWRqdXN0Q2hhbm5lbChpZDogQ2hhbm5lbElkLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgICBzaW0uYWRqdXN0Q2hhbm5lbChpZCwgZGVsdGEpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH0sXG4gICAgc2V0Q2hhbm5lbChpZDogQ2hhbm5lbElkLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgICBzaW0uc2V0Q2hhbm5lbChpZCwgdmFsdWUpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH0sXG4gICAgc2V0TnV0cml0aW9uKGtjYWw6IG51bWJlcik6IHZvaWQge1xuICAgICAgc2ltLnNldE51dHJpdGlvbihrY2FsKTtcbiAgICAgIHN5bmNIdWQoKTtcbiAgICB9LFxuICAgIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uYnV5VXBncmFkZShpZCk7XG4gICAgICBpZiAob2spIHJlbmRlclN1bW1hcnlNb2RhbCgpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgbmV4dERheSgpOiB2b2lkIHtcbiAgICAgIHNpbS5uZXh0RGF5KCk7XG4gICAgICBzeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICAgICAgc3luY0h1ZCgpO1xuICAgIH0sXG4gIH07XG5cbiAgZnVuY3Rpb24gdXBkYXRlR2FtZUhhbmRsZVN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSBzaW0uc3RhdGU7XG4gICAgaGFuZGxlLnN0YXRlLnNjcmVlbiA9IHMuc2NyZWVuO1xuICAgIGhhbmRsZS5zdGF0ZS5zY29yZSA9IHMuc2NvcmU7XG4gICAgaGFuZGxlLnN0YXRlLmxpdmVzID0gcy5saXZlcztcbiAgICBoYW5kbGUuc3RhdGUuZGF5ID0gcy5kYXk7XG4gICAgaGFuZGxlLnN0YXRlLmhlYWx0aCA9IE1hdGgucm91bmQocy5oZWFsdGgpO1xuICAgIGhhbmRsZS5zdGF0ZS53ZWlnaHQgPSBNYXRoLnJvdW5kKHMud2VpZ2h0ICogMTApIC8gMTA7XG4gICAgaGFuZGxlLnN0YXRlLndhcm5pbmdBY3RpdmUgPSBzLndhcm5pbmdBY3RpdmU7XG4gICAgaGFuZGxlLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIHg6IE1hdGgucm91bmQocy5mdWxjcnVtQW5nbGUgKiAxMDApLFxuICAgICAgeTogTWF0aC5yb3VuZChzLmhlYWx0aCksXG4gICAgICBjaGFubmVsczogeyAuLi5zLmNoYW5uZWxzIH0sXG4gICAgICBudXRyaXRpb25JbnRha2U6IHMubnV0cml0aW9uSW50YWtlLFxuICAgIH07XG4gIH1cblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBNYWluIDYwZnBzIGxvb3BcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBsZXQgaHVkQWNjdW0gPSAwO1xuXG4gIGZ1bmN0aW9uIGZyYW1lKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAuMDAxLCAobm93IC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgICBsYXN0VHMgPSBub3c7XG5cbiAgICBwb2xsR2FtZXBhZChub3cpO1xuICAgIHNpbS5zdGVwKGR0KTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2ltLnN0YXRlLCBkdCk7XG5cbiAgICBpZiAoc2ltLnN0YXRlLndhcm5pbmdBY3RpdmUgJiYgIXNpbS5zdGF0ZS5wYXVzZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXlTaXJlbihub3cpO1xuICAgIH1cblxuICAgIGh1ZEFjY3VtICs9IGR0O1xuICAgIGlmIChodWRBY2N1bSA+PSAwLjA4KSB7XG4gICAgICBodWRBY2N1bSA9IDA7XG4gICAgICBzeW5jSHVkKCk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuXG4gIHN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gIHN5bmNIdWQoKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbn1cblxudm9pZCBib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sWUFBTixNQUFnQjtBQUFBLElBQ2I7QUFBQSxJQUNBLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBRXhCLGNBQWM7QUFDWixXQUFLLE1BQU0sWUFBWTtBQUFBLFFBQ3JCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFNLE9BQXNCO0FBQzFCLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxJQUFJLEtBQUs7QUFBQSxRQUNsQixLQUFLO0FBQUEsUUFDTCxNQUFNO0FBQUEsUUFDTixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxhQUFhO0FBQUEsUUFDYixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssSUFBSSxPQUFPO0FBQ2hCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssS0FBSyxLQUFLLEVBQUUsS0FBSyxNQUFNO0FBQzFCLGVBQUssSUFBSSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsUUFDbkUsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFQSxXQUFpQjtBQUNmLFdBQUssSUFBSSxRQUFRLFFBQVEsRUFBRSxRQUFRLE1BQU0sUUFBUSxNQUFNLFVBQVUsR0FBRyxDQUFDO0FBQUEsSUFDdkU7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssSUFBSSxRQUFRLFNBQVMsRUFBRSxRQUFRLE1BQU0sUUFBUSxNQUFNLFVBQVUsR0FBRyxDQUFDO0FBQUEsSUFDeEU7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssSUFBSSxRQUFRLFNBQVMsRUFBRSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxJQUMzRDtBQUFBLElBRUEsVUFBVSxPQUFxQjtBQUM3QixVQUFJLFFBQVEsS0FBSyxnQkFBZ0IsS0FBTTtBQUN2QyxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLElBQUksUUFBUSxTQUFTLEVBQUUsUUFBUSxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDM0Q7QUFBQSxJQUVBLGtCQUF3QjtBQUN0QixXQUFLLElBQUksUUFBUSxlQUFlLEVBQUUsUUFBUSxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDakU7QUFBQSxJQUVBLGNBQW9CO0FBQ2xCLFdBQUssSUFBSSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFBQSxJQUM3RDtBQUFBLElBRUEsYUFBc0I7QUFDcEIsV0FBSyxJQUFJLE9BQU87QUFDaEIsYUFBTyxLQUFLLElBQUksV0FBVztBQUFBLElBQzdCO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxFQUNGOzs7QUN6RU8sTUFBTSxnQkFBNkIsQ0FBQyxTQUFTLFlBQVksVUFBVSxRQUFRO0FBRTNFLE1BQU0sV0FBMkM7QUFBQSxJQUN0RCxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsVUFBVTtBQUFBLE1BQ1IsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFJTyxNQUFNLGVBQWdDO0FBQUEsSUFDM0M7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osY0FBYztBQUFBLE1BQ2Qsa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osY0FBYztBQUFBLE1BQ2Qsa0JBQWtCO0FBQUEsTUFDbEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxrQkFBa0I7QUFBQSxNQUNsQixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixZQUFZO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFdBQXlCO0FBQUEsSUFDcEM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxJQUNUO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLElBQ1Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG9CQUE4QjtBQUFBLElBQ3pDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxFQUNGOzs7QUNySk8sTUFBTSxzQkFBTixNQUEwQjtBQUFBLElBQ3ZCO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsWUFBNEIsQ0FBQztBQUFBLElBQzdCLFdBQXlCLENBQUM7QUFBQSxJQUVsQyxZQUFZLFFBQTJCO0FBQ3JDLFdBQUssU0FBUztBQUNkLFlBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsSUFBSyxPQUFNLElBQUksTUFBTSx3QkFBd0I7QUFDbEQsV0FBSyxNQUFNO0FBR1gsaUJBQVcsTUFBTSxlQUFlO0FBQzlCLGlCQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixlQUFLLFVBQVUsS0FBSztBQUFBLFlBQ2xCLFNBQVM7QUFBQSxZQUNULEdBQUcsS0FBSyxPQUFPO0FBQUEsWUFDZixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUM5QixNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFFQSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCLFNBQVM7QUFBQSxVQUNULEdBQUcsS0FBSyxPQUFPO0FBQUEsVUFDZixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsUUFDVixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sVUFBa0IsV0FBeUI7QUFDdkQsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLFFBQVE7QUFDbkMsV0FBSyxTQUFTLEtBQUssSUFBSSxLQUFLLFNBQVM7QUFDckMsV0FBSyxPQUFPLFFBQVEsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFDcEQsV0FBSyxPQUFPLFNBQVMsS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLEdBQUc7QUFDdEQsV0FBSyxPQUFPLE1BQU0sUUFBUSxHQUFHLEtBQUssS0FBSztBQUN2QyxXQUFLLE9BQU8sTUFBTSxTQUFTLEdBQUcsS0FBSyxNQUFNO0FBQUEsSUFDM0M7QUFBQSxJQUVPLFlBQVksU0FBaUIsU0FBbUM7QUFDckUsWUFBTSxPQUFPLEtBQUssT0FBTyxzQkFBc0I7QUFDL0MsWUFBTSxJQUFJLFVBQVUsS0FBSztBQUN6QixZQUFNLElBQUksVUFBVSxLQUFLO0FBQ3pCLGlCQUFXLE1BQU0sS0FBSyxVQUFVO0FBQzlCLGNBQU0sS0FBSyxJQUFJLEdBQUc7QUFDbEIsY0FBTSxLQUFLLElBQUksR0FBRztBQUNsQixZQUFJLEtBQUssS0FBSyxLQUFLLE1BQU0sR0FBRyxJQUFJLEdBQUcsR0FBRztBQUNwQyxpQkFBTyxHQUFHO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sT0FBTyxPQUFpQixJQUFrQjtBQUMvQyxXQUFLLFFBQVE7QUFDYixZQUFNLE1BQU0sS0FBSztBQUNqQixVQUFJLEtBQUs7QUFDVCxVQUFJLE1BQU0sS0FBSyxLQUFLLEtBQUssR0FBRztBQUU1QixXQUFLLGFBQWEsS0FBSyxLQUFLO0FBRzVCLFlBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsWUFBTSxtQkFBbUIsQ0FBQyxZQUFZLEtBQUssU0FBUztBQUNwRCxZQUFNLFlBQVksV0FDZCxJQUNBLG1CQUNBLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxJQUFJLElBQy9CLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxJQUFJO0FBQ25DLFlBQU0sWUFBWTtBQUNsQixZQUFNLGFBQWEsS0FBSyxRQUFRLFlBQVk7QUFDNUMsWUFBTSxXQUFXLG1CQUFtQixLQUFLLFdBQVcsS0FBSztBQUN6RCxZQUFNLGNBQWMsV0FBVyxLQUFLLFNBQVMsT0FBTyxLQUFLLFVBQVUsbUJBQW1CLEtBQUs7QUFFM0YsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLGFBQWEsU0FBUztBQUNuRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssY0FBYyxRQUFRO0FBQ25ELFlBQU0sS0FBSyxZQUFZLFNBQVM7QUFDaEMsWUFBTSxLQUFLLFdBQVcsVUFBVSxtQkFBbUIsT0FBTztBQUUxRCxZQUFNLFNBQVMsS0FBSyxJQUFJLFFBQVEsTUFBTTtBQUN0QyxZQUFNLGFBQWEsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssVUFBVSxtQkFBbUIsT0FBTyxLQUFLLENBQUM7QUFDeEYsWUFBTSxnQkFBZ0IsS0FBSyxJQUFJLElBQUksYUFBYSxJQUFJO0FBR3BELFlBQU0sVUFBVSxLQUFLLElBQUksU0FBUyxNQUFNLGFBQWEsSUFBSTtBQUN6RCxZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsbUJBQW1CLE9BQU8sT0FBTyxhQUFhLElBQUk7QUFFckYsWUFBTSxVQUF1RDtBQUFBLFFBQzNELE9BQU8sRUFBRSxHQUFHLEtBQUssU0FBUyxHQUFHLEtBQUssVUFBVSxLQUFLO0FBQUEsUUFDakQsVUFBVSxFQUFFLEdBQUcsS0FBSyxTQUFTLEdBQUcsS0FBSyxVQUFVLEtBQUs7QUFBQSxRQUNwRCxRQUFRLEVBQUUsR0FBRyxLQUFLLFNBQVMsR0FBRyxLQUFLLFVBQVUsS0FBSztBQUFBLFFBQ2xELFFBQVEsRUFBRSxHQUFHLEtBQUssU0FBUyxHQUFHLEtBQUssVUFBVSxLQUFLO0FBQUEsTUFDcEQ7QUFHQSxXQUFLLHlCQUF5QixLQUFLLE9BQU8sSUFBSSxJQUFJLFlBQVksU0FBUyxFQUFFO0FBR3pFLFdBQUssY0FBYyxLQUFLLE9BQU8sSUFBSSxJQUFJLFlBQVksYUFBYTtBQUdoRSxXQUFLLGlCQUFpQixLQUFLLE9BQU8sU0FBUyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxhQUFhLElBQUksQ0FBQyxDQUFDO0FBR3hGLFlBQU0sV0FBVyxLQUFLO0FBQUEsUUFDcEIsZUFBZSxtQkFBbUIsS0FBSztBQUFBLFFBQ3ZDLEtBQUssYUFBYSxLQUFLLElBQUksSUFBSSxTQUFTLElBQUk7QUFBQSxNQUM5QztBQUNBLFlBQU0sWUFBWSxLQUFLLElBQUksU0FBUyxNQUFNLGFBQWEsR0FBRztBQUMxRCxXQUFLLG1CQUFtQixLQUFLLE9BQU8sSUFBSSxVQUFVLFNBQVM7QUFHM0QsVUFBSSxNQUFNLG1CQUFtQixNQUFNO0FBQ2pDLGFBQUssaUJBQWlCLEtBQUssS0FBSztBQUFBLE1BQ2xDO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsYUFBYSxLQUErQixPQUF1QjtBQUV6RSxZQUFNLEtBQUssSUFBSTtBQUFBLFFBQ2IsS0FBSyxRQUFRO0FBQUEsUUFDYixLQUFLLFNBQVM7QUFBQSxRQUNkO0FBQUEsUUFDQSxLQUFLLFFBQVE7QUFBQSxRQUNiLEtBQUssU0FBUztBQUFBLFFBQ2QsS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLE1BQU0sSUFBSTtBQUFBLE1BQ3RDO0FBQ0EsU0FBRyxhQUFhLEdBQUcsU0FBUztBQUM1QixTQUFHLGFBQWEsTUFBTSxTQUFTO0FBQy9CLFNBQUcsYUFBYSxHQUFHLFNBQVM7QUFDNUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsS0FBSyxPQUFPLEtBQUssTUFBTTtBQUcxQyxZQUFNLE9BQU87QUFDYixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSyxLQUFLLFFBQVEsT0FBUSxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssTUFBTTtBQUNqRSxZQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsWUFBSSxPQUFPLEdBQUcsS0FBSyxNQUFNO0FBQUEsTUFDM0I7QUFDQSxlQUFTLElBQUssS0FBSyxTQUFTLE9BQVEsS0FBSyxJQUFJLEtBQUssUUFBUSxLQUFLLE1BQU07QUFDbkUsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxLQUFLLE9BQU8sQ0FBQztBQUFBLE1BQzFCO0FBQ0EsVUFBSSxPQUFPO0FBR1gsWUFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixZQUFNLFlBQVksV0FBVyxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxJQUFJO0FBQ2hFLFlBQU0sTUFBTSxLQUFLLFFBQVEsYUFBYTtBQUN0QyxZQUFNLE1BQU0sV0FBVyxLQUFLLFNBQVMsT0FBTyxLQUFLLFVBQVU7QUFDM0QsVUFBSSxjQUNGLE1BQU0sZ0JBQ0YsNkJBQ0E7QUFDTixlQUFTLElBQUksS0FBSyxLQUFLLEtBQUssS0FBSyxJQUFJO0FBQ25DLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pDLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQUEsSUFFUSx5QkFDTixLQUNBLE9BQ0EsSUFDQSxJQUNBLE9BQ0EsU0FDQSxJQUNNO0FBRU4saUJBQVcsTUFBTSxlQUFlO0FBQzlCLGNBQU0sT0FBTyxTQUFTLEVBQUU7QUFDeEIsY0FBTSxNQUFNLFFBQVEsRUFBRTtBQUN0QixjQUFNLFFBQVEsTUFBTSxTQUFTLEVBQUUsSUFBSSxNQUFNO0FBQ3pDLGNBQU0sUUFBUSxLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDL0MsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxRQUFRO0FBQzNDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUs7QUFDNUIsY0FBTSxPQUFPO0FBR2IsWUFBSSxLQUFLO0FBQ1QsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksRUFBRTtBQUNqQixZQUFJLGlCQUFpQixNQUFNLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQztBQUM3QyxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZLElBQUksUUFBUTtBQUM1QixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU87QUFHWCxZQUFJLGNBQWMsS0FBSztBQUN2QixZQUFJLGNBQWMsT0FBTyxRQUFRO0FBQ2pDLFlBQUksWUFBWSxJQUFJLFFBQVE7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFlBQU0saUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLE1BQU0sU0FBUyxXQUFXLE9BQU8sR0FBRyxDQUFDO0FBQ3JGLFVBQUksaUJBQWlCLE1BQU07QUFDekIsY0FBTSxVQUFVLFFBQVE7QUFDeEIsY0FBTSxVQUFVLFFBQVE7QUFDeEIsY0FBTSxRQUFRO0FBQ2QsY0FBTSxRQUFRLEtBQUssSUFBSSxRQUFRLEdBQUcsUUFBUSxDQUFDLElBQUk7QUFDL0MsWUFBSSxLQUFLO0FBQ1QsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDL0IsWUFBSSxpQkFBaUIsT0FBTyxPQUFPLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDdkQsWUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsWUFBSSxpQkFBaUIsQ0FBQyxLQUFLLE9BQU87QUFDbEMsWUFBSSxjQUFjLHFCQUFxQixPQUFPLGlCQUFpQixJQUFJO0FBQ25FLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsWUFBSSxFQUFFLFFBQVE7QUFDWixjQUFJLGtCQUFrQixLQUFNO0FBQzVCLFlBQUUsS0FBSyxFQUFFLElBQUksS0FBSyxFQUFFLFNBQVMsTUFBTSxpQkFBaUIsUUFBUTtBQUM1RCxnQkFBTSxLQUFLLFFBQVE7QUFDbkIsZ0JBQU0sS0FBSyxRQUFRO0FBQ25CLGdCQUFNLEtBQUssRUFBRSxHQUFHLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQyxJQUFJLEdBQUc7QUFDakQsZ0JBQU1BLE9BQU0sSUFBSSxFQUFFO0FBQ2xCLGdCQUFNQyxNQUFLRCxPQUFNQSxPQUFNLEdBQUcsSUFBSSxJQUFJQSxPQUFNLEVBQUUsSUFBSSxHQUFHLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxHQUFHO0FBQ3BFLGdCQUFNRSxNQUFLRixPQUFNQSxPQUFNLEdBQUcsSUFBSSxJQUFJQSxPQUFNLEVBQUUsSUFBSSxHQUFHLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxHQUFHO0FBRXBFLGNBQUksS0FBSztBQUNULGNBQUksWUFBWSxFQUFFLElBQUksT0FBTyxZQUFZO0FBQ3pDLGNBQUksY0FBYztBQUNsQixjQUFJLGFBQWE7QUFDakIsY0FBSSxjQUFjLGlCQUFpQjtBQUNuQyxjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUlDLEtBQUlDLEtBQUksRUFBRSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdEMsY0FBSSxLQUFLO0FBQ1QsY0FBSSxRQUFRO0FBQ1o7QUFBQSxRQUNGO0FBRUEsY0FBTSxRQUFRLE1BQU0sU0FBUyxFQUFFLE9BQU8sSUFBSSxNQUFNO0FBQ2hELFVBQUUsS0FBSyxFQUFFLElBQUksS0FBSyxFQUFFLFNBQVMsT0FBTyxRQUFRLFFBQVE7QUFFcEQsY0FBTSxNQUFNLFFBQVEsRUFBRSxPQUFPO0FBQzdCLGNBQU0sUUFBUSxLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDL0MsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxRQUFRO0FBQzNDLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUTtBQUMzQyxjQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUs7QUFDMUIsY0FBTSxLQUFLO0FBRVgsY0FBTSxNQUFNLElBQUksRUFBRTtBQUNsQixjQUFNLEtBQUssTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLEVBQUUsSUFBSSxLQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksSUFBSTtBQUNqRSxjQUFNLEtBQUssTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLEVBQUUsSUFBSSxLQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksSUFBSTtBQUVqRSxjQUFNLE9BQU8sU0FBUyxFQUFFLE9BQU87QUFDL0IsWUFBSSxLQUFLO0FBQ1QsWUFBSSxZQUFZLEtBQUs7QUFDckIsWUFBSSxjQUFjLEtBQUs7QUFDdkIsWUFBSSxhQUFhO0FBQ2pCLFlBQUksY0FBYyxNQUFNLFFBQVE7QUFDaEMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLFFBQVEsT0FBTyxRQUFRLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM3RCxZQUFJLEtBQUs7QUFDVCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FDTixLQUNBLE9BQ0EsSUFDQSxJQUNBLEdBQ0EsV0FDTTtBQUVOLFVBQUksS0FBSztBQUNULFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLElBQUksSUFBSSxZQUFZLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFHWCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqQyxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUdYLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDekMsVUFBSSxhQUFhLENBQUMsS0FBSyxLQUFLO0FBQzVCLFlBQU0sTUFBTTtBQUVaLGlCQUFXLE1BQU0sZUFBZTtBQUM5QixjQUFNLE1BQU0sTUFBTSxTQUFTLEVBQUU7QUFDN0IsY0FBTSxPQUFPLE1BQU07QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxNQUFNLE9BQU8sS0FBSyxLQUFLLElBQUksR0FBRztBQUNyRCxjQUFNLFdBQVcsYUFBYTtBQUM5QixjQUFNLE9BQU8sU0FBUyxFQUFFO0FBRXhCLGNBQU0sYUFBYSxNQUFNLG9CQUFvQixNQUFNLE1BQU0sV0FBVztBQUNwRSxjQUFNLFdBQ0gsT0FBTyxZQUFZLE1BQU0sT0FDekIsT0FBTyxXQUFXLE1BQU0sT0FDeEIsT0FBTyxZQUFZLE1BQU07QUFFNUIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLGFBQWEsSUFBSSxJQUFJLFlBQVksUUFBUTtBQUM5RCxZQUFJLGNBQWMsS0FBSztBQUN2QixZQUFJLFlBQVksYUFBYSxZQUFZLElBQUk7QUFDN0MsWUFBSSxVQUFVO0FBQ2QsWUFBSSxjQUFjLEtBQUs7QUFDdkIsWUFBSSxhQUFhLFdBQ2IsS0FBSyxLQUFLLElBQUksS0FBSyxPQUFPLEVBQUUsSUFBSSxJQUNoQyxhQUNBLEtBQ0E7QUFDSixZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFFWixxQkFBYSxXQUFXO0FBQUEsTUFDMUI7QUFHQSxZQUFNLFVBQVUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsTUFBTSxVQUFVLE1BQU0sV0FBVyxDQUFDO0FBQzFFLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxJQUFJLElBQUksSUFBSSxZQUFZLE1BQU0sQ0FBQyxLQUFLLEtBQUssS0FBSyxDQUFDLEtBQUssS0FBSyxNQUFNLFVBQVUsS0FBSyxLQUFLLENBQUM7QUFDNUYsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFHWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBRW5CLFlBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLENBQUM7QUFDbkQsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxJQUFJLElBQUksQ0FBQztBQUVqRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sU0FBUztBQUMzQixVQUFJLFNBQVMsR0FBRyxLQUFLLE1BQU0sTUFBTSxTQUFTLENBQUMsSUFBSSxJQUFJLEtBQUssVUFBVSxJQUFJO0FBRXRFLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU8sT0FBTyxPQUFPO0FBQ3pCLFVBQUksU0FBUyxrQkFBa0IsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUd0RCxVQUFJLFlBQVksTUFBTSxnQkFBZ0IsWUFBWTtBQUNsRCxVQUFJLE9BQU8sT0FBTyxLQUFLLElBQUksSUFBSSxVQUFVLENBQUMsQ0FBQztBQUMzQyxVQUFJLFNBQVMsTUFBTSxhQUFhLFlBQVksR0FBRyxJQUFJLEtBQUssVUFBVSxJQUFJO0FBRXRFLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGlCQUNOLEtBQ0EsT0FDQSxTQUNBLE9BQ007QUFDTixXQUFLLFdBQVcsQ0FBQztBQUVqQixpQkFBVyxNQUFNLGVBQWU7QUFDOUIsY0FBTSxPQUFPLFNBQVMsRUFBRTtBQUN4QixjQUFNLE1BQU0sUUFBUSxFQUFFO0FBQ3RCLGNBQU0sTUFBTSxLQUFLLE1BQU0sTUFBTSxTQUFTLEVBQUUsQ0FBQztBQUN6QyxjQUFNLE1BQU0sS0FBSyxNQUFPLE1BQU0sTUFBTSxZQUFhLEdBQUc7QUFDcEQsY0FBTSxhQUFhLE1BQU0sb0JBQW9CLE1BQU0sTUFBTSxXQUFXO0FBQ3BFLGNBQU0sU0FDSCxPQUFPLFlBQVksTUFBTSxPQUN6QixPQUFPLFdBQVcsTUFBTSxPQUN4QixPQUFPLFlBQVksTUFBTTtBQUU1QixhQUFLLFNBQVMsS0FBSyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRyxRQUFRLEdBQUcsQ0FBQztBQUU1RCxZQUFJLEtBQUs7QUFFVCxZQUFJLFVBQVUsWUFBWTtBQUN4QixnQkFBTSxRQUFRLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxTQUFTLElBQUksRUFBRSxJQUFJO0FBQzNELGNBQUksVUFBVTtBQUNkLGNBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLFFBQVEsS0FBSyxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDekQsY0FBSSxjQUFjLFNBQVMsWUFBWSxLQUFLO0FBQzVDLGNBQUksWUFBWTtBQUNoQixjQUFJLGNBQWM7QUFDbEIsY0FBSSxPQUFPO0FBQ1gsY0FBSSxjQUFjO0FBQUEsUUFDcEI7QUFHQSxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxHQUFHLElBQUksR0FBRyxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDM0MsWUFBSSxZQUFZO0FBQ2hCLFlBQUksS0FBSztBQUNULFlBQUksY0FBYyxLQUFLO0FBQ3ZCLFlBQUksWUFBWSxhQUFhLE1BQU07QUFDbkMsWUFBSSxjQUFjLEtBQUs7QUFDdkIsWUFBSSxhQUFhLGFBQWEsS0FBSztBQUNuQyxZQUFJLE9BQU87QUFDWCxZQUFJLGFBQWE7QUFHakIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksZUFBZTtBQUNuQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLFFBQVEsSUFBSSxDQUFDLENBQUM7QUFDeEQsWUFBSSxTQUFTLEdBQUcsR0FBRyxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksQ0FBQztBQUV2QyxZQUFJLFlBQVksS0FBSztBQUNyQixZQUFJLE9BQU8sT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sUUFBUSxHQUFHLENBQUMsQ0FBQztBQUN2RCxZQUFJLFNBQVMsR0FBRyxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxRQUFRLElBQUk7QUFHbkQsY0FBTSxTQUFTLE9BQU8sV0FBVyxPQUFPLGFBQWEsSUFBSSxJQUFJLFFBQVEsS0FBSyxJQUFJLElBQUksUUFBUTtBQUMxRixZQUFJLFlBQVk7QUFDaEIsY0FBTSxZQUFZLEtBQUssVUFBVSxZQUFZO0FBQzdDLFlBQUksT0FBTztBQUNYLGNBQU0sS0FBSyxJQUFJLFlBQVksU0FBUyxFQUFFLFFBQVE7QUFDOUMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxVQUFVLElBQUksSUFBSSxLQUFLLEtBQUssU0FBUyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQ3JELFlBQUksS0FBSztBQUNULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPO0FBRVgsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxXQUFXLElBQUksR0FBRyxTQUFTLEdBQUc7QUFDM0MsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUNOLEtBQ0EsT0FDQSxJQUNBLE9BQ0EsT0FDTTtBQUNOLFlBQU0sV0FBVyxNQUFNLGVBQWU7QUFDdEMsWUFBTSxTQUFTLFFBQVE7QUFFdkIsVUFBSSxLQUFLO0FBR1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sS0FBSyxRQUFRLE1BQU0sUUFBUSxDQUFDO0FBQ3ZDLFVBQUksT0FBTyxLQUFLLFFBQVEsTUFBTSxRQUFRLENBQUM7QUFDdkMsVUFBSSxPQUFPO0FBR1gsWUFBTSxlQUFlLE1BQU0sZ0JBQ3ZCLFlBQ0EsTUFBTSxnQkFBZ0IsT0FDdEIsWUFDQTtBQUVKLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLE1BQU07QUFDckIsVUFBSSxPQUFPLEtBQUssSUFBSSxRQUFRLENBQUM7QUFDN0IsVUFBSSxPQUFPLEtBQUssSUFBSSxRQUFRLENBQUM7QUFDN0IsVUFBSSxVQUFVO0FBQ2QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksS0FBSztBQUNULFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksYUFBYTtBQUNqQixVQUFJLE9BQU87QUFDWCxVQUFJLGFBQWE7QUFHakIsWUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUNyQyxZQUFNLEtBQUssU0FBUyxLQUFLLElBQUksUUFBUSxJQUFJO0FBQ3pDLFlBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxRQUFRLElBQUk7QUFDckMsWUFBTSxLQUFLLFNBQVMsS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUV6QyxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxFQUFFO0FBQ2pCLFVBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU87QUFHWCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxRQUFRLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNyQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBR1QsV0FBSyxhQUFhLEtBQUssSUFBSSxJQUFJLFdBQVcsYUFBYTtBQUV2RCxXQUFLLGFBQWEsS0FBSyxJQUFJLElBQUksV0FBVyxpQkFBaUI7QUFFM0QsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsYUFDTixLQUNBLEdBQ0EsR0FDQSxPQUNBLE9BQ007QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMvQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksYUFBYTtBQUNqQixVQUFJLEtBQUs7QUFDVCxVQUFJLGFBQWE7QUFHakIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDekIsVUFBSSxpQkFBaUIsR0FBRyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUM5QyxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTztBQUVYLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyxPQUFPLEdBQUcsSUFBSSxFQUFFO0FBQzdCLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGlCQUFpQixLQUErQixPQUF1QjtBQUM3RSxZQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLE9BQU8sR0FBRztBQUNsRCxZQUFNLFFBQVEsTUFBTSxvQkFBb0IsT0FBTyxRQUFRO0FBRXZELFVBQUksS0FBSztBQUVULFlBQU0sT0FBTyxJQUFJO0FBQUEsUUFDZixLQUFLLFFBQVE7QUFBQSxRQUNiLEtBQUssU0FBUztBQUFBLFFBQ2QsS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLE1BQU0sSUFBSTtBQUFBLFFBQ3BDLEtBQUssUUFBUTtBQUFBLFFBQ2IsS0FBSyxTQUFTO0FBQUEsUUFDZCxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssTUFBTSxJQUFJO0FBQUEsTUFDdEM7QUFDQSxXQUFLLGFBQWEsR0FBRyxzQkFBc0I7QUFDM0MsV0FBSyxhQUFhLE1BQU0scUJBQXFCLFFBQVEsSUFBSSxHQUFHO0FBQzVELFdBQUssYUFBYSxHQUFHLHFCQUFxQixLQUFLLEdBQUc7QUFDbEQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsS0FBSyxPQUFPLEtBQUssTUFBTTtBQUcxQyxVQUFJLGNBQWMsc0JBQXNCLE1BQU0sb0JBQW9CLE9BQU8sUUFBUSxLQUFLO0FBQ3RGLFVBQUksWUFBWTtBQUNoQixVQUFJLFdBQVcsR0FBRyxHQUFHLEtBQUssUUFBUSxHQUFHLEtBQUssU0FBUyxDQUFDO0FBQ3BELFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxFQUNGOzs7QUM1a0JBLFdBQVMsTUFBTSxHQUFXLElBQVksSUFBb0I7QUFDeEQsV0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxDQUFDLENBQUM7QUFBQSxFQUNyQztBQUVPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2pCO0FBQUEsSUFDQztBQUFBLElBQ0EsYUFBYTtBQUFBLElBRXJCLFlBQVksS0FBbUIsQ0FBQyxHQUFHO0FBQ2pDLFdBQUssS0FBSztBQUNWLFdBQUssUUFBUSxLQUFLLG1CQUFtQixHQUFHLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRU8sbUJBQW1CLFdBQW1CLFNBQTJCO0FBQ3RFLGFBQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLEtBQUs7QUFBQSxRQUNMLFNBQVM7QUFBQSxRQUNULGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFFBQ0EsU0FBUztBQUFBLFFBRVQsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsVUFBVTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUVBLGlCQUFpQjtBQUFBLFFBQ2pCLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUVQLGVBQWU7QUFBQSxRQUNmLGNBQWM7QUFBQSxRQUNkLGlCQUFpQjtBQUFBLFFBRWpCLGVBQWU7QUFBQSxRQUNmLGVBQWU7QUFBQSxRQUNmLGtCQUFrQjtBQUFBLFFBRWxCLGFBQWE7QUFBQSxRQUNiLGFBQWE7QUFBQSxRQUViLFVBQVU7QUFBQSxVQUNSLGNBQWM7QUFBQSxVQUNkLGdCQUFnQjtBQUFBLFVBQ2hCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFFQSxpQkFBaUI7QUFBQSxRQUNqQixjQUFjO0FBQUEsUUFFZCxZQUFZO0FBQUEsUUFDWixnQkFBZ0I7QUFBQSxRQUVoQixjQUFjO0FBQUEsUUFDZCxjQUFjO0FBQUEsUUFDZCxZQUFZO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVPLFdBQVcsV0FBbUIsU0FBdUI7QUFDMUQsV0FBSyxNQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssTUFBTSxXQUFXLFNBQVM7QUFDL0QsV0FBSyxNQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssTUFBTSxTQUFTLE9BQU87QUFBQSxJQUMzRDtBQUFBLElBRU8sZUFBcUI7QUFDMUIsWUFBTSxFQUFFLFdBQVcsUUFBUSxJQUFJLEtBQUs7QUFDcEMsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFdBQVcsT0FBTztBQUN2RCxXQUFLLE1BQU0sU0FBUztBQUdwQixXQUFLLE1BQU0sV0FBVztBQUFBLFFBQ3BCLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxNQUNWO0FBQ0EsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sZ0JBQXdCO0FBQzdCLGFBQU8sS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLE1BQU0sU0FBUyxlQUFlLEVBQUU7QUFBQSxJQUNuRTtBQUFBLElBRU8sZUFBZSxJQUF1QjtBQUMzQyxZQUFNLE1BQU0sU0FBUyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUM1QyxVQUFJLENBQUMsSUFBSyxRQUFPO0FBQ2pCLGFBQU8sSUFBSSxXQUFXLEtBQUssTUFBTSxTQUFTLEVBQUUsSUFBSSxJQUFJO0FBQUEsSUFDdEQ7QUFBQSxJQUVPLFdBQVcsSUFBd0I7QUFDeEMsWUFBTSxNQUFNLFNBQVMsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFDNUMsVUFBSSxDQUFDLElBQUssUUFBTztBQUNqQixZQUFNLE1BQU0sS0FBSyxNQUFNLFNBQVMsRUFBRTtBQUNsQyxVQUFJLE9BQU8sSUFBSSxTQUFVLFFBQU87QUFDaEMsWUFBTSxPQUFPLEtBQUssZUFBZSxFQUFFO0FBQ25DLFVBQUksS0FBSyxNQUFNLFVBQVUsS0FBTSxRQUFPO0FBRXRDLFdBQUssTUFBTSxXQUFXO0FBQ3RCLFdBQUssTUFBTSxTQUFTLEVBQUUsSUFBSSxNQUFNO0FBQ2hDLFdBQUssaUJBQWlCO0FBQ3RCLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixVQUFJLEtBQUssTUFBTSxXQUFXLFVBQVc7QUFDckMsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssTUFBTSxTQUFTLEtBQUssTUFBTSxHQUFHO0FBQ2hFLFdBQUssTUFBTSxVQUFVO0FBQ3JCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssTUFBTSxhQUFhO0FBQ3hCLFdBQUssTUFBTSxjQUFjO0FBQ3pCLFdBQUssTUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUNsRSxXQUFLLE1BQU0sYUFBYTtBQUN4QixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixVQUFJLEtBQUssTUFBTSxXQUFXLFVBQVc7QUFDckMsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVPLGFBQWEsTUFBb0I7QUFDdEMsV0FBSyxNQUFNLGtCQUFrQixLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sR0FBSSxJQUFJLEVBQUUsSUFBSTtBQUFBLElBQzFFO0FBQUEsSUFFTyxnQkFBZ0IsT0FBcUI7QUFDMUMsV0FBSyxhQUFhLEtBQUssTUFBTSxrQkFBa0IsS0FBSztBQUFBLElBQ3REO0FBQUEsSUFFTyxjQUFjLElBQWUsT0FBcUI7QUFDdkQsV0FBSyxXQUFXLElBQUksS0FBSyxNQUFNLFNBQVMsRUFBRSxJQUFJLEtBQUs7QUFBQSxJQUNyRDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBUU8sV0FBVyxJQUFlLFdBQXlCO0FBQ3hELFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixZQUFNLE9BQWtDO0FBQUEsUUFDdEMsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLE1BQ1Y7QUFDQSxZQUFNLE9BQWtDO0FBQUEsUUFDdEMsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLE1BQ1Y7QUFFQSxZQUFNLFNBQVMsTUFBTSxXQUFXLEtBQUssRUFBRSxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQ2xELFlBQU0sU0FBUyxHQUFHLEVBQUU7QUFDcEIsWUFBTSxRQUFRLFNBQVM7QUFDdkIsVUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUs7QUFFM0IsU0FBRyxFQUFFLElBQUk7QUFFVCxVQUFJLE9BQU8sY0FBYyxRQUFRLEdBQUc7QUFFbEMsY0FBTSxtQkFBbUIsT0FBTyxLQUFLLE1BQU0sU0FBUyxpQkFBaUI7QUFDckUsY0FBTSxvQkFBb0IsUUFBUTtBQUNsQyxjQUFNLGtCQUFrQixLQUFLLElBQUksR0FBRyxHQUFHLFNBQVMsS0FBSyxNQUFNO0FBQzNELGNBQU0sbUJBQW1CLEtBQUssSUFBSSxtQkFBbUIsZUFBZTtBQUNwRSxXQUFHLFVBQVU7QUFHYixjQUFNLGdCQUFnQixLQUFLO0FBQUEsVUFDekIsS0FBSyxJQUFJLEdBQUcsR0FBRyxTQUFTLEtBQUssTUFBTTtBQUFBLFVBQ25DLFNBQVMsT0FBTyxLQUFLLE1BQU0sU0FBUyxpQkFBaUI7QUFBQSxRQUN2RDtBQUNBLFdBQUcsVUFBVTtBQUNiLFdBQUcsU0FBUyxLQUFLLElBQUksS0FBSyxRQUFRLEdBQUcsU0FBUyxhQUFhO0FBRzNELGFBQUssZUFBZSxJQUFJLE1BQU0sSUFBSTtBQUFBLE1BQ3BDLFdBQVcsT0FBTyxZQUFZLFFBQVEsR0FBRztBQUV2QyxjQUFNLFFBQVEsQ0FBQztBQUNmLFdBQUcsU0FBUyxLQUFLLElBQUksS0FBSyxRQUFRLEdBQUcsU0FBUyxRQUFRLElBQUk7QUFDMUQsV0FBRyxXQUFXLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxXQUFXLFFBQVEsSUFBSTtBQUNoRSxhQUFLLGVBQWUsSUFBSSxNQUFNLElBQUk7QUFBQSxNQUNwQyxPQUFPO0FBQ0wsYUFBSyxlQUFlLElBQUksTUFBTSxJQUFJO0FBQUEsTUFDcEM7QUFFQSxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxlQUNOLFFBQ0EsTUFDQSxNQUNNO0FBQ04sWUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixZQUFNLE1BQU0sS0FBSyxNQUFNO0FBRXZCLGVBQVMsT0FBTyxHQUFHLE9BQU8sR0FBRyxRQUFRO0FBQ25DLGNBQU1DLE9BQU0sR0FBRyxRQUFRLEdBQUcsV0FBVyxHQUFHLFNBQVMsR0FBRztBQUNwRCxZQUFJLE9BQU8sTUFBTUE7QUFDakIsWUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUs7QUFFMUIsY0FBTSxTQUFTLGNBQWMsT0FBTyxDQUFDLE1BQU0sTUFBTSxNQUFNO0FBQ3ZELGNBQU0sVUFBVSxPQUFPLElBQUksQ0FBQyxNQUFNO0FBQ2hDLGNBQUksT0FBTyxFQUFHLFFBQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDLElBQUksR0FBRyxDQUFDLENBQUM7QUFDaEQsaUJBQU8sS0FBSyxJQUFJLEdBQUcsR0FBRyxDQUFDLElBQUksS0FBSyxDQUFDLENBQUM7QUFBQSxRQUNwQyxDQUFDO0FBQ0QsY0FBTSxjQUFjLFFBQVEsT0FBTyxDQUFDLEdBQUcsTUFBTSxJQUFJLEdBQUcsQ0FBQztBQUNyRCxZQUFJLGVBQWUsS0FBTztBQUUxQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLFFBQVEsS0FBSztBQUN0QyxnQkFBTSxJQUFJLE9BQU8sQ0FBQztBQUNsQixnQkFBTSxRQUFTLFFBQVEsQ0FBQyxJQUFJLGNBQWU7QUFDM0MsYUFBRyxDQUFDLElBQUksTUFBTSxHQUFHLENBQUMsSUFBSSxPQUFPLEtBQUssQ0FBQyxHQUFHLEtBQUssQ0FBQyxDQUFDO0FBQUEsUUFDL0M7QUFBQSxNQUNGO0FBR0EsWUFBTSxNQUFNLEdBQUcsUUFBUSxHQUFHLFdBQVcsR0FBRyxTQUFTLEdBQUc7QUFDcEQsVUFBSSxLQUFLLElBQUksTUFBTSxHQUFHLElBQUksTUFBTTtBQUM5QixXQUFHLFFBQVEsTUFBTSxHQUFHLFNBQVMsTUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFBQSxNQUNqRTtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLE1BQU0sYUFBYSxLQUFLLGFBQWEsYUFBYSxNQUFNO0FBQzlELFdBQUssY0FBYztBQUVuQixZQUFNLFdBQVcsS0FBSyxLQUFLLE1BQU0sTUFBTSxLQUFLO0FBQzVDLFlBQU0sYUFBYSxLQUFLLElBQUksTUFBTSxJQUFJLEtBQUssTUFBTSxTQUFTLGlCQUFpQixJQUFJO0FBRS9FLFlBQU0sS0FBaUI7QUFBQSxRQUNyQixHQUFHO0FBQUEsUUFDSCxXQUFXLElBQUk7QUFBQSxRQUNmLFlBQ0UsSUFBSSxhQUFhLElBQ2IsSUFBSSxhQUFhLFdBQVcsYUFDNUIsSUFBSTtBQUFBLE1BQ1o7QUFFQSxXQUFLLE1BQU0sY0FBYztBQUN6QixXQUFLLEdBQUcsVUFBVSxFQUFFO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEVBQUUsVUFBVTtBQUN4QyxZQUFNLFlBQVksRUFBRSxlQUFlO0FBQ25DLFlBQU0sWUFBWSxFQUFFLGVBQWU7QUFFbkMsWUFBTSxjQUFjLEtBQUssTUFBTSxZQUFZLElBQUk7QUFDL0MsWUFBTSxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxNQUFNLGFBQWEsSUFBSSxDQUFDO0FBQ3BFLFlBQU0sZ0JBQWdCLEtBQUssSUFBSSxFQUFFLFNBQVMsRUFBRSxJQUFJLElBQUksS0FBSztBQUN6RCxZQUFNLGdCQUFnQixLQUFLLElBQUksSUFBSSxjQUFjLGNBQWMsYUFBYTtBQUU1RSxRQUFFLFdBQVc7QUFDYixRQUFFLFNBQVMsS0FBSyxNQUFNLFlBQVksS0FBSyxjQUFjLElBQUksRUFBRSxNQUFNLEVBQUU7QUFDbkUsUUFBRSxZQUFZLEtBQUssSUFBSSxFQUFFLFdBQVcsRUFBRSxLQUFLO0FBQzNDLFFBQUUsVUFBVSxLQUFLLElBQUksRUFBRSxTQUFTLEVBQUUsR0FBRztBQUVyQyxZQUFNLFNBQW9CO0FBQUEsUUFDeEIsS0FBSyxFQUFFO0FBQUEsUUFDUDtBQUFBLFFBQ0EsV0FBVyxLQUFLLE1BQU0sU0FBUztBQUFBLFFBQy9CLFdBQVcsS0FBSyxNQUFNLFNBQVM7QUFBQSxRQUMvQixXQUFXLEtBQUssTUFBTSxFQUFFLFNBQVMsRUFBRSxJQUFJO0FBQUEsUUFDdkMsV0FBVyxLQUFLLE1BQU0sRUFBRSxTQUFTO0FBQUEsUUFDakMsY0FBYyxFQUFFO0FBQUEsUUFDaEIsTUFBTSxtQkFBbUIsRUFBRSxNQUFNLEtBQUssa0JBQWtCLE1BQU07QUFBQSxNQUNoRTtBQUVBLFFBQUUsYUFBYTtBQUNmLFFBQUUsY0FBYztBQUNoQixRQUFFLGdCQUFnQjtBQUNsQixRQUFFLG1CQUFtQjtBQUNyQixRQUFFLFNBQVM7QUFDWCxXQUFLLEdBQUcsZ0JBQWdCLE1BQU07QUFBQSxJQUNoQztBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxLQUFLLEVBQUU7QUFHYixZQUFNLGdCQUFnQixPQUFPLEdBQUcsV0FBVyxPQUFPLE1BQU0sS0FBSyxFQUFFO0FBQy9ELFFBQUUsWUFBWSxLQUFLLE1BQU0sRUFBRSxZQUFZLGFBQWE7QUFHcEQsVUFBSSxHQUFHLFlBQVksT0FBTyxHQUFHLFVBQVUsS0FBSztBQUMxQyxVQUFFLGVBQWU7QUFBQSxNQUNuQixXQUFXLEdBQUcsWUFBWSxPQUFPLEdBQUcsVUFBVSxLQUFLO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLFdBQVcsR0FBRyxVQUFVLEtBQUs7QUFDM0IsVUFBRSxlQUFlO0FBQUEsTUFDbkIsT0FBTztBQUNMLFVBQUUsZUFBZTtBQUFBLE1BQ25CO0FBR0EsWUFBTSxhQUFhLEtBQUssY0FBYyxLQUFLLEVBQUUsYUFBYSxvQkFBb0I7QUFDOUUsVUFBSSxhQUFhO0FBQ2pCLFVBQUksR0FBRyxTQUFTLEtBQUs7QUFDbkIscUJBQWE7QUFBQSxNQUNmLFdBQVcsR0FBRyxRQUFRLGFBQWEsSUFBSTtBQUNyQyxxQkFBYTtBQUFBLE1BQ2YsV0FBVyxHQUFHLFNBQVMsS0FBSztBQUMxQixxQkFBYTtBQUFBLE1BQ2YsV0FBVyxFQUFFLFNBQVMsSUFBSTtBQUN4QixxQkFBYTtBQUFBLE1BQ2YsV0FBVyxFQUFFLFNBQVMsTUFBTSxFQUFFLFNBQVMsSUFBSTtBQUN6QyxxQkFBYSxFQUFFLFNBQVMsS0FBSyxnQ0FBZ0M7QUFBQSxNQUMvRDtBQUVBLFFBQUUsZ0JBQWdCLFdBQVcsU0FBUyxLQUFLLEVBQUUsV0FBVztBQUN4RCxRQUFFLGdCQUFnQjtBQUdsQixZQUFNLGFBQWEsT0FBTyxHQUFHLFNBQVMsT0FBTyxLQUFLLEdBQUcsR0FBRztBQUN4RCxZQUFNLGNBQWMsR0FBRyxRQUFRLGFBQWEsT0FBTyxhQUFhLEdBQUcsU0FBUyxLQUFLLEdBQUcsQ0FBQyxJQUFJO0FBQ3pGLFlBQU0sZ0JBQWdCLEdBQUcsU0FBUyxNQUFNLE9BQU8sTUFBTSxHQUFHLFVBQVUsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUNqRixZQUFNLFdBQVcsYUFBYSxjQUFjO0FBRTVDLFlBQU0sbUJBQW1CLE9BQU8sR0FBRyxXQUFXLE9BQU8sS0FBSyxHQUFHLElBQUk7QUFDakUsWUFBTSxpQkFBaUIsT0FBTyxHQUFHLFNBQVMsT0FBTyxLQUFLLEdBQUcsSUFBSTtBQUM3RCxZQUFNLGFBQWEsbUJBQW1CLGtCQUFrQjtBQUV4RCxRQUFFLGdCQUFnQixNQUFNLFlBQVksVUFBVSxJQUFJLENBQUM7QUFHbkQsVUFBSSxFQUFFLFVBQVUsRUFBRyxHQUFFLFFBQVE7QUFBQSxlQUNwQixFQUFFLFNBQVMsR0FBSSxHQUFFLFFBQVE7QUFBQSxlQUN6QixFQUFFLFNBQVMsR0FBSSxHQUFFLFFBQVE7QUFBQSxVQUM3QixHQUFFLFFBQVE7QUFBQSxJQUNqQjtBQUFBLElBRU8sS0FBSyxJQUFrQjtBQUM1QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sWUFBWSxNQUFNLElBQUksR0FBRyxHQUFHO0FBR2xDLFVBQUksRUFBRSxXQUFXLFNBQVM7QUFDeEIsY0FBTSxJQUFJLFlBQVksSUFBSSxJQUFJO0FBQzlCLFVBQUUsZ0JBQWdCLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSTtBQUN0QyxhQUFLLFlBQVksU0FBUztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsV0FBVyxhQUFhLEVBQUUsUUFBUTtBQUN0QyxhQUFLLFlBQVksU0FBUztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxRQUFFLFdBQVc7QUFHYixVQUFJLEVBQUUsYUFBYTtBQUNqQixVQUFFLFlBQVksYUFBYTtBQUMzQixjQUFNLEtBQUssRUFBRTtBQUdiLFlBQUksS0FBSyxJQUFJLEdBQUcsVUFBVSxJQUFJLEtBQUs7QUFDakMsZUFBSyxnQkFBZ0IsVUFBVSxHQUFHLGFBQWEsU0FBUztBQUFBLFFBQzFEO0FBQ0EsWUFBSSxLQUFLLElBQUksR0FBRyxZQUFZLElBQUksS0FBSztBQUNuQyxlQUFLLGdCQUFnQixZQUFZLEdBQUcsZUFBZSxTQUFTO0FBQUEsUUFDOUQ7QUFFQSxZQUFJLEdBQUcsYUFBYSxHQUFHO0FBQ3JCLFlBQUUsY0FBYztBQUNoQixZQUFFLGNBQWMsS0FBSyxJQUFJLEtBQUssSUFBTSxFQUFFLE1BQU0sSUFBSTtBQUFBLFFBQ2xEO0FBQUEsTUFDRixPQUFPO0FBQ0wsVUFBRSxlQUFlO0FBQ2pCLFlBQUksRUFBRSxlQUFlLEtBQUssRUFBRSxVQUFVLEVBQUUsY0FBYyxHQUFHO0FBQ3ZELGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBR0EsVUFBSSxFQUFFLFNBQVMsV0FBVyxLQUFLO0FBQzdCLGNBQU0sbUJBQW1CLE1BQU0sRUFBRSxTQUFTLFlBQVksUUFBUTtBQUM5RCxhQUFLLGdCQUFnQixVQUFVLGVBQWU7QUFBQSxNQUNoRDtBQUVBLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssWUFBWSxTQUFTO0FBRzFCLFlBQU0sa0JBQWtCLEVBQUUsbUJBQW1CLEVBQUUsYUFBYSxlQUFlO0FBQzNFLFlBQU0sY0FBYyxrQkFBa0IsRUFBRTtBQUN4QyxRQUFFLFNBQVMsTUFBTSxFQUFFLFNBQVUsY0FBYyxPQUFRLFdBQVcsSUFBSSxFQUFFO0FBR3BFLFlBQU0sS0FBSyxFQUFFO0FBQ2IsWUFBTSxhQUFhLEtBQUssY0FBYyxLQUFLLEVBQUUsYUFBYSxvQkFBb0I7QUFDOUUsWUFBTSxXQUFXLElBQUksRUFBRSxTQUFTLGVBQWU7QUFDL0MsWUFBTSxrQkFBa0IsRUFBRSxhQUFhLGNBQWM7QUFHckQsWUFBTSxrQkFBa0IsTUFBTSxPQUFRLEdBQUcsV0FBVyxNQUFPLE1BQU0sTUFBTSxJQUFJO0FBQzNFLFlBQU0sYUFDSixLQUFLLElBQUksSUFBSSxHQUFHLFNBQVMsT0FBTyxHQUFHLElBQUksa0JBQWtCLFdBQVcsa0JBQWtCO0FBRXhGLFVBQUksY0FBYztBQUdsQixVQUFJLEdBQUcsU0FBUyxLQUFLO0FBQ25CLHdCQUFpQixHQUFHLFNBQVMsT0FBTyxLQUFNO0FBQUEsTUFDNUM7QUFFQSxVQUFJLEdBQUcsUUFBUSxZQUFZO0FBQ3pCLHdCQUFpQixhQUFhLEdBQUcsU0FBUyxLQUFNO0FBQUEsTUFDbEQ7QUFFQSxVQUFJLEdBQUcsU0FBUyxLQUFLO0FBQ25CLHdCQUFpQixNQUFNLEdBQUcsVUFBVSxLQUFNO0FBQUEsTUFDNUM7QUFFQSxZQUFNLFlBQVksS0FBSyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQ3hDLFVBQUksWUFBWSxJQUFJO0FBQ2xCLHdCQUFnQixZQUFZLE1BQU07QUFBQSxNQUNwQztBQUVBLFFBQUUsU0FBUyxNQUFNLEVBQUUsU0FBUyxjQUFjLFdBQVcsR0FBRyxHQUFHO0FBRzNELFVBQUksRUFBRSxVQUFVLE1BQU0sQ0FBQyxFQUFFLGVBQWU7QUFDdEMsVUFBRSxTQUFTLEtBQUssT0FBTyxFQUFFLFNBQVMsT0FBUSxHQUFHLFdBQVcsT0FBUSxZQUFZLEVBQUU7QUFDOUUsVUFBRSxZQUFZLEtBQUssSUFBSSxFQUFFLFdBQVcsRUFBRSxLQUFLO0FBQUEsTUFDN0M7QUFHQSxZQUFNLGFBQWEsRUFBRSxnQkFBZ0IsSUFBSTtBQUN6QyxRQUFFLHFCQUFxQixhQUFhLEVBQUUsb0JBQW9CLEtBQUssSUFBSSxHQUFHLFlBQVksQ0FBQztBQUduRixRQUFFLGdCQUFnQixFQUFFO0FBQ3BCLFFBQUUsZ0JBQWdCLEdBQUc7QUFDckIsUUFBRSxjQUFjO0FBR2hCLFVBQUksRUFBRSxVQUFVLEtBQUs7QUFDbkIsVUFBRSxTQUFTO0FBQ1gsVUFBRSxRQUFRO0FBQ1YsVUFBRSxTQUFTO0FBQ1gsVUFBRSxnQkFBZ0I7QUFDbEIsVUFBRSxpQkFDQSxHQUFHLFNBQVMsTUFDUiw2REFDQSxHQUFHLFFBQVEsYUFDWCw2REFDQTtBQUNOLGFBQUssR0FBRyxhQUFhLEVBQUUsY0FBYztBQUNyQztBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsVUFBVSxNQUFNLEVBQUUsVUFBVSxJQUFJO0FBQ3BDLFVBQUUsUUFBUTtBQUNWLFVBQUUsU0FBUztBQUNYLFVBQUUsZ0JBQWdCO0FBQ2xCLFVBQUUsaUJBQ0EsRUFBRSxVQUFVLEtBQ1IsaUVBQ0E7QUFDTixhQUFLLEdBQUcsYUFBYSxFQUFFLGNBQWM7QUFDckM7QUFBQSxNQUNGO0FBR0EsVUFBSSxFQUFFLFdBQVcsRUFBRSxhQUFhO0FBQzlCLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLElBQWUsT0FBcUI7QUFDMUQsWUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixZQUFNLE9BQWtDO0FBQUEsUUFDdEMsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLE1BQ1Y7QUFDQSxZQUFNLE9BQWtDO0FBQUEsUUFDdEMsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLE1BQ1Y7QUFDQSxTQUFHLEVBQUUsSUFBSSxNQUFNLEdBQUcsRUFBRSxJQUFJLE9BQU8sS0FBSyxFQUFFLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFDakQsV0FBSyxlQUFlLElBQUksTUFBTSxJQUFJO0FBQUEsSUFDcEM7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFlBQVk7QUFDbEIsWUFBTSxVQUFVO0FBQ2hCLFlBQU0sT0FBTyxFQUFFLGdCQUFnQixFQUFFLGdCQUFnQixZQUFZLEVBQUUsa0JBQWtCO0FBQ2pGLFFBQUUsbUJBQW1CLE1BQU07QUFDM0IsUUFBRSxlQUFlLE1BQU0sRUFBRSxlQUFlLEVBQUUsa0JBQWtCLElBQUksT0FBTyxJQUFJO0FBQUEsSUFDN0U7QUFBQSxFQUNGOzs7QUNqZ0JBLE1BQU0sa0JBQWdDO0FBQUEsSUFDcEMsV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBLEVBQ1g7QUFFQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsVUFBTSxTQUFTLFNBQVMsZUFBZSxhQUFhO0FBQ3BELFVBQU0sV0FBVyxJQUFJLG9CQUFvQixNQUFNO0FBQy9DLFVBQU0sUUFBUSxJQUFJLFVBQVU7QUFHNUIsVUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELFVBQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxVQUFNLGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQ2hFLFVBQU0sa0JBQWtCLFNBQVMsZUFBZSxrQkFBa0I7QUFFbEUsVUFBTSxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQ2hELFVBQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxVQUFNLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFDdEQsVUFBTSxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFDN0QsVUFBTSxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQ3RELFVBQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxVQUFNLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFFeEQsVUFBTSxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUM5RCxVQUFNLHFCQUFxQixTQUFTLGVBQWUsc0JBQXNCO0FBQ3pFLFVBQU0sbUJBQW1CLFNBQVMsZUFBZSxvQkFBb0I7QUFDckUsVUFBTSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQzFELFVBQU0sbUJBQW1CLFNBQVMsZUFBZSxvQkFBb0I7QUFDckUsVUFBTSxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUVqRSxVQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsVUFBTSxzQkFBc0IsU0FBUyxlQUFlLGtCQUFrQjtBQUN0RSxVQUFNLGtCQUFrQixTQUFTLGVBQWUsa0JBQWtCO0FBQ2xFLFVBQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxVQUFNLGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFDM0QsVUFBTSxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBRXpELFVBQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxVQUFNLGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFDekQsVUFBTSxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3hELFVBQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxVQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsVUFBTSxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBRXZELFVBQU0sb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFDdkUsUUFBSSxPQUFPLGNBQWMsT0FBTyxXQUFXLG1CQUFtQixFQUFFLFNBQVM7QUFDdkUsd0JBQWtCLGNBQWM7QUFBQSxJQUNsQztBQUdBLFVBQU0sZ0JBR0YsQ0FBQztBQUVMLFVBQU0sTUFBTSxJQUFJLGFBQWE7QUFBQSxNQUMzQixTQUFTLE1BQU07QUFDYixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsZUFBZSxNQUFNO0FBQ25CLGNBQU0sZ0JBQWdCO0FBQ3RCLGFBQUssZUFBZTtBQUNwQiwyQkFBbUI7QUFDbkIsNkJBQXFCO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVksTUFBTTtBQUNoQixjQUFNLFVBQVUsWUFBWSxJQUFJLENBQUM7QUFDakMsYUFBSyxlQUFlO0FBQ3BCLDRCQUFvQjtBQUNwQiw2QkFBcUI7QUFBQSxNQUN2QjtBQUFBLElBQ0YsQ0FBQztBQUdELFVBQU0sUUFBUSxNQUFNLFVBQXdCLHFCQUFxQixlQUFlO0FBQ2hGLFFBQUk7QUFBQSxNQUNGLE9BQU8sU0FBUyxNQUFNLFNBQVMsSUFBSSxNQUFNLFlBQVk7QUFBQSxNQUNyRCxPQUFPLFNBQVMsTUFBTSxPQUFPLElBQUksTUFBTSxVQUFVO0FBQUEsSUFDbkQ7QUFFQSxtQkFBZSxpQkFBZ0M7QUFDN0MsWUFBTSxVQUFVLHFCQUFxQjtBQUFBLFFBQ25DLFdBQVcsSUFBSSxNQUFNO0FBQUEsUUFDckIsU0FBUyxJQUFJLE1BQU07QUFBQSxNQUNyQixDQUFDO0FBQUEsSUFDSDtBQUVBO0FBQUEsTUFDRSxPQUFPO0FBQUEsUUFDTCxtQkFBbUI7QUFBQSxVQUNqQixXQUFXLElBQUksTUFBTTtBQUFBLFVBQ3JCLFNBQVMsSUFBSSxNQUFNO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQUEsTUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLElBQ3RCO0FBRUEsZUFBVyxNQUFNLGVBQWU7QUFDOUIsWUFBTSxPQUFPLFNBQVMsRUFBRTtBQUN4QixZQUFNLE1BQU0sU0FBUyxjQUFjLEtBQUs7QUFDeEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksUUFBUSxVQUFVO0FBRXRCLFlBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxVQUFJLFlBQVk7QUFFaEIsWUFBTSxXQUFXLFNBQVMsY0FBYyxNQUFNO0FBQzlDLGVBQVMsWUFBWTtBQUNyQixlQUFTLFlBQVksdUNBQXVDLEtBQUssS0FBSyxZQUFZLEtBQUssSUFBSTtBQUUzRixZQUFNLFVBQVUsU0FBUyxjQUFjLE1BQU07QUFDN0MsY0FBUSxZQUFZO0FBQ3BCLGNBQVEsTUFBTSxRQUFRLEtBQUs7QUFDM0IsY0FBUSxjQUFjLEdBQUcsS0FBSyxNQUFNLElBQUksTUFBTSxTQUFTLEVBQUUsQ0FBQyxDQUFDO0FBRTNELFVBQUksT0FBTyxVQUFVLE9BQU87QUFFNUIsWUFBTSxRQUFRLFNBQVMsY0FBYyxLQUFLO0FBQzFDLFlBQU0sWUFBWTtBQUVsQixZQUFNLFdBQVcsU0FBUyxjQUFjLFFBQVE7QUFDaEQsZUFBUyxZQUFZO0FBQ3JCLGVBQVMsY0FBYztBQUN2QixlQUFTLGFBQWEsY0FBYyxZQUFZLEtBQUssSUFBSSxFQUFFO0FBRTNELFlBQU0sU0FBUyxTQUFTLGNBQWMsT0FBTztBQUM3QyxhQUFPLE9BQU87QUFDZCxhQUFPLE1BQU0sT0FBTyxVQUFVLFFBQVEsT0FBTyxhQUFhLE9BQU8sT0FBTyxXQUFXLE9BQU87QUFDMUYsYUFBTyxNQUFNLE9BQU8sVUFBVSxTQUFTLE9BQU8sYUFBYSxTQUFTO0FBQ3BFLGFBQU8sT0FBTztBQUNkLGFBQU8sUUFBUSxPQUFPLEtBQUssTUFBTSxJQUFJLE1BQU0sU0FBUyxFQUFFLENBQUMsQ0FBQztBQUN4RCxhQUFPLE1BQU0sY0FBYyxLQUFLO0FBRWhDLFlBQU0sVUFBVSxTQUFTLGNBQWMsUUFBUTtBQUMvQyxjQUFRLFlBQVk7QUFDcEIsY0FBUSxjQUFjO0FBQ3RCLGNBQVEsYUFBYSxjQUFjLFlBQVksS0FBSyxJQUFJLEVBQUU7QUFFMUQsYUFBTyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JDLGNBQU0sa0JBQWtCO0FBQ3hCLFlBQUksTUFBTSxrQkFBa0I7QUFDNUIsWUFBSSxXQUFXLElBQUksT0FBTyxPQUFPLEtBQUssQ0FBQztBQUN2QyxjQUFNLFNBQVM7QUFDZixnQkFBUTtBQUFBLE1BQ1YsQ0FBQztBQUVELGVBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUN2QyxjQUFNLGtCQUFrQjtBQUN4QixZQUFJLE1BQU0sa0JBQWtCO0FBQzVCLFlBQUksY0FBYyxJQUFJLEdBQUc7QUFDekIsY0FBTSxTQUFTO0FBQ2YsZ0JBQVE7QUFBQSxNQUNWLENBQUM7QUFFRCxjQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDdEMsY0FBTSxrQkFBa0I7QUFDeEIsWUFBSSxNQUFNLGtCQUFrQjtBQUM1QixZQUFJLGNBQWMsSUFBSSxFQUFFO0FBQ3hCLGNBQU0sU0FBUztBQUNmLGdCQUFRO0FBQUEsTUFDVixDQUFDO0FBRUQsVUFBSSxpQkFBaUIsZUFBZSxNQUFNO0FBQ3hDLFlBQUksTUFBTSxrQkFBa0I7QUFBQSxNQUM5QixDQUFDO0FBRUQsWUFBTSxPQUFPLFVBQVUsUUFBUSxPQUFPO0FBQ3RDLFVBQUksT0FBTyxLQUFLLEtBQUs7QUFDckIsMEJBQW9CLE9BQU8sR0FBRztBQUU5QixvQkFBYyxFQUFFLElBQUksRUFBRSxLQUFLLFFBQVEsT0FBTyxRQUFRO0FBQUEsSUFDcEQ7QUFHQSxvQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxZQUFNLGtCQUFrQjtBQUN4QixVQUFJLGFBQWEsT0FBTyxnQkFBZ0IsS0FBSyxDQUFDO0FBQzlDLFlBQU0sU0FBUztBQUNmLGNBQVE7QUFBQSxJQUNWLENBQUM7QUFFRCxnQkFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQzFDLFlBQU0sa0JBQWtCO0FBQ3hCLFVBQUksZ0JBQWdCLEdBQUc7QUFDdkIsWUFBTSxTQUFTO0FBQ2YsY0FBUTtBQUFBLElBQ1YsQ0FBQztBQUVELGVBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUN6QyxZQUFNLGtCQUFrQjtBQUN4QixVQUFJLGdCQUFnQixFQUFFO0FBQ3RCLFlBQU0sU0FBUztBQUNmLGNBQVE7QUFBQSxJQUNWLENBQUM7QUFHRCxXQUFPLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUM1QyxVQUFJLElBQUksTUFBTSxXQUFXLFVBQVc7QUFDcEMsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxNQUFNLFNBQVMsWUFBWSxFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQ3JELFVBQUksS0FBSztBQUNQLFlBQUksTUFBTSxrQkFBa0I7QUFFNUIsY0FBTSxRQUFRLFFBQVEsV0FBVyxNQUFNO0FBQ3ZDLFlBQUksY0FBYyxLQUFLLEtBQUs7QUFDNUIsY0FBTSxVQUFVO0FBQ2hCLGdCQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0YsQ0FBQztBQUVELGFBQVMsWUFBa0I7QUFDekIsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxVQUFVO0FBQ2hCLFVBQUksYUFBYTtBQUNqQiwyQkFBcUI7QUFDckIsY0FBUTtBQUFBLElBQ1Y7QUFFQSxhQUFTLGlCQUFpQixTQUFTLFNBQVM7QUFDNUMsZUFBVyxpQkFBaUIsU0FBUyxTQUFTO0FBRTlDLGVBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUN6QyxZQUFNLGtCQUFrQjtBQUN4QixZQUFNLFVBQVU7QUFDaEIsVUFBSSxRQUFRO0FBQ1osMkJBQXFCO0FBQ3JCLGNBQVE7QUFBQSxJQUNWLENBQUM7QUFFRCxjQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDeEMsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxVQUFVO0FBQ2hCLFVBQUksVUFBVTtBQUFBLElBQ2hCLENBQUM7QUFFRCxhQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxVQUFVO0FBQ2hCLFVBQUksTUFBTSxTQUFTLENBQUMsSUFBSSxNQUFNO0FBQzlCLGVBQVMsY0FBYyxJQUFJLE1BQU0sU0FBUyxXQUFXO0FBQUEsSUFDdkQsQ0FBQztBQUVELFlBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUN0QyxZQUFNLFFBQVEsTUFBTSxXQUFXO0FBQy9CLGNBQVEsY0FBYyxRQUFRLGVBQWU7QUFBQSxJQUMvQyxDQUFDO0FBR0QsV0FBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsVUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxjQUFNLFFBQVEsTUFBTSxXQUFXO0FBQy9CLGdCQUFRLGNBQWMsUUFBUSxlQUFlO0FBQzdDO0FBQUEsTUFDRjtBQUVBLFVBQUksSUFBSSxNQUFNLFdBQVcsWUFBWSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsVUFBVTtBQUN4RSxVQUFFLGVBQWU7QUFDakIsa0JBQVU7QUFDVjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLElBQUksTUFBTSxXQUFXLGNBQWMsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLFVBQVU7QUFDMUUsVUFBRSxlQUFlO0FBQ2pCLFlBQUksUUFBUTtBQUNaLGNBQU0sVUFBVTtBQUNoQiw2QkFBcUI7QUFDckIsZ0JBQVE7QUFDUjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLElBQUksTUFBTSxXQUFXLGVBQWUsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLFVBQVU7QUFDM0UsVUFBRSxlQUFlO0FBQ2pCLGtCQUFVO0FBQ1Y7QUFBQSxNQUNGO0FBRUEsVUFBSSxJQUFJLE1BQU0sV0FBVyxVQUFXO0FBRXBDLFVBQUksRUFBRSxRQUFRLElBQUssS0FBSSxNQUFNLGtCQUFrQjtBQUFBLGVBQ3RDLEVBQUUsUUFBUSxJQUFLLEtBQUksTUFBTSxrQkFBa0I7QUFBQSxlQUMzQyxFQUFFLFFBQVEsSUFBSyxLQUFJLE1BQU0sa0JBQWtCO0FBQUEsZUFDM0MsRUFBRSxRQUFRLElBQUssS0FBSSxNQUFNLGtCQUFrQjtBQUFBLGVBQzNDLEVBQUUsUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDakUsWUFBSSxjQUFjLElBQUksTUFBTSxpQkFBaUIsRUFBRTtBQUMvQyxjQUFNLFNBQVM7QUFBQSxNQUNqQixXQUFXLEVBQUUsUUFBUSxlQUFlLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ2xFLFlBQUksY0FBYyxJQUFJLE1BQU0saUJBQWlCLEdBQUc7QUFDaEQsY0FBTSxTQUFTO0FBQUEsTUFDakIsV0FBVyxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUN6QyxZQUFJLGdCQUFnQixFQUFFO0FBQ3RCLGNBQU0sU0FBUztBQUFBLE1BQ2pCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsWUFBSSxnQkFBZ0IsR0FBRztBQUN2QixjQUFNLFNBQVM7QUFBQSxNQUNqQixXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3hCLFVBQUUsZUFBZTtBQUNqQixZQUFJLE1BQU0sU0FBUyxDQUFDLElBQUksTUFBTTtBQUM5QixpQkFBUyxjQUFjLElBQUksTUFBTSxTQUFTLFdBQVc7QUFBQSxNQUN2RDtBQUNBLGNBQVE7QUFBQSxJQUNWLENBQUM7QUFHRCxRQUFJLGtCQUFrQjtBQUN0QixhQUFTLFlBQVksT0FBcUI7QUFDeEMsVUFBSSxRQUFRLGtCQUFrQixJQUFLO0FBQ25DLFlBQU0sT0FBTyxVQUFVLGNBQWMsVUFBVSxZQUFZLElBQUksQ0FBQztBQUNoRSxZQUFNLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFDMUIsVUFBSSxDQUFDLElBQUs7QUFFVixVQUFJLElBQUksUUFBUSxDQUFDLEdBQUcsU0FBUztBQUMzQiwwQkFBa0I7QUFDbEIsWUFBSSxJQUFJLE1BQU0sV0FBVyxXQUFXLElBQUksTUFBTSxXQUFXLFlBQVk7QUFDbkUsb0JBQVU7QUFDVjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksTUFBTSxXQUFXLFdBQVc7QUFDbEMsY0FBSSxRQUFRO0FBQ1osK0JBQXFCO0FBQ3JCLGtCQUFRO0FBQ1I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFVBQUksSUFBSSxNQUFNLFdBQVcsVUFBVztBQUNwQyxZQUFNLE1BQU0sSUFBSSxLQUFLLENBQUMsS0FBSztBQUMzQixZQUFNLE1BQU0sSUFBSSxLQUFLLENBQUMsS0FBSztBQUMzQixVQUFJLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUN4QiwwQkFBa0I7QUFDbEIsY0FBTSxNQUFNLGNBQWMsUUFBUSxJQUFJLE1BQU0sZUFBZTtBQUMzRCxjQUFNLFdBQVcsT0FBTyxNQUFNLElBQUksSUFBSSxNQUFNLGNBQWMsVUFBVSxjQUFjO0FBQ2xGLFlBQUksTUFBTSxrQkFBa0IsY0FBYyxPQUFPO0FBQ2pELGdCQUFRO0FBQUEsTUFDVixXQUFXLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUMvQiwwQkFBa0I7QUFDbEIsWUFBSSxjQUFjLElBQUksTUFBTSxpQkFBaUIsTUFBTSxJQUFJLEtBQUssR0FBRztBQUMvRCxjQUFNLFNBQVM7QUFDZixnQkFBUTtBQUFBLE1BQ1Y7QUFBQSxJQUNGO0FBRUEsYUFBUyxxQkFBMkI7QUFDbEMsWUFBTSxJQUFJLElBQUksTUFBTTtBQUNwQixVQUFJLENBQUMsRUFBRztBQUNSLGVBQVMsZUFBZSxZQUFZLEVBQUcsY0FBYyxPQUFPLEVBQUUsR0FBRyxrQkFBZSxFQUFFLFlBQVk7QUFDOUYsZUFBUyxlQUFlLFlBQVksRUFBRyxjQUFjLEdBQUcsRUFBRSxTQUFTO0FBQ25FLGVBQVMsZUFBZSxVQUFVLEVBQUcsY0FBYyxHQUFHLEVBQUUsU0FBUztBQUNqRSxlQUFTLGVBQWUsWUFBWSxFQUFHLGNBQWMsR0FBRyxFQUFFLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDOUUsZUFBUyxlQUFlLGFBQWEsRUFBRyxjQUFjLElBQUksRUFBRSxhQUFhO0FBQ3pFLGVBQVMsZUFBZSxVQUFVLEVBQUcsY0FBYyxFQUFFO0FBQ3JELGVBQVMsZUFBZSxZQUFZLEVBQUcsY0FBYyxZQUFZLElBQUksTUFBTSxPQUFPO0FBRWxGLFlBQU0sT0FBTyxTQUFTLGVBQWUsY0FBYztBQUNuRCxXQUFLLFlBQVk7QUFFakIsaUJBQVcsS0FBSyxVQUFVO0FBQ3hCLGNBQU0sTUFBTSxJQUFJLE1BQU0sU0FBUyxFQUFFLEVBQUU7QUFDbkMsY0FBTSxPQUFPLElBQUksZUFBZSxFQUFFLEVBQUU7QUFDcEMsY0FBTSxRQUFRLE9BQU8sRUFBRTtBQUN2QixjQUFNLFNBQVMsQ0FBQyxTQUFTLElBQUksTUFBTSxXQUFXO0FBRTlDLGNBQU0sT0FBTyxTQUFTLGNBQWMsS0FBSztBQUN6QyxhQUFLLFlBQVk7QUFDakIsYUFBSyxZQUFZO0FBQUE7QUFBQSxtREFFNEIsRUFBRSxLQUFLLEtBQUssRUFBRSxJQUFJLG1DQUFtQyxHQUFHLElBQUksRUFBRSxRQUFRO0FBQUEsc0NBQ25GLEVBQUUsT0FBTztBQUFBO0FBQUE7QUFJekMsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksWUFBWTtBQUNoQixZQUFJLFdBQVcsQ0FBQztBQUNoQixZQUFJLGNBQWMsUUFBUSxVQUFVLGdCQUFhLElBQUk7QUFDckQsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGNBQUksSUFBSSxXQUFXLEVBQUUsRUFBRSxHQUFHO0FBQ3hCLGtCQUFNLFlBQVk7QUFDbEIsK0JBQW1CO0FBQ25CLG9CQUFRO0FBQUEsVUFDVjtBQUFBLFFBQ0YsQ0FBQztBQUVELGFBQUssT0FBTyxHQUFHO0FBQ2YsYUFBSyxPQUFPLElBQUk7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFFQSxhQUFTLHNCQUE0QjtBQUNuQyxlQUFTLGVBQWUsV0FBVyxFQUFHLGNBQWMsSUFBSSxNQUFNO0FBQzlELGVBQVMsZUFBZSxTQUFTLEVBQUcsY0FBYyxPQUFPLElBQUksTUFBTSxHQUFHO0FBQ3RFLGVBQVMsZUFBZSxVQUFVLEVBQUcsY0FBYyxPQUFPLElBQUksTUFBTSxLQUFLO0FBQ3pFLGVBQVMsZUFBZSxTQUFTLEVBQUcsY0FBYyxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUEsSUFDOUU7QUFFQSxhQUFTLHVCQUE2QjtBQUNwQyxZQUFNLEtBQUssSUFBSSxNQUFNO0FBQ3JCLG1CQUFhLFVBQVUsT0FBTyxVQUFVLE9BQU8sT0FBTztBQUN0RCxxQkFBZSxVQUFVLE9BQU8sVUFBVSxPQUFPLFNBQVM7QUFDMUQsc0JBQWdCLFVBQVUsT0FBTyxVQUFVLE9BQU8sVUFBVTtBQUM1RCxlQUFTLFVBQVUsT0FBTyxVQUFVLE9BQU8sT0FBTztBQUFBLElBQ3BEO0FBRUEsYUFBUyxVQUFnQjtBQUN2QixZQUFNLElBQUksSUFBSTtBQUNkLGFBQU8sY0FBYyxPQUFPLEVBQUUsR0FBRztBQUNqQyxlQUFTLGNBQWMsR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssRUFBRSxjQUFjLEVBQUUsT0FBTyxDQUFDLENBQUM7QUFFM0UsWUFBTSxLQUFLLEtBQUssTUFBTSxFQUFFLE1BQU07QUFDOUIsZ0JBQVUsY0FBYyxHQUFHLEVBQUU7QUFDN0IsZ0JBQVUsTUFBTSxRQUFRLEtBQUssS0FBSyxZQUFZLEtBQUssS0FBSyxZQUFZO0FBQ3BFLG1CQUFhLE1BQU0sUUFBUSxHQUFHLEVBQUU7QUFDaEMsbUJBQWEsTUFBTSxrQkFBa0IsS0FBSyxLQUFLLFlBQVksS0FBSyxLQUFLLFlBQVk7QUFFakYsZ0JBQVUsY0FBYyxHQUFHLEVBQUUsT0FBTyxRQUFRLENBQUMsQ0FBQztBQUM5QyxnQkFBVSxNQUFNLFFBQVEsS0FBSyxJQUFJLEVBQUUsU0FBUyxFQUFFLElBQUksSUFBSSxZQUFZO0FBRWxFLGVBQVMsY0FBYyxPQUFPLEVBQUUsS0FBSztBQUNyQyxpQkFBVyxjQUFjLE9BQU8sRUFBRSxPQUFPO0FBQ3pDLGNBQVEsY0FBYyxHQUFHLEtBQUssTUFBTSxFQUFFLFNBQVMsRUFBRSxlQUFlLENBQUM7QUFHakUsWUFBTSxhQUFhLElBQUksY0FBYztBQUNyQyxpQkFBVyxNQUFNLGVBQWU7QUFDOUIsY0FBTSxLQUFLLGNBQWMsRUFBRTtBQUMzQixjQUFNLE1BQU0sS0FBSyxNQUFNLEVBQUUsU0FBUyxFQUFFLENBQUM7QUFDckMsV0FBRyxNQUFNLGNBQWMsR0FBRyxHQUFHO0FBQzdCLFlBQUksU0FBUyxrQkFBa0IsR0FBRyxRQUFRO0FBQ3hDLGFBQUcsT0FBTyxRQUFRLE9BQU8sR0FBRztBQUFBLFFBQzlCO0FBQ0EsV0FBRyxJQUFJLFVBQVUsT0FBTyxZQUFZLEVBQUUsb0JBQW9CLEVBQUU7QUFDNUQsY0FBTSxXQUNILE9BQU8sWUFBWSxNQUFNLE9BQ3pCLE9BQU8sV0FBVyxNQUFNLGFBQWEsTUFDckMsT0FBTyxZQUFZLE1BQU07QUFDNUIsV0FBRyxJQUFJLFVBQVUsT0FBTyxVQUFVLFFBQVE7QUFBQSxNQUM1QztBQUVBLFlBQU0sWUFBWSxFQUFFLG1CQUFtQixFQUFFLGFBQWEsZUFBZTtBQUNyRSxtQkFBYSxjQUFjLEdBQUcsS0FBSyxNQUFNLFNBQVMsRUFBRSxlQUFlLENBQUM7QUFDcEUsVUFBSSxTQUFTLGtCQUFrQixpQkFBaUI7QUFDOUMsd0JBQWdCLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBRSxlQUFlLENBQUM7QUFBQSxNQUM5RDtBQUdBLFVBQUksRUFBRSxlQUFlO0FBQ25CLHNCQUFjLFVBQVUsSUFBSSxTQUFTO0FBQ3JDLDJCQUFtQixjQUFjLG1CQUFjLEVBQUUsYUFBYTtBQUM5RCx5QkFBaUIsY0FDZixFQUFFLFNBQVMsU0FBUyxNQUNoQix3RUFDQTtBQUFBLE1BQ1IsT0FBTztBQUNMLHNCQUFjLFVBQVUsT0FBTyxTQUFTO0FBQUEsTUFDMUM7QUFHQSxVQUFJLEVBQUUsZUFBZSxFQUFFLFdBQVcsV0FBVztBQUMzQyxvQkFBWSxVQUFVLElBQUksU0FBUztBQUNuQyxvQkFBWSxNQUFNLGNBQWMsRUFBRSxZQUFZO0FBQzlDLHlCQUFpQixNQUFNLFFBQVEsRUFBRSxZQUFZO0FBQzdDLHlCQUFpQixjQUFjLFVBQUssRUFBRSxZQUFZLE1BQU0sWUFBWSxDQUFDLFNBQU0sS0FBSztBQUFBLFVBQzlFLEVBQUUsWUFBWTtBQUFBLFFBQ2hCLENBQUM7QUFDRCx1QkFBZSxjQUFjLEVBQUUsWUFBWTtBQUFBLE1BQzdDLE9BQU87QUFDTCxvQkFBWSxVQUFVLE9BQU8sU0FBUztBQUFBLE1BQ3hDO0FBR0EsNEJBQXNCO0FBQUEsSUFDeEI7QUFHQSxhQUFTLGVBQXFCO0FBQzVCLGVBQVMsT0FBTyxPQUFPLFlBQVksT0FBTyxXQUFXO0FBQUEsSUFDdkQ7QUFDQSxXQUFPLGlCQUFpQixVQUFVLFlBQVk7QUFDOUMsaUJBQWE7QUFHYixVQUFNLFNBQXFCO0FBQUEsTUFDekIsT0FBTztBQUFBLFFBQ0wsUUFBUSxJQUFJLE1BQU07QUFBQSxRQUNsQixPQUFPLElBQUksTUFBTTtBQUFBLFFBQ2pCLE9BQU8sSUFBSSxNQUFNO0FBQUEsUUFDakIsS0FBSyxJQUFJLE1BQU07QUFBQSxRQUNmLFFBQVEsSUFBSSxNQUFNO0FBQUEsUUFDbEIsUUFBUSxJQUFJLE1BQU07QUFBQSxRQUNsQixlQUFlLElBQUksTUFBTTtBQUFBLFFBQ3pCLFFBQVE7QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILFVBQVUsRUFBRSxHQUFHLElBQUksTUFBTSxTQUFTO0FBQUEsVUFDbEMsaUJBQWlCLElBQUksTUFBTTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUF1QjtBQUN6QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQ2pELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxpQkFBUyxPQUFPLElBQUksT0FBTyxLQUFLO0FBQ2hDLDZCQUFxQjtBQUNyQixnQkFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLFFBQWM7QUFDWixZQUFJLE1BQU0sU0FBUztBQUNuQixpQkFBUyxjQUFjO0FBQUEsTUFDekI7QUFBQSxNQUNBLFNBQWU7QUFDYixZQUFJLE1BQU0sU0FBUztBQUNuQixpQkFBUyxjQUFjO0FBQUEsTUFDekI7QUFBQSxNQUNBO0FBQUEsTUFDQSxjQUFjLElBQWUsT0FBcUI7QUFDaEQsWUFBSSxjQUFjLElBQUksS0FBSztBQUMzQixnQkFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLFdBQVcsSUFBZSxPQUFxQjtBQUM3QyxZQUFJLFdBQVcsSUFBSSxLQUFLO0FBQ3hCLGdCQUFRO0FBQUEsTUFDVjtBQUFBLE1BQ0EsYUFBYSxNQUFvQjtBQUMvQixZQUFJLGFBQWEsSUFBSTtBQUNyQixnQkFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLFdBQVcsSUFBd0I7QUFDakMsY0FBTSxLQUFLLElBQUksV0FBVyxFQUFFO0FBQzVCLFlBQUksR0FBSSxvQkFBbUI7QUFDM0IsZ0JBQVE7QUFDUixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsVUFBZ0I7QUFDZCxZQUFJLFFBQVE7QUFDWiw2QkFBcUI7QUFDckIsZ0JBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUVBLGFBQVMsd0JBQThCO0FBQ3JDLFlBQU0sSUFBSSxJQUFJO0FBQ2QsYUFBTyxNQUFNLFNBQVMsRUFBRTtBQUN4QixhQUFPLE1BQU0sUUFBUSxFQUFFO0FBQ3ZCLGFBQU8sTUFBTSxRQUFRLEVBQUU7QUFDdkIsYUFBTyxNQUFNLE1BQU0sRUFBRTtBQUNyQixhQUFPLE1BQU0sU0FBUyxLQUFLLE1BQU0sRUFBRSxNQUFNO0FBQ3pDLGFBQU8sTUFBTSxTQUFTLEtBQUssTUFBTSxFQUFFLFNBQVMsRUFBRSxJQUFJO0FBQ2xELGFBQU8sTUFBTSxnQkFBZ0IsRUFBRTtBQUMvQixhQUFPLE1BQU0sU0FBUztBQUFBLFFBQ3BCLEdBQUcsS0FBSyxNQUFNLEVBQUUsZUFBZSxHQUFHO0FBQUEsUUFDbEMsR0FBRyxLQUFLLE1BQU0sRUFBRSxNQUFNO0FBQUEsUUFDdEIsVUFBVSxFQUFFLEdBQUcsRUFBRSxTQUFTO0FBQUEsUUFDMUIsaUJBQWlCLEVBQUU7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFHZCxRQUFJLFNBQVMsWUFBWSxJQUFJO0FBQzdCLFFBQUksV0FBVztBQUVmLGFBQVMsTUFBTSxLQUFtQjtBQUNoQyxZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE9BQVEsTUFBTSxVQUFVLEdBQUksQ0FBQztBQUMvRCxlQUFTO0FBRVQsa0JBQVksR0FBRztBQUNmLFVBQUksS0FBSyxFQUFFO0FBQ1gsZUFBUyxPQUFPLElBQUksT0FBTyxFQUFFO0FBRTdCLFVBQUksSUFBSSxNQUFNLGlCQUFpQixDQUFDLElBQUksTUFBTSxRQUFRO0FBQ2hELGNBQU0sVUFBVSxHQUFHO0FBQUEsTUFDckI7QUFFQSxrQkFBWTtBQUNaLFVBQUksWUFBWSxNQUFNO0FBQ3BCLG1CQUFXO0FBQ1gsZ0JBQVE7QUFBQSxNQUNWO0FBRUEsNEJBQXNCLEtBQUs7QUFBQSxJQUM3QjtBQUVBLHlCQUFxQjtBQUNyQixZQUFRO0FBQ1IsMEJBQXNCLEtBQUs7QUFBQSxFQUM3QjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW52IiwgInB4IiwgInB5IiwgInN1bSJdCn0K
