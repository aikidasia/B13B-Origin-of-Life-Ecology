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
  var PENTATONIC = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
  var OrbitAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    loadingPromise = null;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muteStorageKey: "orbits_of_trust_muted",
        defaultSfxMinGapMs: 40
      });
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.startBgm();
      }
      return muted;
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.mgr.load({ bgm: "assets/audio/ambient_orbits.mp3" }).then((res) => {
          if (res.loaded.includes("bgm")) {
            this.bgmLoaded = true;
            this.startBgm();
          }
        }).catch(() => {
        });
      } else if (this.bgmLoaded && !this.bgmStarted) {
        this.startBgm();
      }
    }
    startBgm() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, volume: 0.85, fadeMs: 1200 });
    }
    playTone(freq, duration, type, gainPeak, delay = 0, freqEnd) {
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || this.mgr.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playCheckIn(ring, action) {
      const baseIdx = Math.max(0, 5 - ring);
      const root = PENTATONIC[baseIdx];
      if (action === "text") {
        this.playTone(root, 0.28, "sine", 0.22, 0);
        this.playTone(root * 1.5, 0.22, "triangle", 0.08, 0.04);
      } else if (action === "coffee") {
        this.playTone(root, 0.36, "sine", 0.22, 0);
        this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 2)], 0.38, "triangle", 0.14, 0.06);
      } else if (action === "deep") {
        this.playTone(root * 0.5, 0.65, "sine", 0.18, 0);
        this.playTone(root, 0.55, "sine", 0.2, 0.04);
        this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 2)], 0.58, "triangle", 0.14, 0.1);
        this.playTone(PENTATONIC[Math.min(PENTATONIC.length - 1, baseIdx + 3)], 0.62, "sine", 0.1, 0.16);
      } else {
        const notes = [PENTATONIC[1], PENTATONIC[3], PENTATONIC[5], PENTATONIC[7]];
        notes.forEach((n, i) => {
          this.playTone(n, 0.52, "sine", 0.16, i * 0.055);
        });
      }
    }
    playSocialBloom() {
      const chord = [261.63, 329.63, 392, 493.88, 587.33, 783.99];
      chord.forEach((freq, idx) => {
        this.playTone(freq, 1.15, "sine", 0.16, idx * 0.07);
        this.playTone(freq * 2, 0.75, "triangle", 0.045, idx * 0.07 + 0.03);
      });
    }
    playFreeze() {
      this.playTone(320, 0.7, "sine", 0.2, 0, 145);
      this.playTone(240, 0.85, "triangle", 0.12, 0.06, 110);
    }
    playLifeEvent(positive) {
      if (positive) {
        this.playTone(392, 0.4, "sine", 0.16, 0);
        this.playTone(523.25, 0.55, "sine", 0.16, 0.09);
      } else {
        this.playTone(349.23, 0.42, "triangle", 0.16, 0);
        this.playTone(293.66, 0.52, "sine", 0.15, 0.11);
      }
    }
    playWeekAdvance(balanced) {
      this.playTone(293.66, 0.3, "sine", 0.14, 0);
      this.playTone(balanced ? 440 : 329.63, 0.42, "sine", 0.16, 0.07);
      if (balanced) {
        this.playTone(587.33, 0.45, "triangle", 0.1, 0.14);
      }
    }
    playUiClick() {
      this.playTone(520, 0.08, "sine", 0.09, 0, 620);
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/config.ts
  var MAX_ENERGY = 12;
  var MAX_LIVES = 3;
  var FREEZE_DURATION = 2.8;
  var SCROLL_DRIFT_IDLE_DELAY = 3.2;
  var SCROLL_DRIFT_RATE = 7.2;
  var RINGS = [
    {
      id: 0,
      name: "Confidants",
      shortName: "5 \xB7 CONFIDANTS",
      dunbarCapacity: 5,
      maxActiveNodes: 5,
      radiusRatio: 0.25,
      color: "#ff8f8f",
      glowColor: "rgba(255, 143, 143, 0.48)",
      orbitSpeed: 0.16,
      weeklyDecay: 10,
      promoteAt: null,
      demoteBelow: 56
    },
    {
      id: 1,
      name: "Good Friends",
      shortName: "15 \xB7 FRIENDS",
      dunbarCapacity: 15,
      maxActiveNodes: 8,
      radiusRatio: 0.48,
      color: "#ffca80",
      glowColor: "rgba(255, 202, 128, 0.42)",
      orbitSpeed: 0.105,
      weeklyDecay: 8,
      promoteAt: 85,
      demoteBelow: 40
    },
    {
      id: 2,
      name: "Community Ties",
      shortName: "50 \xB7 COMMUNITY",
      dunbarCapacity: 50,
      maxActiveNodes: 10,
      radiusRatio: 0.72,
      color: "#8fd9a8",
      glowColor: "rgba(143, 217, 168, 0.36)",
      orbitSpeed: 0.068,
      weeklyDecay: 6,
      promoteAt: 72,
      demoteBelow: 24
    },
    {
      id: 3,
      name: "Acquaintances",
      shortName: "150 \xB7 OUTER EDGE",
      dunbarCapacity: 150,
      maxActiveNodes: 12,
      radiusRatio: 0.94,
      color: "#b8a4ff",
      glowColor: "rgba(184, 164, 255, 0.32)",
      orbitSpeed: 0.042,
      weeklyDecay: 5,
      promoteAt: 56,
      demoteBelow: 0
    }
  ];
  var ACTIONS = {
    text: {
      id: "text",
      label: "Quick Text",
      cost: 1,
      trustGain: 15,
      ringWide: false,
      color: "#b8a4ff",
      shortcut: "1"
    },
    coffee: {
      id: "coffee",
      label: "Coffee",
      cost: 2,
      trustGain: 28,
      ringWide: false,
      color: "#ffca80",
      shortcut: "2"
    },
    deep: {
      id: "deep",
      label: "Deep Talk",
      cost: 3,
      trustGain: 42,
      ringWide: false,
      color: "#ff8f8f",
      shortcut: "3"
    },
    gather: {
      id: "gather",
      label: "Gathering",
      cost: 4,
      trustGain: 18,
      ringWide: true,
      color: "#8fd9a8",
      shortcut: "4"
    }
  };
  var FRIEND_POOL = [
    { name: "Maya", archetype: "Late-night listener" },
    { name: "Leo", archetype: "Childhood anchor" },
    { name: "Sora", archetype: "Creative spark" },
    { name: "Nadia", archetype: "Tea & walks" },
    { name: "Toby", archetype: "Board-game host" },
    { name: "Priya", archetype: "Book club ally" },
    { name: "Mateo", archetype: "Sunday runner" },
    { name: "Hana", archetype: "Garden neighbor" },
    { name: "Devon", archetype: "Studio teammate" },
    { name: "Clara", archetype: "Coffee regular" },
    { name: "Kofi", archetype: "Music sharer" },
    { name: "Rina", archetype: "Pottery classmate" },
    { name: "Owen", archetype: "Dog-park friend" },
    { name: "Zara", archetype: "Library volunteer" },
    { name: "Jules", archetype: "Trail hiker" },
    { name: "Amina", archetype: "Choir alto" },
    { name: "Samir", archetype: "Cycling buddy" },
    { name: "Freya", archetype: "Bakery regular" },
    { name: "Noel", archetype: "Vinyl collector" },
    { name: "Tessa", archetype: "Community cook" },
    { name: "Elias", archetype: "Stargazing peer" },
    { name: "Mina", archetype: "Sketchbook pal" },
    { name: "Arjun", archetype: "Chess partner" },
    { name: "Bryn", archetype: "Co-op organizer" },
    { name: "Camille", archetype: "Film club voice" },
    { name: "Dante", archetype: "Acoustic guitarist" },
    { name: "Iris", archetype: "Plant swapper" },
    { name: "Rowan", archetype: "Quiet mentor" }
  ];

  // src/renderer.ts
  var OrbitRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    cx = 640;
    cy = 360;
    radarRadius = 260;
    stars = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D canvas context");
      this.ctx = ctx;
      for (let i = 0; i < 64; i++) {
        this.stars.push({
          x: Math.sin(i * 12.9898) * 43758.5453 % 1,
          y: Math.sin(i * 78.233 + 1.7) * 24634.6345 % 1,
          r: 0.8 + i % 3 * 0.55,
          alpha: 0.1 + i % 5 * 0.05,
          phase: i * 0.7
        });
      }
      this.stars.forEach((s) => {
        s.x = Math.abs(s.x);
        s.y = Math.abs(s.y);
      });
      this.resize();
    }
    resize() {
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(300, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      const topSafe = this.height < 460 ? 54 : 78;
      const bottomSafe = this.height < 460 ? 74 : 118;
      const availH = Math.max(170, this.height - topSafe - bottomSafe);
      const availW = Math.max(220, this.width - 44);
      this.cx = this.width * 0.5;
      this.cy = topSafe + availH * 0.5;
      this.radarRadius = Math.max(92, Math.min(availW, availH) * 0.455);
    }
    screenToNormalized(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      return {
        x: (x - this.cx) / this.radarRadius,
        y: (y - this.cy) / this.radarRadius
      };
    }
    hitTestNode(sim, clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let closest = null;
      let bestDist = Infinity;
      const tapRadius = Math.max(24, this.radarRadius * 0.095);
      for (const node of sim.friends) {
        const pos = sim.getNodeNormalizedPos(node);
        const nx = this.cx + pos.x * this.radarRadius;
        const ny = this.cy + pos.y * this.radarRadius;
        const dist = Math.hypot(px - nx, py - ny);
        if (dist <= tapRadius && dist < bestDist) {
          bestDist = dist;
          closest = node;
        }
      }
      return closest;
    }
    hitTestRing(clientX, clientY) {
      const norm = this.screenToNormalized(clientX, clientY);
      const dist = Math.hypot(norm.x, norm.y);
      if (dist < 0.1 || dist > 1.08) return null;
      let best = 0;
      let bestDiff = Infinity;
      for (const r of RINGS) {
        const d = Math.abs(dist - r.radiusRatio);
        if (d < bestDiff) {
          bestDiff = d;
          best = r.id;
        }
      }
      return best;
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const frozen = sim.frozenSeconds > 0;
      const t = sim.elapsedTime;
      this.drawBackground(ctx, t, frozen, sim.scrollDrift);
      this.drawRadarGrid(ctx, sim, frozen);
      this.drawRings(ctx, sim, frozen);
      this.drawAmbientDots(ctx, sim, frozen);
      this.drawRipples(ctx, sim);
      this.drawLinkBeams(ctx, sim);
      this.drawCenterCore(ctx, sim, t, frozen);
      this.drawFriends(ctx, sim, t, frozen);
      this.drawParticles(ctx, sim);
      this.drawFloatingLabels(ctx, sim);
      ctx.restore();
    }
    drawBackground(ctx, t, frozen, scrollDrift) {
      const grad = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.radarRadius * 0.05,
        this.cx,
        this.cy,
        Math.max(this.width, this.height) * 0.78
      );
      if (frozen) {
        grad.addColorStop(0, "#1b2438");
        grad.addColorStop(0.55, "#121728");
        grad.addColorStop(1, "#0a0d18");
      } else {
        grad.addColorStop(0, "#2a1b3d");
        grad.addColorStop(0.5, "#181026");
        grad.addColorStop(1, "#0d0915");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.1 + s.phase);
        ctx.fillStyle = frozen ? `rgba(164, 198, 240, ${s.alpha * twinkle})` : `rgba(255, 226, 210, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (scrollDrift > 15 && !frozen) {
        const intensity = (scrollDrift - 15) / 85 * 0.35;
        const vig = ctx.createRadialGradient(
          this.cx,
          this.cy,
          this.radarRadius * 0.55,
          this.cx,
          this.cy,
          Math.max(this.width, this.height) * 0.7
        );
        vig.addColorStop(0, "rgba(110, 130, 180, 0)");
        vig.addColorStop(1, `rgba(98, 122, 178, ${intensity})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    drawRadarGrid(ctx, sim, frozen) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.strokeStyle = frozen ? "rgba(132, 169, 216, 0.08)" : "rgba(255, 224, 214, 0.065)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12);
        ctx.lineTo(Math.cos(a) * R * 1.01, Math.sin(a) * R * 1.01);
        ctx.stroke();
      }
      if (!frozen) {
        const sweepSpan = 0.52;
        const startA = sim.radarAngle - sweepSpan;
        const endA = sim.radarAngle;
        const sweepGrad = ctx.createRadialGradient(0, 0, R * 0.06, 0, 0, R);
        sweepGrad.addColorStop(0, "rgba(255, 202, 128, 0.09)");
        sweepGrad.addColorStop(0.6, "rgba(184, 164, 255, 0.04)");
        sweepGrad.addColorStop(1, "rgba(184, 164, 255, 0.0)");
        ctx.fillStyle = sweepGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, startA, endA);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 218, 176, 0.18)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(endA) * R, Math.sin(endA) * R);
        ctx.stroke();
      }
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = frozen ? "rgba(132, 169, 216, 0.35)" : "rgba(220, 200, 232, 0.36)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cardinals = [
        { a: -Math.PI / 2, label: "000\xB0" },
        { a: 0, label: "090\xB0" },
        { a: Math.PI / 2, label: "180\xB0" },
        { a: Math.PI, label: "270\xB0" }
      ];
      for (const c of cardinals) {
        const tx = Math.cos(c.a) * (R * 1.06);
        const ty = Math.sin(c.a) * (R * 1.06);
        ctx.fillText(c.label, tx, ty);
      }
      ctx.restore();
    }
    drawRings(ctx, sim, frozen) {
      const R = this.radarRadius;
      const isGatherSelected = sim.selectedAction === "gather" && sim.screen === "playing" && !frozen;
      const hoveredNode = sim.friends.find((f) => f.id === sim.hoveredNodeId);
      const highlightRing = isGatherSelected && hoveredNode ? hoveredNode.ring : null;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const ring of RINGS) {
        const rr = ring.radiusRatio * R;
        const isHighlighted = highlightRing === ring.id;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.strokeStyle = frozen ? "rgba(132, 169, 216, 0.25)" : ring.glowColor;
        ctx.lineWidth = isHighlighted ? 8 : 4.5;
        ctx.shadowColor = frozen ? "#648bb8" : ring.color;
        ctx.shadowBlur = isHighlighted ? 18 : 10;
        ctx.stroke();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.strokeStyle = frozen ? "rgba(155, 190, 230, 0.35)" : isHighlighted ? "#fff2e8" : ring.color;
        ctx.globalAlpha = isHighlighted ? 0.95 : 0.62;
        ctx.lineWidth = isHighlighted ? 2.2 : 1.35;
        if (ring.id === 3) {
          ctx.setLineDash([5, 6]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        if (R >= 140) {
          const labelAngle = -Math.PI * 0.72;
          const lx = Math.cos(labelAngle) * rr;
          const ly = Math.sin(labelAngle) * rr;
          ctx.font = '700 9.5px "Space Mono", monospace';
          const text = ring.shortName;
          const tw = ctx.measureText(text).width;
          ctx.fillStyle = frozen ? "rgba(18, 25, 42, 0.85)" : "rgba(20, 14, 32, 0.82)";
          ctx.beginPath();
          ctx.roundRect(lx - tw * 0.5 - 6, ly - 8, tw + 12, 16, 8);
          ctx.fill();
          ctx.fillStyle = frozen ? "#92b4de" : ring.color;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, lx, ly + 0.5);
        }
      }
      ctx.restore();
    }
    drawAmbientDots(ctx, sim, frozen) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const d of sim.ambientDots) {
        const rr = (RINGS[d.ring].radiusRatio + d.radiusJitter) * R;
        const x = Math.cos(d.angle) * rr;
        const y = Math.sin(d.angle) * rr;
        ctx.fillStyle = frozen ? "#84a9d8" : RINGS[d.ring].color;
        ctx.globalAlpha = d.alpha * (frozen ? 0.45 : 0.8);
        ctx.beginPath();
        ctx.arc(x, y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    drawRipples(ctx, sim) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const rip of sim.ripples) {
        ctx.beginPath();
        ctx.arc(rip.x * R, rip.y * R, rip.radius * R, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color;
        ctx.globalAlpha = rip.alpha * 0.75;
        ctx.lineWidth = rip.lineWidth;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    drawLinkBeams(ctx, sim) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const b of sim.beams) {
        const node = sim.friends.find((f) => f.id === b.targetNodeId);
        if (!node) continue;
        const pos = sim.getNodeNormalizedPos(node);
        const grad = ctx.createLinearGradient(0, 0, pos.x * R, pos.y * R);
        grad.addColorStop(0, "rgba(255, 240, 224, 0.85)");
        grad.addColorStop(1, b.color);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = Math.max(0, b.life * 0.85);
        ctx.lineWidth = 2.5 * b.life + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(pos.x * R, pos.y * R);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    drawCenterCore(ctx, sim, t, frozen) {
      const R = this.radarRadius;
      const coreR = Math.max(15, Math.min(23, R * 0.085));
      const breathe = 1 + Math.sin(t * 2.4) * (frozen ? 0.01 : 0.06);
      ctx.save();
      ctx.translate(this.cx, this.cy);
      const aura = ctx.createRadialGradient(0, 0, coreR * 0.4, 0, 0, coreR * 2.5 * breathe);
      if (frozen) {
        aura.addColorStop(0, "rgba(132, 169, 216, 0.45)");
        aura.addColorStop(1, "rgba(132, 169, 216, 0)");
      } else {
        aura.addColorStop(0, "rgba(255, 192, 152, 0.55)");
        aura.addColorStop(0.55, "rgba(255, 143, 143, 0.2)");
        aura.addColorStop(1, "rgba(255, 143, 143, 0)");
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 2.5 * breathe, 0, Math.PI * 2);
      ctx.fill();
      if (sim.scrollDrift > 4 && !frozen) {
        const frac = sim.scrollDrift / 100;
        ctx.beginPath();
        ctx.arc(0, 0, coreR + 6, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
        ctx.strokeStyle = frac > 0.7 ? "#ff8f8f" : "#b8a4ff";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      const coreGrad = ctx.createRadialGradient(-coreR * 0.25, -coreR * 0.25, 2, 0, 0, coreR);
      if (frozen) {
        coreGrad.addColorStop(0, "#d8ebff");
        coreGrad.addColorStop(1, "#5878a4");
      } else {
        coreGrad.addColorStop(0, "#fff7ef");
        coreGrad.addColorStop(0.55, "#ffc49b");
        coreGrad.addColorStop(1, "#ff8585");
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.fillStyle = frozen ? "#0f1726" : "#2a1228";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("YOU", 0, 0.5);
      ctx.restore();
    }
    drawFriends(ctx, sim, t, frozen) {
      const R = this.radarRadius;
      const baseNodeR = Math.max(9.5, Math.min(14.5, R * 0.05));
      const actionColor = ACTIONS[sim.selectedAction].color;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const node of sim.friends) {
        const pos = sim.getNodeNormalizedPos(node);
        const x = pos.x * R;
        const y = pos.y * R;
        const ringCfg = RINGS[node.ring];
        const isHovered = sim.hoveredNodeId === node.id;
        const isFocused = sim.focusedNodeId === node.id;
        const nodeR = baseNodeR * (1.12 - node.ring * 0.07) * node.spawnScale;
        if (node.urgentShock && !frozen) {
          const pulsePhase = (t * 1.4 + node.id) % 1;
          ctx.beginPath();
          ctx.arc(x, y, nodeR + 4 + pulsePhase * 15, 0, Math.PI * 2);
          ctx.strokeStyle = "#ff988a";
          ctx.globalAlpha = (1 - pulsePhase) * 0.85;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (node.ring === 0 && node.trust >= 84 && node.bloomCooldown === 0 && !frozen) {
          const glow = 0.45 + 0.35 * Math.sin(t * 4 + node.id);
          ctx.beginPath();
          ctx.arc(x, y, nodeR + 6, 0, Math.PI * 2);
          ctx.strokeStyle = "#ffe29e";
          ctx.globalAlpha = glow;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (isHovered && sim.screen === "playing" && !frozen) {
          ctx.beginPath();
          ctx.arc(x, y, nodeR + 7, 0, Math.PI * 2);
          ctx.strokeStyle = actionColor;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        const haloR = nodeR * (1.9 + node.pulse * 0.65);
        const halo = ctx.createRadialGradient(x, y, nodeR * 0.4, x, y, haloR);
        halo.addColorStop(0, frozen ? "rgba(132, 169, 216, 0.35)" : ringCfg.glowColor);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = frozen ? "#1c2940" : "#241836";
        ctx.beginPath();
        ctx.arc(x, y, nodeR + 2.5, 0, Math.PI * 2);
        ctx.fill();
        const trustFrac = Math.max(0.04, Math.min(1, node.displayTrust / 100));
        ctx.beginPath();
        ctx.arc(x, y, nodeR + 2.5, -Math.PI / 2, -Math.PI / 2 + trustFrac * Math.PI * 2);
        ctx.strokeStyle = frozen ? "#84a9d8" : ringCfg.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();
        const fillAlpha = 0.45 + 0.55 * trustFrac;
        ctx.fillStyle = frozen ? "#7999c4" : ringCfg.color;
        ctx.globalAlpha = fillAlpha;
        ctx.beginPath();
        ctx.arc(x, y, nodeR - 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(255, 250, 245, 0.62)";
        ctx.beginPath();
        ctx.arc(x - nodeR * 0.28, y - nodeR * 0.28, Math.max(1.8, nodeR * 0.24), 0, Math.PI * 2);
        ctx.fill();
        if (node.checkedInThisWeek) {
          ctx.fillStyle = "#fff5e6";
          ctx.beginPath();
          ctx.arc(x + nodeR * 0.72, y - nodeR * 0.72, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        const showLabel = R >= 145 || node.ring <= 1 || isHovered || isFocused || node.urgentShock;
        if (showLabel) {
          ctx.font = isHovered || isFocused ? '400 12px "Varela Round", sans-serif' : '400 11px "Varela Round", sans-serif';
          const label = isHovered ? `${node.name} ${Math.round(node.trust)}%` : node.name;
          const tw = ctx.measureText(label).width;
          const ly = y + nodeR + 12;
          ctx.fillStyle = "rgba(15, 10, 24, 0.76)";
          ctx.beginPath();
          ctx.roundRect(x - tw * 0.5 - 5, ly - 7.5, tw + 10, 15, 7);
          ctx.fill();
          ctx.fillStyle = node.urgentShock ? "#ffb3a7" : "#fdf4ee";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, x, ly + 0.5);
        }
      }
      ctx.restore();
    }
    drawParticles(ctx, sim) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      for (const p of sim.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x * R, p.y * R, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    drawFloatingLabels(ctx, sim) {
      const R = this.radarRadius;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const l of sim.labels) {
        const alpha = Math.min(1, l.life / Math.min(0.45, l.maxLife));
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = "rgba(12, 8, 20, 0.8)";
        ctx.fillText(l.text, l.x * R + 1, l.y * R + 1);
        ctx.fillStyle = l.color;
        ctx.fillText(l.text, l.x * R, l.y * R);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  };

  // src/simulation.ts
  var OrbitSimulation = class {
    screen = "title";
    week = 1;
    energy = MAX_ENERGY;
    maxEnergy = MAX_ENERGY;
    score = 0;
    highScore = 0;
    lives = MAX_LIVES;
    maxLives = MAX_LIVES;
    blooms = 0;
    scrollDrift = 0;
    frozenSeconds = 0;
    freezeReason = null;
    selectedAction = "text";
    hoveredNodeId = null;
    focusedNodeId = null;
    gameOverReason = "";
    paused = false;
    friends = [];
    ambientDots = [];
    ripples = [];
    beams = [];
    particles = [];
    labels = [];
    banner = null;
    elapsedTime = 0;
    radarAngle = -Math.PI * 0.5;
    nextNodeId = 1;
    usedNameIdx = 0;
    idleTimer = 0;
    rngState = 48271;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.buildAmbientDots();
      this.setupInitialNetwork();
    }
    setHighScore(val) {
      if (Number.isFinite(val) && val > this.highScore) {
        this.highScore = Math.floor(val);
      }
    }
    rand() {
      this.rngState = this.rngState * 16807 % 2147483647;
      return (this.rngState - 1) / 2147483646;
    }
    buildAmbientDots() {
      this.ambientDots = [];
      const counts = { 0: 0, 1: 10, 2: 28, 3: 56 };
      [1, 2, 3].forEach((ringId) => {
        const count = counts[ringId];
        for (let i = 0; i < count; i++) {
          this.ambientDots.push({
            ring: ringId,
            angle: i / count * Math.PI * 2 + (this.rand() - 0.5) * 0.14,
            radiusJitter: (this.rand() - 0.5) * 0.045,
            size: 1.2 + this.rand() * 1.3,
            alpha: 0.14 + this.rand() * 0.22
          });
        }
      });
    }
    takeNextFriendMeta() {
      const entry = FRIEND_POOL[this.usedNameIdx % FRIEND_POOL.length];
      this.usedNameIdx++;
      return entry;
    }
    setupInitialNetwork() {
      this.friends = [];
      this.ripples = [];
      this.beams = [];
      this.particles = [];
      this.labels = [];
      this.banner = null;
      this.nextNodeId = 1;
      this.usedNameIdx = 0;
      const layout = [
        { ring: 0, count: 3, baseTrust: 78, offset: 0.3 },
        { ring: 1, count: 4, baseTrust: 64, offset: 0.7 },
        { ring: 2, count: 4, baseTrust: 48, offset: 0.2 },
        { ring: 3, count: 3, baseTrust: 34, offset: 1.05 }
      ];
      for (const group of layout) {
        const ringCfg = RINGS[group.ring];
        for (let i = 0; i < group.count; i++) {
          const meta = this.takeNextFriendMeta();
          const angle = group.offset + i / group.count * Math.PI * 2 + (this.rand() - 0.5) * 0.18;
          this.friends.push({
            id: this.nextNodeId++,
            name: meta.name,
            archetype: meta.archetype,
            ring: group.ring,
            visualRadiusRatio: ringCfg.radiusRatio,
            angle,
            orbitDir: group.ring % 2 === 0 ? 1 : -1,
            trust: Math.round(group.baseTrust + (this.rand() - 0.5) * 10),
            displayTrust: Math.round(group.baseTrust),
            checkedInThisWeek: false,
            streak: 0,
            bloomCooldown: 0,
            urgentShock: false,
            pulse: 0,
            spawnScale: 1
          });
        }
      }
    }
    startNewRun() {
      this.screen = "playing";
      this.week = 1;
      this.energy = MAX_ENERGY;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.blooms = 0;
      this.scrollDrift = 0;
      this.frozenSeconds = 0;
      this.freezeReason = null;
      this.idleTimer = 0;
      this.selectedAction = "text";
      this.hoveredNodeId = null;
      this.focusedNodeId = null;
      this.gameOverReason = "";
      this.paused = false;
      this.rngState = 48271 + Math.floor(Date.now() % 1e4);
      this.setupInitialNetwork();
      this.showBanner(
        "Week 1 \xB7 New Rhythm",
        "Tap friends to check in. Keep 1+ Energy to avoid burnout freeze.",
        "info",
        3.8
      );
      this.callbacks.onStateChange?.();
    }
    selectAction(action) {
      this.selectedAction = action;
      this.callbacks.onStateChange?.();
    }
    showBanner(title, desc, tone, duration = 3.6) {
      this.banner = { title, desc, tone, remaining: duration };
      this.callbacks.onStateChange?.();
    }
    getNodeNormalizedPos(node) {
      return {
        x: Math.cos(node.angle) * node.visualRadiusRatio,
        y: Math.sin(node.angle) * node.visualRadiusRatio
      };
    }
    performCheckIn(nodeId, actionOverride) {
      if (this.screen !== "playing" || this.frozenSeconds > 0) return false;
      const node = this.friends.find((f) => f.id === nodeId);
      if (!node) return false;
      let action = ACTIONS[actionOverride ?? this.selectedAction];
      if (this.energy < action.cost) {
        if (this.energy >= ACTIONS.text.cost && action.id !== "text") {
          action = ACTIONS.text;
          this.selectedAction = "text";
        } else {
          this.showBanner("Out of Energy", "End the week to rest and replenish your energy.", "info", 2.2);
          return false;
        }
      }
      this.energy = Math.max(0, this.energy - action.cost);
      this.idleTimer = 0;
      this.scrollDrift = Math.max(0, this.scrollDrift - (action.cost * 14 + 12));
      this.focusedNodeId = node.id;
      const affected = action.ringWide ? this.friends.filter((f) => f.ring === node.ring) : [node];
      let totalGainScore = 0;
      for (const target of affected) {
        const mult = target.urgentShock ? 1.5 : 1;
        const gain = Math.round(action.trustGain * mult);
        target.trust = Math.min(100, target.trust + gain);
        target.checkedInThisWeek = true;
        target.urgentShock = false;
        target.pulse = 1;
        totalGainScore += Math.round(gain * (1.2 - target.ring * 0.15));
        const pos = this.getNodeNormalizedPos(target);
        this.beams.push({ targetNodeId: target.id, color: action.color, life: 1 });
        this.spawnParticles(pos.x, pos.y, RINGS[target.ring].color, action.ringWide ? 6 : 10);
        this.labels.push({
          x: pos.x,
          y: pos.y - 0.04,
          text: `+${gain}`,
          color: action.color,
          life: 1.15,
          maxLife: 1.15
        });
        this.tryPromoteNode(target);
        this.checkSocialBloom(target);
      }
      const primaryPos = this.getNodeNormalizedPos(node);
      this.ripples.push({
        x: action.ringWide ? 0 : primaryPos.x,
        y: action.ringWide ? 0 : primaryPos.y,
        radius: action.ringWide ? RINGS[node.ring].radiusRatio * 0.88 : 0.02,
        maxRadius: action.ringWide ? RINGS[node.ring].radiusRatio * 1.12 : 0.22,
        color: action.color,
        alpha: 0.85,
        lineWidth: action.ringWide ? 3 : 2
      });
      this.addScore(totalGainScore);
      this.callbacks.onCheckIn?.(node.ring, action.id);
      if (this.energy === 0) {
        this.triggerFreeze("burnout");
      }
      this.callbacks.onStateChange?.();
      return true;
    }
    tryPromoteNode(node) {
      const cfg = RINGS[node.ring];
      if (cfg.promoteAt === null || node.trust < cfg.promoteAt) return;
      const nextRing = node.ring - 1;
      const nextCfg = RINGS[nextRing];
      const inTarget = this.friends.filter((f) => f.ring === nextRing).length;
      if (inTarget >= nextCfg.maxActiveNodes) return;
      node.ring = nextRing;
      const pos = this.getNodeNormalizedPos(node);
      this.labels.push({
        x: pos.x,
        y: pos.y - 0.09,
        text: `\u2192 ${nextCfg.name}`,
        color: nextCfg.color,
        life: 1.6,
        maxLife: 1.6
      });
      this.addScore(45);
    }
    checkSocialBloom(node) {
      if (node.ring !== 0 || node.trust < 96 || node.bloomCooldown > 0) return;
      node.bloomCooldown = 2;
      this.blooms++;
      this.addScore(150);
      this.energy = Math.min(this.maxEnergy, this.energy + 2);
      const pos = this.getNodeNormalizedPos(node);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        radius: 0.03,
        maxRadius: 1.25,
        color: "#ffca80",
        alpha: 1,
        lineWidth: 4,
        isBloom: true
      });
      this.ripples.push({
        x: 0,
        y: 0,
        radius: 0.15,
        maxRadius: 1.15,
        color: "#ff8f8f",
        alpha: 0.85,
        lineWidth: 3,
        isBloom: true
      });
      this.spawnParticles(pos.x, pos.y, "#ffdf9e", 22);
      const spawned = this.spawnOuterConnections(2);
      const unlockMsg = spawned > 0 ? `${node.name}'s deep trust sparked ${spawned} new outer-edge connection${spawned > 1 ? "s" : ""} (+2 Energy)!` : `${node.name}'s deep trust radiates across your network (+2 Energy, +150 Score)!`;
      this.showBanner("Social Bloom!", unlockMsg, "bloom", 4);
      this.callbacks.onSocialBloom?.();
    }
    spawnOuterConnections(count) {
      let spawned = 0;
      for (let i = 0; i < count; i++) {
        const targetRing = this.friends.filter((f) => f.ring === 3).length < RINGS[3].maxActiveNodes ? 3 : this.friends.filter((f) => f.ring === 2).length < RINGS[2].maxActiveNodes ? 2 : 3;
        if (this.friends.filter((f) => f.ring === targetRing).length >= RINGS[targetRing].maxActiveNodes) {
          break;
        }
        const meta = this.takeNextFriendMeta();
        const angle = this.findOpenAngle(targetRing);
        const node = {
          id: this.nextNodeId++,
          name: meta.name,
          archetype: meta.archetype,
          ring: targetRing,
          visualRadiusRatio: 1.16,
          // glides smoothly in from outer edge
          angle,
          orbitDir: targetRing % 2 === 0 ? 1 : -1,
          trust: 40,
          displayTrust: 40,
          checkedInThisWeek: true,
          streak: 1,
          bloomCooldown: 0,
          urgentShock: false,
          pulse: 1,
          spawnScale: 0.1
        };
        this.friends.push(node);
        spawned++;
      }
      return spawned;
    }
    findOpenAngle(ring) {
      const peers = this.friends.filter((f) => f.ring === ring);
      if (peers.length === 0) return this.rand() * Math.PI * 2;
      let bestAngle = 0;
      let bestMinDist = -1;
      for (let i = 0; i < 16; i++) {
        const candidate = i / 16 * Math.PI * 2 + this.rand() * 0.15;
        let minDist = Math.PI;
        for (const p of peers) {
          const diff = Math.abs(Math.atan2(Math.sin(candidate - p.angle), Math.cos(candidate - p.angle)));
          if (diff < minDist) minDist = diff;
        }
        if (minDist > bestMinDist) {
          bestMinDist = minDist;
          bestAngle = candidate;
        }
      }
      return bestAngle;
    }
    triggerFreeze(reason) {
      this.frozenSeconds = FREEZE_DURATION;
      this.freezeReason = reason;
      this.scrollDrift = 0;
      this.idleTimer = 0;
      const chill = reason === "scroll" ? 6 : 4;
      for (const f of this.friends) {
        if (!f.checkedInThisWeek) {
          f.trust = Math.max(0, f.trust - chill);
        }
      }
      this.ripples.push({
        x: 0,
        y: 0,
        radius: 0.05,
        maxRadius: 1.2,
        color: "#84a9d8",
        alpha: 0.9,
        lineWidth: 4
      });
      if (reason === "burnout") {
        this.showBanner(
          "Energy Depleted \xB7 Rings Frozen",
          "Overextending to 0 Energy pauses all orbits for recovery, then starts next week.",
          "freeze",
          FREEZE_DURATION + 0.5
        );
      } else {
        this.energy = Math.max(1, this.energy - 2);
        this.showBanner(
          "Passive Scroll Loop \xB7 Rings Frozen",
          "Doomscrolling numbed your orbits (-2 Energy). Check in regularly to stay connected.",
          "freeze",
          FREEZE_DURATION + 0.5
        );
      }
      this.callbacks.onFreeze?.();
    }
    endWeek() {
      if (this.screen !== "playing") return;
      if (this.frozenSeconds > 0 && this.freezeReason === "scroll") return;
      const keptBoundary = this.energy >= 1;
      if (keptBoundary) {
        this.addScore(35);
        for (const f of this.friends) {
          if (f.ring === 0) {
            f.trust = Math.min(100, f.trust + 4);
          }
        }
      }
      let driftedAwayCount = 0;
      const survivors = [];
      for (const f of this.friends) {
        if (f.bloomCooldown > 0) f.bloomCooldown--;
        if (f.checkedInThisWeek) {
          f.streak++;
          if (f.streak >= 2) {
            f.trust = Math.min(100, f.trust + 4);
          }
        } else {
          f.streak = 0;
          const decay = RINGS[f.ring].weeklyDecay;
          f.trust = Math.max(0, f.trust - decay);
        }
        f.checkedInThisWeek = false;
        f.urgentShock = false;
        const cfg = RINGS[f.ring];
        if (f.trust <= 0 && f.ring === 3) {
          driftedAwayCount++;
          const pos = this.getNodeNormalizedPos(f);
          this.labels.push({
            x: pos.x,
            y: pos.y,
            text: `${f.name} drifted away`,
            color: "#a89ec0",
            life: 1.8,
            maxLife: 1.8
          });
          continue;
        } else if (f.ring < 3 && f.trust < cfg.demoteBelow) {
          f.ring = f.ring + 1;
        }
        survivors.push(f);
      }
      this.friends = survivors;
      const avgTrust = this.getAverageTrust();
      if (driftedAwayCount > 0) {
        this.lives = Math.max(0, this.lives - driftedAwayCount);
      } else if (avgTrust < 24 && this.week >= 2) {
        this.lives = Math.max(0, this.lives - 1);
        this.showBanner(
          "Loneliness Warning",
          "Overall warmth dropped below 24% (-1 Resilience). Check in across rings!",
          "freeze",
          3.6
        );
      }
      if (this.lives <= 0 || this.friends.length === 0) {
        this.screen = "gameover";
        this.gameOverReason = driftedAwayCount > 0 ? "Too many ties drifted past the outer edge. Small, steady check-ins keep every orbit alive." : "Chronic isolation dimmed your network. Balance energy across close and outer circles.";
        this.callbacks.onStateChange?.();
        return;
      }
      this.week++;
      this.energy = this.maxEnergy;
      this.scrollDrift = 0;
      this.idleTimer = 0;
      this.addScore(Math.round(avgTrust * 0.8));
      this.callbacks.onWeekAdvance?.(keptBoundary);
      if (this.week % 2 === 0) {
        this.triggerLifeEvent();
      } else if (keptBoundary) {
        this.showBanner(
          `Week ${this.week} \xB7 Balanced Rest`,
          "Keeping healthy energy boundaries warmed your inner circle (+4 Inner Trust).",
          "info",
          3
        );
      }
      this.callbacks.onStateChange?.();
    }
    triggerLifeEvent() {
      const roll = this.week % 8;
      if (roll === 2) {
        const candidate = this.friends.find((f) => f.ring === 1) ?? this.friends.find((f) => f.ring === 0);
        if (candidate && candidate.ring < 3) {
          candidate.ring = candidate.ring + 1;
          candidate.trust = Math.max(22, candidate.trust - 14);
          candidate.urgentShock = true;
          candidate.pulse = 1;
          this.showBanner(
            "Life Event \xB7 Moved Across Town",
            `${candidate.name} relocated and shifted outward. Check in for 1.5x Trust!`,
            "event",
            4.2
          );
          this.callbacks.onLifeEvent?.(false);
          return;
        }
      }
      if (roll === 4) {
        const outer = this.friends.filter((f) => f.ring >= 2).slice(0, 2);
        for (const f of outer) {
          f.trust = Math.min(100, f.trust + 18);
          f.pulse = 1;
          this.tryPromoteNode(f);
        }
        this.showBanner(
          "Life Event \xB7 Neighborhood Potluck",
          "Shared laughter warmed your outer community rings (+18 Trust)!",
          "bloom",
          3.8
        );
        this.callbacks.onLifeEvent?.(true);
        return;
      }
      if (roll === 6) {
        const confidant = this.friends.find((f) => f.ring === 0) ?? this.friends[0];
        if (confidant) {
          confidant.trust = Math.max(28, confidant.trust - 18);
          confidant.urgentShock = true;
          confidant.pulse = 1;
          this.showBanner(
            "Life Event \xB7 Rough Week",
            `${confidant.name} is going through a tough stretch. Reach out for 1.5x Trust!`,
            "event",
            4.2
          );
          this.callbacks.onLifeEvent?.(false);
          return;
        }
      }
      const affected = this.friends.filter((f) => f.ring <= 2).slice(0, 2);
      for (const f of affected) {
        f.trust = Math.max(20, f.trust - 12);
        f.urgentShock = true;
        f.pulse = 1;
      }
      this.spawnOuterConnections(1);
      this.showBanner(
        "Life Event \xB7 Career Transition",
        "Busy schedules strained 2 close ties, while a new colleague entered your outer ring.",
        "event",
        4.2
      );
      this.callbacks.onLifeEvent?.(false);
    }
    addScore(points) {
      if (points <= 0) return;
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.callbacks.onHighScore?.(this.highScore);
      }
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + this.rand() * 0.5;
        const spd = 0.08 + this.rand() * 0.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2 + this.rand() * 2.5,
          color,
          life: 0.7 + this.rand() * 0.45,
          maxLife: 1.15
        });
      }
    }
    getAverageTrust() {
      if (this.friends.length === 0) return 0;
      const sum = this.friends.reduce((acc, f) => acc + f.trust, 0);
      return Math.round(sum / this.friends.length);
    }
    getRingCounts() {
      const counts = [0, 0, 0, 0];
      for (const f of this.friends) {
        counts[f.ring]++;
      }
      return counts;
    }
    step(rawDt) {
      if (this.paused) return;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      this.elapsedTime += dt;
      const frozen = this.frozenSeconds > 0;
      if (!frozen) {
        this.radarAngle = (this.radarAngle + dt * 0.28) % (Math.PI * 2);
      }
      if (this.frozenSeconds > 0) {
        this.frozenSeconds = Math.max(0, this.frozenSeconds - dt);
        if (this.frozenSeconds === 0) {
          const reason = this.freezeReason;
          this.freezeReason = null;
          if (reason === "burnout" && this.screen === "playing") {
            this.endWeek();
          } else {
            this.callbacks.onStateChange?.();
          }
        }
      } else if (this.screen === "playing") {
        this.idleTimer += dt;
        if (this.idleTimer > SCROLL_DRIFT_IDLE_DELAY) {
          this.scrollDrift = Math.min(100, this.scrollDrift + SCROLL_DRIFT_RATE * dt);
          if (this.scrollDrift >= 100) {
            this.triggerFreeze("scroll");
          }
        }
      }
      if (this.banner) {
        this.banner.remaining -= dt;
        if (this.banner.remaining <= 0) {
          this.banner = null;
          this.callbacks.onStateChange?.();
        }
      }
      const orbitScale = frozen ? 0 : this.screen === "title" ? 0.65 : 1;
      for (const f of this.friends) {
        const cfg = RINGS[f.ring];
        f.angle += cfg.orbitSpeed * f.orbitDir * orbitScale * dt;
        f.visualRadiusRatio += (cfg.radiusRatio - f.visualRadiusRatio) * Math.min(1, dt * 4.2);
        f.displayTrust += (f.trust - f.displayTrust) * Math.min(1, dt * 6);
        f.pulse = Math.max(0, f.pulse - dt * 1.4);
        f.spawnScale = Math.min(1, f.spawnScale + dt * 2.5);
      }
      if (!frozen) {
        for (const dot of this.ambientDots) {
          dot.angle += RINGS[dot.ring].orbitSpeed * 0.45 * dt;
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        const speed = r.isBloom ? 0.65 : 0.42;
        r.radius += speed * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].life -= dt * 1.5;
        if (this.beams[i].life <= 0) this.beams.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.labels.length - 1; i >= 0; i--) {
        const l = this.labels[i];
        l.y -= 0.06 * dt;
        l.life -= dt;
        if (l.life <= 0) this.labels.splice(i, 1);
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        week: this.week,
        energy: this.energy,
        maxEnergy: this.maxEnergy,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        maxLives: this.maxLives,
        blooms: this.blooms,
        scrollDrift: Math.round(this.scrollDrift),
        frozenSeconds: Math.round(this.frozenSeconds * 100) / 100,
        selectedAction: this.selectedAction,
        hoveredNodeId: this.hoveredNodeId,
        focusedNodeId: this.focusedNodeId,
        activeFriends: this.friends.length,
        averageTrust: this.getAverageTrust(),
        ringCounts: this.getRingCounts(),
        gameOverReason: this.gameOverReason,
        player: {
          x: 0,
          y: 0,
          energy: this.energy,
          selectedAction: this.selectedAction
        }
      };
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "orbits_of_trust_high_score";
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const canvas = byId("game-canvas");
    const hud = byId("hud");
    const titleOverlay = byId("title-overlay");
    const gameoverOverlay = byId("gameover-overlay");
    const btnStart = byId("btn-start");
    const btnRestart = byId("btn-restart");
    const btnEndWeek = byId("btn-end-week");
    const btnMute = byId("btn-mute");
    const muteLabel = byId("mute-label");
    const hudWeek = byId("hud-week");
    const hudEnergy = byId("hud-energy");
    const hudEnergyPips = byId("hud-energy-pips");
    const hudScrollFill = byId("hud-scroll-fill");
    const hudScore = byId("hud-score");
    const hudHearts = byId("hud-hearts");
    const nodeInspector = byId("node-inspector");
    const inspectorDot = byId("inspector-dot");
    const inspectorText = byId("inspector-text");
    const eventBanner = byId("event-banner");
    const bannerCard = byId("banner-card");
    const bannerTitle = byId("banner-title");
    const bannerDesc = byId("banner-desc");
    const titleBestScore = byId("title-best-score");
    const goScore = byId("go-score");
    const goWeeks = byId("go-weeks");
    const goBlooms = byId("go-blooms");
    const goBestScore = byId("go-best-score");
    const gameoverReason = byId("gameover-reason");
    const controlVerb = byId("control-verb");
    const actionButtons = Array.from(document.querySelectorAll(".action-btn"));
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      controlVerb.textContent = "Tap";
    }
    const pipEls = [];
    for (let i = 0; i < MAX_ENERGY; i++) {
      const pip = document.createElement("span");
      pip.className = i === 0 ? "energy-pip active boundary" : "energy-pip active";
      hudEnergyPips.appendChild(pip);
      pipEls.push(pip);
    }
    const heartEls = Array.from(hudHearts.querySelectorAll(".heart-dot"));
    const audio = new OrbitAudio();
    const renderer = new OrbitRenderer(canvas);
    const sim = new OrbitSimulation({
      onCheckIn: (ring, action) => {
        audio.playCheckIn(ring, action);
        navigator.vibrate?.(12);
      },
      onSocialBloom: () => {
        audio.playSocialBloom();
        navigator.vibrate?.([15, 40, 20]);
      },
      onFreeze: () => {
        audio.playFreeze();
        navigator.vibrate?.(35);
      },
      onLifeEvent: (positive) => {
        audio.playLifeEvent(positive);
      },
      onWeekAdvance: (balanced) => {
        audio.playWeekAdvance(balanced);
      },
      onHighScore: (newBest) => {
        saveState(HIGH_SCORE_KEY, newBest).catch(() => {
        });
      },
      onStateChange: () => {
        syncDom();
      }
    });
    const savedBest = await loadState(HIGH_SCORE_KEY, 0);
    if (Number.isFinite(savedBest) && savedBest > 0) {
      sim.setHighScore(savedBest);
    }
    let lastScrollWidth = -1;
    function syncMuteLabel() {
      muteLabel.textContent = audio.isMuted() ? "Muted" : "Sound On";
    }
    function syncDom() {
      const snap = sim.getSnapshot();
      const isPlaying = snap.screen === "playing";
      hud.classList.toggle("hidden", !isPlaying);
      titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
      if (snap.highScore > 0) {
        titleBestScore.textContent = `Best Trust Score: ${snap.highScore}`;
        goBestScore.textContent = `Best Trust Score: ${snap.highScore}`;
      } else {
        titleBestScore.textContent = "";
        goBestScore.textContent = "";
      }
      if (snap.screen === "gameover") {
        goScore.textContent = String(snap.score);
        goWeeks.textContent = String(snap.week);
        goBlooms.textContent = String(snap.blooms);
        gameoverReason.textContent = snap.gameOverReason;
      }
      hudWeek.textContent = String(snap.week);
      hudEnergy.textContent = `${snap.energy}/${snap.maxEnergy}`;
      hudScore.textContent = String(snap.score);
      for (let i = 0; i < pipEls.length; i++) {
        pipEls[i].classList.toggle("active", i < snap.energy);
      }
      for (let i = 0; i < MAX_LIVES; i++) {
        if (heartEls[i]) {
          heartEls[i].classList.toggle("lost", i >= snap.lives);
        }
      }
      for (const btn of actionButtons) {
        const id = btn.dataset.action;
        const cfg = ACTIONS[id];
        btn.classList.toggle("selected", id === snap.selectedAction);
        btn.classList.toggle("disabled", snap.energy < cfg.cost || snap.frozenSeconds > 0);
      }
      if (sim.banner) {
        bannerTitle.textContent = sim.banner.title;
        bannerDesc.textContent = sim.banner.desc;
        bannerCard.className = `banner-card ${sim.banner.tone}`;
        eventBanner.classList.add("visible");
      } else {
        eventBanner.classList.remove("visible");
      }
      const inspectId = sim.hoveredNodeId ?? sim.focusedNodeId;
      const inspected = inspectId !== null ? sim.friends.find((f) => f.id === inspectId) : null;
      if (inspected && isPlaying) {
        const ringCfg = RINGS[inspected.ring];
        inspectorDot.style.background = ringCfg.color;
        const status = inspected.urgentShock ? "Needs support (1.5x)" : inspected.checkedInThisWeek ? "Nurtured this week" : `-${ringCfg.weeklyDecay} if neglected`;
        inspectorText.textContent = `${inspected.name} \xB7 ${inspected.archetype} \xB7 ${Math.round(inspected.trust)}% Trust \xB7 ${status}`;
        nodeInspector.classList.add("visible");
      } else {
        nodeInspector.classList.remove("visible");
      }
      syncMuteLabel();
    }
    function startRun() {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      sim.startNewRun();
      syncDom();
    }
    btnStart.addEventListener("click", () => startRun());
    btnRestart.addEventListener("click", () => startRun());
    btnEndWeek.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      sim.endWeek();
    });
    btnMute.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.toggleMute();
      syncMuteLabel();
    });
    for (const btn of actionButtons) {
      btn.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.playUiClick();
        const id = btn.dataset.action;
        sim.selectAction(id);
      });
    }
    canvas.addEventListener("pointermove", (e) => {
      if (sim.screen !== "playing") return;
      const hit = renderer.hitTestNode(sim, e.clientX, e.clientY);
      const nextHover = hit ? hit.id : null;
      if (nextHover !== sim.hoveredNodeId) {
        sim.hoveredNodeId = nextHover;
        canvas.style.cursor = nextHover !== null ? "pointer" : "default";
        syncDom();
      }
    });
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      if (sim.screen !== "playing") return;
      const hit = renderer.hitTestNode(sim, e.clientX, e.clientY);
      if (hit) {
        sim.performCheckIn(hit.id);
        return;
      }
      if (sim.selectedAction === "gather") {
        const ringId = renderer.hitTestRing(e.clientX, e.clientY);
        if (ringId !== null) {
          const ringFriend = sim.friends.find((f) => f.ring === ringId);
          if (ringFriend) {
            sim.performCheckIn(ringFriend.id, "gather");
          }
        }
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startRun();
        return;
      }
      if (sim.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startRun();
        return;
      }
      if (sim.screen !== "playing") return;
      if (e.key === "1") {
        audio.playUiClick();
        sim.selectAction("text");
      } else if (e.key === "2") {
        audio.playUiClick();
        sim.selectAction("coffee");
      } else if (e.key === "3") {
        audio.playUiClick();
        sim.selectAction("deep");
      } else if (e.key === "4") {
        audio.playUiClick();
        sim.selectAction("gather");
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        sim.endWeek();
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        syncMuteLabel();
      }
    });
    let prevButtons = [];
    function pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed) && !prevButtons[idx];
      if (sim.screen === "title" && (pressed(0) || pressed(9))) {
        startRun();
      } else if (sim.screen === "gameover" && (pressed(0) || pressed(9))) {
        startRun();
      } else if (sim.screen === "playing") {
        const order = ["text", "coffee", "deep", "gather"];
        const curIdx = order.indexOf(sim.selectedAction);
        if (pressed(14)) sim.selectAction(order[(curIdx + 3) % 4]);
        if (pressed(15)) sim.selectAction(order[(curIdx + 1) % 4]);
        if (pressed(0)) {
          const target = sim.friends.find((f) => f.urgentShock) ?? [...sim.friends].sort((a, b) => a.trust - b.trust)[0];
          if (target) sim.performCheckIn(target.id);
        }
        if (pressed(1) || pressed(9)) {
          sim.endWeek();
        }
      }
      prevButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    const onResize = () => {
      renderer.resize();
      renderer.render(sim);
    };
    window.addEventListener("resize", onResize);
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        syncDom();
        renderer.render(sim);
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        startRun();
      },
      restartGame() {
        startRun();
      },
      selectAction(action) {
        sim.selectAction(action);
      },
      performCheckIn(nodeId, action) {
        return sim.performCheckIn(nodeId, action);
      },
      endWeek() {
        sim.endWeek();
      }
    };
    syncDom();
    let lastTs = performance.now();
    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      pollGamepad();
      sim.step(dt);
      const scrollPct = Math.round(sim.scrollDrift);
      if (scrollPct !== lastScrollWidth) {
        lastScrollWidth = scrollPct;
        hudScrollFill.style.width = `${scrollPct}%`;
      }
      renderer.render(sim);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  boot().catch((err) => {
    console.error("Failed to boot Orbits of Trust:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgQ2hlY2tJbkFjdGlvbklkLCBSaW5nSWQgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gV2FybSBtYWpvciBwZW50YXRvbmljIGZyZXF1ZW5jaWVzIChDNCwgRDQsIEU0LCBHNCwgQTQsIEM1LCBENSwgRTUsIEc1KVxuY29uc3QgUEVOVEFUT05JQyA9IFsyNjEuNjMsIDI5My42NiwgMzI5LjYzLCAzOTIuMCwgNDQwLjAsIDUyMy4yNSwgNTg3LjMzLCA2NTkuMjUsIDc4My45OV07XG5cbmV4cG9ydCBjbGFzcyBPcmJpdEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnb3JiaXRzX29mX3RydXN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLm1nclxuICAgICAgICAubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X29yYml0cy5tcDMnIH0pXG4gICAgICAgIC50aGVuKChyZXMpID0+IHtcbiAgICAgICAgICBpZiAocmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJykpIHtcbiAgICAgICAgICAgIHRoaXMuYmdtTG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gQXVkaW8gbG9hZCBmYWlsdXJlIHNob3VsZCBuZXZlciBjcmFzaCBnYW1lcGxheVxuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjg1LCBmYWRlTXM6IDEyMDAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIGdhaW5QZWFrOiBudW1iZXIsXG4gICAgZGVsYXkgPSAwLFxuICAgIGZyZXFFbmQ/OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgaWYgKGZyZXFFbmQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBmcmVxRW5kKSwgbm93ICsgZHVyYXRpb24pO1xuICAgIH1cblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDaGVja0luKHJpbmc6IFJpbmdJZCwgYWN0aW9uOiBDaGVja0luQWN0aW9uSWQpOiB2b2lkIHtcbiAgICAvLyBJbm5lciByaW5ncyByZXNvbmF0ZSB3aXRoIGhpZ2hlciwgd2FybWVyIHBpdGNoZXNcbiAgICBjb25zdCBiYXNlSWR4ID0gTWF0aC5tYXgoMCwgNSAtIHJpbmcpO1xuICAgIGNvbnN0IHJvb3QgPSBQRU5UQVRPTklDW2Jhc2VJZHhdO1xuXG4gICAgaWYgKGFjdGlvbiA9PT0gJ3RleHQnKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKHJvb3QsIDAuMjgsICdzaW5lJywgMC4yMiwgMCk7XG4gICAgICB0aGlzLnBsYXlUb25lKHJvb3QgKiAxLjUsIDAuMjIsICd0cmlhbmdsZScsIDAuMDgsIDAuMDQpO1xuICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAnY29mZmVlJykge1xuICAgICAgdGhpcy5wbGF5VG9uZShyb290LCAwLjM2LCAnc2luZScsIDAuMjIsIDApO1xuICAgICAgdGhpcy5wbGF5VG9uZShQRU5UQVRPTklDW01hdGgubWluKFBFTlRBVE9OSUMubGVuZ3RoIC0gMSwgYmFzZUlkeCArIDIpXSwgMC4zOCwgJ3RyaWFuZ2xlJywgMC4xNCwgMC4wNik7XG4gICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICdkZWVwJykge1xuICAgICAgdGhpcy5wbGF5VG9uZShyb290ICogMC41LCAwLjY1LCAnc2luZScsIDAuMTgsIDApO1xuICAgICAgdGhpcy5wbGF5VG9uZShyb290LCAwLjU1LCAnc2luZScsIDAuMiwgMC4wNCk7XG4gICAgICB0aGlzLnBsYXlUb25lKFBFTlRBVE9OSUNbTWF0aC5taW4oUEVOVEFUT05JQy5sZW5ndGggLSAxLCBiYXNlSWR4ICsgMildLCAwLjU4LCAndHJpYW5nbGUnLCAwLjE0LCAwLjEpO1xuICAgICAgdGhpcy5wbGF5VG9uZShQRU5UQVRPTklDW01hdGgubWluKFBFTlRBVE9OSUMubGVuZ3RoIC0gMSwgYmFzZUlkeCArIDMpXSwgMC42MiwgJ3NpbmUnLCAwLjEsIDAuMTYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDb21tdW5pdHkgZ2F0aGVyaW5nIFx1MjAxNCB3YXJtIGdlbnRsZSBzdHJ1bVxuICAgICAgY29uc3Qgbm90ZXMgPSBbUEVOVEFUT05JQ1sxXSwgUEVOVEFUT05JQ1szXSwgUEVOVEFUT05JQ1s1XSwgUEVOVEFUT05JQ1s3XV07XG4gICAgICBub3Rlcy5mb3JFYWNoKChuLCBpKSA9PiB7XG4gICAgICAgIHRoaXMucGxheVRvbmUobiwgMC41MiwgJ3NpbmUnLCAwLjE2LCBpICogMC4wNTUpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTb2NpYWxCbG9vbSgpOiB2b2lkIHtcbiAgICAvLyBMdXNoIGFzY2VuZGluZyBDbWFqOSBibG9vbSBjaG9yZFxuICAgIGNvbnN0IGNob3JkID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNDkzLjg4LCA1ODcuMzMsIDc4My45OV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKGZyZXEsIDEuMTUsICdzaW5lJywgMC4xNiwgaWR4ICogMC4wNyk7XG4gICAgICB0aGlzLnBsYXlUb25lKGZyZXEgKiAyLCAwLjc1LCAndHJpYW5nbGUnLCAwLjA0NSwgaWR4ICogMC4wNyArIDAuMDMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGcmVlemUoKTogdm9pZCB7XG4gICAgLy8gRnJvc3RlZCBkZXNjZW5kaW5nIG11dGVkIHB1bHNlXG4gICAgdGhpcy5wbGF5VG9uZSgzMjAsIDAuNywgJ3NpbmUnLCAwLjIsIDAsIDE0NSk7XG4gICAgdGhpcy5wbGF5VG9uZSgyNDAsIDAuODUsICd0cmlhbmdsZScsIDAuMTIsIDAuMDYsIDExMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxpZmVFdmVudChwb3NpdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChwb3NpdGl2ZSkge1xuICAgICAgdGhpcy5wbGF5VG9uZSgzOTIuMCwgMC40LCAnc2luZScsIDAuMTYsIDApO1xuICAgICAgdGhpcy5wbGF5VG9uZSg1MjMuMjUsIDAuNTUsICdzaW5lJywgMC4xNiwgMC4wOSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVRvbmUoMzQ5LjIzLCAwLjQyLCAndHJpYW5nbGUnLCAwLjE2LCAwKTtcbiAgICAgIHRoaXMucGxheVRvbmUoMjkzLjY2LCAwLjUyLCAnc2luZScsIDAuMTUsIDAuMTEpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2Vla0FkdmFuY2UoYmFsYW5jZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDI5My42NiwgMC4zLCAnc2luZScsIDAuMTQsIDApO1xuICAgIHRoaXMucGxheVRvbmUoYmFsYW5jZWQgPyA0NDAuMCA6IDMyOS42MywgMC40MiwgJ3NpbmUnLCAwLjE2LCAwLjA3KTtcbiAgICBpZiAoYmFsYW5jZWQpIHtcbiAgICAgIHRoaXMucGxheVRvbmUoNTg3LjMzLCAwLjQ1LCAndHJpYW5nbGUnLCAwLjEsIDAuMTQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDUyMCwgMC4wOCwgJ3NpbmUnLCAwLjA5LCAwLCA2MjApO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2hlY2tJbkFjdGlvbiwgQ2hlY2tJbkFjdGlvbklkLCBSaW5nQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfRU5FUkdZID0gMTI7XG5leHBvcnQgY29uc3QgTUFYX0xJVkVTID0gMztcbmV4cG9ydCBjb25zdCBGUkVFWkVfRFVSQVRJT04gPSAyLjg7IC8vIHNlY29uZHMgb2YgbmVnbGVjdC9idXJub3V0IGZyZWV6ZVxuZXhwb3J0IGNvbnN0IFNDUk9MTF9EUklGVF9JRExFX0RFTEFZID0gMy4yOyAvLyBzZWNvbmRzIGJlZm9yZSBwYXNzaXZlIHNjcm9sbCBjcmVlcHNcbmV4cG9ydCBjb25zdCBTQ1JPTExfRFJJRlRfUkFURSA9IDcuMjsgLy8gJSBwZXIgc2Vjb25kIHdoZW4gaWRsaW5nXG5cbmV4cG9ydCBjb25zdCBSSU5HUzogcmVhZG9ubHkgUmluZ0NvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDAsXG4gICAgbmFtZTogJ0NvbmZpZGFudHMnLFxuICAgIHNob3J0TmFtZTogJzUgXHUwMEI3IENPTkZJREFOVFMnLFxuICAgIGR1bmJhckNhcGFjaXR5OiA1LFxuICAgIG1heEFjdGl2ZU5vZGVzOiA1LFxuICAgIHJhZGl1c1JhdGlvOiAwLjI1LFxuICAgIGNvbG9yOiAnI2ZmOGY4ZicsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSgyNTUsIDE0MywgMTQzLCAwLjQ4KScsXG4gICAgb3JiaXRTcGVlZDogMC4xNixcbiAgICB3ZWVrbHlEZWNheTogMTAsXG4gICAgcHJvbW90ZUF0OiBudWxsLFxuICAgIGRlbW90ZUJlbG93OiA1NixcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdHb29kIEZyaWVuZHMnLFxuICAgIHNob3J0TmFtZTogJzE1IFx1MDBCNyBGUklFTkRTJyxcbiAgICBkdW5iYXJDYXBhY2l0eTogMTUsXG4gICAgbWF4QWN0aXZlTm9kZXM6IDgsXG4gICAgcmFkaXVzUmF0aW86IDAuNDgsXG4gICAgY29sb3I6ICcjZmZjYTgwJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI1NSwgMjAyLCAxMjgsIDAuNDIpJyxcbiAgICBvcmJpdFNwZWVkOiAwLjEwNSxcbiAgICB3ZWVrbHlEZWNheTogOCxcbiAgICBwcm9tb3RlQXQ6IDg1LFxuICAgIGRlbW90ZUJlbG93OiA0MCxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdDb21tdW5pdHkgVGllcycsXG4gICAgc2hvcnROYW1lOiAnNTAgXHUwMEI3IENPTU1VTklUWScsXG4gICAgZHVuYmFyQ2FwYWNpdHk6IDUwLFxuICAgIG1heEFjdGl2ZU5vZGVzOiAxMCxcbiAgICByYWRpdXNSYXRpbzogMC43MixcbiAgICBjb2xvcjogJyM4ZmQ5YTgnLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoMTQzLCAyMTcsIDE2OCwgMC4zNiknLFxuICAgIG9yYml0U3BlZWQ6IDAuMDY4LFxuICAgIHdlZWtseURlY2F5OiA2LFxuICAgIHByb21vdGVBdDogNzIsXG4gICAgZGVtb3RlQmVsb3c6IDI0LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0FjcXVhaW50YW5jZXMnLFxuICAgIHNob3J0TmFtZTogJzE1MCBcdTAwQjcgT1VURVIgRURHRScsXG4gICAgZHVuYmFyQ2FwYWNpdHk6IDE1MCxcbiAgICBtYXhBY3RpdmVOb2RlczogMTIsXG4gICAgcmFkaXVzUmF0aW86IDAuOTQsXG4gICAgY29sb3I6ICcjYjhhNGZmJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDE4NCwgMTY0LCAyNTUsIDAuMzIpJyxcbiAgICBvcmJpdFNwZWVkOiAwLjA0MixcbiAgICB3ZWVrbHlEZWNheTogNSxcbiAgICBwcm9tb3RlQXQ6IDU2LFxuICAgIGRlbW90ZUJlbG93OiAwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFDVElPTlM6IFJlY29yZDxDaGVja0luQWN0aW9uSWQsIENoZWNrSW5BY3Rpb24+ID0ge1xuICB0ZXh0OiB7XG4gICAgaWQ6ICd0ZXh0JyxcbiAgICBsYWJlbDogJ1F1aWNrIFRleHQnLFxuICAgIGNvc3Q6IDEsXG4gICAgdHJ1c3RHYWluOiAxNSxcbiAgICByaW5nV2lkZTogZmFsc2UsXG4gICAgY29sb3I6ICcjYjhhNGZmJyxcbiAgICBzaG9ydGN1dDogJzEnLFxuICB9LFxuICBjb2ZmZWU6IHtcbiAgICBpZDogJ2NvZmZlZScsXG4gICAgbGFiZWw6ICdDb2ZmZWUnLFxuICAgIGNvc3Q6IDIsXG4gICAgdHJ1c3RHYWluOiAyOCxcbiAgICByaW5nV2lkZTogZmFsc2UsXG4gICAgY29sb3I6ICcjZmZjYTgwJyxcbiAgICBzaG9ydGN1dDogJzInLFxuICB9LFxuICBkZWVwOiB7XG4gICAgaWQ6ICdkZWVwJyxcbiAgICBsYWJlbDogJ0RlZXAgVGFsaycsXG4gICAgY29zdDogMyxcbiAgICB0cnVzdEdhaW46IDQyLFxuICAgIHJpbmdXaWRlOiBmYWxzZSxcbiAgICBjb2xvcjogJyNmZjhmOGYnLFxuICAgIHNob3J0Y3V0OiAnMycsXG4gIH0sXG4gIGdhdGhlcjoge1xuICAgIGlkOiAnZ2F0aGVyJyxcbiAgICBsYWJlbDogJ0dhdGhlcmluZycsXG4gICAgY29zdDogNCxcbiAgICB0cnVzdEdhaW46IDE4LFxuICAgIHJpbmdXaWRlOiB0cnVlLFxuICAgIGNvbG9yOiAnIzhmZDlhOCcsXG4gICAgc2hvcnRjdXQ6ICc0JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBGUklFTkRfUE9PTDogcmVhZG9ubHkgeyBuYW1lOiBzdHJpbmc7IGFyY2hldHlwZTogc3RyaW5nIH1bXSA9IFtcbiAgeyBuYW1lOiAnTWF5YScsIGFyY2hldHlwZTogJ0xhdGUtbmlnaHQgbGlzdGVuZXInIH0sXG4gIHsgbmFtZTogJ0xlbycsIGFyY2hldHlwZTogJ0NoaWxkaG9vZCBhbmNob3InIH0sXG4gIHsgbmFtZTogJ1NvcmEnLCBhcmNoZXR5cGU6ICdDcmVhdGl2ZSBzcGFyaycgfSxcbiAgeyBuYW1lOiAnTmFkaWEnLCBhcmNoZXR5cGU6ICdUZWEgJiB3YWxrcycgfSxcbiAgeyBuYW1lOiAnVG9ieScsIGFyY2hldHlwZTogJ0JvYXJkLWdhbWUgaG9zdCcgfSxcbiAgeyBuYW1lOiAnUHJpeWEnLCBhcmNoZXR5cGU6ICdCb29rIGNsdWIgYWxseScgfSxcbiAgeyBuYW1lOiAnTWF0ZW8nLCBhcmNoZXR5cGU6ICdTdW5kYXkgcnVubmVyJyB9LFxuICB7IG5hbWU6ICdIYW5hJywgYXJjaGV0eXBlOiAnR2FyZGVuIG5laWdoYm9yJyB9LFxuICB7IG5hbWU6ICdEZXZvbicsIGFyY2hldHlwZTogJ1N0dWRpbyB0ZWFtbWF0ZScgfSxcbiAgeyBuYW1lOiAnQ2xhcmEnLCBhcmNoZXR5cGU6ICdDb2ZmZWUgcmVndWxhcicgfSxcbiAgeyBuYW1lOiAnS29maScsIGFyY2hldHlwZTogJ011c2ljIHNoYXJlcicgfSxcbiAgeyBuYW1lOiAnUmluYScsIGFyY2hldHlwZTogJ1BvdHRlcnkgY2xhc3NtYXRlJyB9LFxuICB7IG5hbWU6ICdPd2VuJywgYXJjaGV0eXBlOiAnRG9nLXBhcmsgZnJpZW5kJyB9LFxuICB7IG5hbWU6ICdaYXJhJywgYXJjaGV0eXBlOiAnTGlicmFyeSB2b2x1bnRlZXInIH0sXG4gIHsgbmFtZTogJ0p1bGVzJywgYXJjaGV0eXBlOiAnVHJhaWwgaGlrZXInIH0sXG4gIHsgbmFtZTogJ0FtaW5hJywgYXJjaGV0eXBlOiAnQ2hvaXIgYWx0bycgfSxcbiAgeyBuYW1lOiAnU2FtaXInLCBhcmNoZXR5cGU6ICdDeWNsaW5nIGJ1ZGR5JyB9LFxuICB7IG5hbWU6ICdGcmV5YScsIGFyY2hldHlwZTogJ0Jha2VyeSByZWd1bGFyJyB9LFxuICB7IG5hbWU6ICdOb2VsJywgYXJjaGV0eXBlOiAnVmlueWwgY29sbGVjdG9yJyB9LFxuICB7IG5hbWU6ICdUZXNzYScsIGFyY2hldHlwZTogJ0NvbW11bml0eSBjb29rJyB9LFxuICB7IG5hbWU6ICdFbGlhcycsIGFyY2hldHlwZTogJ1N0YXJnYXppbmcgcGVlcicgfSxcbiAgeyBuYW1lOiAnTWluYScsIGFyY2hldHlwZTogJ1NrZXRjaGJvb2sgcGFsJyB9LFxuICB7IG5hbWU6ICdBcmp1bicsIGFyY2hldHlwZTogJ0NoZXNzIHBhcnRuZXInIH0sXG4gIHsgbmFtZTogJ0JyeW4nLCBhcmNoZXR5cGU6ICdDby1vcCBvcmdhbml6ZXInIH0sXG4gIHsgbmFtZTogJ0NhbWlsbGUnLCBhcmNoZXR5cGU6ICdGaWxtIGNsdWIgdm9pY2UnIH0sXG4gIHsgbmFtZTogJ0RhbnRlJywgYXJjaGV0eXBlOiAnQWNvdXN0aWMgZ3VpdGFyaXN0JyB9LFxuICB7IG5hbWU6ICdJcmlzJywgYXJjaGV0eXBlOiAnUGxhbnQgc3dhcHBlcicgfSxcbiAgeyBuYW1lOiAnUm93YW4nLCBhcmNoZXR5cGU6ICdRdWlldCBtZW50b3InIH0sXG5dO1xuIiwgImltcG9ydCB7IEFDVElPTlMsIFJJTkdTIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHsgT3JiaXRTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEZyaWVuZE5vZGUsIFJpbmdJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3Rhck1vdGUge1xuICB4OiBudW1iZXI7IC8vIDAuLjFcbiAgeTogbnVtYmVyOyAvLyAwLi4xXG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGN4ID0gNjQwO1xuICBwcml2YXRlIGN5ID0gMzYwO1xuICBwcml2YXRlIHJhZGFyUmFkaXVzID0gMjYwO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyTW90ZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICAvLyBTZWVkIHdhcm0gdHdpbGlnaHQgc3RhcmR1c3RcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY0OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IChNYXRoLnNpbihpICogMTIuOTg5OCkgKiA0Mzc1OC41NDUzKSAlIDEsXG4gICAgICAgIHk6IChNYXRoLnNpbihpICogNzguMjMzICsgMS43KSAqIDI0NjM0LjYzNDUpICUgMSxcbiAgICAgICAgcjogMC44ICsgKGkgJSAzKSAqIDAuNTUsXG4gICAgICAgIGFscGhhOiAwLjEgKyAoaSAlIDUpICogMC4wNSxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zdGFycy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBzLnggPSBNYXRoLmFicyhzLngpO1xuICAgICAgcy55ID0gTWF0aC5hYnMocy55KTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDMwMCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcblxuICAgIC8vIFJlc2VydmUgY2xlYW4gc2FmZSBtYXJnaW5zIGZvciB0b3AgSFVELCBpbnNwZWN0b3IgcGlsbCwgYW5kIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgdG9wU2FmZSA9IHRoaXMuaGVpZ2h0IDwgNDYwID8gNTQgOiA3ODtcbiAgICBjb25zdCBib3R0b21TYWZlID0gdGhpcy5oZWlnaHQgPCA0NjAgPyA3NCA6IDExODtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNzAsIHRoaXMuaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIyMCwgdGhpcy53aWR0aCAtIDQ0KTtcblxuICAgIHRoaXMuY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIHRoaXMuY3kgPSB0b3BTYWZlICsgYXZhaWxIICogMC41O1xuICAgIHRoaXMucmFkYXJSYWRpdXMgPSBNYXRoLm1heCg5MiwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NTUpO1xuICB9XG5cbiAgcHVibGljIHNjcmVlblRvTm9ybWFsaXplZChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6ICh4IC0gdGhpcy5jeCkgLyB0aGlzLnJhZGFyUmFkaXVzLFxuICAgICAgeTogKHkgLSB0aGlzLmN5KSAvIHRoaXMucmFkYXJSYWRpdXMsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0Tm9kZShzaW06IE9yYml0U2ltdWxhdGlvbiwgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiBGcmllbmROb2RlIHwgbnVsbCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBweSA9IGNsaWVudFkgLSByZWN0LnRvcDtcblxuICAgIGxldCBjbG9zZXN0OiBGcmllbmROb2RlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgY29uc3QgdGFwUmFkaXVzID0gTWF0aC5tYXgoMjQsIHRoaXMucmFkYXJSYWRpdXMgKiAwLjA5NSk7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2Ygc2ltLmZyaWVuZHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHNpbS5nZXROb2RlTm9ybWFsaXplZFBvcyhub2RlKTtcbiAgICAgIGNvbnN0IG54ID0gdGhpcy5jeCArIHBvcy54ICogdGhpcy5yYWRhclJhZGl1cztcbiAgICAgIGNvbnN0IG55ID0gdGhpcy5jeSArIHBvcy55ICogdGhpcy5yYWRhclJhZGl1cztcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHB4IC0gbngsIHB5IC0gbnkpO1xuICAgICAgaWYgKGRpc3QgPD0gdGFwUmFkaXVzICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIGNsb3Nlc3QgPSBub2RlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY2xvc2VzdDtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0UmluZyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IFJpbmdJZCB8IG51bGwge1xuICAgIGNvbnN0IG5vcm0gPSB0aGlzLnNjcmVlblRvTm9ybWFsaXplZChjbGllbnRYLCBjbGllbnRZKTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChub3JtLngsIG5vcm0ueSk7XG4gICAgaWYgKGRpc3QgPCAwLjEgfHwgZGlzdCA+IDEuMDgpIHJldHVybiBudWxsO1xuICAgIGxldCBiZXN0OiBSaW5nSWQgPSAwO1xuICAgIGxldCBiZXN0RGlmZiA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgciBvZiBSSU5HUykge1xuICAgICAgY29uc3QgZCA9IE1hdGguYWJzKGRpc3QgLSByLnJhZGl1c1JhdGlvKTtcbiAgICAgIGlmIChkIDwgYmVzdERpZmYpIHtcbiAgICAgICAgYmVzdERpZmYgPSBkO1xuICAgICAgICBiZXN0ID0gci5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogT3JiaXRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIGNvbnN0IGZyb3plbiA9IHNpbS5mcm96ZW5TZWNvbmRzID4gMDtcbiAgICBjb25zdCB0ID0gc2ltLmVsYXBzZWRUaW1lO1xuXG4gICAgdGhpcy5kcmF3QmFja2dyb3VuZChjdHgsIHQsIGZyb3plbiwgc2ltLnNjcm9sbERyaWZ0KTtcbiAgICB0aGlzLmRyYXdSYWRhckdyaWQoY3R4LCBzaW0sIGZyb3plbik7XG4gICAgdGhpcy5kcmF3UmluZ3MoY3R4LCBzaW0sIGZyb3plbik7XG4gICAgdGhpcy5kcmF3QW1iaWVudERvdHMoY3R4LCBzaW0sIGZyb3plbik7XG4gICAgdGhpcy5kcmF3UmlwcGxlcyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3TGlua0JlYW1zKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdDZW50ZXJDb3JlKGN0eCwgc2ltLCB0LCBmcm96ZW4pO1xuICAgIHRoaXMuZHJhd0ZyaWVuZHMoY3R4LCBzaW0sIHQsIGZyb3plbik7XG4gICAgdGhpcy5kcmF3UGFydGljbGVzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdGbG9hdGluZ0xhYmVscyhjdHgsIHNpbSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0OiBudW1iZXIsXG4gICAgZnJvemVuOiBib29sZWFuLFxuICAgIHNjcm9sbERyaWZ0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMuY3gsXG4gICAgICB0aGlzLmN5LFxuICAgICAgdGhpcy5yYWRhclJhZGl1cyAqIDAuMDUsXG4gICAgICB0aGlzLmN4LFxuICAgICAgdGhpcy5jeSxcbiAgICAgIE1hdGgubWF4KHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuNzhcbiAgICApO1xuXG4gICAgaWYgKGZyb3plbikge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxYjI0MzgnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMTIxNzI4Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzBhMGQxOCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzJhMWIzZCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAnIzE4MTAyNicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwZDA5MTUnKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHN0YXJkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHQgKiAxLjEgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmcm96ZW5cbiAgICAgICAgPyBgcmdiYSgxNjQsIDE5OCwgMjQwLCAke3MuYWxwaGEgKiB0d2lua2xlfSlgXG4gICAgICAgIDogYHJnYmEoMjU1LCAyMjYsIDIxMCwgJHtzLmFscGhhICogdHdpbmtsZX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdGhpcy53aWR0aCwgcy55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY29vbCB2aWduZXR0ZSBjcmVlcCB3aGVuIHBhc3NpdmUgc2Nyb2xsIGRyaWZ0IHJpc2VzXG4gICAgaWYgKHNjcm9sbERyaWZ0ID4gMTUgJiYgIWZyb3plbikge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gKChzY3JvbGxEcmlmdCAtIDE1KSAvIDg1KSAqIDAuMzU7XG4gICAgICBjb25zdCB2aWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHRoaXMuY3gsXG4gICAgICAgIHRoaXMuY3ksXG4gICAgICAgIHRoaXMucmFkYXJSYWRpdXMgKiAwLjU1LFxuICAgICAgICB0aGlzLmN4LFxuICAgICAgICB0aGlzLmN5LFxuICAgICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjdcbiAgICAgICk7XG4gICAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDExMCwgMTMwLCAxODAsIDApJyk7XG4gICAgICB2aWcuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDk4LCAxMjIsIDE3OCwgJHtpbnRlbnNpdHl9KWApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmFkYXJHcmlkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0U2ltdWxhdGlvbiwgZnJvemVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgUiA9IHRoaXMucmFkYXJSYWRpdXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuY3gsIHRoaXMuY3kpO1xuXG4gICAgLy8gUmFkaWFsIGNvb3JkaW5hdGUgc3Bva2VzIGV2ZXJ5IDMwIGRlZ3JlZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBmcm96ZW4gPyAncmdiYSgxMzIsIDE2OSwgMjE2LCAwLjA4KScgOiAncmdiYSgyNTUsIDIyNCwgMjE0LCAwLjA2NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMTIpICogTWF0aC5QSSAqIDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKE1hdGguY29zKGEpICogUiAqIDAuMTIsIE1hdGguc2luKGEpICogUiAqIDAuMTIpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIFIgKiAxLjAxLCBNYXRoLnNpbihhKSAqIFIgKiAxLjAxKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcm90YXRpbmcgcmFkYXIgc3dlZXAgY29uZVxuICAgIGlmICghZnJvemVuKSB7XG4gICAgICBjb25zdCBzd2VlcFNwYW4gPSAwLjUyO1xuICAgICAgY29uc3Qgc3RhcnRBID0gc2ltLnJhZGFyQW5nbGUgLSBzd2VlcFNwYW47XG4gICAgICBjb25zdCBlbmRBID0gc2ltLnJhZGFyQW5nbGU7XG4gICAgICBjb25zdCBzd2VlcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgUiAqIDAuMDYsIDAsIDAsIFIpO1xuICAgICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIwMiwgMTI4LCAwLjA5KScpO1xuICAgICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDE4NCwgMTY0LCAyNTUsIDAuMDQpJyk7XG4gICAgICBzd2VlcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE4NCwgMTY0LCAyNTUsIDAuMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzd2VlcEdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmFyYygwLCAwLCBSLCBzdGFydEEsIGVuZEEpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gTGVhZGluZyBzd2VlcCBoYWlybGluZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMTgsIDE3NiwgMC4xOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhlbmRBKSAqIFIsIE1hdGguc2luKGVuZEEpICogUik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgY29tcGFzcyBkZWdyZWUgdGlja3MgJiBjYXJkaW5hbCBtYXJrZXJzXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZyb3plbiA/ICdyZ2JhKDEzMiwgMTY5LCAyMTYsIDAuMzUpJyA6ICdyZ2JhKDIyMCwgMjAwLCAyMzIsIDAuMzYpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IGNhcmRpbmFscyA9IFtcbiAgICAgIHsgYTogLU1hdGguUEkgLyAyLCBsYWJlbDogJzAwMFx1MDBCMCcgfSxcbiAgICAgIHsgYTogMCwgbGFiZWw6ICcwOTBcdTAwQjAnIH0sXG4gICAgICB7IGE6IE1hdGguUEkgLyAyLCBsYWJlbDogJzE4MFx1MDBCMCcgfSxcbiAgICAgIHsgYTogTWF0aC5QSSwgbGFiZWw6ICcyNzBcdTAwQjAnIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FyZGluYWxzKSB7XG4gICAgICBjb25zdCB0eCA9IE1hdGguY29zKGMuYSkgKiAoUiAqIDEuMDYpO1xuICAgICAgY29uc3QgdHkgPSBNYXRoLnNpbihjLmEpICogKFIgKiAxLjA2KTtcbiAgICAgIGN0eC5maWxsVGV4dChjLmxhYmVsLCB0eCwgdHkpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaW5ncyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdFNpbXVsYXRpb24sIGZyb3plbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IFIgPSB0aGlzLnJhZGFyUmFkaXVzO1xuICAgIGNvbnN0IGlzR2F0aGVyU2VsZWN0ZWQgPSBzaW0uc2VsZWN0ZWRBY3Rpb24gPT09ICdnYXRoZXInICYmIHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhZnJvemVuO1xuICAgIGNvbnN0IGhvdmVyZWROb2RlID0gc2ltLmZyaWVuZHMuZmluZCgoZikgPT4gZi5pZCA9PT0gc2ltLmhvdmVyZWROb2RlSWQpO1xuICAgIGNvbnN0IGhpZ2hsaWdodFJpbmcgPSBpc0dhdGhlclNlbGVjdGVkICYmIGhvdmVyZWROb2RlID8gaG92ZXJlZE5vZGUucmluZyA6IG51bGw7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG5cbiAgICBmb3IgKGNvbnN0IHJpbmcgb2YgUklOR1MpIHtcbiAgICAgIGNvbnN0IHJyID0gcmluZy5yYWRpdXNSYXRpbyAqIFI7XG4gICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID0gaGlnaGxpZ2h0UmluZyA9PT0gcmluZy5pZDtcblxuICAgICAgLy8gU29mdCBvdXRlciBnbG93IHN0cm9rZVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgcnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGZyb3plbiA/ICdyZ2JhKDEzMiwgMTY5LCAyMTYsIDAuMjUpJyA6IHJpbmcuZ2xvd0NvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSGlnaGxpZ2h0ZWQgPyA4IDogNC41O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gZnJvemVuID8gJyM2NDhiYjgnIDogcmluZy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gaXNIaWdobGlnaHRlZCA/IDE4IDogMTA7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciB2ZWN0b3Igb3JiaXQgbGluZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZnJvemVuXG4gICAgICAgID8gJ3JnYmEoMTU1LCAxOTAsIDIzMCwgMC4zNSknXG4gICAgICAgIDogaXNIaWdobGlnaHRlZFxuICAgICAgICAgID8gJyNmZmYyZTgnXG4gICAgICAgICAgOiByaW5nLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gaXNIaWdobGlnaHRlZCA/IDAuOTUgOiAwLjYyO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSGlnaGxpZ2h0ZWQgPyAyLjIgOiAxLjM1O1xuICAgICAgaWYgKHJpbmcuaWQgPT09IDMpIHtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA2XSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAgIC8vIFJpbmcgRHVuYmFyIGNhcGFjaXR5IGJhZGdlIGFsb25nIHVwcGVyLWxlZnQgZGlhZ29uYWwgKC0xMjUgZGVnKVxuICAgICAgaWYgKFIgPj0gMTQwKSB7XG4gICAgICAgIGNvbnN0IGxhYmVsQW5nbGUgPSAtTWF0aC5QSSAqIDAuNzI7XG4gICAgICAgIGNvbnN0IGx4ID0gTWF0aC5jb3MobGFiZWxBbmdsZSkgKiBycjtcbiAgICAgICAgY29uc3QgbHkgPSBNYXRoLnNpbihsYWJlbEFuZ2xlKSAqIHJyO1xuXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCA5LjVweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY29uc3QgdGV4dCA9IHJpbmcuc2hvcnROYW1lO1xuICAgICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aDtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gZnJvemVuID8gJ3JnYmEoMTgsIDI1LCA0MiwgMC44NSknIDogJ3JnYmEoMjAsIDE0LCAzMiwgMC44MiknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QobHggLSB0dyAqIDAuNSAtIDYsIGx5IC0gOCwgdHcgKyAxMiwgMTYsIDgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBmcm96ZW4gPyAnIzkyYjRkZScgOiByaW5nLmNvbG9yO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHRleHQsIGx4LCBseSArIDAuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FtYmllbnREb3RzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0U2ltdWxhdGlvbiwgZnJvemVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgUiA9IHRoaXMucmFkYXJSYWRpdXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuY3gsIHRoaXMuY3kpO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIHNpbS5hbWJpZW50RG90cykge1xuICAgICAgY29uc3QgcnIgPSAoUklOR1NbZC5yaW5nXS5yYWRpdXNSYXRpbyArIGQucmFkaXVzSml0dGVyKSAqIFI7XG4gICAgICBjb25zdCB4ID0gTWF0aC5jb3MoZC5hbmdsZSkgKiBycjtcbiAgICAgIGNvbnN0IHkgPSBNYXRoLnNpbihkLmFuZ2xlKSAqIHJyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZyb3plbiA/ICcjODRhOWQ4JyA6IFJJTkdTW2QucmluZ10uY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBkLmFscGhhICogKGZyb3plbiA/IDAuNDUgOiAwLjgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCBkLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmlwcGxlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBSID0gdGhpcy5yYWRhclJhZGl1cztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG5cbiAgICBmb3IgKGNvbnN0IHJpcCBvZiBzaW0ucmlwcGxlcykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyaXAueCAqIFIsIHJpcC55ICogUiwgcmlwLnJhZGl1cyAqIFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpcC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHJpcC5hbHBoYSAqIDAuNzU7XG4gICAgICBjdHgubGluZVdpZHRoID0gcmlwLmxpbmVXaWR0aDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaW5rQmVhbXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgUiA9IHRoaXMucmFkYXJSYWRpdXM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuY3gsIHRoaXMuY3kpO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHNpbS5iZWFtcykge1xuICAgICAgY29uc3Qgbm9kZSA9IHNpbS5mcmllbmRzLmZpbmQoKGYpID0+IGYuaWQgPT09IGIudGFyZ2V0Tm9kZUlkKTtcbiAgICAgIGlmICghbm9kZSkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSBzaW0uZ2V0Tm9kZU5vcm1hbGl6ZWRQb3Mobm9kZSk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHBvcy54ICogUiwgcG9zLnkgKiBSKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjQwLCAyMjQsIDAuODUpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBiLmNvbG9yKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIGIubGlmZSAqIDAuODUpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSAqIGIubGlmZSArIDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmxpbmVUbyhwb3MueCAqIFIsIHBvcy55ICogUik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2VudGVyQ29yZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IE9yYml0U2ltdWxhdGlvbixcbiAgICB0OiBudW1iZXIsXG4gICAgZnJvemVuOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IFIgPSB0aGlzLnJhZGFyUmFkaXVzO1xuICAgIGNvbnN0IGNvcmVSID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDIzLCBSICogMC4wODUpKTtcbiAgICBjb25zdCBicmVhdGhlID0gMSArIE1hdGguc2luKHQgKiAyLjQpICogKGZyb3plbiA/IDAuMDEgOiAwLjA2KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh0aGlzLmN4LCB0aGlzLmN5KTtcblxuICAgIC8vIE91dGVyIHdhcm0gYXVyYVxuICAgIGNvbnN0IGF1cmEgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgY29yZVIgKiAwLjQsIDAsIDAsIGNvcmVSICogMi41ICogYnJlYXRoZSk7XG4gICAgaWYgKGZyb3plbikge1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTMyLCAxNjksIDIxNiwgMC40NSknKTtcbiAgICAgIGF1cmEuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEzMiwgMTY5LCAyMTYsIDApJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF1cmEuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTkyLCAxNTIsIDAuNTUpJyk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgwLjU1LCAncmdiYSgyNTUsIDE0MywgMTQzLCAwLjIpJyk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE0MywgMTQzLCAwKScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBjb3JlUiAqIDIuNSAqIGJyZWF0aGUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU2Nyb2xsIGRyaWZ0IHdhcm5pbmcgcmluZyBhcm91bmQgWU9VXG4gICAgaWYgKHNpbS5zY3JvbGxEcmlmdCA+IDQgJiYgIWZyb3plbikge1xuICAgICAgY29uc3QgZnJhYyA9IHNpbS5zY3JvbGxEcmlmdCAvIDEwMDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgY29yZVIgKyA2LCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIGZyYWMgKiBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBmcmFjID4gMC43ID8gJyNmZjhmOGYnIDogJyNiOGE0ZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDb3JlIGRpc2NcbiAgICBjb25zdCBjb3JlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtY29yZVIgKiAwLjI1LCAtY29yZVIgKiAwLjI1LCAyLCAwLCAwLCBjb3JlUik7XG4gICAgaWYgKGZyb3plbikge1xuICAgICAgY29yZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZDhlYmZmJyk7XG4gICAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyM1ODc4YTQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29yZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmN2VmJyk7XG4gICAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyNmZmM0OWInKTtcbiAgICAgIGNvcmVHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2ZmODU4NScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gY29yZUdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgY29yZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gZnJvemVuID8gJyMwZjE3MjYnIDogJyMyYTEyMjgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdZT1UnLCAwLCAwLjUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZyaWVuZHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBPcmJpdFNpbXVsYXRpb24sXG4gICAgdDogbnVtYmVyLFxuICAgIGZyb3plbjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBSID0gdGhpcy5yYWRhclJhZGl1cztcbiAgICBjb25zdCBiYXNlTm9kZVIgPSBNYXRoLm1heCg5LjUsIE1hdGgubWluKDE0LjUsIFIgKiAwLjA1KSk7XG4gICAgY29uc3QgYWN0aW9uQ29sb3IgPSBBQ1RJT05TW3NpbS5zZWxlY3RlZEFjdGlvbl0uY29sb3I7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2Ygc2ltLmZyaWVuZHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHNpbS5nZXROb2RlTm9ybWFsaXplZFBvcyhub2RlKTtcbiAgICAgIGNvbnN0IHggPSBwb3MueCAqIFI7XG4gICAgICBjb25zdCB5ID0gcG9zLnkgKiBSO1xuICAgICAgY29uc3QgcmluZ0NmZyA9IFJJTkdTW25vZGUucmluZ107XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBzaW0uaG92ZXJlZE5vZGVJZCA9PT0gbm9kZS5pZDtcbiAgICAgIGNvbnN0IGlzRm9jdXNlZCA9IHNpbS5mb2N1c2VkTm9kZUlkID09PSBub2RlLmlkO1xuICAgICAgY29uc3Qgbm9kZVIgPSBiYXNlTm9kZVIgKiAoMS4xMiAtIG5vZGUucmluZyAqIDAuMDcpICogbm9kZS5zcGF3blNjYWxlO1xuXG4gICAgICAvLyBVcmdlbnQgbGlmZS1ldmVudCBTT1MgcHVsc2VcbiAgICAgIGlmIChub2RlLnVyZ2VudFNob2NrICYmICFmcm96ZW4pIHtcbiAgICAgICAgY29uc3QgcHVsc2VQaGFzZSA9ICh0ICogMS40ICsgbm9kZS5pZCkgJSAxO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgbm9kZVIgKyA0ICsgcHVsc2VQaGFzZSAqIDE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmY5ODhhJztcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gKDEgLSBwdWxzZVBoYXNlKSAqIDAuODU7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgICB9XG5cbiAgICAgIC8vIEJsb29tLXJlYWR5IGdvbGRlbiBzaGltbWVyIGZvciBpbm5lciBjb25maWRhbnRzXG4gICAgICBpZiAobm9kZS5yaW5nID09PSAwICYmIG5vZGUudHJ1c3QgPj0gODQgJiYgbm9kZS5ibG9vbUNvb2xkb3duID09PSAwICYmICFmcm96ZW4pIHtcbiAgICAgICAgY29uc3QgZ2xvdyA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odCAqIDQgKyBub2RlLmlkKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIG5vZGVSICsgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZTI5ZSc7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGdsb3c7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgICB9XG5cbiAgICAgIC8vIEhvdmVyIHRhcmdldCByaW5nXG4gICAgICBpZiAoaXNIb3ZlcmVkICYmIHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhZnJvemVuKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCB5LCBub2RlUiArIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYWN0aW9uQ29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNvZnQgYW1iaWVudCBoYWxvXG4gICAgICBjb25zdCBoYWxvUiA9IG5vZGVSICogKDEuOSArIG5vZGUucHVsc2UgKiAwLjY1KTtcbiAgICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCwgeSwgbm9kZVIgKiAwLjQsIHgsIHksIGhhbG9SKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAsIGZyb3plbiA/ICdyZ2JhKDEzMiwgMTY5LCAyMTYsIDAuMzUpJyA6IHJpbmdDZmcuZ2xvd0NvbG9yKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGFsbztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgaGFsb1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIE5vZGUgYmFja2Ryb3AgcGxhdGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmcm96ZW4gPyAnIzFjMjk0MCcgOiAnIzI0MTgzNic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIG5vZGVSICsgMi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSYWRpYWwgdHJ1c3QgcHJvZ3Jlc3MgYXJjICgwLi4xMDAlKVxuICAgICAgY29uc3QgdHJ1c3RGcmFjID0gTWF0aC5tYXgoMC4wNCwgTWF0aC5taW4oMSwgbm9kZS5kaXNwbGF5VHJ1c3QgLyAxMDApKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgbm9kZVIgKyAyLjUsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgdHJ1c3RGcmFjICogTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZnJvemVuID8gJyM4NGE5ZDgnIDogcmluZ0NmZy5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIHBhc3RlbCBvcmIgZmlsbFxuICAgICAgY29uc3QgZmlsbEFscGhhID0gMC40NSArIDAuNTUgKiB0cnVzdEZyYWM7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZnJvemVuID8gJyM3OTk5YzQnIDogcmluZ0NmZy5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGZpbGxBbHBoYTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgbm9kZVIgLSAxLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgICAvLyBTcGVjdWxhciBoaWdobGlnaHQgZG90XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTAsIDI0NSwgMC42MiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4IC0gbm9kZVIgKiAwLjI4LCB5IC0gbm9kZVIgKiAwLjI4LCBNYXRoLm1heCgxLjgsIG5vZGVSICogMC4yNCksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIE51cnR1cmVkIGluZGljYXRvciBkb3QgKGNoZWNrZWQgaW4gdGhpcyB3ZWVrKVxuICAgICAgaWYgKG5vZGUuY2hlY2tlZEluVGhpc1dlZWspIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNWU2JztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHggKyBub2RlUiAqIDAuNzIsIHkgLSBub2RlUiAqIDAuNzIsIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmlzcCBuYW1lIHRhZyBiZW5lYXRoIG5vZGVcbiAgICAgIGNvbnN0IHNob3dMYWJlbCA9IFIgPj0gMTQ1IHx8IG5vZGUucmluZyA8PSAxIHx8IGlzSG92ZXJlZCB8fCBpc0ZvY3VzZWQgfHwgbm9kZS51cmdlbnRTaG9jaztcbiAgICAgIGlmIChzaG93TGFiZWwpIHtcbiAgICAgICAgY3R4LmZvbnQgPSBpc0hvdmVyZWQgfHwgaXNGb2N1c2VkXG4gICAgICAgICAgPyAnNDAwIDEycHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZidcbiAgICAgICAgICA6ICc0MDAgMTFweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY29uc3QgbGFiZWwgPSBpc0hvdmVyZWQgPyBgJHtub2RlLm5hbWV9ICR7TWF0aC5yb3VuZChub2RlLnRydXN0KX0lYCA6IG5vZGUubmFtZTtcbiAgICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgICAgICBjb25zdCBseSA9IHkgKyBub2RlUiArIDEyO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMTAsIDI0LCAwLjc2KSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LnJvdW5kUmVjdCh4IC0gdHcgKiAwLjUgLSA1LCBseSAtIDcuNSwgdHcgKyAxMCwgMTUsIDcpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBub2RlLnVyZ2VudFNob2NrID8gJyNmZmIzYTcnIDogJyNmZGY0ZWUnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB4LCBseSArIDAuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBSID0gdGhpcy5yYWRhclJhZGl1cztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54ICogUiwgcC55ICogUiwgcC5zaXplICogKDAuNCArIDAuNiAqIGFscGhhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbG9hdGluZ0xhYmVscyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBSID0gdGhpcy5yYWRhclJhZGl1cztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUodGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcblxuICAgIGZvciAoY29uc3QgbCBvZiBzaW0ubGFiZWxzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGwubGlmZSAvIE1hdGgubWluKDAuNDUsIGwubWF4TGlmZSkpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyLCA4LCAyMCwgMC44KSc7XG4gICAgICBjdHguZmlsbFRleHQobC50ZXh0LCBsLnggKiBSICsgMSwgbC55ICogUiArIDEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGwuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQobC50ZXh0LCBsLnggKiBSLCBsLnkgKiBSKTtcbiAgICB9XG5cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBQ1RJT05TLFxuICBGUkVFWkVfRFVSQVRJT04sXG4gIEZSSUVORF9QT09MLFxuICBNQVhfRU5FUkdZLFxuICBNQVhfTElWRVMsXG4gIFJJTkdTLFxuICBTQ1JPTExfRFJJRlRfSURMRV9ERUxBWSxcbiAgU0NST0xMX0RSSUZUX1JBVEUsXG59IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7XG4gIEFtYmllbnREb3QsXG4gIEJhbm5lck1lc3NhZ2UsXG4gIENoZWNrSW5BY3Rpb25JZCxcbiAgRmxvYXRpbmdMYWJlbCxcbiAgRnJpZW5kTm9kZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExpbmtCZWFtLFxuICBQYXJ0aWNsZSxcbiAgUmluZ0lkLFxuICBSaXBwbGVFZmZlY3QsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uQ2hlY2tJbj86IChyaW5nOiBSaW5nSWQsIGFjdGlvbjogQ2hlY2tJbkFjdGlvbklkKSA9PiB2b2lkO1xuICBvblNvY2lhbEJsb29tPzogKCkgPT4gdm9pZDtcbiAgb25GcmVlemU/OiAoKSA9PiB2b2lkO1xuICBvbkxpZmVFdmVudD86IChwb3NpdGl2ZTogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25XZWVrQWR2YW5jZT86IChiYWxhbmNlZDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZT86ICgpID0+IHZvaWQ7XG4gIG9uSGlnaFNjb3JlPzogKHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdFNpbXVsYXRpb24ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHVibGljIHdlZWsgPSAxO1xuICBwdWJsaWMgZW5lcmd5ID0gTUFYX0VORVJHWTtcbiAgcHVibGljIG1heEVuZXJneSA9IE1BWF9FTkVSR1k7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBoaWdoU2NvcmUgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSBNQVhfTElWRVM7XG4gIHB1YmxpYyBtYXhMaXZlcyA9IE1BWF9MSVZFUztcbiAgcHVibGljIGJsb29tcyA9IDA7XG4gIHB1YmxpYyBzY3JvbGxEcmlmdCA9IDA7XG4gIHB1YmxpYyBmcm96ZW5TZWNvbmRzID0gMDtcbiAgcHVibGljIGZyZWV6ZVJlYXNvbjogJ2J1cm5vdXQnIHwgJ3Njcm9sbCcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHNlbGVjdGVkQWN0aW9uOiBDaGVja0luQWN0aW9uSWQgPSAndGV4dCc7XG4gIHB1YmxpYyBob3ZlcmVkTm9kZUlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGZvY3VzZWROb2RlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZ2FtZU92ZXJSZWFzb24gPSAnJztcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBmcmllbmRzOiBGcmllbmROb2RlW10gPSBbXTtcbiAgcHVibGljIGFtYmllbnREb3RzOiBBbWJpZW50RG90W10gPSBbXTtcbiAgcHVibGljIHJpcHBsZXM6IFJpcHBsZUVmZmVjdFtdID0gW107XG4gIHB1YmxpYyBiZWFtczogTGlua0JlYW1bXSA9IFtdO1xuICBwdWJsaWMgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHB1YmxpYyBsYWJlbHM6IEZsb2F0aW5nTGFiZWxbXSA9IFtdO1xuICBwdWJsaWMgYmFubmVyOiBCYW5uZXJNZXNzYWdlIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBlbGFwc2VkVGltZSA9IDA7XG4gIHB1YmxpYyByYWRhckFuZ2xlID0gLU1hdGguUEkgKiAwLjU7XG5cbiAgcHJpdmF0ZSBuZXh0Tm9kZUlkID0gMTtcbiAgcHJpdmF0ZSB1c2VkTmFtZUlkeCA9IDA7XG4gIHByaXZhdGUgaWRsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDQ4MjcxO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ1aWxkQW1iaWVudERvdHMoKTtcbiAgICB0aGlzLnNldHVwSW5pdGlhbE5ldHdvcmsoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIaWdoU2NvcmUodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHZhbCkgJiYgdmFsID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5mbG9vcih2YWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgcmV0dXJuICh0aGlzLnJuZ1N0YXRlIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEFtYmllbnREb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudERvdHMgPSBbXTtcbiAgICBjb25zdCBjb3VudHM6IFJlY29yZDxSaW5nSWQsIG51bWJlcj4gPSB7IDA6IDAsIDE6IDEwLCAyOiAyOCwgMzogNTYgfTtcbiAgICAoWzEsIDIsIDNdIGFzIFJpbmdJZFtdKS5mb3JFYWNoKChyaW5nSWQpID0+IHtcbiAgICAgIGNvbnN0IGNvdW50ID0gY291bnRzW3JpbmdJZF07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgdGhpcy5hbWJpZW50RG90cy5wdXNoKHtcbiAgICAgICAgICByaW5nOiByaW5nSWQsXG4gICAgICAgICAgYW5nbGU6IChpIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC4xNCxcbiAgICAgICAgICByYWRpdXNKaXR0ZXI6ICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAwLjA0NSxcbiAgICAgICAgICBzaXplOiAxLjIgKyB0aGlzLnJhbmQoKSAqIDEuMyxcbiAgICAgICAgICBhbHBoYTogMC4xNCArIHRoaXMucmFuZCgpICogMC4yMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRha2VOZXh0RnJpZW5kTWV0YSgpOiB7IG5hbWU6IHN0cmluZzsgYXJjaGV0eXBlOiBzdHJpbmcgfSB7XG4gICAgY29uc3QgZW50cnkgPSBGUklFTkRfUE9PTFt0aGlzLnVzZWROYW1lSWR4ICUgRlJJRU5EX1BPT0wubGVuZ3RoXTtcbiAgICB0aGlzLnVzZWROYW1lSWR4Kys7XG4gICAgcmV0dXJuIGVudHJ5O1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEluaXRpYWxOZXR3b3JrKCk6IHZvaWQge1xuICAgIHRoaXMuZnJpZW5kcyA9IFtdO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuYmVhbXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMubGFiZWxzID0gW107XG4gICAgdGhpcy5iYW5uZXIgPSBudWxsO1xuICAgIHRoaXMubmV4dE5vZGVJZCA9IDE7XG4gICAgdGhpcy51c2VkTmFtZUlkeCA9IDA7XG5cbiAgICAvLyAxNCBjbGVhbiwgcmVhZGFibGUgc3RhcnRpbmcgY29ubmVjdGlvbnMgYWNyb3NzIER1bmJhciByaW5nc1xuICAgIGNvbnN0IGxheW91dDogQXJyYXk8eyByaW5nOiBSaW5nSWQ7IGNvdW50OiBudW1iZXI7IGJhc2VUcnVzdDogbnVtYmVyOyBvZmZzZXQ6IG51bWJlciB9PiA9IFtcbiAgICAgIHsgcmluZzogMCwgY291bnQ6IDMsIGJhc2VUcnVzdDogNzgsIG9mZnNldDogMC4zIH0sXG4gICAgICB7IHJpbmc6IDEsIGNvdW50OiA0LCBiYXNlVHJ1c3Q6IDY0LCBvZmZzZXQ6IDAuNyB9LFxuICAgICAgeyByaW5nOiAyLCBjb3VudDogNCwgYmFzZVRydXN0OiA0OCwgb2Zmc2V0OiAwLjIgfSxcbiAgICAgIHsgcmluZzogMywgY291bnQ6IDMsIGJhc2VUcnVzdDogMzQsIG9mZnNldDogMS4wNSB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IGdyb3VwIG9mIGxheW91dCkge1xuICAgICAgY29uc3QgcmluZ0NmZyA9IFJJTkdTW2dyb3VwLnJpbmddO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBncm91cC5jb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG1ldGEgPSB0aGlzLnRha2VOZXh0RnJpZW5kTWV0YSgpO1xuICAgICAgICBjb25zdCBhbmdsZSA9IGdyb3VwLm9mZnNldCArIChpIC8gZ3JvdXAuY291bnQpICogTWF0aC5QSSAqIDIgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC4xODtcbiAgICAgICAgdGhpcy5mcmllbmRzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHROb2RlSWQrKyxcbiAgICAgICAgICBuYW1lOiBtZXRhLm5hbWUsXG4gICAgICAgICAgYXJjaGV0eXBlOiBtZXRhLmFyY2hldHlwZSxcbiAgICAgICAgICByaW5nOiBncm91cC5yaW5nLFxuICAgICAgICAgIHZpc3VhbFJhZGl1c1JhdGlvOiByaW5nQ2ZnLnJhZGl1c1JhdGlvLFxuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIG9yYml0RGlyOiBncm91cC5yaW5nICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgICB0cnVzdDogTWF0aC5yb3VuZChncm91cC5iYXNlVHJ1c3QgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMTApLFxuICAgICAgICAgIGRpc3BsYXlUcnVzdDogTWF0aC5yb3VuZChncm91cC5iYXNlVHJ1c3QpLFxuICAgICAgICAgIGNoZWNrZWRJblRoaXNXZWVrOiBmYWxzZSxcbiAgICAgICAgICBzdHJlYWs6IDAsXG4gICAgICAgICAgYmxvb21Db29sZG93bjogMCxcbiAgICAgICAgICB1cmdlbnRTaG9jazogZmFsc2UsXG4gICAgICAgICAgcHVsc2U6IDAsXG4gICAgICAgICAgc3Bhd25TY2FsZTogMSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMud2VlayA9IDE7XG4gICAgdGhpcy5lbmVyZ3kgPSBNQVhfRU5FUkdZO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5ibG9vbXMgPSAwO1xuICAgIHRoaXMuc2Nyb2xsRHJpZnQgPSAwO1xuICAgIHRoaXMuZnJvemVuU2Vjb25kcyA9IDA7XG4gICAgdGhpcy5mcmVlemVSZWFzb24gPSBudWxsO1xuICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkQWN0aW9uID0gJ3RleHQnO1xuICAgIHRoaXMuaG92ZXJlZE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5mb2N1c2VkTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJuZ1N0YXRlID0gNDgyNzEgKyBNYXRoLmZsb29yKERhdGUubm93KCkgJSAxMDAwMCk7XG4gICAgdGhpcy5zZXR1cEluaXRpYWxOZXR3b3JrKCk7XG4gICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgJ1dlZWsgMSBcdTAwQjcgTmV3IFJoeXRobScsXG4gICAgICAnVGFwIGZyaWVuZHMgdG8gY2hlY2sgaW4uIEtlZXAgMSsgRW5lcmd5IHRvIGF2b2lkIGJ1cm5vdXQgZnJlZXplLicsXG4gICAgICAnaW5mbycsXG4gICAgICAzLjhcbiAgICApO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEFjdGlvbihhY3Rpb246IENoZWNrSW5BY3Rpb25JZCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRBY3Rpb24gPSBhY3Rpb247XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZT8uKCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0Jhbm5lcih0aXRsZTogc3RyaW5nLCBkZXNjOiBzdHJpbmcsIHRvbmU6IEJhbm5lck1lc3NhZ2VbJ3RvbmUnXSwgZHVyYXRpb24gPSAzLjYpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lciA9IHsgdGl0bGUsIGRlc2MsIHRvbmUsIHJlbWFpbmluZzogZHVyYXRpb24gfTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROb2RlTm9ybWFsaXplZFBvcyhub2RlOiBGcmllbmROb2RlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5jb3Mobm9kZS5hbmdsZSkgKiBub2RlLnZpc3VhbFJhZGl1c1JhdGlvLFxuICAgICAgeTogTWF0aC5zaW4obm9kZS5hbmdsZSkgKiBub2RlLnZpc3VhbFJhZGl1c1JhdGlvLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcGVyZm9ybUNoZWNrSW4obm9kZUlkOiBudW1iZXIsIGFjdGlvbk92ZXJyaWRlPzogQ2hlY2tJbkFjdGlvbklkKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5mcm96ZW5TZWNvbmRzID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLmZyaWVuZHMuZmluZCgoZikgPT4gZi5pZCA9PT0gbm9kZUlkKTtcbiAgICBpZiAoIW5vZGUpIHJldHVybiBmYWxzZTtcblxuICAgIGxldCBhY3Rpb24gPSBBQ1RJT05TW2FjdGlvbk92ZXJyaWRlID8/IHRoaXMuc2VsZWN0ZWRBY3Rpb25dO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IGFjdGlvbi5jb3N0KSB7XG4gICAgICAvLyBGcmllbmRseSBmYWxsYmFjayB0byBRdWljayBUZXh0IGlmIHBsYXllciBzdGlsbCBoYXMgMSBlbmVyZ3lcbiAgICAgIGlmICh0aGlzLmVuZXJneSA+PSBBQ1RJT05TLnRleHQuY29zdCAmJiBhY3Rpb24uaWQgIT09ICd0ZXh0Jykge1xuICAgICAgICBhY3Rpb24gPSBBQ1RJT05TLnRleHQ7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRBY3Rpb24gPSAndGV4dCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ091dCBvZiBFbmVyZ3knLCAnRW5kIHRoZSB3ZWVrIHRvIHJlc3QgYW5kIHJlcGxlbmlzaCB5b3VyIGVuZXJneS4nLCAnaW5mbycsIDIuMik7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gYWN0aW9uLmNvc3QpO1xuICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgICB0aGlzLnNjcm9sbERyaWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5zY3JvbGxEcmlmdCAtIChhY3Rpb24uY29zdCAqIDE0ICsgMTIpKTtcbiAgICB0aGlzLmZvY3VzZWROb2RlSWQgPSBub2RlLmlkO1xuXG4gICAgY29uc3QgYWZmZWN0ZWQ6IEZyaWVuZE5vZGVbXSA9IGFjdGlvbi5yaW5nV2lkZVxuICAgICAgPyB0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPT09IG5vZGUucmluZylcbiAgICAgIDogW25vZGVdO1xuXG4gICAgbGV0IHRvdGFsR2FpblNjb3JlID0gMDtcbiAgICBmb3IgKGNvbnN0IHRhcmdldCBvZiBhZmZlY3RlZCkge1xuICAgICAgY29uc3QgbXVsdCA9IHRhcmdldC51cmdlbnRTaG9jayA/IDEuNSA6IDE7XG4gICAgICBjb25zdCBnYWluID0gTWF0aC5yb3VuZChhY3Rpb24udHJ1c3RHYWluICogbXVsdCk7XG4gICAgICB0YXJnZXQudHJ1c3QgPSBNYXRoLm1pbigxMDAsIHRhcmdldC50cnVzdCArIGdhaW4pO1xuICAgICAgdGFyZ2V0LmNoZWNrZWRJblRoaXNXZWVrID0gdHJ1ZTtcbiAgICAgIHRhcmdldC51cmdlbnRTaG9jayA9IGZhbHNlO1xuICAgICAgdGFyZ2V0LnB1bHNlID0gMTtcbiAgICAgIHRvdGFsR2FpblNjb3JlICs9IE1hdGgucm91bmQoZ2FpbiAqICgxLjIgLSB0YXJnZXQucmluZyAqIDAuMTUpKTtcblxuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXROb2RlTm9ybWFsaXplZFBvcyh0YXJnZXQpO1xuICAgICAgdGhpcy5iZWFtcy5wdXNoKHsgdGFyZ2V0Tm9kZUlkOiB0YXJnZXQuaWQsIGNvbG9yOiBhY3Rpb24uY29sb3IsIGxpZmU6IDEgfSk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGVzKHBvcy54LCBwb3MueSwgUklOR1NbdGFyZ2V0LnJpbmddLmNvbG9yLCBhY3Rpb24ucmluZ1dpZGUgPyA2IDogMTApO1xuICAgICAgdGhpcy5sYWJlbHMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54LFxuICAgICAgICB5OiBwb3MueSAtIDAuMDQsXG4gICAgICAgIHRleHQ6IGArJHtnYWlufWAsXG4gICAgICAgIGNvbG9yOiBhY3Rpb24uY29sb3IsXG4gICAgICAgIGxpZmU6IDEuMTUsXG4gICAgICAgIG1heExpZmU6IDEuMTUsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy50cnlQcm9tb3RlTm9kZSh0YXJnZXQpO1xuICAgICAgdGhpcy5jaGVja1NvY2lhbEJsb29tKHRhcmdldCk7XG4gICAgfVxuXG4gICAgY29uc3QgcHJpbWFyeVBvcyA9IHRoaXMuZ2V0Tm9kZU5vcm1hbGl6ZWRQb3Mobm9kZSk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogYWN0aW9uLnJpbmdXaWRlID8gMCA6IHByaW1hcnlQb3MueCxcbiAgICAgIHk6IGFjdGlvbi5yaW5nV2lkZSA/IDAgOiBwcmltYXJ5UG9zLnksXG4gICAgICByYWRpdXM6IGFjdGlvbi5yaW5nV2lkZSA/IFJJTkdTW25vZGUucmluZ10ucmFkaXVzUmF0aW8gKiAwLjg4IDogMC4wMixcbiAgICAgIG1heFJhZGl1czogYWN0aW9uLnJpbmdXaWRlID8gUklOR1Nbbm9kZS5yaW5nXS5yYWRpdXNSYXRpbyAqIDEuMTIgOiAwLjIyLFxuICAgICAgY29sb3I6IGFjdGlvbi5jb2xvcixcbiAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgbGluZVdpZHRoOiBhY3Rpb24ucmluZ1dpZGUgPyAzIDogMixcbiAgICB9KTtcblxuICAgIHRoaXMuYWRkU2NvcmUodG90YWxHYWluU2NvcmUpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hlY2tJbj8uKG5vZGUucmluZywgYWN0aW9uLmlkKTtcblxuICAgIC8vIFB1c2hpbmcgZW1vdGlvbmFsIGVuZXJneSBhbGwgdGhlIHdheSB0byAwIHRyaWdnZXJzIGEgdGVtcG9yYXJ5IGJ1cm5vdXQgZnJlZXplXG4gICAgaWYgKHRoaXMuZW5lcmd5ID09PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJGcmVlemUoJ2J1cm5vdXQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5UHJvbW90ZU5vZGUobm9kZTogRnJpZW5kTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IFJJTkdTW25vZGUucmluZ107XG4gICAgaWYgKGNmZy5wcm9tb3RlQXQgPT09IG51bGwgfHwgbm9kZS50cnVzdCA8IGNmZy5wcm9tb3RlQXQpIHJldHVybjtcbiAgICBjb25zdCBuZXh0UmluZyA9IChub2RlLnJpbmcgLSAxKSBhcyBSaW5nSWQ7XG4gICAgY29uc3QgbmV4dENmZyA9IFJJTkdTW25leHRSaW5nXTtcbiAgICBjb25zdCBpblRhcmdldCA9IHRoaXMuZnJpZW5kcy5maWx0ZXIoKGYpID0+IGYucmluZyA9PT0gbmV4dFJpbmcpLmxlbmd0aDtcbiAgICBpZiAoaW5UYXJnZXQgPj0gbmV4dENmZy5tYXhBY3RpdmVOb2RlcykgcmV0dXJuO1xuXG4gICAgbm9kZS5yaW5nID0gbmV4dFJpbmc7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXROb2RlTm9ybWFsaXplZFBvcyhub2RlKTtcbiAgICB0aGlzLmxhYmVscy5wdXNoKHtcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnkgLSAwLjA5LFxuICAgICAgdGV4dDogYFx1MjE5MiAke25leHRDZmcubmFtZX1gLFxuICAgICAgY29sb3I6IG5leHRDZmcuY29sb3IsXG4gICAgICBsaWZlOiAxLjYsXG4gICAgICBtYXhMaWZlOiAxLjYsXG4gICAgfSk7XG4gICAgdGhpcy5hZGRTY29yZSg0NSk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU29jaWFsQmxvb20obm9kZTogRnJpZW5kTm9kZSk6IHZvaWQge1xuICAgIGlmIChub2RlLnJpbmcgIT09IDAgfHwgbm9kZS50cnVzdCA8IDk2IHx8IG5vZGUuYmxvb21Db29sZG93biA+IDApIHJldHVybjtcblxuICAgIG5vZGUuYmxvb21Db29sZG93biA9IDI7XG4gICAgdGhpcy5ibG9vbXMrKztcbiAgICB0aGlzLmFkZFNjb3JlKDE1MCk7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLm1heEVuZXJneSwgdGhpcy5lbmVyZ3kgKyAyKTtcblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Tm9kZU5vcm1hbGl6ZWRQb3Mobm9kZSk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHJhZGl1czogMC4wMyxcbiAgICAgIG1heFJhZGl1czogMS4yNSxcbiAgICAgIGNvbG9yOiAnI2ZmY2E4MCcsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGxpbmVXaWR0aDogNCxcbiAgICAgIGlzQmxvb206IHRydWUsXG4gICAgfSk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogMCxcbiAgICAgIHk6IDAsXG4gICAgICByYWRpdXM6IDAuMTUsXG4gICAgICBtYXhSYWRpdXM6IDEuMTUsXG4gICAgICBjb2xvcjogJyNmZjhmOGYnLFxuICAgICAgYWxwaGE6IDAuODUsXG4gICAgICBsaW5lV2lkdGg6IDMsXG4gICAgICBpc0Jsb29tOiB0cnVlLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMocG9zLngsIHBvcy55LCAnI2ZmZGY5ZScsIDIyKTtcblxuICAgIC8vIFVubG9jayB1cCB0byAyIGZyZXNoIGNvbW11bml0eSBjb25uZWN0aW9ucyBvbiB0aGUgb3V0ZXIgZWRnZVxuICAgIGNvbnN0IHNwYXduZWQgPSB0aGlzLnNwYXduT3V0ZXJDb25uZWN0aW9ucygyKTtcbiAgICBjb25zdCB1bmxvY2tNc2cgPVxuICAgICAgc3Bhd25lZCA+IDBcbiAgICAgICAgPyBgJHtub2RlLm5hbWV9J3MgZGVlcCB0cnVzdCBzcGFya2VkICR7c3Bhd25lZH0gbmV3IG91dGVyLWVkZ2UgY29ubmVjdGlvbiR7c3Bhd25lZCA+IDEgPyAncycgOiAnJ30gKCsyIEVuZXJneSkhYFxuICAgICAgICA6IGAke25vZGUubmFtZX0ncyBkZWVwIHRydXN0IHJhZGlhdGVzIGFjcm9zcyB5b3VyIG5ldHdvcmsgKCsyIEVuZXJneSwgKzE1MCBTY29yZSkhYDtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ1NvY2lhbCBCbG9vbSEnLCB1bmxvY2tNc2csICdibG9vbScsIDQuMCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Tb2NpYWxCbG9vbT8uKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduT3V0ZXJDb25uZWN0aW9ucyhjb3VudDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBsZXQgc3Bhd25lZCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0YXJnZXRSaW5nOiBSaW5nSWQgPVxuICAgICAgICB0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPT09IDMpLmxlbmd0aCA8IFJJTkdTWzNdLm1heEFjdGl2ZU5vZGVzXG4gICAgICAgICAgPyAzXG4gICAgICAgICAgOiB0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPT09IDIpLmxlbmd0aCA8IFJJTkdTWzJdLm1heEFjdGl2ZU5vZGVzXG4gICAgICAgICAgICA/IDJcbiAgICAgICAgICAgIDogMztcbiAgICAgIGlmICh0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPT09IHRhcmdldFJpbmcpLmxlbmd0aCA+PSBSSU5HU1t0YXJnZXRSaW5nXS5tYXhBY3RpdmVOb2Rlcykge1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNvbnN0IG1ldGEgPSB0aGlzLnRha2VOZXh0RnJpZW5kTWV0YSgpO1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLmZpbmRPcGVuQW5nbGUodGFyZ2V0UmluZyk7XG4gICAgICBjb25zdCBub2RlOiBGcmllbmROb2RlID0ge1xuICAgICAgICBpZDogdGhpcy5uZXh0Tm9kZUlkKyssXG4gICAgICAgIG5hbWU6IG1ldGEubmFtZSxcbiAgICAgICAgYXJjaGV0eXBlOiBtZXRhLmFyY2hldHlwZSxcbiAgICAgICAgcmluZzogdGFyZ2V0UmluZyxcbiAgICAgICAgdmlzdWFsUmFkaXVzUmF0aW86IDEuMTYsIC8vIGdsaWRlcyBzbW9vdGhseSBpbiBmcm9tIG91dGVyIGVkZ2VcbiAgICAgICAgYW5nbGUsXG4gICAgICAgIG9yYml0RGlyOiB0YXJnZXRSaW5nICUgMiA9PT0gMCA/IDEgOiAtMSxcbiAgICAgICAgdHJ1c3Q6IDQwLFxuICAgICAgICBkaXNwbGF5VHJ1c3Q6IDQwLFxuICAgICAgICBjaGVja2VkSW5UaGlzV2VlazogdHJ1ZSxcbiAgICAgICAgc3RyZWFrOiAxLFxuICAgICAgICBibG9vbUNvb2xkb3duOiAwLFxuICAgICAgICB1cmdlbnRTaG9jazogZmFsc2UsXG4gICAgICAgIHB1bHNlOiAxLFxuICAgICAgICBzcGF3blNjYWxlOiAwLjEsXG4gICAgICB9O1xuICAgICAgdGhpcy5mcmllbmRzLnB1c2gobm9kZSk7XG4gICAgICBzcGF3bmVkKys7XG4gICAgfVxuICAgIHJldHVybiBzcGF3bmVkO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kT3BlbkFuZ2xlKHJpbmc6IFJpbmdJZCk6IG51bWJlciB7XG4gICAgY29uc3QgcGVlcnMgPSB0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPT09IHJpbmcpO1xuICAgIGlmIChwZWVycy5sZW5ndGggPT09IDApIHJldHVybiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgIGxldCBiZXN0QW5nbGUgPSAwO1xuICAgIGxldCBiZXN0TWluRGlzdCA9IC0xO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgY2FuZGlkYXRlID0gKGkgLyAxNikgKiBNYXRoLlBJICogMiArIHRoaXMucmFuZCgpICogMC4xNTtcbiAgICAgIGxldCBtaW5EaXN0ID0gTWF0aC5QSTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiBwZWVycykge1xuICAgICAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoTWF0aC5hdGFuMihNYXRoLnNpbihjYW5kaWRhdGUgLSBwLmFuZ2xlKSwgTWF0aC5jb3MoY2FuZGlkYXRlIC0gcC5hbmdsZSkpKTtcbiAgICAgICAgaWYgKGRpZmYgPCBtaW5EaXN0KSBtaW5EaXN0ID0gZGlmZjtcbiAgICAgIH1cbiAgICAgIGlmIChtaW5EaXN0ID4gYmVzdE1pbkRpc3QpIHtcbiAgICAgICAgYmVzdE1pbkRpc3QgPSBtaW5EaXN0O1xuICAgICAgICBiZXN0QW5nbGUgPSBjYW5kaWRhdGU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0QW5nbGU7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJGcmVlemUocmVhc29uOiAnYnVybm91dCcgfCAnc2Nyb2xsJyk6IHZvaWQge1xuICAgIHRoaXMuZnJvemVuU2Vjb25kcyA9IEZSRUVaRV9EVVJBVElPTjtcbiAgICB0aGlzLmZyZWV6ZVJlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLnNjcm9sbERyaWZ0ID0gMDtcbiAgICB0aGlzLmlkbGVUaW1lciA9IDA7XG5cbiAgICAvLyBNaWxkIGxvbmVsaW5lc3MgY2hpbGwgb24gdW5jaGVja2VkIGZyaWVuZHNcbiAgICBjb25zdCBjaGlsbCA9IHJlYXNvbiA9PT0gJ3Njcm9sbCcgPyA2IDogNDtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mcmllbmRzKSB7XG4gICAgICBpZiAoIWYuY2hlY2tlZEluVGhpc1dlZWspIHtcbiAgICAgICAgZi50cnVzdCA9IE1hdGgubWF4KDAsIGYudHJ1c3QgLSBjaGlsbCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogMCxcbiAgICAgIHk6IDAsXG4gICAgICByYWRpdXM6IDAuMDUsXG4gICAgICBtYXhSYWRpdXM6IDEuMixcbiAgICAgIGNvbG9yOiAnIzg0YTlkOCcsXG4gICAgICBhbHBoYTogMC45LFxuICAgICAgbGluZVdpZHRoOiA0LFxuICAgIH0pO1xuXG4gICAgaWYgKHJlYXNvbiA9PT0gJ2J1cm5vdXQnKSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICdFbmVyZ3kgRGVwbGV0ZWQgXHUwMEI3IFJpbmdzIEZyb3plbicsXG4gICAgICAgICdPdmVyZXh0ZW5kaW5nIHRvIDAgRW5lcmd5IHBhdXNlcyBhbGwgb3JiaXRzIGZvciByZWNvdmVyeSwgdGhlbiBzdGFydHMgbmV4dCB3ZWVrLicsXG4gICAgICAgICdmcmVlemUnLFxuICAgICAgICBGUkVFWkVfRFVSQVRJT04gKyAwLjVcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMSwgdGhpcy5lbmVyZ3kgLSAyKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ1Bhc3NpdmUgU2Nyb2xsIExvb3AgXHUwMEI3IFJpbmdzIEZyb3plbicsXG4gICAgICAgICdEb29tc2Nyb2xsaW5nIG51bWJlZCB5b3VyIG9yYml0cyAoLTIgRW5lcmd5KS4gQ2hlY2sgaW4gcmVndWxhcmx5IHRvIHN0YXkgY29ubmVjdGVkLicsXG4gICAgICAgICdmcmVlemUnLFxuICAgICAgICBGUkVFWkVfRFVSQVRJT04gKyAwLjVcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uRnJlZXplPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyBlbmRXZWVrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZnJvemVuU2Vjb25kcyA+IDAgJiYgdGhpcy5mcmVlemVSZWFzb24gPT09ICdzY3JvbGwnKSByZXR1cm47XG5cbiAgICBjb25zdCBrZXB0Qm91bmRhcnkgPSB0aGlzLmVuZXJneSA+PSAxO1xuICAgIGlmIChrZXB0Qm91bmRhcnkpIHtcbiAgICAgIHRoaXMuYWRkU2NvcmUoMzUpO1xuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZnJpZW5kcykge1xuICAgICAgICBpZiAoZi5yaW5nID09PSAwKSB7XG4gICAgICAgICAgZi50cnVzdCA9IE1hdGgubWluKDEwMCwgZi50cnVzdCArIDQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IGRyaWZ0ZWRBd2F5Q291bnQgPSAwO1xuICAgIGNvbnN0IHN1cnZpdm9yczogRnJpZW5kTm9kZVtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mcmllbmRzKSB7XG4gICAgICBpZiAoZi5ibG9vbUNvb2xkb3duID4gMCkgZi5ibG9vbUNvb2xkb3duLS07XG5cbiAgICAgIGlmIChmLmNoZWNrZWRJblRoaXNXZWVrKSB7XG4gICAgICAgIGYuc3RyZWFrKys7XG4gICAgICAgIGlmIChmLnN0cmVhayA+PSAyKSB7XG4gICAgICAgICAgZi50cnVzdCA9IE1hdGgubWluKDEwMCwgZi50cnVzdCArIDQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmLnN0cmVhayA9IDA7XG4gICAgICAgIGNvbnN0IGRlY2F5ID0gUklOR1NbZi5yaW5nXS53ZWVrbHlEZWNheTtcbiAgICAgICAgZi50cnVzdCA9IE1hdGgubWF4KDAsIGYudHJ1c3QgLSBkZWNheSk7XG4gICAgICB9XG5cbiAgICAgIGYuY2hlY2tlZEluVGhpc1dlZWsgPSBmYWxzZTtcbiAgICAgIGYudXJnZW50U2hvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gQ2hlY2sgb3V0d2FyZCBkcmlmdFxuICAgICAgY29uc3QgY2ZnID0gUklOR1NbZi5yaW5nXTtcbiAgICAgIGlmIChmLnRydXN0IDw9IDAgJiYgZi5yaW5nID09PSAzKSB7XG4gICAgICAgIGRyaWZ0ZWRBd2F5Q291bnQrKztcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXROb2RlTm9ybWFsaXplZFBvcyhmKTtcbiAgICAgICAgdGhpcy5sYWJlbHMucHVzaCh7XG4gICAgICAgICAgeDogcG9zLngsXG4gICAgICAgICAgeTogcG9zLnksXG4gICAgICAgICAgdGV4dDogYCR7Zi5uYW1lfSBkcmlmdGVkIGF3YXlgLFxuICAgICAgICAgIGNvbG9yOiAnI2E4OWVjMCcsXG4gICAgICAgICAgbGlmZTogMS44LFxuICAgICAgICAgIG1heExpZmU6IDEuOCxcbiAgICAgICAgfSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfSBlbHNlIGlmIChmLnJpbmcgPCAzICYmIGYudHJ1c3QgPCBjZmcuZGVtb3RlQmVsb3cpIHtcbiAgICAgICAgZi5yaW5nID0gKGYucmluZyArIDEpIGFzIFJpbmdJZDtcbiAgICAgIH1cblxuICAgICAgc3Vydml2b3JzLnB1c2goZik7XG4gICAgfVxuXG4gICAgdGhpcy5mcmllbmRzID0gc3Vydml2b3JzO1xuXG4gICAgLy8gQ2hlY2sgcmVzaWxpZW5jZSBsb3NzXG4gICAgY29uc3QgYXZnVHJ1c3QgPSB0aGlzLmdldEF2ZXJhZ2VUcnVzdCgpO1xuICAgIGlmIChkcmlmdGVkQXdheUNvdW50ID4gMCkge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSBkcmlmdGVkQXdheUNvdW50KTtcbiAgICB9IGVsc2UgaWYgKGF2Z1RydXN0IDwgMjQgJiYgdGhpcy53ZWVrID49IDIpIHtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICdMb25lbGluZXNzIFdhcm5pbmcnLFxuICAgICAgICAnT3ZlcmFsbCB3YXJtdGggZHJvcHBlZCBiZWxvdyAyNCUgKC0xIFJlc2lsaWVuY2UpLiBDaGVjayBpbiBhY3Jvc3MgcmluZ3MhJyxcbiAgICAgICAgJ2ZyZWV6ZScsXG4gICAgICAgIDMuNlxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwIHx8IHRoaXMuZnJpZW5kcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZ2FtZU92ZXJSZWFzb24gPVxuICAgICAgICBkcmlmdGVkQXdheUNvdW50ID4gMFxuICAgICAgICAgID8gJ1RvbyBtYW55IHRpZXMgZHJpZnRlZCBwYXN0IHRoZSBvdXRlciBlZGdlLiBTbWFsbCwgc3RlYWR5IGNoZWNrLWlucyBrZWVwIGV2ZXJ5IG9yYml0IGFsaXZlLidcbiAgICAgICAgICA6ICdDaHJvbmljIGlzb2xhdGlvbiBkaW1tZWQgeW91ciBuZXR3b3JrLiBCYWxhbmNlIGVuZXJneSBhY3Jvc3MgY2xvc2UgYW5kIG91dGVyIGNpcmNsZXMuJztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2Ugd2Vla1xuICAgIHRoaXMud2VlaysrO1xuICAgIHRoaXMuZW5lcmd5ID0gdGhpcy5tYXhFbmVyZ3k7XG4gICAgdGhpcy5zY3JvbGxEcmlmdCA9IDA7XG4gICAgdGhpcy5pZGxlVGltZXIgPSAwO1xuICAgIHRoaXMuYWRkU2NvcmUoTWF0aC5yb3VuZChhdmdUcnVzdCAqIDAuOCkpO1xuXG4gICAgdGhpcy5jYWxsYmFja3Mub25XZWVrQWR2YW5jZT8uKGtlcHRCb3VuZGFyeSk7XG5cbiAgICAvLyBQZXJpb2RpYyB1bmV4cGVjdGVkIExpZmUtRXZlbnQgU2hvY2sgZXZlcnkgMiB3ZWVrcyAoc3RhcnRpbmcgV2VlayAyKVxuICAgIGlmICh0aGlzLndlZWsgJSAyID09PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJMaWZlRXZlbnQoKTtcbiAgICB9IGVsc2UgaWYgKGtlcHRCb3VuZGFyeSkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICBgV2VlayAke3RoaXMud2Vla30gXHUwMEI3IEJhbGFuY2VkIFJlc3RgLFxuICAgICAgICAnS2VlcGluZyBoZWFsdGh5IGVuZXJneSBib3VuZGFyaWVzIHdhcm1lZCB5b3VyIGlubmVyIGNpcmNsZSAoKzQgSW5uZXIgVHJ1c3QpLicsXG4gICAgICAgICdpbmZvJyxcbiAgICAgICAgMy4wXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTGlmZUV2ZW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHJvbGwgPSB0aGlzLndlZWsgJSA4O1xuXG4gICAgaWYgKHJvbGwgPT09IDIpIHtcbiAgICAgIC8vIEZyaWVuZCBtb3ZlcyBhY3Jvc3MgdG93biBcdTIwMTQgc2hpZnRzIG91dHdhcmQgMSByaW5nXG4gICAgICBjb25zdCBjYW5kaWRhdGUgPVxuICAgICAgICB0aGlzLmZyaWVuZHMuZmluZCgoZikgPT4gZi5yaW5nID09PSAxKSA/PyB0aGlzLmZyaWVuZHMuZmluZCgoZikgPT4gZi5yaW5nID09PSAwKTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgY2FuZGlkYXRlLnJpbmcgPCAzKSB7XG4gICAgICAgIGNhbmRpZGF0ZS5yaW5nID0gKGNhbmRpZGF0ZS5yaW5nICsgMSkgYXMgUmluZ0lkO1xuICAgICAgICBjYW5kaWRhdGUudHJ1c3QgPSBNYXRoLm1heCgyMiwgY2FuZGlkYXRlLnRydXN0IC0gMTQpO1xuICAgICAgICBjYW5kaWRhdGUudXJnZW50U2hvY2sgPSB0cnVlO1xuICAgICAgICBjYW5kaWRhdGUucHVsc2UgPSAxO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICAgJ0xpZmUgRXZlbnQgXHUwMEI3IE1vdmVkIEFjcm9zcyBUb3duJyxcbiAgICAgICAgICBgJHtjYW5kaWRhdGUubmFtZX0gcmVsb2NhdGVkIGFuZCBzaGlmdGVkIG91dHdhcmQuIENoZWNrIGluIGZvciAxLjV4IFRydXN0IWAsXG4gICAgICAgICAgJ2V2ZW50JyxcbiAgICAgICAgICA0LjJcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25MaWZlRXZlbnQ/LihmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAocm9sbCA9PT0gNCkge1xuICAgICAgLy8gTmVpZ2hib3Job29kIFBvdGx1Y2sgXHUyMDE0IHB1bGxzIG91dGVyIHRpZXMgY2xvc2VyXG4gICAgICBjb25zdCBvdXRlciA9IHRoaXMuZnJpZW5kcy5maWx0ZXIoKGYpID0+IGYucmluZyA+PSAyKS5zbGljZSgwLCAyKTtcbiAgICAgIGZvciAoY29uc3QgZiBvZiBvdXRlcikge1xuICAgICAgICBmLnRydXN0ID0gTWF0aC5taW4oMTAwLCBmLnRydXN0ICsgMTgpO1xuICAgICAgICBmLnB1bHNlID0gMTtcbiAgICAgICAgdGhpcy50cnlQcm9tb3RlTm9kZShmKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ0xpZmUgRXZlbnQgXHUwMEI3IE5laWdoYm9yaG9vZCBQb3RsdWNrJyxcbiAgICAgICAgJ1NoYXJlZCBsYXVnaHRlciB3YXJtZWQgeW91ciBvdXRlciBjb21tdW5pdHkgcmluZ3MgKCsxOCBUcnVzdCkhJyxcbiAgICAgICAgJ2Jsb29tJyxcbiAgICAgICAgMy44XG4gICAgICApO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25MaWZlRXZlbnQ/Lih0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocm9sbCA9PT0gNikge1xuICAgICAgLy8gUm91Z2ggV2VlayBmb3IgYSBDb25maWRhbnQgXHUyMDE0IG5lZWRzIHN1cHBvcnRcbiAgICAgIGNvbnN0IGNvbmZpZGFudCA9XG4gICAgICAgIHRoaXMuZnJpZW5kcy5maW5kKChmKSA9PiBmLnJpbmcgPT09IDApID8/IHRoaXMuZnJpZW5kc1swXTtcbiAgICAgIGlmIChjb25maWRhbnQpIHtcbiAgICAgICAgY29uZmlkYW50LnRydXN0ID0gTWF0aC5tYXgoMjgsIGNvbmZpZGFudC50cnVzdCAtIDE4KTtcbiAgICAgICAgY29uZmlkYW50LnVyZ2VudFNob2NrID0gdHJ1ZTtcbiAgICAgICAgY29uZmlkYW50LnB1bHNlID0gMTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgICdMaWZlIEV2ZW50IFx1MDBCNyBSb3VnaCBXZWVrJyxcbiAgICAgICAgICBgJHtjb25maWRhbnQubmFtZX0gaXMgZ29pbmcgdGhyb3VnaCBhIHRvdWdoIHN0cmV0Y2guIFJlYWNoIG91dCBmb3IgMS41eCBUcnVzdCFgLFxuICAgICAgICAgICdldmVudCcsXG4gICAgICAgICAgNC4yXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGlmZUV2ZW50Py4oZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUm9sbCAwIChXZWVrcyA4LCAxNiwgLi4uKTogTmV3IEpvYiBDcnVuY2ggYWNyb3NzIDIgZnJpZW5kcyArIG5ldyBjb3dvcmtlciBvbiBvdXRlciByaW5nXG4gICAgY29uc3QgYWZmZWN0ZWQgPSB0aGlzLmZyaWVuZHMuZmlsdGVyKChmKSA9PiBmLnJpbmcgPD0gMikuc2xpY2UoMCwgMik7XG4gICAgZm9yIChjb25zdCBmIG9mIGFmZmVjdGVkKSB7XG4gICAgICBmLnRydXN0ID0gTWF0aC5tYXgoMjAsIGYudHJ1c3QgLSAxMik7XG4gICAgICBmLnVyZ2VudFNob2NrID0gdHJ1ZTtcbiAgICAgIGYucHVsc2UgPSAxO1xuICAgIH1cbiAgICB0aGlzLnNwYXduT3V0ZXJDb25uZWN0aW9ucygxKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAnTGlmZSBFdmVudCBcdTAwQjcgQ2FyZWVyIFRyYW5zaXRpb24nLFxuICAgICAgJ0J1c3kgc2NoZWR1bGVzIHN0cmFpbmVkIDIgY2xvc2UgdGllcywgd2hpbGUgYSBuZXcgY29sbGVhZ3VlIGVudGVyZWQgeW91ciBvdXRlciByaW5nLicsXG4gICAgICAnZXZlbnQnLFxuICAgICAgNC4yXG4gICAgKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkxpZmVFdmVudD8uKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAocG9pbnRzIDw9IDApIHJldHVybjtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkhpZ2hTY29yZT8uKHRoaXMuaGlnaFNjb3JlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIHRoaXMucmFuZCgpICogMC41O1xuICAgICAgY29uc3Qgc3BkID0gMC4wOCArIHRoaXMucmFuZCgpICogMC4yO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBzaXplOiAyICsgdGhpcy5yYW5kKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBsaWZlOiAwLjcgKyB0aGlzLnJhbmQoKSAqIDAuNDUsXG4gICAgICAgIG1heExpZmU6IDEuMTUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0QXZlcmFnZVRydXN0KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMuZnJpZW5kcy5sZW5ndGggPT09IDApIHJldHVybiAwO1xuICAgIGNvbnN0IHN1bSA9IHRoaXMuZnJpZW5kcy5yZWR1Y2UoKGFjYywgZikgPT4gYWNjICsgZi50cnVzdCwgMCk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoc3VtIC8gdGhpcy5mcmllbmRzLmxlbmd0aCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UmluZ0NvdW50cygpOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG4gICAgY29uc3QgY291bnRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwLCAwXTtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mcmllbmRzKSB7XG4gICAgICBjb3VudHNbZi5yaW5nXSsrO1xuICAgIH1cbiAgICByZXR1cm4gY291bnRzO1xuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgcmF3RHQpKTtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHJhZGFyIHN3ZWVwIChzbG93cyB0byBhIGhhbHQgd2hlbiBmcm96ZW4pXG4gICAgY29uc3QgZnJvemVuID0gdGhpcy5mcm96ZW5TZWNvbmRzID4gMDtcbiAgICBpZiAoIWZyb3plbikge1xuICAgICAgdGhpcy5yYWRhckFuZ2xlID0gKHRoaXMucmFkYXJBbmdsZSArIGR0ICogMC4yOCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBmcmVlemUgY291bnRkb3duXG4gICAgaWYgKHRoaXMuZnJvemVuU2Vjb25kcyA+IDApIHtcbiAgICAgIHRoaXMuZnJvemVuU2Vjb25kcyA9IE1hdGgubWF4KDAsIHRoaXMuZnJvemVuU2Vjb25kcyAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmZyb3plblNlY29uZHMgPT09IDApIHtcbiAgICAgICAgY29uc3QgcmVhc29uID0gdGhpcy5mcmVlemVSZWFzb247XG4gICAgICAgIHRoaXMuZnJlZXplUmVhc29uID0gbnVsbDtcbiAgICAgICAgaWYgKHJlYXNvbiA9PT0gJ2J1cm5vdXQnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLmVuZFdlZWsoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlPy4oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gUGFzc2l2ZSBzY3JvbGxpbmcgZHJpZnQgd2hlbiBpZGxlXG4gICAgICB0aGlzLmlkbGVUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmlkbGVUaW1lciA+IFNDUk9MTF9EUklGVF9JRExFX0RFTEFZKSB7XG4gICAgICAgIHRoaXMuc2Nyb2xsRHJpZnQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2Nyb2xsRHJpZnQgKyBTQ1JPTExfRFJJRlRfUkFURSAqIGR0KTtcbiAgICAgICAgaWYgKHRoaXMuc2Nyb2xsRHJpZnQgPj0gMTAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRnJlZXplKCdzY3JvbGwnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJhbm5lciBjb3VudGRvd25cbiAgICBpZiAodGhpcy5iYW5uZXIpIHtcbiAgICAgIHRoaXMuYmFubmVyLnJlbWFpbmluZyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhbm5lci5yZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lciA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2U/LigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmcmllbmRzJyBzbW9vdGggb3JiaXRhbCBtb3Rpb24gYW5kIHZpc3VhbCBpbnRlcnBvbGF0aW9uXG4gICAgY29uc3Qgb3JiaXRTY2FsZSA9IGZyb3plbiA/IDAgOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuNjUgOiAxO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZyaWVuZHMpIHtcbiAgICAgIGNvbnN0IGNmZyA9IFJJTkdTW2YucmluZ107XG4gICAgICBmLmFuZ2xlICs9IGNmZy5vcmJpdFNwZWVkICogZi5vcmJpdERpciAqIG9yYml0U2NhbGUgKiBkdDtcbiAgICAgIGYudmlzdWFsUmFkaXVzUmF0aW8gKz0gKGNmZy5yYWRpdXNSYXRpbyAtIGYudmlzdWFsUmFkaXVzUmF0aW8pICogTWF0aC5taW4oMSwgZHQgKiA0LjIpO1xuICAgICAgZi5kaXNwbGF5VHJ1c3QgKz0gKGYudHJ1c3QgLSBmLmRpc3BsYXlUcnVzdCkgKiBNYXRoLm1pbigxLCBkdCAqIDYuMCk7XG4gICAgICBmLnB1bHNlID0gTWF0aC5tYXgoMCwgZi5wdWxzZSAtIGR0ICogMS40KTtcbiAgICAgIGYuc3Bhd25TY2FsZSA9IE1hdGgubWluKDEsIGYuc3Bhd25TY2FsZSArIGR0ICogMi41KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgYW1iaWVudCBkb3QgZHJpZnRcbiAgICBpZiAoIWZyb3plbikge1xuICAgICAgZm9yIChjb25zdCBkb3Qgb2YgdGhpcy5hbWJpZW50RG90cykge1xuICAgICAgICBkb3QuYW5nbGUgKz0gUklOR1NbZG90LnJpbmddLm9yYml0U3BlZWQgKiAwLjQ1ICogZHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgY29uc3Qgc3BlZWQgPSByLmlzQmxvb20gPyAwLjY1IDogMC40MjtcbiAgICAgIHIucmFkaXVzICs9IHNwZWVkICogZHQ7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJlYW1zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmVhbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYmVhbXNbaV0ubGlmZSAtPSBkdCAqIDEuNTtcbiAgICAgIGlmICh0aGlzLmJlYW1zW2ldLmxpZmUgPD0gMCkgdGhpcy5iZWFtcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgbGFiZWxzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubGFiZWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBsID0gdGhpcy5sYWJlbHNbaV07XG4gICAgICBsLnkgLT0gMC4wNiAqIGR0O1xuICAgICAgbC5saWZlIC09IGR0O1xuICAgICAgaWYgKGwubGlmZSA8PSAwKSB0aGlzLmxhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHdlZWs6IHRoaXMud2VlayxcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMubWF4RW5lcmd5LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIGJsb29tczogdGhpcy5ibG9vbXMsXG4gICAgICBzY3JvbGxEcmlmdDogTWF0aC5yb3VuZCh0aGlzLnNjcm9sbERyaWZ0KSxcbiAgICAgIGZyb3plblNlY29uZHM6IE1hdGgucm91bmQodGhpcy5mcm96ZW5TZWNvbmRzICogMTAwKSAvIDEwMCxcbiAgICAgIHNlbGVjdGVkQWN0aW9uOiB0aGlzLnNlbGVjdGVkQWN0aW9uLFxuICAgICAgaG92ZXJlZE5vZGVJZDogdGhpcy5ob3ZlcmVkTm9kZUlkLFxuICAgICAgZm9jdXNlZE5vZGVJZDogdGhpcy5mb2N1c2VkTm9kZUlkLFxuICAgICAgYWN0aXZlRnJpZW5kczogdGhpcy5mcmllbmRzLmxlbmd0aCxcbiAgICAgIGF2ZXJhZ2VUcnVzdDogdGhpcy5nZXRBdmVyYWdlVHJ1c3QoKSxcbiAgICAgIHJpbmdDb3VudHM6IHRoaXMuZ2V0UmluZ0NvdW50cygpLFxuICAgICAgZ2FtZU92ZXJSZWFzb246IHRoaXMuZ2FtZU92ZXJSZWFzb24sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgZW5lcmd5OiB0aGlzLmVuZXJneSxcbiAgICAgICAgc2VsZWN0ZWRBY3Rpb246IHRoaXMuc2VsZWN0ZWRBY3Rpb24sXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgT3JiaXRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQUNUSU9OUywgTUFYX0VORVJHWSwgTUFYX0xJVkVTLCBSSU5HUyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IE9yYml0UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IE9yYml0U2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDaGVja0luQWN0aW9uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnb3JiaXRzX29mX3RydXN0X2hpZ2hfc2NvcmUnO1xuXG5mdW5jdGlvbiBieUlkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIERPTSBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCBkcmF3cyBjcmlzcGx5XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgY2FudmFzID0gYnlJZDxIVE1MQ2FudmFzRWxlbWVudD4oJ2dhbWUtY2FudmFzJyk7XG4gIGNvbnN0IGh1ZCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQnKTtcbiAgY29uc3QgdGl0bGVPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgY29uc3QgZ2FtZW92ZXJPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dhbWVvdmVyLW92ZXJsYXknKTtcbiAgY29uc3QgYnRuU3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gIGNvbnN0IGJ0blJlc3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc3RhcnQnKTtcbiAgY29uc3QgYnRuRW5kV2VlayA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZW5kLXdlZWsnKTtcbiAgY29uc3QgYnRuTXV0ZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuICBjb25zdCBtdXRlTGFiZWwgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ211dGUtbGFiZWwnKTtcbiAgY29uc3QgaHVkV2VlayA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaHVkLXdlZWsnKTtcbiAgY29uc3QgaHVkRW5lcmd5ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtZW5lcmd5Jyk7XG4gIGNvbnN0IGh1ZEVuZXJneVBpcHMgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLWVuZXJneS1waXBzJyk7XG4gIGNvbnN0IGh1ZFNjcm9sbEZpbGwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXNjcm9sbC1maWxsJyk7XG4gIGNvbnN0IGh1ZFNjb3JlID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtc2NvcmUnKTtcbiAgY29uc3QgaHVkSGVhcnRzID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1oZWFydHMnKTtcbiAgY29uc3Qgbm9kZUluc3BlY3RvciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdub2RlLWluc3BlY3RvcicpO1xuICBjb25zdCBpbnNwZWN0b3JEb3QgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2luc3BlY3Rvci1kb3QnKTtcbiAgY29uc3QgaW5zcGVjdG9yVGV4dCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaW5zcGVjdG9yLXRleHQnKTtcbiAgY29uc3QgZXZlbnRCYW5uZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZXZlbnQtYmFubmVyJyk7XG4gIGNvbnN0IGJhbm5lckNhcmQgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFubmVyLWNhcmQnKTtcbiAgY29uc3QgYmFubmVyVGl0bGUgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFubmVyLXRpdGxlJyk7XG4gIGNvbnN0IGJhbm5lckRlc2MgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFubmVyLWRlc2MnKTtcbiAgY29uc3QgdGl0bGVCZXN0U2NvcmUgPSBieUlkPEhUTUxEaXZFbGVtZW50PigndGl0bGUtYmVzdC1zY29yZScpO1xuICBjb25zdCBnb1Njb3JlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dvLXNjb3JlJyk7XG4gIGNvbnN0IGdvV2Vla3MgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZ28td2Vla3MnKTtcbiAgY29uc3QgZ29CbG9vbXMgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZ28tYmxvb21zJyk7XG4gIGNvbnN0IGdvQmVzdFNjb3JlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2dvLWJlc3Qtc2NvcmUnKTtcbiAgY29uc3QgZ2FtZW92ZXJSZWFzb24gPSBieUlkPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZ2FtZW92ZXItcmVhc29uJyk7XG4gIGNvbnN0IGNvbnRyb2xWZXJiID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdjb250cm9sLXZlcmInKTtcbiAgY29uc3QgYWN0aW9uQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5hY3Rpb24tYnRuJykpO1xuXG4gIC8vIERldmljZS1hd2FyZSBwcm9tcHQgY29weVxuICBpZiAod2luZG93Lm1hdGNoTWVkaWEgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgIGNvbnRyb2xWZXJiLnRleHRDb250ZW50ID0gJ1RhcCc7XG4gIH1cblxuICAvLyBCdWlsZCBlbmVyZ3kgcGlwcyBvbmNlXG4gIGNvbnN0IHBpcEVsczogSFRNTFNwYW5FbGVtZW50W10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfRU5FUkdZOyBpKyspIHtcbiAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgcGlwLmNsYXNzTmFtZSA9IGkgPT09IDAgPyAnZW5lcmd5LXBpcCBhY3RpdmUgYm91bmRhcnknIDogJ2VuZXJneS1waXAgYWN0aXZlJztcbiAgICBodWRFbmVyZ3lQaXBzLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgcGlwRWxzLnB1c2gocGlwKTtcbiAgfVxuICBjb25zdCBoZWFydEVscyA9IEFycmF5LmZyb20oaHVkSGVhcnRzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTFNwYW5FbGVtZW50PignLmhlYXJ0LWRvdCcpKTtcblxuICBjb25zdCBhdWRpbyA9IG5ldyBPcmJpdEF1ZGlvKCk7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IE9yYml0UmVuZGVyZXIoY2FudmFzKTtcblxuICBjb25zdCBzaW0gPSBuZXcgT3JiaXRTaW11bGF0aW9uKHtcbiAgICBvbkNoZWNrSW46IChyaW5nLCBhY3Rpb24pID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDaGVja0luKHJpbmcsIGFjdGlvbik7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICB9LFxuICAgIG9uU29jaWFsQmxvb206ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTb2NpYWxCbG9vbSgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTUsIDQwLCAyMF0pO1xuICAgIH0sXG4gICAgb25GcmVlemU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlGcmVlemUoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgIH0sXG4gICAgb25MaWZlRXZlbnQ6IChwb3NpdGl2ZSkgPT4ge1xuICAgICAgYXVkaW8ucGxheUxpZmVFdmVudChwb3NpdGl2ZSk7XG4gICAgfSxcbiAgICBvbldlZWtBZHZhbmNlOiAoYmFsYW5jZWQpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlXZWVrQWR2YW5jZShiYWxhbmNlZCk7XG4gICAgfSxcbiAgICBvbkhpZ2hTY29yZTogKG5ld0Jlc3QpID0+IHtcbiAgICAgIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgbmV3QmVzdCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gICAgb25TdGF0ZUNoYW5nZTogKCkgPT4ge1xuICAgICAgc3luY0RvbSgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIExvYWQgcGVyc2lzdGVkIGhpZ2ggc2NvcmUgc2FmZWx5XG4gIGNvbnN0IHNhdmVkQmVzdCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpICYmIHNhdmVkQmVzdCA+IDApIHtcbiAgICBzaW0uc2V0SGlnaFNjb3JlKHNhdmVkQmVzdCk7XG4gIH1cblxuICBsZXQgbGFzdFNjcm9sbFdpZHRoID0gLTE7XG5cbiAgZnVuY3Rpb24gc3luY011dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBtdXRlTGFiZWwudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNEb20oKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gU2NyZWVuIHZpc2liaWxpdHlcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIGdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoc25hcC5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IGBCZXN0IFRydXN0IFNjb3JlOiAke3NuYXAuaGlnaFNjb3JlfWA7XG4gICAgICBnb0Jlc3RTY29yZS50ZXh0Q29udGVudCA9IGBCZXN0IFRydXN0IFNjb3JlOiAke3NuYXAuaGlnaFNjb3JlfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID0gJyc7XG4gICAgICBnb0Jlc3RTY29yZS50ZXh0Q29udGVudCA9ICcnO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgZ29TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICAgIGdvV2Vla3MudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC53ZWVrKTtcbiAgICAgIGdvQmxvb21zLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuYmxvb21zKTtcbiAgICAgIGdhbWVvdmVyUmVhc29uLnRleHRDb250ZW50ID0gc25hcC5nYW1lT3ZlclJlYXNvbjtcbiAgICB9XG5cbiAgICBodWRXZWVrLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAud2Vlayk7XG4gICAgaHVkRW5lcmd5LnRleHRDb250ZW50ID0gYCR7c25hcC5lbmVyZ3l9LyR7c25hcC5tYXhFbmVyZ3l9YDtcbiAgICBodWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGlwRWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBwaXBFbHNbaV0uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaSA8IHNuYXAuZW5lcmd5KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9MSVZFUzsgaSsrKSB7XG4gICAgICBpZiAoaGVhcnRFbHNbaV0pIHtcbiAgICAgICAgaGVhcnRFbHNbaV0uY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGkgPj0gc25hcC5saXZlcyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aW9uIGJ1dHRvbiBzZWxlY3Rpb24gJiBhZmZvcmRhYmlsaXR5XG4gICAgZm9yIChjb25zdCBidG4gb2YgYWN0aW9uQnV0dG9ucykge1xuICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5hY3Rpb24gYXMgQ2hlY2tJbkFjdGlvbklkO1xuICAgICAgY29uc3QgY2ZnID0gQUNUSU9OU1tpZF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBpZCA9PT0gc25hcC5zZWxlY3RlZEFjdGlvbik7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBzbmFwLmVuZXJneSA8IGNmZy5jb3N0IHx8IHNuYXAuZnJvemVuU2Vjb25kcyA+IDApO1xuICAgIH1cblxuICAgIC8vIEJhbm5lciBzdGF0ZVxuICAgIGlmIChzaW0uYmFubmVyKSB7XG4gICAgICBiYW5uZXJUaXRsZS50ZXh0Q29udGVudCA9IHNpbS5iYW5uZXIudGl0bGU7XG4gICAgICBiYW5uZXJEZXNjLnRleHRDb250ZW50ID0gc2ltLmJhbm5lci5kZXNjO1xuICAgICAgYmFubmVyQ2FyZC5jbGFzc05hbWUgPSBgYmFubmVyLWNhcmQgJHtzaW0uYmFubmVyLnRvbmV9YDtcbiAgICAgIGV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cblxuICAgIC8vIEluc3BlY3RvciBwaWxsXG4gICAgY29uc3QgaW5zcGVjdElkID0gc2ltLmhvdmVyZWROb2RlSWQgPz8gc2ltLmZvY3VzZWROb2RlSWQ7XG4gICAgY29uc3QgaW5zcGVjdGVkID0gaW5zcGVjdElkICE9PSBudWxsID8gc2ltLmZyaWVuZHMuZmluZCgoZikgPT4gZi5pZCA9PT0gaW5zcGVjdElkKSA6IG51bGw7XG4gICAgaWYgKGluc3BlY3RlZCAmJiBpc1BsYXlpbmcpIHtcbiAgICAgIGNvbnN0IHJpbmdDZmcgPSBSSU5HU1tpbnNwZWN0ZWQucmluZ107XG4gICAgICBpbnNwZWN0b3JEb3Quc3R5bGUuYmFja2dyb3VuZCA9IHJpbmdDZmcuY29sb3I7XG4gICAgICBjb25zdCBzdGF0dXMgPSBpbnNwZWN0ZWQudXJnZW50U2hvY2tcbiAgICAgICAgPyAnTmVlZHMgc3VwcG9ydCAoMS41eCknXG4gICAgICAgIDogaW5zcGVjdGVkLmNoZWNrZWRJblRoaXNXZWVrXG4gICAgICAgICAgPyAnTnVydHVyZWQgdGhpcyB3ZWVrJ1xuICAgICAgICAgIDogYC0ke3JpbmdDZmcud2Vla2x5RGVjYXl9IGlmIG5lZ2xlY3RlZGA7XG4gICAgICBpbnNwZWN0b3JUZXh0LnRleHRDb250ZW50ID0gYCR7aW5zcGVjdGVkLm5hbWV9IFx1MDBCNyAke2luc3BlY3RlZC5hcmNoZXR5cGV9IFx1MDBCNyAke01hdGgucm91bmQoaW5zcGVjdGVkLnRydXN0KX0lIFRydXN0IFx1MDBCNyAke3N0YXR1c31gO1xuICAgICAgbm9kZUluc3BlY3Rvci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG5vZGVJbnNwZWN0b3IuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cblxuICAgIHN5bmNNdXRlTGFiZWwoKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0UnVuKCk6IHZvaWQge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICBzaW0uc3RhcnROZXdSdW4oKTtcbiAgICBzeW5jRG9tKCk7XG4gIH1cblxuICAvLyBQcmltYXJ5IENUQSBidXR0b25zXG4gIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3RhcnRSdW4oKSk7XG4gIGJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdGFydFJ1bigpKTtcblxuICBidG5FbmRXZWVrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc2ltLmVuZFdlZWsoKTtcbiAgfSk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBzeW5jTXV0ZUxhYmVsKCk7XG4gIH0pO1xuXG4gIGZvciAoY29uc3QgYnRuIG9mIGFjdGlvbkJ1dHRvbnMpIHtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuYWN0aW9uIGFzIENoZWNrSW5BY3Rpb25JZDtcbiAgICAgIHNpbS5zZWxlY3RBY3Rpb24oaWQpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQ2FudmFzIHBvaW50ZXIgaW50ZXJhY3Rpb24gKG1vdXNlICYgdG91Y2gpXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGhpdCA9IHJlbmRlcmVyLmhpdFRlc3ROb2RlKHNpbSwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGNvbnN0IG5leHRIb3ZlciA9IGhpdCA/IGhpdC5pZCA6IG51bGw7XG4gICAgaWYgKG5leHRIb3ZlciAhPT0gc2ltLmhvdmVyZWROb2RlSWQpIHtcbiAgICAgIHNpbS5ob3ZlcmVkTm9kZUlkID0gbmV4dEhvdmVyO1xuICAgICAgY2FudmFzLnN0eWxlLmN1cnNvciA9IG5leHRIb3ZlciAhPT0gbnVsbCA/ICdwb2ludGVyJyA6ICdkZWZhdWx0JztcbiAgICAgIHN5bmNEb20oKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBoaXQgPSByZW5kZXJlci5oaXRUZXN0Tm9kZShzaW0sIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICBpZiAoaGl0KSB7XG4gICAgICBzaW0ucGVyZm9ybUNoZWNrSW4oaGl0LmlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBHYXRoZXJpbmcgYWN0aW9uIGlzIHNlbGVjdGVkLCB0YXBwaW5nIGFueXdoZXJlIG9uIGEgcmluZyBudXJ0dXJlcyB0aGF0IGVudGlyZSByaW5nIVxuICAgIGlmIChzaW0uc2VsZWN0ZWRBY3Rpb24gPT09ICdnYXRoZXInKSB7XG4gICAgICBjb25zdCByaW5nSWQgPSByZW5kZXJlci5oaXRUZXN0UmluZyhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAocmluZ0lkICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHJpbmdGcmllbmQgPSBzaW0uZnJpZW5kcy5maW5kKChmKSA9PiBmLnJpbmcgPT09IHJpbmdJZCk7XG4gICAgICAgIGlmIChyaW5nRnJpZW5kKSB7XG4gICAgICAgICAgc2ltLnBlcmZvcm1DaGVja0luKHJpbmdGcmllbmQuaWQsICdnYXRoZXInKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0UnVuKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRSdW4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBzaW0uc2VsZWN0QWN0aW9uKCd0ZXh0Jyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgc2ltLnNlbGVjdEFjdGlvbignY29mZmVlJyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB7XG4gICAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgc2ltLnNlbGVjdEFjdGlvbignZGVlcCcpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICc0Jykge1xuICAgICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHNpbS5zZWxlY3RBY3Rpb24oJ2dhdGhlcicpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2ltLmVuZFdlZWsoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgc3luY011dGVMYWJlbCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nIChvcHRpb25hbCBnZW50bGUgc3VwcG9ydDogRC1wYWQgY3ljbGVzIGFjdGlvbnMsIEEgY2hlY2tzIGluIGZvY3VzZWQvbG93ZXN0IHRydXN0IGZyaWVuZCwgU3RhcnQvQiBlbmRzIHdlZWspXG4gIGxldCBwcmV2QnV0dG9uczogYm9vbGVhbltdID0gW107XG4gIGZ1bmN0aW9uIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PlxuICAgICAgQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKSAmJiAhcHJldkJ1dHRvbnNbaWR4XTtcblxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpKSB7XG4gICAgICBzdGFydFJ1bigpO1xuICAgIH0gZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSkge1xuICAgICAgc3RhcnRSdW4oKTtcbiAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3Qgb3JkZXI6IENoZWNrSW5BY3Rpb25JZFtdID0gWyd0ZXh0JywgJ2NvZmZlZScsICdkZWVwJywgJ2dhdGhlciddO1xuICAgICAgY29uc3QgY3VySWR4ID0gb3JkZXIuaW5kZXhPZihzaW0uc2VsZWN0ZWRBY3Rpb24pO1xuICAgICAgaWYgKHByZXNzZWQoMTQpKSBzaW0uc2VsZWN0QWN0aW9uKG9yZGVyWyhjdXJJZHggKyAzKSAlIDRdKTtcbiAgICAgIGlmIChwcmVzc2VkKDE1KSkgc2ltLnNlbGVjdEFjdGlvbihvcmRlclsoY3VySWR4ICsgMSkgJSA0XSk7XG4gICAgICBpZiAocHJlc3NlZCgwKSkge1xuICAgICAgICAvLyBDaGVjayBpbiBvbiBsb3dlc3QtdHJ1c3QgdW5jaGVja2VkIGZyaWVuZCAob3IgdXJnZW50IGZyaWVuZClcbiAgICAgICAgY29uc3QgdGFyZ2V0ID1cbiAgICAgICAgICBzaW0uZnJpZW5kcy5maW5kKChmKSA9PiBmLnVyZ2VudFNob2NrKSA/P1xuICAgICAgICAgIFsuLi5zaW0uZnJpZW5kc10uc29ydCgoYSwgYikgPT4gYS50cnVzdCAtIGIudHJ1c3QpWzBdO1xuICAgICAgICBpZiAodGFyZ2V0KSBzaW0ucGVyZm9ybUNoZWNrSW4odGFyZ2V0LmlkKTtcbiAgICAgIH1cbiAgICAgIGlmIChwcmVzc2VkKDEpIHx8IHByZXNzZWQoOSkpIHtcbiAgICAgICAgc2ltLmVuZFdlZWsoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcHJldkJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYi5wcmVzc2VkKSk7XG4gIH1cblxuICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICBjb25zdCBvblJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICByZW5kZXJlci5yZXNpemUoKTtcbiAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHN5bmNEb20oKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHN0YXJ0UnVuKCk7XG4gICAgfSxcbiAgICByZXN0YXJ0R2FtZSgpIHtcbiAgICAgIHN0YXJ0UnVuKCk7XG4gICAgfSxcbiAgICBzZWxlY3RBY3Rpb24oYWN0aW9uOiBDaGVja0luQWN0aW9uSWQpIHtcbiAgICAgIHNpbS5zZWxlY3RBY3Rpb24oYWN0aW9uKTtcbiAgICB9LFxuICAgIHBlcmZvcm1DaGVja0luKG5vZGVJZDogbnVtYmVyLCBhY3Rpb24/OiBDaGVja0luQWN0aW9uSWQpIHtcbiAgICAgIHJldHVybiBzaW0ucGVyZm9ybUNoZWNrSW4obm9kZUlkLCBhY3Rpb24pO1xuICAgIH0sXG4gICAgZW5kV2VlaygpIHtcbiAgICAgIHNpbS5lbmRXZWVrKCk7XG4gICAgfSxcbiAgfTtcblxuICBzeW5jRG9tKCk7XG5cbiAgLy8gTWFpbiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUgbG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGZ1bmN0aW9uIGZyYW1lKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsICh0cyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gdHM7XG5cbiAgICBwb2xsR2FtZXBhZCgpO1xuICAgIHNpbS5zdGVwKGR0KTtcblxuICAgIC8vIExpZ2h0d2VpZ2h0IGNvbnRpbnVvdXMgc2Nyb2xsLWRyaWZ0IGJhciB1cGRhdGUgd2l0aG91dCB0b3VjaGluZyBmdWxsIERPTVxuICAgIGNvbnN0IHNjcm9sbFBjdCA9IE1hdGgucm91bmQoc2ltLnNjcm9sbERyaWZ0KTtcbiAgICBpZiAoc2Nyb2xsUGN0ICE9PSBsYXN0U2Nyb2xsV2lkdGgpIHtcbiAgICAgIGxhc3RTY3JvbGxXaWR0aCA9IHNjcm9sbFBjdDtcbiAgICAgIGh1ZFNjcm9sbEZpbGwuc3R5bGUud2lkdGggPSBgJHtzY3JvbGxQY3R9JWA7XG4gICAgfVxuXG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuXG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbmJvb3QoKS5jYXRjaCgoZXJyKSA9PiB7XG4gIGNvbnNvbGUuZXJyb3IoJ0ZhaWxlZCB0byBib290IE9yYml0cyBvZiBUcnVzdDonLCBlcnIpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1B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O0FBQUEsSUFDckI7QUFDQSxXQUFPLGlCQUFpQixVQUFVLFFBQVE7QUFHMUMsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLElBQUksWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN4RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLEVBQUU7QUFBQSxRQUNiO0FBQ0EsZ0JBQVE7QUFDUixpQkFBUyxPQUFPLEdBQUc7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxZQUFZO0FBQ1YsaUJBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxjQUFjO0FBQ1osaUJBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxhQUFhLFFBQXlCO0FBQ3BDLFlBQUksYUFBYSxNQUFNO0FBQUEsTUFDekI7QUFBQSxNQUNBLGVBQWUsUUFBZ0IsUUFBMEI7QUFDdkQsZUFBTyxJQUFJLGVBQWUsUUFBUSxNQUFNO0FBQUEsTUFDMUM7QUFBQSxNQUNBLFVBQVU7QUFDUixZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUVBLFlBQVE7QUFHUixRQUFJLFNBQVMsWUFBWSxJQUFJO0FBQzdCLGFBQVMsTUFBTSxJQUFrQjtBQUMvQixZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLElBQUksS0FBSyxVQUFVLEdBQUksQ0FBQztBQUMzRCxlQUFTO0FBRVQsa0JBQVk7QUFDWixVQUFJLEtBQUssRUFBRTtBQUdYLFlBQU0sWUFBWSxLQUFLLE1BQU0sSUFBSSxXQUFXO0FBQzVDLFVBQUksY0FBYyxpQkFBaUI7QUFDakMsMEJBQWtCO0FBQ2xCLHNCQUFjLE1BQU0sUUFBUSxHQUFHLFNBQVM7QUFBQSxNQUMxQztBQUVBLGVBQVMsT0FBTyxHQUFHO0FBQ25CLDRCQUFzQixLQUFLO0FBQUEsSUFDN0I7QUFFQSwwQkFBc0IsS0FBSztBQUFBLEVBQzdCO0FBRUEsT0FBSyxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3BCLFlBQVEsTUFBTSxtQ0FBbUMsR0FBRztBQUFBLEVBQ3RELENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
